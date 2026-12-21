use half::f16;
use serde::Serialize;

use crate::io::{
    decode_index_sequence, decompress_dagor_block, decompress_zlib, read_cstr, read_dagor_block,
    Reader,
};
use crate::skeleton::Skeleton;

const VDATA_I16: u32 = 0x20;
const VDATA_I32: u32 = 0x40;
const VDATA_PACKED_IB: u32 = 0x200;

const VSDT_FLOAT1: u32 = 0x00 << 16;
const VSDT_FLOAT2: u32 = 0x01 << 16;
const VSDT_FLOAT3: u32 = 0x02 << 16;
const VSDT_FLOAT4: u32 = 0x03 << 16;
const VSDT_E3DCOLOR: u32 = 0x04 << 16;
const VSDT_UBYTE4: u32 = 0x05 << 16;
const VSDT_SHORT2: u32 = 0x06 << 16;
const VSDT_SHORT4: u32 = 0x07 << 16;
const VSDT_SHORT2N: u32 = 9 << 16;
const VSDT_SHORT4N: u32 = 10 << 16;
const VSDT_USHORT2N: u32 = 11 << 16;
const VSDT_USHORT4N: u32 = 12 << 16;
const VSDT_UDEC3: u32 = 13 << 16;
const VSDT_DEC3N: u32 = 14 << 16;
const VSDT_HALF2: u32 = 15 << 16;
const VSDT_HALF4: u32 = 16 << 16;
const VSDT_INT1: u32 = 17 << 16;
const VSDT_INT2: u32 = 18 << 16;
const VSDT_INT3: u32 = 19 << 16;
const VSDT_INT4: u32 = 20 << 16;
const VSDT_UINT1: u32 = 21 << 16;
const VSDT_UINT2: u32 = 22 << 16;
const VSDT_UINT3: u32 = 23 << 16;
const VSDT_UINT4: u32 = 24 << 16;

// Dagor VSDR_* usage codes (from dag_consts_base.h)
const VSDR_POS: i32 = 0;
const VSDR_NORM: i32 = 1;

fn channel_byte_size(t: u32) -> usize {
    match t {
        VSDT_FLOAT1 | VSDT_E3DCOLOR | VSDT_UBYTE4 | VSDT_SHORT2 | VSDT_SHORT2N | VSDT_USHORT2N
        | VSDT_UDEC3 | VSDT_DEC3N | VSDT_HALF2 | VSDT_INT1 | VSDT_UINT1 => 4,
        VSDT_FLOAT2 | VSDT_SHORT4 | VSDT_SHORT4N | VSDT_USHORT4N | VSDT_HALF4 | VSDT_INT2
        | VSDT_UINT2 => 8,
        VSDT_FLOAT3 | VSDT_INT3 | VSDT_UINT3 => 12,
        VSDT_FLOAT4 | VSDT_INT4 | VSDT_UINT4 => 16,
        _ => 4,
    }
}

#[derive(Debug, Clone)]
struct VChannel {
    t: u32,
    vbu: i32,
    vbui: i16,
    byte_ofs: usize,
}

