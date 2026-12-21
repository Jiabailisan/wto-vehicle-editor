#!/usr/bin/env node
/**
 * Zero-dependency automated self-check suite for wto-vehicle-editor.
 * Run:
 *   node scripts/self-check.mjs
 *   node scripts/self-check.mjs --real-game /mnt/f/WTOffline
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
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
async function checkAsync(name, fn) {
  try {
    await fn();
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
const blkLibMod = await import(path.join(rootDir, 'server/lib/blk/index.ts'));
const vromfsMod = await import(path.join(rootDir, 'server/lib/vromfs/index.ts'));
const tuningMod = await import(path.join(rootDir, 'server/panel-tuning.ts'));
const htmlMod = await import(path.join(rootDir, 'server/panel-html.ts'));
const inspMod = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const indexMod = await import(path.join(rootDir, 'server/index.ts'));
const covMod = await import(path.join(rootDir, 'scripts/i18n-coverage.mjs'));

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

check('Manifest declares the infantry mods as load_after prerequisites and the README explains why', () => {
  const modJsonc = fs.readFileSync(path.join(rootDir, 'mod.jsonc'), 'utf8');
  // JSONC line comments only; no comment marker ever appears inside a string in this manifest.
  const manifest = JSON.parse(modJsonc.replace(/^\s*\/\/.*$/gm, ''));
  assert.deepEqual(manifest.load_after, ['jiabailisan.infantry', 'local.wto-infantry-techtree'],
    'the infantry roster must load before this mod, or the AI redirect never sees it');
  for (const id of manifest.load_after) {
    // WT-Offline accepts any well-formed id here, installed or not: load_after is a hint.
    assert.match(id, /^[a-z0-9][a-z0-9._-]{0,63}$/, 'load_after must hold WT-Offline mod ids: ' + id);
    assert.notEqual(id, manifest.id, 'a mod cannot list itself in load_after');
  }
  const readme = fs.readFileSync(path.join(rootDir, 'README.md'), 'utf8');
  assert.ok(readme.includes('步兵模组必须先于本模组加载'), 'zh README must state the infantry load order');
  assert.ok(readme.includes('infantry mods must load before this mod'), 'en README must state the infantry load order');
  for (const id of manifest.load_after) {
    assert.ok(readme.includes(id), 'README must name ' + id);
  }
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
  // Invalid bool strings must fail validation instead of silently turning into false
  assert.equal(isValidParsedBlkValue(parseSingleVal('true', 'bool'), 'bool', false), true);
  assert.equal(isValidParsedBlkValue(parseSingleVal('false', 'bool'), 'bool', false), true);
  assert.equal(isValidParsedBlkValue(parseSingleVal('maybe', 'bool'), 'bool', false), false);
  // Regression guard: saveCurrent* callers in unsaved guards must check return value, and sub-block IDs must be selector-safe
  assert.equal(/choice\s*===\s*'save'\)\s*await\s+saveCurrent/.test(appJs), false, 'Found unguarded saveCurrent call after unsaved prompt!');
  assert.ok(appJs.includes("curSbId = 'sb_' + (++sbSeq)"), 'Sub-block toggle IDs must use selector-safe numeric IDs!');
  assert.ok(appJs.includes('hasPendingWork() || globalDirty'), 'beforeunload must also guard globalDirty!');
});

check('GUI patch for unitContextMenu.nut keeps stock imports contiguous and mode-select is removed', () => {
  const findImp = fs.readFileSync(path.join(rootDir, 'client/gui-patches/unit-context-menu-vehicle-editor-button/find-imports.nut'), 'utf8').replace(/\r\n/g, '\n');
  const repImp = fs.readFileSync(path.join(rootDir, 'client/gui-patches/unit-context-menu-vehicle-editor-button/replace-imports.nut'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(repImp.trimEnd().endsWith(findImp.trim()), 'replace-imports.nut must keep stock imports contiguous at the end');
  assert.ok(!fs.existsSync(path.join(rootDir, 'client/gui-patches/mode-select-vehicle-editor-button')), 'deprecated mode-select patch must be removed');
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

  // color packing to uint32 (0xAARRGGBB), NaN alpha -> 255, and 4-tuple string parsing
  const cArr = indexMod.toRuntimeBlkValue('color', [0x11, 0x22, 0x33, 0xff]);
  assert.equal(cArr.type, 'color');
  assert.equal(cArr.value, 0xff112233 >>> 0);
  const cNanAlpha = indexMod.toRuntimeBlkValue('color', [0x11, 0x22, 0x33, NaN]);
  assert.equal(cNanAlpha.value, 0xff112233 >>> 0);
  const cNum = indexMod.toRuntimeBlkValue('color', 0x80aabbcc >>> 0);
  assert.equal(cNum.value, 0x80aabbcc >>> 0);
  const cStr = indexMod.coerceSingleBlkValue('color', '17, 34, 51, 255');
  assert.equal(cStr.ok, true);
  assert.deepEqual(cStr.value, [17, 34, 51, 255]);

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

  // Rebuilding the pool must keep infantry squads (customBots.humans) and fields this view does
  // not know about: both redirect and filter used to rebuild from tanks/aircrafts/ships only.
  const poolWithHumans = {
    tanks: [{ name: 'jp_type_10', country: 'japan', weight: 1 }],
    aircrafts: [],
    ships: [],
    humans: [{ name: 'us_m16a4_standard', country: 'usa', weight: 1 }],
    someFutureField: ['kept'],
  };
  const humanRedir = indexMod.redirectCustomBotsToStockAiClones(poolWithHumans, new Set(['jp_type_10', 'us_m16a4_standard']));
  assert.deepEqual(humanRedir.pool.tanks.map((t) => t.name), ['jp_type_10__wto_ai']);
  assert.deepEqual(humanRedir.pool.humans.map((h) => h.name), ['us_m16a4_standard__wto_ai']);
  assert.deepEqual(humanRedir.pool.someFutureField, ['kept']);
  const noHumansPool = indexMod.redirectCustomBotsToStockAiClones({ tanks: [], aircrafts: [], ships: [] }, new Set(['jp_type_10']));
  assert.equal(Object.hasOwn(noHumansPool.pool, 'humans'), false, 'a pool without humans must not gain a humans key');
  const humanFilterSingle = indexMod.filterCustomBotsForAiIsolation(poolWithHumans, new Set(['us_m16a4_standard']));
  assert.deepEqual(humanFilterSingle.pool.humans.map((h) => h.name), ['us_m16a4_standard'], 'country fallback must keep the only squad');
  const humanFilterTwo = indexMod.filterCustomBotsForAiIsolation(
    { ...poolWithHumans, humans: poolWithHumans.humans.concat([{ name: 'us_m4', country: 'usa', weight: 1 }]) },
    new Set(['us_m16a4_standard']),
  );
  assert.deepEqual(humanFilterTwo.pool.humans.map((h) => h.name), ['us_m4']);
  assert.deepEqual(humanFilterTwo.pool.someFutureField, ['kept']);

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

  // Suggested BLK path per unit class: infantry is a unit BLK under units/humans, not a flight model
  assert.equal(indexMod.suggestAcesTargetBlk('us_m16a4_standard', 'exp_human'), 'gamedata/units/humans/us_m16a4_standard.blk');
  assert.equal(indexMod.suggestAcesTargetBlk('jp_type_10', 'exp_tank'), 'gamedata/units/tankmodels/jp_type_10.blk');
  assert.equal(indexMod.suggestAcesTargetBlk('jp_battleship_yamato', 'exp_ship'), 'gamedata/units/ships/jp_battleship_yamato.blk');
  assert.equal(indexMod.suggestAcesTargetBlk('us_f_15j_kai', 'exp_aircraft'), 'gamedata/flightmodels/fm/us_f_15j_kai.blk');
});

function walkFiles(root, dir = root, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(root, full, out);
    else out.push(path.relative(root, full).replaceAll('\\', '/'));
  }
  return out.sort();
}

check('Pack patch sync: unreadable stock packs write and delete nothing, and say so', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-nopack-'));
  try {
    const modDir = path.join(tmpRoot, 'mod');
    const gameFolder = path.join(tmpRoot, 'game');
    fs.mkdirSync(gameFolder, { recursive: true });
    const acesRoot = path.join(modDir, 'client/packs/aces.vromfs.bin');
    const charRoot = path.join(modDir, 'client/packs/char.vromfs.bin');
    fs.mkdirSync(path.join(acesRoot, 'gamedata/units/tankmodels'), { recursive: true });
    fs.mkdirSync(path.join(charRoot, 'config'), { recursive: true });
    const previousClone = path.join(acesRoot, 'gamedata/units/tankmodels/jp_type_10__wto_ai.blk');
    const previousPatch = path.join(acesRoot, 'gamedata/units/tankmodels/jp_type_10.blk.patch.jsonc');
    const previousWpcost = path.join(charRoot, 'config/wpcost.blk.patch.jsonc');
    fs.writeFileSync(previousClone, 'previous clone\n');
    fs.writeFileSync(previousPatch, '{"ops":[]}\n');
    fs.writeFileSync(previousWpcost, '{"ops":[]}\n');

    const store = {
      version: 1,
      activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: {
        jp_type_10: {
          wpcost: { value: 1234 },
          wpcostRaw: [],
          aces: [{ targetBlk: 'gamedata/units/tankmodels/jp_type_10.blk', ops: [{ path: [], name: 'mass', type: 'real', value: 55 }] }],
        },
      },
      globals: {},
      baselines: {},
    };
    const before = walkFiles(modDir);
    const inspector = new inspMod.VehicleBlkInspector(gameFolder); // no packs inside: every check is "unknown"
    assert.equal(inspector.isPackAvailable('aces.vromfs.bin'), false);
    const stats = indexMod.syncClientBlkPatches(modDir, store, new Set(['jp_type_10']), inspector);
    assert.equal(stats.skipped, true, 'sync must be skipped when the stock packs cannot be read');
    assert.equal(stats.wpcostOps + stats.acesFiles + stats.privateWeapons + stats.aiClones, 0);
    assert.ok(
      (stats.warnings || []).some((w) => w.includes('aces.vromfs.bin') && w.includes('char.vromfs.bin')),
      'the warning must name both unreadable packs',
    );
    assert.deepEqual(walkFiles(modDir), before, 'no file may be written or deleted');
    assert.equal(fs.readFileSync(previousClone, 'utf8'), 'previous clone\n');
    assert.equal(fs.readFileSync(previousPatch, 'utf8'), '{"ops":[]}\n');
    assert.equal(fs.readFileSync(previousWpcost, 'utf8'), '{"ops":[]}\n');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

check('Pack patch sync: a target absent from the readable stock packs gets no patch and no clone op', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-missing-'));
  try {
    const modDir = path.join(tmpRoot, 'mod');
    fs.mkdirSync(modDir, { recursive: true });
    const store = {
      version: 1,
      activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: {
        ghost_unit: {
          wpcost: { value: 999 },
          wpcostRaw: [],
          aces: [{ targetBlk: 'gamedata/units/tankmodels/ghost_unit.blk', ops: [{ path: [], name: 'mass', type: 'real', value: 1 }] }],
        },
      },
      globals: { 'aces.vromfs.bin::gamedata/damage_model/ghost.blk': { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ghost.blk', ops: [{ path: [], name: 'x', type: 'real', value: 1 }] } },
      baselines: {},
    };
    // Readable packs that simply do not hold any of the edited targets (e.g. a vehicle another mod
    // added, or one a game update removed). cloneBlock/setParam on them would fail the pack build.
    const stubInspector = {
      gameFolder: '/stub-game',
      isPackAvailable: () => true,
      hasAcesBlk: () => false,
      hasPackBlk: () => false,
      hasWpcostBlock: () => false,
      hasUnittagsBlock: () => false,
      readStockAcesBlkTree: () => undefined,
      readStockPackBlkTree: () => undefined,
      findVehicleAcesBlks: () => [],
      findWeaponBlkRefPaths: () => [],
      inspectWpcostVehicle: () => ({ ok: false }),
    };
    const stats = indexMod.syncClientBlkPatches(modDir, store, new Set(['ghost_unit']), stubInspector);
    assert.equal(stats.aiClones, 0, 'a clone needs a stock unit BLK');
    assert.equal(stats.acesFiles, 0, 'no aces patch may target a BLK the stock pack does not hold');
    assert.equal(stats.wpcostOps, 0, 'no wpcost op may target a block the stock economy file does not hold');
    assert.deepEqual(walkFiles(path.join(modDir, 'client/packs/aces.vromfs.bin')), [], 'no aces patch files at all');
    const wpcostPatch = path.join(modDir, 'client/packs/char.vromfs.bin/config/wpcost.blk.patch.jsonc');
    assert.deepEqual(JSON.parse(fs.readFileSync(wpcostPatch, 'utf8')).ops, [], 'the wpcost patch must stay empty');
    const skippedWarning = (stats.warnings || []).find((w) => w.includes('do not exist in the stock packs'));
    assert.ok(skippedWarning && skippedWarning.includes('ghost_unit'), 'the skipped target must be reported');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

check('Pack patch plan commit is all-or-nothing: a failure restores the previous bytes', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-rollback-'));
  try {
    const keepFile = path.join(tmpRoot, 'keep.patch.jsonc');
    fs.writeFileSync(keepFile, 'old\n');
    const createdFile = path.join(tmpRoot, 'created.blk');
    const blockedParent = path.join(tmpRoot, 'blocked-as-file');
    fs.writeFileSync(blockedParent, 'this is a file, not a directory\n');
    const plan = {
      writes: new Map([
        [keepFile, 'new\n'],
        [createdFile, 'brand new\n'],
        [path.join(blockedParent, 'child.blk'), 'boom\n'],
      ]),
      deletes: new Set(),
    };
    assert.throws(() => indexMod.commitPatchWritePlan(plan), /rolled back/);
    assert.equal(fs.readFileSync(keepFile, 'utf8'), 'old\n', 'the overwritten file must be restored');
    assert.equal(fs.existsSync(createdFile), false, 'a file created by the failed commit must be removed');
    assert.equal(fs.readFileSync(blockedParent, 'utf8'), 'this is a file, not a directory\n');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});


// 3. i18n integrity, domain isolation & tone
check('Professional tone & modular 10-domain i18n files: zero exclamation marks and slim neutral common.ts', () => {
  for (const f of ['types.ts', 'common.ts', 'air-shared.ts', 'wpcost.ts', 'ground.ts', 'aircraft.ts', 'helicopter.ts', 'naval.ts', 'weapon.ts', 'sensor.ts', 'global.ts', 'infantry-weapon.ts', 'infantry-unit.ts', 'index.ts']) {
    assert.ok(fs.existsSync(path.join(rootDir, 'server/i18n', f)), `Missing server/i18n/${f}`);
  }
  const domains = ['wpcost', 'ground', 'aircraft', 'helicopter', 'naval', 'weapon', 'sensor', 'global', 'infantry_weapon', 'infantry_unit'];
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
  const nonCanonicalTermRe = /几率|驾驶舱|着火|军舰|身管|弹夹|敏感度|炮台|银币|经验值|车组/;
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
  assert.equal(termHits.length, 0, `Found non-canonical terms in i18n/web: ${termHits.slice(0, 5).join('; ')}`);
  // Ensure zero duplicate property keys across every server/i18n/**/*.ts dictionary object literal (ZH and EN)
  const walkTs = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walkTs(full);
    return e.name.endsWith('.ts') ? [full] : [];
  });
  for (const fullPath of walkTs(path.join(rootDir, 'server/i18n'))) {
    const src = fs.readFileSync(fullPath, 'utf8');
    const rel = path.relative(rootDir, fullPath);
    const objMatches = src.matchAll(/export const \w+\b[^=]*=\s*\{([\s\S]*?)\n\};/g);
    for (const m of objMatches) {
      const seen = new Set();
      const dups = [];
      for (const km of m[1].matchAll(/^\s+(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_$-]+))\s*:\s*\{/gm)) {
        const k = km[1] ?? km[2] ?? km[3];
        if (seen.has(k)) dups.push(k);
        seen.add(k);
      }
      assert.deepEqual(dups, [], `Duplicate keys in ${rel}: ${dups.join(', ')}`);
    }
  }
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
  assert.ok(rNavalSpd.zh.includes('舰艇') && rNavalSpd.zh.includes('单位待确认'), `Naval maxFwdSpeed must stay unconfirmed: ${rNavalSpd.zh}`);
  assert.ok(rNavalSpd.effect.includes('ShipPhys'), `Naval maxFwdSpeed must defer to ShipPhys: ${rNavalSpd.effect}`);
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

  // Prototype-key safety (constructor / toString / valueOf / __proto__ must never return Function)
  for (const pk of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']) {
    env.setLang('zh');
    const pz = env.describeParam({ name: pk, path: [pk], pathStr: pk, type: 'string' }, 'global');
    assert.equal(typeof pz.zh, 'string');
    assert.equal(typeof pz.effect, 'string');
    env.setLang('en');
    const pe = env.describeParam({ name: pk, path: [pk], pathStr: pk, type: 'string' }, 'ground');
    assert.equal(typeof pe.zh, 'string');
    assert.equal(typeof pe.effect, 'string');
  }
});

