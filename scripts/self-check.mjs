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

check('HTML shell is lightweight and references cached static assets', () => {
  assert.ok(html.length < 30_000, `HTML too large: ${html.length} bytes`);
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

// 3. i18n integrity, domain isolation & tone
check('Professional tone: zero exclamation marks in param-i18n dictionaries', () => {
  const dicts = [i18nMod.PARAM_META_EXACT, i18nMod.SENSOR_PARAM_META, i18nMod.WEAPON_PARAM_META];
  const bad = [];
  for (const d of dicts) {
    for (const [k, v] of Object.entries(d)) {
      if (/[！!]/.test(v.effect || '')) bad.push(`${k}: ${v.effect}`);
    }
  }
  assert.equal(bad.length, 0, `Found exclamation marks: ${bad.slice(0, 5).join('; ')}`);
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

  // EN mode must return English without CJK
  env.setLang('en');
  const r4 = env.describeParam({ name: 'speedYaw', pathStr: 'commonWeapons/Weapon[0]', type: 'real' }, 'ground');
  assert.equal(/[\u4e00-\u9fff]/.test(r4.zh + r4.effect), false, `EN mode leaked CJK: ${JSON.stringify(r4)}`);
});

// 4. Optional real-game verification (--real-game <path>)
const rgIdx = process.argv.indexOf('--real-game');
if (rgIdx >= 0 && process.argv[rgIdx + 1]) {
  const gameDir = process.argv[rgIdx + 1];
  const insp = new inspMod.VehicleBlkInspector(gameDir);

  check(`Real-game BLK discovery on ${gameDir} (ground/naval/air shells & radars)`, () => {
    const t10 = insp.findVehicleAcesBlks('jp_type_10');
    assert.ok(t10.some((b) => b.includes('120mm_tkg_user_cannon.blk')));
    const f2a = insp.findVehicleAcesBlks('f_2a');
    assert.ok(f2a.some((b) => b.includes('sensors/')));
    const yamato = insp.findVehicleAcesBlks('jp_battleship_yamato');
    assert.ok(yamato.some((b) => b.includes('460mm_45_type_94_naval_user_cannon.blk')));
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
