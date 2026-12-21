#![allow(dead_code)]

mod collres;
mod dynmodel;
mod grp;
mod io;
mod skeleton;
mod vromfs;

use std::collections::HashMap;
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use collres::CollisionModel;
use dynmodel::VisualModel;
use grp::{GameResIndex, GrpHeaderIndex, CLASS_COLLISION, CLASS_DYN_MODEL, CLASS_GEOM_NODE_TREE};
use serde::Serialize;
use skeleton::Skeleton;
use tiny_http::{Header, Method, Response, Server, StatusCode};

#[derive(Serialize)]
struct BinMeshNodeMeta {
    name: String,
    matrix: [f32; 16],
    bbox: Option<[f32; 6]>,
    #[serde(rename = "posOfs")]
    pos_ofs: usize,
    #[serde(rename = "posLen")]
    pos_len: usize,
    #[serde(rename = "normOfs")]
    norm_ofs: Option<usize>,
    #[serde(rename = "idxOfs")]
    idx_ofs: usize,
    #[serde(rename = "idxLen")]
    idx_len: usize,
}

#[derive(Serialize)]
struct BinMeshHeader {
    model: String,
    grp: String,
    bbox: [f32; 6],
    #[serde(rename = "f32Count")]
    f32_count: usize,
    #[serde(rename = "u32Count")]
    u32_count: usize,
    collision: Vec<BinMeshNodeMeta>,
    visual: Vec<BinMeshNodeMeta>,
    xray: Vec<BinMeshNodeMeta>,
}

