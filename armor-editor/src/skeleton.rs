use std::collections::HashMap;
use crate::io::{decompress_dagor_block, read_cstr, read_dagor_block, Reader};

#[derive(Debug, Clone)]
pub struct SkeletonNode {
    pub name: String,
    pub parent: Option<usize>,
    /// Column-major 4x4 world transform matrix (mat44f wtm: col0, col1, col2, col3)
    pub wtm: [f32; 16],
    /// Column-major 4x4 local transform matrix (mat44f tm)
    pub tm: [f32; 16],
}

#[derive(Debug, Clone)]
pub struct Skeleton {
    pub nodes: Vec<SkeletonNode>,
    pub by_name: HashMap<String, usize>,
}

impl Skeleton {
    pub fn parse(grp_bytes: &[u8], offset: usize) -> Result<Self, String> {
        let mut r = Reader::at(grp_bytes, offset);
        let ofs_word = r.u32()?;
        let node_cnt_word = r.u32()?;
        let compr = (node_cnt_word & 0x8000_0000) != 0;
        let node_cnt = (node_cnt_word & 0x7fff_ffff) as usize;
        let data_sz = (ofs_word & 0x000f_ffff) as usize;

        let owned: Vec<u8>;
        let data: &[u8] = if compr {
            let (tag, block) = read_dagor_block(&mut r)?;
            owned = decompress_dagor_block(tag, block)?;
            &owned
        } else {
            r.read_bytes(data_sz)?
        };

        // OldGeomTreeNode (64-bit dump):
        //   0..64:   mat44f tm (16 floats)
        //   64..128: mat44f wtm (16 floats)
        //   128..144: PatchableTab child (u64 ptr, u32 cnt, u32 pad)
        //   144..152: PatchablePtr parent (u64 offset into data, or 0xFFFFFFFF / >= data_sz)
        //   152..160: PatchablePtr name (u64 offset into data)
        let stride = 160usize;
        if node_cnt * stride > data.len() {
            return Err(format!("GeomNodeTree truncated: {node_cnt}*160 > {}", data.len()));
        }

        let mut nodes = Vec::with_capacity(node_cnt);
        let mut by_name = HashMap::with_capacity(node_cnt);

        for i in 0..node_cnt {
            let base = i * stride;
            let mut tm = [0f32; 16];
            let mut wtm = [0f32; 16];
            for j in 0..16 {
                tm[j] = f32::from_le_bytes(data[base + j * 4..base + j * 4 + 4].try_into().unwrap());
                wtm[j] = f32::from_le_bytes(data[base + 64 + j * 4..base + 64 + j * 4 + 4].try_into().unwrap());
            }
            let parent_ofs = u32::from_le_bytes(data[base + 144..base + 148].try_into().unwrap());
            let parent = if parent_ofs != 0xffff_ffff
                && (parent_ofs as usize) < node_cnt * stride
                && (parent_ofs as usize) % stride == 0
            {
                let pi = (parent_ofs as usize) / stride;
                if pi != i { Some(pi) } else { None }
            } else {
                None
            };
            let name_ofs = u32::from_le_bytes(data[base + 152..base + 156].try_into().unwrap()) as usize;
            let name = read_cstr(data, name_ofs);
            if !name.is_empty() {
                by_name.insert(name.to_lowercase(), i);
            }
            nodes.push(SkeletonNode { name, parent, wtm, tm });
        }

        // Recompute wtm from tm + parent hierarchy (GeomNodeTree::calcWtm) so bones are always valid
        for i in 0..nodes.len() {
            if let Some(pi) = nodes[i].parent {
                if pi < i {
                    let p_wtm = nodes[pi].wtm;
                    let c_tm = nodes[i].tm;
                    nodes[i].wtm = mul_mat43(&p_wtm, &c_tm);
                }
            } else {
                nodes[i].wtm = nodes[i].tm;
            }
        }

        Ok(Self { nodes, by_name })
    }

    pub fn world_matrix(&self, name: &str) -> Option<[f32; 16]> {
        self.by_name.get(&name.to_lowercase()).map(|&i| self.nodes[i].wtm)
    }
}

/// Dagor `v_mat44_mul43`: column-major 4x4 affine matrix multiplication (4 columns of vec4).
pub fn mul_mat43(a: &[f32; 16], b: &[f32; 16]) -> [f32; 16] {
    let mut out = [0f32; 16];
    for col in 0..4 {
        let bx = b[col * 4];
        let by = b[col * 4 + 1];
        let bz = b[col * 4 + 2];
        let bw = if col == 3 { 1.0 } else { 0.0 };
        for row in 0..3 {
            out[col * 4 + row] = a[row] * bx + a[4 + row] * by + a[8 + row] * bz + a[12 + row] * bw;
        }
        out[col * 4 + 3] = if col == 3 { 1.0 } else { 0.0 };
    }
    out
}

/// Convert Dagor `TMatrix` (4 columns x 3 floats = 12 floats) to 4x4 column-major matrix.
pub fn tmatrix_to_mat4(tm: &[f32; 12]) -> [f32; 16] {
    [
        tm[0], tm[1], tm[2], 0.0,
        tm[3], tm[4], tm[5], 0.0,
        tm[6], tm[7], tm[8], 0.0,
        tm[9], tm[10], tm[11], 1.0,
    ]
}
