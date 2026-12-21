use std::io::Read;

pub struct Reader<'a> {
    pub data: &'a [u8],
    pub pos: usize,
}

impl<'a> Reader<'a> {
    pub fn new(data: &'a [u8]) -> Self {
        Self { data, pos: 0 }
    }

    pub fn at(data: &'a [u8], pos: usize) -> Self {
        Self { data, pos }
    }

    pub fn remaining(&self) -> usize {
        self.data.len().saturating_sub(self.pos)
    }

    pub fn skip(&mut self, n: usize) -> Result<(), String> {
        if self.pos + n > self.data.len() {
            return Err(format!("EOF skip({n}) at {}/{}", self.pos, self.data.len()));
        }
        self.pos += n;
        Ok(())
    }

    pub fn read_bytes(&mut self, n: usize) -> Result<&'a [u8], String> {
        if self.pos + n > self.data.len() {
            return Err(format!("EOF read_bytes({n}) at {}/{}", self.pos, self.data.len()));
        }
        let s = &self.data[self.pos..self.pos + n];
        self.pos += n;
        Ok(s)
    }

    pub fn u8(&mut self) -> Result<u8, String> {
        Ok(self.read_bytes(1)?[0])
    }

    pub fn u16(&mut self) -> Result<u16, String> {
        let b = self.read_bytes(2)?;
        Ok(u16::from_le_bytes([b[0], b[1]]))
    }

    pub fn i16(&mut self) -> Result<i16, String> {
        let b = self.read_bytes(2)?;
        Ok(i16::from_le_bytes([b[0], b[1]]))
    }

    pub fn u32(&mut self) -> Result<u32, String> {
        let b = self.read_bytes(4)?;
        Ok(u32::from_le_bytes([b[0], b[1], b[2], b[3]]))
    }

    pub fn i32(&mut self) -> Result<i32, String> {
        let b = self.read_bytes(4)?;
        Ok(i32::from_le_bytes([b[0], b[1], b[2], b[3]]))
    }

    pub fn u64(&mut self) -> Result<u64, String> {
        let b = self.read_bytes(8)?;
        Ok(u64::from_le_bytes([b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7]]))
    }

    pub fn f32(&mut self) -> Result<f32, String> {
        let b = self.read_bytes(4)?;
        Ok(f32::from_le_bytes([b[0], b[1], b[2], b[3]]))
    }
}

pub fn read_cstr(data: &[u8], ofs: usize) -> String {
    if ofs >= data.len() {
        return String::new();
    }
    let slice = &data[ofs..];
    let end = slice.iter().position(|&b| b == 0).unwrap_or(slice.len());
    String::from_utf8_lossy(&slice[..end]).into_owned()
}

pub fn decompress_zstd(src: &[u8]) -> Result<Vec<u8>, String> {
    let mut dec = ruzstd::StreamingDecoder::new(src)
        .map_err(|e| format!("zstd init error: {e}"))?;
    let mut out = Vec::new();
    dec.read_to_end(&mut out)
        .map_err(|e| format!("zstd decompress error: {e}"))?;
    Ok(out)
}

pub fn decompress_zlib(src: &[u8]) -> Result<Vec<u8>, String> {
    let mut dec = flate2::read::ZlibDecoder::new(src);
    let mut out = Vec::new();
    dec.read_to_end(&mut out)
        .map_err(|e| format!("zlib decompress error: {e}"))?;
    Ok(out)
}

pub fn decompress_oodle(src: &[u8], decomp_size: usize) -> Result<Vec<u8>, String> {
    let mut out = vec![0u8; decomp_size];
    let mut ext = oozextract::Extractor::new();
    let got = ext
        .read_from_slice(src, &mut out)
        .map_err(|e| format!("oodle decompress error: {e:?}"))?;
    out.truncate(got);
    Ok(out)
}

/// Dagor `beginBlock(&tag)`: returns `(tag, block_data_slice)`.
pub fn read_dagor_block<'a>(r: &mut Reader<'a>) -> Result<(u32, &'a [u8]), String> {
    let word = r.u32()?;
    let tag = word >> 30;
    let size = (word & 0x3fff_ffff) as usize;
    let slice = r.read_bytes(size)?;
    Ok((tag, slice))
}

/// Decompress a Dagor `btag_compr` block (0=NONE, 1=ZSTD, 2=OODLE).
pub fn decompress_dagor_block(tag: u32, block: &[u8]) -> Result<Vec<u8>, String> {
    match tag {
        0 => Ok(block.to_vec()),
        1 => decompress_zstd(block),
        2 => {
            if block.len() < 4 {
                return Err("oodle block too short for unpacked size".into());
            }
            let decomp_sz = u32::from_le_bytes([block[0], block[1], block[2], block[3]]) as usize;
            if decomp_sz > 256 * 1024 * 1024 {
                return Err(format!("oodle unpacked size too large: {decomp_sz}"));
            }
            decompress_oodle(&block[4..], decomp_sz)
        }
        other => Err(format!("unsupported Dagor btag_compr tag: {other}")),
    }
}

/// Pure-Rust port of `meshopt_decodeIndexSequence` (from DagorEngine's meshoptimizer).
pub fn decode_index_sequence(index_count: usize, buf: &[u8]) -> Result<Vec<u32>, String> {
    if buf.len() < 1 + index_count + 4 {
        return Err(format!("meshopt seq too small: {} for {index_count}", buf.len()));
    }
    let hdr = buf[0];
    if (hdr & 0xf0) != 0xd0 {
        return Err(format!("meshopt seq bad header: 0x{hdr:02x}"));
    }
    let version = hdr & 0x0f;
    if version > 1 {
        return Err(format!("meshopt seq unsupported version: {version}"));
    }
    let mut pos = 1usize;
    let safe_end = buf.len() - 4;
    let mut last = [0u32; 2];
    let mut out = Vec::with_capacity(index_count);

    for _ in 0..index_count {
        if pos >= safe_end {
            return Err("meshopt seq overrun".into());
        }
        let mut v: u32 = 0;
        let mut shift = 0u32;
        loop {
            let b = buf[pos];
            pos += 1;
            v |= ((b & 0x7f) as u32) << shift;
            if b < 0x80 {
                break;
            }
            shift += 7;
            if shift > 28 {
                return Err("meshopt varint overflow".into());
            }
        }
        let current = (v & 1) as usize;
        v >>= 1;
        let d = (v >> 1) ^ (0u32.wrapping_sub(v & 1));
        let idx = last[current].wrapping_add(d);
        last[current] = idx;
        out.push(idx);
    }
    if pos != safe_end {
        return Err(format!("meshopt seq cursor mismatch: {pos} != {safe_end}"));
    }
    Ok(out)
}
