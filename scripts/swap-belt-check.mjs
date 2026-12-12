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
  assert.equal(ahead.bulletsIconParam, 43);
  assert.equal(ahead.maxCount, 573);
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
console.log('swap-belt-check: ' + passed + ' passed');
