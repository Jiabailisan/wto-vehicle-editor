use serde::Serialize;

use crate::io::{decompress_dagor_block, read_cstr, read_dagor_block, Reader};
use crate::skeleton::tmatrix_to_mat4;

#[derive(Debug, Clone, Serialize)]
pub struct CollisionMeshNode {
    pub name: String,
    pub node_type: u8,
    pub bbox: [f32; 6],
    /// Column-major 4x4 transform matrix
    pub matrix: [f32; 16],
    /// Local-space flat XYZ vertices
    pub positions: Vec<f32>,
    /// Triangle indices
    pub indices: Vec<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct CollisionModel {
    pub bbox: [f32; 6],
    pub nodes: Vec<CollisionMeshNode>,
}

#[inline]
fn sx13(v: u32) -> i32 {
    let m = (v & 0x1fff) as i32;
    if (m & 0x1000) != 0 { m - 0x2000 } else { m }
}

impl CollisionModel {
    pub fn parse(grp_bytes: &[u8], offset: usize) -> Result<Self, String> {
        let mut r = Reader::at(grp_bytes, offset);
        let label = r.u32()?;
        if (label & 0xffff_0000) != 0xace5_0000 {
            return Err(format!("Bad CollisionResource magic: 0x{label:08x}"));
        }
        let version = label & 0xffff;
        if version != 3 {
            return Err(format!("Unsupported CollisionResource version: {version}"));
        }
        let (tag, block) = read_dagor_block(&mut r)?;
        let raw = decompress_dagor_block(tag, block)?;
        let mut cr = Reader::new(&raw);

        // CollResStreamHeader (108 bytes)
        cr.skip(16 + 16)?; // boundingSphere, bindTraceSphere
        let bbox = [cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?];
        let _bsph_rad = cr.f32()?;
        let _coll_flags = cr.u32()?;
        let mut counts = [0usize; 11];
        for c in &mut counts {
            *c = cr.u32()? as usize;
        }

        let n = counts[0];
        // Bind records: N * 8
        cr.skip(n * 8)?;

        // Array 0: NODES (N * 48)
        struct RawNode {
            name_ofs: usize,
            indices_count: usize,
            node_type: u8,
            bbox: [f32; 6],
        }
        let mut raw_nodes = Vec::with_capacity(n);
        for _ in 0..n {
            let name_ofs = cr.u32()? as usize;
            let indices_count = cr.u32()? as usize;
            cr.skip(11)?; // behaviorFlags(2), physMatId(2), insideOfNode(2), capOrPlanesOfs(2), planesCount(2), flags(1)
            let node_type = cr.u8()?;
            let nb = [cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?, cr.f32()?];
            let _rad = cr.f32()?;
            raw_nodes.push(RawNode {
                name_ofs,
                indices_count,
                node_type,
                bbox: nb,
            });
        }

        // Array 1: AUTHORED_TM (counts[1] * 48)
        let mut authored_tm = Vec::with_capacity(counts[1]);
        for _ in 0..counts[1] {
            let mut m = [0f32; 12];
            for v in &mut m {
                *v = cr.f32()?;
            }
            authored_tm.push(tmatrix_to_mat4(&m));
        }

        // Array 2: AUTHORED_ITM (counts[2] * 48)
        cr.skip(counts[2] * 48)?;
        // Array 3: REL_GEOM_TMS (counts[3] * 48)
        cr.skip(counts[3] * 48)?;

        // Array 4: NODE_BLAS chunks
        let mut node_meshes: Vec<(Vec<f32>, Vec<u32>)> = Vec::with_capacity(n);
        for rn in &raw_nodes {
            if rn.indices_count == 0 {
                node_meshes.push((Vec::new(), Vec::new()));
                continue;
            }
            // CollResChunkFrame (36 bytes): scale[3], invScale[3], bmin[3]
            let _scale = [cr.f32()?, cr.f32()?, cr.f32()?];
            let inv_scale = [cr.f32()?, cr.f32()?, cr.f32()?];
            let bmin = [cr.f32()?, cr.f32()?, cr.f32()?];

            // BlasIoHeader (40 bytes)
            let bmagic = cr.read_bytes(4)?;
            if bmagic != b"iLBd" && bmagic != b"dBLi" {
                return Err(format!("Bad BLAS magic: {:?}", bmagic));
            }
            let bver = cr.u16()?;
            let vert_stride = cr.u8()? as usize;
            let leaf_size = cr.u8()? as usize;
            let tree_bytes = cr.u32()? as usize;
            let vert_count = cr.u32()? as usize;
            cr.skip(24)?; // local bmin[3], bmax[3]
            let io_flags = if bver >= 2 { cr.u32()? } else { 0 };

            let mut positions = Vec::with_capacity(vert_count * 3);
            for _ in 0..vert_count {
                let lo = cr.u32()?;
                let hi = cr.u32()?;
                if vert_stride > 8 {
                    cr.skip(vert_stride - 8)?;
                }
                let x_raw = lo & 0x1f_ffff;
                let y_raw = ((lo >> 21) | ((hi & 0x3ff) << 11)) & 0x1f_ffff;
                let z_raw = (hi >> 10) & 0x1f_ffff;
                positions.push((x_raw as f32 / 32.0) * inv_scale[0] + bmin[0]);
                positions.push((y_raw as f32 / 32.0) * inv_scale[1] + bmin[1]);
                positions.push((z_raw as f32 / 32.0) * inv_scale[2] + bmin[2]);
            }

            let mut indices = Vec::with_capacity(rn.indices_count);
            let mut dst_o = 0usize;
            let mut leaf_count = 0usize;

            fn walk(
                cr: &mut Reader<'_>,
                leaf_size: usize,
                dst_o: &mut usize,
                leaf_count: &mut usize,
                indices: &mut Vec<u32>,
                vert_count: usize,
            ) -> Result<(), String> {
                let cc = cr.u8()?;
                if cc == 0 || cc == 0xff || cc == 0xfe || cc == 0xfd {
                    let (w0, w1, w2, w3) = if cc == 0xfe || cc == 0xfd {
                        let w0 = cr.u32()?;
                        let w1 = cr.u32()?;
                        let w2 = if cc == 0xfd { 1u32 << 29 } else { 0 };
                        (w0, w1, w2, 0u32)
                    } else {
                        (cr.u32()?, cr.u32()?, cr.u32()?, cr.u32()?)
                    };
                    *dst_o += leaf_size;
                    *leaf_count += 1;
                    if cc != 0xff {
                        let base = (w1 & 0x00ff_ffff) as i32;
                        let o1 = sx13(w0);
                        let o2 = sx13(w0 >> 13);
                        let o3 = sx13(((w0 >> 26) & 0x1f) | ((w1 >> 24) << 5));
                        let delta_b = (w2 & 0xffff) as i32;
                        let o1b = sx13(w2 >> 16);
                        let o2b = sx13(w3);
                        let o3b = sx13(w3 >> 13);
                        let flip_a = (w2 & (1 << 29)) != 0;
                        let flip_b = (w2 & (1 << 30)) != 0;

                        let mut push_tri = |a: i32, b: i32, c: i32| {
                            if a >= 0 && b >= 0 && c >= 0
                                && (a as usize) < vert_count
                                && (b as usize) < vert_count
                                && (c as usize) < vert_count
                            {
                                indices.push(a as u32);
                                indices.push(b as u32);
                                indices.push(c as u32);
                            }
                        };
                        push_tri(base, base + o1, base + o2);
                        if o3 != o2 {
                            let (i1, i2) = if flip_a { (base + o2, base + o1) } else { (base + o1, base + o2) };
                            push_tri(i1, i2, base + o3);
                        }
                        if o1b != o2b {
                            let bb = base + delta_b;
                            push_tri(bb, bb + o1b, bb + o2b);
                            if o3b != o2b {
                                let (i1, i2) = if flip_b { (bb + o2b, bb + o1b) } else { (bb + o1b, bb + o2b) };
                                push_tri(i1, i2, bb + o3b);
                            }
                        }
                    }
                    return Ok(());
                }
                *dst_o += 16;
                for _ in 0..cc {
                    walk(cr, leaf_size, dst_o, leaf_count, indices, vert_count)?;
                }
                Ok(())
            }

            while dst_o < tree_bytes {
                walk(&mut cr, leaf_size, &mut dst_o, &mut leaf_count, &mut indices, vert_count)?;
            }
            if (io_flags & 1) != 0 {
                cr.skip(leaf_count * 2)?;
            }
            node_meshes.push((positions, indices));
        }

        // Array 6: PHYS_MAT_POOL (counts[6] * 2)
        cr.skip(counts[6] * 2)?;
        // Array 7: CAPSULES (counts[7] * 28)
        cr.skip(counts[7] * 28)?;
        // Array 8: CONVEX_PLANES (counts[8] * 16)
        cr.skip(counts[8] * 16)?;
        // Array 9: NAMES
        let names_buf = cr.read_bytes(counts[9])?;
        // Array 10: MAT_NAMES
        cr.skip(counts[10])?;

        let mut nodes = Vec::with_capacity(n);
        for (i, (rn, (positions, indices))) in raw_nodes.into_iter().zip(node_meshes.into_iter()).enumerate() {
            let name = read_cstr(names_buf, rn.name_ofs);
            if indices.is_empty() || name.is_empty() {
                continue;
            }
            let matrix = authored_tm.get(i).copied().unwrap_or([
                1.0, 0.0, 0.0, 0.0,
                0.0, 1.0, 0.0, 0.0,
                0.0, 0.0, 1.0, 0.0,
                0.0, 0.0, 0.0, 1.0,
            ]);
            nodes.push(CollisionMeshNode {
                name,
                node_type: rn.node_type,
                bbox: rn.bbox,
                matrix,
                positions,
                indices,
            });
        }

        Ok(Self { bbox, nodes })
    }
}
