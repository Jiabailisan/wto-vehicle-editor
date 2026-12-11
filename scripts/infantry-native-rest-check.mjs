#!/usr/bin/env node
/** Infantry native rest-terms checks (glm-native-root-rest): real stock-BLK key existence + describeParam positive/negative samples. */
import assert from 'node:assert/strict';
import { renderPanelI18nJs, renderPanelAppJs } from '../server/panel-html.ts';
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
console.log('=== infantry native rest-term check ===');

// positive samples: new proven terms
check('climb geometry terms cite metres and source lines', () => {
  const r = q(zh, 'climbOnRad', '', 'infantry_unit');
  assert.ok(/\(m\)/.test(r.zh), r.zh);
  assert.ok(/1339/.test(r.effect), r.effect);
  const h = q(zh, 'climbMinHorzSize', '', 'infantry_unit');
  assert.ok(/洞口最小水平宽度/.test(h.zh), h.zh);
  const e = q(en, 'climbHorzAccel', '', 'infantry_unit');
  assert.ok(/m\/s2/.test(e.zh), e.zh);
  const t = q(zh, 'climbThroughMinVertSize', '', 'infantry_unit');
  assert.ok(/550/.test(t.effect), t.effect);
});

check('climbHorzBrake is the reverse-correction accel, not generic brake', () => {
  const r = q(zh, 'climbHorzBrake', '', 'infantry_unit');
  assert.ok(/反向加速度/.test(r.zh), r.zh);
  assert.ok(/2199/.test(r.effect), r.effect);
});

check('heightChange terms are spring-conversion inputs', () => {
  const tau = q(zh, 'heightChangeTau', '', 'infantry_unit');
  assert.ok(/\(s\)/.test(tau.zh), tau.zh);
  assert.ok(/calc_spring_k/.test(tau.effect), tau.effect);
  const k = q(zh, 'heightChangeSpringK', '', 'infantry_unit');
  assert.ok(/不是直接刚度/.test(k.effect), k.effect);
  const e = q(en, 'heightChangeTau', '', 'infantry_unit');
  assert.ok(/second-order/.test(e.effect), e.effect);
});

check('crawlSlideAngle and climbSlideAngle are degrees from cosf(DegToRad)', () => {
  for (const n of ['crawlSlideAngle', 'climbSlideAngle']) {
    const r = q(zh, n, '', 'infantry_unit');
    assert.ok(/\(°\)/.test(r.zh), r.zh);
    assert.ok(/DegToRad/.test(r.effect), r.effect);
    assert.ok(!/角度单位待确认/.test(r.zh), r.zh);
  }
  const e = q(en, 'crawlSlideAngle', '', 'infantry_unit');
  assert.ok(/\(deg\)/.test(e.zh), e.zh);
});

check('friction family cites calc_friction_mult formula', () => {
  const r = q(zh, 'frictionGroundCoeff', '', 'infantry_unit');
  assert.ok(/calc_friction_mult/.test(r.effect), r.effect);
  const m = q(zh, 'frictionThresSpdMult', '', 'infantry_unit');
  assert.ok(/frictionSpeedBase/.test(m.effect), m.effect);
  const s = q(zh, 'frictionGroundCoeffSprint', '', 'infantry_unit');
  assert.ok(/frictionByState/.test(s.effect), s.effect);
  const e = q(en, 'frictionGroundCoeff', '', 'infantry_unit');
  assert.ok(/dimensionless/.test(e.effect), e.effect);
});

check('jump speeds are m/s with integration path', () => {
  for (const n of ['jumpVertSpeed', 'sprintJumpVertSpeed', 'sprintJumpHorzSpeed']) {
    const r = q(zh, n, '', 'infantry_unit');
    assert.ok(/\(m\/s\)/.test(r.zh), r.zh);
  }
  const b = q(zh, 'beforeJumpCrouchHeight', '', 'infantry_unit');
  assert.ok(/不是米制高度/.test(b.effect), b.effect);
});