fn build_wt3d_payload(index: &GameResIndex, model: &str) -> Result<Vec<u8>, String> {
    let low = model.trim().to_lowercase();
    let coll_name = format!("{low}_collision");
    let skel_name = format!("{low}_skeleton");
    let vis_name = low.clone();
    let xskel_name = format!("{low}_xray_skeleton");
    let xray_name = format!("{low}_xray");

    // Resolve each resource independently (aircraft/helicopters often split collision & visual across separate .grp files!)
    let mut loaded_grps: HashMap<PathBuf, (Vec<u8>, GrpHeaderIndex)> = HashMap::new();
    let mut primary_grp_name = String::new();

    let mut ensure_grp = |res_name: &str| -> Result<Option<(PathBuf, usize)>, String> {
        let Some(path) = index.find_grp_for_res(res_name).cloned() else {
            return Ok(None);
        };
        if primary_grp_name.is_empty() {
            primary_grp_name = path
                .file_name()
                .map(|s| s.to_string_lossy().into_owned())
                .unwrap_or_default();
        }
        if !loaded_grps.contains_key(&path) {
            let bytes = fs::read(&path).map_err(|e| format!("Failed to read {}: {e}", path.display()))?;
            let hdr = GrpHeaderIndex::parse(&bytes)?;
            loaded_grps.insert(path.clone(), (bytes, hdr));
        }
        Ok(Some((path, 0)))
    };

    for nm in [&coll_name, &skel_name, &vis_name, &xskel_name, &xray_name] {
        let _ = ensure_grp(nm)?;
    }
    if loaded_grps.is_empty() {
        return Err(format!("Model '{model}' not found in game .grp index"));
    }

    let find_in_loaded = |target: &str, cls: u32| -> Option<(&[u8], usize)> {
        let path = index.find_grp_for_res(target)?;
        let (bytes, hdr) = loaded_grps.get(path)?;
        let entry = hdr
            .entries
            .iter()
            .find(|e| e.class_id == cls && e.name.to_lowercase() == target)?;
        Some((bytes.as_slice(), entry.offset))
    };

    let coll = find_in_loaded(&coll_name, CLASS_COLLISION)
        .map(|(b, ofs)| CollisionModel::parse(b, ofs))
        .transpose()?;

    let skel = find_in_loaded(&skel_name, CLASS_GEOM_NODE_TREE)
        .and_then(|(b, ofs)| Skeleton::parse(b, ofs).ok());
    let vis = find_in_loaded(&vis_name, CLASS_DYN_MODEL)
        .and_then(|(b, ofs)| VisualModel::parse(b, ofs, skel.as_ref()).ok());

    let xskel = find_in_loaded(&xskel_name, CLASS_GEOM_NODE_TREE)
        .and_then(|(b, ofs)| Skeleton::parse(b, ofs).ok());
    let xray = find_in_loaded(&xray_name, CLASS_DYN_MODEL)
        .and_then(|(b, ofs)| VisualModel::parse(b, ofs, xskel.as_ref().or(skel.as_ref())).ok());

    // Convert Dagor Left-Handed Y-up (+X fwd, +Y up, +Z left) -> Three.js Right-Handed Y-up (+X fwd, +Y up, +Z right)
    // via similarity reflection S = diag(1, 1, -1, 1):
    //   p' = (x, y, -z), n' = (nx, ny, -nz), M' = S * M * S, triangle winding (i0, i1, i2) -> (i0, i2, i1).
    let flip_mat_z = |mut m: [f32; 16]| -> [f32; 16] {
        m[2] = -m[2];
        m[6] = -m[6];
        m[8] = -m[8];
        m[9] = -m[9];
        m[14] = -m[14];
        m
    };
    let flip_bbox_z = |b: [f32; 6]| -> [f32; 6] { [b[0], b[1], -b[5], b[3], b[4], -b[2]] };
    let push_vec3_flip_z = |dst: &mut Vec<f32>, src: &[f32]| {
        for c in src.chunks_exact(3) {
            dst.push(c[0]);
            dst.push(c[1]);
            dst.push(-c[2]);
        }
    };
    let push_idx_flip_winding = |dst: &mut Vec<u32>, src: &[u32]| {
        for tri in src.chunks_exact(3) {
            dst.push(tri[0]);
            dst.push(tri[2]);
            dst.push(tri[1]);
        }
    };

    let raw_bbox = coll
        .as_ref()
        .map(|c| c.bbox)
        .or_else(|| vis.as_ref().map(|v| v.bbox))
        .unwrap_or([-3.0, 0.0, -2.0, 3.0, 3.0, 2.0]);
    let bbox = flip_bbox_z(raw_bbox);

    let mut f32_buf: Vec<f32> = Vec::new();
    let mut u32_buf: Vec<u32> = Vec::new();

    let mut coll_meta = Vec::new();
    if let Some(c) = coll {
        for n in c.nodes {
            let pos_ofs = f32_buf.len();
            let pos_len = n.positions.len();
            push_vec3_flip_z(&mut f32_buf, &n.positions);
            let idx_ofs = u32_buf.len();
            let idx_len = n.indices.len();
            push_idx_flip_winding(&mut u32_buf, &n.indices);
            coll_meta.push(BinMeshNodeMeta {
                name: n.name,
                matrix: flip_mat_z(n.matrix),
                bbox: Some(flip_bbox_z(n.bbox)),
                pos_ofs,
                pos_len,
                norm_ofs: None,
                idx_ofs,
                idx_len,
            });
        }
    }

    let mut push_vis = |vm: Option<VisualModel>| -> Vec<BinMeshNodeMeta> {
        let mut out = Vec::new();
        if let Some(v) = vm {
            for p in v.parts {
                let pos_ofs = f32_buf.len();
                let pos_len = p.positions.len();
                push_vec3_flip_z(&mut f32_buf, &p.positions);
                let norm_ofs = f32_buf.len();
                push_vec3_flip_z(&mut f32_buf, &p.normals);
                let idx_ofs = u32_buf.len();
                let idx_len = p.indices.len();
                push_idx_flip_winding(&mut u32_buf, &p.indices);
                out.push(BinMeshNodeMeta {
                    name: p.node_name,
                    matrix: flip_mat_z(p.matrix),
                    bbox: None,
                    pos_ofs,
                    pos_len,
                    norm_ofs: Some(norm_ofs),
                    idx_ofs,
                    idx_len,
                });
            }
        }
        out
    };

    let vis_meta = push_vis(vis);
    let xray_meta = push_vis(xray);

    let meta = BinMeshHeader {
        model: model.to_string(),
        grp: primary_grp_name,
        bbox,
        f32_count: f32_buf.len(),
        u32_count: u32_buf.len(),
        collision: coll_meta,
        visual: vis_meta,
        xray: xray_meta,
    };

    let mut meta_json = serde_json::to_vec(&meta).map_err(|e| e.to_string())?;
    while meta_json.len() % 4 != 0 {
        meta_json.push(b' ');
    }

    let total = 8 + meta_json.len() + f32_buf.len() * 4 + u32_buf.len() * 4;
    let mut out = Vec::with_capacity(total);
    out.extend_from_slice(b"WT3D");
    out.extend_from_slice(&(meta_json.len() as u32).to_le_bytes());
    out.extend_from_slice(&meta_json);
    for f in f32_buf {
        out.extend_from_slice(&f.to_le_bytes());
    }
    for u in u32_buf {
        out.extend_from_slice(&u.to_le_bytes());
    }
    Ok(out)
}

