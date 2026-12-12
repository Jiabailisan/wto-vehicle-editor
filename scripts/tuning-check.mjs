#!/usr/bin/env node
/**
 * Quick Tuning regressions on real units: the shell card opens on the main gun, the thermal card
 * scales every load tier instead of flattening them, and a merged naval ammo card names all triggers.
 * Builds the cards the way the panel does (web/tuning.js loaded with stubbed browser globals).
 *
 * Usage: node scripts/tuning-check.mjs <gameFolder>
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = process.argv[2];
if (!game) { console.error('usage: node scripts/tuning-check.mjs <gameFolder>'); process.exit(2); }
const { VehicleBlkInspector } = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const insp = new VehicleBlkInspector(game);
const src = fs.readFileSync(path.join(rootDir, 'web/tuning.js'), 'utf8');
const stubs = {
  lang: 'zh', TRIGGER_ZH: {}, esc: (s) => String(s), paramKey: (p, n) => (p || '') + '::' + n,
  valuesEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b), apiGet: () => Promise.resolve({ ok: false }),
  setDirty: () => {}, updateModSummaryBadges: () => {}, showToast: () => {}, syncDirtyPill: () => {},
  currentDetail: { id: '', unitClass: 'tank', availableAcesBlks: [] }, draftAcesByFile: new Map(),
  getOrCreateAcesFileMap: () => new Map(), selectedId: '', activeTab: 'tuning', draftWpcostRaw: new Map(),
};
const T = new Function('deps', 'var {' + Object.keys(stubs).join(',') + '} = deps;\n' + src
  + '\nreturn { airThermalCard, ammoCards, shellCards, ordnanceCards, makeTuneCtx, makeWpcostCtx, setOrd: (v) => { tuneSelectedOrdnance = v; },'
  + ' setDetail: (d) => { currentDetail = d; }, setDraft: (m) => { draftAcesByFile = m; }, setWpcost: (v) => { tuneWpcost = v; } };')(stubs);

function load(id) {
  const blks = insp.findVehicleAcesBlks(id);
  const bundle = insp.inspectVehicleBundle(id);
  assert.ok(bundle.ok, id + ' readable');
  T.setDetail({ id, unitClass: 'tank', availableAcesBlks: blks });
  T.setDraft(new Map());
  const wp = insp.inspectWpcostVehicle(id);
  T.setWpcost(wp && wp.ok ? { id, file: wp } : null);
  const unitFile = bundle.files.find((f) => { const l = f.blkPath.toLowerCase(); return !/\/weapons\/|\/fm\/|\/sensors\/|\/weaponpresets\//.test(l); });
  const fmFile = bundle.files.find((f) => /\/flightmodels\/fm\//i.test(f.blkPath));
  const weapons = new Map();
  for (const f of bundle.files) if (/\/weapons\//i.test(f.blkPath)) weapons.set(f.blkPath.toLowerCase(), T.makeTuneCtx(f));
  return { ctx: unitFile ? T.makeTuneCtx(unitFile) : null, fmCtx: fmFile ? T.makeTuneCtx(fmFile) : null, weapons };
}
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('  [PASS] ' + name); };

check('the shell card opens on the main gun, not a machine gun', () => {
  const { weapons } = load('ussr_t_72b');
  const card = T.shellCards(weapons)[0];
  assert.ok(card, 'shell card present');
  assert.match(String(card.sub), /125mm/i, 'default gun is the 125 mm cannon, got ' + card.sub);
});
check('the thermal card scales every load tier and keeps their spread', () => {
  const { fmCtx } = load('f-104a');
  const card = T.airThermalCard(fmCtx);
  const work = card.fields.find((f) => f.key === 'work');
  assert.ok(work, 'work-time field present');
  const stockMin = Number(work.stock);
  const st = Object.fromEntries(card.fields.map((f) => [f.key, f.value]));
  st.work = String(stockMin * 2);
  const { changes } = card.compute(st);
  const tiers = changes.filter((c) => c.name === 'WorkTime');
  assert.ok(tiers.length > 1, 'several tiers written');
  const stockOf = (c) => Number(fmCtx.file.params.find((p) => p.pathStr === c.pathStr && p.name === c.name).value);
  for (const c of tiers) assert.ok(Math.abs(c.value - stockOf(c) * 2) < 0.2, c.pathStr + ' doubled from stock');
  assert.ok(new Set(tiers.map((c) => c.value)).size > 1, 'tiers are not flattened to one value');
});
check('a merged naval ammo card names every trigger it covers', () => {
  const { ctx, weapons } = load('cn_destroyer_type052d');
  const cards = T.ammoCards(ctx, weapons, T.makeWpcostCtx());
  const merged = cards.filter((c) => / \+ /.test(String(c.sub)));
  for (const c of merged) {
    const n = String(c.sub).split(' + ').length;
    assert.ok(n < 2 || /…|,/.test(c.title) || !/gunner\d/.test(c.title), 'merged card title lists its triggers: ' + c.title);
  }
});
function ordCard(id, pick) {
  const blks = insp.findVehicleAcesBlks(id);
  T.setDetail({ id, unitClass: 'tank', availableAcesBlks: blks });
  T.setDraft(new Map());
  const map = new Map();
  for (const b of blks) if (/\/(rocketguns|bombguns|torpedoes|navalmodels_weapons)\//i.test(b)) { const r = insp.inspectAcesBlk(b); if (r.ok) map.set(b.toLowerCase(), T.makeTuneCtx(r)); }
  T.ordnanceCards(map);
  const target = blks.find((b) => pick.test(b));
  assert.ok(target, id + ' carries ' + pick);
  T.setOrd(target);
  const card = T.ordnanceCards(map)[0];
  assert.equal(card.sub.toLowerCase(), target.split('/').pop().toLowerCase());
  return card;
}
const edit = (card, key, value) => { const st = Object.fromEntries(card.fields.map((f) => [f.key, f.value])); st[key] = String(value); return card.compute(st).changes; };
check('bombs are listed and their explosive mass is editable', () => {
  const card = ordCard('f-4s', /\/bombguns\//i);
  assert.ok(card.fields.some((f) => f.key === 'expl'));
  const ch = edit(card, 'expl', 100);
  assert.ok(ch.some((c) => c.pathStr === 'bomb' && c.name === 'explosiveMass' && c.value === 100));
});
check('a naval missile launcher edits every belt together', () => {
  const card = ordCard('cn_destroyer_type052d', /rocket_hhq9_vls/i);
  const ch = edit(card, 'dist', 200).filter((c) => c.name === 'maxDistance');
  assert.ok(ch.length > 1, 'all belts written');
  assert.ok(ch.every((c) => /bullet\/rocket$/i.test(c.pathStr) && c.value === 200000));
});
check('a torpedo exposes speed (km/h) and range', () => {
  const card = ordCard('us_sub_tang', /\/torpedoes\//i);
  const spd = card.fields.find((f) => f.key === 'tspd');
  assert.ok(spd && card.fields.some((f) => f.key === 'trange'));
  const ch = edit(card, 'tspd', 108);
  assert.ok(ch.some((c) => c.pathStr === 'torpedo' && c.name === 'maxSpeedInWater' && Math.abs(c.value - 30) < 1e-6), '108 km/h = 30 m/s');
});
console.log('tuning-check: ' + passed + ' passed');