check('collision radii claim metres and stock values kept', () => {
  for (const n of ['collisionRadius', 'ccdRadius', 'walkSphereCastRadius', 'collisionRadiusForLadder']) {
    const r = q(zh, n, '', 'infantry_unit');
    assert.ok(/\(m\)/.test(r.zh), r.zh);
    assert.ok(!/单位待确认/.test(r.zh), r.zh);
  }
  const c = q(zh, 'collisionRadius', '', 'infantry_unit');
  assert.ok(/stock 0\.35/.test(c.effect), c.effect);
});

check('acceleration family claims m/s2', () => {
  for (const n of ['acceleration', 'accelerationRun', 'accelerationSprint', 'stepAccel']) {
    const r = q(zh, n, '', 'infantry_unit');
    assert.ok(/\(m\/s²\)/.test(r.zh), n + ': ' + r.zh);
  }
});

check('new climbTimeout / climbVertBrakeMaxTime entries exist', () => {
  const t = q(zh, 'climbTimeout', '', 'infantry_unit');
  assert.ok(/\(s\)/.test(t.zh) && /2224/.test(t.effect), t.zh + ' / ' + t.effect);
  const v = q(zh, 'climbVertBrakeMaxTime', '', 'infantry_unit');
  assert.ok(/3462/.test(v.effect), v.effect);
  const e = q(en, 'climbTimeout', '', 'infantry_unit');
  assert.ok(/\(s\)/.test(e.zh), e.zh);
});

check('domain isolation unchanged', () => {
  const g = q(zh, 'climbOnRad', '', 'ground');
  assert.ok(!/1339/.test(g.effect), 'ground domain must not gain infantry wording');
  const gr = q(zh, 'frictionGroundCoeff', '', 'ground');
  assert.ok(!/calc_friction_mult\(fricSpd, frictionThresSpdMult/.test(gr.effect) || !/stock 9\.8/.test(g.effect + gr.effect), 'ground friction wording must stay as-is');
});

if (game) {
  const { VehicleBlkInspector } = await import('../server/blk-inspector.ts');
  const insp = new VehicleBlkInspector(game);
  const names = ['traceCacheAdditionalSizeHorz','climbOnRad','climbCeilRad','climbPositions','climbHorzAccel','climbHorzBrake','climbMinHorzSize','climbOnMinVertSize','climbOnMinVertForwDist','climbThroughMinVertSize','climbThroughForwardDist','climbThroughPosOffset','climbSlideAngle','crawlSlideAngle','heightChangeTau','heightChangeSpringK','heightChangeDeltaClampMin','heightChangeDeltaClampMax','ladderClimbSpeed','ladderQuickMoveDownSpeedMult','jumpVertSpeed','sprintJumpHorzSpeed','sprintJumpVertSpeed','beforeJumpCrouchHeight','maxStepOverHeight','maxCrawlObstacleHeight','maxObstacleDownReach','forceDownReachDists','forceDownReachVel','stepAccel','acceleration','accelerationRun','accelerationSprint','frictionGroundCoeff','frictionGroundCoeffSprint','frictionThresSpdMult','moveStateThreshold','aimingMoveSpeed','aimSpeed','collisionRadius','collisionRadiusForLadder','ccdRadius','walkSphereCastRadius','speedCollisionHardness','sprintStopCollisionRad','climbTimeout','climbVertBrakeMaxTime'];
  const seen = new Set();
  for (const p of insp.listAcesPaths('gamedata/units/humans/')) {
    const tree = insp.inspectAcesBlk(p);
    if (!tree?.ok || !Array.isArray(tree.params)) continue;
    for (const par of tree.params) seen.add(par.name);
  }
  check('all rewritten keys exist in stock humans BLKs', () => {
    const missing = names.filter((n) => !seen.has(n));
    assert.deepEqual(missing, [], 'keys absent from stock humans: ' + missing.join(', '));
  });
}
console.log('=== done: ' + passed + ' passed, ' + failed + ' failed ===');
