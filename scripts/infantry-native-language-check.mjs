#!/usr/bin/env node
/** Infantry native humanPhys.cpp term checks (glm-human-native-terms): formula wording, domain isolation, existence vs stock BLKs. */
import assert from 'node:assert/strict';
import { renderPanelI18nJs, renderPanelAppJs } from '../server/panel-html.ts';
import { INFANTRY_UNIT_CONTEXT_RULES } from '../server/i18n/infantry-unit.ts';
const game = process.argv[2];
const app = renderPanelAppJs();
const i18nJs = renderPanelI18nJs();
const describeEnd = app.indexOf('function detectVehicleDomain');
const build = (lg) => new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + app.slice(0, describeEnd) + '\nreturn { describeParam };')();
const zh = build('zh');
const en = build('en');
const q = (env, name, pathStr, domain) => env.describeParam({ name, pathStr, type: 'real' }, domain);
let passed = 0, failed = 0;
const check = (name, fn) => { try { fn(); passed++; console.log('  [PASS] ' + name); } catch (e) { failed++; console.error('  [FAIL] ' + name + ': ' + (e?.message || e)); process.exitCode = 1; } };
console.log('=== infantry native humanPhys term check ===');

check('stamina terms state the real formula', () => {
  const r = q(zh, 'restStaminaRestore', '', 'infantry_unit');
  assert.ok(/dt/.test(r.effect), 'must state dt formula: ' + r.effect);
  assert.ok(!/待确认/.test(r.zh), 'formula-proven term keeps no unknown marking: ' + r.zh);
  const s = q(zh, 'sprintStartStaminaLevel', '', 'infantry_unit');
  assert.ok(/不是百分比/.test(s.effect), 'threshold must be marked as resource value: ' + s.effect);
  const e1 = q(en, 'restStaminaRestore', '', 'infantry_unit');
  assert.ok(/dStamina = restStaminaRestore x dt/.test(e1.effect), e1.effect);
  const e2 = q(en, 'sprintEndStaminaLevel', '', 'infantry_unit');
  assert.ok(/not a percentage/.test(e2.effect), e2.effect);
  const d1 = q(zh, 'sprintStaminaDrain', '', 'infantry_unit');
  assert.ok(/walkSpeed/.test(d1.effect), 'drain formula must show walkSpeed factor: ' + d1.effect);
  assert.ok(!/消耗倍率/.test(d1.zh), 'drain rate must not be called a multiplier: ' + d1.zh);
});

check('climb terms state degrees and per-second speed', () => {
  const c = q(zh, 'climbAngle', '', 'infantry_unit');
  assert.ok(/\(°\)/.test(c.zh), 'climbAngle unit is degrees: ' + c.zh);
  assert.ok(!/待确认/.test(c.zh), c.zh);
  const e = q(en, 'climbAngle', '', 'infantry_unit');
  assert.ok(/\(deg\)/.test(e.zh), e.zh);
  const v = q(zh, 'climbVertAccel', '', 'infantry_unit');
  assert.ok(/m\/s²/.test(v.zh), 'accel unit claimed from formula: ' + v.zh);
});

check('rotateAngles is the body-to-aim yaw tolerance, per stance', () => {
  for (const blk of ['standState', 'crawlState', 'downedState', 'climbState', 'climbThroughState', 'climbLadderState', 'externallyControlledState']) {
    const r = q(zh, 'rotateAngles', blk, 'infantry_unit');
    assert.ok(/容限/.test(r.zh), blk + ': ' + r.zh);
    assert.ok(/EMS_ROTATE_LEFT/.test(r.effect), blk + ' must cite the rotate trigger: ' + r.effect);
    assert.ok(!/\[水平, 垂直\]/.test(r.zh), blk + ' must not claim yaw/pitch pair: ' + r.zh);
  }
  const e = q(en, 'rotateAngles', 'crawlState', 'infantry_unit');
  assert.ok(/yaw tolerance/.test(e.zh), e.zh);
  const root = q(zh, 'rotateAngles', '', 'infantry_unit');
  assert.ok(/容限/.test(root.zh), 'root entry rewritten too: ' + root.zh);
});

