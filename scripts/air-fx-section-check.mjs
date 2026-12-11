// Regression + full-census diff check for the root-level afterburnerExhaustFxType -> a_visual fix.
// Usage: node --experimental-strip-types scripts/air-fx-section-check.mjs <gameFolder>
// Production pieces: openPackFromDisk-mirrored pack IO (production lib readArchive/parseSharedNameMap/decodeBlk/parseBlkText/getFile/NAME_MAP_PATH), production flattenBlkBlock, production BlkInspector.findVehicleAcesBlks, real classifyParamSection extracted from web/app.js via vm.
import { VehicleBlkInspector, flattenBlkBlock } from '../server/blk-inspector.ts';
import { AIRCRAFT_SECTION_RULES, HELI_SECTION_RULES } from '../server/i18n/index.ts';
import { readArchive, getFile, NAME_MAP_PATH } from '../server/lib/vromfs/index.ts';
import { parseBlkText, isBinaryBlk, decodeBlk, parseSharedNameMap } from '../server/lib/blk/index.ts';
import * as fs from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const gameFolder = process.argv[2];
if (!gameFolder) { console.error('usage: node --experimental-strip-types scripts/air-fx-section-check.mjs <gameFolder>'); process.exit(2); }
const TARGET = 'afterburnerExhaustFxType';
const CONTROL = 'jetEnginePowerFullScale';
const here = path.dirname(fileURLToPath(import.meta.url));

// --- real classifyParamSection from web/app.js (after) and pre-fix semantics (override block removed from the same source) ---
const appSource = fs.readFileSync(join(here, '..', 'web', 'app.js'), 'utf8');
function extractFn(source) {
  const marker = 'function classifyParamSection(p, rules) {';
  const start = source.indexOf(marker);
  if (start < 0) throw new Error('classifyParamSection not found in web/app.js');
  let i = source.indexOf('{', start), depth = 0, end = -1;
  for (; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  return source.slice(start, end + 1);
}
const afterSrc = extractFn(appSource);
const beforeSrc = afterSrc.replace(/\n  \/\/ Aircraft root-level visual FX exact-name override[\s\S]*?\n  }\n/, '\n');
if (beforeSrc === afterSrc) throw new Error('override block not found; before/after identical');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(afterSrc + ';this.classifyAfter = classifyParamSection;', sandbox);
vm.runInContext(beforeSrc + ';this.classifyBefore = classifyParamSection;', sandbox);
const classifyAfter = sandbox.classifyAfter;
const classifyBefore = sandbox.classifyBefore;

// --- production pack IO (mirrors blk-inspector.ts openPackFromDisk using the same lib functions) ---
function openPack(packName) {
  const stockPath = join(gameFolder, 'wtoffline', 'stock', packName);
  const activePath = join(gameFolder, packName);
  const chosenPath = fs.existsSync(stockPath) ? stockPath : fs.existsSync(activePath) ? activePath : undefined;
  if (!chosenPath) throw new Error('pack not found: ' + packName);
  const archive = readArchive(fs.readFileSync(chosenPath));
  const dicts = [...archive.files.keys()].filter((p) => p.endsWith('.dict'));
  const dictionary = dicts.length === 1 ? archive.files.get(dicts[0]) : undefined;
  const sharedNames = archive.files.has(NAME_MAP_PATH)
    ? parseSharedNameMap(getFile(archive, NAME_MAP_PATH), dictionary).names
    : [];
  const lowerToActual = new Map();
  for (const key of archive.files.keys()) lowerToActual.set(key.toLowerCase(), key);
  return { archive, shared: { names: sharedNames, dictionary }, lowerToActual };
}
const aces = openPack('aces.vromfs.bin');
const charPack = openPack('char.vromfs.bin');
function readBlk(pack, blkPath) {
  const normalized = blkPath.trim().replaceAll('\\\\', '/').replace(/^\/+/, '').toLowerCase();
  const actual = pack.lowerToActual.get(normalized);
  if (!actual) return undefined;
  const raw = getFile(pack.archive, actual);
  return isBinaryBlk(raw) ? decodeBlk(raw, pack.shared) : parseBlkText(Buffer.from(raw).toString('utf8'));
}