check('Semantic fixes keep path context, units and ZH/EN parity', () => {
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const build = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const zh = build('zh');
  const en = build('en');
  const q = (env, name, pathStr, domain) => env.describeParam({ name, pathStr, type: 'real' }, domain);

  // The same `power` name means engine, RWR or fire extinguisher depending on the path.
  assert.ok(q(zh, 'power', 'EngineType0/Main', 'aircraft').zh.includes('发动机'));
  assert.ok(q(zh, 'power', 'cockpit/rwr', 'aircraft').zh.includes('RWR'));
  assert.ok(q(zh, 'power', 'EngineType0/FireExtinguisher', 'aircraft').zh.includes('灭火'));
  assert.ok(q(en, 'power', 'cockpit/rwr', 'aircraft').zh.includes('RWR'));
  assert.ok(q(en, 'power', 'EngineType0/FireExtinguisher', 'aircraft').zh.includes('Fire-extinguisher'));
  assert.ok(q(zh, 'range', 'cockpit/rwr', 'aircraft').zh.includes('RWR'));
  assert.ok(q(zh, 'range', 'Params', 'aircraft').zh.includes('航程'));

  // The weapon-domain recoil share must not claim to be a recovery speed.
  const rc = q(zh, 'gun__recoilControlMult', '', 'weapon');
  assert.ok(rc.zh.includes('准星') && !rc.effect.includes('回复速度'), 'weapon recoil wording: ' + rc.zh + ' / ' + rc.effect);
  assert.ok(q(en, 'gun__recoilControlMult', '', 'weapon').effect.includes('aim offset'));

  // Power block names: hit power is damage, armour pairs are penetration.
  assert.ok(q(zh, 'hitPower', 'bullet', 'weapon').zh.includes('命中威力'));
  assert.ok(q(zh, 'hitPower', 'bullet', 'weapon').effect.includes('不是电功率'));
  assert.ok(q(zh, 'nearArmorPower', 'bullet', 'weapon').zh.includes('穿深'));
  assert.ok(q(en, 'hitPower', 'bullet', 'weapon').zh.includes('Hit power'));

  // Extinguisher speed and fire damage use the units the stock presets imply.
  assert.ok(q(zh, 'engineExtinguishFireSpeed', '', 'global').zh.includes('单位待确认'));
  assert.ok(q(en, 'engineExtinguishFireSpeed', '', 'global').zh.includes('unit unconfirmed'));
  assert.ok(q(zh, 'fireDamagePower', '', 'global').zh.includes('起火伤害'));
  assert.ok(q(en, 'fireDamagePower', '', 'global').zh.includes('Fire damage'));

  // RCS no longer asserts a direction the engine does not document.
  assert.ok(!q(zh, 'rcs', '', 'sensor').effect.includes('调大则降低'), 'rcs direction must stay unstated');
  assert.ok(q(en, 'rcs', '', 'sensor').effect.includes('do not infer'));

  // Turret bone node and modification tier are named with their purpose.
  assert.ok(q(zh, 'head', 'commonWeapons/Weapon[0]/turret', 'ground').zh.includes('骨骼'));
  assert.ok(q(zh, 'head', 'commonWeapons/Weapon[0]/turret', 'naval').zh.includes('骨骼'));
  assert.ok(q(zh, 'tier', 'modifications/laser_rangefinder', 'ground').zh.includes('层级'));
  assert.ok(q(en, 'tier', 'modifications/laser_rangefinder', 'ground').zh.includes('tier'));

  // Naval max speed is an AI/simplified cap, not the ship's real top speed.
  assert.ok(q(zh, 'maxFwdSpeed', '', 'naval').effect.includes('ShipPhys'));
  assert.ok(q(en, 'maxFwdSpeed', '', 'naval').effect.includes('ShipPhys'));

  // Infantry weights and the bullet-mass claim.
  assert.ok(q(zh, 'item__weight', '', 'infantry_weapon').zh.includes('物品重量'));
  assert.ok(q(en, 'item__weight', '', 'infantry_weapon').zh.includes('Item weight'));
  const mass = q(zh, 'mass', '', 'infantry_weapon');
  assert.ok(!mass.effect.includes('直接决定') && !mass.effect.includes('同时提高穿深与后坐'), 'mass claim must stay cautious: ' + mass.effect);
  assert.ok(q(en, 'mass', '', 'infantry_weapon').effect.includes('verify in game'));

  // Cockpit gauge suffix: narrow whitelist on aircraft/helicopter cockpit/devices only.
  const rpm1 = q(zh, 'rpm1_hour', 'cockpit/devices', 'aircraft');
  assert.ok(rpm1.zh.includes('转速仪表') && rpm1.zh.includes('第 1 指针') && rpm1.zh.includes('hour'), 'rpm1_hour label: ' + rpm1.zh);
  assert.ok(rpm1.effect.includes('不能据此断言单位换算'), 'rpm1_hour must not convert hour: ' + rpm1.effect);
  const alt1 = q(zh, 'altitude1_10k', 'cockpit/devices', 'helicopter');
  assert.ok(alt1.zh.includes('高度仪表') && alt1.zh.includes('10k'), 'altitude1_10k label: ' + alt1.zh);
  assert.ok(q(zh, 'head_temperature1', 'cockpit/devices', 'helicopter').zh.includes('气缸头温度表量程 1'), 'exact head_temperature1 must win');
  const groundRpm = q(zh, 'rpm1_hour', 'cockpit/devices', 'ground');
  assert.ok(!groundRpm.zh.includes('指针'), 'ground rpm1_hour must not normalise: ' + groundRpm.zh);
  const wrongPath = q(zh, 'rpm1_hour', 'cockpit', 'aircraft');
  assert.ok(!wrongPath.zh.includes('指针'), 'non-devices path must not normalise: ' + wrongPath.zh);
  assert.ok(q(en, 'rpm1_hour', 'cockpit/devices', 'aircraft').zh.includes('gauge (pointer 1'), 'EN instrument label missing');
  for (const n of ['rpm1_hour','rpm2_hour','rpm3_hour','rpm11_hour','rpm12_hour','rpm13_hour','rpm21_hour']) {
    const d = q(en, n, 'cockpit/devices', 'aircraft');
    assert.ok(!/\d+(?:st|nd|rd|th)\b/.test(d.zh) && d.zh.includes('pointer '), 'EN instrument ordinal must be absent for ' + n + ': ' + d.zh);
    assert.ok(!/\d+(?:st|nd|rd|th)\b/.test(d.effect), 'EN instrument effect ordinal must be absent: ' + d.effect);
  }
  assert.ok(q(zh, 'beamShape', 'cockpit/multifunctionDisplays/display[0]/page[0]', 'aircraft').zh.includes('MFD 波束形状'));
  assert.ok(q(zh, 'format', 'cockpit/digitalDevices/FUEL', 'helicopter').zh.includes('printf'));
  assert.ok(q(zh, 'value', 'cockpit/digitalDevices/FUEL', 'helicopter').zh.includes('数据源键'));
  assert.ok(q(zh, 'netRowCnt', 'cockpit/multifunctionDisplays/display[0]/page[0]', 'aircraft').zh.includes('网格行数'));
  assert.ok(q(zh, 'targetColor', 'cockpit/multifunctionDisplays/display[0]/page[0]', 'aircraft').zh.includes('目标符号颜色'));

  // Cross-domain / suffix negative regressions.
  const navalMass = q(zh, 'massRange', 'targetPriority', 'naval');
  assert.ok(!navalMass.zh.includes('(t)') && !navalMass.effect.includes('吨位(t)'), 'naval massRange must not reuse ground tonne: ' + navalMass.zh);
  const heliAz = q(zh, 'azimuth', '', 'helicopter');
  assert.ok(heliAz.zh.includes('RWR'), 'helicopter azimuth must use RWR wording: ' + heliAz.zh);
  const head1 = q(zh, 'head_temperature1', 'cockpit/devices', 'helicopter');
  assert.ok(head1.zh.includes('气缸头') && !head1.zh.includes('头部'), 'head_temperature1 must be cylinder-head: ' + head1.zh);
  const chute = q(zh, 'chuteFlapVarName', 'parachutes', 'aircraft');
  assert.ok(chute.zh.includes('减速伞') && !/^襟翼/.test(chute.zh), 'chuteFlapVarName must be parachute: ' + chute.zh);
  const splash = q(zh, 'waterSplashFx', 'Effects', 'naval');
  assert.ok(splash.zh.includes('水花') && !/^冷却水/.test(splash.zh), 'waterSplashFx must be splash: ' + splash.zh);
  const skinParam = q(zh, 'param', 'user_skin/set_tex[0]', 'naval');
  assert.ok(skinParam.zh.includes('换装纹理参数名'), 'set_tex param must resolve outside infantry: ' + skinParam.zh);

  // leanDegrees is a real angle: passed to human_phys_calcGunTm as a rotation.
  const lean = q(zh, 'leanDegrees', '', 'infantry_unit');
  assert.ok(lean.zh.includes('°') && lean.effect.includes('human_fpv_cam_lookat'), 'leanDegrees wording: ' + lean.zh + ' / ' + lean.effect);

  // `item__id:i` is an instance id in both languages, not a generic enum value.
  assert.ok(q(zh, 'value', 'm1a1_thompson/item__id:i', 'infantry_weapon').zh.includes('物品实例编号'));
  assert.ok(q(en, 'value', 'm1a1_thompson/item__id:i', 'infantry_weapon').zh.includes('Item instance id'));

  // Display formatting: the stock line rounds float32 noise, and the tooltip counts 32 files.
  assert.ok(appJs.includes('Math.round(v * 1e6) / 1e6'), 'formatBlkVal must round reals');
  assert.ok(html.includes('等 32 个全局文件'), 'global page tooltip must match GLOBAL_BLK_CATALOG');
});
check('Structural family regressions: WEP semantics, taper direction, gear-sink suffixes, resource-suffix negatives', () => {
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const build = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + '\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const zh = build('zh');
  const en = build('en');
  const q = (env, name, pathStr, domain, type, value) => env.describeParam(Object.assign({ name, pathStr, type: type || 'real' }, value !== undefined ? { value } : {}), domain);

  // WEP = war emergency power (a power setting), not weapon. Data context: engine05_*_WEP
  // engine templates, FuelConsumptionOnWEP, wepOverspeed, maxSpeedWep/minClimbTimeWep curves.
  const wepZ = q(zh, 'arcadeLimitWepMultiplier', '', 'aircraft');
  assert.ok(wepZ.zh.includes('WEP') && wepZ.effect.includes('战争应急功率') && !wepZ.zh.includes('武器'), 'WEP zh: ' + wepZ.zh + ' / ' + wepZ.effect);
  const wepE = q(en, 'arcadeLimitWepMultiplier', '', 'aircraft');
  assert.ok(wepE.zh.includes('WEP') && wepE.effect.includes('emergency power') && !wepE.zh.includes('weapon'), 'WEP en: ' + wepE.zh + ' / ' + wepE.effect);

  // Taper: no fabricated root/tip direction (aviation also uses tip/root; the value 4.2
  // alone does not settle it). Whole-aircraft WingTaperRatio (family passport) and the
  // per-surface TaperRatio (stock dictionary) must both leave the direction unconfirmed.
  const wtr = q(zh, 'WingTaperRatio', '', 'aircraft');
  assert.ok(wtr.effect.includes('待确认') && !wtr.effect.includes('翼根弦长与翼尖弦长之比'), 'WingTaperRatio aircraft must not assert direction: ' + wtr.effect);
  const wtrH = q(zh, 'WingTaperRatio', '', 'helicopter');
  assert.ok(wtrH.effect.includes('待确认') && !wtrH.effect.includes('翼根与翼尖弦长比例'), 'WingTaperRatio helicopter must not assert direction: ' + wtrH.effect);
  const tr = q(zh, 'TaperRatio', 'Aerodynamics/WingPlane', 'aircraft');
  assert.ok(tr.effect.includes('待确认') && !tr.effect.includes('翼根弦长与翼尖弦长之比'), 'TaperRatio must not assert direction: ' + tr.effect);
  const wtrE = q(en, 'WingTaperRatio', '', 'aircraft');
  assert.ok(wtrE.effect.includes('unconfirmed'), 'WingTaperRatio en must stay unconfirmed: ' + wtrE.effect);

  // gearSinkRange suffixes are distinct fields: C (前/尾) and LR (主) carry the stock
  // dictionary text with unit (m); 2C is absent from the dictionary and falls to the
  // family rule, whose unit stays unconfirmed.
  const gC = q(zh, 'gearSinkRangeC', '', 'aircraft');
  const gLR = q(zh, 'gearSinkRangeLR', '', 'aircraft');
  const g2C = q(zh, 'gearSinkRange2C', '', 'aircraft');
  assert.ok(gC.zh.includes('前/尾') && gLR.zh.includes('主起落架') && g2C.zh.includes('2C'), 'gear-sink C/LR/2C must differ: ' + gC.zh + ' / ' + gLR.zh + ' / ' + g2C.zh);
  assert.ok(g2C.effect.includes('单位待确认'), 'gearSinkRange2C unit must stay unconfirmed: ' + g2C.effect);

  // Resource-suffix rule: only string-typed Blk/File resource words get the generic
  // resource text; "profile" ends in -file but is not a resource word, so it must not.
  const pos = q(zh, 'damagePartsToWeaponsMapBlk', '', 'aircraft', 'string', 'gamedata/dm/x.blk');
  assert.ok(pos.zh.includes('关联资源'), 'resource word must match the rule: ' + pos.zh);
  const prof = q(zh, 'profile', '', 'aircraft', 'string', 'some/profile');
  assert.ok(!prof.zh.includes('关联资源'), 'profile must not match the resource rule: ' + prof.zh);
});
check('Weapon EN module: dictionary EN labels resolve, engine-value entries stay unconfirmed, ZH/EN parity', () => {
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const envEn = new Function(i18nJs + '\nlet lang = "en";\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParamEn, DOMAIN_PARAM_META_EN };')();
  const envZh = new Function(i18nJs + '\nlet lang = "zh";\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  // EN dictionary resolves real labels (not the generic tail or the family fallback).
  const cEn = envEn.describeParamEn({ name: 'caliber', pathStr: '', type: 'real' }, 'weapon');
  assert.ok(cEn.zh === 'Calibre (m)' && cEn.effect.includes('0.125'), 'weapon EN caliber: ' + cEn.zh);
  const sfEn = envEn.describeParamEn({ name: 'gun__shotFreq', pathStr: '', type: 'real' }, 'weapon');
  assert.ok(sfEn.zh.includes('Rate of fire') && sfEn.zh.includes('rounds/s'), 'weapon EN shotFreq: ' + sfEn.zh);
  // Engine-value entries are NOT upgraded to exact by an EN copy.
  const napEn = envEn.describeParamEn({ name: 'nearArmorPower', pathStr: '', type: 'real' }, 'weapon');
  assert.ok(/engine value|unconfirmed/i.test(napEn.effect), 'weapon EN nearArmorPower must stay unconfirmed: ' + napEn.effect);
  const nhEn = envEn.describeParamEn({ name: 'nearHitpower', pathStr: '', type: 'real' }, 'weapon');
  assert.ok(/engine value|unconfirmed/i.test(nhEn.effect), 'weapon EN nearHitpower family must stay unconfirmed: ' + nhEn.effect);
  // ZH side unchanged.
  const cZh = envZh.describeParam({ name: 'caliber', pathStr: '', type: 'real' }, 'weapon');
  assert.ok(cZh.zh.includes('口径') && cZh.zh.includes('(m)'), 'weapon ZH caliber: ' + cZh.zh);
  // EN dictionary wired into DOMAIN_PARAM_META_EN.weapon.
  assert.ok(envEn.DOMAIN_PARAM_META_EN.weapon && envEn.DOMAIN_PARAM_META_EN.weapon.caliber, 'weapon EN dictionary not wired');
});
check('wpcost proven consumers: five fields carry their real units and uses', () => {
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const build = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const zh = build('zh');
  const en = build('en');
  const q = (env, name) => env.describeParam({ name, pathStr: '', type: 'real' }, 'wpcost');
  const wd = q(zh, 'weaponDamage');
  assert.ok(wd.zh.includes('伤害点数') && wd.effect.includes('不是现实伤害倍率'), 'weaponDamage wording: ' + wd.zh + ' / ' + wd.effect);
  assert.ok(wd.effect.includes('econweaponutils'), 'weaponDamage must cite the consumer: ' + wd.effect);
  assert.ok(q(en, 'weaponDamage').zh.includes('damage points'));
  assert.ok(q(zh, 'mass_per_sec').zh.includes('kg/s') && q(en, 'mass_per_sec').zh.includes('kg/s'));
  assert.ok(q(zh, 'totalBombRocketMass').zh.includes('kg') && q(en, 'totalBombRocketMass').zh.includes('kg'));
  assert.ok(q(zh, 'totalGuidedBombMass').zh.includes('kg') && q(en, 'totalGuidedBombMass').zh.includes('kg'));
  assert.ok(q(zh, 'atgmMaxDistance').zh.includes('m') && q(en, 'atgmMaxDistance').zh.includes('m'));
  assert.ok(q(zh, 'atgmMaxDistance').effect.includes('ranks_common_shared'), 'atgmMaxDistance must cite the consumer');
});

check('Editable enums are parameter denominators, not data identifiers', () => {
  const enums = ['subclass', 'modClass', 'unitClass', 'unitMoveType', 'spawnType', 'atgmVisibilityType', 'aamGuidanceType', 'guidedBombVisibilityType', 'visibilityType'];
  for (const name of enums) {
    assert.ok(covMod.ENUM_PARAM_NAMES.has(name.toLowerCase()), name + ' missing from ENUM_PARAM_NAMES');
    assert.equal(covMod.isDataParam({ name, pathStr: '', type: 'string' }), false, name + ' must stay in the parameter denominator');
  }
  assert.equal(covMod.isDataParam({ name: 'ecsTemplate', pathStr: '', type: 'string' }), true, 'resource id must stay data');
  assert.equal(covMod.isDataParam({ name: 'image', pathStr: '', type: 'string' }), true, 'resource path must stay data');
});
check('Infantry weapon domain: own meanings for shared names, path-labelled slots, and ZH/EN key parity', () => {
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const build = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const zh = build('zh');
  const en = build('en');

  // Same field name, different domain: the infantry wording must not be the vehicle one.
  const sharedNames = [
    ['gun__recoilAmount', '弧度'],
    ['gun__recoilControlMult', '残留'],
    ['gun__reloadTime', '弹匣'],
    ['gun__adsSpeedMult', '开镜'],
    ['gun__sightsDistance', '照门'],
  ];
  for (const [name, needle] of sharedNames) {
    const infantry = zh.describeParam({ name, pathStr: '', type: 'real' }, 'infantry_weapon');
    const vehicle = zh.describeParam({ name, pathStr: 'gamedata/weapons/groundmodels_weapons/120mm_tkg_user_cannon.blk', type: 'real' }, 'weapon');
    assert.ok((infantry.zh + infantry.effect).includes(needle), name + ' infantry wording must mention ' + needle + ': ' + infantry.zh + ' / ' + infantry.effect);
    assert.notEqual(infantry.effect, vehicle.effect, name + ' must not reuse the vehicle weapon wording');
  }

  // A bullet name is the round inside the magazine, not a vehicle shell.
  const bulletSpeed = zh.describeParam({ name: 'speed', pathStr: '', type: 'real' }, 'infantry_weapon');
  assert.ok(bulletSpeed.zh.includes('初速'), 'infantry speed label unexpected: ' + bulletSpeed.zh);
  assert.ok(bulletSpeed.effect.includes('m/s'), 'infantry speed must state the unit: ' + bulletSpeed.effect);
  const shellSpeed = zh.describeParam({ name: 'speed', pathStr: 'bullet', type: 'real' }, 'weapon');
  assert.notEqual(bulletSpeed.effect, shellSpeed.effect, 'infantry bullet speed must differ from the weapon domain');

  // Keyed object blocks are labelled by path: the key is an attachment id, not a field name.
  const slot = zh.describeParam({ name: 'scope_acog_ta31', pathStr: 'pkp_pecheneg/gun_mods__slots:object/scope:object', type: 'string' }, 'infantry_weapon');
  assert.ok(slot.zh.includes('改装挂件') && slot.zh.includes('scope_acog_ta31'), 'attachment slot label unexpected: ' + slot.zh);
  assert.ok(slot.effect.includes('scope'), 'attachment slot effect must name its slot: ' + slot.effect);
  const worn = zh.describeParam({ name: 'helmet_digi', pathStr: 'us_m16_ar_unit/human_equipment__wearTemplates:object', type: 'string' }, 'infantry_weapon');
  assert.ok(worn.zh.includes('装备穿戴槽'), 'wear slot label unexpected: ' + worn.zh);

  // Every ZH key has an EN counterpart, and EN never leaks CJK.
  const zhKeys = Object.keys(i18nMod.DOMAIN_PARAM_META.infantry_weapon).sort();
  const enKeys = Object.keys(i18nMod.INFANTRY_WEAPON_EN_META).sort();
  assert.deepEqual(enKeys, zhKeys, 'every infantry weapon key needs an EN label and effect');
  for (const key of zhKeys) {
    const meta = i18nMod.INFANTRY_WEAPON_EN_META[key];
    assert.ok(meta.label && meta.effect, key + ' has an empty EN entry');
    assert.equal(/[\u4e00-\u9fff]/.test(meta.label + ' ' + meta.effect), false, key + ' EN entry leaked CJK');
  }
  for (const name of ['gun__shotFreq', 'gun__recoilControlMult', 'speed', 'HitPower500m']) {
    const d = en.describeParam({ name, pathStr: '', type: 'real' }, 'infantry_weapon');
    assert.equal(/[\u4e00-\u9fff]/.test(d.zh + d.effect), false, 'EN describeParam leaked CJK for ' + name);
  }
  const enRecoil = en.describeParam({ name: 'gun__recoilControlMult', pathStr: '', type: 'real' }, 'infantry_weapon');
  assert.ok(enRecoil.effect.includes('aim offset'), 'EN infantry recoil wording unexpected: ' + enRecoil.effect);

  // Section chips: the new domain ships its own grouping instead of borrowing another domain's.
  const sections = i18nMod.DOMAIN_SECTION_RULES.infantry_weapon;
  assert.ok(Array.isArray(sections) && sections.length >= 8, 'infantry_weapon needs its own section rules');
  assert.ok(sections.some((s) => s.id === 'iw_recoil') && sections.some((s) => s.id === 'iw_reload'), 'recoil and reload sections missing');
});

check('Quick Tuning edge cases: mobility clamp, naval array triggers, waterCard null stock, AESA radar period, negG guard', () => {
  const harness = new Function(`
    let lang = 'zh';
    let selectedId = 'test_veh';
    let activeTab = 'tuning';
    let currentDetail = { id: 'test_veh', availableAcesBlks: [] };
    const draftAcesByFile = new Map();
    const draftWpcostRaw = new Map();
    const TRIGGER_ZH = { gunner0: '主炮', gunner1: '副炮' };
    const esc = (s) => String(s ?? '');
    const paramKey = (ps, n) => (ps || '') + '::' + n;
    const valuesEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const getOrCreateAcesFileMap = (bp) => {
      const k = bp.toLowerCase();
      if (!draftAcesByFile.has(k)) draftAcesByFile.set(k, new Map());
      return draftAcesByFile.get(k);
    };
    const apiGet = async () => ({ ok: false });
    ${tuningJs}
    return {
      makeTuneCtx, mobilityCard, ammoCards, waterCard, airEnvelopeCard, radarCards,
      radarBlkCache, draftAcesByFile, getOrCreateAcesFileMap,
      setDetail: (d) => { currentDetail = d; },
    };
  `)();

  // 1. mobilityCard clamps huge target speed so mainGearRatio never rounds to 0
  const mobFile = {
    blkPath: 'gamedata/units/tankmodels/test_tank.blk',
    params: [
      { pathStr: 'VehiclePhys/mechanics/gearRatios', name: 'ratio', type: 'real', repeated: true, value: [-5, 0, 10, 2] },
      { pathStr: 'VehiclePhys/mechanics', name: 'driveGearRadius', type: 'real', value: 0.35 },
      { pathStr: 'VehiclePhys/mechanics', name: 'mainGearRatio', type: 'real', value: 2.0 },
      { pathStr: 'VehiclePhys/engine', name: 'maxRPM', type: 'real', value: 2500 },
      { pathStr: 'VehiclePhys/engine', name: 'horsePowers', type: 'real', value: 1000 },
    ],
  };
  const mobCard = harness.mobilityCard(harness.makeTuneCtx(mobFile));
  assert.ok(mobCard);
  const mobRes = mobCard.compute({ target: '9999999', method: 'main', rpm: '2500', hp: '1000' });
  const mainCh = mobRes.changes.find((c) => c.name === 'mainGearRatio');
  assert.ok(mainCh && mainCh.value >= 0.001, `mainGearRatio underflowed: ${mainCh?.value}`);

  // 2. Naval ammoCards links identical turret stowages AND handles repeated weaponTrigger arrays
  const shipFile = {
    blkPath: 'gamedata/units/ships/test_ship.blk',
    params: [
      { pathStr: 'ShipPhys/engines', name: 'maxSpeed', type: 'real', value: 15 },
      { pathStr: 'commonWeapons/Weapon[0]', name: 'trigger', type: 'string', value: 'gunner0' },
      { pathStr: 'commonWeapons/Weapon[0]', name: 'blk', type: 'string', value: 'gamedata/weapons/navalmodels_weapons/460mm.blk' },
      { pathStr: 'commonWeapons/Weapon[0]', name: 'bullets', type: 'int', value: 300 },
      { pathStr: 'commonWeapons/Weapon[1]', name: 'trigger', type: 'string', value: 'gunner1' },
      { pathStr: 'commonWeapons/Weapon[1]', name: 'blk', type: 'string', value: 'gamedata/weapons/navalmodels_weapons/460mm.blk' },
      { pathStr: 'commonWeapons/Weapon[1]', name: 'bullets', type: 'int', value: 300 },
      { pathStr: 'commonWeapons/Weapon[2]', name: 'trigger', type: 'string', value: 'gunner4' },
      { pathStr: 'commonWeapons/Weapon[2]', name: 'blk', type: 'string', value: 'gamedata/weapons/navalmodels_weapons/127mm.blk' },
      { pathStr: 'commonWeapons/Weapon[2]', name: 'bullets', type: 'int', value: 200 },
      { pathStr: 'commonWeapons/Weapon[3]', name: 'trigger', type: 'string', value: 'gunner6' },
      { pathStr: 'commonWeapons/Weapon[3]', name: 'blk', type: 'string', value: 'gamedata/weapons/navalmodels_weapons/127mm.blk' },
      { pathStr: 'commonWeapons/Weapon[3]', name: 'bullets', type: 'int', value: 200 },
      { pathStr: 'ammoStowages/ammo1', name: 'weaponTrigger', type: 'string', value: 'gunner0' },
      { pathStr: 'ammoStowages/ammo1/shells/ammo_turret_01_dm', name: 'count', type: 'int', value: 300 },
      { pathStr: 'ammoStowages/ammo2', name: 'weaponTrigger', type: 'string', value: 'gunner1' },
      { pathStr: 'ammoStowages/ammo2/shells/ammo_turret_02_dm', name: 'count', type: 'int', value: 300 },
      { pathStr: 'ammoStowages/ammo6', name: 'weaponTrigger', type: 'string', repeated: true, value: ['gunner4', 'gunner6'] },
      { pathStr: 'ammoStowages/ammo6/shells/ammo_body_06_dm', name: 'count', type: 'int', value: 400 },
    ],
  };
  const shipAmmoCards = harness.ammoCards(harness.makeTuneCtx(shipFile), new Map(), null);
  assert.equal(shipAmmoCards.length, 2, 'Expected 2 linked naval ammo cards (460mm x2 + 127mm x2)');
  const res460 = shipAmmoCards[0].compute({ cap0: '600', sync: true });
  const bulletTargets = res460.changes.filter((c) => c.name === 'bullets').map((c) => c.pathStr).sort();
  assert.deepEqual(bulletTargets, ['commonWeapons/Weapon[0]', 'commonWeapons/Weapon[1]'], 'Linked naval turrets must both receive synced bullets');
  assert.ok(shipAmmoCards[1].title.includes('127mm'), `Repeated weaponTrigger array failed to resolve gun title: ${shipAmmoCards[1].title}`);

  // 3. waterCard does not crash when intake override exists without stock intake
  const boatFile = {
    blkPath: 'gamedata/units/tankmodels/test_amphib.blk',
    params: [{ pathStr: 'VehiclePhys/floats/waterJet', name: 'thrust', type: 'real', value: 10000 }],
  };
  harness.getOrCreateAcesFileMap(boatFile.blkPath).set('VehiclePhys/floats/waterJet::intake', {
    path: ['VehiclePhys', 'floats', 'waterJet'], name: 'intake', type: 'point3', value: [-2, -0.5, 0],
  });
  const wCard = harness.waterCard(harness.makeTuneCtx(boatFile), { defaultHullWaterCoeff: 1 });
  assert.ok(wCard && wCard.fields.some((f) => f.key === 'jetY'));

  // 4. airEnvelopeCard refuses negG = 0 (never writes 0 N wing rip!)
  const fmFile = {
    blkPath: 'gamedata/flightmodels/fm/test_jet.blk',
    params: [
      { pathStr: 'Mass', name: 'EmptyMass', type: 'real', value: 10000 },
      { pathStr: 'Aerodynamics/WingPlane/Strength', name: 'CritOverload', type: 'point2', value: [-400000, 1200000] },
    ],
  };
  const envCard = harness.airEnvelopeCard(harness.makeTuneCtx(fmFile));
  const envZero = envCard.compute({ posG: '12.2', negG: '0' });
  const critCh = envZero.changes.find((c) => c.name === 'CritOverload');
  assert.equal(critCh.value[0], -400000, 'negG=0 must NOT zero out negative CritOverload');

  // 5. radarCards preserves AESA sub-50ms period (0.0416s at 2x speed -> 0.0208s, not clamped up to 0.05s)
  const aesaPath = 'gamedata/sensors/test_aesa.blk';
  harness.setDetail({ id: 'test_aesa_jet', availableAcesBlks: [aesaPath] });
  harness.radarBlkCache.set(aesaPath, {
    ok: true,
    blkPath: aesaPath,
    params: [
      { pathStr: 'scanPatterns/fastTws', name: 'period', type: 'real', value: 0.0416 },
    ],
  });
  const rCards = harness.radarCards();
  assert.equal(rCards.length, 1);
  const rRes = rCards[0].compute({ rdBlk: aesaPath, scanSpdMul: '2' });
  const pCh = rRes.changes.find((c) => c.name === 'period');
  assert.equal(pCh.value, 0.0208, `AESA period should be 0.0208, got ${pCh.value}`);
});


// 2d. Per-unit infantry weapon isolation (no real packs needed: the whole chain is stubbed)
check('Infantry per-unit gun isolation generates private gun/unit templates, keeps AI on stock, and cleans up', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-infgun-'));
  try {
    const modDir = path.join(tmpRoot, 'mod');
    fs.mkdirSync(path.join(modDir, 'client/packs'), { recursive: true });

    const block = (name, params = [], blocks = []) => ({ name, params: params.map(([n, v]) => ({ name: n, value: v })), blocks });
    const str = (value) => ({ type: 'string', value });
    const real = (value) => ({ type: 'real', value });
    const UNIT_BLK = 'gamedata/units/humans/us_m16a4_standard.blk';
    const GUN = 'm16a4_gun';
    // Stock names its weapon templates `<base>_gun`, and the client info card reads `<base>`.
    const GUN_BASE = 'm16a4';
    const UNIT_TPL = 'us_m16a4_standard_unit';
    const BULLET = 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk';

    const stockTrees = new Map([
      [UNIT_BLK, block('', [['ecsTemplate', str('squad_spawner+' + UNIT_TPL)], ['subclass', str('human')]])],
      [BULLET, block('', [['speed', real(975)]], [block('damage', [], [block('kinetic', [['demarrePenetrationK', real(0.345)]])])])],
      // Stock shape: the base template holds the numbers and the `<gun>_gun` child inherits them.
      ['templates/inf/weapons.blk', block('', [], [
        block(GUN_BASE, [['gun__shotFreq', real(15.833)], ['item__weight', real(3.85)]]),
        block(GUN, [['_use', str(GUN_BASE)]]),
      ])],
      ['templates/inf/human_units.blk', block('', [], [block(UNIT_TPL, [['_use', str('base_equipped_soldier')]])])],
      // Every stock gun carries the engine-derived hangar / in-world item sibling. Like all 47 real
      // ones it reaches the gun through a shared base template and names it in item__weapTemplate.
      ['templates/inf/modern_items.blk', block('', [], [block(GUN + '_item', [
        ['_use', str('item_gun')], ['_use', str('m16a4')], ['item__weapTemplate', str(GUN)],
        ['collres__res', str('m16a4_collision')],
      ])])],
    ]);
    const inspector = {
      gameFolder: '/stub-game',
      isPackAvailable: () => true,
      // Only the three files the fixture declares exist, exactly like a real pack: a wrong candidate
      // path (e.g. units/tankmodels/<infantryId>.blk) must not silently resolve.
      hasAcesBlk: (p) => stockTrees.has(p),
      hasPackBlk: (pack, p) => stockTrees.has(p),
      hasWpcostBlock: () => true,
      hasUnittagsBlock: () => true,
      findVehicleAcesBlks: () => [UNIT_BLK],
      findWeaponBlkRefPaths: () => [],
      inspectWpcostVehicle: () => ({ ok: true, params: [] }),
      readStockPackBlkTree: (pack, p) => stockTrees.get(p) ?? undefined,
      readStockAcesBlkTree: (p) => stockTrees.get(p) ?? undefined,
      // Templates that exist in the stub pack: the stock unit template and the stock gun template.
      findTemplateFile: (name) => (name === UNIT_TPL ? 'templates/inf/human_units.blk'
        : name === GUN ? 'templates/inf/weapons.blk'
          : name === GUN_BASE ? 'templates/inf/weapons.blk'
          : name === GUN + '_item' ? 'templates/inf/modern_items.blk' : undefined),
      findTemplateBlock: (name) => (name === UNIT_TPL ? { file: 'templates/inf/human_units.blk', block: stockTrees.get('templates/inf/human_units.blk').blocks[0] }
        : name === GUN ? { file: 'templates/inf/weapons.blk', block: stockTrees.get('templates/inf/weapons.blk').blocks[0] }
          : name === GUN + '_item' ? { file: 'templates/inf/modern_items.blk', block: stockTrees.get('templates/inf/modern_items.blk').blocks[0] }
            : undefined),
      resolveInfantryWeapon: () => ({
        ok: true,
        unitBlkPath: UNIT_BLK,
        ecsTemplate: 'squad_spawner+' + UNIT_TPL,
        ecsTemplateCount: 2,
        unitTemplate: UNIT_TPL,
        unitTemplateFile: 'templates/inf/human_units.blk',
        weaponSlots: { primary: GUN, secondary: '', tertiary: '', melee: 'knife_weapon', grenade: 'grenade_thrower' },
        gunTemplate: GUN,
        gunTemplateFile: 'templates/inf/weapons.blk',
        gunBaseTemplate: GUN_BASE,
        shells: [BULLET],
        bulletBlk: BULLET,
        unresolvedTemplates: [],
      }),
    };

    const baseEntry = { wpcost: {}, wpcostRaw: [], aces: [] };
    const storeWithGun = {
      version: 1,
      activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: {
        us_m16a4_standard: {
          ...baseEntry,
          infantryGun: {
            unitTemplate: UNIT_TPL,
            gunTemplate: GUN,
            gunOps: [{ path: [], name: 'gun__shotFreq', type: 'real', value: 22.5 }],
            bulletBlk: BULLET,
            bulletOps: [{ path: [], name: 'speed', type: 'real', value: 1100 }],
          },
        },
      },
      globals: {},
      baselines: {},
    };
    const stats = indexMod.syncClientBlkPatches(modDir, storeWithGun, new Set(['us_m16a4_standard']), inspector);
    assert.equal(stats.infantryGuns, 1, 'one infantry unit must be isolated');
    const acesRoot = path.join(modDir, 'client', 'packs', 'aces.vromfs.bin');
    const weaponsPatch = JSON.parse(fs.readFileSync(path.join(acesRoot, 'templates/inf/weapons.blk.patch.jsonc'), 'utf8'));
    const unitTplPatch = JSON.parse(fs.readFileSync(path.join(acesRoot, 'templates/inf/human_units.blk.patch.jsonc'), 'utf8'));
    const unitBlkPatch = JSON.parse(fs.readFileSync(path.join(acesRoot, 'gamedata/units/humans/us_m16a4_standard.blk.patch.jsonc'), 'utf8'));

    const gunOp = weaponsPatch.ops.find((op) => op.op === 'addBlock' && op.name === 'm16a4__ve_us_m16a4_standard_gun');
    assert.ok(gunOp, 'the private gun template must be added');
    assert.equal(gunOp.path.length, 0, 'the private gun template must be a root block');
    assert.deepEqual(gunOp.block.params.map((p) => p.name), ['_use', 'gun__shotFreq', 'item__template'],
      'the private gun must inherit and override, then drop through its own item');
    assert.equal(gunOp.block.params[0].value.value, GUN, 'the private gun must _use the stock gun');
    assert.equal(gunOp.block.params[1].value.value, 22.5, 'the edited fire rate must be carried');

    // The client info card cuts `_gun` off the primary template name (scripts/airinfo.nut:192) and
    // reads every number from the cut name in the ECS template DB (globalscripts/templates.nut:7).
    // So the private gun must end with `_gun` and its cut name must be a generated template that
    // carries the same overrides; otherwise the card bails out at airinfo.nut:193 and shows nothing.
    assert.ok(gunOp.name.endsWith('_gun'), 'the private gun name must keep the stock _gun suffix');
    const infoCardBaseName = gunOp.name.slice(0, -'_gun'.length);
    const baseOp = weaponsPatch.ops.find((op) => op.op === 'addBlock' && op.name === infoCardBaseName);
    assert.ok(baseOp, 'the name the info card cuts down to must exist as a template: ' + infoCardBaseName);
    assert.equal(baseOp.block.params.find((p) => p.name === '_use').value.value, GUN_BASE,
      'the info-card template must inherit the stock base template, like sig_xm5_gun inherits sig_xm5');
    assert.equal(baseOp.block.params.find((p) => p.name === 'gun__shotFreq').value.value, 22.5,
      'the info-card template must carry the edited fire rate, or the card shows the stock number');

    // The engine appends `_item` to a weapon template name for the hangar / world item, so the
    // private gun needs that sibling or the hangar cannot create the display entity at all.
    const itemOp = weaponsPatch.ops.find((op) => op.op === 'addBlock' && op.name === 'm16a4__ve_us_m16a4_standard_gun_item');
    assert.ok(itemOp, 'the private gun must get its derived _item template');
    const itemParams = itemOp.block.params.map((p) => [p.name, p.value.value]);
    assert.deepEqual(itemParams.filter((p) => p[0] === '_use').map((p) => p[1]), ['item_gun', 'm16a4'],
      'the item must keep its stock _use chain (the display model lives in the base template)');
    assert.deepEqual(itemParams.find((p) => p[0] === 'collres__res'), ['collres__res', 'm16a4_collision'],
      'the stock collision resource must be carried over');
    assert.equal(itemParams.find((p) => p[0] === 'item__weapTemplate')[1], 'm16a4__ve_us_m16a4_standard_gun',
      'picking the item up must hand back the private gun');
    assert.equal(gunOp.block.params.find((p) => p.name === 'item__template').value.value, 'm16a4__ve_us_m16a4_standard_gun_item',
      'a dropped private gun must spawn the private item');
    const shellsBlock = (gunOp.block.blocks || []).find((b) => b.name === 'gun__shells:array');
    assert.ok(shellsBlock, 'the private gun must redirect gun__shells to the private bullet');
    assert.ok(shellsBlock.params[0].value.value.includes('/wto_private/us_m16a4_standard/'), 'shells must point at wto_private');
    // The card prints caliber / velocity / mass / energy from the shell path of the template it reads,
    // so the info-card template has to redirect too, or it would report the stock bullet.
    const baseShellsBlock = (baseOp.block.blocks || []).find((b) => b.name === 'gun__shells:array');
    assert.ok(baseShellsBlock, 'the info-card template must redirect gun__shells as well');
    assert.ok(baseShellsBlock.params[0].value.value.includes('/wto_private/us_m16a4_standard/'),
      'the info-card template must read the private bullet');

    const playerUnitOp = unitTplPatch.ops.find((op) => op.name === 'us_m16a4_standard_ve_unit');
    assert.ok(playerUnitOp, 'the private unit template must be added');
    const playerUnitParams = playerUnitOp.block.params.map((p) => [p.name, p.value.value]);
    assert.deepEqual(playerUnitParams.find((p) => p[0] === '_use'), ['_use', UNIT_TPL], 'the private unit must _use the stock unit template');
    assert.deepEqual(playerUnitParams.find((p) => p[0] === 'unit_crew__template'), ['unit_crew__template', 'us_m16a4_standard_ve_unit'], 'squad members must use the private template too');
    const slots = playerUnitOp.block.blocks[0];
    assert.equal(slots.name, 'human_weap__weapTemplates:object');
    const slotMap = Object.fromEntries(slots.params.map((p) => [p.name, p.value.value]));
    assert.equal(slotMap.primary, 'm16a4__ve_us_m16a4_standard_gun', 'primary slot must be the private gun');
    assert.equal(slotMap.melee, 'knife_weapon', 'other slots must be preserved');
    assert.equal(slotMap.grenade, 'grenade_thrower', 'other slots must be preserved');

    assert.ok(unitBlkPatch.ops.some((op) => op.name === 'ecsTemplate' && op.value.value === 'squad_spawner+us_m16a4_standard_ve_unit'), 'the unit BLK must point at the private unit template');

    const clonePath = path.join(acesRoot, 'gamedata/units/humans/us_m16a4_standard__wto_ai.blk');
    assert.ok(fs.existsSync(clonePath), 'the AI clone must be generated');
    const aiUnitOp = unitTplPatch.ops.find((op) => op.name === 'us_m16a4_standard__wto_ai_unit');
    assert.ok(aiUnitOp, 'the AI clone needs its own unit template');
    assert.equal(aiUnitOp.block.params.find((p) => p.name === '_use').value.value, UNIT_TPL, 'the AI template must inherit the stock unit template');
    assert.ok(fs.existsSync(path.join(acesRoot, 'gamedata/weapons/wto_private/us_m16a4_standard/human_weapons/bullets/5.56x45_m193_fmj.blk')), 'the private bullet clone must be written');

    // What the client info card will print, reproduced from the generated patch: it takes
    // `human_weap__weapTemplates.primary` (airinfo.nut:191), cuts `_gun` off it (airinfo.nut:192) and
    // reads every number from the cut template in the ECS template DB (templates.nut:7-18).
    const blockIndex = new Map();
    const asTree = (b) => ({
      name: b.name,
      params: (b.params || []).map((p) => ({ name: p.name, value: p.value })),
      blocks: (b.blocks || []).map(asTree),
    });
    for (const tree of stockTrees.values()) for (const b of tree.blocks) blockIndex.set(b.name, b);
    for (const op of weaponsPatch.ops) if (op.op === 'addBlock') blockIndex.set(op.name, asTree({ ...op.block, name: op.name }));
    const resolveTpl = (name, seen = new Set()) => {
      const b = blockIndex.get(name);
      if (!b || seen.has(name)) return null;
      seen.add(name);
      const params = new Map();
      const blocks = new Map();
      for (const p of b.params) {
        if (p.name !== '_use' || p.value.type !== 'string') continue;
        const parent = resolveTpl(String(p.value.value), seen);
        if (!parent) continue;
        for (const [k, v] of parent.params) params.set(k, v);
        for (const [k, v] of parent.blocks) blocks.set(k, v);
      }
      for (const p of b.params) if (p.name !== '_use') params.set(p.name, p.value.value);
      for (const child of b.blocks) blocks.set(String(child.name).split(':')[0], child);
      return { params, blocks };
    };
    const cardPrimary = slotMap.primary;
    const cardCut = cardPrimary.endsWith('_gun') ? cardPrimary.slice(0, -'_gun'.length) : '';
    assert.ok(cardCut !== '', 'the info card cuts _gun off the primary name; without it the card bails out');
    const cardTpl = resolveTpl(cardCut);
    assert.ok(cardTpl, 'the info card must find the template it cuts down to: ' + cardCut);
    assert.equal(cardTpl.params.get('gun__shotFreq'), 22.5, 'the info card must print the edited fire rate');
    const cardShells = cardTpl.blocks.get('gun__shells');
    assert.ok(cardShells && String(cardShells.params[0].value.value).includes('/wto_private/'),
      'the info card must print the private bullet');
    assert.equal(resolveTpl(GUN_BASE).params.get('gun__shotFreq'), 15.833, 'the stock base template must stay stock');
    // The AI clone keeps the stock primary, so its card keeps reading the stock chain untouched.
    assert.equal((aiUnitOp.block.blocks || []).length, 0, 'the AI clone must not swap the gun');

    // Same data with the switch off: no per-unit bullet clone, but the gun template still isolates.
    const noPrivate = { ...inspector };
    const statsNoPrivate = indexMod.syncClientBlkPatches(modDir, { ...storeWithGun, settings: { privateWeapons: false, excludeModifiedFromAi: true } }, new Set(['us_m16a4_standard']), noPrivate);
    assert.equal(statsNoPrivate.infantryGuns, 1);
    assert.equal(statsNoPrivate.privateWeapons, 0, 'private weapon cloning is off, so no bullet clone may be written');
    assert.ok((statsNoPrivate.warnings || []).join(' ').includes('PRIVATE_WEAPONS_OFF'), 'the panel must be told that the damage edit cannot be isolated');

    // A gun the stock pack gives no `_item` sibling (e.g. lewis_lmg_gun) must not get an invented
    // one: without its `collres__res` the world item would spawn with no collision, so warn instead.
    const noItemInspector = { ...inspector, findTemplateBlock: (name) => (name === GUN + '_item' ? undefined : inspector.findTemplateBlock(name)) };
    const noItemDir = path.join(tmpRoot, 'mod-noitem');
    fs.mkdirSync(path.join(noItemDir, 'client/packs'), { recursive: true });
    const statsNoItem = indexMod.syncClientBlkPatches(noItemDir, storeWithGun, new Set(['us_m16a4_standard']), noItemInspector);
    const noItemPatch = JSON.parse(fs.readFileSync(path.join(noItemDir, 'client/packs/aces.vromfs.bin/templates/inf/weapons.blk.patch.jsonc'), 'utf8'));
    assert.equal(noItemPatch.ops.some((op) => op.name === 'm16a4__ve_us_m16a4_standard_gun_item'), false, 'no item may be invented without a stock one');
    assert.equal(noItemPatch.ops.some((op) => op.name === 'm16a4__ve_us_m16a4_standard_gun'), true, 'the private gun itself must still be written');
    assert.equal(noItemPatch.ops.some((op) => op.name === 'm16a4__ve_us_m16a4_standard'), true, 'the info-card template is independent of the item variant');
    assert.ok((statsNoItem.warnings || []).join(' ').includes('no stock'), 'the panel must be told the item variant is missing');

    // Clearing the edit must remove every generated artifact again, item variant included.
    const clearedStore = { ...storeWithGun, vehicles: { us_m16a4_standard: { ...baseEntry } } };
    const stats2 = indexMod.syncClientBlkPatches(modDir, clearedStore, new Set(['us_m16a4_standard']), inspector);
    assert.equal(stats2.infantryGuns, 0);
    assert.equal(fs.existsSync(path.join(acesRoot, 'templates/inf/human_units.blk.patch.jsonc')), false, 'the unit template patch must be deleted');
    assert.equal(fs.existsSync(path.join(acesRoot, 'templates/inf/weapons.blk.patch.jsonc')), false, 'the gun template patch must be deleted');
    assert.equal(fs.existsSync(path.join(acesRoot, 'gamedata/weapons/wto_private')), false, 'the private bullet must be deleted');
    assert.equal(fs.existsSync(clonePath), false, 'the AI clone must be dropped with the last edit');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

check('Infantry gun edit validation refuses nested gun ops, unknown templates and stale chains', () => {
  const ok = indexMod.sanitizeInfantryGunEdit({
    unitTemplate: 'us_m16a4_standard_unit',
    gunTemplate: 'm16a4_gun',
    gunOps: [
      { path: [], name: 'gun__shotFreq', type: 'real', value: 20 },
      { path: ['gun_mods__slots:object'], name: 'scope', type: 'string', value: 'x' },
    ],
    bulletBlk: 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk',
    bulletOps: [{ path: [], name: 'speed', type: 'real', value: 1000 }],
  });
  assert.ok(ok, 'a valid edit must survive sanitization');
  assert.equal(ok.gunOps.length, 1, 'nested gun-template ops must be dropped: a _use child would replace the whole block');
  assert.equal(indexMod.sanitizeInfantryGunEdit({
    unitTemplate: '../evil', gunTemplate: 'm16a4_gun', gunOps: [{ path: [], name: 'gun__shotFreq', type: 'real', value: 20 }],
  }), undefined, 'unsafe template names must be refused');
  assert.equal(indexMod.sanitizeInfantryGunEdit({ unitTemplate: 'a_unit', gunTemplate: 'g', gunOps: [] }), undefined, 'an empty edit stores nothing');
  assert.equal(indexMod.sanitizeInfantryGunEdit({
    unitTemplate: 'a_unit', gunTemplate: 'g', gunOps: [], bulletOps: [{ path: [], name: 'speed', type: 'real', value: 1 }],
  }), undefined, 'bullet ops without a bullet BLK are refused');
});

// 2e. AI clone display names: copy the row of the stock table that actually holds the original's name
check('AI clone names come from the stock table that holds them (units.csv or inf.csv), all languages copied', () => {
  const header = '"<ID|readonly|noverify>";"<English>";"<French>";"<Chinese>";"<TChinese>";"<Comments>";"<max_chars>"';
  const unitsCsv = [
    header,
    '"test_tank_shop";"Test Tank";"Char test";"测试坦克";"測試坦克";;',
    '"test_tank_0";"Test Tank M1";"Char test M1";"测试坦克 M1";"測試坦克 M1";;',
    '"test_tank_1";"Test Tank";"Char test";"测试坦克";"測試坦克";;',
    '"test_tank_2";"TT";"CT";"坦克";"坦克";;',
    '"tracked_vehicles/test_other_shop";"Other";"Autre";"其他";"其他";;',
  ].join('\n');
  // The infantry row lives only here: nothing of it exists in units.csv (that was the bug).
  const infCsv = [
    header,
    '"test_grunt_shop";"Grunt";"Piou";"步兵甲";"步兵甲";;',
    '"test_grunt_0";"Grunt (M4)";"Piou (M4)";"步兵甲（M4）";"步兵甲（M4）";;',
  ].join('\n');
  const parseCells = (line) => {
    const out = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i += 1; } else quoted = false;
        } else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ';') { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out;
  };

  // The read order follows where stock unit names really live, not the order the tables are listed in.
  const names = indexMod.indexUnitNames([
    { table: 'lang/inf.csv', text: infCsv },
    { table: 'lang/units.csv', text: unitsCsv },
  ]);
  assert.equal(names.unitsHeader.length, 7, 'units.csv must supply the patch column layout');
  assert.equal(names.units.get('test_tank').shopEn, 'Test Tank', 'vehicle names come from units.csv');
  assert.equal(names.units.get('test_grunt').shopEn, 'Grunt', 'infantry names come from inf.csv');
  assert.equal(names.units.get('test_grunt').shopZh, '步兵甲');

  const csv = indexMod.buildAiCloneLangCsv([
    { unitId: 'test_tank', cloneId: 'test_tank__wto_ai' },
    { unitId: 'test_grunt', cloneId: 'test_grunt__wto_ai' },
    { unitId: 'test_ghost', cloneId: 'test_ghost__wto_ai' },
  ], names);
  assert.equal(typeof csv, 'string', 'clones with names must produce a csv patch');
  const lines = csv.trimEnd().split('\n');
  assert.equal(lines[0], header, 'the patch restates units.csv own header so the merger maps every column');
  const rows = new Map(lines.slice(1).map((line) => { const cells = parseCells(line); return [cells[0], cells]; }));
  const cellText = (key, from, to) => {
    const row = rows.get(key);
    assert.ok(row, 'missing clone name row ' + key);
    return row.slice(from, to);
  };

  // Vehicle clone: all four keys, every language column copied verbatim from units.csv.
  assert.deepEqual(cellText('test_tank__wto_ai_shop', 1, 5), ['Test Tank', 'Char test', '测试坦克', '測試坦克']);
  assert.deepEqual(cellText('test_tank__wto_ai_2', 1, 5), ['TT', 'CT', '坦克', '坦克']);
  // Infantry clone: the same rule, with the row taken out of inf.csv.
  assert.deepEqual(cellText('test_grunt__wto_ai_shop', 1, 5), ['Grunt', 'Piou', '步兵甲', '步兵甲']);
  assert.deepEqual(cellText('test_grunt__wto_ai_0', 1, 5), ['Grunt (M4)', 'Piou (M4)', '步兵甲（M4）', '步兵甲（M4）']);
  // Only the keys the original owns are mirrored: inf.csv gives this unit no _1/_2.
  assert.deepEqual([...rows.keys()].filter((k) => k.startsWith('test_grunt__wto_ai')).sort(),
    ['test_grunt__wto_ai_0', 'test_grunt__wto_ai_shop']);
  // A unit no stock table names falls back to the vehicle rule: the internal id becomes the name.
  assert.deepEqual(cellText('test_ghost__wto_ai_shop', 1, 5), ['test_ghost', 'test_ghost', 'test_ghost', 'test_ghost']);
  assert.equal([...rows.keys()].filter((k) => k.startsWith('test_ghost')).length, 4, 'an unnamed unit gets all four keys');
  // A folder-prefixed stock key belongs to a different unit id and must not leak into the clone rows.
  assert.equal([...rows.keys()].some((k) => k.includes('test_other')), false);
  assert.equal(lines.length, 1 + 4 + 2 + 4, 'header + 4 tank rows + 2 infantry rows + 4 fallback rows');

  // No clones means no patch at all, so the caller can drop a stale file.
  assert.equal(indexMod.buildAiCloneLangCsv([], names), undefined);
});

// 2f. Behaviour parity: an infantry clone is built by the same steps as a tank clone
check('Infantry and vehicle AI clones produce the same artifact set (only the ECS unit template differs)', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-cloneparity-'));
  try {
    const block = (name, params = [], blocks = []) => ({ name, params: params.map(([n, v]) => ({ name: n, value: v })), blocks });
    const str = (value) => ({ type: 'string', value });
    const real = (value) => ({ type: 'real', value });
    const TANK_BLK = 'gamedata/units/tankmodels/test_tank.blk';
    const UNIT_BLK = 'gamedata/units/humans/test_grunt.blk';
    const UNIT_TPL = 'test_grunt_unit';
    const stockTrees = new Map([
      [TANK_BLK, block('', [['mass', real(30)]])],
      [UNIT_BLK, block('', [['ecsTemplate', str('squad_spawner+' + UNIT_TPL)], ['subclass', str('human')], ['walkSpeed', real(1.5)]])],
      ['templates/inf/human_units.blk', block('', [], [block(UNIT_TPL, [['_use', str('base_equipped_soldier')]])])],
    ]);
    const inspector = {
      gameFolder: '/stub-game',
      isPackAvailable: () => true,
      hasAcesBlk: (p) => stockTrees.has(p),
      hasPackBlk: (pack, p) => stockTrees.has(p),
      hasWpcostBlock: () => true,
      hasUnittagsBlock: () => true,
      findVehicleAcesBlks: (id) => (id === 'test_grunt' ? [UNIT_BLK] : [TANK_BLK]),
      findWeaponBlkRefPaths: () => [],
      inspectWpcostVehicle: () => ({ ok: true, params: [] }),
      readStockPackBlkTree: (pack, p) => stockTrees.get(p) ?? undefined,
      readStockAcesBlkTree: (p) => stockTrees.get(p) ?? undefined,
      findTemplateFile: (name) => (name === UNIT_TPL ? 'templates/inf/human_units.blk' : undefined),
      findTemplateBlock: (name) => (name === UNIT_TPL ? { file: 'templates/inf/human_units.blk', block: stockTrees.get('templates/inf/human_units.blk').blocks[0] } : undefined),
    };
    const names = indexMod.indexUnitNames([{
      table: 'lang/units.csv',
      text: [
        '"<ID|readonly|noverify>";"<English>";"<Chinese>"',
        '"test_tank_shop";"Test Tank";"测试坦克"',
        '"test_grunt_shop";"Grunt";"步兵甲"',
      ].join('\n'),
    }]);
    const buildStore = (id, target, param, value) => ({
      version: 1,
      activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: { [id]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: target, ops: [{ path: [], name: param, type: 'real', value }] }] } },
      globals: {},
      baselines: {},
    });
    const tankDir = path.join(tmpRoot, 'tank');
    const infDir = path.join(tmpRoot, 'inf');
    fs.mkdirSync(path.join(tankDir, 'client/packs'), { recursive: true });
    fs.mkdirSync(path.join(infDir, 'client/packs'), { recursive: true });
    const tankStats = indexMod.syncClientBlkPatches(tankDir, buildStore('test_tank', TANK_BLK, 'mass', 40), new Set(['test_tank']), inspector, undefined, names);
    const infStats = indexMod.syncClientBlkPatches(infDir, buildStore('test_grunt', UNIT_BLK, 'walkSpeed', 3), new Set(['test_grunt']), inspector, undefined, names);
    assert.equal(tankStats.aiClones, 1);
    assert.equal(infStats.aiClones, 1);

    const normalise = (p) => p
      .replace('aces.vromfs.bin/gamedata/units/tankmodels/', 'aces.vromfs.bin/gamedata/units/')
      .replace('aces.vromfs.bin/gamedata/units/humans/', 'aces.vromfs.bin/gamedata/units/')
      .replaceAll('test_tank', '<unit>')
      .replaceAll('test_grunt', '<unit>');
    const shared = [
      'client/packs/aces.vromfs.bin/gamedata/units/<unit>.blk.patch.jsonc',
      'client/packs/aces.vromfs.bin/gamedata/units/<unit>__wto_ai.blk',
      'client/packs/char.vromfs.bin/config/unittags.blk.patch.jsonc',
      'client/packs/char.vromfs.bin/config/wpcost.blk.patch.jsonc',
      'client/packs/lang.vromfs.bin/lang/units.csv.patch.csv',
    ];
    assert.deepEqual(walkFiles(tankDir).map(normalise).sort(), [...shared].sort(), 'a tank clone writes exactly these artifacts');
    assert.deepEqual(walkFiles(infDir).map(normalise).sort(),
      [...shared, 'client/packs/aces.vromfs.bin/templates/inf/human_units.blk.patch.jsonc'].sort(),
      'an infantry clone differs only by the ECS unit template its data structure requires');

    for (const [dir, id, folder] of [[tankDir, 'test_tank', 'tankmodels'], [infDir, 'test_grunt', 'humans']]) {
      const charRoot = path.join(dir, 'client/packs/char.vromfs.bin/config');
      const wpcost = JSON.parse(fs.readFileSync(path.join(charRoot, 'wpcost.blk.patch.jsonc'), 'utf8'));
      const unittags = JSON.parse(fs.readFileSync(path.join(charRoot, 'unittags.blk.patch.jsonc'), 'utf8'));
      const cloneOp = (doc) => doc.ops.find((op) => op.op === 'cloneBlock' && op.newName === id + '__wto_ai');
      const wpcostOp = cloneOp(wpcost);
      assert.ok(wpcostOp, id + ' must clone its stock wpcost entry');
      assert.deepEqual(wpcostOp.from, [id]);
      assert.equal(wpcostOp.replaceExisting, true);
      assert.ok(cloneOp(unittags), id + ' must clone its stock unittags entry');
      // shop.blk is never written: an unlisted clone cannot be bought or researched in either case.
      assert.equal(fs.existsSync(path.join(charRoot, 'shop.blk.patch.jsonc')), false, id + ' must not touch the tech tree');
      assert.equal(fs.existsSync(path.join(dir, 'client/packs/aces.vromfs.bin/gamedata/units', folder, id + '__wto_ai.blk')), true);
      const csv = fs.readFileSync(path.join(dir, 'client/packs/lang.vromfs.bin/lang/units.csv.patch.csv'), 'utf8');
      assert.ok(csv.includes('"' + id + '__wto_ai_shop";"'), id + ' must name its clone from the stock table');
      assert.ok(csv.includes(id === 'test_tank' ? '"Test Tank"' : '"Grunt"'), id + ' clone must carry the original name');
    }
    const tplPatch = JSON.parse(fs.readFileSync(path.join(infDir, 'client/packs/aces.vromfs.bin/templates/inf/human_units.blk.patch.jsonc'), 'utf8'));
    const aiUnitOp = tplPatch.ops.find((op) => op.op === 'addBlock' && op.name === 'test_grunt__wto_ai_unit');
    assert.ok(aiUnitOp, 'the infantry clone needs its own unit template');
    const tplParams = Object.fromEntries(aiUnitOp.block.params.map((p) => [p.name, p.value.value]));
    assert.equal(tplParams._use, UNIT_TPL, 'the clone template inherits the stock unit template');
    assert.equal(tplParams.unit__className, 'humans/test_grunt__wto_ai', 'the clone template points at the clone BLK');
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
});
// 3c. Panel wiring: one editor per field, in the three shared tabs
check('Infantry gun and bullet are edited from the three shared tabs, not a ninth tab', () => {
  const panelSrc = fs.readFileSync(path.join(rootDir, 'web/panel.html'), 'utf8');
  // The dedicated tab was removed instead of hidden: two pages editing the same field conflict.
  assert.equal(panelSrc.includes('id="tabInfGun"'), false, 'the dedicated infantry tab body must be gone');
  assert.equal(panelSrc.includes('id="t_tabInfGun"'), false, 'the dedicated infantry tab button must be gone');
  assert.equal(appJs.includes('renderInfantryGunView'), false, 'no second renderer may survive');
  assert.equal(appJs.includes("activeTab === 'infGun'"), false);

  // Quick tuning: three cards fed by the virtual sources (rate of fire, ammo, handling).
  assert.ok(tuningJs.includes('function infantryWeaponCards()'), 'quick tuning must own infantry cards');
  assert.ok(/\.\.\.infantryWeaponCards\(\),/.test(tuningJs), 'the cards must be registered in renderTuningView');
  for (const fn of ['infantryGunCard', 'infantryAmmoCard', 'infantryHandlingCard']) {
    assert.ok(tuningJs.includes('function ' + fn + '('), 'missing card ' + fn);
  }

  // Common parameters: the unit gun/bullet join the shared file list with their own draft map.
  assert.ok(appJs.includes('const infFiles = infantrySourceFiles();'), 'the common tab must merge the infantry sources');
  assert.ok(appJs.includes('COMMON_PARAM_GROUPS.infantry_weapon'), 'the common tab needs the infantry groups');
  assert.ok(appJs.includes('ov: ovMapForFile(file)'), 'rows must resolve their own override map');
  assert.ok(appJs.includes("if (grp.fileScope === 'infantry') { if (!isInfantryWeapon) return false; }"),
    'infantry groups must never match vehicle files (and vice versa)');

  // Full editor: the gun template / bullet BLK are selectable as virtual sources.
  assert.ok(appJs.includes('infantrySourceFor(acesCurrentBlkPath)'), 'the full editor must resolve virtual sources');
  assert.ok(appJs.includes('function renderInfantryAcesSource('), 'the full editor needs the virtual renderer');
  assert.ok(appJs.includes('acesOvMapForCurrent()'), 'the full editor must edit through the per-unit maps');

  // Every edit lands in the per-unit drafts; an aces patch for a template/bullet would be wrong.
  assert.ok(appJs.includes('ov: draftInfGunOps') && appJs.includes('ov: draftInfBulletOps'));
  assert.ok(appJs.includes("domain: 'infantry_weapon'"), 'the shared explorer must use the infantry domain wording');

  // Save path unchanged: still one infantryGun payload next to the unit BLK patch.
  assert.ok(appJs.includes('gunOps: [...draftInfGunOps.values()]'));
  assert.ok(appJs.includes('bulletOps: [...draftInfBulletOps.values()]'));
});