check('rotateSpeed cites move_to with weaponTurningSpeedMult', () => {
  const r = q(zh, 'rotateSpeed', 'crouchState', 'infantry_unit');
  assert.ok(/weaponTurningSpeedMult/.test(r.effect), r.effect);
  assert.ok(/\(°\/s\)/.test(r.zh), 'DegToRad supports deg/s: ' + r.zh);
  const e = q(en, 'rotateSpeed', 'standState', 'infantry_unit');
  assert.ok(/move_to\(walkYaw, wishShootYaw, dt, rotateSpeed x weaponTurningSpeedMult\)/.test(e.effect), e.effect);
});

check('alignSpeed is body-to-aim follow speed, not ground alignment', () => {
  const r = q(zh, 'alignSpeed', 'crawlState', 'infantry_unit');
  assert.ok(/瞄准方向/.test(r.zh), r.zh);
  const flat = r.zh + r.effect.replace(/不是贴地对齐|not ground alignment/g, '');
  assert.ok(!/贴地|地面/.test(flat), 'must not claim ground alignment: ' + r.zh + ' / ' + r.effect);
  assert.ok(/stock 0/.test(r.effect), r.effect);
  const e = q(en, 'alignSpeed', '', 'infantry_unit');
  assert.ok(/align-to-aim/.test(e.zh), e.zh);
  assert.ok(!/ground/i.test(e.zh), 'EN label must not say ground: ' + e.zh);
  assert.ok(!/ground-normal/i.test(e.effect.replace(/not ground-normal alignment/gi, '')), e.effect);
});

check('no infantry_unit rule keeps the old generic rotateAngles wording', () => {
  const bad = INFANTRY_UNIT_CONTEXT_RULES.filter((r) => r.name === 'rotateAngles' && /两个分量含义未经消费点证实/.test(r.effect));
  assert.deepEqual(bad.map((r) => r.pathIncludes), [], 'stale rotateAngles rules remain');
});

check('domain isolation: other domains untouched', () => {
  for (const r of INFANTRY_UNIT_CONTEXT_RULES.filter(r => r.name === 'rotateAngles' || r.name === 'rotateSpeed')) {
    assert.ok(!/回落根块|root block as fallback/.test(r.effect + r.enEffect), 'rotation reads local defaults, not root fallback: ' + r.pathIncludes);
  }
  assert.ok(!/EMS_ROTATE_LEFT/.test(q(zh, 'rotateAngles', 'crawlState', 'weapon').effect));
  assert.ok(!/EMS_ROTATE_LEFT/.test(q(zh, 'rotateAngles', 'crawlState', 'infantry_weapon').effect));
  assert.ok(!/不是百分比/.test(q(zh, 'sprintStartStaminaLevel', '', 'ground').effect));
});

if (game) {
  const { VehicleBlkInspector } = await import('../server/blk-inspector.ts');
  const insp = new VehicleBlkInspector(game);
  const names = ['stamina', 'restStaminaRestore', 'sprintStartStaminaLevel', 'sprintEndStaminaLevel', 'climbAngle', 'maxClimbSpeed', 'climbVertAccel', 'rotateSpeed', 'alignSpeed', 'rotateAngles'];
  const seen = new Set();
  for (const id of insp.listAcesPaths('gamedata/units/humans/').map((p) => /^gamedata\/units\/humans\/([^/]+)\.blk$/i.exec(p)).filter(Boolean).map((m) => m[1])) {
    const tree = insp.inspectAcesBlk('gamedata/units/humans/' + id + '.blk');
    if (!tree?.ok || !Array.isArray(tree.params)) continue;
    for (const p of tree.params) seen.add((p.pathStr || '') + '|' + p.name);
  }
  check('native-term names exist in stock unit BLKs', () => {
    const missing = names.filter((n) => ![...seen].some((s) => { const i = s.lastIndexOf('|'); return s.slice(i + 1) === n; }));
    assert.deepEqual(missing, [], 'names absent from stock humans: ' + missing.join(', '));
  });
}
console.log(`=== done: ${passed} passed, ${failed} failed ===`);