#[derive(Debug)]
struct VDataBuf {
    vert_num: usize,
    vert_stride: usize,
    channels: Vec<VChannel>,
    vb: Vec<u8>,
    ib: Vec<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct VisualMeshPart {
    pub node_name: String,
    pub matrix: [f32; 16],
    pub positions: Vec<f32>,
    pub normals: Vec<f32>,
    pub indices: Vec<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct VisualModel {
    pub bbox: [f32; 6],
    pub parts: Vec<VisualMeshPart>,
}

impl VisualModel {
    pub fn parse(grp_bytes: &[u8], offset: usize, skel: Option<&Skeleton>) -> Result<Self, String> {
        let mut r = Reader::at(grp_bytes, offset);
        let res_sz = r.u32()? as usize;
        let tmp0 = r.u32()?;
        let tmp1 = r.u32()?;
        let vdata_count = r.u32()? as usize;
        let mat_vdata_hdr_word = r.u32()?;

        if !(tmp0 == 0xffff_ffff && tmp1 == 0xffff_ffff) {
            // loadTexStr
            let tex_str_sz = r.u32()? as usize;
            r.skip(tex_str_sz)?;
        }

        // ShaderMatVdata::loadMatVdata
        let (compr_type, hdr_sz) = if (mat_vdata_hdr_word & 0xe000_0000) == 0xc000_0000 {
            (3u32, (mat_vdata_hdr_word & !0xc000_0000) as usize)
        } else if (mat_vdata_hdr_word & 0x8000_0000) != 0 {
            (1u32, (-(mat_vdata_hdr_word as i32)) as usize)
        } else if (mat_vdata_hdr_word & 0x4000_0000) != 0 {
            (2u32, (mat_vdata_hdr_word & !0x4000_0000) as usize)
        } else {
            (0u32, mat_vdata_hdr_word as usize)
        };

        let vdata_owned: Vec<u8>;
        let vdata_stream: &[u8] = match compr_type {
            3 => {
                let (tag, block) = read_dagor_block(&mut r)?;
                vdata_owned = decompress_dagor_block(tag, block)?;
                &vdata_owned
            }
            1 => {
                let slice = &r.data[r.pos..];
                vdata_owned = decompress_zlib(slice)?;
                &vdata_owned
            }
            0 => &r.data[r.pos..],
            other => return Err(format!("Unsupported DynModel matVdata compr_type={other}")),
        };

        if hdr_sz > vdata_stream.len() {
            return Err(format!("DynModel MatVdataHdr truncated: {hdr_sz} > {}", vdata_stream.len()));
        }
        let hdr = &vdata_stream[..hdr_sz];
        // MatVdataHdr: PatchableTab is { ofs: u32, cnt: u32, pad: u64 } (16 bytes)
        let vd_ofs = u32::from_le_bytes(hdr[16..20].try_into().unwrap()) as usize;
        let vd_cnt = u32::from_le_bytes(hdr[20..24].try_into().unwrap()) as usize;
        let actual_vd_cnt = vd_cnt.min(vdata_count);

        let mut vbufs = Vec::with_capacity(actual_vd_cnt);
        let mut s_pos = hdr_sz;

        for i in 0..actual_vd_cnt {
            let b = vd_ofs + i * 32;
            if b + 32 > hdr.len() {
                break;
            }
            let vert_num = u32::from_le_bytes(hdr[b..b + 4].try_into().unwrap()) as usize;
            let w1 = u32::from_le_bytes(hdr[b + 4..b + 8].try_into().unwrap());
            let w2 = u32::from_le_bytes(hdr[b + 8..b + 12].try_into().unwrap());
            let flags = u32::from_le_bytes(hdr[b + 12..b + 16].try_into().unwrap());
            let vert_stride = (w1 & 0xff) as usize;
            let packed_idx_lo = w1 >> 8;
            let idx_size = (w2 & 0x0fff_ffff) as usize;
            let packed_idx_hi = w2 >> 28;
            let packed_idx_size = if (flags & VDATA_PACKED_IB) != 0 {
                (packed_idx_lo | (packed_idx_hi << 24)) as usize
            } else {
                idx_size
            };

            let vdecl_ofs = u32::from_le_bytes(hdr[b + 16..b + 20].try_into().unwrap()) as usize;
            let vdecl_cnt = u32::from_le_bytes(hdr[b + 20..b + 24].try_into().unwrap()) as usize;
            let mut channels = Vec::with_capacity(vdecl_cnt);
            let mut ch_ofs = 0usize;
            for c in 0..vdecl_cnt {
                let cb = vdecl_ofs + c * 12;
                if cb + 12 > hdr.len() {
                    break;
                }
                let t = u32::from_le_bytes(hdr[cb..cb + 4].try_into().unwrap());
                let vbu = i32::from_le_bytes(hdr[cb + 4..cb + 8].try_into().unwrap());
                let vbui = i16::from_le_bytes(hdr[cb + 8..cb + 10].try_into().unwrap());
                channels.push(VChannel {
                    t,
                    vbu,
                    vbui,
                    byte_ofs: ch_ofs,
                });
                ch_ofs += channel_byte_size(t);
            }

            let vb_size = vert_num * vert_stride;
            if s_pos + vb_size > vdata_stream.len() {
                return Err(format!("DynModel VB[{i}] EOF: {s_pos}+{vb_size} > {}", vdata_stream.len()));
            }
            let vb = vdata_stream[s_pos..s_pos + vb_size].to_vec();
            s_pos += vb_size;

            let is_i32 = (flags & VDATA_I32) != 0 || (vert_num > 65536 && (flags & VDATA_I16) == 0);
            let elem_sz = if is_i32 { 4 } else { 2 };
            let idx_count = idx_size / elem_sz;
            if s_pos + packed_idx_size > vdata_stream.len() {
                return Err(format!("DynModel IB[{i}] EOF: {s_pos}+{packed_idx_size} > {}", vdata_stream.len()));
            }
            let ib_raw = &vdata_stream[s_pos..s_pos + packed_idx_size];
            s_pos += packed_idx_size;

            let ib = if idx_count == 0 {
                Vec::new()
            } else if (flags & VDATA_PACKED_IB) != 0 {
                decode_index_sequence(idx_count, ib_raw)?
            } else if is_i32 {
                ib_raw
                    .chunks_exact(4)
                    .map(|c| u32::from_le_bytes([c[0], c[1], c[2], c[3]]))
                    .collect()
            } else {
                ib_raw
                    .chunks_exact(2)
                    .map(|c| u16::from_le_bytes([c[0], c[1]]) as u32)
                    .collect()
            };

            vbufs.push(VDataBuf {
                vert_num,
                vert_stride,
                channels,
                vb,
                ib,
            });
        }
        if compr_type == 0 {
            r.skip(s_pos)?;
        }

        // DynamicRenderableSceneLodsResource dump (`res_sz` bytes)
        let lods_dump = r.read_bytes(res_sz)?;
        let lods_ofs = u32::from_le_bytes(lods_dump[0..4].try_into().unwrap()) as usize;
        let lods_cnt = u32::from_le_bytes(lods_dump[4..8].try_into().unwrap()) as usize;
        let mut bbox = [0f32; 6];
        for i in 0..6 {
            bbox[i] = f32::from_le_bytes(lods_dump[16 + i * 4..20 + i * 4].try_into().unwrap());
        }
        let mut bound_pack_used = false;
        if bbox[0] > bbox[3] || bbox[1] > bbox[4] || bbox[2] > bbox[5] {
            let tmp = [bbox[0], bbox[1], bbox[2]];
            bbox[0] = bbox[3];
            bbox[1] = bbox[4];
            bbox[2] = bbox[5];
            bbox[3] = tmp[0];
            bbox[4] = tmp[1];
            bbox[5] = tmp[2];
            bound_pack_used = true;
        }
        let mut bp_c254 = [0f32; 4];
        let mut bp_c255 = [0f32; 4];
        if bound_pack_used && lods_dump.len() >= 72 {
            for i in 0..4 {
                bp_c254[i] = f32::from_le_bytes(lods_dump[40 + i * 4..44 + i * 4].try_into().unwrap());
                bp_c255[i] = f32::from_le_bytes(lods_dump[56 + i * 4..60 + i * 4].try_into().unwrap());
            }
        }

        let mut lod_scene_sizes = Vec::with_capacity(lods_cnt);
        for i in 0..lods_cnt {
            let lb = lods_ofs + i * 16;
            if lb + 16 > lods_dump.len() {
                break;
            }
            let scene_sz = u64::from_le_bytes(lods_dump[lb..lb + 8].try_into().unwrap()) as usize;
            lod_scene_sizes.push(scene_sz);
        }

        // DynSceneResNameMapResource (RoNameMapEx: map at 0..16, id[u16] at 16..32)
        let nm_sz = r.u32()? as usize;
        let nm_buf = r.read_bytes(nm_sz)?;
        let nm_ofs = u32::from_le_bytes(nm_buf[0..4].try_into().unwrap()) as usize;
        let nm_cnt = u32::from_le_bytes(nm_buf[4..8].try_into().unwrap()) as usize;
        let id_ofs = if nm_buf.len() >= 24 {
            u32::from_le_bytes(nm_buf[16..20].try_into().unwrap()) as usize
        } else {
            0
        };
        let id_cnt = if nm_buf.len() >= 24 {
            u32::from_le_bytes(nm_buf[20..24].try_into().unwrap()) as usize
        } else {
            0
        };
        let mut node_names_by_id: std::collections::HashMap<i32, String> =
            std::collections::HashMap::with_capacity(nm_cnt);
        let mut node_names_raw = Vec::with_capacity(nm_cnt);
        for i in 0..nm_cnt {
            let p = nm_ofs + i * 8;
            if p + 8 > nm_buf.len() {
                node_names_raw.push(String::new());
                continue;
            }
            let sofs = u32::from_le_bytes(nm_buf[p..p + 4].try_into().unwrap()) as usize;
            let name = read_cstr(nm_buf, sofs);
            if i < id_cnt && id_ofs + i * 2 + 2 <= nm_buf.len() {
                let real_id = u16::from_le_bytes(nm_buf[id_ofs + i * 2..id_ofs + i * 2 + 2].try_into().unwrap()) as i32;
                node_names_by_id.insert(real_id, name.clone());
            }
            node_names_raw.push(name);
        }

        // Parse LOD 0 (highest detail!)
        let mut parts = Vec::new();
        if let Some(&lod0_sz) = lod_scene_sizes.first() {
            let scene_dump = r.read_bytes(lod0_sz)?;
            let rigids_ofs = u32::from_le_bytes(scene_dump[0..4].try_into().unwrap()) as usize;
            let rigids_cnt = u32::from_le_bytes(scene_dump[4..8].try_into().unwrap()) as usize;

            for ri in 0..rigids_cnt {
                let rb = rigids_ofs + ri * 32;
                if rb + 32 > scene_dump.len() {
                    break;
                }
                let mesh_sz = u32::from_le_bytes(scene_dump[rb..rb + 4].try_into().unwrap()) as usize;
                let node_id = i32::from_le_bytes(scene_dump[rb + 24..rb + 28].try_into().unwrap());
                let mesh_dump = r.read_bytes(mesh_sz)?;
                let node_name = node_names_by_id
                    .get(&node_id)
                    .cloned()
                    .or_else(|| node_names_raw.get(node_id as usize).cloned())
                    .unwrap_or_else(|| format!("node_{node_id}"));

                let matrix = skel
                    .and_then(|s| s.world_matrix(&node_name))
                    .unwrap_or([
                        1.0, 0.0, 0.0, 0.0,
                        0.0, 1.0, 0.0, 0.0,
                        0.0, 0.0, 1.0, 0.0,
                        0.0, 0.0, 0.0, 1.0,
                    ]);

                // ShaderMeshResource dump: ShaderMesh starts at offset 0 (PatchableTab<RElem> elems)
                let elems_ofs = u32::from_le_bytes(mesh_dump[0..4].try_into().unwrap()) as usize;
                let elems_cnt = u32::from_le_bytes(mesh_dump[4..8].try_into().unwrap()) as usize;

                let mut positions = Vec::new();
                let mut normals = Vec::new();
                let mut indices = Vec::new();

                for ei in 0..elems_cnt {
                    let eb = elems_ofs + ei * 48;
                    if eb + 48 > mesh_dump.len() {
                        break;
                    }
                    let vd_idx = u64::from_le_bytes(mesh_dump[eb + 16..eb + 24].try_into().unwrap()) as usize;
                    let sv = i32::from_le_bytes(mesh_dump[eb + 28..eb + 32].try_into().unwrap());
                    let numv = i32::from_le_bytes(mesh_dump[eb + 32..eb + 36].try_into().unwrap());
                    let si = i32::from_le_bytes(mesh_dump[eb + 36..eb + 40].try_into().unwrap());
                    let numf = i32::from_le_bytes(mesh_dump[eb + 40..eb + 44].try_into().unwrap());
                    let base_vertex = i32::from_le_bytes(mesh_dump[eb + 44..eb + 48].try_into().unwrap());

                    if si < 0 || numf <= 0 || numv <= 0 {
                        continue;
                    }
                    let Some(vd) = vbufs.get(vd_idx) else { continue };
                    let pos_ch = vd.channels.iter().find(|c| c.vbu == VSDR_POS && c.vbui == 0);
                    let Some(pos_ch) = pos_ch else { continue };
                    let norm_ch = vd.channels.iter().find(|c| c.vbu == VSDR_NORM && c.vbui == 0);

                    let out_base_v = (positions.len() / 3) as u32;
                    let start_v = (sv + base_vertex).max(0) as usize;
                    let count_v = (numv as usize).min(vd.vert_num.saturating_sub(start_v));

                    for vi in 0..count_v {
                        let vbase = (start_v + vi) * vd.vert_stride;
                        let p = decode_pos(
                            &vd.vb[vbase + pos_ch.byte_ofs..],
                            pos_ch.t,
                            bound_pack_used,
                            &bp_c255,
                            &bp_c254,
                        );
                        positions.extend_from_slice(&p);
                        if let Some(nch) = norm_ch {
                            let n = decode_norm(&vd.vb[vbase + nch.byte_ofs..], nch.t);
                            normals.extend_from_slice(&n);
                        } else {
                            normals.extend_from_slice(&[0.0, 1.0, 0.0]);
                        }
                    }

                    let start_i = si as usize;
                    let count_i = (numf as usize) * 3;
                    if start_i + count_i <= vd.ib.len() {
                        for k in 0..count_i {
                            let raw_idx = vd.ib[start_i + k] as i32;
                            let rel = raw_idx - sv;
                            if rel >= 0 && (rel as usize) < count_v {
                                indices.push(out_base_v + rel as u32);
                            }
                        }
                    }
                }

                if !indices.is_empty() {
                    parts.push(VisualMeshPart {
                        node_name,
                        matrix,
                        positions,
                        normals,
                        indices,
                    });
                }
            }
        }

        Ok(Self { bbox, parts })
    }
}

fn decode_pos(
    src: &[u8],
    t: u32,
    bound_pack: bool,
    bp_scale: &[f32; 4],
    bp_ofs: &[f32; 4],
) -> [f32; 3] {
    let raw = match t {
        VSDT_FLOAT3 | VSDT_FLOAT4 => [
            f32::from_le_bytes(src[0..4].try_into().unwrap()),
            f32::from_le_bytes(src[4..8].try_into().unwrap()),
            f32::from_le_bytes(src[8..12].try_into().unwrap()),
        ],
        VSDT_HALF4 => [
            f16::from_le_bytes([src[0], src[1]]).to_f32(),
            f16::from_le_bytes([src[2], src[3]]).to_f32(),
            f16::from_le_bytes([src[4], src[5]]).to_f32(),
        ],
        VSDT_SHORT4N => [
            i16::from_le_bytes([src[0], src[1]]) as f32 / 32767.0,
            i16::from_le_bytes([src[2], src[3]]) as f32 / 32767.0,
            i16::from_le_bytes([src[4], src[5]]) as f32 / 32767.0,
        ],
        VSDT_USHORT4N => [
            u16::from_le_bytes([src[0], src[1]]) as f32 / 65535.0,
            u16::from_le_bytes([src[2], src[3]]) as f32 / 65535.0,
            u16::from_le_bytes([src[4], src[5]]) as f32 / 65535.0,
        ],
        VSDT_SHORT4 => [
            i16::from_le_bytes([src[0], src[1]]) as f32,
            i16::from_le_bytes([src[2], src[3]]) as f32,
            i16::from_le_bytes([src[4], src[5]]) as f32,
        ],
        _ => [0.0, 0.0, 0.0],
    };
    if bound_pack && matches!(t, VSDT_SHORT4N | VSDT_USHORT4N) {
        [
            raw[0] * bp_scale[0] + bp_ofs[0],
            raw[1] * bp_scale[1] + bp_ofs[1],
            raw[2] * bp_scale[2] + bp_ofs[2],
        ]
    } else {
        raw
    }
}

fn decode_norm(src: &[u8], t: u32) -> [f32; 3] {
    let v = match t {
        VSDT_FLOAT3 | VSDT_FLOAT4 => [
            f32::from_le_bytes(src[0..4].try_into().unwrap()),
            f32::from_le_bytes(src[4..8].try_into().unwrap()),
            f32::from_le_bytes(src[8..12].try_into().unwrap()),
        ],
        VSDT_E3DCOLOR => [
            (src[2] as f32 / 255.0) * 2.0 - 1.0,
            (src[1] as f32 / 255.0) * 2.0 - 1.0,
            (src[0] as f32 / 255.0) * 2.0 - 1.0,
        ],
        VSDT_UBYTE4 => [
            (src[0] as f32 / 255.0) * 2.0 - 1.0,
            (src[1] as f32 / 255.0) * 2.0 - 1.0,
            (src[2] as f32 / 255.0) * 2.0 - 1.0,
        ],
        VSDT_DEC3N => {
            let w = u32::from_le_bytes(src[0..4].try_into().unwrap());
            let sx10 = |x: u32| -> f32 {
                let m = (x & 0x3ff) as i32;
                let s = if (m & 0x200) != 0 { m - 0x400 } else { m };
                (s as f32 / 511.0).clamp(-1.0, 1.0)
            };
            [sx10(w), sx10(w >> 10), sx10(w >> 20)]
        }
        VSDT_HALF4 => [
            f16::from_le_bytes([src[0], src[1]]).to_f32(),
            f16::from_le_bytes([src[2], src[3]]).to_f32(),
            f16::from_le_bytes([src[4], src[5]]).to_f32(),
        ],
        _ => [0.0, 1.0, 0.0],
    };
    let len = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if len > 1e-5 {
        [v[0] / len, v[1] / len, v[2] / len]
    } else {
        [0.0, 1.0, 0.0]
    }
}
