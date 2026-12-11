/**
 * Independent evidence ledger (i18n-99-recovery).
 *
 * The automatic coverage metric (scripts/i18n-coverage.mjs) is a TEXT heuristic (anchor/unit regex):
 * the automatic-purpose description rate (自动专用描述率) vs the needs-review rate (需复核率). It is
 * NOT an evidence audit and never claims "human-confirmed".
 *
 * This ledger is the separate per-field evidence record. Identity = domain + path + name (unique).
 * Evidence is split by STRENGTH:
 *  - 'actual-consumer'   — a real consumer (a .nut script / the game's GUI) reads the field, so the
 *    function and unit are pinned by code. Only these may be purpose/unit-confirmed.
 *  - 'config-observation' — the key exists in the original config with a type + stock value. That
 *    proves STRUCTURE/TYPE only; it cannot alone prove the function or the unit, so these stay
 *    purposeConfirmed/unitConfirmed = false with a note recording what was observed.
 *  - 'dict' — the field is referenced only by this mod's own display/translation dictionary (circular);
 *    it proves wiring only, so it stays unconfirmed with an explicit pending note.
 * A reference to the MOD's own display proves only the wiring, not the game's meaning. No entry may
 * have an undefined note, and nothing is confirmed merely for lacking a unit word.
 *
 * Seed batch: high-frequency actually-consumed economy fields. Extended only as real consumers are
 * located; do not pad with un-evidenced rows, and do not chase a 42/42 "all proven" figure.
 */

export interface EvidenceEntry {
  domain: 'wpcost' | 'global' | 'infantry_weapon';
  /** Canonical block/table path qualifying the field; with domain+name this is the unique identity. */
  path: string;
  /** Canonical field name (the BLK key). */
  name: string;
  /** Where the evidence comes from. */
  sourceOrigin: 'original-game' | 'wto-server' | 'editor-self';
  /** Source file: vromfs-relative for game data, repo-relative for mod code. */
  sourceFile: string;
  /** Source line(s), as verified against the cited file. */
  sourceLine: string;
  /** Provenance ref: the vromfs archive for game data, or the git short-hash for mod code. */
  sourceRef: string;
  /** Strength of the evidence: consumer-proven, config-observed, or mod-dictionary-only. */
  evidenceType: 'actual-consumer' | 'config-observation' | 'dict';
  /** A consumer pins the field's function (only actual-consumer may set this). */
  purposeConfirmed: boolean;
  /** The measurement unit is consumer-proven, not merely absent (only actual-consumer may set this). */
  unitConfirmed: boolean;
  /** Evidence basis, unit, consumer, stock value, or what remains unconfirmed. Never undefined. */
  note: string;
}

const ref = (f: string) => f.split('/')[0];

const ac = (
  domain: EvidenceEntry['domain'], path: string, name: string,
  sourceFile: string, sourceLine: string, note: string,
): EvidenceEntry => ({ domain, path, name, sourceOrigin: 'original-game', sourceFile, sourceLine, sourceRef: ref(sourceFile), evidenceType: 'actual-consumer', purposeConfirmed: true, unitConfirmed: true, note });
const co = (
  domain: EvidenceEntry['domain'], path: string, name: string,
  sourceFile: string, sourceLine: string, note: string,
): EvidenceEntry => ({ domain, path, name, sourceOrigin: 'original-game', sourceFile, sourceLine, sourceRef: ref(sourceFile), evidenceType: 'config-observation', purposeConfirmed: false, unitConfirmed: false, note });

/** Actual-consumer with separately argued purpose/unit confirmation (never both by default). */
const acx = (
  domain: EvidenceEntry['domain'], path: string, name: string,
  sourceFile: string, sourceLine: string, opts: { purpose: boolean; unit: boolean; note: string },
): EvidenceEntry => ({ domain, path, name, sourceOrigin: 'original-game', sourceFile, sourceLine, sourceRef: ref(sourceFile), evidenceType: 'actual-consumer', purposeConfirmed: opts.purpose, unitConfirmed: opts.unit, note: opts.note });


