#!/usr/bin/env node
/**
 * Infantry weapon language regression: runs the real panel describeParam (ZH and EN) against
 * names from the 45 gun templates / 23 bullet BLKs resolved out of the stock packs, checks
 * ZH/EN key parity, root-vs-nested same-name negatives, and anchors that carry real evidence
 * (a .das consumer reference or a stock value range).
 *
 * Usage: node scripts/infantry-weapon-language-check.mjs <gameFolder>
 */
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const gameFolder = process.argv[2];
if (!gameFolder) { console.error('usage: node scripts/infantry-weapon-language-check.mjs <gameFolder>'); process.exit(2); }
const fail = (msg) => { console.error('  [FAIL] ' + msg); process.exitCode = 1; };
const { renderPanelI18nJs, renderPanelAppJs } = await import(path.join(rootDir, 'server/panel-html.ts'));
const inspMod = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const idx = await import(path.join(rootDir, 'server/index.ts'));
const i18nJs = renderPanelI18nJs();
const appJs = renderPanelAppJs();
const end = appJs.indexOf('function detectVehicleDomain');
const build = (lang) => {
  const fn = new Function(i18nJs + '; let lang = ' + JSON.stringify(lang) + '; ' + appJs.slice(0, end) + '; return { describeParam };')();
  return (p, domain = 'infantry_weapon') => fn.describeParam(p, domain);
};
const zh = build('zh');
const en = build('en');
const insp = new inspMod.VehicleBlkInspector(gameFolder);
if (!insp.isPackAvailable('aces.vromfs.bin')) fail('aces pack not readable from ' + gameFolder);

// 1. Real resolver output: every sample unit resolves and its gun template carries the editable fields.
let resolved = 0, gunParamsSeen = 0, bulletSeen = 0;
for (const id of ['ak_12', 'asm_val', 'm4a1', 'pp_19_bizon', 'svd_m']) {
  const r = insp.resolveInfantryWeapon(id);
  if (!r.ok) fail('resolveInfantryWeapon failed for ' + id + ': ' + r.error);
  else {
    resolved++;
    const g = insp.inspectTemplateBlock(r.gunTemplateFile, r.gunTemplate);
    if (!g.ok) fail('gun template inspect failed for ' + id + ': ' + g.error);
    else {
      const names = new Set(g.params.map((p) => p.name));
      for (const need of ['gun__shotFreq', 'gun__reloadTime', 'weapon__equipTime']) if (!names.has(need)) fail(id + ' gun template missing ' + need);
      gunParamsSeen += g.params.length;
    }
    for (const b of r.shells || []) {
      const bt = insp.inspectAcesBlk(b);
      if (bt.ok && bt.params.some((p) => p.name === 'mass')) bulletSeen++;
    }
  }
}
if (resolved < 5) fail('expected 5 sample units to resolve, got ' + resolved);
if (bulletSeen < 1) fail('no resolved bullet BLK carried a root mass parameter');

// 2. Same-name different-role negatives: root gun field vs nested deviation-preset field vs unit-domain meaning.
const rootShot = zh({ name: 'gun__shotFreq', pathStr: '', type: 'real' });
const nestedDev = zh({ name: 'gun_deviation__shotTau', pathStr: 'pistol_deviation_preset', type: 'real' });
if (rootShot.zh === nestedDev.zh) fail('root/nested same-name texts must differ: ' + rootShot.zh);
const massInf = zh({ name: 'mass', pathStr: '', type: 'real' });
const massWeapon = zh({ name: 'mass', pathStr: 'bullet', type: 'real' }, 'weapon');
if (!massInf.effect.includes('弹头') && !massInf.effect.includes('弹丸')) fail('infantry mass must describe the bullet, got: ' + massInf.effect);
if (massInf.effect === massWeapon.effect) fail('infantry_weapon mass must stay isolated from vehicle weapon domain: ' + massInf.effect);

// 3. ZH/EN parity on the same names (both languages answer, not empty).
for (const n of ['gun__shotFreq', 'gun__reloadTime', 'combatFiringRange', 'combatShootTime', 'gun_deviation__shotTau', 'mass', 'cartridgeMass', 'HitPower0m']) {
  const a = zh({ name: n, pathStr: '', type: 'real' });
  const b = en({ name: n, pathStr: '', type: 'real' });
  if (!a.zh || !a.effect) fail('ZH missing for ' + n);
  if (!b.zh || !b.effect) fail('EN missing for ' + n);
}

