#!/usr/bin/env node
/**
 * Zero-dependency automated self-check suite for wto-vehicle-editor.
 * Run:
 *   node scripts/self-check.mjs
 *   node scripts/self-check.mjs --real-game /mnt/f/WTOffline
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let passed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${name}`);
    console.error('        ', err?.message || err);
    process.exitCode = 1;
  }
}

console.log('=== wto-vehicle-editor self-check ===');

// 1. Module imports (Node 24 erasableSyntaxOnly compatibility)
const i18nMod = await import(path.join(rootDir, 'server/param-i18n.ts'));
const tuningMod = await import(path.join(rootDir, 'server/panel-tuning.ts'));
const htmlMod = await import(path.join(rootDir, 'server/panel-html.ts'));
const inspMod = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const indexMod = await import(path.join(rootDir, 'server/index.ts'));

check('All server TypeScript modules import cleanly', () => {
  assert.equal(typeof indexMod.default, 'object');
  assert.equal(typeof htmlMod.renderPanelHtml, 'function');
  assert.equal(typeof htmlMod.renderPanelCss, 'function');
  assert.equal(typeof htmlMod.renderPanelI18nJs, 'function');
  assert.equal(typeof htmlMod.renderPanelTuningJs, 'function');
  assert.equal(typeof htmlMod.renderPanelAppJs, 'function');
  assert.equal(typeof tuningMod.TUNING_SCRIPT, 'string');
});

check('Manifest version matches PANEL_ASSET_VERSION and menu localization CSV exists', () => {
  const modJsonc = fs.readFileSync(path.join(rootDir, 'mod.jsonc'), 'utf8');
  const m = /"version"\s*:\s*"([^"]+)"/.exec(modJsonc);
  assert.ok(m, 'mod.jsonc missing version');
  assert.equal(htmlMod.PANEL_ASSET_VERSION, m[1], `PANEL_ASSET_VERSION (${htmlMod.PANEL_ASSET_VERSION}) != mod.jsonc (${m[1]})`);
  const menuCsv = fs.readFileSync(path.join(rootDir, 'client/packs/lang.vromfs.bin/lang/menu.csv.patch.csv'), 'utf8');
  assert.ok(menuCsv.includes('wto/vehicleEditor/ctxMenuTitle'), 'menu.csv.patch.csv missing ctxMenuTitle');
});

// 2. Frontend asset split & JS syntax compilation
const html = htmlMod.renderPanelHtml();
const css = htmlMod.renderPanelCss();
const i18nJs = htmlMod.renderPanelI18nJs();
const tuningJs = htmlMod.renderPanelTuningJs();
const appJs = htmlMod.renderPanelAppJs();

check('HTML shell is lightweight, web/ static files exist, and cached static assets are referenced', () => {
  for (const f of ['panel.html', 'panel.css', 'tuning.css', 'tuning.js', 'app.js']) {
    assert.ok(fs.existsSync(path.join(rootDir, 'web', f)), `Missing web/${f}`);
  }
  assert.ok(html.length < 45_000, `HTML too large: ${html.length} bytes`);
  assert.ok(html.includes('assets/panel.css?v='));
  assert.ok(html.includes('assets/i18n.js?v='));
  assert.ok(html.includes('assets/tuning.js?v='));
  assert.ok(html.includes('assets/app.js?v='));
  assert.ok(css.length > 5_000);
});

check('All split JS bundles compile cleanly with zero syntax or redeclaration errors', () => {
  new Function(i18nJs);
  new Function(tuningJs);
  new Function(appJs);
  // Also compile combined in exact browser load order to catch cross-file const/let/function collisions
  new Function(i18nJs + '\n' + tuningJs + '\n' + appJs);
});

check('No native alert/confirm/prompt calls and no broken /blk? endpoint in frontend JS', () => {
  const combined = tuningJs + '\n' + appJs;
  assert.equal(/\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(combined), false);
  assert.equal(combined.includes("apiGet('/blk?"), false, 'Found broken /blk? endpoint; must be /blk/aces?');
});

check('Every DOM ID referenced in applyUiLanguage() exists in rendered HTML', () => {
  const start = appJs.indexOf('function applyUiLanguage()');
  const end = appJs.indexOf('\nconst pageSize =', start);
  assert.ok(start > 0 && end > start, 'Could not locate applyUiLanguage()');
  const body = appJs.slice(start, end);
  const missing = [];
  for (const m of body.matchAll(/(?:getElementById|setTxt|setPh)\(\s*'([^']+)'/g)) {
    const id = m[1];
    if (!html.includes(`id="${id}"`) && !html.includes(`id='${id}'`)) {
      missing.push(id);
    }
  }
  assert.deepEqual(missing, [], `Missing DOM IDs in HTML: ${missing.join(', ')}`);
});

check('New UI feature controls & relative math parser (parseSingleVal) work safely', () => {
  for (const id of ['btnProfilesModal', 'profilesModal', 'copyVehModal', 'commonSearchInput', 'minBrInput', 'maxBrInput', 'sortSelect', 'btnTogglePatchPreview', 'diffPatchPreview']) {
    assert.ok(html.includes(`id="${id}"`), `Missing new UI DOM ID: ${id}`);
  }
  const fnStart = appJs.indexOf('function parseInputToBlkValue(');
  const fnEnd = appJs.indexOf('const TRIGGER_ZH =', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart, 'Could not locate parseInputToBlkValue/parseSingleVal');
  const { parseInputToBlkValue, parseSingleVal, isValidParsedBlkValue } = new Function(appJs.slice(fnStart, fnEnd) + '\nreturn { parseInputToBlkValue, parseSingleVal, isValidParsedBlkValue };')();
  assert.equal(parseSingleVal('*2', 'real', 100), 200);
  assert.equal(parseSingleVal('/2', 'int', 10), 5);
  assert.equal(parseSingleVal('+50', 'int', 100), 150);
  assert.equal(parseSingleVal('-=15', 'real', 100), 85);
  // Negative literals must NEVER be misinterpreted as relative subtraction!
  assert.equal(parseSingleVal('-12', 'real', -8), -12);
  assert.equal(parseSingleVal('-5', 'int', 10), -5);
  // Repeated vector & bracketed point4 parsing + dimension validation
  assert.deepEqual(parseSingleVal('[0, 2, 3, 10]', 'point4'), [0, 2, 3, 10]);
  assert.equal(isValidParsedBlkValue(parseSingleVal('[0, 2]', 'point3'), 'point3', false), false);
  assert.deepEqual(parseInputToBlkValue('[100, 0], [120, 0.05]', 'point2', true), [[100, 0], [120, 0.05]]);
  assert.equal(isValidParsedBlkValue([[100, 0], [120, 0.05]], 'point2', true), true);
  assert.deepEqual(parseInputToBlkValue('f-86f-25, f-86f-30_china', 'string', true), ['f-86f-25', 'f-86f-30_china']);
  // Empty string & /0 must be NaN (never silently write 0!), small real precision preserved, int64 bounds enforced
  assert.equal(Number.isNaN(parseSingleVal('', 'real', 100)), true);
  assert.equal(Number.isNaN(parseSingleVal('   ', 'int', 10)), true);
  assert.equal(Number.isNaN(parseSingleVal('/0', 'real', 100)), true);
  assert.equal(parseSingleVal('*0.5', 'real', 0.0002), 0.0001);
  assert.equal(isValidParsedBlkValue('99999999999999999999999', 'int64', false), false);
  assert.equal(isValidParsedBlkValue('9223372036854775807', 'int64', false), true);
  // Segment-wise natural path sorting keeps parent children together & orders [2] before [10]
  const cmpStart = appJs.indexOf('const NAT_COLLATOR =');
  const cmpEnd = appJs.indexOf('function showToast(', cmpStart);
  assert.ok(cmpStart > 0 && cmpEnd > cmpStart);
  const { compareBlkPaths, mrankToBr } = new Function(appJs.slice(cmpStart, cmpEnd) + '\nreturn { compareBlkPaths, mrankToBr };')();
  const sortedPaths = [
    { path: ['commonWeapons', 'Weapon[1]', 'limits'], name: 'a' },
    { path: ['commonWeapons', 'Weapon', 'limits'], name: 'a' },
    { path: ['targetTypeId[10]'], name: 'name' },
    { path: ['targetTypeId[2]'], name: 'name' },
  ].sort(compareBlkPaths);
  assert.deepEqual(sortedPaths[0].path, ['commonWeapons', 'Weapon', 'limits']);
  assert.deepEqual(sortedPaths[1].path, ['commonWeapons', 'Weapon[1]', 'limits']);
  assert.deepEqual(sortedPaths[2].path, ['targetTypeId[2]']);
  assert.deepEqual(sortedPaths[3].path, ['targetTypeId[10]']);
  assert.equal(mrankToBr(''), '-');
  assert.equal(mrankToBr(null), '-');
  // Regression guard: renderGroupedBlkExplorer must NOT reference renderCommonPhysView-local vars
  const gStart = appJs.indexOf('function renderGroupedBlkExplorer(');
  const gEnd = appJs.indexOf('function renderAcesBlkView(', gStart);
  assert.ok(gStart > 0 && gEnd > gStart);
  const gBody = appJs.slice(gStart, gEnd);
  assert.equal(gBody.includes('isSensorSwapGroup'), false, 'renderGroupedBlkExplorer leaked isSensorSwapGroup!');
  assert.equal(gBody.includes('primaryUnitFile'), false, 'renderGroupedBlkExplorer leaked primaryUnitFile!');
  assert.equal(appJs.includes('isWeaponSwapGroup'), false, 'web/app.js referenced undefined isWeaponSwapGroup!');
});

check('GUI patch for gamemodeselect.nut is load-order-independent with official.map-selector', () => {
  const findImp = fs.readFileSync(path.join(rootDir, 'client/gui-patches/mode-select-vehicle-editor-button/script/find-imports.nut'), 'utf8').replace(/\r\n/g, '\n');
  const repImp = fs.readFileSync(path.join(rootDir, 'client/gui-patches/mode-select-vehicle-editor-button/script/replace-imports.nut'), 'utf8').replace(/\r\n/g, '\n');
  const mapFind = 'from "dagor.workcycle" import defer\nimport "%scripts/missions/mapPreferencesModal.nut" as mapPreferencesModal\nimport "%scripts/missions/mapPreferencesParams.nut" as mapPreferencesParams';
  const mapRep = `${mapFind}\nimport "%scripts/missions/wtomapselectormodal.nut" as wtoMapSelectorModal`;

  const stock = `// header\n${mapFind}\n// footer`;
  // Order A: vehicle-editor first, then official.map-selector
  assert.equal(stock.split(findImp).length - 1, 1);
  const afterA1 = stock.replace(findImp, repImp);
  assert.equal(afterA1.split(mapFind).length - 1, 1, 'official.map-selector failed to match after vehicle-editor!');
  const afterA2 = afterA1.replace(mapFind, mapRep);
  assert.ok(afterA2.includes('wtoVehicleEditorUrl') && afterA2.includes('wtoMapSelectorModal'));

  // Order B: official.map-selector first, then vehicle-editor
  const afterB1 = stock.replace(mapFind, mapRep);
  assert.equal(afterB1.split(findImp).length - 1, 1, 'vehicle-editor failed to match after official.map-selector!');
  const afterB2 = afterB1.replace(findImp, repImp);
  assert.ok(afterB2.includes('wtoVehicleEditorUrl') && afterB2.includes('wtoMapSelectorModal'));
});

check('Server helpers: createBlocks, int64 bounds, color uint32 packing, and CSRF write guard', () => {
  // createBlocks preservation
  const ops = indexMod.sanitizeGenericBlkOps([
    { path: ['floats'], name: 'hullWaterCoeff', type: 'real', value: 0.5, createBlocks: true },
  ]);
  assert.equal(ops.length, 1);
  assert.equal(ops[0].createBlocks, true);

  // int64 range validation
  assert.equal(indexMod.coerceSingleBlkValue('int64', '9223372036854775807').ok, true);
  assert.equal(indexMod.coerceSingleBlkValue('int64', '-9223372036854775808').ok, true);
  assert.equal(indexMod.coerceSingleBlkValue('int64', '9223372036854775808').ok, false);
  assert.equal(indexMod.coerceSingleBlkValue('int64', '-9223372036854775809').ok, false);

  // color packing to uint32 (0xAARRGGBB)
  const cArr = indexMod.toRuntimeBlkValue('color', [0x11, 0x22, 0x33, 0xff]);
  assert.equal(cArr.type, 'color');
  assert.equal(cArr.value, 0xff112233 >>> 0);
  const cNum = indexMod.toRuntimeBlkValue('color', 0x80aabbcc >>> 0);
  assert.equal(cNum.value, 0x80aabbcc >>> 0);

  // CSRF write guard
  assert.equal(indexMod.isAllowedWriteRequest({ 'content-type': 'application/json', origin: 'http://127.0.0.1:27015', 'sec-fetch-site': 'same-origin' }, 27015), true);
  assert.equal(indexMod.isAllowedWriteRequest({ 'content-type': 'application/json', origin: 'https://evil.example' }, 27015), false);
  assert.equal(indexMod.isAllowedWriteRequest({ 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }, 27015), false);
  assert.equal(indexMod.isAllowedWriteRequest({ 'content-type': 'text/plain', origin: 'http://127.0.0.1:27015' }, 27015), false);

  // AI stock-clone redirection (redirects modified vehicles to <id>__wto_ai without shrinking AI pool!)
  const aiRedir = indexMod.redirectCustomBotsToStockAiClones(
    {
      tanks: [
        { name: 'jp_type_10', country: 'japan' },
        { name: 'jp_type_90', country: 'japan' },
        { name: 'us_m1a2', country: 'usa' },
      ],
      aircrafts: [{ name: 'su_30mkm', country: 'ussr' }],
      ships: [],
    },
    new Set(['jp_type_10', 'us_m1a2', 'su_30mkm']),
  );
  assert.equal(aiRedir.redirectedCount, 3);
  assert.deepEqual(aiRedir.pool.tanks.map((t) => t.name), ['jp_type_10__wto_ai', 'jp_type_90', 'us_m1a2__wto_ai']);
  assert.deepEqual(aiRedir.pool.aircrafts.map((a) => a.name), ['su_30mkm__wto_ai']);

  // Auto-emit addBlock for new indexed custom blocks (e.g. adding MLWS sensors/sensor[2]) & skip invalid non-createBlocks ops
  const mockTree = {
    name: '',
    params: [],
    blocks: [{ name: 'sensors', params: [], blocks: [{ name: 'sensor', params: [], blocks: [] }, { name: 'sensor', params: [], blocks: [] }] }],
  };
  const prepOps = indexMod.preparePatchOpsForBlkTree(mockTree, [
    { path: ['sensors', 'sensor[2]'], name: 'blk', type: 'string', value: 'gamedata/sensors/us_an_aar_47.blk', createBlocks: true },
    { path: ['sensors', 'sensor[2]'], name: 'dmPart', type: 'string', value: 'radar_dm', createBlocks: true },
    { path: ['sensors', 'sensor[5]'], name: 'blk', type: 'string', value: 'should_be_skipped.blk' },
  ]);
  assert.equal(prepOps.filter((o) => o.op === 'addBlock').length, 1);
  assert.equal(prepOps[0].op, 'addBlock');
  assert.deepEqual(prepOps[0].path, ['sensors']);
  assert.equal(prepOps[0].name, 'sensor');
  assert.equal(prepOps.length, 3); // 1 addBlock + 2 setParam; sensor[5] without createBlocks safely skipped!

  // Raw BLK block -> JSON-safe blueprint conversion (including int64 bigint & nested child blocks)
  const sampleRawBlock = {
    name: 'cn_vt5',
    params: [
      { name: 'economicRankHistorical', value: { type: 'int', value: 30 } },
      { name: 'bigId', value: { type: 'int64', value: 9007199254740993n } },
    ],
    blocks: [
      { name: 'weapons', params: [{ name: 'blk', value: { type: 'string', value: 'a.blk' } }], blocks: [] },
    ],
  };
  const bp = indexMod.blkBlockToBlueprint(sampleRawBlock);
  assert.equal(bp.name, undefined);
  assert.equal(bp.params.length, 2);
  assert.equal(bp.params[1].value.value, '9007199254740993');
  assert.equal(bp.blocks[0].name, 'weapons');
  assert.doesNotThrow(() => JSON.stringify(bp));

  // Verify raw-mode controls exist in both full-data tabs & global parameters page
  const htmlText = fs.readFileSync(path.join(rootDir, 'web/panel.html'), 'utf8');
  for (const id of ['btnAcesRawMode', 'acesRawTextarea', 'btnWpRawMode', 'wpRawTextarea', 'btnGlobalPage', 'globalWorkspace', 'btnGRawMode', 'gRawTextarea', 'gSectionsContainer']) {
    assert.ok(htmlText.includes(`id="${id}"`), `Missing raw-mode/global element #${id} in web/panel.html`);
  }
});

// 3. i18n integrity, domain isolation & tone
check('Professional tone & modular 8-domain i18n files: zero exclamation marks and slim neutral common.ts', () => {
  for (const f of ['types.ts', 'common.ts', 'air-shared.ts', 'wpcost.ts', 'ground.ts', 'aircraft.ts', 'helicopter.ts', 'naval.ts', 'weapon.ts', 'sensor.ts', 'global.ts', 'index.ts']) {
    assert.ok(fs.existsSync(path.join(rootDir, 'server/i18n', f)), `Missing server/i18n/${f}`);
  }
  const domains = ['wpcost', 'ground', 'aircraft', 'helicopter', 'naval', 'weapon', 'sensor', 'global'];
  for (const d of domains) {
    assert.ok(i18nMod.DOMAIN_PARAM_META[d], `Missing DOMAIN_PARAM_META.${d}`);
  }
  const commonKeys = Object.keys(i18nMod.PARAM_META_EXACT);
  assert.ok(commonKeys.length <= 350, `common.ts bloated (${commonKeys.length} > 350); move domain-specific keys to server/i18n/<domain>.ts`);
  const forbiddenInCommon = /坦克|履带|襟翼|起落架|旋翼|舰船|船体|排水量|雷达|银狮|金鹰|研发点/;
  const leakedCommon = [];
  for (const [k, v] of Object.entries(i18nMod.PARAM_META_EXACT)) {
    if (forbiddenInCommon.test(v.zh + ' ' + v.effect)) leakedCommon.push(`${k}: ${v.zh}`);
  }
  assert.deepEqual(leakedCommon, [], `Narrow-domain terms leaked into common.ts: ${leakedCommon.join('; ')}`);

  const dicts = [i18nMod.PARAM_META_EXACT, ...domains.map((d) => i18nMod.DOMAIN_PARAM_META[d])];
  const slangRe = /打黑|秒杀|一碰就|掉血|打坏|烧车|烧机|拉满|耐打|乱改|瞎改|炸裂|无敌|变态|鬼畜|顶替上岗/;
  const nonCanonicalTermRe = /引擎|几率|驾驶舱|着火|血量|舰船|军舰|身管|弹夹|敏感度|瞄准镜|战机|门槛|碎片|成员|车组|炮台|银币|经验值|挡位|视场|燃料|滑油/;
  const bad = [];
  const slangHits = [];
  const termHits = [];
  for (const d of dicts) {
    for (const [k, v] of Object.entries(d)) {
      const txt = (v.zh || '') + ' ' + (v.effect || '');
      if (/[！!]/.test(v.effect || '')) bad.push(`${k}: ${v.effect}`);
      if (slangRe.test(txt)) slangHits.push(`${k}: ${v.zh}`);
      const tm = nonCanonicalTermRe.exec(txt);
      if (tm) termHits.push(`${k} [${tm[0]}]: ${v.zh}`);
    }
  }
  for (const r of i18nMod.CONTEXT_PARAM_META) {
    const txt = (r.zh || '') + ' ' + (r.effect || '');
    if (/[！!]/.test(r.effect || '')) bad.push(`ctx:${r.name}: ${r.effect}`);
    if (slangRe.test(txt)) slangHits.push(`ctx:${r.name}: ${r.zh}`);
    const tm = nonCanonicalTermRe.exec(txt);
    if (tm) termHits.push(`ctx:${r.name} [${tm[0]}]: ${r.zh}`);
  }
  for (const wf of ['panel.html', 'app.js', 'tuning.js']) {
    const wText = fs.readFileSync(path.join(rootDir, 'web', wf), 'utf8');
    assert.equal(/[\x08\x0b\x0c]/.test(wText), false, `Found stray control char in web/${wf}`);
    const sm = slangRe.exec(wText);
    if (sm) slangHits.push(`web/${wf} [${sm[0]}]`);
    const tm = nonCanonicalTermRe.exec(wText);
    if (tm) termHits.push(`web/${wf} [${tm[0]}]`);
  }
  assert.equal(bad.length, 0, `Found exclamation marks: ${bad.slice(0, 5).join('; ')}`);
  assert.equal(slangHits.length, 0, `Found colloquial slang in i18n/web: ${slangHits.slice(0, 5).join('; ')}`);
  assert.equal(termHits.length, 0, `Found non-canonical synonym terms in i18n/web: ${termHits.slice(0, 5).join('; ')}`);
});

check('Domain isolation & EN/ZH describeParam runtime verification', () => {
  // Build a minimal harness to run describeParam from i18nJs + appJs (up to describeParam)
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  assert.ok(describeEnd > 0, 'Could not locate describeParam boundary');
  const snippet = i18nJs + '\nlet lang = "zh";\n' + appJs.slice(0, describeEnd) + '\nreturn { setLang: (l) => { lang = l; }, describeParam };';
  const env = new Function(snippet)();

  // Radar FSM `value` must NOT say 银狮购买价格
  const r1 = env.describeParam({ name: 'value', pathStr: 'fsms/main/actionsTemplates/init/setEnabled', type: 'bool' }, 'sensor');
  assert.ok(!r1.zh.includes('银狮'), `Radar FSM value leaked wpcost: ${r1.zh}`);

  // Aircraft `speedYaw` must NOT say 炮塔
  const r2 = env.describeParam({ name: 'speedYaw', pathStr: 'WeaponSlots/WeaponSlot[0]/WeaponPreset/Weapon[1]', type: 'real' }, 'aircraft');
  assert.ok(!r2.zh.includes('炮塔'), `Aircraft speedYaw leaked tank term: ${r2.zh}`);

  // Sensor `power` must say 雷达
  const r3 = env.describeParam({ name: 'power', pathStr: 'transivers/mprf', type: 'real' }, 'sensor');
  assert.ok(r3.zh.includes('雷达'), `Sensor power unexpected: ${r3.zh}`);

  // Generic keys must NOT leak narrow domain meanings outside their context
  const rSizeG = env.describeParam({ name: 'size', pathStr: 'unitFx/fire', type: 'real' }, 'ground');
  assert.ok(!rSizeG.effect.includes('传感器'), `Ground size leaked sensor term: ${rSizeG.effect}`);
  const rForceG = env.describeParam({ name: 'force', pathStr: 'VehiclePhys/suspension', type: 'real' }, 'ground');
  assert.ok(!rForceG.zh.includes('火箭'), `Ground suspension force leaked missile term: ${rForceG.zh}`);
  const rRatioA = env.describeParam({ name: 'ratio', pathStr: 'EngineType0', type: 'real' }, 'aircraft');
  assert.ok(!rRatioA.zh.includes('变速箱'), `Aircraft engine ratio leaked gearbox term: ${rRatioA.zh}`);
  const rGear = env.describeParam({ name: 'ratio', pathStr: 'VehiclePhys/mechanics/gearRatios', type: 'real' }, 'ground');
  assert.ok(rGear.zh.includes('变速箱'), `Gearbox ratio lost context match: ${rGear.zh}`);
  const rCostA = env.describeParam({ name: 'cost', pathStr: 'someBlock', type: 'int' }, 'ground');
  assert.ok(!rCostA.zh.includes('银狮'), `Aces cost leaked wpcost term: ${rCostA.zh}`);

  // 7-domain & L1-context priority checks (same word -> distinct meaning by domain & path)
  const rNavalSpd = env.describeParam({ name: 'maxFwdSpeed', pathStr: '', type: 'real' }, 'naval');
  assert.ok(rNavalSpd.zh.includes('舰艇') && rNavalSpd.zh.includes('m/s'), `Naval maxFwdSpeed unexpected: ${rNavalSpd.zh}`);
  const rGroundSpd = env.describeParam({ name: 'maxFwdSpeed', pathStr: '', type: 'real' }, 'ground');
  assert.ok(rGroundSpd.zh.includes('km/h'), `Ground maxFwdSpeed unexpected: ${rGroundSpd.zh}`);
  const rNavalYaw = env.describeParam({ name: 'speedYaw', pathStr: 'commonWeapons/Weapon[0]', type: 'real' }, 'naval');
  assert.ok(rNavalYaw.zh.includes('舰炮'), `Naval speedYaw unexpected: ${rNavalYaw.zh}`);
  const rPropPitch = env.describeParam({ name: 'pitch', pathStr: 'Propeller0', type: 'real' }, 'aircraft');
  assert.ok(rPropPitch.zh.includes('桨距'), `Aircraft propeller pitch should hit L1 context: ${rPropPitch.zh}`);
  const rWepMass = env.describeParam({ name: 'mass', pathStr: 'bullet', type: 'real' }, 'weapon');
  assert.ok(rWepMass.zh.includes('弹丸'), `Weapon mass unexpected: ${rWepMass.zh}`);
  const rWpVal = env.describeParam({ name: 'value', pathStr: '', type: 'int' }, 'wpcost');
  assert.ok(rWpVal.zh.includes('银狮'), `wpcost value should resolve from wpcost.ts: ${rWpVal.zh}`);

  // Intra-domain polysemy checks (same key in same domain -> distinct meaning by parent block)
  const rSkinFrom = env.describeParam({ name: 'from', pathStr: 'user_skin/set_tex', type: 'string' }, 'ground');
  const rPhysFrom = env.describeParam({ name: 'from', pathStr: 'PhysSys/constraints', type: 'string' }, 'ground');
  assert.ok(rSkinFrom.zh.includes('涂装') && rPhysFrom.zh.includes('物理约束'), `Ground from polysemy failed: ${rSkinFrom.zh} / ${rPhysFrom.zh}`);
  const rSmokeEmit = env.describeParam({ name: 'emitter', pathStr: 'smokeScreenExhaustEmitters', type: 'string' }, 'ground');
  const rGunEmit = env.describeParam({ name: 'emitter', pathStr: 'commonWeapons/Weapon[0]', type: 'string' }, 'ground');
  assert.ok(rSmokeEmit.zh.includes('热烟幕') && rGunEmit.zh.includes('炮口'), `Ground emitter polysemy failed: ${rSmokeEmit.zh} / ${rGunEmit.zh}`);
  const rSlotMass = env.describeParam({ name: 'mass', pathStr: 'WeaponSlots/WeaponSlot[0]', type: 'real' }, 'aircraft');
  const rPropMass = env.describeParam({ name: 'mass', pathStr: 'PropellerType0', type: 'real' }, 'aircraft');
  assert.ok(rSlotMass.zh.includes('挂架') && rPropMass.zh.includes('螺旋桨'), `Aircraft mass polysemy failed: ${rSlotMass.zh} / ${rPropMass.zh}`);
  const rWepFx = env.describeParam({ name: 'fxType', pathStr: 'rocket', type: 'string' }, 'weapon');
  assert.ok(!rWepFx.zh.includes('弹射座椅'), `Weapon fxType leaked ejection seat: ${rWepFx.zh}`);
  const rScanType = env.describeParam({ name: 'type', pathStr: 'scanPatterns/search', type: 'string' }, 'sensor');
  assert.ok(rScanType.zh.includes('扫描'), `Sensor scanPatterns/type failed: ${rScanType.zh}`);
  const rPulseWidth = env.describeParam({ name: 'width', pathStr: 'signals/pulseTrackStc/distance', type: 'real' }, 'sensor');
  assert.ok(!rPulseWidth.zh.includes('履带'), `Sensor pulseTrackStc/width leaked tank tracks: ${rPulseWidth.zh}`);
  const rRepHp = env.describeParam({ name: 'partRepairHp', pathStr: 'repairParts/electronic_equipment_dm', type: 'real' }, 'ground');
  assert.ok(!rRepHp.effect.includes('银狮'), `Ground partRepairHp leaked wpcost SL: ${rRepHp.effect}`);
  const rNightShell = env.describeParam({ name: 'selfDestructionInAir', pathStr: 'mk_108_fighter_night/bullet', type: 'bool' }, 'weapon');
  assert.ok(!rNightShell.zh.includes('座舱'), `Weapon night shell leaked cockpit: ${rNightShell.zh}`);

  // EN mode must return accurate, properly humanized English without CJK
  env.setLang('en');
  const r4 = env.describeParam({ name: 'speedYaw', pathStr: 'commonWeapons/Weapon[0]', type: 'real' }, 'ground');
  assert.equal(r4.zh, 'Speed Yaw', `humanizeParamKey broken: ${r4.zh}`);
  assert.ok(r4.effect.toLowerCase().includes('turret'), `EN ground speedYaw effect unexpected: ${r4.effect}`);
  assert.equal(/[\u4e00-\u9fff]/.test(r4.zh + r4.effect), false, `EN mode leaked CJK: ${JSON.stringify(r4)}`);
  const r5 = env.describeParam({ name: 'value', pathStr: 'fsms/main/setEnabled[0]', type: 'bool' }, 'sensor');
  assert.equal(r5.zh, 'Enabled Value', `EN FSM value humanize broken: ${r5.zh}`);
  assert.ok(r5.effect.includes('"setEnabled"'), `EN FSM parentRaw stripped wrong char: ${r5.effect}`);
  const r6 = env.describeParam({ name: 'power', pathStr: 'transivers/mprf', type: 'real' }, 'sensor');
  assert.ok(r6.effect.toLowerCase().includes('radar'), `EN sensor power effect unexpected: ${r6.effect}`);
});

// 4. Optional real-game verification (--real-game <path>)
const rgIdx = process.argv.indexOf('--real-game');
if (rgIdx >= 0 && process.argv[rgIdx + 1]) {
  const gameDir = process.argv[rgIdx + 1];
  const insp = new inspMod.VehicleBlkInspector(gameDir);

  check(`Real-game BLK discovery, stock baseline & existence checks on ${gameDir}`, () => {
    const t10 = insp.findVehicleAcesBlks('jp_type_10');
    assert.ok(t10.some((b) => b.includes('120mm_tkg_user_cannon.blk')));
    const f2a = insp.findVehicleAcesBlks('f_2a');
    assert.ok(f2a.some((b) => b.includes('sensors/')));
    const yamato = insp.findVehicleAcesBlks('jp_battleship_yamato');
    assert.ok(yamato.some((b) => b.includes('460mm_45_type_94_naval_user_cannon.blk')));

    assert.equal(insp.hasAcesBlk('gamedata/units/tankmodels/jp_type_10.blk'), true);
    assert.equal(insp.hasAcesBlk('gamedata/units/tankmodels/nonexistent_fake_tank.blk'), false);

    const stockSummary = insp.readStockWpcostSummary('us_m2a4', new Set(['rank', 'value', 'economicRankHistorical']));
    if (stockSummary) {
      assert.equal(stockSummary.rank, 1);
      assert.equal(typeof stockSummary.economicRankHistorical, 'number');
    }
  });

  check('Real-game 6-domain i18n exact coverage >= 98.0%', () => {
    const describeEnd = appJs.indexOf('function detectVehicleDomain');
    const snippet = i18nJs + '\nlet lang = "zh";\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };';
    const { describeParam } = new Function(snippet)();

    const testCases = {
      ground: ['gamedata/units/tankmodels/jp_type_10.blk', 'gamedata/units/tankmodels/germ_leopard_2a7v.blk', 'gamedata/units/tankmodels/ussr_t_90m_2020.blk'],
      aircraft: ['gamedata/flightmodels/f_2a.blk', 'gamedata/flightmodels/fm/f_2a.blk', 'gamedata/flightmodels/su_30mkm.blk', 'gamedata/flightmodels/fm/su_30mkm.blk'],
      helicopter: ['gamedata/flightmodels/ah_64e_indonesia.blk', 'gamedata/flightmodels/fm/ah_64e_indonesia.blk', 'gamedata/flightmodels/ka_52.blk'],
      naval: ['gamedata/units/ships/jp_battleship_yamato.blk', 'gamedata/units/ships/us_destroyer_fletcher.blk'],
      weapon: ['gamedata/weapons/rocketguns/jp_aam3.blk', 'gamedata/weapons/rocketguns/su_kh_38mle.blk', 'gamedata/weapons/groundmodels_weapons/120mm_tkg_user_cannon.blk', 'gamedata/weapons/cannonjm61a2.blk'],
      sensor: ['gamedata/sensors/jp_j_apg_2.blk', 'gamedata/sensors/naval/jp_type_22.blk'],
    };
    for (const [domain, files] of Object.entries(testCases)) {
      let total = 0;
      let exact = 0;
      for (const f of files) {
        const res = insp.inspectAcesBlk(f);
        if (!res.ok) continue;
        for (const p of res.params) {
          total++;
          const d = describeParam(p, domain);
          if (!/^(费用类参数|倍率\/系数类参数|性能类参数|防护\/耐久类参数|概率类参数|角度\/限位类参数|多值列表参数|多维向量\/区间参数|文本配置项|数值参数|布尔开关项)：/.test(d.effect)) exact++;
        }
      }
      const pct = total > 0 ? (exact / total) * 100 : 0;
      console.log(`         ${domain.padEnd(11)} ${pct.toFixed(2)}% (${exact}/${total})`);
      assert.ok(pct >= 98.0, `${domain} coverage ${pct.toFixed(2)}% < 98.0%`);
    }
  });
}

console.log(`=== Done: ${passed} checks passed ===`);