export const EVIDENCE_LEDGER: readonly EvidenceEntry[] = [
ac('wpcost','loadout:weapon-econ','weaponDamage','gui.vromfs.bin/globals/econweaponutils.nut','6-45','getPresetRewardMul(unitName, weaponDamage, …) 以 weaponDamage 分段插值对基地收益倍率（无量纲）；另见 weaponrytooltippkg.nut:448-463、char.vromfs.bin/config/warpoints.blk:1359-1370。'),
ac('wpcost','loadout:spawn-score','totalBombRocketMass','gui.vromfs.bin/globals/ranks_common_shared.nut','217-220','进出生点消耗武器倍率：massParams.totalBombRocketMass 与 BombRocketWeapon mass 插值；单位 kg（MK-84≈893）。'),
ac('wpcost','loadout:spawn-score','totalGuidedBombMass','gui.vromfs.bin/globals/ranks_common_shared.nut','240-251','制导炸弹同上，GuidedBombWeapon mass 插值；单位 kg（GBU-31≈893）。'),
ac('wpcost','loadout:weapon-agg','mass_per_sec','gui.vromfs.bin/scripts/unit/initunitweapons.nut','83-96','weapon.mass_per_sec <- Σ blk.mass_per_sec×count 聚合；unitinfotype.nut:1232 以 kg/s 显示；单位 kg/s。'),
ac('wpcost','loadout:spawn-score','atgmMaxDistance','gui.vromfs.bin/globals/ranks_common_shared.nut','263-264','AtgmMaxDistanceMul 按射程分档参与出生点消耗倍率；单位 m（AGM-114≈8000）。'),
ac('wpcost','config/wpcost.blk:unit','costGold','gui.vromfs.bin/globals/econweaponutils.nut','49','wpcostBlk?[unitName].costGold 判定金鹰载具；initunitweapons.nut:133-134 weaponry.costGold；ranks_common_shared.nut:160。单位 GE。'),
ac('wpcost','config/wpcost.blk:unit','reqExp','gui.vromfs.bin/scripts/unit/initunitweapons.nut','20','武器/载具需求字段表含 reqExp；config/wpcost.blk:4 reqExp:i。单位 RP。'),
ac('wpcost','config/wpcost.blk:unit','expMul','gui.vromfs.bin/scripts/airinfo.nut','1113-1114','airinfo.nut:1113 multText=unit.expMul.tostring()、1114 multiplier=unit.expMul 直接消费；config/wpcost.blk:34 expMul:r=2.44。无量纲倍率。'),
ac('wpcost','config/wpcost.blk:unit','freeRepairs','gui.vromfs.bin/scripts/airinfo.nut','1207-1250','unit.freeRepairs 与已用免费维修数计算并显示；计数。'),
co('wpcost','config/wpcost.blk:unit','value','char.vromfs.bin/config/wpcost.blk','3','config-observation：wpcost.blk unit 条目内 value:i = 720000（整型购入价） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','rank','char.vromfs.bin/config/wpcost.blk','38','config-observation：wpcost.blk unit 条目内 rank:i = 7（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','economicRankArcade','char.vromfs.bin/config/wpcost.blk','39','config-observation：wpcost.blk unit 条目内 economicRankArcade:i = 31 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','economicRankHistorical','char.vromfs.bin/config/wpcost.blk','40','config-observation：wpcost.blk unit 条目内 economicRankHistorical:i = 31 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','economicRankSimulation','char.vromfs.bin/config/wpcost.blk','41','config-observation：wpcost.blk unit 条目内 economicRankSimulation:i = 29 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','economicRankTankHistorical','char.vromfs.bin/config/wpcost.blk','42','config-observation：wpcost.blk unit 条目内 economicRankTankHistorical:i = 31 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','economicRankTankSimulation','char.vromfs.bin/config/wpcost.blk','43','config-observation：wpcost.blk unit 条目内 economicRankTankSimulation:i = 31 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','openCostGold','char.vromfs.bin/config/wpcost.blk','(unit)','config-observation：unit 条目内 openCostGold 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','rewardMulArcade','char.vromfs.bin/config/wpcost.blk','31','config-observation：wpcost.blk unit 条目内 rewardMulArcade:r = 1.02（实数） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','rewardMulHistorical','char.vromfs.bin/config/wpcost.blk','32','config-observation：wpcost.blk unit 条目内 rewardMulHistorical:r = 3.16（实数） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','rewardMulSimulation','char.vromfs.bin/config/wpcost.blk','33','config-observation：wpcost.blk unit 条目内 rewardMulSimulation:r = 6（实数） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','repairCostArcade','char.vromfs.bin/config/wpcost.blk','15','config-observation：wpcost.blk unit 条目内 repairCostArcade:i = 2793（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','repairCostHistorical','char.vromfs.bin/config/wpcost.blk','16','config-observation：wpcost.blk unit 条目内 repairCostHistorical:i = 8215（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','repairCostSimulation','char.vromfs.bin/config/wpcost.blk','17','config-observation：wpcost.blk unit 条目内 repairCostSimulation:i = 8475（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','battleTimeAwardArcade','char.vromfs.bin/config/wpcost.blk','24','config-observation：wpcost.blk unit 条目内 battleTimeAwardArcade:i = 550（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','battleTimeAwardHistorical','char.vromfs.bin/config/wpcost.blk','25','config-observation：wpcost.blk unit 条目内 battleTimeAwardHistorical:i = 1400（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('wpcost','config/wpcost.blk:unit','battleTimeAwardSimulation','char.vromfs.bin/config/wpcost.blk','26','config-observation：wpcost.blk unit 条目内 battleTimeAwardSimulation:i = 1300（整型） 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_bomber','char.vromfs.bin/config/rank.blk','54','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_fighter','char.vromfs.bin/config/rank.blk','55','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_assault','char.vromfs.bin/config/rank.blk','56','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_helicopter','char.vromfs.bin/config/rank.blk','57','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_tank','char.vromfs.bin/config/rank.blk','58','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_heavy_tank','char.vromfs.bin/config/rank.blk','59','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_tank_destroyer','char.vromfs.bin/config/rank.blk','60','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_destroyer','char.vromfs.bin/config/rank.blk','66','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_cruiser','char.vromfs.bin/config/rank.blk','68','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_torpedo_boat','char.vromfs.bin/config/rank.blk','62','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_gun_boat','char.vromfs.bin/config/rank.blk','63','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_SPAA','char.vromfs.bin/config/rank.blk','units{}','config-observation：rank.blk units{} 防空车奖励/权重系数观测到（结构/类型；具体行待核）；通用键，限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_torpedo_gun_boat','char.vromfs.bin/config/rank.blk','64','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_submarine_chaser','char.vromfs.bin/config/rank.blk','65','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_naval_ferry_barge','char.vromfs.bin/config/rank.blk','67','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_ai_tank','char.vromfs.bin/config/rank.blk','69','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_vehicle','char.vromfs.bin/config/rank.blk','70','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_freight_car','char.vromfs.bin/config/rank.blk','71','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_fortification','char.vromfs.bin/config/rank.blk','72','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_structure','char.vromfs.bin/config/rank.blk','73','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_bombtarget_building','char.vromfs.bin/config/rank.blk','74','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_aaa','char.vromfs.bin/config/rank.blk','75','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_ai_sam_tracking_radar','char.vromfs.bin/config/rank.blk','76','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_infantry','char.vromfs.bin/config/rank.blk','77','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_ship','char.vromfs.bin/config/rank.blk','78','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_ca_ship','char.vromfs.bin/config/rank.blk','79','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_bb_ship','char.vromfs.bin/config/rank.blk','80','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_cv_ship','char.vromfs.bin/config/rank.blk','81','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_zero','char.vromfs.bin/config/rank.blk','82','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_ufo','char.vromfs.bin/config/rank.blk','83','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/rank.blk:units','exp_human','char.vromfs.bin/config/rank.blk','84','config-observation：rank.blk units{} 每类别奖励/权重系数（:r 实数）观测到（结构/类型）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表；功能与单位待实际消费者核实。'),
co('global','config/gameplay.blk','rankRange','aces.vromfs.bin/config/gameplay.blk','68','config-observation：gameplay.blk:68 rankRange:ip2 = 17, 20（区间对）观测到（结构/类型）；另见 bots.blk:147 的 rankRange{} 块；功能与单位待实际消费者核实。'),
co('global','config/gameplay.blk','minPlayerMRank','aces.vromfs.bin/config/gameplay.blk','5512','config-observation：gameplay.blk:5512 minPlayerMRank:i = 0 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('global','config/gameplay.blk','mRanksCount','aces.vromfs.bin/config/gameplay.blk','5514','config-observation：gameplay.blk:5514 mRanksCount:i = 2 观测到（结构/类型）；功能与单位待实际消费者核实。'),
co('global','config/gameplay.blk','ranks','aces.vromfs.bin/config/gameplay.blk','464-559','config-observation：gameplay.blk ranks:ip2 = 0, 6 等（分档区间对，464-559 多次）观测到（结构/类型）；译文字典作"适用等级列表"语义或有出入；功能与单位待实际消费者核实。'),
acx('infantry_weapon','templates/inf/guns.blk:gun','combatFiringRange','game.vromfs.bin/game/infantry/ai/ai_combat_nodes.das','1642,2716,2936',{purpose:true,unit:false,note:'purpose：das:1642 runShootRange = combatFiringRange、:2936 firingRange = float2(x, y*rangeCoef)、:2716 参与 AI 敌我开火距离判定 → AI 开火距离区间。unit：float2 两分量语义（[min,max]）由源值 guns.blk:713 p2=70,150 与 weapons.blk:426 p2=0,18 的量级支持，但代码未做米换算断言，米为命名/量级推断 → 不置 true。'}),
acx('infantry_weapon','templates/inf/guns.blk:gun','combatShootTime','game.vromfs.bin/game/infantry/es/walker_update.das','7-8,16-17',{purpose:true,unit:false,note:'purpose：das:7-8 写入行为树 blackBoard shootTime、:16-17 按 human_weap__currentGunEid 查询该组件 → AI 单轮持续开火时长。unit：float2 [min,max]，秒由名称与 dt 相对量语义推断（das 未直接断言秒）→ 不置 true。'}),
acx('infantry_weapon','templates/inf/weapons.blk:gun','gun__deviationInFireReady','game.vromfs.bin/game/infantry/es/human_weap_common.das','855',{purpose:true,unit:true,note:'das:855 gunDevCT.minExtraDev = lerp(get_float(...,gun__deviationInFireReady) ?? 0.0, 0.0, aimPosition)：待发附加最小散布，随瞄准进度线性归零；human_camera_walk.das:74 deg_to_rad(maxDeltaAngle + minExtraDev) → 角度制（度）由 deg_to_rad 显式转换证实。'}),
acx('infantry_weapon','templates/inf/guns.blk:gun','gun_spread__maxDeltaAngle','game.vromfs.bin/game/infantry/es/render/human_camera_walk.das','74-77',{purpose:true,unit:true,note:'das:74 angleDev = deg_to_rad(gun_spread__maxDeltaAngle + minExtraDev)，:76-77 从 gun_calcSpread 结果中扣除以驱动持枪行走视角晃动附加偏移；单位为度（deg_to_rad 显式转换）。注意：该消费在视角晃动链路内，不构成对全部弹丸散布算法或“调小提升命中率”因果的证明。'}),
acx('infantry_weapon','templates/inf/weapons.blk:gun','weapon__holsterTime','game.vromfs.bin/game/infantry/es/weapon_equip_state.das','29-33,116-118',{purpose:true,unit:true,note:'das:29-33 读 weapon__holsterTime（<=0 回退 human_weap__defHolsterTime），:116-118 progress += safediv(evt.dt, holsterTime)：收枪进度按 dt/holsterTime 推进 → 时间量纲（秒）由与 evt.dt 的除法关系证实。'}),
];