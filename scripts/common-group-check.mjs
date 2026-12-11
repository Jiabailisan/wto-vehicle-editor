#!/usr/bin/env node
/**
 * Common-parameter grouping regression: a group claims a field by name, so generic names (Power,
 * PitchMax, CdMin) must not pull in fields from unrelated blocks, and each group stays within its title.
 * Mirrors the group filters of renderCommonPhysView in web/app.js.
 *
 * Usage: node scripts/common-group-check.mjs <gameFolder>
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { VehicleBlkInspector } = await import(path.join(rootDir, 'server/blk-inspector.ts'));
const { COMMON_PARAM_GROUPS } = await import(path.join(rootDir, 'server/i18n/index.ts'));
const game = process.argv[2];
if (!game) { console.error('usage: node scripts/common-group-check.mjs <gameFolder>'); process.exit(2); }
const insp = new VehicleBlkInspector(game);

function claims(domain, vehicleId) {
  const bundle = insp.inspectVehicleBundle(vehicleId);
  assert.ok(bundle.ok, vehicleId + ' bundle readable');
  const out = new Map();
  for (const g of COMMON_PARAM_GROUPS[domain]) out.set(g.id, []);
  for (const file of bundle.files) {
    const isW = file.blkPath.toLowerCase().includes('/weapons/');
    for (const p of file.params) {
      const pl = (p.pathStr || '').toLowerCase();
      for (const g of COMMON_PARAM_GROUPS[domain]) {
        if (g.fileScope === 'unit' && isW) continue;
        if (g.fileScope === 'weapon' && !isW) continue;
        if (g.pathIncludes && g.pathIncludes.length && !g.pathIncludes.some((x) => pl.includes(x))) continue;
        if (g.pathExcludes && g.pathExcludes.some((x) => pl.includes(x))) continue;
        const nl = p.name.toLowerCase();
        if (g.names.some((n) => n.toLowerCase() === nl) || (g.nameContains || []).some((x) => nl.includes(x.toLowerCase()) && p.type !== 'string')) {
          out.get(g.id).push(p.name + '@' + pl);
        }
      }
    }
  }
  return out;
}
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('  [PASS] ' + name); };
const none = (list, re, what) => assert.deepEqual(list.filter((x) => re.test(x)), [], what);

const jet = claims('aircraft', 'f_15j_kai');
check('jet engine group keeps only engine fields (no extinguisher / RWR power)', () => {
  none(jet.get('ca_thrust'), /fireextinguisher|rwr|ircm/, 'foreign power fields in ca_thrust');
  assert.ok(jet.get('ca_thrust').some((x) => /^thrustmax0@/i.test(x)), 'ca_thrust still has ThrustMax0');
});
check('jet speed group holds limits only; mass/fuel and drag live in their own groups', () => {
  none(jet.get('ca_speed'), /^(emptymass|maxfuelmass0|takeoff|cdmin|wingarea|fuelconsumption|consumptionmult)|_capacity@/i, 'non-limit fields in ca_speed');
  assert.ok(jet.get('ca_mass').some((x) => /^emptymass@/i.test(x)), 'ca_mass has EmptyMass');
  assert.ok(jet.get('ca_aero').some((x) => /^cdmin@/i.test(x)), 'ca_aero has CdMin');
});
check('propeller polar drag is not filed as airframe drag', () => {
  const prop = claims('aircraft', 'p-51d-5');
  none(prop.get('ca_aero'), /propel/, 'propeller CdMin in ca_aero');
});
const heli = claims('helicopter', 'uh_1c');
check('helicopter power group excludes extinguisher, IRCM, RWR and autopilot fields', () => {
  none(heli.get('ch_power'), /fireextinguisher|ircm|rwr|autopilot/, 'foreign fields in ch_power');
  none(heli.get('ch_power'), /^(emptymass|vne|critoverload|fuelconsumption)/i, 'speed/mass fields in ch_power');
});
const ship = claims('naval', 'us_destroyer_fletcher');
check('ship group carries top speed; damage control has its own group', () => {
  assert.ok(ship.get('cn_ship').includes('maxSpeed@shipphys/engines'), 'cn_ship has ShipPhys/engines maxSpeed');
  none(ship.get('cn_ship'), /^(repairspeed|fatalbreachdrowntime|shipdamagecontrolcoeff|firedamagemult)/i, 'damage-control fields in cn_ship');
  assert.ok(ship.get('cn_damage').some((x) => /^repairspeed@/i.test(x)), 'cn_damage has repairSpeed');
});
console.log('common-group-check: ' + passed + ' passed');