// 4. Evidence anchors: consumer references or stock ranges survive in the text.
const anchors = [
  ['weapon__equipTime', 'weapon_equip_state.das'],
  ['gun__reloadTime', 'human_reload.das'],
  ['gun__recoilAmount', 'gun_human_recoil.das'],
  ['gun__sightsDistance', 'human_camera_walk.das'],
  ['combatFiringRange', 'ai_combat_nodes.das'],
  ['combatShootTime', 'walker_update.das'],
  ['shell__explosionTimer', 'grenade_thrower.das'],
];
for (const [n, ref] of anchors) {
  const a = zh({ name: n, pathStr: '', type: 'real' });
  if (!a.effect.includes(ref)) fail(n + ' ZH effect lost the consumer reference ' + ref + ': ' + a.effect);
  const b = en({ name: n, pathStr: '', type: 'real' });
  if (!b.effect.includes(ref)) fail(n + ' EN effect lost the consumer reference ' + ref + ': ' + b.effect);
}
const rangeAnchors = [['gun__shotFreq', '0.85'], ['mass', '0.0034'], ['effectiveDistance', '100'], ['gun__sightsDistance', '0.05']];
for (const [n, frag] of rangeAnchors) {
  const a = zh({ name: n, pathStr: '', type: 'real' });
  if (!a.effect.includes(frag)) fail(n + ' ZH lost the stock range anchor ' + frag + ': ' + a.effect);
}

// 5. Unknown-unit honesty: fields with no consumer evidence keep an explicit pending marker instead of a fake unit.
for (const n of ['combatFiringRange', 'HitPower0m']) {
  const a = zh({ name: n, pathStr: '', type: 'real' });
  if (!a.effect.includes('待实机确认')) fail(n + ' must keep an explicit pending marker: ' + a.effect);
}

// 6. Root-only allowlist negative: nested copies of allowlisted names are not served as editable root fields.
const filterInfantryGunParams = idx.filterInfantryGunParams;
const fake = [{ name: 'gun__shotFreq', pathStr: 'nested/preset' }];
if (filterInfantryGunParams(fake).length !== 0) fail('filterInfantryGunParams must drop nested copies of allowlisted names');


// Native interpolation coordinates and angle assignments prove roles, not units.
for (const n of ["relPos", "gun__zeroingAngle", "gun__launchVerticalAngle", "additionalVertAngle"]) {
  const a = zh({ name: n, pathStr: "", type: "real" });
  const b = en({ name: n, pathStr: "", type: "real" });
  if (!a.zh.includes("待确认") || !/unconfirmed/i.test(b.zh)) fail(n + " must not infer a unit from an assignment alone");
  if (/（秒）|（度）|（弧度）/.test(a.zh) || /[(](s|deg|rad|radians)[)]/i.test(b.zh)) fail(n + " asserts an unproven unit in its label");
}

// 7. mass: the only .das consumer of the bullet mass key is the shot demonstration
//    (game/client/shell_demonstration.das:493 datablock_getReal feeding the display struct).
//    Ballistics/penetration/recoil consumption is native and unproven, so the text must keep
//    the display-only consumer evidence AND the verify marker, and must not claim scaling.
{
  const a = zh({ name: 'mass', pathStr: '', type: 'real' });
  const b = en({ name: 'mass', pathStr: '', type: 'real' });
  if (!a.effect.includes('shell_demonstration.das')) fail('mass ZH lost the display consumer evidence: ' + a.effect);
  if (!a.effect.includes('实机验证')) fail('mass ZH lost the verify marker: ' + a.effect);
  if (!b.effect.includes('verify in game')) fail('mass EN lost the verify marker: ' + b.effect);
  if (b.effect.includes('scales penetration') || b.effect.includes('increases penetration') || b.effect.includes('increases recoil')) fail('mass must not claim penetration/recoil scaling');
}

console.log(process.exitCode ? 'infantry-weapon-language-check FAILED' : '  [PASS] infantry-weapon-language-check: ' + resolved + ' units resolved, parity + evidence anchors verified');
