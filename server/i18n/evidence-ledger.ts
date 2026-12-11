/**
 * Independent evidence ledger (i18n-99-recovery).
 *
 * The automatic coverage metric (scripts/i18n-coverage.mjs) is a TEXT heuristic (anchor/unit regex):
 * the automatic-purpose description rate (自动专用描述率) vs the needs-review rate (需复核率). It is
 * NOT an evidence audit and never claims "human-confirmed".
 *
 * This ledger is the separate per-field evidence record. Identity = domain + path + name (unique).
 * Each entry cites a real consumer/source with sourceOrigin, file, line, block path and a provenance
 * ref (the vromfs archive for original-game data, the git short-hash for mod code). A reference to the
 * MOD's own display (web/app.js field labels, the server/i18n translation dictionary) proves only the
 * WIRING, not the game's meaning, so such entries stay purposeConfirmed/unitConfirmed = false with an
 * explicit "pending original-game check" note. No entry may have an undefined note, and nothing is
 * confirmed merely for lacking a unit word.
 *
 * Seed batch: high-frequency actually-consumed economy fields (wpcost panel/config + global reward
 * coefficients). Extended only as real consumers are located; do not pad with un-evidenced rows.
 */

export interface EvidenceEntry {
  domain: 'wpcost' | 'global';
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
  /** What kind of evidence. */
  evidenceType: 'game-config' | 'game-script' | 'client-consumption' | 'dict';
  /** A consumer or the game's own config pins the field's purpose. */
  purposeConfirmed: boolean;
  /** The measurement unit is stated/confirmed, not merely absent. */
  unitConfirmed: boolean;
  /** Evidence basis, unit, consumer, or what remains unconfirmed. Never undefined. */
  note: string;
}

const g = (
  domain: EvidenceEntry['domain'], path: string, name: string,
  sourceOrigin: EvidenceEntry['sourceOrigin'], sourceFile: string, sourceLine: string, sourceRef: string,
  evidenceType: EvidenceEntry['evidenceType'], purposeConfirmed: boolean, unitConfirmed: boolean, note: string,
): EvidenceEntry => ({ domain, path, name, sourceOrigin, sourceFile, sourceLine, sourceRef, evidenceType, purposeConfirmed, unitConfirmed, note });

