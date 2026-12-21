#!/usr/bin/env node
/**
 * Quality lint for the option-2 acceptance (dedicated-description rate). A dedicated description
 * only counts if it is a real explanation, so this flags disguised templates on the exact fixed
 * sample the coverage script measures:
 *   - template: the same effect text reused for many different parameter names
 *   - langMix: English mode showing Chinese, or Chinese mode showing no Chinese at all
 *   - unitConflict: a label asserts a unit while the text says the unit is unconfirmed
 *   - trivial: an empty effect, or an effect that only repeats the label
 *
 * Usage: node scripts/i18n-quality-lint.mjs <gameFolder> [--json out.json] [--template-min 4]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gameFolder = process.argv[2];
if (!gameFolder) { console.error('usage: node scripts/i18n-quality-lint.mjs <gameFolder> [--json out.json]'); process.exit(2); }
const argAfter = (flag) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : undefined; };
const TEMPLATE_MIN = Number(argAfter('--template-min') || 4);
const cov = await import(path.join(rootDir, 'scripts/i18n-coverage.mjs'));
const htmlMod = await import(path.join(rootDir, 'server/panel-html.ts'));
const inspMod = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const i18nJs = htmlMod.renderPanelI18nJs();
const appJs = htmlMod.renderPanelAppJs();
const describeEnd = appJs.indexOf('function detectVehicleDomain');
const insp = new inspMod.VehicleBlkInspector(gameFolder);
const CJK = /[\u3400-\u9fff]/;
const UNIT_LABEL = /[（(]\s*(?:m|s|kg|mm|km|m\/s|km\/h|m\/s²|m\/s2|°|deg|°\/s|deg\/s|rad|hp|W|N|秒|米|度)\s*[)）]/;
const UNKNOWN = /(单位待确认|单位未知|单位未证实|unit unconfirmed|unit unknown|units unconfirmed|unconfirmed unit)/i;
const result = {};
for (const lang of ['zh', 'en']) {
  const fn = new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lang) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
  const seen = new Map();
  const recorder = (p, domain) => {
    const d = fn.describeParam(p, domain);
    if (!cov.isDataParam(p)) {
      const key = domain + '|' + String(p.pathStr || '').toLowerCase() + '|' + String(p.name || '').toLowerCase();
      let c = seen.get(key);
      if (!c) { c = { domain, name: p.name, path: p.pathStr || '', label: d.zh, effect: d.effect, rows: 0 }; seen.set(key, c); }
      c.rows++;
    }
    return d;
  };
  recorder.lang = lang;
  await cov.measureCoverage(insp, recorder);
  const byDomain = {};
  for (const c of seen.values()) (byDomain[c.domain] ||= []).push(c);
  for (const [domain, list] of Object.entries(byDomain)) {
    const byEffect = new Map();
    for (const c of list) { const k = c.effect.trim(); if (!byEffect.has(k)) byEffect.set(k, new Set()); byEffect.get(k).add(c.name.toLowerCase()); }
    const template = [...byEffect].filter(([, names]) => names.size >= TEMPLATE_MIN).map(([effect, names]) => ({ effect, names: [...names].sort(), rows: list.filter((c) => c.effect.trim() === effect).reduce((a, c) => a + c.rows, 0) })).sort((a, b) => b.rows - a.rows);
    const templated = new Set(template.map((t) => t.effect));
    const pick = (c) => ({ name: c.name, path: c.path, label: c.label, effect: c.effect, rows: c.rows });
    const langMix = list.filter((c) => lang === 'en' ? CJK.test(c.label + c.effect) : !CJK.test(c.label + c.effect)).map(pick);
    const unitConflict = list.filter((c) => UNIT_LABEL.test(c.label) && UNKNOWN.test(c.label + ' ' + c.effect)).map(pick);
    const trivial = list.filter((c) => { const e = c.effect.trim(); return e.length < 6 || e === c.label.trim(); }).map(pick);
    const flagged = new Set([...langMix, ...unitConflict, ...trivial].map((c) => c.path + '|' + c.name));
    for (const c of list) if (templated.has(c.effect.trim())) flagged.add(c.path + '|' + c.name);
    const rowsTotal = list.reduce((a, c) => a + c.rows, 0);
    const rowsFlagged = list.filter((c) => flagged.has(c.path + '|' + c.name)).reduce((a, c) => a + c.rows, 0);
    (result[lang] ||= {})[domain] = { contexts: list.length, rows: rowsTotal, flaggedContexts: flagged.size, flaggedRows: rowsFlagged, template, langMix, unitConflict, trivial };
  }
}
const out = argAfter('--json');
if (out) fs.writeFileSync(out, JSON.stringify(result, null, 2));
const strictMode = process.argv.includes('--strict');
let hardFailures = 0;
let strictFailures = 0;
for (const lang of ['zh', 'en']) {
  console.log('== ' + lang + ' ==');
  for (const [domain, r] of Object.entries(result[lang])) {
    console.log('  ' + domain.padEnd(16) + ' flagged ' + String(r.flaggedContexts).padStart(4) + '/' + String(r.contexts).padEnd(5) + ' ctx  rows ' + String(r.flaggedRows).padStart(6) + '/' + r.rows + '  template ' + r.template.length + '  langMix ' + r.langMix.length + '  unitConflict ' + r.unitConflict.length + '  trivial ' + r.trivial.length);
    hardFailures += r.langMix.length + r.unitConflict.length;
    strictFailures += r.trivial.length + r.template.length;
  }
}
if (hardFailures > 0 || (strictMode && strictFailures > 0)) {
  console.error('i18n-quality-lint failed: hardFailures=' + hardFailures + ', strictFailures=' + strictFailures);
  process.exitCode = 1;
}