// --- production wpcost root.blocks unitClass exact match (same read path as inspector) ---
const wpRoot = readBlk(charPack, 'config/wpcost.blk');
if (!wpRoot) throw new Error('config/wpcost.blk not found');
const wanted = new Set(['exp_fighter','exp_bomber','exp_assault','exp_helicopter']);
const units = [];
for (const b of wpRoot.blocks) {
  const uc = b.params.find((p) => p.name === 'unitClass' && p.value.type === 'string');
  if (uc && wanted.has(uc.value.value)) units.push({ id: b.name, cls: uc.value.value });
}
console.log('production wpcost air units (root.blocks exact unitClass):', units.length);

// --- production inspector for unit BLK discovery ---
const inspector = new VehicleBlkInspector(gameFolder);

// --- synthetic unit tests against the REAL extracted function ---
function test(expect, p, rules, fn) { const got = fn(p, rules); const gid = got ? got.id : 'none'; if (gid !== expect) { console.error('FAIL unit test: expected', expect, 'got', gid, 'for', JSON.stringify(p)); process.exit(1); } }
test('a_engine', {pathStr:'', name:TARGET}, AIRCRAFT_SECTION_RULES, classifyBefore);
test('a_visual', {pathStr:'', name:TARGET}, AIRCRAFT_SECTION_RULES, classifyAfter);
test('a_engine', {pathStr:'', name:CONTROL}, AIRCRAFT_SECTION_RULES, classifyAfter);
test('a_temp', {pathStr:'engine0/temperature', name:'foo'}, AIRCRAFT_SECTION_RULES, classifyAfter);
test('a_armor', {pathStr:'damageeffects', name:TARGET}, AIRCRAFT_SECTION_RULES, classifyAfter);
{ const d = classifyAfter({pathStr:'engine0/something', name:TARGET}, AIRCRAFT_SECTION_RULES); if (d.id !== 'a_engine') { console.error('FAIL: deep path moved to', d.id); process.exit(1); } }
{ const h = classifyAfter({pathStr:'', name:TARGET}, HELI_SECTION_RULES); console.log('unit tests PASS; heli root FX classifies to', h.id); }

// --- full census diff: production findVehicleAcesBlks + production flattenBlkBlock + real classify (before vs after) ---
let moved=0; const movedUnits=new Set(); const unexpected=[]; let heliTarget=0; let controlChanges=0; let paramsTotal=0;
const fmPrefix = 'gamedata/flightmodels/';
for (const u of units) {
  const isHeli = u.cls === 'exp_helicopter';
  const rules = isHeli ? HELI_SECTION_RULES : AIRCRAFT_SECTION_RULES;
  const blks = inspector.findVehicleAcesBlks(u.id).filter((p) => p.toLowerCase().startsWith(fmPrefix));
  for (const fp of blks) {
    const root = readBlk(aces, fp);
    if (!root) continue;
    const flat = flattenBlkBlock(root);
    paramsTotal += flat.params.length;
    for (const p of flat.params) {
      const bid = classifyBefore(p, rules).id;
      const aid = classifyAfter(p, rules).id;
      if (bid !== aid) {
        if (p.name === TARGET && !isHeli && !p.pathStr) { moved++; movedUnits.add(u.id); }
        else { unexpected.push({unit:u.id, path:p.pathStr+'/'+p.name, before:bid, after:aid}); }
        if (p.name === TARGET && isHeli) heliTarget++;
        if (p.name === CONTROL) controlChanges++;
      }
    }
  }
}
console.log('moved (root afterburnerExhaustFxType, fixed-wing):', moved, 'in', movedUnits.size, 'units');
console.log('unexpected section changes:', unexpected.length);
if (unexpected.length) console.log(JSON.stringify(unexpected.slice(0,10),null,1));
console.log('heli target-name changes (report-only):', heliTarget);
console.log('jetEnginePowerFullScale changes (must be 0):', controlChanges);
console.log('production-flattened params classified:', paramsTotal);
if (moved !== 565) console.error('WARNING: moved count', moved, 'differs from prior 565 (findBlks port vs production inspector discrepancy)');
if (unexpected.length || controlChanges) process.exit(1);
console.log('OK: diff is exactly the root FX field move, 0 unexpected');
