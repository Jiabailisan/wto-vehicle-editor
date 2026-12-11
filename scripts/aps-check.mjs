#!/usr/bin/env node
/**
 * One-click APS regression (ground common tab): the generated block follows the stock Trophy layout,
 * mounts on a node the vehicle really has, and survives the real patch planner (and, when a WT-Offline
 * checkout is given, the launcher's own BLK patch applier) as one complete ActiveProtectionSystem block.
 *
 * Usage: node scripts/aps-check.mjs <gameFolder> [<WT-Offline checkout>]
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [game, wto] = process.argv.slice(2);
if (!game) { console.error('usage: node scripts/aps-check.mjs <gameFolder> [<WT-Offline checkout>]'); process.exit(2); }
const appJs = fs.readFileSync(path.join(rootDir, 'web/app.js'), 'utf8');
const start = appJs.indexOf('function resolveApsMountNode(');
const end = appJs.indexOf('// --- end APS one-click');
assert.ok(start > 0 && end > start, 'APS helpers present in web/app.js');
const { resolveApsMountNode, buildStandardApsOps } = new Function(appJs.slice(start, end) + '\nreturn { resolveApsMountNode, buildStandardApsOps };')();
const idx = await import(path.join(rootDir, 'server/index.ts'));
const { VehicleBlkInspector } = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const insp = new VehicleBlkInspector(game);
let passed = 0;
const check = async (name, fn) => { await fn(); passed++; console.log('  [PASS] ' + name); };

const TANK = 'us_m1_abrams';
const unitBlk = 'gamedata/units/tankmodels/' + TANK + '.blk';
const tank = insp.inspectAcesBlk(unitBlk);
assert.ok(tank.ok, 'stock tank readable');
const trophy = insp.inspectAcesBlk('gamedata/units/tankmodels/us_m1a2_sep2_abrams_trophy.blk');
assert.ok(trophy.ok, 'stock Trophy tank readable');
const mount = resolveApsMountNode(tank.params);
const ops = buildStandardApsOps(mount);
const key = (pathStr, name) => pathStr.toLowerCase().replace(/^activeprotectionsystem/, '') + '|' + name;

await check('mount node is a turret node the tank already uses', () => {
  assert.equal(mount, 'bone_turret');
  assert.equal(resolveApsMountNode([{ name: 'head', type: 'string', value: 'bone_gun', pathStr: 'commonWeapons/Weapon[0]/turret' }]), 'bone_gun');
  assert.equal(resolveApsMountNode([{ name: 'head', type: 'string', value: 'bone_mg_aa_h', pathStr: 'someOther/turret' }]), null);
});
await check('every generated field exists at the same place in the stock Trophy block', () => {
  const stock = new Set(trophy.params.filter((p) => /^activeprotectionsystem/i.test(p.pathStr)).map((p) => key(p.pathStr, p.name)));
  const missing = ops.map((o) => key(o.path.join('/'), o.name)).filter((k) => !stock.has(k));
  assert.deepEqual(missing, [], 'fields not found in the Trophy layout');
  assert.ok(ops.every((o) => o.createBlocks === true), 'every op creates its blocks');
});
await check('no generated field points at a node the tank lacks', () => {
  const nodeFields = ops.filter((o) => /node|emitter|dmpart/i.test(o.name));
  assert.ok(nodeFields.length > 0);
  assert.ok(nodeFields.every((o) => o.value === mount), 'node references use the resolved mount only');
});
await check('the real planner writes the whole block into the tank patch', async () => {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'aps-check-'));
  try {
    fs.mkdirSync(path.join(tmp, 'client/packs'), { recursive: true });
    const store = {
      version: 1, activeProfile: 'default',
      profiles: { default: { name: 'default', updatedAt: '', vehicles: {}, globals: {} } },
      settings: { privateWeapons: true, excludeModifiedFromAi: true },
      vehicles: { [TANK]: { wpcost: {}, wpcostRaw: [], aces: [{ targetBlk: unitBlk, ops }] } },
      globals: {}, baselines: {},
    };
    idx.syncClientBlkPatches(tmp, store, new Set([TANK]), insp);
    const patchFile = path.join(tmp, 'client/packs/aces.vromfs.bin', unitBlk + '.patch.jsonc');
    const doc = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
    const apsOps = doc.ops.filter((o) => (o.path || [])[0] === 'ActiveProtectionSystem');
    assert.equal(apsOps.filter((o) => o.op === 'setParam').length, ops.length, 'every APS field reaches the patch');
    if (wto) {
      const { applyBlkPatch } = await import(path.join(wto, 'packages/mods/src/blk-patch.ts'));
      const root = structuredClone(insp.readStockAcesBlkTree(unitBlk));
      assert.ok(root, 'stock tank tree readable');
      {
        applyBlkPatch(root, doc, 'aps-check');
        const aps = root.blocks.find((b) => b.name === 'ActiveProtectionSystem');
        assert.ok(aps, 'patched tank has an ActiveProtectionSystem block');
        assert.deepEqual(aps.blocks.map((b) => b.name), ['LeftModule', 'RightModule']);
        console.log('    (applied with the launcher BLK patch engine)');
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
console.log('aps-check: ' + passed + ' passed');
