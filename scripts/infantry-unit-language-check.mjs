#!/usr/bin/env node
/** Infantry-unit language checks (glm-infantry-unit-finish): scoped positive, cross-domain negative, existence against stock BLKs. */
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderPanelI18nJs, renderPanelAppJs } from '../server/panel-html.ts';
import { INFANTRY_UNIT_CONTEXT_RULES } from '../server/i18n/infantry-unit.ts';
import { CONTEXT_PARAM_META } from '../server/i18n/index.ts';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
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
console.log('=== infantry-unit language check ===');
check('positive: stance-scoped labels', () => {
  assert.ok(q(zh, 'walkSpeed', 'crawlState', 'infantry_unit').zh.includes('匍匐步行'));
  assert.ok(q(zh, 'sprintSpeed', 'standState', 'infantry_unit').zh.includes('站立冲刺'));
  assert.ok(q(zh, 'rotateAngles', 'climbLadderState', 'infantry_unit').zh.includes('爬梯'));
  assert.ok(q(zh, 'holsterTime', 'weapons/grenade', 'infantry_unit').zh.includes('投掷物'));
  assert.ok(q(zh, 'detectionHeight', 'cockpit', 'infantry_unit').zh.includes('头部'));
  assert.ok(q(zh, 'armorThickness', 'DamageParts/steel/body_dm', 'infantry_unit').zh.includes('钢体'));
});
check('negative: other domains are not hijacked', () => {
  assert.ok(!/匍匐步行/.test(q(zh, 'walkSpeed', 'crawlState', 'weapon').zh));
  assert.ok(!/匍匐步行/.test(q(zh, 'walkSpeed', 'crawlState', 'infantry_weapon').zh));
  assert.ok(!/头部可见性/.test(q(zh, 'detectionHeight', 'cockpit', 'sensor').zh));
  assert.ok(!/投掷物收起时间/.test(q(zh, 'holsterTime', 'weapons/grenade', 'weapon').zh));
  assert.ok(!/匍匐步行/.test(q(zh, 'walkSpeed', 'crawlState', 'ground').zh));
});
check('EN side answers the same scoped fields', () => {
  assert.ok(/Prone walk speed/.test(q(en, 'walkSpeed', 'crawlState', 'infantry_unit').zh));
  assert.ok(/Thrown weapon/.test(q(en, 'holsterTime', 'weapons/grenade', 'infantry_unit').zh), q(en,'holsterTime','weapons/grenade','infantry_unit').zh);
  assert.ok(/armour/i.test(q(en, 'armorThickness', 'DamageParts/steel/body_dm', 'infantry_unit').zh));
});
check('EN side answers scoped fields with real wording (not placeholder)', () => {
  const c1 = q(en, 'walkSpeed', 'crawlState', 'infantry_unit');
  assert.ok(/Prone walk speed/.test(c1.zh), c1.zh);
  assert.ok(/speed gears/.test(c1.effect), 'EN effect must state the role: ' + c1.effect);
  const c2 = q(en, 'holsterTime', 'weapons/grenade', 'infantry_unit');
  assert.ok(/Thrown weapon holster time/.test(c2.zh), c2.zh);
  assert.ok(/put the thrown weapon away/.test(c2.effect), c2.effect);
  const c3 = q(en, 'rotateAngles', 'climbLadderState', 'infantry_unit');
  assert.ok(/turn angle range/.test(c3.zh), c3.zh);
  assert.ok(!/\[yaw, pitch\]/.test(c3.zh), 'must not claim component meaning: ' + c3.zh);
  const c4 = q(en, 'armorThickness', 'DamageParts/steel/body_dm', 'infantry_unit');
  assert.ok(/unit unknown/.test(c4.zh), 'unit must be marked unknown: ' + c4.zh);
  assert.ok(!/\(mm\)/.test(c4.zh), 'no mm claim without consumer: ' + c4.zh);
  const c5 = q(en, 'detectionHeight', 'cockpit', 'infantry_unit');
  assert.ok(/unit unknown/.test(c5.zh), c5.zh);
  assert.ok(!/\(m\)/.test(c5.zh), 'no m claim without consumer: ' + c5.zh);
});
check('no context rule uses the generic placeholder wording', () => {
  for (const r of INFANTRY_UNIT_CONTEXT_RULES) {
    const tag = r.pathIncludes + '|' + r.name;
    assert.ok(!/Scoped wording/.test(r.enEffect || ''), 'placeholder enEffect in ' + tag);
    assert.ok(!/role from the real parent block/.test(r.enEffect || ''), 'placeholder tail in ' + tag);
    assert.ok(!/Scoped wording/.test(r.zh), 'placeholder zh in ' + tag);
    const uniq = new Set([r.zh, r.effect, r.enZh, r.enEffect]);
    assert.equal(uniq.size, 4, 'duplicated wording across fields in ' + tag);
  }
});
check('unit claims in labels match the unknown marking', () => {
  for (const r of INFANTRY_UNIT_CONTEXT_RULES) {
    const label = (r.enZh || '') + ' ' + (r.zh || '');
    const markedUnknown = /unit unknown|单位未知|待确认/.test(label);
    const claimsUnit = /\((?:m|mm|kg|deg|°)\)/.test(label);
    if (claimsUnit && !markedUnknown) {
      const allowed = /(?:walkSpeed|runSpeed|sprintSpeed|rotateSpeed|rotateAngles|holsterTime|equipTime|predictTime|maxGunSpd|gunLen)/.test(r.name);
      assert.ok(allowed, 'unit claimed without consumer for ' + r.pathIncludes + '|' + r.name + ': ' + label);
    }
    if (markedUnknown && claimsUnit) {
      assert.fail('unknown-marked rule still asserts a unit in ' + r.pathIncludes + '|' + r.name + ': ' + label);
    }
  }
});
check('rules registered and domain-scoped in CONTEXT_PARAM_META', () => {
  const mine = CONTEXT_PARAM_META.filter((r) => r.domains && r.domains.length === 1 && r.domains[0] === 'infantry_unit');
  assert.ok(mine.length >= 60, 'expected >= 60 infantry_unit rules, got ' + mine.length);
});
if (game) {
  const { VehicleBlkInspector } = await import('../server/blk-inspector.ts');
  const insp = new VehicleBlkInspector(game);
  const unitIds = insp.listAcesPaths('gamedata/units/humans/')
    .map((p) => /^gamedata\/units\/humans\/([^/]+)\.blk$/i.exec(p))
    .filter(Boolean)
    .map((m) => m[1]);
  const seen = new Set();
  let units = 0;
  for (const id of unitIds) {
    const tree = insp.inspectAcesBlk('gamedata/units/humans/' + id + '.blk');
    if (!tree?.ok || !Array.isArray(tree.params)) continue;
    units++;
    for (const p of tree.params) seen.add((p.pathStr || '') + '|' + p.name);
  }
  check('stock exp_human unit BLKs enumerable (existence denominator)', () => {
    assert.ok(units >= 40, 'expected >= 40 stock human units, got ' + units);
  });
  check('every context-rule name+path pair exists in stock unit BLKs', () => {
    const missing = [];
    for (const rule of INFANTRY_UNIT_CONTEXT_RULES) {
      const hit = [...seen].some((s) => {
        const idx = s.lastIndexOf('|');
        const name = s.slice(idx + 1);
        const pathPart = s.slice(0, idx);
        return name === rule.name && pathPart.includes(rule.pathIncludes);
      });
      if (!hit) missing.push(rule.pathIncludes + '|' + rule.name);
    }
    assert.deepEqual(missing, [], 'context rules not backed by stock BLKs: ' + missing.join(', '));
  });
}
console.log(`=== done: ${passed} passed, ${failed} failed ===`);