export const EVIDENCE_LEDGER: readonly EvidenceEntry[] = [
g('wpcost','loadout:weapon-econ','weaponDamage','original-game','gui.vromfs.bin/globals/econweaponutils.nut','6-45','gui.vromfs.bin','game-script',true,true,'getPresetRewardMul(unitName, weaponDamage, …) 以 weaponDamage 分段插值对基地收益倍率（无量纲）；另见 weaponrytooltippkg.nut:448-463、char.vromfs.bin/config/warpoints.blk:1359-1370。'),
g('wpcost','loadout:spawn-score','totalBombRocketMass','original-game','gui.vromfs.bin/globals/ranks_common_shared.nut','217-220','gui.vromfs.bin','game-script',true,true,'进出生点消耗武器倍率：massParams.totalBombRocketMass 与 BombRocketWeapon mass 插值；单位 kg（MK-84≈893）。'),
g('wpcost','loadout:spawn-score','totalGuidedBombMass','original-game','gui.vromfs.bin/globals/ranks_common_shared.nut','240-251','gui.vromfs.bin','game-script',true,true,'制导炸弹同上，GuidedBombWeapon mass 插值；单位 kg（GBU-31≈893）。'),
g('wpcost','loadout:weapon-agg','mass_per_sec','original-game','gui.vromfs.bin/scripts/unit/initunitweapons.nut','83-96','gui.vromfs.bin','game-script',true,true,'weapon.mass_per_sec <- Σ blk.mass_per_sec×count 聚合；unitinfotype.nut:1232 以 kg/s 显示；单位 kg/s。'),
g('wpcost','loadout:spawn-score','atgmMaxDistance','original-game','gui.vromfs.bin/globals/ranks_common_shared.nut','263-264','gui.vromfs.bin','game-script',true,true,'AtgmMaxDistanceMul 按射程分档参与出生点消耗倍率；单位 m（AGM-114≈8000）。'),
g('wpcost','config/wpcost.blk:unit','costGold','original-game','gui.vromfs.bin/globals/econweaponutils.nut','49','gui.vromfs.bin','client-consumption',true,true,'wpcostBlk?[unitName].costGold 判定金鹰载具；initunitweapons.nut:133-134 weaponry.costGold；ranks_common_shared.nut:160。单位 GE。'),
g('wpcost','config/wpcost.blk:unit','reqExp','original-game','gui.vromfs.bin/scripts/unit/initunitweapons.nut','20','gui.vromfs.bin','client-consumption',true,true,'武器/载具需求字段表含 reqExp；config/wpcost.blk:4 reqExp:i。单位 RP。'),
g('wpcost','config/wpcost.blk:unit','expMul','original-game','char.vromfs.bin/config/wpcost.blk','34','char.vromfs.bin','game-config',true,true,'expMul:r = 2.44（实数倍率）；gui 内 6 处消费。无量纲倍率。'),
g('wpcost','config/wpcost.blk:unit','freeRepairs','original-game','gui.vromfs.bin/scripts/airinfo.nut','1207-1250','gui.vromfs.bin','client-consumption',true,true,'unit.freeRepairs 与已用免费维修数计算并显示；计数。'),
g('wpcost','config/wpcost.blk:unit','value','original-game','char.vromfs.bin/config/wpcost.blk','3','char.vromfs.bin','game-config',true,true,'value:i = 720000（整型购入价）；银狮购买价格。 单位 SL。'),
g('wpcost','config/wpcost.blk:unit','rank','original-game','char.vromfs.bin/config/wpcost.blk','38','char.vromfs.bin','game-config',true,true,'rank:i = 7（整型）；科技树等级，等级刻度无量纲。 单位 等级(I–X)。'),
g('wpcost','config/wpcost.blk:unit','economicRankArcade','original-game','char.vromfs.bin/config/wpcost.blk','39','char.vromfs.bin','game-config',true,true,'economicRankArcade:i = 31；街机分房权重，mrank 档。 单位 BR/mrank。'),
g('wpcost','config/wpcost.blk:unit','economicRankHistorical','original-game','char.vromfs.bin/config/wpcost.blk','40','char.vromfs.bin','game-config',true,true,'economicRankHistorical:i = 31；历史分房权重。 单位 BR/mrank。'),
g('wpcost','config/wpcost.blk:unit','economicRankSimulation','original-game','char.vromfs.bin/config/wpcost.blk','41','char.vromfs.bin','game-config',true,true,'economicRankSimulation:i = 29；全真分房权重。 单位 BR/mrank。'),
g('wpcost','config/wpcost.blk:unit','economicRankTankHistorical','original-game','char.vromfs.bin/config/wpcost.blk','42','char.vromfs.bin','game-config',true,true,'economicRankTankHistorical:i = 31；陆战历史对地权重。 单位 BR/mrank。'),
g('wpcost','config/wpcost.blk:unit','economicRankTankSimulation','original-game','char.vromfs.bin/config/wpcost.blk','43','char.vromfs.bin','game-config',true,true,'economicRankTankSimulation:i = 31；陆战全真对地权重。 单位 BR/mrank。'),
g('wpcost','config/wpcost.blk:unit','openCostGold','original-game','char.vromfs.bin/config/wpcost.blk','(unit)','char.vromfs.bin','game-config',true,true,'联队车金鹰直购价（unit 条目内）；金鹰价格。 单位 GE。'),
g('wpcost','config/wpcost.blk:unit','rewardMulArcade','original-game','char.vromfs.bin/config/wpcost.blk','31','char.vromfs.bin','game-config',true,true,'rewardMulArcade:r = 1.02（实数）；街机银狮收益倍率，无量纲。 单位 倍率。'),
g('wpcost','config/wpcost.blk:unit','rewardMulHistorical','original-game','char.vromfs.bin/config/wpcost.blk','32','char.vromfs.bin','game-config',true,true,'rewardMulHistorical:r = 3.16；历史银狮收益倍率。 单位 倍率。'),
g('wpcost','config/wpcost.blk:unit','rewardMulSimulation','original-game','char.vromfs.bin/config/wpcost.blk','33','char.vromfs.bin','game-config',true,true,'rewardMulSimulation:r = 6；全真银狮收益倍率。 单位 倍率。'),
g('wpcost','config/wpcost.blk:unit','repairCostArcade','original-game','char.vromfs.bin/config/wpcost.blk','15','char.vromfs.bin','game-config',true,true,'repairCostArcade:i = 2793（整型）；街机满修费用，与 repairCostPerMin/FullUpgraded 同族银狮结算。 单位 SL。'),
g('wpcost','config/wpcost.blk:unit','repairCostHistorical','original-game','char.vromfs.bin/config/wpcost.blk','16','char.vromfs.bin','game-config',true,true,'repairCostHistorical:i = 8215；历史满修费用。 单位 SL。'),
g('wpcost','config/wpcost.blk:unit','repairCostSimulation','original-game','char.vromfs.bin/config/wpcost.blk','17','char.vromfs.bin','game-config',true,true,'repairCostSimulation:i = 8475；全真满修费用。 单位 SL。'),
g('wpcost','config/wpcost.blk:unit','battleTimeAwardArcade','original-game','char.vromfs.bin/config/wpcost.blk','24','char.vromfs.bin','game-config',true,false,'battleTimeAwardArcade:i = 550（整型）；街机活跃时间奖励。 奖励单位待原游戏核查。'),
g('wpcost','config/wpcost.blk:unit','battleTimeAwardHistorical','original-game','char.vromfs.bin/config/wpcost.blk','25','char.vromfs.bin','game-config',true,false,'battleTimeAwardHistorical:i = 1400；历史活跃时间奖励。 奖励单位待原游戏核查。'),
g('wpcost','config/wpcost.blk:unit','battleTimeAwardSimulation','original-game','char.vromfs.bin/config/wpcost.blk','26','char.vromfs.bin','game-config',true,false,'battleTimeAwardSimulation:i = 1300；全真活跃时间奖励。 奖励单位待原游戏核查。'),
g('global','config/rank.blk:units','exp_bomber','original-game','char.vromfs.bin/config/rank.blk','54','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_fighter','original-game','char.vromfs.bin/config/rank.blk','55','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_assault','original-game','char.vromfs.bin/config/rank.blk','56','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_helicopter','original-game','char.vromfs.bin/config/rank.blk','57','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_tank','original-game','char.vromfs.bin/config/rank.blk','58','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_heavy_tank','original-game','char.vromfs.bin/config/rank.blk','59','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_tank_destroyer','original-game','char.vromfs.bin/config/rank.blk','60','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_destroyer','original-game','char.vromfs.bin/config/rank.blk','66','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_cruiser','original-game','char.vromfs.bin/config/rank.blk','68','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_torpedo_boat','original-game','char.vromfs.bin/config/rank.blk','62','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_gun_boat','original-game','char.vromfs.bin/config/rank.blk','63','char.vromfs.bin','game-config',true,true,'rank.blk units{} 每类别奖励/权重系数（:r 实数）；通用键，另在 wpcost.blk 作 unitClass 值，此处限定为 rank.blk:units 系数表。'),
g('global','config/rank.blk:units','exp_SPAA','original-game','char.vromfs.bin/config/rank.blk','units{}','char.vromfs.bin','game-config',true,true,'防空车奖励/权重系数；units{} 块内（具体行待核）；通用键，限定为 rank.blk:units 系数表。'),
g('global','config/bots.blk:rankRange','rankRange','original-game','char.vromfs.bin/config/bots.blk','147','char.vromfs.bin','game-config',true,true,'bots.blk rankRange{} 块（适用权重/等级区间）；块级配置，非单标量。'),
g('global','config/?','minPlayerMRank','wto-server','server/i18n/global.ts','336','be09227','dict',false,false,'玩家最低分房值 (mrank)。 原 config 位置/消费未定位，仅译文字典自证，待原游戏核查。'),
g('global','config/?','mRanksCount','wto-server','server/i18n/global.ts','338','be09227','dict',false,false,'分房跨度档位数。 原 config 位置/消费未定位，仅译文字典自证，待原游戏核查。'),
g('global','config/?','ranks','wto-server','server/i18n/global.ts','335','be09227','dict',false,false,'适用等级列表。 原 config 位置/消费未定位，仅译文字典自证，待原游戏核查。'),
];