// 3d. Static asset cache invalidation must follow the bytes, not a hand-bumped version
check('Panel assets are cache-busted by content hash (the stale app.js root cause)', () => {
  const bodies = htmlMod.renderPanelAssets();
  const versions = htmlMod.panelAssetVersions(bodies);
  for (const key of ['CSS', 'I18N', 'TUNING', 'APP']) {
    assert.match(versions[key], /^[0-9a-f]{12}$/, 'asset version must be a content hash: ' + key);
  }
  const panelSrc = fs.readFileSync(path.join(rootDir, 'web/panel.html'), 'utf8');
  for (const key of ['CSS', 'I18N', 'TUNING', 'APP']) {
    assert.ok(panelSrc.includes('{{ASSET_VERSION_' + key + '}}'), 'panel.html must hash asset ' + key + ' separately');
  }
  const rendered = htmlMod.renderPanelHtml(versions);
  assert.equal(rendered.includes('{{ASSET_VERSION'), false, 'every asset placeholder must be substituted');
  for (const key of ['CSS', 'I18N', 'TUNING', 'APP']) {
    assert.ok(rendered.includes('?v=' + versions[key]), 'rendered html must carry ' + key + ' hash');
  }
  // Same bytes -> same version, different bytes -> different version (i.e. an edit invalidates itself).
  assert.equal(htmlMod.panelAssetVersion(bodies['app.js']), versions.APP);
  assert.notEqual(htmlMod.panelAssetVersion(bodies['app.js'] + '\n// edited'), versions.APP);

  const indexSrc = fs.readFileSync(path.join(rootDir, 'server/index.ts'), 'utf8');
  assert.ok(indexSrc.includes('renderPanelAssets()'), 'the server must hash the bytes it serves');
  assert.ok(indexSrc.includes('max-age=31536000, immutable'), 'hashed assets may be cached immutably');
  assert.equal(/max-age=3600/.test(indexSrc), false, 'a short max-age with a manual ?v= is what served the stale panel');
});

