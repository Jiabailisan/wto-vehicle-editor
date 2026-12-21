#!/usr/bin/env node
/**
 * Standalone offline bridge for wto-armor-editor when WT-Offline / wto-vehicle-editor is not running.
 * Uses wto-vehicle-editor's zero-dep BLK inspector to read vehicle list and armor schema directly
 * from <gameFolder>/aces.vromfs.bin and char.vromfs.bin.
 *
 * Usage:
 *   node offline-schema.mjs list <gameFolder>
 *   node offline-schema.mjs schema <gameFolder> <vehId>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const parentMod = path.resolve(here, '..');
const modRoot = fs.existsSync(path.join(parentMod, 'server/blk-inspector.ts'))
  ? parentMod
  : path.resolve(here, '..', 'wto-vehicle-editor');
const { VehicleBlkInspector } = await import(path.join(modRoot, 'server/blk-inspector.ts'));
const { buildArmorSchemaFromTree } = await import(path.join(modRoot, 'server/index.ts'));

const [cmd, gameFolder, vehId] = process.argv.slice(2);
if (!cmd || !gameFolder) {
  console.error(JSON.stringify({ ok: false, error: 'USAGE' }));
  process.exit(2);
}

const insp = new VehicleBlkInspector(gameFolder);

if (cmd === 'list') {
  // List tank / ship / aircraft / helicopter units from wpcost.blk
  const root = insp.readStockPackBlkTree('char.vromfs.bin', 'config/wpcost.blk');
  if (!root) {
    console.log(JSON.stringify({ ok: false, error: 'WPCOST_UNREADABLE' }));
    process.exit(1);
  }
  const vehicles = [];
  for (const b of root.blocks) {
    const uc = b.params.find((p) => p.name === 'unitClass' && p.value.type === 'string')?.value.value;
    if (!uc || uc === 'exp_human') continue;
    const country = b.params.find((p) => p.name === 'country' && p.value.type === 'string')?.value.value || '';
    const rank = b.params.find((p) => p.name === 'rank' && (p.value.type === 'int' || p.value.type === 'real'))?.value.value || 1;
    vehicles.push({ id: b.name, name: b.name, unitClass: uc, country, rank, modified: false });
  }
  console.log(JSON.stringify({ ok: true, mode: 'standalone', vehicles }));
} else if (cmd === 'schema') {
  if (!vehId) {
    console.log(JSON.stringify({ ok: false, error: 'MISSING_ID' }));
    process.exit(1);
  }
  const blks = insp.findVehicleAcesBlks(vehId);
  const unitBlkPath = blks.find((b) => {
    const l = b.toLowerCase();
    return !l.includes('/weapons/') && !l.includes('/flightmodels/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
  }) || blks[0];
  if (!unitBlkPath) {
    console.log(JSON.stringify({ ok: false, error: 'UNIT_BLK_NOT_FOUND', id: vehId }));
    process.exit(1);
  }
  const unitTree = insp.readStockAcesBlkTree(unitBlkPath);
  if (!unitTree) {
    console.log(JSON.stringify({ ok: false, error: 'UNIT_BLK_UNREADABLE', id: vehId }));
    process.exit(1);
  }
  const schema = buildArmorSchemaFromTree(unitTree, []);
  const armorClasses = {};
  const acTree = insp.readStockAcesBlkTree('gamedata/damage_model/armor_classes.blk');
  if (acTree) {
    for (const b of acTree.blocks) {
      const entry = {};
      for (const p of b.params) {
        if ((p.value.type === 'real' || p.value.type === 'int') && typeof p.value.value === 'number') {
          if (
            p.name === 'armorQuality' || p.name === 'armorThickness' || p.name === 'armorThrough'
            || p.name === 'ricochetAngle' || p.name === 'kineticProtectionEquivalent' || p.name === 'cumulativeProtectionEquivalent'
          ) {
            entry[p.name] = p.value.value;
          }
        }
      }
      armorClasses[b.name] = entry;
    }
  }
  console.log(JSON.stringify({
    ok: true,
    mode: 'standalone',
    id: vehId,
    name: vehId,
    model: schema.model || vehId,
    unitBlkPath,
    gameFolder,
    armorClasses,
    groups: schema.groups,
    parts: schema.parts,
  }));
}