fn parse_query(url: &str) -> (&str, HashMap<String, String>) {
    let mut map = HashMap::new();
    let (path, qs) = match url.split_once('?') {
        Some((p, q)) => (p, q),
        None => (url, ""),
    };
    for pair in qs.split('&') {
        if pair.is_empty() {
            continue;
        }
        let (k, v) = pair.split_once('=').unwrap_or((pair, ""));
        map.insert(url_decode(k), url_decode(v));
    }
    (path, map)
}

fn url_decode(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let (Some(h), Some(l)) = (hex_val(bytes[i + 1]), hex_val(bytes[i + 2])) {
                out.push((h << 4) | l);
                i += 3;
                continue;
            }
        } else if bytes[i] == b'+' {
            out.push(b' ');
            i += 1;
            continue;
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn hex_val(b: u8) -> Option<u8> {
    match b {
        b'0'..=b'9' => Some(b - b'0'),
        b'a'..=b'f' => Some(b - b'a' + 10),
        b'A'..=b'F' => Some(b - b'A' + 10),
        _ => None,
    }
}

fn json_resp(body: String, status: u16) -> Response<std::io::Cursor<Vec<u8>>> {
    let bytes = body.into_bytes();
    Response::from_data(bytes)
        .with_status_code(StatusCode(status))
        .with_header(Header::from_bytes("Content-Type", "application/json; charset=utf-8").unwrap())
        .with_header(Header::from_bytes("Cache-Control", "no-store").unwrap())
}

fn run_offline_bridge(bridge_path: &Path, game_dir: &Path, args: &[&str]) -> Result<String, String> {
    let out = Command::new("node")
        .arg(bridge_path)
        .args(args)
        .arg(game_dir)
        .output()
        .map_err(|e| format!("Failed to launch offline-schema.mjs: {e}"))?;
    let stdout = String::from_utf8_lossy(&out.stdout).into_owned();
    if out.status.success() && !stdout.trim().is_empty() {
        Ok(stdout)
    } else {
        let stderr = String::from_utf8_lossy(&out.stderr);
        Err(format!("offline-schema failed: {stderr} {stdout}"))
    }
}

fn run_offline_bridge_schema(bridge_path: &Path, game_dir: &Path, veh_id: &str) -> Result<String, String> {
    let out = Command::new("node")
        .arg(bridge_path)
        .arg("schema")
        .arg(game_dir)
        .arg(veh_id)
        .output()
        .map_err(|e| format!("Failed to launch offline-schema.mjs: {e}"))?;
    let stdout = String::from_utf8_lossy(&out.stdout).into_owned();
    if out.status.success() && !stdout.trim().is_empty() {
        Ok(stdout)
    } else {
        let stderr = String::from_utf8_lossy(&out.stderr);
        Err(format!("offline-schema failed: {stderr} {stdout}"))
    }
}

const EMBED_INDEX_HTML: &[u8] = include_bytes!("../web/index.html");
const EMBED_STYLE_CSS: &[u8] = include_bytes!("../web/style.css");
const EMBED_APP_JS: &[u8] = include_bytes!("../web/app.js");
const EMBED_THREE_BUNDLE: &[u8] = include_bytes!("../web/vendor/three-bundle.js");

fn embedded_asset(rel: &str) -> Option<(&'static [u8], &'static str)> {
    match rel {
        "index.html" => Some((EMBED_INDEX_HTML, "text/html; charset=utf-8")),
        "style.css" => Some((EMBED_STYLE_CSS, "text/css; charset=utf-8")),
        "app.js" => Some((EMBED_APP_JS, "application/javascript; charset=utf-8")),
        "vendor/three-bundle.js" => Some((EMBED_THREE_BUNDLE, "application/javascript; charset=utf-8")),
        _ => None,
    }
}

fn default_game_dir() -> PathBuf {
    #[cfg(windows)]
    {
        for p in ["F:\\WTOffline", "C:\\WTOffline", "D:\\WTOffline", "E:\\WTOffline", "."] {
            let pb = PathBuf::from(p);
            if pb.join("content").is_dir() {
                return pb;
            }
        }
        PathBuf::from("F:\\WTOffline")
    }
    #[cfg(not(windows))]
    {
        PathBuf::from("/mnt/f/WTOffline")
    }
}

struct HeartbeatState {
    clients: HashMap<String, Instant>,
    seen_client: bool,
    empty_since: Option<Instant>,
    hold_until: Instant,
}

impl HeartbeatState {
    fn new(initial_hold_secs: u64) -> Self {
        Self {
            clients: HashMap::new(),
            seen_client: false,
            empty_since: None,
            hold_until: Instant::now() + Duration::from_secs(initial_hold_secs),
        }
    }

    fn ping(&mut self, client_id: String) {
        let now = Instant::now();
        self.clients.insert(client_id, now);
        self.seen_client = true;
        self.empty_since = None;
    }

    fn bye(&mut self, client_id: &str) {
        self.clients.remove(client_id);
        let now = Instant::now();
        if self.clients.is_empty() && self.seen_client {
            self.empty_since = Some(now);
            // Allow graceful 4s reload window (F5/Ctrl+F5), do not stay pinned by old startup hold
            self.hold_until = now;
        }
    }

    fn extend_hold(&mut self, secs: u64) {
        let until = Instant::now() + Duration::from_secs(secs);
        if until > self.hold_until {
            self.hold_until = until;
        }
        self.empty_since = None;
    }

    fn should_exit(&mut self) -> bool {
        let now = Instant::now();
        // Prune crashed/disconnected tabs after 10s without heartbeat
        self.clients.retain(|_, last| now.duration_since(*last) < Duration::from_secs(10));

        if !self.clients.is_empty() {
            self.empty_since = None;
            return false;
        }
        if now < self.hold_until {
            return false;
        }
        if !self.seen_client {
            // Never got any browser tab after startup hold expired
            return true;
        }
        let since = *self.empty_since.get_or_insert(now);
        now.duration_since(since) >= Duration::from_secs(4)
    }
}

fn main() {
    let args: Vec<String> = env::args().collect();

    if args.len() >= 4 && args[1] == "--test" {
        run_cli_test(&args[2], &args[3..]);
        return;
    }

    let mut game_dir = default_game_dir();
    let mut mod_url = String::from("http://127.0.0.1:27015");
    let mut port: u16 = 27088;
    let mut auto_exit = true;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--game" if i + 1 < args.len() => {
                game_dir = PathBuf::from(&args[i + 1]);
                i += 2;
            }
            "--mod" | "--mod-url" if i + 1 < args.len() => {
                mod_url = args[i + 1].trim_end_matches('/').to_string();
                i += 2;
            }
            "--port" if i + 1 < args.len() => {
                port = args[i + 1].parse().unwrap_or(27088);
                i += 2;
            }
            "--keep-alive" | "--no-auto-exit" => {
                auto_exit = false;
                i += 1;
            }
            _ => i += 1,
        }
    }

    let exe_dir = env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .unwrap_or_else(|| PathBuf::from("."));
    let project_dir = if Path::new("web/index.html").is_file() {
        PathBuf::from(".")
    } else if exe_dir.join("../../web/index.html").is_file() {
        exe_dir.join("../..")
    } else {
        exe_dir
    };
    let web_dir = Arc::new(project_dir.join("web"));
    let offline_bridge = Arc::new(project_dir.join("offline-schema.mjs"));
    let game_dir = Arc::new(game_dir);
    let mod_url = Arc::new(mod_url);

    let t0 = Instant::now();
    let index = Arc::new(GameResIndex::build(&game_dir).unwrap_or_else(|e| {
        eprintln!("Warning: could not index {}: {e}", game_dir.display());
        GameResIndex {
            res_to_grp: HashMap::new(),
            grp_count: 0,
        }
    }));
    println!(
        "[wto-armor-editor] Indexed {} GRPs ({} resources) from {} in {:?}",
        index.grp_count,
        index.res_to_grp.len(),
        game_dir.display(),
        t0.elapsed()
    );

    let mesh_cache: Arc<Mutex<HashMap<String, Vec<u8>>>> = Arc::new(Mutex::new(HashMap::new()));
    let vehicles_cache: Arc<Mutex<Option<String>>> = Arc::new(Mutex::new(None));
    let hb_state = Arc::new(Mutex::new(HeartbeatState::new(45)));
    let shutdown_flag = Arc::new(AtomicBool::new(false));

    let addr = format!("127.0.0.1:{port}");
    let server = Arc::new(Server::http(&addr).expect("failed to bind HTTP server"));
    println!(
        "[wto-armor-editor] Ready at http://{addr}/  (mod bridge: {mod_url}, auto-exit: {auto_exit})"
    );

    // Heartbeat watchdog thread: auto-exits cleanly once all browser tabs close & grace window expires
    if auto_exit {
        let hb_watch = Arc::clone(&hb_state);
        let sf_watch = Arc::clone(&shutdown_flag);
        std::thread::spawn(move || loop {
            std::thread::sleep(Duration::from_millis(500));
            if sf_watch.load(Ordering::Relaxed) {
                std::process::exit(0);
            }
            let exit_now = {
                let mut g = hb_watch.lock().unwrap();
                g.should_exit()
            };
            if exit_now {
                println!("[wto-armor-editor] Heartbeat ended (browser closed), exiting cleanly.");
                std::process::exit(0);
            }
        });
    }

    // 4-thread HTTP worker pool so heavy /api/mesh requests never block /api/ping or /api/heartbeat!
    let mut handles = Vec::new();
    for _ in 0..4 {
        let srv = Arc::clone(&server);
        let index = Arc::clone(&index);
        let mesh_cache = Arc::clone(&mesh_cache);
        let vehicles_cache = Arc::clone(&vehicles_cache);
        let hb_state = Arc::clone(&hb_state);
        let shutdown_flag = Arc::clone(&shutdown_flag);
        let web_dir = Arc::clone(&web_dir);
        let offline_bridge = Arc::clone(&offline_bridge);
        let game_dir = Arc::clone(&game_dir);
        let mod_url = Arc::clone(&mod_url);

        handles.push(std::thread::spawn(move || {
            for mut req in srv.incoming_requests() {
                if shutdown_flag.load(Ordering::Relaxed) {
                    break;
                }
                let url = req.url().to_string();
                let method = req.method().clone();
                let (path, query) = parse_query(&url);

                let effective_mod_url = query
                    .get("modPort")
                    .and_then(|p| p.parse::<u16>().ok())
                    .map(|p| format!("http://127.0.0.1:{p}"))
                    .unwrap_or_else(|| (*mod_url).clone());

                // 0. Fast 0ms healthcheck & relaunch hold extender (never blocks on Mod callback)
                if method == Method::Get && path == "/api/ping" {
                    hb_state.lock().unwrap().extend_hold(20);
                    let _ = req.respond(json_resp(r#"{"ok":true}"#.into(), 200));
                    continue;
                }

                // 0b. Browser tab heartbeat
                if method == Method::Post && path == "/api/heartbeat" {
                    let cid = query.get("id").cloned().unwrap_or_else(|| "default".into());
                    hb_state.lock().unwrap().ping(cid);
                    let _ = req.respond(json_resp(r#"{"ok":true}"#.into(), 200));
                    continue;
                }

                // 0c. Browser tab unload beacon
                if method == Method::Post && path == "/api/bye" {
                    let cid = query.get("id").cloned().unwrap_or_else(|| "default".into());
                    hb_state.lock().unwrap().bye(&cid);
                    let _ = req.respond(json_resp(r#"{"ok":true}"#.into(), 200));
                    continue;
                }

                // 1. GET /api/status
                if method == Method::Get && path == "/api/status" {
                    hb_state.lock().unwrap().extend_hold(20);
                    let mod_alive = ureq::get(&format!("{effective_mod_url}/mods/jiabailisan.vehicle-editor/api/settings"))
                        .timeout(Duration::from_millis(600))
                        .call()
                        .is_ok();
                    let body = serde_json::json!({
                        "ok": true,
                        "gameFolder": game_dir.to_string_lossy(),
                        "grpCount": index.grp_count,
                        "resCount": index.res_to_grp.len(),
                        "modUrl": effective_mod_url,
                        "modConnected": mod_alive,
                    })
                    .to_string();
                    let _ = req.respond(json_resp(body, 200));
                    continue;
                }

                // 1b. POST /api/shutdown — gracefully stop background server process
                if method == Method::Post && path == "/api/shutdown" {
                    shutdown_flag.store(true, Ordering::Relaxed);
                    let _ = req.respond(json_resp(r#"{"ok":true,"message":"shutting_down"}"#.into(), 200));
                    println!("[wto-armor-editor] Shutdown requested via /api/shutdown, exiting cleanly.");
                    std::thread::spawn(|| {
                        std::thread::sleep(Duration::from_millis(80));
                        std::process::exit(0);
                    });
                    break;
                }

                // 2. GET /api/vehicles (Live Mod -> fallback to offline bridge)
                if method == Method::Get && path == "/api/vehicles" {
                    let live_url = format!("{effective_mod_url}/mods/jiabailisan.vehicle-editor/api/armor/vehicles");
                    if let Ok(resp) = ureq::get(&live_url)
                        .timeout(Duration::from_millis(1500))
                        .call()
                    {
                        if let Ok(txt) = resp.into_string() {
                            let _ = req.respond(json_resp(txt, 200));
                            continue;
                        }
                    }
                    let cached = vehicles_cache.lock().unwrap().clone();
                    if let Some(txt) = cached {
                        let _ = req.respond(json_resp(txt, 200));
                        continue;
                    }
                    match run_offline_bridge(&offline_bridge, &game_dir, &["list"]) {
                        Ok(txt) => {
                            *vehicles_cache.lock().unwrap() = Some(txt.clone());
                            let _ = req.respond(json_resp(txt, 200));
                        }
                        Err(e) => {
                            let _ = req.respond(json_resp(serde_json::json!({ "ok": false, "error": e }).to_string(), 503));
                        }
                    }
                    continue;
                }

                // 3. GET /api/armor/schema?id=<vehId>
                if method == Method::Get && path == "/api/armor/schema" {
                    let Some(id) = query.get("id") else {
                        let _ = req.respond(json_resp(r#"{"ok":false,"error":"MISSING_ID"}"#.into(), 400));
                        continue;
                    };
                    let live_url = format!(
                        "{effective_mod_url}/mods/jiabailisan.vehicle-editor/api/armor/schema?id={id}"
                    );
                    if let Ok(resp) = ureq::get(&live_url)
                        .timeout(Duration::from_millis(2500))
                        .call()
                    {
                        if let Ok(txt) = resp.into_string() {
                            let _ = req.respond(json_resp(txt, 200));
                            continue;
                        }
                    }
                    match run_offline_bridge_schema(&offline_bridge, &game_dir, id) {
                        Ok(txt) => {
                            let _ = req.respond(json_resp(txt, 200));
                        }
                        Err(e) => {
                            let _ = req.respond(json_resp(serde_json::json!({ "ok": false, "error": e }).to_string(), 500));
                        }
                    }
                    continue;
                }

                // 3b. GET /api/armor/attacker-shells?id=<vehId>
                if method == Method::Get && path == "/api/armor/attacker-shells" {
                    let Some(id) = query.get("id") else {
                        let _ = req.respond(json_resp(r#"{"ok":false,"error":"MISSING_ID"}"#.into(), 400));
                        continue;
                    };
                    let live_url = format!(
                        "{effective_mod_url}/mods/jiabailisan.vehicle-editor/api/armor/attacker-shells?id={id}"
                    );
                    if let Ok(resp) = ureq::get(&live_url)
                        .timeout(Duration::from_millis(2500))
                        .call()
                    {
                        if let Ok(txt) = resp.into_string() {
                            let _ = req.respond(json_resp(txt, 200));
                            continue;
                        }
                    }
                    let _ = req.respond(json_resp(r#"{"ok":true,"shells":[]}"#.into(), 200));
                    continue;
                }

                // 4. POST /api/armor/apply (forwards server-to-server to wto-vehicle-editor)
                if method == Method::Post && path == "/api/armor/apply" {
                    let mut body = String::new();
                    let _ = req.as_reader().read_to_string(&mut body);
                    let live_url = format!("{effective_mod_url}/mods/jiabailisan.vehicle-editor/api/armor/apply");
                    match ureq::post(&live_url)
                        .set("Content-Type", "application/json")
                        .timeout(Duration::from_secs(15))
                        .send_string(&body)
                    {
                        Ok(resp) => {
                            let status = resp.status();
                            let txt = resp.into_string().unwrap_or_else(|_| r#"{"ok":false}"#.into());
                            let _ = req.respond(json_resp(txt, status));
                        }
                        Err(ureq::Error::Status(code, resp)) => {
                            let txt = resp.into_string().unwrap_or_else(|_| r#"{"ok":false}"#.into());
                            let _ = req.respond(json_resp(txt, code));
                        }
                        Err(e) => {
                            let err_json = serde_json::json!({
                                "ok": false,
                                "error": format!("MOD_UNREACHABLE: {e}"),
                                "hint": "请确保 WT-Offline 服务端与 wto-vehicle-editor 模组正在运行，或导出 JSON 补丁"
                            })
                            .to_string();
                            let _ = req.respond(json_resp(err_json, 503));
                        }
                    }
                    continue;
                }

                // 5. GET /api/mesh?model=<model> -> binary WT3D stream!
                if method == Method::Get && path == "/api/mesh" {
                    let Some(model) = query.get("model") else {
                        let _ = req.respond(json_resp(r#"{"ok":false,"error":"MISSING_MODEL"}"#.into(), 400));
                        continue;
                    };
                    let key = model.to_lowercase();
                    let cached = mesh_cache.lock().unwrap().get(&key).cloned();
                    let payload_res = match cached {
                        Some(b) => Ok(b),
                        None => build_wt3d_payload(&index, model).map(|b| {
                            let mut guard = mesh_cache.lock().unwrap();
                            if guard.len() >= 12 {
                                guard.clear();
                            }
                            guard.insert(key, b.clone());
                            b
                        }),
                    };
                    match payload_res {
                        Ok(bytes) => {
                            let resp = Response::from_data(bytes)
                                .with_status_code(StatusCode(200))
                                .with_header(Header::from_bytes("Content-Type", "application/octet-stream").unwrap())
                                .with_header(Header::from_bytes("Cache-Control", "no-store").unwrap());
                            let _ = req.respond(resp);
                        }
                        Err(e) => {
                            let _ = req.respond(json_resp(serde_json::json!({ "ok": false, "error": e }).to_string(), 404));
                        }
                    }
                    continue;
                }

                // 6. Static files from web/ (or embedded fallback)
                let rel = if path == "/" || path.is_empty() {
                    hb_state.lock().unwrap().extend_hold(15);
                    "index.html"
                } else {
                    path.trim_start_matches('/')
                };
                if rel.contains("..") {
                    let _ = req.respond(Response::from_string("Forbidden").with_status_code(StatusCode(403)));
                    continue;
                }
                let file_path = web_dir.join(rel);
                if file_path.is_file() {
                    if let Ok(bytes) = fs::read(&file_path) {
                        let ct = match file_path.extension().and_then(|e| e.to_str()).unwrap_or("") {
                            "html" => "text/html; charset=utf-8",
                            "css" => "text/css; charset=utf-8",
                            "js" => "application/javascript; charset=utf-8",
                            "svg" => "image/svg+xml",
                            _ => "application/octet-stream",
                        };
                        let resp = Response::from_data(bytes)
                            .with_status_code(StatusCode(200))
                            .with_header(Header::from_bytes("Content-Type", ct).unwrap())
                            .with_header(Header::from_bytes("Cache-Control", "no-cache").unwrap());
                        let _ = req.respond(resp);
                        continue;
                    }
                }
                if let Some((bytes, ct)) = embedded_asset(rel) {
                    let resp = Response::from_data(bytes.to_vec())
                        .with_status_code(StatusCode(200))
                        .with_header(Header::from_bytes("Content-Type", ct).unwrap())
                        .with_header(Header::from_bytes("Cache-Control", "no-cache").unwrap());
                    let _ = req.respond(resp);
                    continue;
                }
                let _ = req.respond(Response::from_string("Not Found").with_status_code(StatusCode(404)));
            }
        }));
    }

    for h in handles {
        let _ = h.join();
    }
}

fn run_cli_test(game: &str, models: &[String]) {
    let game_dir = PathBuf::from(game);
    let t0 = std::time::Instant::now();
    let index = GameResIndex::build(&game_dir).expect("failed to build GameResIndex");
    println!(
        "Indexed {} GRPs ({} resources) in {:?}",
        index.grp_count,
        index.res_to_grp.len(),
        t0.elapsed()
    );
    for model in models {
        let t1 = std::time::Instant::now();
        match build_wt3d_payload(&index, model) {
            Ok(bytes) => {
                let meta_len = u32::from_le_bytes(bytes[4..8].try_into().unwrap()) as usize;
                let meta: serde_json::Value = serde_json::from_slice(&bytes[8..8 + meta_len]).unwrap();
                println!(
                    "  [OK] {model}: WT3D {:.2} MB (coll={} vis={} xray={}) in {:?}",
                    bytes.len() as f64 / (1024.0 * 1024.0),
                    meta["collision"].as_array().map(|a| a.len()).unwrap_or(0),
                    meta["visual"].as_array().map(|a| a.len()).unwrap_or(0),
                    meta["xray"].as_array().map(|a| a.len()).unwrap_or(0),
                    t1.elapsed()
                );
            }
            Err(e) => eprintln!("  [ERR] {model}: {e}"),
        }
    }
}