// 3e. Backwards compatibility: edits saved by the old dedicated tab stay editable and revertible
check('Gun edits saved by the old tab remain visible in the three tabs and still generate the same patch', () => {
  // Exactly what the removed tab wrote for sig_xm5 (see the user profile's
  // templates/inf/weapons.blk.patch.jsonc: sig_xm5_gun__ve_sig_xm5).
  const legacyGunOps = [
    { path: [], name: 'gun__altReloadTime', type: 'real', value: 1 },
    { path: [], name: 'gun__reloadTime', type: 'real', value: 1 },
    { path: [], name: 'gun__quickReloadTime', type: 'real', value: 1 },
    { path: [], name: 'gun__shotFreq', type: 'real', value: 20 },
    { path: [], name: 'gun__spreadMult', type: 'real', value: 0.1 },
  ];
  const stored = indexMod.sanitizeInfantryGunEdit({
    unitTemplate: 'sig_xm5_unit', gunTemplate: 'sig_xm5_gun', gunOps: legacyGunOps,
  });
  assert.ok(stored, 'the legacy entry must still sanitize');
  assert.equal(stored.gunOps.length, 5, 'every legacy gun op must survive');

  // The three tabs render exactly filterInfantryGunParams() of the effective gun template, so every
  // name the old tab could save has to pass that filter - otherwise the stored edit would be invisible.
  for (const op of legacyGunOps) {
    assert.ok(indexMod.INFANTRY_GUN_PARAM_ALLOWLIST.has(op.name.toLowerCase()),
      op.name + ' must stay editable in the new tabs');
  }
  const fakeGunParams = legacyGunOps.map((op) => ({
    path: [], pathStr: '', name: op.name, type: 'real', value: 0, repeated: false, count: 1,
  }));
  assert.equal(indexMod.filterInfantryGunParams(fakeGunParams).length, 5, 'all legacy fields must be exposed');

  // ...and the common-parameter groups cover them, so a soldier sees them on the curated page too.
  const groupNames = new Set(i18nMod.COMMON_PARAM_GROUPS.infantry_weapon.flatMap((g) => g.names.map((n) => n.toLowerCase())));
  for (const op of legacyGunOps) {
    assert.ok(groupNames.has(op.name.toLowerCase()), op.name + ' must appear in a common-parameter group');
  }
});

