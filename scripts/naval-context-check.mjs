// naval-context-check: VM-harness runtime verification of the 5 naval context fixes (read-only; mirrors scripts/self-check.mjs harness construction).
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlMod = await import(path.join(rootDir, 'server/panel-html.ts'));
const appJs = htmlMod.renderPanelAppJs();
const i18nJs = htmlMod.renderPanelI18nJs();
const describeEnd = appJs.indexOf('function detectVehicleDomain');
assert.ok(describeEnd > 0, 'Could not locate describeParam boundary');
const snippet = i18nJs + '\nlet lang = "zh";\n' + appJs.slice(0, describeEnd) + '\nreturn { setLang: (l) => { lang = l; }, describeParam };';
const env = new Function(snippet)();
const P = (name, pathStr, type = 'real') => ({ name, pathStr, type });
let pass = 0, fail = 0;
function check(label, fn) { try { fn(); pass++; console.log('  [PASS] ' + label); } catch (e) { fail++; console.log('  [FAIL] ' + label + ': ' + e.message); } }

// Positive: 5 fixed contexts (zh)
check('ShipPhys/mass Empty -> hull base/lightship mass, no ground semantics', () => {
  const r = env.describeParam(P('Empty', 'ShipPhys/mass'), 'naval');
  assert.ok(r.zh.includes('舰体基础') || r.zh.includes('空载质量'), r.zh);
  assert.ok(!r.zh.includes('刹车') && !r.zh.includes('翻车') && !r.zh.includes('推重比'), r.zh);
});
check('wreckedParts/part mass -> wreck debris mass, no draft/stability', () => {
  const r = env.describeParam(P('mass', 'wreckedParts/part[0]'), 'naval');
  assert.ok(r.zh.includes('残骸'), r.zh);
  assert.ok(!r.zh.includes('吃水') || r.zh.includes('不影响'), r.zh);
  assert.ok(r.zh.includes('单位待确认'), r.zh);
});
check('ShipPhys/engines maxSpeed -> unit unconfirmed, no m/s->knot conversion', () => {
  const r = env.describeParam(P('maxSpeed', 'ShipPhys/engines'), 'naval');
  assert.ok(r.zh.includes('单位待确认'), r.zh);
  assert.ok(!r.zh.includes('1.94'), r.zh);
  assert.ok(!(r.zh.includes('(m/s)')), r.zh);
});
check('unitFx/event wreckages speed -> wreck ejection speed, unit unconfirmed', () => {
  const r = env.describeParam(P('speed', 'unitFx/event[14]/wreckages[0]', 'point2'), 'naval');
  assert.ok(r.zh.includes('残骸'), r.zh);
  assert.ok(r.zh.includes('单位待确认'), r.zh);
  assert.ok(!r.zh.includes('(m/s)'), r.zh);
});
check('ShipPhys/engines waterResistanceAtStopK -> stationary water resistance, not cooling water', () => {
  const r = env.describeParam(P('waterResistanceAtStopK', 'ShipPhys/engines'), 'naval');
  assert.ok(r.zh.includes('水阻'), r.zh);
  assert.ok(!r.zh.includes('冷却水'), r.zh);
});

// EN runtime parity
check('EN runtime: Empty naval wording, no brake/rollover', () => {
  env.setLang('en');
  const r = env.describeParam(P('Empty', 'ShipPhys/mass'), 'naval');
  assert.ok(/lightship|Hull base/i.test(r.zh), r.zh);
  assert.ok(!/brake|rollover/i.test(r.zh), r.zh);
  env.setLang('zh');
});

for (const [name, pathStr, labelPattern, needsUnitNote] of [
  ['Empty', 'ShipPhys/mass', /lightship|Hull base/i, true],
  ['mass', 'wreckedParts/part[0]', /wreck.*mass/i, true],
  ['maxSpeed', 'ShipPhys/engines', /top.speed limit/i, true],
  ['speed', 'unitFx/event[14]/wreckages[0]', /debris.*speed/i, true],
  ['waterResistanceAtStopK', 'ShipPhys/engines', /water.resistance/i, false],
]) {
  check('EN context parity: ' + pathStr + '/' + name, () => {
    env.setLang('en');
    try {
      const r = env.describeParam(P(name, pathStr), 'naval');
      assert.match(r.zh, labelPattern);
      if (needsUnitNote) assert.match(r.zh + ' ' + r.effect, /unit.*(?:unconfirmed|unverified)|unverified.*unit/i);
    } finally { env.setLang('zh'); }
  });
}

// Negatives: other domains / other paths keep their own wording
check('ground Empty keeps ground wording (negative)', () => {
  const r = env.describeParam(P('Empty', 'ShipPhys/mass'), 'ground');
  assert.ok(r.zh.includes('整备质量'), r.zh);
});
check('naval non-wreck unitFx speed not hijacked (negative)', () => {
  const r = env.describeParam(P('speed', 'unitFx/event[0]', 'point2'), 'naval');
  assert.ok(!(r.zh.includes('残骸') && r.zh.includes('飞散')), r.zh);
});
check('naval top-level maxFwdSpeed stays unconfirmed (negative guard)', () => {
  const r = env.describeParam(P('maxFwdSpeed', ''), 'naval');
  assert.ok(r.zh.includes('单位待确认'), r.zh);
});
check('aircraft propeller pitch unaffected (negative)', () => {
  const r = env.describeParam(P('pitch', 'Propeller0'), 'aircraft');
  assert.ok(r.zh.includes('桨距'), r.zh);
});

console.log(`Done: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
