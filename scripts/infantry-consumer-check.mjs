#!/usr/bin/env node
/**
 * Infantry consumer-evidence check (read-only).
 * Verifies, against the unpacked stock packs: (1) each infantry_weapon actual-consumer ledger
 * entry's cited game.vromfs.bin file really contains the cited code pattern at the cited line;
 * (2) the five audited BLK fields really exist in the stock aces templates. Exits 1 on any
 * mismatch. The maxDeltaAngleVertical observation is a factual log line only — it is not
 * asserted either way, because no negative claim has been proven.
 *   node scripts/infantry-consumer-check.mjs <gameFolder>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readArchive, getFile } from '../server/lib/vromfs/index.ts';
import { VehicleBlkInspector } from '../server/blk-inspector.ts';
import { formatBlkText } from '../server/lib/blk/index.ts';

const gameDir = process.argv[2] || process.env.WTO_GAME_DIR || '';
const acesDir = process.argv[3] || process.env.WTO_ACES_DIR || '';
if (!gameDir) {
  console.error('usage: node scripts/infantry-consumer-check.mjs <gameFolder> [unpackedAcesDir]');
  process.exit(2);
}
const g = (p) => path.join(gameDir, p);
const packHas = (p) => fs.existsSync(p);

const GAME = 'game.vromfs.bin_u'; // unpacked layout mirrors game.vromfs.bin contents
let gameArchive = null;
const readGameText = (relFile) => {
  const diskPath = g(path.join(GAME, relFile));
  if (packHas(diskPath)) return fs.readFileSync(diskPath, 'utf8');
  if (!gameArchive) {
    const binPath = fs.existsSync(g('wtoffline/stock/game.vromfs.bin'))
      ? g('wtoffline/stock/game.vromfs.bin')
      : g('game.vromfs.bin');
    assert.ok(fs.existsSync(binPath), 'missing game.vromfs.bin_u or game.vromfs.bin in: ' + gameDir);
    gameArchive = readArchive(fs.readFileSync(binPath));
  }
  const normalized = relFile.replace(/\\/g, '/').replace(/^\/+/, '');
  assert.ok(gameArchive.files.has(normalized), 'missing pack file in game.vromfs.bin: ' + normalized);
  return Buffer.from(getFile(gameArchive, normalized)).toString('utf8');
};

const cite = (file, lineNo, needle) => {
  const line = readGameText(file).split('\n')[lineNo - 1];
  assert.ok(line && line.includes(needle), file + ':' + lineNo + ' expected to contain ' + needle + ', got: ' + line);
};

// ledger citations (mirrors server/i18n/evidence-ledger.ts infantry entries)
cite('game/infantry/ai/ai_combat_nodes.das', 1642, 'runShootRange = combatFiringRange');
cite('game/infantry/ai/ai_combat_nodes.das', 2936, 'firingRange = float2(combatFiringRange.x');
cite('game/infantry/ai/ai_combat_nodes.das', 2716, 'agentCombatRange');
cite('game/infantry/es/walker_update.das', 8, 'shootTime');
cite('game/infantry/es/walker_update.das', 16, 'combatShootTime');
cite('game/infantry/es/human_weap_common.das', 855, 'gun__deviationInFireReady');
cite('game/infantry/es/render/human_camera_walk.das', 74, 'deg_to_rad(gun_spread__maxDeltaAngle');
cite('game/infantry/es/render/human_camera_walk.das', 76, 'projectileSpread.x');
cite('game/infantry/es/weapon_equip_state.das', 31, 'weaponHolsterTime = weapon__holsterTime');
cite('game/infantry/es/weapon_equip_state.das', 118, 'safediv(evt.dt, holsterTime)');

// Part 2: the five audited fields must exist in stock templates (read from unpacked aces dir or aces.vromfs.bin)
const acesFile = (f) => path.join(acesDir, 'templates', 'inf', f);
let inspector = null;
const acesTextCache = new Map();
const blkHas = (f, needle) => {
  if (acesDir && fs.existsSync(acesFile(f))) {
    return fs.readFileSync(acesFile(f), 'utf8').includes(needle);
  }
  if (!acesTextCache.has(f)) {
    if (!inspector) inspector = new VehicleBlkInspector(gameDir);
    const tree = inspector.readStockAcesBlkTree('templates/inf/' + f);
    assert.ok(tree, 'missing templates/inf/' + f + ' in aces.vromfs.bin');
    acesTextCache.set(f, formatBlkText(tree));
  }
  return acesTextCache.get(f).includes(needle);
};
assert.equal(blkHas('guns.blk', 'combatFiringRange'), true, 'combatFiringRange must exist in stock guns.blk');
assert.equal(blkHas('guns.blk', 'combatShootTime'), true, 'combatShootTime must exist in stock guns.blk');
assert.equal(blkHas('weapons.blk', 'gun__deviationInFireReady') || blkHas('guns.blk', 'gun__deviationInFireReady'), true, 'gun__deviationInFireReady must exist in stock templates');
assert.equal(blkHas('guns.blk', 'gun_spread__maxDeltaAngle'), true, 'gun_spread__maxDeltaAngle must exist in stock guns.blk');
assert.equal(blkHas('weapons.blk', 'weapon__holsterTime') || blkHas('guns.blk', 'weapon__holsterTime'), true, 'weapon__holsterTime must exist in stock templates');
console.log('ok: all five audited fields exist in the stock aces templates');

// Factual observation (not an assertion): whether the vertical variant appears in the audited chain
const neg = (file, needle) => readGameText(file).split('\n').some((l) => l.includes(needle));
const verticalConsumed = neg('game/infantry/es/render/human_camera_walk.das', 'gun_spread__maxDeltaAngleVertical');
console.log(verticalConsumed
  ? 'note (factual, no claim): gun_spread__maxDeltaAngleVertical appears in camera_walk too'
  : 'note (factual, no claim): gun_spread__maxDeltaAngleVertical does not appear in camera_walk');
// A real negative assertion with evidence: the two unit-unconfirmed fields must not have their
// unit words re-asserted in the panel dictionaries (label/effect keep '待确认'/'unconfirmed').
{
  const iwPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server', 'i18n', 'infantry-weapon.ts');
  const iwSrc = fs.readFileSync(iwPath, 'utf8');
  for (const n of ['combatFiringRange', 'combatShootTime']) {
    const zhStart = iwSrc.indexOf('"' + n + '": { zh:');
    const zhEnd = iwSrc.indexOf('},', zhStart);
    const enStart = iwSrc.indexOf('"' + n + '": { label:', zhEnd);
    const enEnd = iwSrc.indexOf('},', enStart);
    assert.ok(zhStart >= 0 && enStart >= 0, n + ' zh/en entries must exist');
    const zhSeg = iwSrc.slice(zhStart, zhEnd);
    const enSeg = iwSrc.slice(enStart, enEnd);
    assert.ok(zhSeg.includes('待确认'), n + ' zh text must state the unit is unconfirmed');
    assert.ok(/unconfirmed/i.test(enSeg), n + ' en text must state the unit is unconfirmed');
    const zhEffect = zhSeg.slice(zhSeg.indexOf('effect'));
    const enEffect = enSeg.slice(enSeg.indexOf('effect'));
    const bad = ['（米）', '（秒）', 'metres', 'seconds'];
    for (const b of bad) {
      assert.ok(!zhEffect.includes(b) && !enEffect.includes(b), n + ' effect must not assert unit ' + b);
    }
    assert.ok(!/\(m\)|\(s\)/.test(zhEffect + enEffect), n + ' effect must not assert unit (m)/(s)');
  }
  console.log('ok: combatFiringRange / combatShootTime panel text keeps the unit unconfirmed');
}
console.log('infantry consumer evidence: citations + stock fields + unit-unconfirmed wording verified');