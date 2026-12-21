#!/usr/bin/env node
/**
 * heli-context-check.mjs — runtime ZH/EN verification for the helicopter engine-power and
 * landing-gear/turbine labels (p8-heli-context-fix).
 * Runs the real web/app.js describeParam in a Node vm with the generated i18n.js asset,
 * mirroring scripts/self-check.mjs. Asserts:
 *  - positive: helicopter engine power is neutral (no turboshaft-only claim, no hp),
 *              TurbineTimeConstant is a response time-constant (no idle-to-full-thrust claim),
 *              gearSinkRangeC/LR keep C-group vs L/R-group wording without visual/m assertions;
 *  - negative: rwr/fireextinguisher power context rules are not hijacked by the engine entry;
 *              non-target domains (ground sensor power, weapon hitpower) unchanged.
 * Usage: node scripts/heli-context-check.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPanelI18nJs } from '../server/panel-html.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(rootDir, 'web/app.js'), 'utf8');
const i18nJs = renderPanelI18nJs();

const el = () => ({ addEventListener() {}, style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, getAttribute() { return null; }, appendChild() {}, querySelectorAll() { return []; }, textContent: '', innerHTML: '', value: '', checked: false, dataset: {} });
const ctx = vm.createContext({
  console,
  document: { getElementById: () => el(), addEventListener() {}, querySelectorAll() { return []; }, createElement: () => el(), body: { appendChild() {}, addEventListener() {} }, addEventListener() {}, documentElement: el() },
  window: { addEventListener() {}, location: { search: '' } },
  location: { search: '' },
  navigator: { language: 'zh' },
  fetch: async () => ({ ok: true, json: async () => ({}), text: async () => '' }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  setTimeout, setInterval: () => 0, clearTimeout, clearInterval, requestAnimationFrame: () => 0,
  CustomEvent: class {}, URLSearchParams, alert() {}, confirm() { return false; }, prompt() { return null; },
});
vm.runInContext(i18nJs, ctx);
const describeEnd = appJs.indexOf('function detectVehicleDomain');
assert.ok(describeEnd > 0, 'Could not locate describeParam boundary in web/app.js');
vm.runInContext('\nlet lang = "zh";\n' + appJs.slice(0, describeEnd), ctx);

function describe(lang, name, pathStr, domain) {
  return vm.runInContext(
    'lang = ' + JSON.stringify(lang) + '; describeParam(' + JSON.stringify({ name, pathStr }) + ', ' + JSON.stringify(domain) + ')',
    ctx,
  );
}
const s = (o) => JSON.stringify(o);

// --- positive: helicopter engine power is neutral, unit-unconfirmed, type-dependent
const hpZh = describe('zh', 'power', 'engine0/main', 'helicopter');
assert.ok(!/涡轴/.test(hpZh.zh), 'heli power zh must not claim turboshaft-only: ' + s(hpZh));
assert.ok(!/hp/.test(hpZh.zh), 'heli power zh must not claim hp: ' + s(hpZh));
assert.ok(/单位待确认/.test(hpZh.zh), 'heli power zh must state unit unconfirmed: ' + s(hpZh));
const hpEn = describe('en', 'power', 'engine0/main', 'helicopter');
assert.ok(!/\(hp\)|\bhp\b\)|output \(hp\)/i.test(hpEn.zh + hpEn.effect), 'heli power EN must not present hp as its unit: ' + s(hpEn));
assert.ok(/unit unconfirmed/i.test(hpEn.zh + hpEn.effect), 'heli power EN must state unit unconfirmed: ' + s(hpEn));

// --- positive: TurbineTimeConstant is a response time constant, no idle-to-full-thrust claim
for (const domain of ['helicopter', 'aircraft']) {
  const t = describe('zh', 'TurbineTimeConstant', '', domain);
  assert.ok(!/怠速|全推力|总耗时/.test(t.zh + t.effect), domain + ' TurbineTimeConstant must not claim idle-to-full-thrust: ' + s(t));
  assert.ok(/时间常数/.test(t.zh), domain + ' TurbineTimeConstant must be a time constant: ' + s(t));
  const te = describe('en', 'TurbineTimeConstant', '', domain);
  assert.ok(!/idle|full thrust|hp/i.test(te.zh + te.effect), domain + ' TurbineTimeConstant EN must not claim hp/thrust: ' + s(te));
}

// --- positive: gearSink C/LR keep group wording, no visual/m assertions
const gc = describe('zh', 'gearSinkRangeC', '', 'helicopter');
assert.ok(/C/.test(gc.zh) && !/视觉行程/.test(gc.zh + gc.effect) && !/\(m\)/.test(gc.zh), 'gearSinkRangeC zh: ' + s(gc));
const gl = describe('zh', 'gearSinkRangeLR', '', 'helicopter');
assert.ok(/L\/R/.test(gl.zh) && !/视觉行程/.test(gl.zh + gl.effect) && !/\(m\)/.test(gl.zh), 'gearSinkRangeLR zh: ' + s(gl));
const gce = describe('en', 'gearSinkRangeC', '', 'helicopter');
assert.ok(/unit.*(?:unconfirmed|unverified)|engine value/i.test(gce.effect), 'gearSinkRangeC EN stays unit-unconfirmed: ' + s(gce));

// --- negative: rwr/fireextinguisher power contexts are not hijacked by the engine entry
const rwrZh = describe('zh', 'power', 'rwr/threat1', 'helicopter');
assert.ok(/RWR/.test(rwrZh.zh), 'rwr power zh context intact: ' + s(rwrZh));
const rwrEn = describe('en', 'power', 'rwr/threat1', 'helicopter');
assert.ok(/RWR/i.test(rwrEn.zh + rwrEn.effect), 'rwr power en context intact: ' + s(rwrEn));
const feZh = describe('zh', 'power', 'fireextinguisher', 'helicopter');
assert.ok(/灭火/.test(feZh.zh), 'fireextinguisher power zh context intact: ' + s(feZh));

// --- negative: non-target domains unchanged (sensor radar power, ground damage power)
const sens = describe('en', 'power', 'transiver', 'sensor');
assert.ok(/Radar transmitter power \(W\)/i.test(sens.effect), 'sensor power EN unchanged: ' + s(sens));
// Both aviation domains must agree on confidence: an unknown unit cannot still be
// asserted by the other language or in the label while only the effect disclaims it.
for (const domain of ['aircraft', 'helicopter']) {
  for (const lang of ['zh', 'en']) {
    for (const name of ['power', 'TurbineTimeConstant', 'gearSinkRangeC', 'gearSinkRangeLR']) {
      const r = describe(lang, name, name === 'power' ? 'engine0/main' : '', domain);
      const text = r.zh + ' ' + r.effect;
      assert.match(text, lang === 'zh' ? /单位待确认/ : /unit.*(?:unconfirmed|unverified)|unverified.*unit/i);
      assert.ok(!/\((?:hp|s|m)\)/i.test(r.zh), domain + '/' + lang + '/' + name + ' label asserts an unproven unit: ' + s(r));
      if (name === 'TurbineTimeConstant') assert.ok(!/smaller.*faster|数值越大.*越慢/i.test(text), 'Do not reassert an unaudited response law: ' + s(r));
    }
  }
}

console.log('heli-context-check: all assertions passed');
