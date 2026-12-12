#!/usr/bin/env node
/**
 * Swapped-gun belt regression: when a vehicle's gun is replaced, its injected ammo belts borrow the icon
 * badges (bulletsIconParam) and purchase limit (maxCount) of a vehicle that carries the gun natively, so
 * the loadout screen shows the same icons and limits instead of plain icons capped at 40.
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

check('the native ammo entry is found in stock wpcost', () => {
  const ahead = insp.findStockAmmoModification('40mm_ctc_ahead');
  assert.equal(ahead.bulletsIconParam.value, 43);
  assert.equal(ahead.maxCount.value, 573);
  assert.equal(insp.findStockAmmoModification('no_such_belt_xyz'), undefined);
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
  check('a purchasable belt gets the native icon badges and purchase limit', () => {
    assert.equal(field('40mm_ctc_ahead', 'bulletsIconParam')?.value.value, 43);
    assert.equal(field('40mm_ctc_ahead', 'maxCount')?.value.value, 573);
    assert.equal(field('40mm_ctc_ahead', 'value')?.value.value, 0, 'still free');
  });
  check('the default belt gets its icon badges and no purchase cap', () => {
    assert.equal(field('40mm_ctc_he', 'bulletsIconParam')?.value.value, 51);
    assert.equal(field('40mm_ctc_he', 'maxCount'), undefined);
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

check('a clip-fed gun (Bofors L60) gets its clip size and purchase limit', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: 'gamedata/weapons/groundModels_weapons/40mm_l60_bofors_user_cannon.blk' }]);
  assert.equal(fieldOf(wp, HOST, '40mm_bofors_l60_navy_universal', 'ammoCount')?.value.value, 8, 'clip of 8');
  assert.equal(fieldOf(wp, HOST, '40mm_bofors_l60_navy_universal', 'maxCount'), undefined, 'default belt uncapped');
  assert.equal(fieldOf(wp, HOST, '40mm_bofors_l60_navy_ap', 'maxCount')?.value.value, 5000);
  assert.equal(fieldOf(wp, HOST, '40mm_bofors_l60_navy_ap', 'ammoCount')?.value.value, 8);
});
check('a ground ATGM launcher gets its missile icon badges', () => {
  const { wp } = plan(HOST, unitBlk, [{ path: mount.path, name: 'blk', type: 'string', value: 'gamedata/weapons/groundModels_weapons/125mm_9m113_launcher_user_cannon.blk' }]);
  assert.equal(fieldOf(wp, HOST, '125mm_9m113_atgm', 'bulletsIconParam')?.value.value, 14);
});
check('an aircraft belt-fed cannon gets belt size and purchase limit', () => {
  const P = 'p-51d-5', pBlk = 'gamedata/flightmodels/p-51d-5.blk';
  const { wp } = plan(P, pBlk, [swapOp(pBlk, /gunbrowning50_m2_late/i, 'gamedata/weapons/cannonm61a1.blk')]);
  assert.equal(fieldOf(wp, P, 'M60_air_targets', 'ammoCount')?.value.value, 1000);
  assert.equal(fieldOf(wp, P, 'M60_air_targets', 'maxCount')?.value.value, 30);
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
console.log('swap-belt-check: ' + passed + ' passed');