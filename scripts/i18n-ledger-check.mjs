#!/usr/bin/env node
/**
 * Regression check for the i18n evidence ledger (server/i18n/evidence-ledger.ts).
 * Enforces the lead's rules:
 *  - every entry has a non-empty note, sourceFile, sourceLine and sourceRef (no 'undefined');
 *  - identity domain+path+name is unique;
 *  - an entry whose only evidence is the MOD's own display/dictionary (sourceOrigin
 *    wto-server / editor-self) may NOT be purpose- or unit-confirmed — it proves wiring only;
 *  - sourceOrigin and evidenceType are from the declared sets.
 * Exit 0 = all pass.
 */
const mod = await import(new URL('../server/i18n/index.ts', import.meta.url).href);
const L = mod.EVIDENCE_LEDGER;
const ORIGINS = new Set(['original-game', 'wto-server', 'editor-self']);
const TYPES = new Set(['game-config', 'game-script', 'client-consumption', 'dict']);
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
  const circularOnly = x.sourceOrigin !== 'original-game';
  if (circularOnly && (x.purposeConfirmed || x.unitConfirmed)) fails.push(at + ': MOD display/dict confirmed without original-game evidence');
}
console.log('ledger entries: ' + L.length + '; failures: ' + fails.length);
for (const f of fails) console.log('  FAIL ' + f);
const byOrigin = {};
for (const x of L) byOrigin[x.sourceOrigin] = (byOrigin[x.sourceOrigin] || 0) + 1;
console.log('byOrigin: ' + JSON.stringify(byOrigin));
console.log('purposeConfirmed: ' + L.filter(x => x.purposeConfirmed).length + '; unitConfirmed: ' + L.filter(x => x.unitConfirmed).length);
process.exit(fails.length === 0 ? 0 : 1);