// 3f. Infantry common groups must only name fields the unit page can actually edit
check('Infantry common-parameter groups only reference editable gun/bullet fields', () => {
  const groups = i18nMod.COMMON_PARAM_GROUPS.infantry_weapon;
  assert.ok(groups.length >= 5, 'expected the curated infantry groups');
  const gunNames = indexMod.INFANTRY_GUN_PARAM_ALLOWLIST;
  const bulletNames = indexMod.INFANTRY_BULLET_ROOT_ALLOWLIST;
  for (const grp of groups) {
    assert.equal(grp.fileScope, 'infantry', grp.id + ' must be scoped to the infantry sources');
    assert.ok(grp.titleZh && grp.titleEn, grp.id + ' needs both languages');
    for (const name of grp.nameContains || []) {
      assert.ok(['hitpower'].includes(name.toLowerCase()), grp.id + ' uses an unexpected nameContains');
    }
    for (const name of grp.names) {
      const low = name.toLowerCase();
      // Nested bullet fields (damage/kinetic) are filtered by path, not by the root allowlist.
      if (low.startsWith('demarre')) continue;
      assert.ok(gunNames.has(low) || bulletNames.has(low), grp.id + '/' + name + ' is filtered out by the panel');
    }
  }
});


// 3g. The quick-tuning cards must write into the per-unit drafts, never into an aces patch.
// Runs the real card code (sliced out of web/app.js + web/tuning.js) against synthetic gun/bullet
// params, so a wiring mistake such as "ov defaults to the aces map" fails here instead of on disk.
check('Infantry quick-tuning cards edit the unit gun and bullet through the per-unit drafts', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'web/app.js'), 'utf8');
  const tuneSrc = fs.readFileSync(path.join(rootDir, 'web/tuning.js'), 'utf8');
  const uiStart = appSrc.indexOf('const UI_TEXT = {');
  const uiEnd = appSrc.indexOf('\n};', uiStart) + 4;
  const infStart = appSrc.indexOf('function isInfantryUnitClass');
  const infEnd = appSrc.indexOf('/** Fill the per-unit infantry hint strip');
  assert.ok(uiStart > 0 && infStart > 0 && infEnd > infStart, 'could not slice the panel sources');

  const gunParams = ['gun__shotFreq', 'gun__recoilAmount', 'gun__recoilControlMult', 'gun__spreadMult',
    'gun_spread__maxDeltaAngle', 'gun__reloadTime', 'gun__altReloadTime', 'gun__quickReloadTime',
    'gun__inertialMass', 'weapon__equipTime', 'weapon__holsterTime', 'gun__adsSpeedMult',
    'gun__sightsDistance', 'gun__magnification', 'gun__zeroingDistance', 'item__weight']
    .map((name) => ({ path: [], pathStr: '', name, type: 'real', value: 1, repeated: false, count: 1 }));
  const bulletParams = [
    { path: [], pathStr: '', name: 'speed', type: 'real', value: 900, repeated: false, count: 1 },
    { path: [], pathStr: '', name: 'mass', type: 'real', value: 0.008, repeated: false, count: 1 },
    { path: [], pathStr: '', name: 'effectiveDistance', type: 'real', value: 350, repeated: false, count: 1 },
    { path: [], pathStr: '', name: 'maxDistance', type: 'real', value: 2000, repeated: false, count: 1 },
    { path: ['damage', 'kinetic'], pathStr: 'damage/kinetic', name: 'demarrePenetrationK', type: 'real', value: 0.4, repeated: false, count: 1 },
    { path: ['hitpower'], pathStr: 'hitpower', name: 'HitPower0m', type: 'point2', value: [1.5, 0], repeated: false, count: 1 },
    { path: ['hitpower'], pathStr: 'hitpower', name: 'HitPower100m', type: 'point2', value: [0.9, 100], repeated: false, count: 1 },
  ];
  const script = i18nJs
    + '\nlet lang = "zh";\n'
    + appSrc.slice(0, appSrc.indexOf('function detectVehicleDomain'))
    // helpers the sliced panel code calls but that live further down / in the DOM layer
    + '\nfunction esc(s) { return String(s); }\n'
    + 'function paramKey(p, n) { return (p || "") + "::" + n; }\n'
    + 'function t(key) { return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.zh[key] || key; }\n'
    + 'function getOrCreateAcesFileMap(p) { throw new Error("a virtual infantry source must never use the aces draft map: " + p); }\n'
    + 'let setDirty = () => {}; let updateModSummaryBadges = () => {};\n'
    + appSrc.slice(uiStart, uiEnd)
    + '\nlet currentDetail = __detail; let infantryGunData = __data; let activeTab = "tuning";\n'
    + 'let draftInfGunOps = new Map(); let draftInfBulletOps = new Map();\n'
    + 'const INF_GUN_SRC = "__inf_gun__"; const INF_BULLET_SRC = "__inf_bullet__";\n'
    + appSrc.slice(infStart, infEnd)
    + '\n' + tuneSrc
    + '\nreturn { infantrySourceList, infantrySourcesByKind, infantrySourceFor, infantrySourceFiles, ovMapForFile,'
    + ' infantryWeaponCards, tuneStateFor, tSet, get drafts() { return { gun: draftInfGunOps, bullet: draftInfBulletOps }; } };';

  const detail = { id: 'us_m16a4_standard', unitClass: 'exp_human' };
  const data = {
    ok: true,
    privateWeaponsEnabled: true,
    resolution: { unitTemplate: 'us_m16a4_standard_unit', gunTemplate: 'm16a4_gun', bulletBlk: 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk' },
    gun: { ok: true, blkPath: 'templates/inf/weapons.blk#m16a4_gun', blockPaths: [''], params: gunParams },
    bullet: { ok: true, blkPath: 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk', blockPaths: [''], params: bulletParams },
    saved: null,
  };
  const api = new Function('__detail', '__data', script)(detail, data);

  const sources = api.infantrySourceList();
  assert.deepEqual(sources.map((s) => s.key), ['__inf_gun__', '__inf_bullet__'], 'both layers must be offered to the tabs');
  for (const src of sources) assert.equal(src.domain, 'infantry_weapon', 'both layers must use the infantry domain');
  assert.equal(sources[0].ov, api.drafts.gun, 'gun edits must land in the gun draft map');
  assert.equal(sources[1].ov, api.drafts.bullet, 'bullet edits must land in the bullet draft map');
  // The common tab walks "files" that already carry their own map.
  const files = api.infantrySourceFiles();
  assert.equal(files.length, 2);
  assert.equal(api.ovMapForFile(files[0]), api.drafts.gun);
  assert.equal(api.infantrySourceFor('__inf_bullet__').kind, 'bullet');

  const cards = api.infantryWeaponCards();
  assert.deepEqual(cards.map((c) => c.id), ['infantry_gun', 'infantry_handling', 'infantry_ammo'], 'quick tuning needs the three cards');
  const apply = (card, edits) => {
    const st = { ...api.tuneStateFor(card), ...edits };
    for (const c of card.compute(st).changes) api.tSet(c.ctx, c.pathStr, c.name, c.type, c.value, c.repeated);
  };
  // A field typed back to its stock value must not create an op, so reload is given a new value.
  apply(cards[0], { rpm: '600', recoil: '0.005', spread: '0.1', reload: '2' });
  const gunDraft = api.drafts.gun;
  assert.equal(gunDraft.get('::gun__shotFreq').value, 10, '600 rpm must become 10 rounds/second');
  assert.equal(gunDraft.get('::gun__recoilAmount').value, 0.005);
  assert.equal(gunDraft.get('::gun__spreadMult').value, 0.1);
  assert.equal(gunDraft.get('::gun__reloadTime').value, 2);
  assert.equal(api.drafts.bullet.size, 0, 'gun edits must not touch the bullet draft');

  apply(cards[2], { penMul: '2', dmgMul: '3' });
  const bulletDraft = api.drafts.bullet;
  assert.equal(bulletDraft.get('damage/kinetic::demarrePenetrationK').value, 0.8, 'penetration multiplier must scale the stock coefficient');
  assert.deepEqual(bulletDraft.get('hitpower::HitPower0m').value, [4.5, 0], 'damage multiplier must scale the whole falloff curve');
  assert.deepEqual(bulletDraft.get('hitpower::HitPower100m').value, [2.7, 100]);
  assert.equal(gunDraft.size, 4, 'bullet edits must not touch the gun draft');

  // Every op the cards produce has to survive the server sanitizer (root-only gun ops, any bullet path).
  const cleaned = indexMod.sanitizeInfantryGunEdit({
    unitTemplate: 'us_m16a4_standard_unit',
    gunTemplate: 'm16a4_gun',
    gunOps: [...gunDraft.values()],
    bulletBlk: data.resolution.bulletBlk,
    bulletOps: [...bulletDraft.values()],
  });
  assert.ok(cleaned, 'card output must be acceptable to the server');
  assert.equal(cleaned.gunOps.length, 4);
  assert.equal(cleaned.bulletOps.length, 3);

  // The "原版 / Stock" line must report the stock template value, never the value the draft carries:
  // an already edited 1200 rpm gun used to claim "stock 1200 rpm" instead of the real 800 rpm.
  api.tSet(cards[0].keys[0].ctx, '', 'gun__shotFreq', 'real', 2);
  api.tSet(cards[2].keys[0].ctx, '', 'speed', 'real', 1200);
  api.tSet(cards[1].keys[0].ctx, '', 'gun__inertialMass', 'real', 9);
  const rebuilt = api.infantryWeaponCards();
  const fieldOf = (cardId, key) => rebuilt.find((c) => c.id === cardId).fields.find((f) => f.key === key);
  const rpmField = fieldOf('infantry_gun', 'rpm');
  assert.equal(rpmField.value, '120', 'the input must still show the current value');
  assert.equal(rpmField.stock, '60 rpm', 'the stock line must show the stock fire rate, not the edit');
  const speedField = fieldOf('infantry_ammo', 'speed');
  assert.equal(speedField.value, '1200', 'the ammo input must still show the current value');
  assert.equal(speedField.stock, '900', 'the ammo stock line must show the stock velocity, not the edit');
  const inertiaField = fieldOf('infantry_handling', 'inertia');
  assert.equal(inertiaField.value, '9', 'the handling input must still show the current value');
  assert.equal(inertiaField.stock, '1', 'the handling stock line must show the stock value, not the edit');
});

// 3h. A soldier's target-BLK dropdown must open on its own unit BLK, exactly like a tank's, and
// list the unit-private gun template and ammo file right behind it in the same file-path style.
check('Infantry target-BLK dropdown opens on the unit BLK and lists gun/ammo next to it', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'web/app.js'), 'utf8');
  const uiStart = appSrc.indexOf('const UI_TEXT = {');
  const uiEnd = appSrc.indexOf('\n};', uiStart) + 4;
  const unitBlkStart = appSrc.indexOf('function infantryUnitBlkPath');
  const unitBlkEnd = appSrc.indexOf('function infantrySourceList');
  const filesStart = appSrc.indexOf('function acesTargetBlkFiles');
  const filesEnd = appSrc.indexOf('function renderWpcostFields');
  assert.ok(unitBlkStart > 0 && unitBlkEnd > unitBlkStart && filesStart > 0 && filesEnd > filesStart,
    'could not slice the dropdown sources out of web/app.js');
  const script = appSrc.slice(uiStart, uiEnd)
    + '\nlet lang = "zh";\n'
    + 'function esc(s) { return String(s); }\n'
    + 'function t(key) { return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.zh[key] || key; }\n'
    // The dropdown only needs the two virtual keys; their payload is covered by the check above.
    + 'function infantrySourceList() { return [{ key: INF_GUN_SRC, kind: "gun" }, { key: INF_BULLET_SRC, kind: "bullet" }]; }\n'
    + appSrc.slice(unitBlkStart, unitBlkEnd)
    + appSrc.slice(filesStart, filesEnd)
    + '\nreturn { infantryUnitBlkPath, infantrySourceLabels, acesTargetBlkFiles };';  const data = {
    ok: true,
    privateWeaponsEnabled: true,
    resolution: {
      unitBlkPath: 'gamedata/units/humans/us_m16a4_standard.blk',
      unitTemplate: 'us_m16a4_standard_unit',
      gunTemplate: 'm16a4_gun',
      gunTemplateFile: 'templates/inf/weapons.blk',
      bulletBlk: 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk',
    },
    gun: { ok: true, blkPath: 'x', blockPaths: [''], params: [] },
    bullet: { ok: true, blkPath: 'y', blockPaths: [''], params: [] },
  };
  const detail = { id: 'us_m16a4_standard', unitClass: 'exp_human', availableAcesBlks: ['gamedata/units/humans/us_m16a4_standard.blk', 'gamedata/weapons/human_weapons/m16a4.blk'] };
  const make = (d) => {
    const src = 'let currentDetail = __detail; let infantryGunData = __data; let draftAcesByFile = new Map();\n'
      + 'const INF_GUN_SRC = "__inf_gun__"; const INF_BULLET_SRC = "__inf_bullet__";\n'
      + 'function isInfantrySourceKey(k) { return k === INF_GUN_SRC || k === INF_BULLET_SRC; }\n'
      + script;
    return new Function('__detail', '__data', src)(d, data);
  };  const api = make(detail);
  assert.equal(api.infantryUnitBlkPath(), 'gamedata/units/humans/us_m16a4_standard.blk',
    'the unit BLK must come from the resolved chain, not be guessed');
  const files = api.acesTargetBlkFiles();
  assert.equal(files[0], 'gamedata/units/humans/us_m16a4_standard.blk', 'the unit BLK must be the first entry');
  assert.deepEqual(files.slice(1, 3), ['__inf_gun__', '__inf_bullet__'], 'gun then ammo must follow the unit BLK');
  assert.equal(files.filter((f) => f.toLowerCase() === 'gamedata/units/humans/us_m16a4_standard.blk').length, 1,
    'the unit BLK must not be listed twice');
  assert.ok(files.includes('gamedata/weapons/human_weapons/m16a4.blk'), 'the remaining stock files must still be offered');
  // Labels use the vehicle file-path style, with the template name behind the file that holds it.
  const labels = api.infantrySourceLabels();
  assert.equal(labels.__inf_gun__, 'templates/inf/weapons.blk → m16a4_gun（本单位私有）', 'gun label must be a file path plus the template');
  assert.equal(labels.__inf_bullet__, 'gamedata/weapons/human_weapons/bullets/5.56x45_m193_fmj.blk（本单位私有）', 'ammo label must be its real BLK path');
  // Opening a soldier must select the unit BLK, the way a tank opens on its model BLK.
  assert.ok(appSrc.includes('acesCurrentBlkPath = (isInfantry && infantryGunReady())\n    ? infantryUnitBlkPath()'),
    'opening an infantry unit must default to its unit BLK');
});
// 3i. The quick-tuning header must not describe modification-carried weapon copies for a soldier.
check('Infantry quick tuning uses its own intro line instead of the modification wording', () => {
  const tuneSrc = fs.readFileSync(path.join(rootDir, 'web/tuning.js'), 'utf8');
  const zhPart = tuneSrc.slice(tuneSrc.indexOf('  zh: {'), tuneSrc.indexOf('  en: {'));
  const enPart = tuneSrc.slice(tuneSrc.indexOf('  en: {'));
  const zh = /introInfantry: '([^']+)'/.exec(zhPart);
  const en = /introInfantry: '([^']+)'/.exec(enPart);
  assert.ok(zh && zh[1].includes('本单位'), 'zh infantry intro must name the unit-private target');
  assert.ok(en && /unit/i.test(en[1]), 'en infantry intro must exist and name the unit');
  assert.ok(!zh[1].includes('改装件'), 'zh infantry intro must not talk about modifications');
  assert.ok(!/modification/i.test(en[1]), 'en infantry intro must not talk about modifications');
  assert.ok(tuneSrc.includes("isInfantryTuneUnit() ? 'introInfantry' : 'intro'"),
    'the tuning header must pick the infantry intro for infantry units');
  assert.ok(tuneSrc.includes('function isInfantryTuneUnit()'), 'the infantry check must be defined');
});

