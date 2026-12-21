use std::collections::HashMap;
use crate::io::{decompress_zstd, read_cstr, Reader};

const HEAD_KEY: [u8; 16] = [
    0x55, 0xaa, 0x55, 0xaa, 0x0f, 0xf0, 0x0f, 0xf0,
    0x55, 0xaa, 0x55, 0xaa, 0x48, 0x12, 0x48, 0x12,
];
const TAIL_KEY: [u8; 16] = [
    0x48, 0x12, 0x48, 0x12, 0x55, 0xaa, 0x55, 0xaa,
    0x0f, 0xf0, 0x0f, 0xf0, 0x55, 0xaa, 0x55, 0xaa,
];

fn deobfuscate(payload: &[u8]) -> Vec<u8> {
    let mut buf = payload.to_vec();
    let size = buf.len() & 0x03ff_ffff;
    if size >= 16 {
        for i in 0..16 {
            buf[i] ^= HEAD_KEY[i];
        }
    }
    if size >= 32 {
        let start = (size & 0x03ff_fffc) - 16;
        for i in 0..16 {
            buf[start + i] ^= TAIL_KEY[i];
        }
    }
    buf
}

/// Exact VROMFS (`VRFs` / `VRFx`) reader matching WT-Offline's `server/lib/vromfs`.
pub struct VromfsArchive {
    pub files: HashMap<String, Vec<u8>>,
}

impl VromfsArchive {
    pub fn parse(data: &[u8]) -> Result<Self, String> {
        if data.len() < 16 {
            return Err("vromfs too short".into());
        }
        let magic = &data[0..4];
        let cursor = if magic == b"VRFx" {
            if data.len() < 24 {
                return Err("VRFx too short".into());
            }
            let ext_len = u16::from_le_bytes([data[16], data[17]]) as usize;
            16 + ext_len
        } else if magic == b"VRFs" {
            16
        } else {
            return Err(format!("unknown vromfs magic: {:?}", magic));
        };

        let unpacked_size = u32::from_le_bytes([data[8], data[9], data[10], data[11]]) as usize;
        let packed_word = u32::from_le_bytes([data[12], data[13], data[14], data[15]]);
        let pack_type = packed_word >> 26;
        let compressed = pack_type != 0x20;
        let stored_size = if compressed {
            (packed_word & 0x03ff_ffff) as usize
        } else {
            unpacked_size
        };
        if cursor + stored_size > data.len() {
            return Err(format!("vromfs truncated: {}+{} > {}", cursor, stored_size, data.len()));
        }
        let payload = &data[cursor..cursor + stored_size];
        let image = if compressed {
            let unobf = deobfuscate(payload);
            decompress_zstd(&unobf)?
        } else {
            payload.to_vec()
        };

        let mut r = Reader::new(&image);
        let names_ofs = r.u32()? as usize;
        let file_count = r.u32()? as usize;
        r.skip(8)?;
        let data_tbl_ofs = r.u32()? as usize;
        let data_count = r.u32()? as usize;
        if data_count != file_count {
            return Err(format!("vromfs count mismatch: {file_count} vs {data_count}"));
        }

        let mut files = HashMap::with_capacity(file_count);
        for i in 0..file_count {
            let nofs = u64::from_le_bytes(image[names_ofs + i * 8..names_ofs + i * 8 + 8].try_into().unwrap()) as usize;
            let name = read_cstr(&image, nofs);
            let dofs = u32::from_le_bytes(image[data_tbl_ofs + i * 16..data_tbl_ofs + i * 16 + 4].try_into().unwrap()) as usize;
            let dsz = u32::from_le_bytes(image[data_tbl_ofs + i * 16 + 4..data_tbl_ofs + i * 16 + 8].try_into().unwrap()) as usize;
            if dofs + dsz > image.len() {
                continue;
            }
            files.insert(name, image[dofs..dofs + dsz].to_vec());
        }
        Ok(Self { files })
    }
}
