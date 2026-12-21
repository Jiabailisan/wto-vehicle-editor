/* WTO 3D Armor Editor — Hangar-quality WebGL2 Viewer & Live Editor */
(() => {
  const THREE = window.THREE;
  const OrbitControls = window.OrbitControls;
  const RoomEnvironment = window.RoomEnvironment;

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  const modPortParam = urlParams.get('modPort') || '';
  const modQuerySuffix = modPortParam ? ('&modPort=' + encodeURIComponent(modPortParam)) : '';
  const modQueryFirst = modPortParam ? ('?modPort=' + encodeURIComponent(modPortParam)) : '';

  let allVehicles = [];
  let activeClassFilter = 'ground';
  let currentVehId = '';
  let currentSchema = null; // { id, name, model, unitBlkPath, armorClasses, groups, parts }
  let partByNameLower = new Map();
  let groupByNameLower = new Map();

  // Draft edits: key = "DamageParts/<grp>[/<part>]::<paramName>" -> { path, name, type, value, stockValue }
  const draftOps = new Map();
  const draftUnsets = new Map(); // key -> { path, name }
  const undoStack = [];
  const redoStack = [];
  const MAX_UNDO = 100;

  // Selection & View State
  const selectedPartNames = new Set(); // lowercase DM part names
  let editScope = 'part'; // 'part' | 'group'
  let viewMode = 'armor'; // 'armor' | 'protection' | 'xray' | 'exterior' | 'hybrid'
  let heatmapMode = 'nominal'; // 'nominal' | 'effective'
  let hideExternal = false;
  let showWireframe = false;
  let clipEnabled = false;
  let ghostOpacity = 0.22;
  let explodeAmount = 0; // 0..1 radial explosion factor from modelCenter
  let explodeTarget = null; // smooth toggle animation target for E key
  let isolatedNames = null; // Set<string> or null
  const hiddenParts = new Set();
  const collapsedGroups = new Set();

  // Protection Analysis State (War Thunder Hangar style)
  const BUILTIN_SHELLS = [
    { id: 'dm53_l55', name: '120mm DM53 (L/55 APFSDS)', kind: 'APFSDS', caliberMm: 120, speed: 1750, pen0: 652, pen500: 635, pen1000: 615, pen2000: 572, ricochet0: 78, ricochet100: 81 },
    { id: '3bm60', name: '125mm 3BM60 铅-2 (APFSDS)', kind: 'APFSDS', caliberMm: 125, speed: 1660, pen0: 580, pen500: 562, pen1000: 540, pen2000: 495, ricochet0: 78, ricochet100: 81 },
    { id: 'm829a2', name: '120mm M829A2 (APFSDS)', kind: 'APFSDS', caliberMm: 120, speed: 1680, pen0: 629, pen500: 612, pen1000: 590, pen2000: 545, ricochet0: 78, ricochet100: 81 },
    { id: 'type10_apfsds', name: '120mm Type 10 (APFSDS)', kind: 'APFSDS', caliberMm: 120, speed: 1780, pen0: 615, pen500: 598, pen1000: 578, pen2000: 535, ricochet0: 78, ricochet100: 81 },
    { id: 'kornet', name: '152mm 9M133 短号 (串联 ATGM)', kind: 'ATGM_TANDEM', caliberMm: 152, speed: 300, pen0: 1200, pen500: 1200, pen1000: 1200, pen2000: 1200, ricochet0: 76, ricochet100: 80 },
    { id: '3bk18m', name: '125mm 3BK18M (HEAT-FS)', kind: 'CE', caliberMm: 125, speed: 905, pen0: 550, pen500: 550, pen1000: 550, pen2000: 550, ricochet0: 73, ricochet100: 77 },
    { id: 'dm33_105', name: '105mm DM33 (APFSDS)', kind: 'APFSDS', caliberMm: 105, speed: 1455, pen0: 408, pen500: 394, pen1000: 378, pen2000: 342, ricochet0: 78, ricochet100: 81 },
    { id: 'kwk43_pzgr', name: '88mm PzGr 39/43 (APCBC)', kind: 'KE', caliberMm: 88, speed: 1000, pen0: 237, pen500: 218, pen1000: 199, pen2000: 162, ricochet0: 60, ricochet100: 65 },
    { id: 'br471b', name: '122mm BR-471B (APHEBC)', kind: 'KE', caliberMm: 122, speed: 795, pen0: 205, pen500: 186, pen1000: 168, pen2000: 134, ricochet0: 63, ricochet100: 67 },
    { id: 'br365a', name: '85mm BR-365A (APHEBC)', kind: 'KE', caliberMm: 85, speed: 792, pen0: 135, pen500: 122, pen1000: 108, pen2000: 84, ricochet0: 63, ricochet100: 67 },
    { id: 'm61_75', name: '75mm M61 (APCBC)', kind: 'KE', caliberMm: 75, speed: 618, pen0: 104, pen500: 91, pen1000: 79, pen2000: 58, ricochet0: 60, ricochet100: 65 },
    { id: '3ubr8', name: '30mm 3UBR8 (机炮 APDS)', kind: 'KE', caliberMm: 30, speed: 1120, pen0: 82, pen500: 68, pen1000: 53, pen2000: 30, ricochet0: 71, ricochet100: 75 },
    { id: 'mk103_hvap', name: '30mm MK 103 (航炮 HVAP-T)', kind: 'KE', caliberMm: 30, speed: 960, pen0: 95, pen500: 74, pen1000: 52, pen2000: 25, ricochet0: 68, ricochet100: 73 },
    { id: 'yamato_460', name: '460mm 九一式穿甲弹 (战列舰 APHE)', kind: 'KE', caliberMm: 460, speed: 780, pen0: 890, pen500: 870, pen1000: 840, pen2000: 785, ricochet0: 62, ricochet100: 68 },
    { id: 'bismarck_380', name: '380mm Psgr. L/4,4 (战列舰 APHE)', kind: 'KE', caliberMm: 380, speed: 820, pen0: 745, pen500: 725, pen1000: 695, pen2000: 640, ricochet0: 62, ricochet100: 68 },
    { id: '__custom__', name: '⚙ 自定义穿深与弹种...', kind: 'APFSDS', caliberMm: 120, speed: 1650, pen0: 600, pen500: 600, pen1000: 600, pen2000: 600, ricochet0: 78, ricochet100: 81 },
  ];
  let attackerShells = [];
  let protDistance = 500;
  let lastShotRay = null; // { origin: Vector3, dir: Vector3 }
  let lastShotResult = null;

  // 3D Scene objects
  let renderer, scene, camera, controls;
  let rootGroup, visualGroup, armorGroup, xrayGroup, outlineGroup, xraySelGroup, shotGroup;
  let armorMeshes = []; // Mesh[] with userData.partName, userData.partLower, userData.baseColor
  let armorMeshByLower = new Map();
  let armorWireMeshes = [];
  let visualMaterials = [];
  let modelCenter = new THREE.Vector3(0, 1.2, 0);
  let modelRadius = 5;
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

  // Camera smooth animation
  let camAnim = null;

  // Hover raycasting
  const raycaster = new THREE.Raycaster();
  const mouseNdc = new THREE.Vector2(-99, -99);
  let pointerDownPos = null;
  let isOrbitDragging = false;
  let hoveredMesh = null;
  let lastHoverCheck = 0;
  let hangarFloor = null;
  let hangarGrid = null;

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg, kind = 'ok') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'toast show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 3200);
  }

  function setLoading(show, text = '正在加载 3D 资产...') {
    document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
    document.getElementById('loadingText').textContent = text;
  }

  function opKey(path, name) {
    return path.map((s) => s.toLowerCase()).join('/') + '::' + name.toLowerCase();
  }

  /** WT-style armor heatmap color: supports both nominal thickness and effective protection (incl. volumetric 3D estimate). */
  function armorColorForPart(part) {
    if (!part) return new THREE.Color(0x52657a);
    if (part.category === 'internal') return new THREE.Color(0x58718d);
    const eff = getEffectiveParams(part);
    const nominal = Number(eff.armorThickness ?? 0);

    let t = nominal;
    if (heatmapMode === 'effective') {
      const acName = String(eff.armorClass || '');
      const acInfo = (currentSchema && currentSchema.armorClasses && currentSchema.armorClasses[acName]) || {};
      const keQual = eff.genericArmorQuality !== undefined ? Number(eff.genericArmorQuality) : Number(acInfo.armorQuality ?? 1.0);
      let baseMm = nominal;
      if (eff.variableThickness === true) {
        const mesh = armorMeshByLower.get(part.name.toLowerCase());
        if (mesh && mesh.userData.volEstMm) baseMm = Math.max(nominal, mesh.userData.volEstMm);
      }
      t = baseMm * keQual + Number(eff.kineticProtectionEquivalent ?? 0);
      if (part.category === 'era') {
        t = Math.max(t, Number(eff.cumulativeProtectionEquivalent ?? nominal * 4) * 0.55);
      }
      if (eff.armorEffectiveThicknessMax !== undefined) t = Math.min(t, Number(eff.armorEffectiveThicknessMax));
      if (eff.genericEffectiveThicknessMax !== undefined) t = Math.min(t, Number(eff.genericEffectiveThicknessMax));
    } else {
      if (part.category === 'era') {
        const ke = Number(eff.cumulativeProtectionEquivalent ?? nominal * 4);
        const frac = Math.min(1, Math.max(0, ke / 600));
        return new THREE.Color().setHSL(0.11 - frac * 0.04, 0.78, 0.48 + frac * 0.08);
      }
      if (part.category === 'composite') {
        const frac = Math.min(1, Math.max(0, nominal / 300));
        return new THREE.Color().setHSL(0.76 - frac * 0.06, 0.72, 0.44 + frac * 0.10);
      }
    }

    if (!(t > 0)) return new THREE.Color(0x4b5d72);
    // Crisp WT hangar thickness ramp (saturated green -> yellow -> orange -> red -> violet)
    const stops = [
      [0,   [0.14, 0.72, 0.54]],
      [20,  [0.24, 0.78, 0.28]],
      [60,  [0.86, 0.84, 0.16]],
      [130, [0.95, 0.48, 0.12]],
      [260, [0.88, 0.16, 0.18]],
      [500, [0.62, 0.14, 0.84]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t <= t1) {
        const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
        return new THREE.Color(
          c0[0] + (c1[0] - c0[0]) * u,
          c0[1] + (c1[1] - c0[1]) * u,
          c0[2] + (c1[2] - c0[2]) * u,
        );
      }
    }
    return new THREE.Color(0.64, 0.18, 0.88);
  }

  function xrayColorForNode(name) {
    const l = name.toLowerCase();
    if (/ammo|shell|rack|carousel|charge/.test(l)) return 0xf29f38;
    if (/engine|motor|transmission|gearbox/.test(l)) return 0x4ca3e8;
    if (/fuel|tank/.test(l)) return 0xd4b644;
    if (/radiator|cool/.test(l)) return 0x3ec4c4;
    if (/driver|gunner|commander|loader|crew|pilot/.test(l)) return 0xd6a584;
    if (/breech|cannon|gun|barrel|autoload/.test(l)) return 0xd9c25f;
    if (/optic|radar|fire_control|sight/.test(l)) return 0x7be07b;
    return 0x8ea3bd;
  }

  // -------------------------------------------------------------------------
  // Schema + Live Draft Resolution
  // -------------------------------------------------------------------------
  function getGroupParams(group) {
    const out = { ...group.currentParams };
    const gp = group.path;
    const prefix = gp.map((s) => s.toLowerCase()).join('/') + '::';
    for (const [k, u] of draftUnsets.entries()) {
      if (k.startsWith(prefix)) {
        if (Object.prototype.hasOwnProperty.call(group.stockParams, u.name)) {
          out[u.name] = group.stockParams[u.name];
        } else {
          delete out[u.name];
        }
      }
    }
    for (const [k, op] of draftOps.entries()) {
      if (k.startsWith(prefix)) out[op.name] = op.value;
    }
    return out;
  }

  function getPartOwnParams(part) {
    const out = { ...part.ownCurrentParams };
    const prefix = part.path.map((s) => s.toLowerCase()).join('/') + '::';
    for (const [k, u] of draftUnsets.entries()) {
      if (k.startsWith(prefix)) {
        if (Object.prototype.hasOwnProperty.call(part.ownStockParams, u.name)) {
          out[u.name] = part.ownStockParams[u.name];
        } else {
          delete out[u.name];
        }
      }
    }
    for (const [k, op] of draftOps.entries()) {
      if (k.startsWith(prefix)) out[op.name] = op.value;
    }
    return out;
  }

  function getEffectiveParams(part) {
    const grp = groupByNameLower.get(part.groupName.toLowerCase());
    const gp = grp ? getGroupParams(grp) : {};
    const pp = getPartOwnParams(part);
    return { ...gp, ...pp };
  }

  function isPartModified(part) {
    if (part.modified) return true;
    const pPrefix = part.path.map((s) => s.toLowerCase()).join('/') + '::';
    const gPrefix = ['damageparts', part.groupName.toLowerCase()].join('/') + '::';
    for (const k of draftOps.keys()) {
      if (k.startsWith(pPrefix) || k.startsWith(gPrefix)) return true;
    }
    return false;
  }

  function snapshotDraftState() {
    return {
      ops: [...draftOps.entries()].map(([k, v]) => [k, { ...v, path: [...v.path] }]),
      unsets: [...draftUnsets.entries()].map(([k, v]) => [k, { ...v, path: [...v.path] }]),
    };
  }

  function restoreDraftState(snap) {
    draftOps.clear();
    draftUnsets.clear();
    for (const [k, v] of snap.ops) draftOps.set(k, v);
    for (const [k, v] of snap.unsets) draftUnsets.set(k, v);
    updateUnsavedUi();
    refreshAllArmorColors();
    renderInspector();
    renderTree();
    resimulateLastShot();
  }

  let lastUndoPushAt = 0;
  function pushUndoSnapshot() {
    const now = performance.now();
    if (undoStack.length > 0 && now - lastUndoPushAt < 450) return;
    lastUndoPushAt = now;
    undoStack.push(snapshotDraftState());
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack.length = 0;
    updateUndoRedoUi();
  }

  function undoDraft() {
    if (undoStack.length === 0) return;
    redoStack.push(snapshotDraftState());
    restoreDraftState(undoStack.pop());
    updateUndoRedoUi();
    showToast('已撤销上一步修改', 'ok');
  }

  function redoDraft() {
    if (redoStack.length === 0) return;
    undoStack.push(snapshotDraftState());
    restoreDraftState(redoStack.pop());
    updateUndoRedoUi();
    showToast('已重做修改', 'ok');
  }

  function updateUndoRedoUi() {
    const bu = document.getElementById('btnUndo');
    const br = document.getElementById('btnRedo');
    if (bu) bu.disabled = undoStack.length === 0;
    if (br) br.disabled = redoStack.length === 0;
  }

  function setArmorParam(path, name, type, value, skipUndo = false) {
    if (!skipUndo) pushUndoSnapshot();
    const k = opKey(path, name);
    draftUnsets.delete(k);
    draftOps.set(k, { path, name, type, value });
    updateUnsavedUi();
    refreshAllArmorColors();
    renderTree();
    resimulateLastShot();
  }

  function unsetArmorParam(path, name, skipUndo = false) {
    if (!skipUndo) pushUndoSnapshot();
    const k = opKey(path, name);
    draftOps.delete(k);
    draftUnsets.set(k, { path, name });
    updateUnsavedUi();
    refreshAllArmorColors();
    renderTree();
    resimulateLastShot();
  }

  function updateUnsavedUi() {
    const cnt = draftOps.size + draftUnsets.size;
    const pill = document.getElementById('unsavedPill');
    const btn = document.getElementById('btnSaveMod');
    if (cnt > 0) {
      pill.style.display = '';
      pill.textContent = cnt + ' 项未保存';
      btn.disabled = false;
    } else {
      pill.style.display = 'none';
      btn.disabled = true;
    }
  }

  // -------------------------------------------------------------------------
  // Three.js Hangar Scene Init
  // -------------------------------------------------------------------------
  function initThree() {
    const host = document.getElementById('canvasHost');
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f1621);
    scene.fog = new THREE.FogExp2(0x0f1621, 0.016);

    // Studio Hangar PBR IBL Environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;

    camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.05, 500);
    camera.position.set(7.5, 3.8, 6.2);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 1.2;
    controls.maxDistance = 180;
    controls.addEventListener('start', () => { isOrbitDragging = true; });
    controls.addEventListener('end', () => { isOrbitDragging = false; });

    // 3-Point Hangar Studio Lighting
    const hemi = new THREE.HemisphereLight(0xc9dcf5, 0x222c38, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.45);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x78b8ff, 0.72);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // Hangar Floor & Subtle Turntable Grid
    const floorGeo = new THREE.CircleGeometry(65, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x131b26, roughness: 0.85, metalness: 0.15,
    });
    hangarFloor = new THREE.Mesh(floorGeo, floorMat);
    hangarFloor.position.y = -0.02;
    hangarFloor.receiveShadow = true;
    scene.add(hangarFloor);

    hangarGrid = new THREE.PolarGridHelper(18, 12, 6, 96, 0x2b3e57, 0x1c2838);
    hangarGrid.position.y = -0.015;
    scene.add(hangarGrid);

    rootGroup = new THREE.Group();
    visualGroup = new THREE.Group();
    armorGroup = new THREE.Group();
    xrayGroup = new THREE.Group();
    outlineGroup = new THREE.Group();
    xraySelGroup = new THREE.Group();
    shotGroup = new THREE.Group();
    rootGroup.add(visualGroup, armorGroup, xrayGroup, outlineGroup, xraySelGroup, shotGroup);
    scene.add(rootGroup);

    // Resize handling
    const onResize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pointer picking & hover raycast
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
    dom.addEventListener('pointerleave', () => {
      mouseNdc.set(-99, -99);
      hoveredMesh = null;
      document.getElementById('hoverHud').style.display = 'none';
    });
    dom.addEventListener('pointerdown', (e) => {
      if (e.button === 0) pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || !pointerDownPos) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerDownPos = null;
      if (Math.hypot(dx, dy) > 5) return; // drag, not click
      pickArmorAtCursor(e.ctrlKey || e.metaKey || e.shiftKey);
    });
    dom.addEventListener('dblclick', () => {
      if (selectedPartNames.size > 0) focusCameraOnSelected();
    });

    // Animation loop (60 FPS + smooth camera ease + persistent selection pulse)
    let tPrev = performance.now();
    const animate = (now) => {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - tPrev) / 1000);
      tPrev = now;

      if (camAnim) {
        camAnim.t += dt * 3.2;
        const u = 1 - Math.pow(1 - Math.min(1, camAnim.t), 3);
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, u);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, u);
        if (camAnim.t >= 1) camAnim = null;
      }

      if (explodeTarget !== null) {
        const diff = explodeTarget - explodeAmount;
        if (Math.abs(diff) < 0.004) {
          explodeAmount = explodeTarget;
          explodeTarget = null;
        } else {
          explodeAmount += diff * Math.min(1, dt * 10);
        }
        const rng = document.getElementById('rngExplode');
        const valEl = document.getElementById('explodeVal');
        if (rng) rng.value = explodeAmount.toFixed(2);
        if (valEl) valEl.textContent = Math.round(explodeAmount * 100) + '%';
        applyExplodeTransform();
      }

      // Pulse selected plates so the user always sees what they're editing!
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.0065);
      for (const low of selectedPartNames) {
        const m = armorMeshByLower.get(low);
        if (m && m.material) {
          m.material.emissive.setHex(0x00d4ff);
          m.material.emissiveIntensity = 0.38 + pulse * 0.42;
        }
      }
      for (const child of xraySelGroup.children) {
        if (child.material) child.material.opacity = 0.14 + pulse * 0.14;
      }

      // Throttled hover raycast (25 Hz)
      if (now - lastHoverCheck > 40 && mouseNdc.x > -2 && armorMeshes.length > 0 && !isOrbitDragging) {
        lastHoverCheck = now;
        updateHoverRaycast();
      }

      controls.update();
      renderer.render(scene, camera);
    };
    requestAnimationFrame(animate);
  }

  // -------------------------------------------------------------------------
  // Parse Binary WT3D Mesh Stream
  // -------------------------------------------------------------------------
  function parseWt3d(ab) {
    const dv = new DataView(ab);
    const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'WT3D') throw new Error('Invalid WT3D stream: ' + magic);
    const metaLen = dv.getUint32(4, true);
    const metaStr = new TextDecoder().decode(new Uint8Array(ab, 8, metaLen));
    const meta = JSON.parse(metaStr);
    const f32Start = 8 + metaLen;
    const f32Arr = new Float32Array(ab, f32Start, meta.f32Count);
    const u32Start = f32Start + meta.f32Count * 4;
    const u32Arr = new Uint32Array(ab, u32Start, meta.u32Count);
    return { meta, f32Arr, u32Arr };
  }

  function clearGroup(g) {
    while (g.children.length > 0) {
      const c = g.children[0];
      g.remove(c);
      if (c.geometry) c.geometry.dispose();
      if (c.material) {
        if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
        else c.material.dispose();
      }
    }
  }

  function buildSceneFromWt3d(wt3d) {
    clearGroup(visualGroup);
    clearGroup(armorGroup);
    clearGroup(xrayGroup);
    clearGroup(outlineGroup);
    clearGroup(xraySelGroup);
    clearGroup(shotGroup);
    lastShotRay = null;
    lastShotResult = null;
    const protResBox = document.getElementById('protResultBox');
    if (protResBox) protResBox.style.display = 'none';
    armorMeshes = [];
    armorMeshByLower.clear();
    armorWireMeshes = [];
    visualMaterials = [];
    hoveredMesh = null;

    const { meta, f32Arr, u32Arr } = wt3d;
    const activeClips = clipEnabled ? [clipPlane] : [];

    // 1. Visual High-Poly Exterior DynModel
    const ghostMat = new THREE.MeshPhysicalMaterial({
      color: 0x8ea3b8,
      roughness: 0.45,
      metalness: 0.35,
      transparent: true,
      opacity: ghostOpacity,
      depthWrite: false,
      side: THREE.DoubleSide,
      clippingPlanes: activeClips,
    });
    const solidExteriorMat = new THREE.MeshStandardMaterial({
      color: 0x5c6858,
      roughness: 0.52,
      metalness: 0.38,
      side: THREE.DoubleSide,
      clippingPlanes: activeClips,
    });
    const trackExteriorMat = new THREE.MeshStandardMaterial({
      color: 0x2a2f36,
      roughness: 0.78,
      metalness: 0.34,
      side: THREE.DoubleSide,
      clippingPlanes: activeClips,
    });
    visualMaterials = [ghostMat, solidExteriorMat, trackExteriorMat];

    let visTris = 0;
    for (const part of meta.visual || []) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(f32Arr.subarray(part.posOfs, part.posOfs + part.posLen), 3));
      if (part.normOfs !== null && part.normOfs !== undefined) {
        geo.setAttribute('normal', new THREE.BufferAttribute(f32Arr.subarray(part.normOfs, part.normOfs + part.posLen), 3));
      } else {
        geo.computeVertexNormals();
      }
      geo.setIndex(new THREE.BufferAttribute(u32Arr.subarray(part.idxOfs, part.idxOfs + part.idxLen), 1));
      geo.computeBoundingBox();
      const mesh = new THREE.Mesh(geo, ghostMat);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.fromArray(part.matrix);
      mesh.userData.baseMatrix = mesh.matrix.clone();
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      visualGroup.add(mesh);
      visTris += part.idxLen / 3;
    }

    // 2. X-Ray High-Detail Internal DynModel
    let xrayTris = 0;
    for (const part of meta.xray || []) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(f32Arr.subarray(part.posOfs, part.posOfs + part.posLen), 3));
      if (part.normOfs !== null && part.normOfs !== undefined) {
        geo.setAttribute('normal', new THREE.BufferAttribute(f32Arr.subarray(part.normOfs, part.normOfs + part.posLen), 3));
      } else {
        geo.computeVertexNormals();
      }
      geo.setIndex(new THREE.BufferAttribute(u32Arr.subarray(part.idxOfs, part.idxOfs + part.idxLen), 1));
      geo.computeBoundingBox();
      const mat = new THREE.MeshStandardMaterial({
        color: xrayColorForNode(part.name),
        roughness: 0.42,
        metalness: 0.25,
        side: THREE.DoubleSide,
        clippingPlanes: activeClips,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = part.name;
      mesh.matrixAutoUpdate = false;
      mesh.matrix.fromArray(part.matrix);
      mesh.userData.baseMatrix = mesh.matrix.clone();
      xrayGroup.add(mesh);
      xrayTris += part.idxLen / 3;
    }

    // 3. CollisionResource DM Armor & Module Meshes
    let collTris = 0;
    for (const node of meta.collision || []) {
      const low = node.name.toLowerCase();
      // Skip non-DM helper volumes like cls_body / cls_turret / bone_* unless present in DamageParts
      const schemaPart = partByNameLower.get(low);
      if (!schemaPart && !low.endsWith('_dm')) continue;

      const geo = new THREE.BufferGeometry();
      const posSlice = f32Arr.subarray(node.posOfs, node.posOfs + node.posLen);
      const idxSlice = u32Arr.subarray(node.idxOfs, node.idxOfs + node.idxLen);
      geo.setAttribute('position', new THREE.BufferAttribute(posSlice, 3));
      geo.setIndex(new THREE.BufferAttribute(idxSlice, 1));
      geo.computeVertexNormals();
      geo.computeBoundingBox();

      const baseColor = armorColorForPart(schemaPart);
      const mat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.46,
        metalness: 0.18,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        side: THREE.DoubleSide,
        clippingPlanes: activeClips,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.fromArray(node.matrix);
      mesh.updateMatrixWorld(true);
      mesh.userData = {
        partName: schemaPart ? schemaPart.name : node.name,
        partLower: low,
        schemaPart,
        baseMatrix: mesh.matrix.clone(),
        volEstMm: (() => {
          const sz = geo.boundingBox.getSize(new THREE.Vector3());
          const dims = [sz.x, sz.y, sz.z].filter((v) => v > 0.002).sort((a, b) => a - b);
          // Volumetric armor shortest/median thickness estimate in mm for effective heatmap display
          return dims.length > 0 ? Math.min(720, Math.round(dims[0] * 1000)) : 0;
        })(),
      };
      armorGroup.add(mesh);
      armorMeshes.push(mesh);
      armorMeshByLower.set(low, mesh);

      // Subtle dark crease lines for crisp plate boundaries (always subtle in armor mode, stronger when wireframe toggled)
      const edgeGeo = new THREE.EdgesGeometry(geo, 24);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0x090e14, transparent: true, opacity: showWireframe ? 0.58 : 0.22, clippingPlanes: activeClips,
      });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.matrixAutoUpdate = false;
      edges.matrix.fromArray(node.matrix);
      edges.visible = true;
      armorGroup.add(edges);
      armorWireMeshes.push({ line: edges, owner: mesh });

      // War Thunder generates tank tracks procedurally at runtime (not static DynModel rigids),
      // so add the exact 3D collision track belts into visualGroup for complete Exterior High-Poly rendering!
      if (/^track_[lr](_\d+)?_dm$/.test(low)) {
        const trackMesh = new THREE.Mesh(geo.clone(), trackExteriorMat);
        trackMesh.matrixAutoUpdate = false;
        trackMesh.matrix.fromArray(node.matrix);
        trackMesh.userData.baseMatrix = trackMesh.matrix.clone();
        trackMesh.userData.isTrackVisual = true;
        trackMesh.castShadow = true;
        trackMesh.receiveShadow = true;
        visualGroup.add(trackMesh);
      }

      collTris += node.idxLen / 3;
    }

    // Center & frame camera using model bbox
    const bb = meta.bbox || [-3, 0, -2, 3, 2.5, 2];
    const minV = new THREE.Vector3(bb[0], bb[1], bb[2]);
    const maxV = new THREE.Vector3(bb[3], bb[4], bb[5]);
    modelCenter = minV.clone().add(maxV).multiplyScalar(0.5);
    modelRadius = Math.max(2.0, minV.distanceTo(maxV) * 0.5);

    // Dynamically scale camera frustum, fog, and floor to fit tanks AND 260m battleships cleanly
    camera.near = Math.max(0.05, modelRadius * 0.004);
    camera.far = Math.max(600, modelRadius * 24);
    camera.updateProjectionMatrix();
    controls.minDistance = Math.max(0.8, modelRadius * 0.15);
    controls.maxDistance = Math.max(120, modelRadius * 9);
    scene.fog.density = Math.min(0.016, 0.08 / Math.max(5, modelRadius));
    const floorScale = Math.max(1, modelRadius / 7);
    if (hangarFloor) {
      hangarFloor.scale.set(floorScale, 1, floorScale);
      hangarFloor.position.y = minV.y - 0.04;
    }
    if (hangarGrid) {
      hangarGrid.scale.set(floorScale, 1, floorScale);
      hangarGrid.position.y = minV.y - 0.03;
    }

    // Precompute compact, floor-safe radial explode vectors from modelCenter so 100% stays cleanly inside view!
    const floorY = minV.y;
    const initExplodeVec = (m, layerBias = 0) => {
      const bbLocal = m.geometry && m.geometry.boundingBox;
      if (!bbLocal || !m.userData.baseMatrix) return;
      const bbWorld = bbLocal.clone().applyMatrix4(m.userData.baseMatrix);
      const c = bbWorld.getCenter(new THREE.Vector3());
      const radial = c.sub(modelCenter);
      const dist = radial.length();
      if (dist < 1e-3) radial.set(0, 1, 0);
      else radial.normalize();
      // Bounded onion-peel expansion: outer layers travel farther, but capped so nothing flies off-screen
      const rawMag = (modelRadius * 0.14 + dist * 0.34) * (1 + layerBias);
      const mag = Math.min(modelRadius * 0.56, rawMag);
      const ofs = radial.multiplyScalar(mag);
      // Clamp vertical spread: never let plates sink below the hangar floor or fly above camera top
      if (bbWorld.min.y + ofs.y < floorY + 0.04) {
        ofs.y = Math.max(0, floorY + 0.04 - bbWorld.min.y);
      }
      ofs.y = Math.min(ofs.y, modelRadius * 0.42);
      m.userData.explodeOffset = ofs;
    };
    for (const m of armorMeshes) {
      const sp = m.userData.schemaPart;
      const bias = sp && sp.hidableExternal ? 0.25 : (sp && sp.category === 'era' ? 0.30 : (sp && sp.category === 'composite' ? 0.08 : 0));
      initExplodeVec(m, bias);
    }
    for (const m of xrayGroup.children) initExplodeVec(m, -0.22);
    for (const m of visualGroup.children) initExplodeVec(m, 0.10);

    // Reset explode slider on vehicle change
    explodeAmount = 0;
    explodeTarget = null;
    const rngExp = document.getElementById('rngExplode');
    const valExp = document.getElementById('explodeVal');
    if (rngExp) rngExp.value = '0';
    if (valExp) valExp.textContent = '0%';

    // Update clipping slider bounds
    updateClipPlane();
    refreshAllArmorColors();
    applyViewMode();
    resetCamera(false);

    document.getElementById('meshStats').textContent =
      `模型 ${meta.model} (${meta.grp}) · 装甲网格 ${armorMeshes.length} 块 (${Math.round(collTris).toLocaleString()} 面) · 外观高模 ${Math.round(visTris).toLocaleString()} 面 · X光 ${Math.round(xrayTris).toLocaleString()} 面`;
  }

  function resetCamera(animated = true) {
    const dist = modelRadius * 2.15;
    const toPos = new THREE.Vector3(
      modelCenter.x + dist * 0.72,
      modelCenter.y + dist * 0.36,
      modelCenter.z + dist * 0.65,
    );
    if (animated) {
      camAnim = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget: modelCenter.clone(), t: 0 };
    } else {
      camera.position.copy(toPos);
      controls.target.copy(modelCenter);
      controls.update();
    }
  }

  function focusCameraOnSelected() {
    const box = new THREE.Box3();
    let count = 0;
    for (const low of selectedPartNames) {
      const m = armorMeshByLower.get(low);
      if (!m || !m.geometry) continue;
      const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
      box.union(b);
      count++;
    }
    if (count === 0) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const rad = Math.max(0.7, size.length() * 0.5);
    // Keep current viewing direction or bias slightly outward from model center
    const dir = center.clone().sub(modelCenter);
    if (dir.lengthSq() < 0.05) dir.set(1, 0.5, 1);
    dir.y = Math.max(dir.y, 0.35);
    dir.normalize();
    const toPos = center.clone().addScaledVector(dir, Math.max(rad * 2.8, 2.4));
    camAnim = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget: center, t: 0 };
  }

  // -------------------------------------------------------------------------
  // View Modes, Highlighting & Clipping
  // -------------------------------------------------------------------------
  function applyViewMode() {
    if (!visualGroup) return;
    const [ghostMat, solidMat, trackMat] = visualMaterials;
    const isArmor = viewMode === 'armor' || viewMode === 'protection';
    const isProt = viewMode === 'protection';
    const isXray = viewMode === 'xray';
    const isExt = viewMode === 'exterior';
    const isHybrid = viewMode === 'hybrid';

    const protHud = document.getElementById('protHud');
    if (protHud) protHud.style.display = isProt ? 'block' : 'none';
    if (shotGroup) shotGroup.visible = isProt || isHybrid || isXray;

    visualGroup.visible = true;
    for (const m of visualGroup.children) {
      if (isExt) {
        m.material = m.userData.isTrackVisual && trackMat ? trackMat : solidMat;
      } else {
        m.material = ghostMat;
      }
    }
    if (ghostMat) {
      const baseGhost = isHybrid ? Math.max(0.35, ghostOpacity) : ghostOpacity;
      const fadedGhost = explodeAmount > 0.01 ? baseGhost * Math.max(0, 1 - explodeAmount * 2.2) : baseGhost;
      ghostMat.opacity = fadedGhost;
      ghostMat.visible = fadedGhost > 0.01;
    }

    xrayGroup.visible = isXray || isHybrid || (isProt && lastShotResult && lastShotResult.verdict === 'pen');
    armorGroup.visible = isArmor || isHybrid || isXray;

    for (const m of armorMeshes) {
      const sp = m.userData.schemaPart;
      const low = m.userData.partLower;
      let vis = true;
      if (isolatedNames && !isolatedNames.has(low)) vis = false;
      if (hiddenParts.has(low)) vis = false;
      if (hideExternal && sp && sp.hidableExternal) vis = false;
      if (isXray) {
        // In X-Ray mode only show internal DM hitboxes faintly (or selected ones)
        vis = vis && (isInternalPart(sp) || selectedPartNames.has(low));
      } else if (isArmor) {
        // Hide internal DM boxes unless selected or explicitly present with armorThickness > 15 (e.g. tracks/engine)
        if (isInternalPart(sp) && !selectedPartNames.has(low)) {
          const eff = getEffectiveParams(sp);
          if (!(Number(eff.armorThickness) > 15) || isCrewPartName(sp.name)) vis = false;
        }
      }
      m.visible = vis;
      const protXrayFade = isProt && lastShotResult && (lastShotResult.verdict === 'pen' || lastShotResult.verdict === 'possible') && !selectedPartNames.has(low);
      m.material.transparent = (isXray && !selectedPartNames.has(low)) || protXrayFade;
      m.material.opacity = isXray && !selectedPartNames.has(low) ? 0.28 : (protXrayFade ? 0.42 : 1.0);
      m.material.depthWrite = !protXrayFade && !(isXray && !selectedPartNames.has(low));
    }

    for (const w of armorWireMeshes) {
      w.line.visible = w.owner.visible && (showWireframe || isArmor || isHybrid);
      w.line.material.opacity = showWireframe ? 0.58 : 0.22;
    }
    applyExplodeTransform();
  }

  /** Radially expand armor plates, internal modules, and exterior parts from modelCenter. */
  function applyExplodeTransform() {
    if (!armorGroup) return;
    const tMat = new THREE.Matrix4();
    const moveMesh = (m, scale) => {
      const base = m.userData.baseMatrix;
      const ofs = m.userData.explodeOffset;
      if (!base) return;
      if (scale > 0.0005 && ofs) {
        tMat.makeTranslation(ofs.x * scale, ofs.y * scale, ofs.z * scale);
        m.matrix.multiplyMatrices(tMat, base);
      } else {
        m.matrix.copy(base);
      }
      m.updateMatrixWorld(true);
    };

    for (const m of armorMeshes) moveMesh(m, explodeAmount);
    for (const w of armorWireMeshes) {
      w.line.matrix.copy(w.owner.matrix);
      w.line.updateMatrixWorld(true);
    }
    for (const m of xrayGroup.children) moveMesh(m, explodeAmount);
    // In exterior high-poly mode, explode the exterior shell itself; in armor/xray/hybrid fade ghost shell smoothly
    const visScale = viewMode === 'exterior' ? explodeAmount : 0;
    for (const m of visualGroup.children) moveMesh(m, visScale);

    const [ghostMat] = visualMaterials;
    if (ghostMat && viewMode !== 'exterior') {
      const baseGhost = viewMode === 'hybrid' ? Math.max(0.35, ghostOpacity) : ghostOpacity;
      const faded = explodeAmount > 0.01 ? baseGhost * Math.max(0, 1 - explodeAmount * 2.2) : baseGhost;
      ghostMat.opacity = faded;
      ghostMat.visible = faded > 0.01;
    }
    rebuildSelectionVisuals();
  }

  function refreshAllArmorColors() {
    for (const m of armorMeshes) {
      const sp = m.userData.schemaPart;
      const low = m.userData.partLower;
      const col = armorColorForPart(sp);
      m.material.color.copy(col);
      if (!selectedPartNames.has(low)) {
        m.material.emissive.setHex(0x000000);
        m.material.emissiveIntensity = 0;
      }
    }
  }

  /** Persistent glowing outline + see-through X-ray ghost on every selected plate! */
  function rebuildSelectionVisuals() {
    clearGroup(outlineGroup);
    clearGroup(xraySelGroup);
    const activeClips = clipEnabled ? [clipPlane] : [];

    for (const m of armorMeshes) {
      const low = m.userData.partLower;
      if (!selectedPartNames.has(low)) {
        m.material.emissive.setHex(0x000000);
        m.material.emissiveIntensity = 0;
        continue;
      }
      // 1. Crisp cyan wireframe outline
      const eGeo = new THREE.EdgesGeometry(m.geometry, 15);
      const eMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        depthTest: false,
        transparent: true,
        opacity: 0.95,
        clippingPlanes: activeClips,
      });
      const line = new THREE.LineSegments(eGeo, eMat);
      line.matrixAutoUpdate = false;
      line.matrix.copy(m.matrix);
      line.renderOrder = 100;
      outlineGroup.add(line);

      // 2. See-through pulse silhouette so inner plates stay visible through outer armor
      const xMat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.2,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        clippingPlanes: activeClips,
      });
      const xMesh = new THREE.Mesh(m.geometry.clone(), xMat);
      xMesh.matrixAutoUpdate = false;
      xMesh.matrix.copy(m.matrix);
      xMesh.renderOrder = 99;
      xraySelGroup.add(xMesh);
    }
  }

  function updateClipPlane() {
    const axis = document.getElementById('clipAxis').value;
    const t = Number(document.getElementById('clipSlider').value); // -1..1
    const inv = document.getElementById('clipInvert').checked ? -1 : 1;
    const normal = new THREE.Vector3(
      axis === 'x' ? -inv : 0,
      axis === 'y' ? -inv : 0,
      axis === 'z' ? -inv : 0,
    );
    const c = axis === 'x' ? modelCenter.x : axis === 'y' ? modelCenter.y : modelCenter.z;
    const worldCoord = c + t * modelRadius * 1.15;
    clipPlane.set(normal, inv * worldCoord);

    const activeClips = clipEnabled ? [clipPlane] : [];
    for (const m of visualMaterials) m.clippingPlanes = activeClips;
    for (const m of armorMeshes) m.material.clippingPlanes = activeClips;
    for (const w of armorWireMeshes) w.line.material.clippingPlanes = activeClips;
    for (const m of xrayGroup.children) if (m.material) m.material.clippingPlanes = activeClips;
    for (const m of outlineGroup.children) if (m.material) m.material.clippingPlanes = activeClips;
    for (const m of xraySelGroup.children) if (m.material) m.material.clippingPlanes = activeClips;
  }

  // -------------------------------------------------------------------------
  // Hover Raycast & Volumetric Protection Analysis
  // -------------------------------------------------------------------------
  function computeEffectiveEquivalents(part, losMm, isVolumetricRay) {
    const eff = getEffectiveParams(part);
    const acName = String(eff.armorClass || '');
    const acInfo = (currentSchema && currentSchema.armorClasses && currentSchema.armorClasses[acName]) || {};
    const matQual = Number(acInfo.armorQuality ?? 1.0);
    const keQual = eff.genericArmorQuality !== undefined ? Number(eff.genericArmorQuality) : matQual;
    const ceQual = eff.cumulativeArmorQuality !== undefined ? Number(eff.cumulativeArmorQuality) : keQual;
    let ke = losMm * keQual;
    let ce = losMm * ceQual;
    if (eff.kineticProtectionEquivalent !== undefined) ke += Number(eff.kineticProtectionEquivalent);
    if (eff.cumulativeProtectionEquivalent !== undefined) ce += Number(eff.cumulativeProtectionEquivalent);
    if (eff.armorEffectiveThicknessMax !== undefined) {
      const cap = Number(eff.armorEffectiveThicknessMax);
      ke = Math.min(ke, cap);
      ce = Math.min(ce, cap);
    }
    if (eff.genericEffectiveThicknessMax !== undefined) ke = Math.min(ke, Number(eff.genericEffectiveThicknessMax));
    if (eff.cumulativeEffectiveThicknessMax !== undefined) ce = Math.min(ce, Number(eff.cumulativeEffectiveThicknessMax));
    return { ke, ce, acName, keQual, ceQual, isVolumetricRay };
  }

  function updateHoverRaycast() {
    const hud = document.getElementById('hoverHud');
    const visibleArmor = armorMeshes.filter((m) => m.visible);
    if (visibleArmor.length === 0) { hud.style.display = 'none'; return; }

    raycaster.setFromCamera(mouseNdc, camera);
    const hits = raycaster.intersectObjects(visibleArmor, false);

    // Filter out hits clipped by active clipping plane
    const validHits = clipEnabled
      ? hits.filter((h) => clipPlane.distanceToPoint(h.point) >= -0.001)
      : hits;

    if (validHits.length === 0) {
      hoveredMesh = null;
      hud.style.display = 'none';
      return;
    }

    const first = validHits[0];
    hoveredMesh = first.object;
    const part = first.object.userData.schemaPart;
    const partName = first.object.userData.partName;

    // Group ray hits per mesh to measure volumetric 3D entry-to-exit distance!
    const hitsByMesh = new Map();
    for (const h of validHits) {
      if (!hitsByMesh.has(h.object)) hitsByMesh.set(h.object, []);
      hitsByMesh.get(h.object).push(h);
    }

    const rayDir = raycaster.ray.direction.clone().normalize();
    const layers = [];
    let totalKe = 0, totalCe = 0;

    for (const [mesh, mHits] of hitsByMesh.entries()) {
      const p = mesh.userData.schemaPart;
      if (!p) continue;
      const eff = getEffectiveParams(p);
      const nominal = Number(eff.armorThickness ?? 0);
      // Impact angle against world normal
      const nLocal = mHits[0].face ? mHits[0].face.normal.clone() : new THREE.Vector3(0, 1, 0);
      const nWorld = nLocal.transformDirection(mesh.matrixWorld).normalize();
      const cosA = Math.max(0.08, Math.abs(nWorld.dot(rayDir)));
      const angleDeg = Math.acos(Math.min(1, cosA)) * (180 / Math.PI);

      let losMm = nominal / cosA;
      let volMeasured = false;
      if (eff.variableThickness === true && mHits.length >= 2) {
        // Real 3D entry-to-exit thickness in meters -> mm!
        const distM = Math.abs(mHits[1].distance - mHits[0].distance);
        if (distM > 0.001 && distM < 3.0) {
          losMm = distM * 1000;
          volMeasured = true;
        }
      }
      const eq = computeEffectiveEquivalents(p, losMm, volMeasured);
      layers.push({ p, nominal, angleDeg, losMm, ...eq });
      totalKe += eq.ke;
      totalCe += eq.ce;
      if (layers.length >= 6) break;
    }

    const primary = layers[0];
    if (!primary) {
      hud.innerHTML = `<div class="hh-title">${esc(partName)}</div><div class="hh-sub">未在 DamageParts 中定义</div>`;
      hud.style.display = '';
      return;
    }

    const volTag = primary.isVolumetricRay ? ' (3D实测体积)' : (primary.p.isVolumetric ? ' (体积装甲)' : '');
    let html = '';

    // In Protection Analysis mode, prepend WT Hangar-style live penetration verdict!
    if (viewMode === 'protection') {
      const sim = evaluateBallisticRay(raycaster.ray.origin.clone(), rayDir.clone());
      if (sim) {
        const cls = sim.verdict;
        const vTxt = cls === 'stop' ? '🛡 装甲未被击穿'
          : cls === 'ricochet' ? `⚡ 高概率跳弹 (${Math.round(sim.ricochetProb * 100)}%)`
          : cls === 'possible' ? `⚠ 可能击穿 / 跳弹风险 (${Math.round(sim.ricochetProb * 100)}%)`
          : (sim.killReason ? `💀 ${sim.killReason}` : `💥 可以击穿 (进车余穿 ${Math.round(sim.entryRemainingPen)} mm)`);
        const crewHint = sim.killedCrew.length > 0 ? ` · 乘员 -${sim.killedCrew.length}/${sim.totalCrew}` : '';
        html += `<div class="verdict-banner ${cls}" style="margin-bottom:6px;padding:4px 6px;font-size:11.5px">${vTxt}${crewHint}</div>`;
      }
    }

    html += `<div class="hh-title">${esc(primary.p.name)}</div>`
      + `<div class="hh-sub">分组: ${esc(primary.p.groupName)} · 材质: ${esc(primary.acName || '默认')}${volTag}</div>`
      + `<div class="hh-grid">`
      + `<span>名义厚度</span><span class="hh-val">${primary.nominal.toFixed(1)} mm</span>`
      + `<span>入射角</span><span class="hh-val">${primary.angleDeg.toFixed(1)}°</span>`
      + `<span>射线等效厚度 (LOS)</span><span class="hh-val">${primary.losMm.toFixed(1)} mm</span>`
      + `<span>穿甲等效 (KE ×${primary.keQual.toFixed(2)})</span><span class="hh-val">${primary.ke.toFixed(0)} mm</span>`
      + `<span>破甲等效 (CE ×${primary.ceQual.toFixed(2)})</span><span class="hh-val">${primary.ce.toFixed(0)} mm</span>`
      + `</div>`;

    if (layers.length > 1) {
      html += `<div class="hh-stack"><div style="color:var(--accent);margin-bottom:3px">穿透多层堆栈 (${layers.length} 层 · 总 KE ${totalKe.toFixed(0)} / CE ${totalCe.toFixed(0)} mm)</div>`;
      for (const l of layers) {
        html += `<div class="hh-stack-row"><span class="mono">${esc(l.p.name)}</span><span>${l.losMm.toFixed(0)}mm (KE ${l.ke.toFixed(0)})</span></div>`;
      }
      html += `</div>`;
    }
    hud.innerHTML = html;
    hud.style.display = '';
  }

  // -------------------------------------------------------------------------
  // WT Hangar-Style Protection Analysis (Ballistic Simulation + 3D Shot)
  // -------------------------------------------------------------------------
  function getActiveShell() {
    const sel = document.getElementById('protShellSelect');
    const id = sel ? sel.value : 'dm53_l55';
    let sh = attackerShells.find((s) => s.id === id) || BUILTIN_SHELLS.find((s) => s.id === id) || BUILTIN_SHELLS[0];
    if (sh.id === '__custom__') {
      const kind = document.getElementById('protCustomKind').value;
      const pen = Math.max(5, Number(document.getElementById('protCustomPen').value) || 600);
      const cal = Math.max(7, Number(document.getElementById('protCustomCal').value) || 120);
      sh = {
        id: '__custom__',
        name: `自定义 ${cal}mm ${kind}`,
        kind,
        caliberMm: cal,
        speed: kind === 'APFSDS' ? 1700 : (kind === 'KE' ? 950 : 900),
        pen0: pen, pen500: pen, pen1000: pen, pen2000: pen,
        ricochet0: kind === 'APFSDS' ? 78 : (kind === 'KE' ? 60 : 74),
        ricochet100: kind === 'APFSDS' ? 81 : (kind === 'KE' ? 65 : 78),
      };
    }
    // Distance interpolation across 0 / 500 / 1000 / 2000 / 3000m
    const d = protDistance;
    let pen = sh.pen500;
    if (d <= 500) pen = sh.pen0 + (sh.pen500 - sh.pen0) * (d / 500);
    else if (d <= 1000) pen = sh.pen500 + (sh.pen1000 - sh.pen500) * ((d - 500) / 500);
    else if (d <= 2000) pen = sh.pen1000 + (sh.pen2000 - sh.pen1000) * ((d - 1000) / 1000);
    else pen = Math.max(5, sh.pen2000 - (sh.pen1000 - sh.pen2000) * ((d - 2000) / 1000));
    return { ...sh, penAtDist: Math.max(5, Math.round(pen)) };
  }

  function updateProtShellMeta() {
    const sh = getActiveShell();
    const isCustom = document.getElementById('protShellSelect')?.value === '__custom__';
    const customRow = document.getElementById('protCustomRow');
    if (customRow) customRow.style.display = isCustom ? 'flex' : 'none';
    const el = document.getElementById('protShellMeta');
    if (el) {
      const dmgMode = (sh.kind === 'CE' || sh.kind === 'ATGM_TANDEM') ? 'CE 破甲' : 'KE 穿甲';
      const tandemTxt = sh.kind === 'ATGM_TANDEM' ? ' · 串联破ERA' : '';
      el.textContent = `${sh.name} @ ${protDistance}m · 穿深 ${sh.penAtDist} mm (${dmgMode}${tandemTxt}) · 口径 ${sh.caliberMm}mm · 跳弹 ${sh.ricochet0}°~${sh.ricochet100}°`;
    }
  }

  /** Strict crew DM hitbox matcher (never misclassifies autoloader, optics, or driver_controls as crew!). */
  const CREW_DM_RE = /^(driver|gunner|commander|loader|machine_gunner|radio_operator|pilot)(\d*|_\d+)?_dm$/i;

  function isCrewPartName(rawName) {
    return CREW_DM_RE.test(String(rawName || '').trim());
  }

  function isInternalPart(sp) {
    if (!sp) return false;
    if (sp.category === 'internal') return true;
    const g = String(sp.groupName || '').toLowerCase();
    if (g === 'crew' || g === 'ammo' || g === 'engine' || g === 'transmission' || g === 'fuel_tanks' || g === 'radiators') return true;
    return isCrewPartName(sp.name);
  }

  /** Classify an internal DM hitbox into Chinese kill-cam label & role (crew / ammo / module). */
  function describeInternalModule(rawName) {
    const l = String(rawName || '').toLowerCase().trim();
    // 1. Strict crew match FIRST
    if (CREW_DM_RE.test(l)) {
      if (l.startsWith('driver')) return { label: '驾驶员', role: 'crew' };
      if (l.startsWith('machine_gunner')) return { label: '机电员', role: 'crew' };
      if (l.startsWith('gunner')) return { label: '炮手', role: 'crew' };
      if (l.startsWith('commander')) return { label: '车长', role: 'crew' };
      if (l.startsWith('loader')) return { label: '装填手', role: 'crew' };
      if (l.startsWith('radio_operator')) return { label: '通信员', role: 'crew' };
      if (l.startsWith('pilot')) return { label: '飞行员', role: 'crew' };
    }
    // 2. Specific non-crew internal modules (check autoloader / optics / controls BEFORE generic keywords!)
    if (/autoloader/.test(l)) return { label: '自动装弹机', role: 'module' };
    if (/ammo|shell|rack|carousel|charge/.test(l)) return { label: '弹药架', role: 'ammo' };
    if (/driver_controls/.test(l)) return { label: '驾驶操纵机构', role: 'module' };
    if (/panoramic_sight|optic|sight/.test(l)) return { label: '观瞄设备', role: 'module' };
    if (/cannon_breech|breech/.test(l)) return { label: '炮闩', role: 'module' };
    if (/engine|motor/.test(l)) return { label: '发动机', role: 'module' };
    if (/transmission|gearbox/.test(l)) return { label: '变速箱', role: 'module' };
    if (/drive_turret_h/.test(l)) return { label: '炮塔方向机', role: 'module' };
    if (/drive_turret_v/.test(l)) return { label: '炮塔高低机', role: 'module' };
    if (/fuel|tank/.test(l)) return { label: '油箱', role: 'module' };
    if (/radiator|cool/.test(l)) return { label: '散热器', role: 'module' };
    if (/fire_control/.test(l)) return { label: '火控系统', role: 'module' };
    if (/electronic|radar|battery/.test(l)) return { label: '电子/电源设备', role: 'module' };
    if (/gun_barrel|barrel/.test(l)) return { label: '主炮炮管', role: 'module' };
    if (/wheel/.test(l)) return { label: '负重轮', role: 'module' };
    if (/track/.test(l)) return { label: '履带', role: 'module' };
    return { label: rawName, role: 'module' };
  }

  function evaluateBallisticRay(origin, dir) {
    // Separate exterior/structural armor plates from internal crew & modules!
    // Always raycast ALL internal DM hitboxes (even when hidden in armor view) so crew/ammo/breech/engine hits are accurately detected.
    const armorTargets = armorMeshes.filter((m) => {
      if (!m.visible) return false;
      const sp = m.userData.schemaPart;
      return !isInternalPart(sp);
    });
    const internalTargets = armorMeshes.filter((m) => {
      const sp = m.userData.schemaPart;
      return isInternalPart(sp);
    });
    if (armorTargets.length === 0) return null;

    const rc = new THREE.Raycaster(origin, dir);
    const rawArmorHits = rc.intersectObjects(armorTargets, false);
    const rawIntHits = rc.intersectObjects(internalTargets, false);
    const filterClip = (arr) => clipEnabled ? arr.filter((h) => clipPlane.distanceToPoint(h.point) >= -0.001) : arr;
    const armorHits = filterClip(rawArmorHits);
    const intHits = filterClip(rawIntHits);
    if (armorHits.length === 0) return null;

    // Group entry/exit hits per mesh, sorted by earliest ray distance (exact front-to-back physical order!)
    const hitsByMesh = new Map();
    for (const h of [...armorHits, ...intHits].sort((a, b) => a.distance - b.distance)) {
      if (!hitsByMesh.has(h.object)) hitsByMesh.set(h.object, []);
      hitsByMesh.get(h.object).push(h);
    }
    const orderedMeshes = [...hitsByMesh.entries()].sort((a, b) => a[1][0].distance - b[1][0].distance);

    const sh = getActiveShell();
    const isCe = sh.kind === 'CE' || sh.kind === 'ATGM_TANDEM';
    let tandemUnused = sh.kind === 'ATGM_TANDEM';

    let remaining = sh.penAtDist;
    let entryArmorEff = 0;
    let entryRemainingPen = sh.penAtDist;
    let penetratedInterior = false;
    let maxRicochetProb = 0;
    let ricocheted = false;
    let ricochetPoint = null;
    let ricochetDir = null;
    let stopPoint = null;
    let spallOrigin = null;
    const layers = [];
    const damagedMap = new Map(); // lower -> { name, label, role, severity: 'direct'|'spall', mesh }

    const recordInternalDamage = (mesh, rawName, severity) => {
      const low = String(rawName || '').toLowerCase();
      if (!low) return;
      const info = describeInternalModule(rawName);
      const prev = damagedMap.get(low);
      if (!prev || (prev.severity === 'spall' && severity === 'direct')) {
        damagedMap.set(low, { name: rawName, ...info, severity, mesh });
      }
    };

    for (const [mesh, mHits] of orderedMeshes) {
      const p = mesh.userData.schemaPart;
      if (!p) continue;
      const eff = getEffectiveParams(p);
      const nominal = Number(eff.armorThickness ?? 0);
      const hitPt = mHits[0].point.clone();

      // CASE A: Internal crew / module inside the vehicle!
      if (isInternalPart(p)) {
        if (remaining <= 0) break;
        if (!penetratedInterior) {
          penetratedInterior = true;
          entryRemainingPen = remaining;
          if (!spallOrigin) spallOrigin = layers.length > 0 ? layers[layers.length - 1].hitPt.clone() : hitPt.clone();
        }
        recordInternalDamage(mesh, p.name, 'direct');
        // Heavy internal blocks (engine / transmission / breech) still absorb residual shell penetration
        const modAbsorb = nominal > 15 ? nominal * 0.65 : 0;
        if (modAbsorb > 0) {
          remaining -= modAbsorb;
          if (remaining <= 0) {
            stopPoint = hitPt;
            break;
          }
        }
        continue;
      }

      // CASE B: Exterior / structural armor plate
      const nLocal = mHits[0].face ? mHits[0].face.normal.clone() : new THREE.Vector3(0, 1, 0);
      const nWorld = nLocal.transformDirection(mesh.matrixWorld).normalize();
      if (nWorld.dot(dir) > 0) nWorld.negate();
      const cosA = Math.max(0.06, Math.abs(nWorld.dot(dir)));
      const angleDeg = Math.acos(Math.min(1, cosA)) * (180 / Math.PI);

      // Overmatch reduces ricochet probability (WT 3x / 7x caliber overmatch rule)
      let ric0 = sh.ricochet0;
      let ric100 = sh.ricochet100;
      if (!isCe && nominal > 0 && sh.caliberMm >= nominal * 3) {
        const boost = sh.caliberMm >= nominal * 7 ? 18 : 9;
        ric0 += boost;
        ric100 += boost;
      }
      let ricProb = 0;
      if (angleDeg >= ric100) ricProb = 1;
      else if (angleDeg > ric0) ricProb = (angleDeg - ric0) / Math.max(1, ric100 - ric0);
      if (!penetratedInterior) maxRicochetProb = Math.max(maxRicochetProb, ricProb);

      let losMm = nominal / cosA;
      let volMeasured = false;
      if (eff.variableThickness === true && mHits.length >= 2) {
        const distM = Math.abs(mHits[1].distance - mHits[0].distance);
        if (distM > 0.001 && distM < 3.0) {
          losMm = distM * 1000;
          volMeasured = true;
        }
      }
      const eq = computeEffectiveEquivalents(p, losMm, volMeasured);
      let plateEff = isCe ? eq.ce : eq.ke;
      let tandemBypassed = false;
      if (tandemUnused && p.category === 'era') {
        plateEff = Math.min(plateEff, losMm * 0.35);
        tandemUnused = false;
        tandemBypassed = true;
      }

      if (ricProb >= 0.99 && layers.length === 0) {
        ricocheted = true;
        ricochetPoint = hitPt;
        ricochetDir = dir.clone().reflect(nWorld).normalize();
        layers.push({ p, nominal, angleDeg, losMm, plateEff, ricProb, status: 'ricochet', hitPt, tandemBypassed });
        break;
      }

      const penBefore = remaining;
      remaining -= plateEff;
      if (!penetratedInterior) {
        entryArmorEff += plateEff;
        entryRemainingPen = remaining;
      }
      const status = remaining > 0 ? 'pen' : 'stop';
      layers.push({ p, nominal, angleDeg, losMm, plateEff, ricProb, penBefore, penAfter: remaining, status, hitPt, tandemBypassed, afterInterior: penetratedInterior });
      if (status === 'pen' && !penetratedInterior) {
        spallOrigin = mHits.length >= 2 ? mHits[1].point.clone() : hitPt.clone();
      }
      if (status === 'stop') {
        stopPoint = hitPt;
        break;
      }
      if (layers.length >= 10) break;
    }

    if (layers.length === 0) return null;
    const impactPoint = layers[0].hitPt;
    const exitPoint = spallOrigin || layers[layers.length - 1].hitPt;

    // Did the shell penetrate INTO the tank?
    // Either it already hit internal crew/modules with remaining pen, OR it punched cleanly through ALL armor plates on the ray!
    const didPenetrate = !ricocheted && (penetratedInterior || remaining > 0);
    if (didPenetrate && !penetratedInterior) {
      entryRemainingPen = remaining;
    }

    // Cast post-penetration 3D spall cone (16 rays, 14° half-angle) from the entry armor into ALL internal DM hitboxes!
    if (didPenetrate && internalTargets.length > 0) {
      const up = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const uAxis = new THREE.Vector3().crossVectors(dir, up).normalize();
      const vAxis = new THREE.Vector3().crossVectors(dir, uAxis).normalize();
      const coneRays = [dir.clone()];
      const spread = 0.24; // ~14 deg WT APFSDS/AP spall cone
      for (let k = 0; k < 16; k++) {
        const ang = (k / 16) * Math.PI * 2;
        const rScale = k % 2 === 0 ? spread : spread * 0.52;
        coneRays.push(dir.clone().addScaledVector(uAxis, Math.cos(ang) * rScale).addScaledVector(vAxis, Math.sin(ang) * rScale).normalize());
      }
      const spallStart = exitPoint.clone().addScaledVector(dir, 0.03);
      const maxSpallDist = Math.min(modelRadius * 1.15, 3.6);
      for (const rDir of coneRays) {
        const sr = new THREE.Raycaster(spallStart, rDir, 0, maxSpallDist);
        const sHits = sr.intersectObjects(internalTargets, false);
        for (const shHit of sHits.slice(0, 4)) {
          const nm = shHit.object.userData && shHit.object.userData.partName;
          if (nm) recordInternalDamage(shHit.object, nm, 'spall');
        }
      }
    }

    // Tally crew casualties ONLY from real 3D crew hitboxes present on this vehicle (ignores unused BLK crew template stubs!)
    const totalCrew = armorMeshes.filter((m) => isCrewPartName(m.userData.partName)).length;
    const damagedList = [...damagedMap.values()];
    const killedCrew = damagedList.filter((d) => d.role === 'crew');
    const hitAmmo = damagedList.filter((d) => d.role === 'ammo');
    const hitModules = damagedList.filter((d) => d.role === 'module');
    const crewAlive = Math.max(0, totalCrew - killedCrew.length);

    let killReason = '';
    if (didPenetrate) {
      if (hitAmmo.length > 0 && hitAmmo.some((a) => a.severity === 'direct')) {
        killReason = '击穿车体 · 命中弹药架 (极高殉爆风险!)';
      } else if (totalCrew >= 2 && crewAlive < 2) {
        killReason = `击穿车体 · 乘员阵亡 ${killedCrew.length}/${totalCrew} 人 (车辆摧毁!)`;
      } else if (killedCrew.length > 0 || hitModules.length > 0 || hitAmmo.length > 0) {
        killReason = `击穿车体 · 造成内部毁伤`;
      }
    }

    let verdict = 'stop';
    if (ricocheted) verdict = 'ricochet';
    else if (didPenetrate && (penetratedInterior || entryRemainingPen > 12) && maxRicochetProb < 0.35) verdict = 'pen';
    else if (didPenetrate || entryRemainingPen > -15) verdict = 'possible';
    else verdict = 'stop';

    return {
      shell: sh,
      verdict,
      didPenetrate,
      remainingPen: remaining,
      entryRemainingPen,
      totalEff: entryArmorEff,
      ricochetProb: maxRicochetProb,
      layers,
      damagedList,
      killedCrew,
      hitAmmo,
      hitModules,
      totalCrew,
      crewAlive,
      killReason,
      impactPoint,
      exitPoint,
      stopPoint,
      ricochetPoint,
      ricochetDir,
      origin,
      dir,
    };
  }

  function renderShot3d(sim) {
    clearGroup(shotGroup);
    if (!sim) return;
    const colorHex = sim.verdict === 'stop' ? 0x3fb97f : (sim.verdict === 'pen' ? 0xf25f5c : 0xf0b429);
    const startPt = sim.impactPoint.clone().addScaledVector(sim.dir, -Math.max(2.2, modelRadius * 0.75));
    const endPt = sim.didPenetrate
      ? (sim.stopPoint || sim.exitPoint.clone().addScaledVector(sim.dir, Math.min(modelRadius * 0.9, 2.4)))
      : (sim.stopPoint || sim.ricochetPoint || sim.impactPoint);

    // 1. Incoming tracer cylinder
    const beamLen = Math.max(0.05, startPt.distanceTo(endPt));
    const beamGeo = new THREE.CylinderGeometry(0.018, 0.028, beamLen, 10);
    beamGeo.translate(0, beamLen * 0.5, 0);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({ color: colorHex, depthTest: false, transparent: true, opacity: 0.94 });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.copy(startPt);
    beam.lookAt(endPt);
    beam.renderOrder = 120;
    shotGroup.add(beam);

    // 2. Per-layer hit markers (red=pen, green=stop, yellow=ricochet)
    for (const l of sim.layers) {
      const mCol = l.status === 'pen' ? 0xff4d4d : (l.status === 'ricochet' ? 0xffc83d : 0x38e08d);
      const spGeo = new THREE.SphereGeometry(0.055, 14, 14);
      const spMat = new THREE.MeshBasicMaterial({ color: mCol, depthTest: false });
      const sp = new THREE.Mesh(spGeo, spMat);
      sp.position.copy(l.hitPt);
      sp.renderOrder = 125;
      shotGroup.add(sp);
    }

    // 3. Post-penetration spall cone + 3D glowing damaged crew/modules (WT Kill-Cam style!)
    if (sim.didPenetrate) {
      const coneLen = Math.min(modelRadius * 0.85, 2.1);
      const coneGeo = new THREE.ConeGeometry(coneLen * 0.25, coneLen, 18, 1, true);
      coneGeo.translate(0, -coneLen * 0.5, 0);
      coneGeo.rotateX(-Math.PI / 2);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xff5a36, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthTest: false, depthWrite: false,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.copy(sim.exitPoint);
      cone.lookAt(sim.exitPoint.clone().add(sim.dir));
      cone.renderOrder = 115;
      shotGroup.add(cone);

      // Highlight every damaged crew member & internal module in glowing red (direct) or orange (spall)!
      for (const d of sim.damagedList) {
        if (!d.mesh || !d.mesh.geometry) continue;
        const dCol = d.severity === 'direct' ? 0xff2e2e : 0xff9d2e;
        const dMat = new THREE.MeshBasicMaterial({
          color: dCol, transparent: true, opacity: d.severity === 'direct' ? 0.65 : 0.40,
          depthTest: false, depthWrite: false, side: THREE.DoubleSide,
        });
        const dMesh = new THREE.Mesh(d.mesh.geometry.clone(), dMat);
        dMesh.matrixAutoUpdate = false;
        dMesh.matrix.copy(d.mesh.matrix);
        dMesh.renderOrder = 118;
        shotGroup.add(dMesh);
      }
    } else if (sim.verdict === 'ricochet' && sim.ricochetDir) {
      const bounceEnd = sim.ricochetPoint.clone().addScaledVector(sim.ricochetDir, Math.max(1.8, modelRadius * 0.55));
      const bGeo = new THREE.BufferGeometry().setFromPoints([sim.ricochetPoint, bounceEnd]);
      const bMat = new THREE.LineBasicMaterial({ color: 0xffd24c, depthTest: false });
      const bLine = new THREE.Line(bGeo, bMat);
      bLine.renderOrder = 122;
      shotGroup.add(bLine);
    }
  }

  function renderProtResultCard(sim) {
    const box = document.getElementById('protResultBox');
    if (!box) return;
    if (!sim) { box.style.display = 'none'; return; }
    const vTxt = sim.verdict === 'stop' ? '🛡 装甲未被击穿 (Not Penetrated)'
      : sim.verdict === 'ricochet' ? `⚡ 跳弹 (跳弹率 ${Math.round(sim.ricochetProb * 100)}%)`
      : sim.verdict === 'possible' ? `⚠ 可能击穿 / 临界跳弹 (${Math.round(sim.ricochetProb * 100)}%)`
      : (sim.killReason ? `💥 ${sim.killReason}` : `💥 可以击穿 (进车余穿 ${Math.round(sim.entryRemainingPen)} mm)`);

    let html = `<div class="verdict-banner ${sim.verdict}">${vTxt}</div>`;
    html += `<div style="display:flex;justify-content:space-between;color:var(--muted);margin-bottom:5px;font-family:Consolas,monospace">`
      + `<span>穿深 ${sim.shell.penAtDist} mm</span>`
      + `<span>正面装甲等效 ${Math.round(sim.totalEff)} mm</span>`
      + `</div>`;

    // War Thunder Kill-Cam Damage Summary (Crew casualties + Ammo + Damaged Modules)
    if (sim.didPenetrate) {
      html += `<div class="prot-mods">`;
      if (sim.totalCrew > 0) {
        const crewNames = sim.killedCrew.map((c) => `${c.label}${c.severity === 'direct' ? '(直击)' : '(破片)'}`).join('、');
        const lethal = sim.totalCrew >= 2 && sim.crewAlive < 2;
        html += `<div style="margin-bottom:3px"><b>👤 乘员阵亡：</b>${sim.killedCrew.length} / ${sim.totalCrew} 人`
          + (crewNames ? `（${esc(crewNames)}）` : '（未波及乘员）')
          + (lethal ? ` <span style="color:#ff5555;font-weight:700">→ 剩余不足2人，车毁！</span>` : '')
          + `</div>`;
      }
      if (sim.hitAmmo.length > 0) {
        const directAmmo = sim.hitAmmo.some((a) => a.severity === 'direct');
        html += `<div style="margin-bottom:3px;color:#ffd24c"><b>🔥 弹药架命中：</b>${sim.hitAmmo.length} 组${directAmmo ? '（直接命中 · 极高殉爆概率！）' : '（破片波及 · 存在起火/殉爆风险）'}</div>`;
      }
      if (sim.hitModules.length > 0) {
        const uniq = new Map();
        for (const m of sim.hitModules) {
          const prev = uniq.get(m.label);
          if (!prev || (prev === 'spall' && m.severity === 'direct')) uniq.set(m.label, m.severity);
        }
        const modTxt = [...uniq.entries()].map(([lbl, sev]) => `${lbl}${sev === 'direct' ? '(摧毁)' : '(受损)'}`).join('、');
        html += `<div><b>⚙ 部件受损：</b>${esc(modTxt)}</div>`;
      } else if (sim.killedCrew.length === 0 && sim.hitAmmo.length === 0) {
        html += `<div><b>ℹ 内部毁伤：</b>过穿空腔，未命中关键部件或乘员</div>`;
      }
      html += `</div>`;
    }

    html += `<div style="margin-top:6px;margin-bottom:3px;color:var(--accent);font-size:11px">穿透装甲层级 (${sim.layers.length} 层)</div>`;
    for (const l of sim.layers) {
      const tag = l.status === 'pen' ? '<span style="color:#ff7b7a">穿透</span>'
        : l.status === 'ricochet' ? '<span style="color:#ffd24c">跳弹</span>'
        : (l.afterInterior ? '<span style="color:#ffd24c">车内截停</span>' : '<span style="color:#69e3a4">防住</span>');
      html += `<div class="hh-stack-row" style="margin-bottom:2px">`
        + `<span class="mono" style="cursor:pointer;text-decoration:underline" data-protpick="${esc(l.p.name.toLowerCase())}">${esc(l.p.name)}</span>`
        + `<span>${l.angleDeg.toFixed(0)}° · 等效 ${Math.round(l.plateEff)}mm ${tag}</span>`
        + `</div>`;
    }

    html += `<div class="prot-actions">`
      + `<button class="btn small primary" id="btnProtSelectHit" style="flex:1">选中命中装甲板修改</button>`
      + `<button class="btn small" id="btnProtClearShot">清除弹道</button>`
      + `</div>`;

    box.innerHTML = html;
    box.style.display = 'block';

    for (const sp of box.querySelectorAll('[data-protpick]')) {
      sp.onclick = () => selectPartByName(sp.getAttribute('data-protpick'), false);
    }
    const selHitBtn = document.getElementById('btnProtSelectHit');
    if (selHitBtn) {
      selHitBtn.onclick = () => {
        selectedPartNames.clear();
        for (const l of sim.layers) {
          if (!l.afterInterior) selectedPartNames.add(l.p.name.toLowerCase());
        }
        applyViewMode();
        renderInspector();
        renderTree();
        if (sim.layers[0]) scrollTreeToPart(sim.layers[0].p.name.toLowerCase());
      };
    }
    const clrBtn = document.getElementById('btnProtClearShot');
    if (clrBtn) {
      clrBtn.onclick = () => {
        lastShotRay = null;
        lastShotResult = null;
        clearGroup(shotGroup);
        box.style.display = 'none';
        applyViewMode();
      };
    }
  }

  function resimulateLastShot() {
    if (!lastShotRay) return;
    lastShotResult = evaluateBallisticRay(lastShotRay.origin.clone(), lastShotRay.dir.clone());
    renderShot3d(lastShotResult);
    renderProtResultCard(lastShotResult);
    applyViewMode();
  }

  function pickArmorAtCursor(additive) {
    const visibleArmor = armorMeshes.filter((m) => m.visible);
    raycaster.setFromCamera(mouseNdc, camera);
    const hits = raycaster.intersectObjects(visibleArmor, false);
    const validHits = clipEnabled ? hits.filter((h) => clipPlane.distanceToPoint(h.point) >= -0.001) : hits;

    // In Protection Analysis mode, left click fires a 3D ballistic simulation shot!
    if (viewMode === 'protection' && !additive) {
      if (validHits.length === 0) return;
      lastShotRay = { origin: raycaster.ray.origin.clone(), dir: raycaster.ray.direction.clone().normalize() };
      lastShotResult = evaluateBallisticRay(lastShotRay.origin.clone(), lastShotRay.dir.clone());
      renderShot3d(lastShotResult);
      renderProtResultCard(lastShotResult);
      // Also select the primary hit plate so the user can edit thickness immediately and watch the shot update live!
      if (lastShotResult && lastShotResult.layers[0]) {
        const hitLow = lastShotResult.layers[0].p.name.toLowerCase();
        selectedPartNames.clear();
        selectedPartNames.add(hitLow);
        applyViewMode();
        renderInspector();
        renderTree();
        scrollTreeToPart(hitLow);
      }
      return;
    }

    if (validHits.length === 0) {
      if (!additive) {
        selectedPartNames.clear();
        isolatedNames = null;
        applyViewMode();
        renderInspector();
        renderTree();
      }
      return;
    }
    const low = validHits[0].object.userData.partLower;
    if (!additive) selectedPartNames.clear();
    if (additive && selectedPartNames.has(low)) {
      selectedPartNames.delete(low);
    } else {
      selectedPartNames.add(low);
    }
    applyViewMode();
    renderInspector();
    renderTree();
    scrollTreeToPart(low);
  }

  /** Find left/right symmetric counterpart by naming convention OR Z-mirrored geometry fallback. */
  function findSymmetricPartner(partLower) {
    const candidates = new Set();
    const swapPairs = [
      [/_l_/g, '_r_'], [/_r_/g, '_l_'],
      [/_l(\d*_dm)$/i, '_r$1'], [/_r(\d*_dm)$/i, '_l$1'],
      [/left/gi, 'right'], [/right/gi, 'left'],
      [/_port_/g, '_starboard_'], [/_starboard_/g, '_port_'],
      [/_l$/i, '_r'], [/_r$/i, '_l'],
    ];
    for (const [re, rep] of swapPairs) {
      if (re.test(partLower)) {
        const sw = partLower.replace(re, rep);
        if (sw !== partLower) candidates.add(sw);
      }
    }
    for (const c of candidates) {
      if (partByNameLower.has(c)) return c;
    }
    // Geometric Z-mirror fallback within the same DamageParts group
    const srcMesh = armorMeshByLower.get(partLower);
    const srcPart = partByNameLower.get(partLower);
    if (!srcMesh || !srcMesh.geometry || !srcMesh.userData.baseMatrix) return null;
    const cSrc = srcMesh.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(srcMesh.userData.baseMatrix);
    if (Math.abs(cSrc.z) < 0.08) return null; // centerline plate has no L/R mirror
    const mirrorTarget = new THREE.Vector3(cSrc.x, cSrc.y, -cSrc.z);
    let best = null;
    let bestDist = 0.22;
    for (const m of armorMeshes) {
      const low = m.userData.partLower;
      if (low === partLower || !m.geometry || !m.userData.baseMatrix) continue;
      if (srcPart && m.userData.schemaPart && m.userData.schemaPart.groupName !== srcPart.groupName) continue;
      const cm = m.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(m.userData.baseMatrix);
      const d = cm.distanceTo(mirrorTarget);
      if (d < bestDist) {
        bestDist = d;
        best = low;
      }
    }
    return best;
  }

  function selectSymmetricPartners() {
    if (selectedPartNames.size === 0) return;
    let added = 0;
    for (const low of [...selectedPartNames]) {
      const partner = findSymmetricPartner(low);
      if (partner && !selectedPartNames.has(partner)) {
        selectedPartNames.add(partner);
        added++;
      }
    }
    if (added > 0) {
      applyViewMode();
      renderInspector();
      renderTree();
      showToast(`已同步选中 ${added} 块对称装甲板`, 'ok');
    } else {
      showToast('未找到额外的左右对称装甲板（可能为中轴装甲或已全部选中）', 'ok');
    }
  }

  function selectPartByName(partLower, focusCam = true) {
    selectedPartNames.clear();
    selectedPartNames.add(partLower);
    const sp = partByNameLower.get(partLower);
    if (sp) collapsedGroups.delete(sp.groupName.toLowerCase());
    applyViewMode();
    renderInspector();
    renderTree();
    if (focusCam) focusCameraOnSelected();
  }

  function selectWholeGroup(groupName) {
    const grp = groupByNameLower.get(groupName.toLowerCase());
    if (!grp) return;
    selectedPartNames.clear();
    for (const pn of grp.partNames) selectedPartNames.add(pn.toLowerCase());
    editScope = 'group';
    applyViewMode();
    renderInspector();
    renderTree();
    focusCameraOnSelected();
  }

  function scrollTreeToPart(partLower) {
    const row = document.querySelector(`.part-row[data-part="${CSS.escape(partLower)}"]`);
    if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // -------------------------------------------------------------------------
  // Right Inspector UI (Live Editing)
  // -------------------------------------------------------------------------
  function renderInspector() {
    const box = document.getElementById('inspectorBox');
    if (selectedPartNames.size === 0 || !currentSchema) {
      box.innerHTML = `<div class="empty-inspector">
        <div style="font-size:28px;margin-bottom:6px">🛡</div>
        <div>点击 3D 画面中的任意装甲板</div>
        <div class="muted">选中后将在 3D 画面持续脉冲高亮，可边看边调参数</div>
      </div>`;
      return;
    }

    const selectedParts = [...selectedPartNames].map((l) => partByNameLower.get(l)).filter(Boolean);
    if (selectedParts.length === 0) {
      const firstRaw = [...selectedPartNames][0];
      box.innerHTML = `<div class="insp-title">${esc(firstRaw)}</div><div class="muted" style="margin-top:6px">该碰撞节点未在载具 BLK 的 DamageParts 块中显式定义，无法直接修改。</div>`;
      return;
    }

    const primary = selectedParts[0];
    const grp = groupByNameLower.get(primary.groupName.toLowerCase());
    const sameGroup = selectedParts.every((p) => p.groupName === primary.groupName);
    const eff = getEffectiveParams(primary);
    const grpParams = grp ? getGroupParams(grp) : {};
    const ownParams = getPartOwnParams(primary);

    // If multi-select across all members of a group, default to group scope
    if (!sameGroup && editScope === 'group') editScope = 'part';

    const targetPath = editScope === 'group' && grp ? grp.path : primary.path;
    const isInherited = (k) => editScope === 'part' && !Object.prototype.hasOwnProperty.call(ownParams, k) && Object.prototype.hasOwnProperty.call(grpParams, k);
    const stockOf = (k) => {
      if (editScope === 'group' && grp) return grp.stockParams[k];
      if (Object.prototype.hasOwnProperty.call(primary.ownStockParams, k)) return primary.ownStockParams[k];
      return grp ? grp.stockParams[k] : undefined;
    };

    const acNames = Object.keys(currentSchema.armorClasses || {}).sort();
    const curAc = String(eff.armorClass ?? '');
    const curThick = eff.armorThickness !== undefined ? Number(eff.armorThickness) : '';
    const curKeQ = eff.genericArmorQuality !== undefined ? Number(eff.genericArmorQuality) : '';
    const curCeQ = eff.cumulativeArmorQuality !== undefined ? Number(eff.cumulativeArmorQuality) : '';
    const curVol = eff.variableThickness === true;
    const curMaxEff = eff.armorEffectiveThicknessMax !== undefined ? Number(eff.armorEffectiveThicknessMax) : '';
    const curKeEq = eff.kineticProtectionEquivalent !== undefined ? Number(eff.kineticProtectionEquivalent) : '';
    const curCeEq = eff.cumulativeProtectionEquivalent !== undefined ? Number(eff.cumulativeProtectionEquivalent) : '';
    const curHp = eff.hp !== undefined ? Number(eff.hp) : '';
    const curShatter = eff.createSecondaryShatters !== false;

    const titleText = selectedParts.length === 1
      ? primary.name
      : `${primary.name} 等 ${selectedParts.length} 块装甲`;

    let html = `<div class="insp-head">
      <div>
        <div class="insp-title">${esc(titleText)}</div>
        <div class="insp-badges">
          <span class="tag">分组: ${esc(primary.groupName)}</span>
          ${curVol ? '<span class="tag vol">体积装甲</span>' : '<span class="tag">定厚装甲</span>'}
          ${primary.category === 'era' ? '<span class="tag era">ERA 反应装甲</span>' : ''}
          ${isPartModified(primary) ? '<span class="tag mod">已修改</span>' : ''}
        </div>
      </div>
    </div>`;

    html += `<div class="insp-actions">
      <button class="btn small" id="btnSelSym" title="同步选中左右对称装甲板 (快捷键 M)">⇄ 选中对称块</button>
      ${grp && grp.partNames.length > 1 ? `<button class="btn small" id="btnSelGroup">选中同组 (${grp.partNames.length})</button>` : ''}
      <button class="btn small" id="btnFocusSel">镜头聚焦</button>
      <button class="btn small" id="btnIsolateSel">${isolatedNames ? '取消孤立' : '孤立显示'}</button>
      <button class="btn small danger" id="btnRevertSel">还原选中</button>
    </div>`;

    if (grp) {
      html += `<div class="scope-bar">
        <button class="scope-btn ${editScope === 'part' ? 'active' : ''}" data-scope="part">仅改选中块 (${selectedParts.length})</button>
        <button class="scope-btn ${editScope === 'group' ? 'active' : ''}" data-scope="group" ${sameGroup ? '' : 'disabled'}>改整组 ${esc(grp.groupName)} (${grp.partNames.length})</button>
      </div>`;
    }

    if (curVol) {
      html += `<div class="vol-note">该装甲启用了 <b>variableThickness (体积装甲)</b>，实际物理厚度由 3D 网格几何决定。建议优先调高下方的 <b>KE/CE 等效倍率</b>、<b>装甲材质</b> 或 <b>等效上限</b>，或取消勾选体积装甲转为定厚模式。</div>`;
    }

    const fmtStk = (k) => {
      const sv = stockOf(k);
      return sv === undefined ? '无' : String(typeof sv === 'number' ? Math.round(sv * 1000) / 1000 : sv);
    };
    const inhBadge = (k) => isInherited(k) ? `<span class="inh">继承自 ${esc(primary.groupName)}</span>` : '';

    // 1. Armor Thickness
    html += `<div class="field-row">
      <div class="field-top"><span>装甲厚度 armorThickness (mm) ${inhBadge('armorThickness')}</span><span class="stk">原版 ${esc(fmtStk('armorThickness'))}</span></div>
      <div class="field-ctl">
        <input type="number" id="inThick" step="5" min="0" value="${esc(curThick)}">
        <input type="range" id="rngThick" min="0" max="${Math.max(600, Number(curThick) * 1.5 || 600)}" step="5" value="${Number(curThick) || 0}">
        <div class="quick-ops">
          <button data-qop="thick" data-mul="1.5">×1.5</button>
          <button data-qop="thick" data-mul="2">×2</button>
          <button data-qop="thick" data-add="50">+50</button>
        </div>
      </div>
    </div>`;

    // 2. Armor Class
    html += `<div class="field-row">
      <div class="field-top"><span>装甲材质 armorClass ${inhBadge('armorClass')}</span><span class="stk">原版 ${esc(fmtStk('armorClass'))}</span></div>
      <select id="inArmorClass">
        <option value="">(保持默认)</option>
        ${acNames.map((n) => {
          const q = currentSchema.armorClasses[n]?.armorQuality;
          const qTxt = q !== undefined ? ` (倍率 ${q.toFixed(2)})` : '';
          return `<option value="${esc(n)}" ${n === curAc ? 'selected' : ''}>${esc(n)}${qTxt}</option>`;
        }).join('')}
      </select>
    </div>`;

    // 3. KE / CE Quality multipliers
    html += `<div class="grid-2">
      <div class="field-row">
        <div class="field-top"><span>抗穿甲系数 KE ${inhBadge('genericArmorQuality')}</span><span class="stk">${esc(fmtStk('genericArmorQuality'))}</span></div>
        <input type="number" id="inKeQ" step="0.1" min="0" value="${esc(curKeQ)}" placeholder="材质默认">
      </div>
      <div class="field-row">
        <div class="field-top"><span>抗破甲系数 CE ${inhBadge('cumulativeArmorQuality')}</span><span class="stk">${esc(fmtStk('cumulativeArmorQuality'))}</span></div>
        <input type="number" id="inCeQ" step="0.1" min="0" value="${esc(curCeQ)}" placeholder="材质默认">
      </div>
    </div>`;

    // 4. Max effective thickness & HP
    html += `<div class="grid-2">
      <div class="field-row">
        <div class="field-top"><span>等效上限 maxEff</span><span class="stk">${esc(fmtStk('armorEffectiveThicknessMax'))}</span></div>
        <input type="number" id="inMaxEff" step="10" min="0" value="${esc(curMaxEff)}" placeholder="无上限">
      </div>
      <div class="field-row">
        <div class="field-top"><span>部件耐久 HP</span><span class="stk">${esc(fmtStk('hp'))}</span></div>
        <input type="number" id="inHp" step="50" min="1" value="${esc(curHp)}" placeholder="默认">
      </div>
    </div>`;

    // 5. ERA / Composite bonus equivalents (always editable!)
    if (primary.category === 'era' || curKeEq !== '' || curCeEq !== '') {
      html += `<div class="grid-2">
        <div class="field-row">
          <div class="field-top"><span>附加抗穿等效 (mm)</span><span class="stk">${esc(fmtStk('kineticProtectionEquivalent'))}</span></div>
          <input type="number" id="inKeEq" step="10" min="0" value="${esc(curKeEq)}">
        </div>
        <div class="field-row">
          <div class="field-top"><span>附加抗破等效 (mm)</span><span class="stk">${esc(fmtStk('cumulativeProtectionEquivalent'))}</span></div>
          <input type="number" id="inCeEq" step="20" min="0" value="${esc(curCeEq)}">
        </div>
      </div>`;
    }

    // 6. Boolean flags
    html += `<div class="grid-2" style="margin-top:4px">
      <label class="toggle-chip" style="justify-content:center"><input type="checkbox" id="inVol" ${curVol ? 'checked' : ''}> 体积装甲 (variableThickness)</label>
      <label class="toggle-chip" style="justify-content:center"><input type="checkbox" id="inShatter" ${curShatter ? 'checked' : ''}> 产生二次破片</label>
    </div>`;

    box.innerHTML = html;

    // Helper: write a param to either the group path OR every selected part path (single undo step!)
    const applyToTargets = (name, type, value) => {
      pushUndoSnapshot();
      if (editScope === 'group' && grp) {
        setArmorParam(grp.path, name, type, value, true);
      } else {
        for (const p of selectedParts) setArmorParam(p.path, name, type, value, true);
      }
    };

    // Wire actions
    const btnSelSym = document.getElementById('btnSelSym');
    if (btnSelSym) btnSelSym.onclick = selectSymmetricPartners;
    const btnSelGroup = document.getElementById('btnSelGroup');
    if (btnSelGroup) btnSelGroup.onclick = () => selectWholeGroup(primary.groupName);
    document.getElementById('btnFocusSel').onclick = () => focusCameraOnSelected();
    document.getElementById('btnIsolateSel').onclick = () => {
      isolatedNames = isolatedNames ? null : new Set(selectedPartNames);
      applyViewMode();
      renderInspector();
    };
    document.getElementById('btnRevertSel').onclick = () => {
      pushUndoSnapshot();
      const keysToClear = ['armorThickness', 'armorClass', 'genericArmorQuality', 'cumulativeArmorQuality', 'variableThickness', 'armorEffectiveThicknessMax', 'kineticProtectionEquivalent', 'cumulativeProtectionEquivalent', 'hp', 'createSecondaryShatters'];
      if (editScope === 'group' && grp) {
        for (const k of keysToClear) unsetArmorParam(grp.path, k, true);
      } else {
        for (const p of selectedParts) for (const k of keysToClear) unsetArmorParam(p.path, k, true);
      }
      renderInspector();
      showToast('已标记还原选中项（点击「保存到 Mod」生效）', 'ok');
    };

    for (const sb of box.querySelectorAll('[data-scope]')) {
      sb.onclick = () => {
        editScope = sb.getAttribute('data-scope');
        renderInspector();
      };
    }

    // Wire thickness input + live range slider
    const inThick = document.getElementById('inThick');
    const rngThick = document.getElementById('rngThick');
    const commitThick = (v) => {
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) return;
      inThick.value = String(Math.round(n * 10) / 10);
      if (n > Number(rngThick.max)) rngThick.max = String(Math.ceil(n * 1.4));
      rngThick.value = String(n);
      applyToTargets('armorThickness', 'real', Math.round(n * 100) / 100);
    };
    rngThick.oninput = () => commitThick(rngThick.value);
    inThick.onchange = () => commitThick(inThick.value);
    for (const qb of box.querySelectorAll('[data-qop="thick"]')) {
      qb.onclick = () => {
        const cur = Number(inThick.value) || 10;
        const mul = qb.getAttribute('data-mul');
        const add = qb.getAttribute('data-add');
        commitThick(mul ? cur * Number(mul) : cur + Number(add));
      };
    }

    document.getElementById('inArmorClass').onchange = (e) => {
      if (e.target.value) applyToTargets('armorClass', 'string', e.target.value);
    };
    const bindNum = (id, paramName) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        const n = Number(el.value);
        if (el.value.trim() !== '' && Number.isFinite(n) && n >= 0) {
          applyToTargets(paramName, 'real', n);
        }
      };
    };
    bindNum('inKeQ', 'genericArmorQuality');
    bindNum('inCeQ', 'cumulativeArmorQuality');
    bindNum('inMaxEff', 'armorEffectiveThicknessMax');
    bindNum('inHp', 'hp');
    bindNum('inKeEq', 'kineticProtectionEquivalent');
    bindNum('inCeEq', 'cumulativeProtectionEquivalent');

    document.getElementById('inVol').onchange = (e) => {
      applyToTargets('variableThickness', 'bool', Boolean(e.target.checked));
      renderInspector();
    };
    document.getElementById('inShatter').onchange = (e) => {
      applyToTargets('createSecondaryShatters', 'bool', Boolean(e.target.checked));
    };
  }

  // -------------------------------------------------------------------------
  // Right DamageParts Tree
  // -------------------------------------------------------------------------
  function renderTree() {
    const listEl = document.getElementById('treeList');
    if (!currentSchema) { listEl.innerHTML = ''; return; }
    const q = document.getElementById('partSearch').value.trim().toLowerCase();
    const onlyArmor = document.getElementById('chkOnlyArmor').checked;
    const onlyMod = document.getElementById('chkOnlyModParts').checked;

    let shownGroups = 0, shownParts = 0;
    let html = '';
    for (const grp of currentSchema.groups) {
      const gParts = grp.partNames
        .map((n) => partByNameLower.get(n.toLowerCase()))
        .filter((p) => {
          if (!p) return false;
          if (onlyArmor && p.category === 'internal') return false;
          if (onlyMod && !isPartModified(p)) return false;
          if (q && !p.name.toLowerCase().includes(q) && !grp.groupName.toLowerCase().includes(q)) return false;
          return true;
        });
      if (gParts.length === 0) continue;
      shownGroups++;
      shownParts += gParts.length;
      const gLow = grp.groupName.toLowerCase();
      const collapsed = !q && collapsedGroups.has(gLow);

      html += `<div class="grp-block">
        <div class="grp-header" data-gtoggle="${esc(gLow)}">
          <span>${collapsed ? '▸' : '▾'} ${esc(grp.groupName)}</span>
          <span class="g-right">
            <span>${gParts.length}</span>
            <button class="btn small" data-gsel="${esc(grp.groupName)}" title="选中整组并高亮">全选</button>
          </span>
        </div>`;
      if (!collapsed) {
        html += `<div class="grp-parts">`;
        for (const p of gParts) {
          const pLow = p.name.toLowerCase();
          const eff = getEffectiveParams(p);
          const t = Number(eff.armorThickness ?? 0);
          const colHex = '#' + armorColorForPart(p).getHexString();
          const has3d = armorMeshByLower.has(pLow);
          const isSel = selectedPartNames.has(pLow);
          const isHid = hiddenParts.has(pLow);
          const mod = isPartModified(p);
          html += `<div class="part-row ${isSel ? 'selected' : ''}" data-part="${esc(pLow)}">
            <span class="p-name" title="${esc(p.name)}">${mod ? '<span style="color:var(--accent)">● </span>' : ''}${esc(p.name)}</span>
            <span class="p-meta">
              ${p.isVolumetric ? '<span style="color:#d49eff" title="体积装甲">V</span>' : ''}
              <span class="thick-dot" style="background:${colHex}"></span>
              <span>${t > 0 ? Math.round(t) + 'mm' : '-'}</span>
              ${has3d ? `<button class="eye-btn ${isHid ? 'off' : ''}" data-eye="${esc(pLow)}" title="显示/隐藏此块">👁</button>` : '<span class="muted" title="无独立碰撞体">—</span>'}
            </span>
          </div>`;
        }
        html += `</div>`;
      }
      html += `</div>`;
    }
    document.getElementById('treeStats').textContent = `${shownGroups} 组 / ${shownParts} 块`;
    listEl.innerHTML = html || '<div class="muted" style="padding:14px;text-align:center">没有匹配的部件</div>';

    for (const gh of listEl.querySelectorAll('[data-gtoggle]')) {
      gh.onclick = (e) => {
        if (e.target.closest('[data-gsel]')) return;
        const gLow = gh.getAttribute('data-gtoggle');
        if (collapsedGroups.has(gLow)) collapsedGroups.delete(gLow); else collapsedGroups.add(gLow);
        renderTree();
      };
    }
    for (const gs of listEl.querySelectorAll('[data-gsel]')) {
      gs.onclick = (e) => {
        e.stopPropagation();
        selectWholeGroup(gs.getAttribute('data-gsel'));
      };
    }
    for (const eb of listEl.querySelectorAll('[data-eye]')) {
      eb.onclick = (e) => {
        e.stopPropagation();
        const pLow = eb.getAttribute('data-eye');
        if (hiddenParts.has(pLow)) hiddenParts.delete(pLow); else hiddenParts.add(pLow);
        applyViewMode();
        renderTree();
      };
    }
    for (const pr of listEl.querySelectorAll('[data-part]')) {
      pr.onclick = (e) => {
        if (e.target.closest('[data-eye]')) return;
        const pLow = pr.getAttribute('data-part');
        if (e.ctrlKey || e.metaKey || e.shiftKey) {
          if (selectedPartNames.has(pLow)) selectedPartNames.delete(pLow); else selectedPartNames.add(pLow);
          applyViewMode();
          renderInspector();
          renderTree();
        } else {
          selectPartByName(pLow, true);
        }
      };
    }
  }

  // -------------------------------------------------------------------------
  // Vehicle Loading & Save to Mod
  // -------------------------------------------------------------------------
  function renderVehicleList() {
    const q = document.getElementById('vehSearch').value.trim().toLowerCase();
    const listEl = document.getElementById('vehList');
    const matchClass = (uc) => {
      const l = String(uc || '').toLowerCase();
      if (activeClassFilter === 'all') return true;
      if (activeClassFilter === 'ground') return /tank|spaa|heavy_tank|medium_tank|light_tank|tank_destroyer/.test(l);
      if (activeClassFilter === 'naval') return /ship|boat|cruiser|destroyer|battleship|torpedo|frigate|sub/.test(l);
      if (activeClassFilter === 'air') return /fighter|bomber|assault|helicopter/.test(l);
      return true;
    };
    const filtered = allVehicles.filter((v) => {
      if (!matchClass(v.unitClass)) return false;
      if (q && !v.id.toLowerCase().includes(q) && !String(v.name || '').toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById('vehCount').textContent = `显示 ${Math.min(filtered.length, 300)} / ${filtered.length} 辆`;
    let slice = filtered.slice(0, 300);
    // Always keep the currently opened vehicle pinned at top if it fell past the 300-row slice
    if (currentVehId && !slice.some((v) => v.id === currentVehId)) {
      const curVeh = allVehicles.find((v) => v.id === currentVehId);
      if (curVeh) slice = [curVeh, ...slice.slice(0, 299)];
    }
    listEl.innerHTML = slice.map((v) => `
      <div class="veh-item ${v.id === currentVehId ? 'active' : ''}" data-vid="${esc(v.id)}">
        <span class="v-name">${esc(v.name || v.id)}</span>
        <span class="v-id"><span>${esc(v.id)}</span>${v.modified ? '<span class="v-mod">● 已改</span>' : ''}</span>
      </div>
    `).join('');
    for (const el of listEl.querySelectorAll('[data-vid]')) {
      el.onclick = () => loadVehicle(el.getAttribute('data-vid'));
    }
  }

  async function loadVehicle(vehId) {
    if (!vehId) return;
    if (draftOps.size + draftUnsets.size > 0 && vehId !== currentVehId) {
      if (!window.confirm('当前载具有未保存的装甲修改，切换将丢弃未保存修改，确定继续吗？')) return;
    }
    setLoading(true, `正在读取 ${vehId} 装甲结构与 3D 资产...`);
    try {
      const sRes = await fetch('/api/armor/schema?id=' + encodeURIComponent(vehId) + modQuerySuffix);
      const schema = await sRes.json();
      if (!schema.ok) throw new Error(schema.error || 'SCHEMA_FAILED');

      currentVehId = vehId;
      currentSchema = schema;
      draftOps.clear();
      draftUnsets.clear();
      undoStack.length = 0;
      redoStack.length = 0;
      updateUndoRedoUi();
      selectedPartNames.clear();
      hiddenParts.clear();
      collapsedGroups.clear();
      isolatedNames = null;
      partByNameLower = new Map(schema.parts.map((p) => [p.name.toLowerCase(), p]));
      groupByNameLower = new Map(schema.groups.map((g) => [g.groupName.toLowerCase(), g]));
      updateUnsavedUi();

      setLoading(true, `正在解压 ${schema.model}.grp 3D 高模与装甲碰撞网格...`);
      const mRes = await fetch('/api/mesh?model=' + encodeURIComponent(schema.model));
      if (!mRes.ok) {
        const err = await mRes.json().catch(() => ({}));
        throw new Error(err.error || 'MESH_NOT_FOUND (' + schema.model + ')');
      }
      const ab = await mRes.arrayBuffer();
      const wt3d = parseWt3d(ab);
      buildSceneFromWt3d(wt3d);
      renderVehicleList();
      renderInspector();
      renderTree();
      showToast(`已加载 ${schema.name || vehId} (${schema.parts.length} 块装甲)`, 'ok');
    } catch (err) {
      showToast('加载失败: ' + (err.message || err), 'err');
    } finally {
      setLoading(false);
    }
  }

  async function saveToMod() {
    if (!currentVehId || (draftOps.size === 0 && draftUnsets.size === 0)) return;
    const btn = document.getElementById('btnSaveMod');
    btn.disabled = true;
    try {
      const payload = {
        id: currentVehId,
        ops: [...draftOps.values()],
        unsetKeys: [...draftUnsets.values()],
      };
      const res = await fetch('/api/armor/apply' + modQueryFirst, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.hint || data.error || 'SAVE_FAILED');
      }
      // Refresh local schema baseline from server response!
      currentSchema.groups = data.groups;
      currentSchema.parts = data.parts;
      partByNameLower = new Map(data.parts.map((p) => [p.name.toLowerCase(), p]));
      groupByNameLower = new Map(data.groups.map((g) => [g.groupName.toLowerCase(), g]));
      draftOps.clear();
      draftUnsets.clear();
      undoStack.length = 0;
      redoStack.length = 0;
      updateUndoRedoUi();
      const vehItem = allVehicles.find((v) => v.id === currentVehId);
      if (vehItem) vehItem.modified = data.parts.some((p) => p.modified);
      updateUnsavedUi();
      refreshAllArmorColors();
      renderVehicleList();
      renderInspector();
      renderTree();
      showToast(`已保存到 wto-vehicle-editor 并生成客户端补丁 (+${data.appliedOps} / -${data.revertedOps})`, 'ok');
    } catch (err) {
      showToast('保存失败: ' + (err.message || err), 'err');
      updateUnsavedUi();
    }
  }

  function exportDraftJson() {
    if (!currentSchema) return;
    const doc = {
      id: currentVehId,
      model: currentSchema.model,
      unitBlkPath: currentSchema.unitBlkPath,
      ops: [...draftOps.values()],
      unsetKeys: [...draftUnsets.values()],
    };
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `armor_${currentVehId}.json`;
    a.click();
    showToast(`已导出 armor_${currentVehId}.json`, 'ok');
  }

  // -------------------------------------------------------------------------
  // Wire Global UI Controls & Boot
  // -------------------------------------------------------------------------
  function wireControls() {
    for (const btn of document.querySelectorAll('#viewModes .seg')) {
      btn.onclick = () => {
        document.querySelectorAll('#viewModes .seg').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        viewMode = btn.getAttribute('data-mode');
        applyViewMode();
      };
    }
    document.getElementById('chkHideExternal').onchange = (e) => {
      hideExternal = e.target.checked;
      applyViewMode();
    };
    document.getElementById('chkWireframe').onchange = (e) => {
      showWireframe = e.target.checked;
      applyViewMode();
    };
    document.getElementById('chkClip').onchange = (e) => {
      clipEnabled = e.target.checked;
      document.getElementById('clipHud').style.display = clipEnabled ? 'flex' : 'none';
      updateClipPlane();
    };
    document.getElementById('clipAxis').onchange = updateClipPlane;
    document.getElementById('clipSlider').oninput = updateClipPlane;
    document.getElementById('clipInvert').onchange = updateClipPlane;
    document.getElementById('rngGhost').oninput = (e) => {
      ghostOpacity = Number(e.target.value);
      applyViewMode();
    };
    const rngExplode = document.getElementById('rngExplode');
    const explodeVal = document.getElementById('explodeVal');
    rngExplode.oninput = (e) => {
      explodeTarget = null;
      explodeAmount = Number(e.target.value);
      explodeVal.textContent = Math.round(explodeAmount * 100) + '%';
      applyExplodeTransform();
    };
    document.getElementById('explodeChip').ondblclick = () => {
      explodeTarget = 0;
    };
    document.getElementById('btnUndo').onclick = undoDraft;
    document.getElementById('btnRedo').onclick = redoDraft;
    document.getElementById('btnResetCam').onclick = () => resetCamera(true);
    document.getElementById('btnSaveMod').onclick = saveToMod;
    document.getElementById('btnExportJson').onclick = exportDraftJson;
    const btnShutdown = document.getElementById('btnShutdown');
    if (btnShutdown) {
      btnShutdown.onclick = async () => {
        if (draftOps.size + draftUnsets.size > 0) {
          if (!window.confirm('当前还有未保存的装甲修改，确定直接关闭 3D 后台服务吗？')) return;
        } else if (!window.confirm('确定关闭本地 3D 装甲后台服务进程吗？（下次在 Mod 面板点「🛡 3D 装甲」会自动重新启动）')) {
          return;
        }
        try {
          await fetch('/api/shutdown', { method: 'POST' });
        } catch {}
        setLoading(true, '3D 装甲后台服务已安全退出（可关闭此标签页，下次在 Mod 面板点「🛡 3D 装甲」会自动重启）');
        const pill = document.getElementById('connPill');
        if (pill) { pill.textContent = '服务已退出'; pill.className = 'pill warn'; }
      };
    }

    // Heatmap color mode switch (Nominal vs Effective)
    for (const hmBtn of document.querySelectorAll('#heatmapModes .lm-btn')) {
      hmBtn.onclick = () => {
        document.querySelectorAll('#heatmapModes .lm-btn').forEach((b) => b.classList.remove('active'));
        hmBtn.classList.add('active');
        heatmapMode = hmBtn.getAttribute('data-hm') || 'nominal';
        document.getElementById('legendTitle').textContent = heatmapMode === 'effective' ? '综合等效热力图 (mm)' : '装甲热力图 (mm)';
        refreshAllArmorColors();
        renderTree();
      };
    }

    // Protection Analysis controls
    const rebuildShellSelect = (selectId = null) => {
      const sel = document.getElementById('protShellSelect');
      if (!sel) return;
      const prev = selectId || sel.value || 'dm53_l55';
      let html = '';
      if (attackerShells.length > 0) {
        html += `<optgroup label="已加载敌方载具弹药">${attackerShells.map((s) => `<option value="${esc(s.id)}">${esc(s.name)} (${s.pen500}mm)</option>`).join('')}</optgroup>`;
      }
      html += `<optgroup label="经典实战预设弹种">${BUILTIN_SHELLS.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</optgroup>`;
      sel.innerHTML = html;
      if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
      updateProtShellMeta();
    };
    rebuildShellSelect();

    document.getElementById('protShellSelect').onchange = () => {
      updateProtShellMeta();
      resimulateLastShot();
    };
    for (const cid of ['protCustomKind', 'protCustomPen', 'protCustomCal']) {
      document.getElementById(cid).oninput = () => {
        updateProtShellMeta();
        resimulateLastShot();
      };
    }
    document.getElementById('protDistSlider').oninput = (e) => {
      protDistance = Number(e.target.value);
      document.getElementById('protDistVal').textContent = protDistance + ' m';
      updateProtShellMeta();
      resimulateLastShot();
    };
    document.getElementById('btnLoadAttacker').onclick = async () => {
      const raw = document.getElementById('protAttackerSearch').value.trim();
      if (!raw) return;
      const found = allVehicles.find((v) => v.id.toLowerCase() === raw.toLowerCase() || (v.name && v.name.toLowerCase() === raw.toLowerCase()))
        || allVehicles.find((v) => v.id.toLowerCase().includes(raw.toLowerCase()) || (v.name && v.name.toLowerCase().includes(raw.toLowerCase())));
      const vehId = found ? found.id : raw;
      try {
        const res = await fetch('/api/armor/attacker-shells?id=' + encodeURIComponent(vehId) + modQuerySuffix);
        const data = await res.json();
        if (data.ok && Array.isArray(data.shells) && data.shells.length > 0) {
          attackerShells = data.shells.map((s) => ({
            ...s,
            id: 'atk_' + vehId + '_' + s.id,
            name: `[${found ? found.name : vehId}] ${s.name}`,
          }));
          rebuildShellSelect(attackerShells[0].id);
          resimulateLastShot();
          showToast(`已加载 ${found ? found.name : vehId} 的 ${attackerShells.length} 种实弹`, 'ok');
        } else {
          showToast('未从该载具读取到主炮炮弹（需连接运行中的 Mod）', 'err');
        }
      } catch (err) {
        showToast('读取敌方弹药失败: ' + (err.message || err), 'err');
      }
    };

    document.getElementById('vehSearch').oninput = renderVehicleList;
    for (const tab of document.querySelectorAll('#classTabs .chip')) {
      tab.onclick = () => {
        document.querySelectorAll('#classTabs .chip').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeClassFilter = tab.getAttribute('data-cls');
        renderVehicleList();
      };
    }

    document.getElementById('partSearch').oninput = renderTree;
    document.getElementById('chkOnlyArmor').onchange = renderTree;
    document.getElementById('chkOnlyModParts').onchange = renderTree;

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
        e.preventDefault();
        if (e.shiftKey) redoDraft(); else undoDraft();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
        e.preventDefault();
        redoDraft();
        return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') {
        selectedPartNames.clear();
        isolatedNames = null;
        applyViewMode();
        renderInspector();
        renderTree();
      } else if (e.key === 'r' || e.key === 'R') {
        resetCamera(true);
      } else if (e.key === 'f' || e.key === 'F') {
        if (selectedPartNames.size > 0) focusCameraOnSelected();
      } else if (e.key === 'e' || e.key === 'E') {
        explodeTarget = explodeAmount > 0.15 ? 0 : 0.45;
      } else if (e.key === 'm' || e.key === 'M') {
        selectSymmetricPartners();
      }
    });
  }

  function startHeartbeat() {
    const clientId = 'tab_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const hbUrl = '/api/heartbeat?id=' + encodeURIComponent(clientId);
    const byeUrl = '/api/bye?id=' + encodeURIComponent(clientId);
    let stopped = false;

    const sendPing = () => {
      if (stopped) return;
      fetch(hbUrl, { method: 'POST', keepalive: true }).catch(() => {});
    };
    sendPing();
    const timer = setInterval(sendPing, 2000);

    const sendBye = () => {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(byeUrl);
      } else {
        fetch(byeUrl, { method: 'POST', keepalive: true }).catch(() => {});
      }
    };
    window.addEventListener('pagehide', sendBye);
    window.addEventListener('beforeunload', sendBye);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') sendPing();
    });
  }

  async function boot() {
    startHeartbeat();
    initThree();
    wireControls();

    try {
      const stRes = await fetch('/api/status' + modQueryFirst);
      const st = await stRes.json();
      const pill = document.getElementById('connPill');
      if (st.modConnected) {
        pill.textContent = `已连接 Mod (${st.grpCount} 个 3D 包)`;
        pill.className = 'pill ok';
      } else {
        pill.textContent = `离线直读模式 (${st.grpCount} 个 3D 包)`;
        pill.className = 'pill warn';
      }
    } catch {}

    try {
      const vRes = await fetch('/api/vehicles' + modQueryFirst);
      const vData = await vRes.json();
      allVehicles = (vData.vehicles || vData.items || []).map((v) => ({
        id: v.id,
        name: v.name || v.nameZh || v.nameEn || v.zhName || v.enName || v.id,
        unitClass: v.unitClass || '',
        modified: Boolean(v.modified),
      }));
      const atkList = document.getElementById('protAttackerList');
      if (atkList) {
        atkList.innerHTML = allVehicles
          .slice(0, 1200)
          .map((v) => `<option value="${esc(v.id)}">${esc(v.name)}</option>`)
          .join('');
      }
      renderVehicleList();

      const initVeh = urlParams.get('vehicle') || 'ussr_t_72b';
      const foundInit = allVehicles.find((v) => v.id === initVeh);
      if (foundInit) {
        // Automatically switch left vehicle-class tab so ships/aircraft opened from Mod panel are visible in the sidebar
        const uc = String(foundInit.unitClass || '').toLowerCase();
        if (/ship|boat|cruiser|destroyer|battleship|torpedo|frigate|sub/.test(uc)) activeClassFilter = 'naval';
        else if (/fighter|bomber|assault|helicopter/.test(uc)) activeClassFilter = 'air';
        else if (/tank|spaa|heavy_tank|medium_tank|light_tank|tank_destroyer/.test(uc)) activeClassFilter = 'ground';
        else activeClassFilter = 'all';
        document.querySelectorAll('#classTabs .chip').forEach((t) => {
          t.classList.toggle('active', t.getAttribute('data-cls') === activeClassFilter);
        });
        renderVehicleList();
        await loadVehicle(initVeh);
        const activeRow = document.querySelector(`.veh-item[data-vid="${CSS.escape(initVeh)}"]`);
        if (activeRow) activeRow.scrollIntoView({ block: 'center' });
      } else if (allVehicles.length > 0) {
        await loadVehicle(allVehicles[0].id);
      }
    } catch (err) {
      showToast('无法加载载具列表: ' + (err.message || err), 'err');
    }
  }

  boot();
})();