// 3b. Lifecycle-hook containment: a throwing hook must not abort server startup
check('A throwing lifecycle hook keeps the server alive and is reported as degraded', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-hook-'));
  try {
    const modDir = path.join(tmpRoot, 'mod');
    fs.mkdirSync(path.join(modDir, 'client/packs'), { recursive: true });
    const logged = [];
    const hooks = {};
    let statusHandler;
    let stored;
    const ctx = {
      modDir,
      gameFolder: path.join(tmpRoot, 'game'),
      dataFolder: path.join(tmpRoot, 'data'),
      port: 27015,
      logger: {
        info: (m) => logged.push(['info', m]),
        warn: (m) => logged.push(['warn', m]),
        error: (m) => logged.push(['error', m]),
      },
      storage: { shared: () => ({ read: () => stored, write: (v) => { stored = v; } }) },
      hooks: {
        onDatasetsLoaded: (fn) => { hooks.datasets = fn; },
        onCataloguesReady: (fn) => { hooks.catalogues = fn; },
        onServerListening: () => {},
      },
      routes: {
        http: { register: () => {} },
        matching: { register: (name, fn) => { if (name === 'wto_mod.vehicle_editor.status') statusHandler = fn; } },
      },
    };
    assert.doesNotThrow(() => indexMod.default.setup(ctx), 'setup() itself must never throw');
    const throwingDatasets = {
      get vehicles() { throw new Error('mock dataset failure'); },
      battleEconomy: {},
      unitNames: {},
    };
    // server-mod-runtime.ts rethrows onDatasetsLoaded errors and aborts startup, so the mod itself
    // has to contain the failure.
    assert.doesNotThrow(() => hooks.datasets(throwingDatasets), 'the hook must not propagate its own error');
    assert.ok(
      logged.some(([level, msg]) => level === 'error' && msg.includes('onDatasetsLoaded') && msg.includes('mock dataset failure')),
      'the failure must be logged at error level with its cause',
    );
    assert.doesNotThrow(() => hooks.catalogues({ repair: {}, battleMatchmaker: undefined }), 'startup must continue with the next hook');
    const status = statusHandler({});
    assert.deepEqual(status.degradedHooks, ['onDatasetsLoaded'], 'status must report the degraded hook');
    assert.equal(status.ok, true, 'the panel keeps working in degraded mode');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

check('Panel UI_TEXT keeps the ZH and EN key sets aligned', () => {
  const src = fs.readFileSync(path.join(rootDir, 'web/app.js'), 'utf8');
  const start = src.indexOf('const UI_TEXT = {');
  const end = src.indexOf('\n};', start);
  assert.ok(start > 0 && end > start, 'Could not locate UI_TEXT');
  const body = src.slice(start, end);
  const enStart = body.indexOf('en: {');
  assert.ok(enStart > 0, 'Could not locate the EN UI_TEXT block');
  const keysOf = (block) => [...block.matchAll(/^\s{4}([A-Za-z0-9_]+):/gm)].map((m) => m[1]);
  const zhKeys = keysOf(body.slice(0, enStart)).sort();
  const enKeys = keysOf(body.slice(enStart)).sort();
  assert.ok(zhKeys.length > 20, 'ZH UI_TEXT looks truncated');
  assert.deepEqual(enKeys, zhKeys, 'every UI_TEXT key needs both languages');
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

  check(`Real-game infantry regression: exp_human units resolve and classify on ${gameDir}`, () => {
    const stockAces = fs.existsSync(path.join(gameDir, 'wtoffline', 'stock', 'aces.vromfs.bin'))
      ? path.join(gameDir, 'wtoffline', 'stock', 'aces.vromfs.bin')
      : path.join(gameDir, 'aces.vromfs.bin');
    const stockChar = fs.existsSync(path.join(gameDir, 'wtoffline', 'stock', 'char.vromfs.bin'))
      ? path.join(gameDir, 'wtoffline', 'stock', 'char.vromfs.bin')
      : path.join(gameDir, 'char.vromfs.bin');
    assert.ok(fs.existsSync(stockAces) && fs.existsSync(stockChar), 'stock packs must exist for the infantry regression');
    const charArchive = vromfsMod.readArchive(fs.readFileSync(stockChar));
    const dicts = [...charArchive.files.keys()].filter((p) => p.endsWith('.dict'));
    const dictionary = dicts.length === 1 ? vromfsMod.getFile(charArchive, dicts[0]) : undefined;
    const sharedNames = charArchive.files.has(vromfsMod.NAME_MAP_PATH)
      ? blkLibMod.parseSharedNameMap(vromfsMod.getFile(charArchive, vromfsMod.NAME_MAP_PATH), dictionary).names
      : [];
    const charRaw = vromfsMod.getFile(charArchive, 'config/wpcost.blk');
    const wcRoot = blkLibMod.isBinaryBlk(charRaw)
      ? blkLibMod.decodeBlk(charRaw, { names: sharedNames, dictionary })
      : blkLibMod.parseBlkText(Buffer.from(charRaw).toString('utf8'));
    const expHuman = wcRoot.blocks.filter((b) => b.params.some((p) => p.name === 'unitClass' && p.value.type === 'string' && p.value.value === 'exp_human')).map((b) => b.name);
    assert.ok(expHuman.length >= 40, 'expected ~49 exp_human wpcost entries, got ' + expHuman.length);
    let resolved = 0;
    for (const id of expHuman) {
      const r = insp.resolveInfantryWeapon(id);
      if (r.ok) resolved++;
      const tree = insp.readStockAcesBlkTree('gamedata/units/humans/' + id + '.blk');
      assert.ok(tree, id + ' unit BLK must be readable from stock');
    }
    assert.equal(resolved, expHuman.length, 'every exp_human unit must resolve to a primary gun');
  });


  // Fixed-sample coverage: 20 representative files per domain (all files for global, because
  // char.vromfs.bin holds seven of them), plus 20 units for infantry and 20 vehicles for wpcost.
  // Rows count every occurrence; contexts count unique pathStr+name. The sample list is frozen in
  // scripts/i18n-coverage.mjs, so a number can never be improved by swapping in easier files.
  const covMod = await import(path.join(rootDir, 'scripts/i18n-coverage.mjs'));
  const buildCovEnv = (lg) => {
    const fn = new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, appJs.indexOf('function detectVehicleDomain')) + '\nreturn { describeParam };')();
    fn.describeParam.lang = lg;
    return fn.describeParam;
  };
  const zhCoverage = await covMod.measureCoverage(insp, buildCovEnv('zh'));
  const enCoverage = await covMod.measureCoverage(insp, buildCovEnv('en'));

  check('Fixed-sample dedicated-description rate meets 97% in both languages (strict rate reported)', () => {
    const gaps = [];
    for (const [domain, r] of Object.entries(zhCoverage)) {
      const en = enCoverage[domain];
      // User-selected option 2: pass = dedicated (non-fallback) description for >=97% of parameter
      // rows and contexts in BOTH languages. The strict text-heuristic rate is still printed.
      const pass = r.rowsPurposePct >= 97.0 && r.purposePct >= 97.0 && en.rowsPurposePct >= 97.0 && en.purposePct >= 97.0;
      if (!pass) gaps.push(domain);
      console.log('         ' + domain.padEnd(16) + (pass ? ' PASS ' : ' GAP  ') + ' dedicated zh rows ' + String(r.rowsPurposePct).padStart(6) + '% ctx ' + String(r.purposePct).padStart(6) + '% | en rows ' + String(en.rowsPurposePct).padStart(6) + '% ctx ' + String(en.purposePct).padStart(6) + '% || strict zh rows ' + String(r.rowsPct).padStart(6) + '% en rows ' + String(en.rowsPct).padStart(6) + '%  fallback ' + r.fallback + '/' + en.fallback + '  unconfirmed ' + r.unconfirmed + '/' + en.unconfirmed);
    }
    // The user-requested 97% target applies to both languages; gaps are not a reason to
    // widen a rule or shrink the denominator. The assertions below only guard the measurement.
    for (const [domain, r] of Object.entries(zhCoverage)) {
      assert.ok(r.files > 0, domain + ' sampled no files');
      assert.equal(r.exact + r.fallback + r.unconfirmed, r.params, domain + ' parameter buckets must add up');
      assert.equal(r.params + r.dataContexts, r.contexts, domain + ' params + data must equal contexts');
      assert.ok(r.rowsParam + r.rowsData === r.rows, domain + ' parameter/data rows must add up');
    }
    console.log('         97% dedicated-description gaps: ' + (gaps.length ? gaps.join(', ') : 'none'));
    assert.deepEqual(gaps, [], 'domains below the 97% bilingual dedicated-description target: ' + gaps.join(', '));
  });
  check('Real-game infantry weapon i18n exact coverage >= 97.0% (tab payload + global template pages)', () => {
    // Coverage = exact / total, where total counts every parameter the panel actually renders and
    // exact counts those whose description is a dedicated entry instead of the generic fallback.
    const describeEnd = appJs.indexOf('function detectVehicleDomain');
    const buildEnv = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
    const zhEnv = buildEnv('zh');
    const enEnv = buildEnv('en');
    const genericZh = /^(费用类参数|倍率\/系数类参数|性能类参数|防护\/耐久类参数|概率类参数|角度\/限位类参数|多值列表参数|多维向量\/区间参数|文本配置项|数值参数|布尔开关项)：/;
    const genericEn = /(boolean toggle|asset path, preset, or identifier|Duration \/ timing parameter|Multiplier \/ scaling coefficient|Performance parameter|Protection \/ durability parameter|Angle \/ arc limit parameter|Multi-value list|vector\/range parameter|numeric parameter)\.?$/;

    const unitIds = insp.listAcesPaths('gamedata/units/humans/')
      .map((p) => /^gamedata\/units\/humans\/([^/]+)\.blk$/i.exec(p))
      .filter(Boolean)
      .map((m) => m[1]);
    assert.ok(unitIds.length > 20, 'expected to enumerate the human unit BLKs');

    const gun = { total: 0, exact: 0, enExact: 0, gaps: new Set() };
    const bullet = { total: 0, exact: 0, enExact: 0, gaps: new Set() };
    let units = 0;
    for (const id of unitIds) {
      const res = insp.resolveInfantryWeapon(id);
      if (!res.ok) continue;
      units++;
      const gunTree = insp.inspectTemplateBlock(res.gunTemplateFile, res.gunTemplate);
      for (const p of indexMod.filterInfantryGunParams(gunTree.params)) {
        gun.total++;
        if (!genericZh.test(zhEnv.describeParam(p, 'infantry_weapon').effect)) gun.exact++; else gun.gaps.add(p.name);
        if (!genericEn.test(enEnv.describeParam(p, 'infantry_weapon').effect)) gun.enExact++;
      }
      if (!res.bulletBlk) continue;
      const bulletTree = insp.inspectAcesBlk(res.bulletBlk);
      if (!bulletTree.ok) continue;
      for (const p of indexMod.filterInfantryBulletParams(bulletTree.params)) {
        bullet.total++;
        if (!genericZh.test(zhEnv.describeParam(p, 'infantry_weapon').effect)) bullet.exact++; else bullet.gaps.add(p.name);
        if (!genericEn.test(enEnv.describeParam(p, 'infantry_weapon').effect)) bullet.enExact++;
      }
    }
    assert.ok(units > 20, 'expected to resolve the infantry template chain for most human units');

    const tpl = { total: 0, exact: 0, gaps: new Set() };
    for (const f of ['templates/inf/weapons.blk', 'templates/inf/human_units.blk']) {
      const tree = insp.inspectAcesBlk(f);
      assert.ok(tree.ok, f + ' must be readable');
      for (const p of tree.params) {
        tpl.total++;
        if (!genericZh.test(zhEnv.describeParam(p, 'infantry_weapon').effect)) tpl.exact++; else tpl.gaps.add(p.name);
      }
    }

    const pct = (b) => (b.total > 0 ? (b.exact / b.total) * 100 : 0);
    const label = (name, b) => console.log('         ' + name.padEnd(24) + pct(b).toFixed(2) + '% (' + b.exact + '/' + b.total + ')');
    label('infantry gun (tab)', gun);
    label('infantry bullet (tab)', bullet);
    label('infantry templates page', tpl);
    console.log('         EN tab payload          ' + (((gun.enExact + bullet.enExact) / (gun.total + bullet.total)) * 100).toFixed(2) + '% (' + (gun.enExact + bullet.enExact) + '/' + (gun.total + bullet.total) + ')');
    assert.ok(pct(gun) >= 97.0, 'infantry gun tab coverage ' + pct(gun).toFixed(2) + '% < 97.0%; gaps: ' + [...gun.gaps].join(', '));
    assert.ok(pct(bullet) >= 97.0, 'infantry bullet tab coverage ' + pct(bullet).toFixed(2) + '% < 97.0%; gaps: ' + [...bullet.gaps].join(', '));
    assert.ok(pct(tpl) >= 97.0, 'infantry template page coverage ' + pct(tpl).toFixed(2) + '% < 97.0%; gaps: ' + [...tpl.gaps].join(', '));
    assert.equal(gun.enExact, gun.total, 'every gun field on the tab needs an EN description');
    assert.equal(bullet.enExact, bullet.total, 'every bullet field on the tab needs an EN description');
  });

  // The client info card reads a soldier's gun by cutting `_gun` off the primary template name
  // (gui scripts/airinfo.nut:192) and querying the cut name in the ECS template DB; a unit whose chain
  // breaks that shape shows an empty card, so every resolvable unit must keep it.
  check('Real-game infantry gun chains keep the _gun / base shape the client info card reads', () => {
    const unitIds = insp.listAcesPaths('gamedata/units/humans/')
      .map((p) => /^gamedata\/units\/humans\/([^/]+)\.blk$/i.exec(p))
      .filter(Boolean)
      .map((m) => m[1]);
    const broken = [];
    let checked = 0;
    for (const id of unitIds) {
      const res = insp.resolveInfantryWeapon(id);
      if (!res.ok) continue;
      checked++;
      if (!String(res.gunTemplate || '').endsWith('_gun')) broken.push(id + ': primary ' + res.gunTemplate + ' has no _gun suffix');
      else if (!res.gunBaseTemplate) broken.push(id + ': no template ' + String(res.gunTemplate).slice(0, -4) + ' for the card to read');
    }
    assert.ok(checked > 20, 'expected to resolve the infantry chain for most human units, got ' + checked);
    assert.deepEqual(broken, [], 'units whose info card would be empty: ' + broken.join('; '));
    console.log('         info-card chain checked on ' + checked + ' infantry units');
  });
  check('Real-game infantry common-parameter groups match real gun and bullet fields', () => {
    const groups = i18nMod.COMMON_PARAM_GROUPS.infantry_weapon;
    const ref = insp.resolveInfantryWeapon('us_m16a4_standard');
    assert.ok(ref.ok && ref.bulletBlk, 'the reference unit must resolve gun and bullet');
    const refGun = new Set(indexMod.filterInfantryGunParams(insp.inspectTemplateBlock(ref.gunTemplateFile, ref.gunTemplate).params)
      .map((p) => p.name.toLowerCase()));
    const refBullet = new Set(indexMod.filterInfantryBulletParams(insp.inspectAcesBlk(ref.bulletBlk).params)
      .map((p) => p.name.toLowerCase()));

    // On the reference soldier every curated group must be able to show rows: that is what the
    // 「常用载具参数修改」 tab renders for a unit.
    for (const grp of groups) {
      const exact = grp.names.filter((n) => refGun.has(n.toLowerCase()) || refBullet.has(n.toLowerCase()));
      const contained = (grp.nameContains || []).filter((s) => [...refBullet].some((n) => n.includes(s)));
      assert.ok(exact.length + contained.length > 0, 'group ' + grp.id + ' shows nothing for us_m16a4_standard');
    }
    const curatedGun = groups.filter((g) => g.id !== 'iwc_bullet' && g.id !== 'iwc_bullet_damage')
      .flatMap((g) => g.names).filter((n) => refGun.has(n.toLowerCase()));
    assert.ok(curatedGun.length >= 20, 'the curated gun page is too thin: ' + curatedGun.length + ' fields');

    // The same groups must hold up across the whole roster (a curated name that no soldier has would
    // be dead weight on the page).
    const seenGun = new Set();
    const seenBullet = new Set();
    const unitIds = insp.listAcesPaths('gamedata/units/humans/')
      .map((p) => /^gamedata\/units\/humans\/([^/]+)\.blk$/i.exec(p))
      .filter(Boolean)
      .map((m) => m[1]);
    for (const id of unitIds) {
      const res = insp.resolveInfantryWeapon(id);
      if (!res.ok) continue;
      for (const p of indexMod.filterInfantryGunParams(insp.inspectTemplateBlock(res.gunTemplateFile, res.gunTemplate).params)) {
        seenGun.add(p.name.toLowerCase());
      }
      if (!res.bulletBlk) continue;
      const tree = insp.inspectAcesBlk(res.bulletBlk);
      if (!tree.ok) continue;
      for (const p of indexMod.filterInfantryBulletParams(tree.params)) seenBullet.add(p.name.toLowerCase());
    }
    const dead = groups.flatMap((g) => g.names.map((n) => [g.id, n]))
      .filter(([gid, n]) => {
        const low = n.toLowerCase();
        if (gid === 'iwc_bullet_damage') return false; // nested damage/kinetic fields, checked below
        return !seenGun.has(low) && !seenBullet.has(low);
      });
    assert.deepEqual(dead, [], 'curated names that no infantry unit exposes: ' + JSON.stringify(dead));
    for (const name of ['demarrePenetrationK', 'demarreSpeedPow', 'demarreMassPow', 'demarreCaliberPow']) {
      assert.ok(seenBullet.has(name.toLowerCase()), 'real bullets must expose ' + name);
    }
    console.log('         curated infantry fields: ' + seenGun.size + ' gun, ' + seenBullet.size + ' bullet, '
      + groups.length + ' groups, ' + curatedGun.length + ' curated gun rows on the reference soldier');
  });

  check('Real-game AI clone names and artifacts match between a vehicle and an infantry unit', () => {
    // Where stock unit names really live: units.csv for vehicles, inf.csv for infantry.
    const lang = indexMod.loadLocalizationFromLang(gameDir);
    assert.ok(lang.units.size > 3000, 'the unit name index must cover the whole stock roster');
    const tankName = lang.units.get('jp_type_10');
    const soldierName = lang.units.get('sig_xm5');
    assert.ok(tankName && tankName.rows.has('shop'), 'jp_type_10 must be named');
    assert.ok(soldierName && soldierName.rows.has('shop'), 'sig_xm5 must be named, or the clone shows its id');
    assert.equal(tankName.rows.get('shop').table, 'lang/units.csv');
    assert.equal(soldierName.rows.get('shop').table, 'lang/inf.csv');
    assert.equal(soldierName.shopEn, 'XM5');

    // Every clone row must be an exact copy of the stock row: all language columns, key renamed.
    const csv = indexMod.buildAiCloneLangCsv([
      { unitId: 'jp_type_10', cloneId: 'jp_type_10__wto_ai' },
      { unitId: 'sig_xm5', cloneId: 'sig_xm5__wto_ai' },
    ], lang);
    const lines = csv.trimEnd().split('\n');
    assert.equal(lines[0], lang.unitsHeader.map((name) => '"' + name + '"').join(';'), 'the patch must restate units.csv own header');
    const parseCells = (line) => {
      const out = [];
      let cur = '';
      let quoted = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (quoted) {
          if (ch === '"') {
            if (line[i + 1] === '"') { cur += '"'; i += 1; } else quoted = false;
          } else cur += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ';') { out.push(cur); cur = ''; } else cur += ch;
      }
      out.push(cur);
      return out;
    };
    const rowOf = (key) => lines.find((line) => line.startsWith('"' + key + '";'));
    for (const [entry, cloneId] of [[tankName, 'jp_type_10__wto_ai'], [soldierName, 'sig_xm5__wto_ai']]) {
      for (const suffix of ['shop', '0', '1', '2']) {
        const line = rowOf(cloneId + '_' + suffix);
        assert.ok(line, cloneId + '_' + suffix + ' must exist');
        const cells = parseCells(line);
        const stockCells = entry.rows.get(suffix).cells;
        for (let i = 1; i < lang.unitsHeader.length; i += 1) {
          assert.equal(cells[i] ?? '', stockCells[i] ?? '',
            cloneId + '_' + suffix + ' column ' + lang.unitsHeader[i] + ' must copy its stock value');
        }
      }
    }
    assert.ok(rowOf('sig_xm5__wto_ai_shop').includes('"XM5"'), 'the infantry clone must carry the stock name, not its id');

    // Both clone paths must emit the same kind of artifacts (the infantry ECS unit template aside).
    const buildStore = (id, target, param, value) => ({
      version: 1,
      activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: { [id]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: target, ops: [{ path: [], name: param, type: 'real', value }] }] } },
      globals: {},
      baselines: {},
    });
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-realclone-'));
    try {
      const cases = {
        tank: { id: 'jp_type_10', target: 'gamedata/units/tankmodels/jp_type_10.blk', param: 'mass', value: 44000 },
        infantry: { id: 'sig_xm5', target: 'gamedata/units/humans/sig_xm5.blk', param: 'walkSpeed', value: 3 },
      };
      const kinds = {};
      for (const [kind, c] of Object.entries(cases)) {
        const modDir = path.join(tmpRoot, kind);
        fs.mkdirSync(path.join(modDir, 'client/packs'), { recursive: true });
        const stats = indexMod.syncClientBlkPatches(modDir, buildStore(c.id, c.target, c.param, c.value), new Set([c.id]), insp, lang.weapons, lang);
        assert.equal(stats.aiClones, 1, kind + ' must clone its stock AI unit');
        kinds[kind] = walkFiles(modDir)
          .map((p) => p
            .replace('gamedata/units/tankmodels/', 'gamedata/units/')
            .replace('gamedata/units/humans/', 'gamedata/units/')
            .replaceAll(c.id, '<unit>'))
          .sort();
        const csvHere = fs.readFileSync(path.join(modDir, 'client/packs/lang.vromfs.bin/lang/units.csv.patch.csv'), 'utf8');
        assert.ok(csvHere.includes('"' + c.id + '__wto_ai_shop";'), kind + ' clone must be named');
        assert.equal(/shop\.blk\.patch/.test(kinds[kind].join(' ')), false, kind + ' must not enter the tech tree');
      }
      const shared = [
        'client/packs/aces.vromfs.bin/gamedata/units/<unit>.blk.patch.jsonc',
        'client/packs/aces.vromfs.bin/gamedata/units/<unit>__wto_ai.blk',
        'client/packs/char.vromfs.bin/config/unittags.blk.patch.jsonc',
        'client/packs/char.vromfs.bin/config/wpcost.blk.patch.jsonc',
        'client/packs/lang.vromfs.bin/lang/units.csv.patch.csv',
      ];
      assert.deepEqual(kinds.tank, [...shared].sort(), 'the real tank clone must write exactly these artifacts');
      assert.deepEqual(kinds.infantry, [...shared, 'client/packs/aces.vromfs.bin/templates/inf/human_units.blk.patch.jsonc'].sort(),
        'the real infantry clone must differ only by its ECS unit template');
      console.log('         clone artifacts tank: ' + kinds.tank.length + ', infantry: ' + kinds.infantry.length);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
}

