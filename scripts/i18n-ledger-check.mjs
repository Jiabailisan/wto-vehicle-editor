#!/usr/bin/env node
/**
 * Regression check for the i18n evidence ledger (server/i18n/evidence-ledger.ts).
 * Enforces:
 *  - every entry has a non-empty note, sourceFile, sourceLine and sourceRef (no 'undefined');
 *  - identity domain+path+name is unique;
 *  - evidenceType is one of actual-consumer | config-observation | dict;
 *  - only 'actual-consumer' entries may be purpose/unit-confirmed — config-observation (key+type
 *    observed) and dict (mod display only) prove structure/wiring, not function or unit.
 * Exit 0 = all pass.
 */
const mod = await import(new URL('../server/i18n/index.ts', import.meta.url).href);
const L = mod.EVIDENCE_LEDGER;
const TYPES = new Set(['actual-consumer', 'config-observation', 'dict']);
const ORIGINS = new Set(['original-game', 'wto-server', 'editor-self']);
const fails = [];
const seen = new Set();
for (const [i, x] of L.entries()) {
  const at = '#' + i + ' ' + x.domain + '/' + x.path + '/' + x.name;
  if (!x.note || !String(x.note).trim() || x.note === 'undefined') fails.push(at + ': empty/undefined note');
  if (!x.sourceFile) fails.push(at + ': empty sourceFile');
  if (!x.sourceLine) fails.push(at + ': empty sourceLine');
  if (!x.sourceRef) fails.push(at + ': empty sourceRef');
  if (!ORIGINS.has(x.sourceOrigin)) fails.push(at + ': bad sourceOrigin ' + x.sourceOrigin);
  if (!TYPES.has(x.evidenceType)) fails.push(at + ': bad evidenceType ' + x.evidenceType);
  const key = x.domain + '|' + x.path + '|' + x.name;
  if (seen.has(key)) fails.push(at + ': duplicate identity');
  seen.add(key);
  if (x.evidenceType !== 'actual-consumer' && (x.purposeConfirmed || x.unitConfirmed)) fails.push(at + ': non-consumer entry confirmed (' + x.evidenceType + ')');
}
console.log('ledger entries: ' + L.length + '; failures: ' + fails.length);
for (const f of fails) console.log('  FAIL ' + f);
const byType = {};
for (const x of L) byType[x.evidenceType] = (byType[x.evidenceType] || 0) + 1;
console.log('byType: ' + JSON.stringify(byType));
console.log('purposeConfirmed: ' + L.filter(x => x.purposeConfirmed).length + '; unitConfirmed: ' + L.filter(x => x.unitConfirmed).length);
process.exit(fails.length === 0 ? 0 : 1);
