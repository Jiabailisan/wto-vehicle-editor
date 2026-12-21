use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use crate::io::{read_cstr, Reader};
use crate::vromfs::VromfsArchive;

pub const CLASS_GEOM_NODE_TREE: u32 = 0x56f8_1b6d;
pub const CLASS_DYN_MODEL: u32 = 0xb4b7_d9c4;
pub const CLASS_COLLISION: u32 = 0xace5_0000;

#[derive(Debug, Clone)]
pub struct GrpResEntry {
    pub class_id: u32,
    pub offset: usize,
    pub res_id: u16,
    pub name: String,
}

#[derive(Debug, Clone)]
pub struct GrpHeaderIndex {
    pub entries: Vec<GrpResEntry>,
}

impl GrpHeaderIndex {
    /// Parse a `GRP2` or `GRP3` header (works both on full `.grp` files and `.grpcache.bin` slices).
    pub fn parse(data: &[u8]) -> Result<Self, String> {
        if data.len() < 64 {
            return Err("GRP2 header too short".into());
        }
        let magic = &data[0..4];
        if magic != b"GRP2" && magic != b"GRP3" {
            return Err(format!("Unsupported GRP magic: {:?}", magic));
        }
        let mut r = Reader::at(data, 16);
        let name_map_ptr = r.u32()? as usize;
        let name_count = r.u32()? as usize;
        r.skip(8)?; // pad / 64-bit high
        let res_table_ptr = r.u32()? as usize;
        let res_count = r.u32()? as usize;

        let mut names = Vec::with_capacity(name_count);
        for i in 0..name_count {
            let p = name_map_ptr + i * 4;
            if p + 4 > data.len() {
                names.push(String::new());
                continue;
            }
            let nofs = i32::from_le_bytes(data[p..p + 4].try_into().unwrap());
            if nofs >= 0 && (nofs as usize) < data.len() {
                names.push(read_cstr(data, nofs as usize));
            } else {
                names.push(String::new());
            }
        }

        let mut entries = Vec::with_capacity(res_count);
        for i in 0..res_count {
            let p = res_table_ptr + i * 12;
            if p + 12 > data.len() {
                break;
            }
            let class_id = u32::from_le_bytes(data[p..p + 4].try_into().unwrap());
            let offset = u32::from_le_bytes(data[p + 4..p + 8].try_into().unwrap()) as usize;
            let res_id = u16::from_le_bytes(data[p + 8..p + 10].try_into().unwrap());
            let name = names.get(res_id as usize).cloned().unwrap_or_default();
            entries.push(GrpResEntry {
                class_id,
                offset,
                res_id,
                name,
            });
        }
        Ok(Self { entries })
    }
}

/// Fast index mapping lowercase resource name (e.g. `t_72b_collision`, `t_72b`) -> `.grp` file path on disk.
pub struct GameResIndex {
    pub res_to_grp: HashMap<String, PathBuf>,
    pub grp_count: usize,
}

impl GameResIndex {
    pub fn build(game_dir: &Path) -> Result<Self, String> {
        let mut res_to_grp = HashMap::new();
        let mut grp_count = 0usize;

        // Scan content/*/res/grp_hdr.vromfs.bin and content.hq/*/res/grp_hdr.vromfs.bin
        let mut hdr_packs = Vec::new();
        for root_name in ["content", "content.hq"] {
            let root = game_dir.join(root_name);
            if let Ok(rd) = fs::read_dir(&root) {
                for ent in rd.flatten() {
                    let res_dir = ent.path().join("res");
                    let hdr = res_dir.join("grp_hdr.vromfs.bin");
                    if hdr.is_file() {
                        hdr_packs.push((res_dir, hdr));
                    }
                }
            }
        }

        for (res_dir, hdr_path) in hdr_packs {
            let bytes = match fs::read(&hdr_path) {
                Ok(b) => b,
                Err(_) => continue,
            };
            let archive = match VromfsArchive::parse(&bytes) {
                Ok(a) => a,
                Err(_) => continue,
            };
            for (cache_name, cache_bytes) in &archive.files {
                if !cache_name.ends_with(".grpcache.bin") {
                    continue;
                }
                let rel_grp = cache_name.trim_end_matches("cache.bin");
                let grp_path = res_dir.join(rel_grp);
                if let Ok(idx) = GrpHeaderIndex::parse(cache_bytes) {
                    grp_count += 1;
                    for e in idx.entries {
                        if matches!(e.class_id, CLASS_COLLISION | CLASS_DYN_MODEL | CLASS_GEOM_NODE_TREE) && !e.name.is_empty() {
                            res_to_grp.entry(e.name.to_lowercase()).or_insert_with(|| grp_path.clone());
                        }
                    }
                }
            }
        }

        Ok(Self { res_to_grp, grp_count })
    }

    pub fn find_grp_for_res(&self, res_name_lower: &str) -> Option<&PathBuf> {
        self.res_to_grp.get(res_name_lower)
    }

    pub fn find_grp_for_model(&self, model: &str) -> Option<PathBuf> {
        let low = model.trim().to_lowercase();
        if let Some(p) = self.res_to_grp.get(&format!("{low}_collision")) {
            return Some(p.clone());
        }
        if let Some(p) = self.res_to_grp.get(&low) {
            return Some(p.clone());
        }
        None
    }
}