// 5. Panel UI and global catalogue consistency
check('Infantry unit domain is unified and its common groups only list verified stock fields', () => {
  // detectVehicleDomain must classify the soldier's own BLK as infantry_unit in every view,
  // while independent weapon/sensor BLKs still win by their real path.
  const fnEnd = appJs.indexOf('function buildBlockSummaryMap');
  assert.ok(fnEnd > 0, 'Could not locate detectVehicleDomain boundary');
  const domFn = new Function(appJs.slice(appJs.indexOf('function detectVehicleDomain'), fnEnd) + '\nreturn detectVehicleDomain;')();
  assert.equal(domFn('exp_human', 'gamedata/units/humans/ak_12.blk'), 'infantry_unit');
  assert.equal(domFn('exp_human', 'gamedata/weapons/human_weapons/m16a4.blk'), 'weapon', 'independent weapon BLK must stay in the weapon domain');
  assert.equal(domFn('exp_human', 'gamedata/sensors/radar.blk'), 'sensor', 'independent sensor BLK must stay in the sensor domain');
  assert.equal(domFn('exp_human', ''), 'ground', 'no target BLK: the exp_human host still reads as a ground vehicle');
  // The panel label and the shared common-group registry must cover the new domain.
  assert.ok(appJs.includes("infantry_unit: ['步兵单位', 'Infantry Unit']"), 'DOMAIN_LABELS must label infantry_unit');
  const idxSrc = fs.readFileSync(path.join(rootDir, 'server/i18n/index.ts'), 'utf8');
  assert.ok(idxSrc.includes('infantry_unit: INFANTRY_UNIT_COMMON_GROUPS'), 'COMMON_PARAM_GROUPS must register infantry_unit');
  // Every name in the infantry_unit common groups must be verified stock: the groups file only
  // carries names, so assert against the frozen census evidence list.
  const unitSrc = fs.readFileSync(path.join(rootDir, 'server/i18n/infantry-unit.ts'), 'utf8');
  const groupsStart = unitSrc.indexOf('INFANTRY_UNIT_COMMON_GROUPS');
  const groupsBlock = unitSrc.slice(groupsStart, unitSrc.indexOf('];', groupsStart));
  const listed = groupsBlock.split('names:').slice(1)
    .map((chunk) => chunk.slice(0, chunk.indexOf(']')))
    .join('\n').match(/'([a-zA-Z_]+)'/g).map((m) => m.slice(1, -1));
  const verified = new Set(['maxFwdSpeed','maxRevSpeed','maxAngSpeed','sprintSpeed','maxClimbSpeed','aimingMoveSpeed','aimSpeed','jumpVertSpeed','moveType','hasSniperView','cameraOffset','useRotateAnglesInLean','rotateAnglesInLean','collisionRadius','collisionRadiusForLadder','speedCollisionHardness','ecsTemplate','subclass']);
  for (const n of listed) assert.ok(verified.has(n), 'unverified infantry_unit group name: ' + n);
});

