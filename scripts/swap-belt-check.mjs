#!/usr/bin/env node
/**
 * Swapped-gun belt regression: a replaced gun lists the belts a vehicle that carries it natively lists
 * (no duplicate of the default rounds), with the native icon badges for every belt and for the default
 * rounds; belts stay free and uncounted (no maxCount, so no owned/max counter or low-ammo warning);
 * a missile or bomb swapped into an aircraft slot takes its own icon.
 *
 * Usage: node scripts/swap-belt-check.mjs <gameFolder>
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = process.argv[2];
if (!game) { console.error('usage: node scripts/swap-belt-check.mjs <gameFolder>'); process.exit(2); }
const idx = await import(path.join(rootDir, 'server/index.ts'));
const { VehicleBlkInspector } = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const insp = new VehicleBlkInspector(game);
const HOST = 'jp_type_87_rcv';
const GUN = 'gamedata/weapons/groundModels_weapons/40mm_ctc_user_cannon.blk';
const unitBlk = 'gamedata/units/tankmodels/' + HOST + '.blk';
const unit = insp.inspectAcesBlk(unitBlk);
assert.ok(unit.ok, 'host readable');
const mount = unit.params.find((p) => p.name === 'blk' && /^commonWeapons\/Weapon(\[0\])?$/i.test(p.pathStr));
assert.ok(mount, 'host has a main weapon');
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('  [PASS] ' + name); };

check('the native carrier of a gun is found in stock wpcost', () => {
  const c = insp.findNativeGunCarrier('40mm_ctc_user_cannon');
  assert.ok(c, 'carrier found');
  assert.equal(c.iconParam.value, 24);
  assert.equal(c.mods.get('40mm_ctc_ahead').bulletsIconParam.value, 43);
  assert.equal(c.mods.get('40mm_ctc_ahead').maxCount, undefined, 'purchase counts are not carried');
  assert.equal(insp.findNativeGunCarrier('no_such_gun_xyz'), undefined);
});

const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'swap-belt-'));
try {
  fs.mkdirSync(path.join(tmp, 'client/packs'), { recursive: true });
  const store = {
    version: 1, activeProfile: 'default',
    profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
    settings: { privateWeapons: false, excludeModifiedFromAi: false },
    vehicles: { [HOST]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: unitBlk, ops: [{ path: mount.path, name: 'blk', type: 'string', value: GUN }] }] } },
    globals: {}, baselines: {},
  };
  idx.syncClientBlkPatches(tmp, store, new Set([HOST]), insp);
  const doc = JSON.parse(fs.readFileSync(path.join(tmp, 'client/packs/char.vromfs.bin/config/wpcost.blk.patch.jsonc'), 'utf8'));
  const field = (belt, name) => doc.ops.find((o) => o.op === 'setParam' && o.path.join('/') === HOST + '/modifications/' + belt && o.name === name);
  check('belts get the native icon badges and stay free and uncounted', () => {
    assert.equal(field('40mm_ctc_ahead', 'bulletsIconParam')?.value.value, 43);
    assert.equal(field('40mm_ctc_ahead', 'value')?.value.value, 0, 'free');
    assert.equal(field('40mm_ctc_ahead', 'maxCount'), undefined, 'no counter');
    assert.equal(field('40mm_ctc_he', 'bulletsIconParam')?.value.value, 51);
  });
  check('the default rounds get their icon badges through bulletsIconParams', () => {
    const op = doc.ops.find((o) => o.op === 'setParam' && o.path.join('/') === HOST + '/bulletsIconParams' && o.name === '40mm_ctc_user_cannon');
    assert.equal(op?.value.value, 24);
  });
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

function plan(host, unitBlkPath, ops) {
  const t = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'swap-belt-'));
  try {
    fs.mkdirSync(path.join(t, 'client/packs'), { recursive: true });
    const st = {
      version: 1, activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: false, excludeModifiedFromAi: false },
      vehicles: { [host]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: unitBlkPath, ops }] } },
      globals: {}, baselines: {},
    };
    idx.syncClientBlkPatches(t, st, new Set([host]), insp);
    const read = (rel) => { const p = path.join(t, 'client/packs', rel); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { ops: [] }; };
    return { wp: read('char.vromfs.bin/config/wpcost.blk.patch.jsonc'), unit: read('aces.vromfs.bin/' + unitBlkPath + '.patch.jsonc') };
  } finally {
    fs.rmSync(t, { recursive: true, force: true });
  }
}
const fieldOf = (doc, host, belt, name) => doc.ops.find((o) => o.op === 'setParam' && o.path.join('/') === host + '/modifications/' + belt && o.name === name);
const swapOp = (unitBlkPath, match, to) => {
  const u = insp.inspectAcesBlk(unitBlkPath);
  const p = u.params.find((x) => x.name === 'blk' && typeof x.value === 'string' && match.test(x.value));
  assert.ok(p, 'mount found in ' + unitBlkPath);
  return { path: p.path, name: 'blk', type: 'string', value: to };
};

check('a belt that only repeats the default rounds is not listed twice (57 mm AU-220M)', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: 'gamedata/weapons/groundModels_weapons/57mm_au_220m_user_cannon.blk' }]);
  assert.equal(fieldOf(wp, HOST, '57mm_ussr_AP', 'tier'), undefined, 'BR-281U belt duplicates the default rounds');
  assert.equal(fieldOf(wp, HOST, '57mm_APFSDS', 'bulletsIconParam')?.value.value, 24);
  assert.equal(fieldOf(wp, HOST, '57mm_ussr_HE', 'bulletsIconParam')?.value.value, 51);
  const icon = wp.ops.find((o) => o.path.join('/') === HOST + '/bulletsIconParams' && o.name === '57mm_au_220m_user_cannon');
  assert.equal(icon?.value.value, 43);
});
check('a clip-fed gun (Bofors L60) lists its belts without purchase counters', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: 'gamedata/weapons/groundModels_weapons/40mm_l60_bofors_user_cannon.blk' }]);
  const listed = wp.ops.filter((o) => o.name === 'tier' && /\/modifications\/40mm_bofors_l60/.test(o.path.join('/')));
  assert.ok(listed.length > 0, 'Bofors belts listed');
  assert.ok(!wp.ops.some((o) => o.name === 'maxCount' && /\/modifications\/40mm_bofors_l60/.test(o.path.join('/'))), 'no counters');
});
check('a ground ATGM launcher gets its missile icon badges', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: 'gamedata/weapons/groundModels_weapons/125mm_9m113_launcher_user_cannon.blk' }]);
  assert.equal(fieldOf(wp, HOST, '125mm_9m113_atgm', 'bulletsIconParam')?.value.value, 14);
});
check('an aircraft belt-fed cannon lists its belts without counters or badges', () => {
  const P = 'p-51d-5', pBlk = 'gamedata/flightmodels/p-51d-5.blk';
  const { wp } = plan(P, pBlk, [swapOp(pBlk, /gunbrowning50_m2_late/i, 'gamedata/weapons/cannonm61a1.blk')]);
  assert.equal(fieldOf(wp, P, 'M60_air_targets', 'value')?.value.value, 0, 'listed and free');
  assert.equal(fieldOf(wp, P, 'M60_air_targets', 'maxCount'), undefined, 'no counter');
  assert.equal(fieldOf(wp, P, 'M60_air_targets', 'bulletsIconParam'), undefined, 'belts carry no icon badges natively');
});
check('a missile swapped into an aircraft slot takes the new missile icon', () => {
  const F = 'f_16a_block_10', fBlk = 'gamedata/flightmodels/f_16a_block_10.blk';
  const op = swapOp(fBlk, /us_aim9j_sidewinder_default/i, 'gamedata/weapons/rocketGuns/us_agm_65b.blk');
  const { unit } = plan(F, fBlk, [op]);
  const presetPath = op.path.slice(0, op.path.findIndex((s) => /^weaponpreset/i.test(s)) + 1).join('/');
  const icon = unit.ops.find((o) => o.op === 'setParam' && o.name === 'iconType' && o.path.join('/') === presetPath);
  assert.equal(icon?.value.value, 'missile_air_to_uni', 'preset icon follows the AGM-65B');
  const { unit: kept } = plan(F, fBlk, [op, { path: op.path.slice(0, op.path.findIndex((s) => /^weaponpreset/i.test(s)) + 1), name: 'iconType', type: 'string', value: 'my_icon' }]);
  assert.equal(kept.ops.find((o) => o.name === 'iconType' && o.path.join('/') === presetPath)?.value.value, 'my_icon', 'a player-set icon is kept');
});
check('the replaced gun\'s belts leave the list and the new belts take their place', () => {
  // The panel swaps every mount holding the same gun, including the smoke-mod copy of commonWeapons.
  const same = unit.params.filter((p) => p.name === 'blk' && String(p.value).toLowerCase() === String(mount.value).toLowerCase());
  assert.ok(same.length > 1, 'the mod copy references the same gun');
  const { wp } = plan(HOST, unitBlk, same.map((p) => ({ path: p.path, name: 'blk', type: 'string', value: GUN })));
  const stockWp = insp.inspectWpcostVehicle(HOST);
  const order = [];
  for (const p of stockWp.params) if (p.path[0] === 'modifications' && !order.includes(p.path[1])) order.push(p.path[1]);
  const removed = wp.ops.filter((o) => o.op === 'removeBlock').map((o) => o.path[2]);
  assert.ok(removed.length > 0, 'old main-gun belts removed');
  const oldGun = String(mount.value).toLowerCase();
  const oldTree = insp.readStockAcesBlkTree(oldGun);
  const oldBelts = new Set(oldTree.blocks.filter((b) => b.blocks.some((c) => /^(bullet|rocket)$/i.test(c.name)) && b.name !== 'bullet').map((b) => b.name));
  assert.ok(removed.every((n) => oldBelts.has(n)), 'only belts of the replaced gun are removed: ' + removed.join(','));
  const anchor = order.find((m) => removed.includes(m));
  const added = wp.ops.filter((o) => o.op === 'addBlock' && o.path.join('/') === HOST + '/modifications');
  assert.ok(added.length > 0 && added.every((o) => o.before === anchor), 'new belts inserted where the old ones were');
  const firstRemove = wp.ops.findIndex((o) => o.op === 'removeBlock');
  assert.ok(wp.ops.findIndex((o) => o.op === 'addBlock') < firstRemove, 'insert before removing the anchor');
});
check('swapping only one of the mounts that share a gun removes nothing', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: GUN }]);
  assert.equal(wp.ops.filter((o) => o.op === 'removeBlock').length, 0, 'the smoke-mod copy still uses the old gun');
});
check('editing a gun without swapping it removes nothing', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'speedYaw', type: 'real', value: 50 }]);
  assert.equal(wp.ops.filter((o) => o.op === 'removeBlock').length, 0);
});
console.log('swap-belt-check: ' + passed + ' passed');