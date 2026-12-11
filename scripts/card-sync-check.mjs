#!/usr/bin/env node
/**
 * Info-card sync regression: the client info card reads ship top speed and submarine depth from the
 * precomputed unittags.blk Shop block. These two equal a unit BLK field exactly, so a player edit of that
 * field must also rewrite the Shop value, after the AI stock clone has copied the untouched entry.
 *
 * Usage: node scripts/card-sync-check.mjs [<gameFolder>]
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const idx = await import(path.join(rootDir, 'server/index.ts'));
const game = process.argv[2];
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('  [PASS] ' + name); };

const store = (aces) => ({ vehicles: { ship_a: { aces } } });
const fake = (shop) => ({
  getUnittagsShopValue: (id, name) => shop[id + '/' + name] ?? null,
  resolveUnitBlk: (id) => 'gamedata/units/ships/' + id + '.blk',
});
const edit = (pathArr, name, value, target = 'gamedata/units/ships/ship_a.blk') => [{ targetBlk: target, ops: [{ path: pathArr, name, value }] }];

check('ship top-speed edit rewrites Shop.maxSpeed', () => {
  const ops = idx.deriveCardShopOps(store(edit(['ShipPhys', 'engines'], 'maxSpeed', 25)), ['ship_a'], new Set(), fake({ 'ship_a/maxSpeed': 18 }));
  assert.deepEqual(ops, [{ op: 'setParam', path: ['ship_a', 'Shop'], name: 'maxSpeed', value: { type: 'real', value: 25 } }]);
});
check('submarine depth edit rewrites Shop.maxDepth', () => {
  const ops = idx.deriveCardShopOps(store(edit([], 'maxSubmarineControlDepth', 120)), ['ship_a'], new Set(), fake({ 'ship_a/maxDepth': 60 }));
  assert.equal(ops.length, 1);
  assert.equal(ops[0].name, 'maxDepth');
});
check('fields outside the exact rules, other paths and other files are ignored', () => {
  const f = fake({ 'ship_a/maxSpeed': 18 });
  assert.equal(idx.deriveCardShopOps(store(edit(['ShipPhys'], 'maxSpeed', 25)), ['ship_a'], new Set(), f).length, 0);
  assert.equal(idx.deriveCardShopOps(store(edit(['ShipPhys', 'engines'], 'power', 9)), ['ship_a'], new Set(), f).length, 0);
  assert.equal(idx.deriveCardShopOps(store(edit(['ShipPhys', 'engines'], 'maxSpeed', 25, 'gamedata/weapons/x.blk')), ['ship_a'], new Set(), f).length, 0);
});
check('a Shop field the stock entry lacks is never created', () => {
  assert.equal(idx.deriveCardShopOps(store(edit(['ShipPhys', 'engines'], 'maxSpeed', 25)), ['ship_a'], new Set(), fake({})).length, 0);
});
check('vehicles outside the valid set are skipped', () => {
  assert.equal(idx.deriveCardShopOps(store(edit(['ShipPhys', 'engines'], 'maxSpeed', 25)), ['ship_a'], new Set(['other']), fake({ 'ship_a/maxSpeed': 18 })).length, 0);
});

if (game) {
  const { VehicleBlkInspector } = await import(path.join(rootDir, 'server/blk-inspector.ts'));
  const insp = new VehicleBlkInspector(game);
  const ID = 'us_destroyer_fletcher';
  check('stock Shop.maxSpeed equals ShipPhys/engines maxSpeed on a real ship', () => {
    const tree = insp.inspectAcesBlk('gamedata/units/ships/' + ID + '.blk');
    assert.ok(tree.ok, 'stock ship BLK readable');
    const p = tree.params.find((x) => x.name === 'maxSpeed' && /^shipphys\/engines$/i.test(x.pathStr));
    assert.ok(p, 'ShipPhys/engines maxSpeed present');
    assert.equal(insp.getUnittagsShopValue(ID, 'maxSpeed'), Number(p.value ?? p.displayValue ?? p.raw));
  });
  check('real planner: AI clone copies the stock entry before the player value is written', () => {
    const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'card-sync-'));
    try {
      fs.mkdirSync(path.join(tmp, 'client/packs'), { recursive: true });
      const s = {
        version: 1, activeProfile: 'default',
        profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
        settings: { privateWeapons: true, excludeModifiedFromAi: true },
        vehicles: { [ID]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: 'gamedata/units/ships/' + ID + '.blk', ops: [{ path: ['ShipPhys', 'engines'], name: 'maxSpeed', type: 'real', value: 25 }] }] } },
        globals: {}, baselines: {},
      };
      idx.syncClientBlkPatches(tmp, s, new Set([ID]), insp);
      const doc = JSON.parse(fs.readFileSync(path.join(tmp, 'client/packs/char.vromfs.bin/config/unittags.blk.patch.jsonc'), 'utf8'));
      const cloneAt = doc.ops.findIndex((o) => o.op === 'cloneBlock' && o.newName === ID + '__wto_ai');
      const setAt = doc.ops.findIndex((o) => o.op === 'setParam' && o.path.join('/') === ID + '/Shop' && o.name === 'maxSpeed');
      assert.ok(cloneAt >= 0, 'AI clone op present');
      assert.ok(setAt > cloneAt, 'player Shop value written after the clone');
      assert.equal(doc.ops[setAt].value.value, 25);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
}
console.log('card-sync-check: ' + passed + ' passed');