check('Global BLK catalogue stays reachable from the panel categories and carries both languages', () => {
  const indexSrc = fs.readFileSync(path.join(rootDir, 'server/index.ts'), 'utf8');
  const start = indexSrc.indexOf('const GLOBAL_BLK_CATALOG');
  const end = indexSrc.indexOf('\n];', start);
  assert.ok(start > 0 && end > start, 'Could not locate GLOBAL_BLK_CATALOG');
  const block = indexSrc.slice(start, end);
  const categories = new Set([...block.matchAll(/category: '([a-z_]+)'/g)].map((m) => m[1]));
  assert.ok(categories.has('infantry_templates'), 'infantry ECS templates must be offered for editing');
  for (const category of categories) {
    assert.ok(appJs.includes("'" + category + "'"), 'panel global page is missing category ' + category);
  }
  for (const entry of block.split(/\n  \{ pack:/).slice(1)) {
    for (const field of ['titleZh', 'titleEn', 'descZh', 'descEn']) {
      assert.ok(entry.includes(field + ':'), 'catalogue entry without ' + field);
    }
  }
});

// 6. Hardening & regression checks (i18n EN parity, BLK/VROMFS bounds, server routes, Quick Tuning, GUI patches)
check('CONTEXT_PARAM_META has 100% EN coverage and deduplicated i18n.js matches TS exports', () => {
  const missingEn = i18nMod.CONTEXT_PARAM_META.filter((r) => !(r.enZh || r.enEffect));
  assert.equal(missingEn.length, 0, `CONTEXT_PARAM_META rules missing EN: ${missingEn.slice(0, 5).map((r) => r.name).join(', ')}`);
  assert.ok(!i18nJs.includes('const SENSOR_PARAM_META ='), 'unused duplicate SENSOR_PARAM_META must be omitted from i18n.js');
  assert.ok(!i18nJs.includes('const WEAPON_PARAM_META ='), 'unused duplicate WEAPON_PARAM_META must be omitted from i18n.js');
  const loaded = new Function(i18nJs + '\nreturn { DOMAIN_PARAM_META, DOMAIN_PARAM_META_EN };')();
  assert.deepEqual(loaded.DOMAIN_PARAM_META, i18nMod.DOMAIN_PARAM_META);
  assert.deepEqual(loaded.DOMAIN_PARAM_META_EN, i18nMod.DOMAIN_PARAM_META_EN);
  // EN describeParam must apply L1 context rules before L2 infantry_weapon dictionary
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const env = new Function(i18nJs + '\nlet lang = "en";\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const infCtxRule = i18nMod.CONTEXT_PARAM_META.find((r) => r.domains && r.domains.includes('infantry_weapon') && r.pathIncludes);
  if (infCtxRule) {
    const out = env.describeParam({ name: infCtxRule.name, pathStr: infCtxRule.pathIncludes, type: 'real' }, 'infantry_weapon');
    assert.equal(out.zh, infCtxRule.enZh || infCtxRule.zh, 'EN infantry_weapon must prefer L1 context rule over L2 dictionary');
  }
});

check('BLK/VROMFS libs: 3-component color, negative hex, depth cap, tuple validation, vromfs bounds', () => {
  const parsed = blkLibMod.parseBlkText('c:c=255, 128, 64\nneg:i=-0x10\nnan:r=1.5\n');
  const colorP = parsed.params.find((p) => p.name === 'c');
  assert.deepEqual(colorP.value, { type: 'color', value: 0xffff8040 });
  const negP = parsed.params.find((p) => p.name === 'neg');
  assert.deepEqual(negP.value, { type: 'int', value: -16 });
  // Non-finite real formatting must not emit NaN/Infinity into BLK text
  const formatted = blkLibMod.formatBlkText({ name: '', params: [{ name: 'bad', value: { type: 'real', value: Number.NaN } }], blocks: [] });
  assert.ok(!formatted.includes('NaN'), `NaN leaked into BLK text: ${formatted}`);
  // Depth limit prevents stack overflow on maliciously nested text
  const deep = 'a { '.repeat(140) + ' }'.repeat(140);
  assert.throws(() => blkLibMod.parseBlkText(deep), /nesting depth/i);
  // Binary detection matches decodeBlk (0x01..0x06)
  assert.equal(blkLibMod.isBinaryBlk(new Uint8Array([0x06, 0x00])), true);
  assert.equal(blkLibMod.isBinaryBlk(new Uint8Array([0x07, 0x00])), false);
  // Tuple validation prevents writing corrupt binary BLK
  assert.throws(() => blkLibMod.encodeBlk({
    name: '', params: [{ name: 'p', value: { type: 'point2', value: [1] } }], blocks: [],
  }, { format: 'fat' }), /requires 2/i);
  // Truncated VROMFS container throws VromfsFormatError instead of RangeError/OOB
  assert.throws(() => vromfsMod.readArchive(new Uint8Array([0x56, 0x52, 0x46, 0x78, 0x00, 0x00])), vromfsMod.VromfsFormatError);
  assert.throws(() => vromfsMod.readArchive(new Uint8Array([0x56, 0x52, 0x46, 0x53, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])), vromfsMod.VromfsFormatError);
});

check('Server safety: int32 bounds, path segment validation, and skipped-op reporting', () => {
  assert.deepEqual(indexMod.coerceSingleBlkValue('int', 2147483647), { ok: true, value: 2147483647 });
  assert.deepEqual(indexMod.coerceSingleBlkValue('int', -2147483648), { ok: true, value: -2147483648 });
  assert.equal(indexMod.coerceSingleBlkValue('int', 2147483648).ok, false, 'int32 overflow must be rejected');
  assert.equal(indexMod.coerceSingleBlkValue('int', -2147483649).ok, false, 'int32 underflow must be rejected');
  const ops = indexMod.sanitizeGenericBlkOps([
    { path: ['okBlock'], name: 'x', type: 'real', value: 1 },
    { path: ['bad::seg'], name: 'x', type: 'real', value: 1 },
    { path: ['bad/seg'], name: 'x', type: 'real', value: 1 },
    { path: ['bad\\seg'], name: 'x', type: 'real', value: 1 },
  ]);
  assert.equal(ops.length, 1, 'unsafe path segments must be rejected');
  assert.deepEqual(ops[0].path, ['okBlock']);
  // preparePatchOpsForBlkTree reports skipped ops when createBlocks is false on missing block
  const skipped = new Set();
  const root = { name: '', params: [], blocks: [] };
  const emitted = indexMod.preparePatchOpsForBlkTree(
    root,
    [{ path: ['missingBlk'], name: 'x', type: 'real', value: 1, createBlocks: false }],
    'test.blk',
    skipped,
  );
  assert.equal(emitted.length, 0);
  assert.ok([...skipped].some((s) => s.includes('test.blk') && s.includes('missingBlk')));
});

await checkAsync('HTTP routes: CSP/nosniff/cache headers, CSRF, profile prototype guard, copy mount scope, rollback', async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-http-'));
  try {
    const modDir = path.join(tmpRoot, 'mod');
    fs.mkdirSync(path.join(modDir, 'client/packs'), { recursive: true });
    const routes = new Map();
    const hooks = {};
    let stored;
    let failWrite = false;
    const ctx = {
      modDir,
      gameFolder: path.join(tmpRoot, 'game'),
      dataFolder: path.join(tmpRoot, 'data'),
      port: 27015,
      logger: { info() {}, warn() {}, error() {} },
      storage: {
        shared: () => ({
          read: () => stored,
          write: (v) => {
            if (failWrite) throw new Error('simulated disk write failure');
            stored = JSON.parse(JSON.stringify(v));
          },
        }),
      },
      hooks: {
        onDatasetsLoaded: (fn) => { hooks.datasets = fn; },
        onCataloguesReady: (fn) => { hooks.catalogues = fn; },
        onServerListening: () => {},
      },
      routes: {
        http: { register: (p, fn) => { routes.set(p, fn); } },
        matching: { register: () => {} },
      },
    };
    indexMod.default.setup(ctx);
    hooks.datasets({
      vehicles: {
        veh_a: { id: 'veh_a', unitClass: 'exp_tank', country: 'country_usa', rank: 1, value: 1000 },
        veh_b: { id: 'veh_b', unitClass: 'exp_tank', country: 'country_usa', rank: 1, value: 1000 },
      },
      battleEconomy: {},
      unitNames: { veh_a: { en: 'Tank A' }, veh_b: { en: 'Tank B' } },
    });
    hooks.catalogues({ repair: {}, battleMatchmaker: undefined });

    // 1. /panel security headers
    const panelRes = routes.get('/panel')({ method: 'GET', path: '/mods/jiabailisan.vehicle-editor/panel', query: {}, headers: {} });
    assert.equal(panelRes.status, 200);
    assert.equal(panelRes.headers['x-content-type-options'], 'nosniff');
    assert.ok(panelRes.headers['content-security-policy'].includes("default-src 'self'"));

    // 2. /assets/* immutable only when ?v= matches content hash
    const hashMatch = /assets\/app\.js\?v=([^"'\s&]+)/.exec(panelRes.body);
    assert.ok(hashMatch, 'panel HTML must include hashed app.js URL');
    const noVerRes = routes.get('/assets/*')({ method: 'GET', path: '/mods/jiabailisan.vehicle-editor/assets/app.js', query: {}, headers: {} });
    assert.equal(noVerRes.headers['cache-control'], 'no-cache');
    assert.equal(noVerRes.headers['x-content-type-options'], 'nosniff');
    const verRes = routes.get('/assets/*')({ method: 'GET', path: '/mods/jiabailisan.vehicle-editor/assets/app.js', query: { v: hashMatch[1] }, headers: {} });
    assert.ok(verRes.headers['cache-control'].includes('immutable'));

    const api = routes.get('/api/*');
    const callApi = (method, subPath, body, extraHeaders = {}) => api({
      method,
      path: '/mods/jiabailisan.vehicle-editor/api/' + subPath,
      query: {},
      headers: {
        host: '127.0.0.1:27015',
        origin: 'http://127.0.0.1:27015',
        'content-type': 'application/json',
        ...extraHeaders,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    // 3. CSRF guard rejects cross-origin or non-JSON POST
    const crossOrigin = await callApi('POST', 'profiles/create', { name: 'evil' }, { origin: 'http://evil.example' });
    assert.equal(crossOrigin.status, 403);
    const badCt = await callApi('POST', 'profiles/create', { name: 'evil' }, { 'content-type': 'text/plain' });
    assert.equal(badCt.status, 403);

    // 4. Profile prototype keys rejected cleanly (never crash or match Object.prototype)
    for (const badId of ['__proto__', 'constructor', 'prototype', 'toString']) {
      const badRes = await callApi('POST', 'profiles/switch', { profileId: badId });
      assert.equal(badRes.status, 404, `profileId ${badId} must not match Object.prototype`);
    }

    // 5. Rollback on write failure leaves in-memory store unchanged
    const okCreate = await callApi('POST', 'profiles/create', { name: 'alpha' });
    assert.equal(okCreate.status, 200);
    failWrite = true;
    const failedCreate = await callApi('POST', 'profiles/create', { name: 'should_rollback' });
    failWrite = false;
    assert.notEqual(failedCreate.status, 200);
    const listRes = await callApi('GET', 'profiles');
    const profList = JSON.parse(listRes.body);
    assert.ok(profList.profiles.some((p) => p.name === 'alpha'), 'earlier profile must persist');
    assert.ok(!profList.profiles.some((p) => p.name === 'should_rollback'), 'failed write must roll back in-memory store');

    // 6. POST /api/open-external rejects non-localhost or non-http URLs
    const badExt1 = await callApi('POST', 'open-external', { url: 'https://evil.example/' });
    assert.equal(badExt1.status, 400);
    const badExt2 = await callApi('POST', 'open-external', { url: 'file:///C:/Windows/System32/calc.exe' });
    assert.equal(badExt2.status, 400);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

check('Quick Tuning regressions: tNum blank guard, infantryAmmoCard no compounding, twin rudder, torpedo armDistance=0, passive limitsTable', () => {
  const harness = new Function(`
    let lang = 'zh';
    let selectedId = 'test_veh';
    let activeTab = 'tuning';
    let currentDetail = { id: 'test_veh', availableAcesBlks: [] };
    const draftAcesByFile = new Map();
    const draftWpcostRaw = new Map();
    const TRIGGER_ZH = { gunner0: '主炮', main: '主炮' };
    const esc = (s) => String(s ?? '');
    const paramKey = (ps, n) => (ps || '') + '::' + n;
    const valuesEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const getOrCreateAcesFileMap = (bp) => {
      const k = bp.toLowerCase();
      if (!draftAcesByFile.has(k)) draftAcesByFile.set(k, new Map());
      return draftAcesByFile.get(k);
    };
    const apiGet = async () => ({ ok: false });
    ${tuningJs}
    return {
      tNum, tSet, makeTuneCtx, infantryAmmoCard, navalPropulsionCard, ordnanceCards, weaponCards,
      tuneOrdnanceCache, draftAcesByFile, getOrCreateAcesFileMap,
      setDetail: (d) => { currentDetail = d; },
    };
  `)();

  // 1. tNum rejects blanks, null, undefined, booleans
  assert.ok(Number.isNaN(harness.tNum('')));
  assert.ok(Number.isNaN(harness.tNum('   ')));
  assert.ok(Number.isNaN(harness.tNum(null)));
  assert.ok(Number.isNaN(harness.tNum(false)));
  assert.equal(harness.tNum('0'), 0);

  // 2. infantryAmmoCard scales from stockPenK without compounding on repeated edits
  const infOv = new Map();
  const infSrc = {
    key: '__inf_bullet__', sub: 'test.blk', ov: infOv,
    params: [
      { pathStr: '', name: 'speed', type: 'real', value: 900 },
      { pathStr: 'damage/kinetic', name: 'demarrePenetrationK', type: 'real', value: 0.5 },
      { pathStr: 'hitpower', name: 'HitPower0m', type: 'point2', value: [1.0, 0] },
    ],
  };
  let card = harness.infantryAmmoCard(infSrc);
  let res = card.compute({ speed: '900', penMul: '2', dmgMul: '1' });
  for (const c of res.changes) harness.tSet(c.ctx, c.pathStr, c.name, c.type, c.value, c.repeated);
  assert.equal(infOv.get('damage/kinetic::demarrePenetrationK').value, 1.0);
  // Rebuild card: curPenMul should be 2; changing to 3 must give 0.5 * 3 = 1.5 (not 1.0 * 3 = 3.0!)
  card = harness.infantryAmmoCard(infSrc);
  assert.equal(card.fields.find((f) => f.key === 'penMul').value, '2');
  res = card.compute({ speed: '900', penMul: '3', dmgMul: '1' });
  for (const c of res.changes) harness.tSet(c.ctx, c.pathStr, c.name, c.type, c.value, c.repeated);
  assert.equal(infOv.get('damage/kinetic::demarrePenetrationK').value, 1.5);

  // 3. navalPropulsionCard updates twin rudders rudder[0] + rudder[1]
  const shipCtx = harness.makeTuneCtx({
    blkPath: 'gamedata/units/ships/twin_rudder.blk',
    params: [
      { pathStr: 'ShipPhys/engines', name: 'maxSpeed', type: 'real', value: 10 },
      { pathStr: 'ShipPhys/hydrodynamics/rudder[0]', name: 'area', type: 'real', value: 5 },
      { pathStr: 'ShipPhys/hydrodynamics/rudder[1]', name: 'area', type: 'real', value: 5 },
      { pathStr: 'ShipPhys/hydrodynamics/rudder[0]', name: 'deflection', type: 'real', value: 30 },
      { pathStr: 'ShipPhys/hydrodynamics/rudder[1]', name: 'deflection', type: 'real', value: 30 },
    ],
  });
  const navCard = harness.navalPropulsionCard(shipCtx);
  const navRes = navCard.compute({ fwd: '36', rArea: '10', rDefl: '45' });
  assert.equal(navRes.changes.filter((c) => c.name === 'area').length, 2, 'both twin rudders must update area');
  assert.equal(navRes.changes.filter((c) => c.name === 'deflection').length, 2, 'both twin rudders must update deflection');

  // 4. ordnanceCards keeps torpedo armDistance visible & revertable after setting to 0
  const torpPath = 'gamedata/weapons/torpedoes/test_torp.blk';
  harness.setDetail({ id: 'test_sub', availableAcesBlks: [torpPath] });
  const torpFile = {
    ok: true, blkPath: torpPath,
    params: [
      { pathStr: 'torpedo', name: 'maxSpeedInWater', type: 'real', value: 20 },
      { pathStr: 'torpedo', name: 'armDistance', type: 'real', value: 50 },
    ],
  };
  harness.getOrCreateAcesFileMap(torpPath).set('torpedo::armDistance', {
    path: ['torpedo'], name: 'armDistance', type: 'real', value: 0,
  });
  harness.tuneOrdnanceCache.set(torpPath, harness.makeTuneCtx(torpFile));
  const torpCard = harness.ordnanceCards(new Map())[0];
  assert.ok(torpCard.fields.some((f) => f.key === 'arm'), 'armDistance=0 must stay visible');
  assert.ok(torpCard.keys.some((k) => k.name === 'armDistance'), 'armDistance=0 must stay revertable');

  // 5. weaponCards passive limitsTable mismatch does NOT emit unsolicited changes until applyFix=true
  const tankBlk = 'gamedata/units/tankmodels/test_lt.blk';
  harness.getOrCreateAcesFileMap(tankBlk).set('commonWeapons/Weapon/limits::pitch', {
    path: ['commonWeapons', 'Weapon', 'limits'], name: 'pitch', type: 'point2', value: [-20, 30],
  });
  const tankCtx = harness.makeTuneCtx({
    blkPath: tankBlk,
    params: [
      { pathStr: 'commonWeapons/Weapon', name: 'trigger', type: 'string', value: 'gunner0' },
      { pathStr: 'commonWeapons/Weapon', name: 'blk', type: 'string', value: 'gamedata/weapons/groundmodels_weapons/120mm.blk' },
      { pathStr: 'commonWeapons/Weapon/limits', name: 'pitch', type: 'point2', value: [-10, 20] },
      { pathStr: 'commonWeapons/Weapon/limitsTable', name: 'lim1', type: 'point4', value: [-180, 180, -10, 20] },
    ],
  });
  const wCard = harness.weaponCards(tankCtx, new Map(), new Set(), null)[0];
  const initState = Object.fromEntries(wCard.fields.map((f) => [f.key, f.value]));
  const passiveRes = wCard.compute(initState);
  assert.equal(passiveRes.changes.length, 0, 'passive limitsTable mismatch must not emit pending changes on open');
  assert.equal(passiveRes.hasFix, true, 'passive mismatch must advertise sync fix');
  const fixRes = wCard.compute(initState, true);
  assert.ok(fixRes.changes.some((c) => c.name === 'lim1'), 'applyFix=true must emit limitsTable sync');
});

check('GUI patches: unit-context-menu embedded browser modal fallback & unit name URL encoding', () => {
  const ctxImp = fs.readFileSync(path.join(rootDir, 'client/gui-patches/unit-context-menu-vehicle-editor-button/replace-imports.nut'), 'utf8');
  const ctxAct = fs.readFileSync(path.join(rootDir, 'client/gui-patches/unit-context-menu-vehicle-editor-button/replace-actions.nut'), 'utf8');
  assert.ok(ctxImp.includes('browserWndActions.nut') && ctxAct.includes('open_browser_modal') && ctxAct.includes('wtoVeUseEmbeddedBrowser'));
  assert.ok(ctxAct.includes('.replace("%", "%25")') && ctxAct.includes('.replace("&", "%26")'), 'unit.name must be URL-encoded');
  const ctxFind = fs.readFileSync(path.join(rootDir, 'client/gui-patches/unit-context-menu-vehicle-editor-button/find-imports.nut'), 'utf8').trim();
  assert.ok(ctxImp.trimEnd().endsWith(ctxFind), 'unit-context-menu stock imports must stay contiguous at end of replacement');
});

if (rgIdx >= 0 && process.argv[rgIdx + 1]) {
  const gameDir = process.argv[rgIdx + 1];
  check(`Real-game GUI patches match stock gui.vromfs.bin on ${gameDir}`, () => {
    const guiPath = fs.existsSync(path.join(gameDir, 'wtoffline/stock/gui.vromfs.bin'))
      ? path.join(gameDir, 'wtoffline/stock/gui.vromfs.bin')
      : path.join(gameDir, 'gui.vromfs.bin');
    assert.ok(fs.existsSync(guiPath), 'gui.vromfs.bin not found');
    const archive = vromfsMod.readArchive(fs.readFileSync(guiPath));
    for (const patchJson of [
      'client/gui-patches/unit-context-menu-vehicle-editor-button/patch.jsonc',
    ]) {
      const fullJson = path.join(rootDir, patchJson);
      const spec = JSON.parse(fs.readFileSync(fullJson, 'utf8').replace(/^\s*\/\/.*$/gm, ''));
      for (const variant of spec.variants || []) {
        const raw = vromfsMod.getFile(archive, variant.file);
        const text = Buffer.from(raw).toString('utf8').replace(/\r\n/g, '\n');
        for (const edit of variant.edits || []) {
          const findText = fs.readFileSync(path.join(path.dirname(fullJson), edit.find), 'utf8').replace(/\r\n/g, '\n').trim();
          assert.ok(text.includes(findText), `${patchJson}: anchor ${edit.find} not found in ${variant.file}`);
        }
      }
    }
  });
}

check('External 3D Armor API: buildArmorSchemaFromTree resolves group inheritance & volumetric flags', () => {
  const tree = blkLibMod.parseBlkText(`
    model:t="t_72b"
    DamageParts {
      era_hull {
        armorClass:t="ERA_K_I"
        armorThickness:r=70.0
        hidableInViewer:b=yes
        ex_era_hull_01_dm {}
      }
      turret {
        armorClass:t="CHA_tank"
        turret_02_side_dm {
          armorThickness:r=250.0
          variableThickness:b=yes
        }
      }
    }
  `);
  const schema = indexMod.buildArmorSchemaFromTree(tree, [
    { path: ['DamageParts', 'era_hull'], name: 'armorThickness', type: 'real', value: 120 },
  ]);
  assert.equal(schema.model, 't_72b');
  assert.equal(schema.groups.length, 2);
  const era = schema.parts.find((p) => p.name === 'ex_era_hull_01_dm');
  assert.ok(era && era.effectiveParams.armorThickness === 120 && era.inheritedKeys.includes('armorThickness'));
  assert.equal(era.category, 'era');
  assert.equal(era.modified, true);
  const tur = schema.parts.find((p) => p.name === 'turret_02_side_dm');
  assert.ok(tur && tur.isVolumetric === true && tur.effectiveParams.armorThickness === 250);
});

check('Share Code codec: WTO1 encode/decode, chat-card extraction, and invalid input rejection', () => {
  const ops = Array.from({ length: 12 }, (_, i) => ({
    path: ['DamageParts', 'hull', `composite_armor_hull_0${i + 1}_dm`],
    name: 'armorThickness',
    type: 'real',
    value: 500 + i * 25,
  }));
  const sample = {
    v: 1,
    scope: 'single-vehicle',
    vehicleId: 'jp_tkx_prot',
    note: '首上强化娱乐版',
    data: { wpcost: { value: 1 }, wpcostRaw: [], aces: [{ targetBlk: 'gamedata/units/tankmodels/jp_tkx_prototype.blk', ops }] },
  };
  const { code, rawBytes, codeLength } = indexMod.encodeShareCode(sample);
  assert.ok(code.startsWith('WTO1:') && codeLength < rawBytes * 0.5, `expected compact WTO1 code: ${codeLength} vs ${rawBytes}`);
  // Extract directly from a full chat message with surrounding Chinese text
  const chatMsg = `兄弟们快试试我改的 TKX：\n【WTO改装码 · TKX】「首上强化娱乐版」\n${code}\n复制整段就能导入！`;
  const dec = indexMod.decodeShareCodeOrJson(chatMsg);
  assert.equal(dec.format, 'code');
  assert.equal(dec.payload.vehicleId, 'jp_tkx_prot');
  assert.equal(dec.payload.note, '首上强化娱乐版');
  // Raw JSON also works
  const decJson = indexMod.decodeShareCodeOrJson(JSON.stringify(sample));
  assert.equal(decJson.format, 'json');
  assert.equal(decJson.payload.vehicleId, 'jp_tkx_prot');
  // Garbage rejects cleanly
  assert.throws(() => indexMod.decodeShareCodeOrJson('WTO1:not_valid_deflate_data_at_all'));
  assert.throws(() => indexMod.decodeShareCodeOrJson('just random chat'));
});

if (rgIdx >= 0 && process.argv[rgIdx + 1]) {
  const gameDir = process.argv[rgIdx + 1];
  await checkAsync(`External 3D Armor HTTP API round-trip (GET schema + POST apply/revert) on ${gameDir}`, async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wto-ve-armor-api-'));
    try {
      const modDir = path.join(tmpRoot, 'mod');
      fs.mkdirSync(path.join(modDir, 'client/packs'), { recursive: true });
      const routes = new Map();
      const hooks = {};
      let stored;
      const ctx = {
        modDir,
        gameFolder: gameDir,
        dataFolder: path.join(tmpRoot, 'data'),
        port: 27015,
        logger: { info() {}, warn() {}, error() {} },
        storage: {
          shared: () => ({
            read: () => stored,
            write: (v) => { stored = JSON.parse(JSON.stringify(v)); },
          }),
        },
        hooks: {
          onDatasetsLoaded: (fn) => { hooks.datasets = fn; },
          onCataloguesReady: (fn) => { hooks.catalogues = fn; },
          onServerListening: () => {},
        },
        routes: {
          http: { register: (p, fn) => { routes.set(p, fn); } },
          matching: { register: () => {} },
        },
      };
      indexMod.default.setup(ctx);
      hooks.datasets({
        vehicles: [
          { name: 'ussr_t_72b', unitClass: 'exp_tank', country: 'country_ussr', rank: 7, value: 100000 },
        ],
        battleEconomy: {},
        unitNames: { ussr_t_72b: { zh: 'T-72B', en: 'T-72B' } },
      });
      hooks.catalogues({ repair: {}, battleMatchmaker: undefined });

      const api = routes.get('/api/*');
      const callArmor = (method, subPath, query = {}, body = undefined) => api({
        method,
        path: '/mods/jiabailisan.vehicle-editor/api/' + subPath,
        query,
        headers: { host: '127.0.0.1:27015', 'content-type': 'application/json' },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      // 0. GET /api/armor/vehicles returns full list with localized name
      const vListRes = await callArmor('GET', 'armor/vehicles');
      assert.equal(vListRes.status, 200);
      const vList = JSON.parse(vListRes.body);
      assert.equal(vList.ok, true);
      assert.equal(vList.vehicles[0].id, 'ussr_t_72b');
      assert.equal(vList.vehicles[0].name, 'T-72B');

      // 1. GET /api/armor/schema returns full T-72B schema & armorClasses
      const s1 = await callArmor('GET', 'armor/schema', { id: 'ussr_t_72b' });
      assert.equal(s1.status, 200, `GET armor/schema failed: ${s1.body}`);
      const j1 = JSON.parse(s1.body);
      assert.equal(j1.ok, true);
      assert.equal(j1.model, 't_72b');
      assert.ok(j1.parts.length > 100 && Object.keys(j1.armorClasses).length > 50);

      // 2. Seed a non-armor aces override via POST /api/vehicle to verify /api/armor/apply never clobbers unrelated vehicle ops
      const saveVeh = await callArmor('POST', 'vehicle', {}, {
        id: 'ussr_t_72b',
        overrides: {},
        acesPatches: [{
          targetBlk: j1.unitBlkPath,
          ops: [{ path: ['VehiclePhys', 'engine'], name: 'horsePowers', type: 'real', value: 1500 }],
        }],
      });
      assert.equal(saveVeh.status, 200, `POST vehicle failed: ${saveVeh.body}`);

      // 3. Reject non-DamageParts ops
      const badApply = await callArmor('POST', 'armor/apply', {}, {
        id: 'ussr_t_72b',
        ops: [{ path: ['VehiclePhys', 'engine'], name: 'horsePowers', type: 'real', value: 9999 }],
      });
      assert.equal(badApply.status, 400);

      // 4. Apply a real armor thickness edit via server-to-server POST (no Origin header)
      const targetPart = j1.parts.find((p) => p.path.length >= 2 && p.effectiveParams.armorThickness > 0);
      assert.ok(targetPart, 'expected an armored part in T-72B');
      const applyRes = await callArmor('POST', 'armor/apply', {}, {
        id: 'ussr_t_72b',
        ops: [{ path: targetPart.path, name: 'armorThickness', type: 'real', value: 777 }],
      });
      assert.equal(applyRes.status, 200, `POST armor/apply failed: ${applyRes.body}`);
      const applied = JSON.parse(applyRes.body);
      assert.equal(applied.ok, true);
      assert.equal(applied.appliedOps, 1);
      const updatedPart = applied.parts.find((p) => p.name === targetPart.name);
      assert.equal(updatedPart.effectiveParams.armorThickness, 777);
      assert.equal(updatedPart.modified, true);

      // Unrelated engine horsePowers op must remain untouched in store
      const savedOps = stored.vehicles.ussr_t_72b.aces[0].ops;
      assert.ok(savedOps.some((o) => o.name === 'horsePowers' && o.value === 1500), 'unrelated aces op was clobbered');
      assert.ok(savedOps.some((o) => o.name === 'armorThickness' && o.value === 777));

      // 5. Revert the armor op via unsetKeys
      const revRes = await callArmor('POST', 'armor/apply', {}, {
        id: 'ussr_t_72b',
        ops: [],
        unsetKeys: [{ path: targetPart.path, name: 'armorThickness' }],
      });
      assert.equal(revRes.status, 200, `POST armor/apply revert failed: ${revRes.body}`);
      const revData = JSON.parse(revRes.body);
      assert.equal(revData.revertedOps, 1);
      const revertedOps = stored.vehicles.ussr_t_72b.aces[0].ops;
      assert.ok(revertedOps.some((o) => o.name === 'horsePowers' && o.value === 1500), 'unrelated op lost on revert');
      assert.ok(!revertedOps.some((o) => o.name === 'armorThickness' && o.value === 777), 'armor op not reverted');

      // 6. Share-code encode -> decode preview -> import (both single-vehicle & full merge/replace)
      const encRes = await callArmor('POST', 'share-code/encode', {}, { scope: 'single', vehicleId: 'ussr_t_72b', note: '测试改装码' });
      assert.equal(encRes.status, 200);
      const enc = JSON.parse(encRes.body);
      assert.ok(enc.ok && enc.code.startsWith('WTO1:') && enc.shareCardZh.includes('测试改装码'));

      const decRes = await callArmor('POST', 'share-code/decode', {}, { text: enc.shareCardZh });
      assert.equal(decRes.status, 200);
      const dec = JSON.parse(decRes.body);
      assert.equal(dec.ok, true);
      assert.equal(dec.format, 'code');
      assert.equal(dec.scope, 'single-vehicle');
      assert.equal(dec.note, '测试改装码');
      assert.equal(dec.vehicles[0].id, 'ussr_t_72b');
      assert.equal(dec.vehicles[0].willOverwrite, true);

      // Clear store and re-import strictly from the chat share card!
      const clearRes = await callArmor('POST', 'import', {}, { vehicles: {}, mode: 'replace' });
      assert.equal(clearRes.status, 200);
      assert.equal(Object.keys(stored.vehicles).length, 0);

      const impRes = await callArmor('POST', 'import', {}, { text: enc.shareCardZh, mode: 'merge' });
      assert.equal(impRes.status, 200);
      const imp = JSON.parse(impRes.body);
      assert.equal(imp.ok, true);
      assert.equal(imp.singleVehicleId, 'ussr_t_72b');
      assert.ok(stored.vehicles.ussr_t_72b.aces[0].ops.some((o) => o.name === 'horsePowers' && o.value === 1500));
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
}

console.log(`=== Done: ${passed} checks passed ===`);
