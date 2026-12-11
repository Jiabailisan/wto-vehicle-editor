/**
 * Independent evidence ledger (i18n-99-recovery).
 *
 * The automatic coverage metric (scripts/i18n-coverage.mjs) is a TEXT heuristic: it marks a
 * field "purpose-clear" when its description carries an anchor/unit and "needs review" otherwise.
 * That column is the automatic-purpose description rate, NOT an evidence audit.
 *
 * This ledger is the separate, per-field evidence record. A field counts as confirmed only when
 * an entry here cites a real consumer/source (file:line) and states the evidence type; without an
 * entry, nothing defaults to "human-confirmed". purposeConfirmed and unitConfirmed are separate
 * bools so a field can have a confirmed purpose but an unconfirmed unit (or vice versa).
 *
 * Seed batch: high-frequency, actually-GUI-consumed economy fields (wpcost panel-editable fields
 * + game-script-consumed loadout/economy fields + the global per-class reward coefficients).
 * More domains/fields are appended as their consumers are located.
 */

export interface EvidenceEntry {
  /** Domain the field belongs to. */
  domain: 'wpcost' | 'global';
  /** Canonical field name (the BLK key). */
  name: string;
  /** Evidence source: the client script, game script, or dictionary that documents it. */
  sourceFile: string;
  /** Evidence source line(s), as documented. */
  sourceLine: string;
  /** What kind of evidence confirms the field. */
  evidenceType: 'client-consumption' | 'game-script' | 'game-data';
  /** A consumer or description confirms the field's purpose. */
  purposeConfirmed: boolean;
  /** The measurement unit is stated or confirmed (not merely absent). */
  unitConfirmed: boolean;
  /** Short note: the unit, the consumer, or what remains unconfirmed. */
  note?: string;
}

const e = (
  domain: EvidenceEntry['domain'], name: string, sourceFile: string, sourceLine: string,
  evidenceType: EvidenceEntry['evidenceType'], purposeConfirmed: boolean, unitConfirmed: boolean, note?: string,
): EvidenceEntry => ({ domain, name, sourceFile, sourceLine, evidenceType, purposeConfirmed, unitConfirmed, note });

export const EVIDENCE_LEDGER: readonly EvidenceEntry[] = [
  e('wpcost', 'rank', 'web/app.js', '2271', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'economicRankArcade', 'web/app.js', '2272', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'economicRankHistorical', 'web/app.js', '2273', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'economicRankSimulation', 'web/app.js', '2274', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'economicRankTankHistorical', 'web/app.js', '2275', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'economicRankTankSimulation', 'web/app.js', '2276', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'reqExp', 'web/app.js', '2282', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'value', 'web/app.js', '2283', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'costGold', 'web/app.js', '2284', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'openCostGold', 'web/app.js', '2285', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'expMul', 'web/app.js', '2291', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'rewardMulArcade', 'web/app.js', '2292', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'rewardMulHistorical', 'web/app.js', '2293', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'rewardMulSimulation', 'web/app.js', '2294', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'battleTimeAwardArcade', 'web/app.js', '2295', 'client-consumption', true, false, '街机活跃时间奖励；奖励单位未证实（待复核）。'),
  e('wpcost', 'battleTimeAwardHistorical', 'web/app.js', '2296', 'client-consumption', true, false, '历史活跃时间奖励；奖励单位未证实（待复核）。'),
  e('wpcost', 'battleTimeAwardSimulation', 'web/app.js', '2297', 'client-consumption', true, false, '全真活跃时间奖励；奖励单位未证实（待复核）。'),
  e('wpcost', 'repairCostArcade', 'web/app.js', '2303', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'repairCostHistorical', 'web/app.js', '2304', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'repairCostSimulation', 'web/app.js', '2305', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'freeRepairs', 'web/app.js', '2306', 'client-consumption', true, true, 'undefined'),
  e('wpcost', 'weaponDamage', 'econweaponutils.nut', '63-79; weaponrytooltippkg.nut:448-463; warpoints.blk:1359-1370', 'game-script', true, true, '对基地收益伤害点数（无量纲）；游戏脚本消费。'),
  e('wpcost', 'totalBombRocketMass', 'ranks_common_shared.nut', '304,315', 'game-script', true, true, '炸弹/火箭挂载总质量，单位 kg；游戏脚本消费。'),
  e('wpcost', 'totalGuidedBombMass', 'ranks_common_shared.nut', '306,317', 'game-script', true, true, '制导炸弹挂载总质量，单位 kg；游戏脚本消费。'),
  e('wpcost', 'mass_per_sec', 'initunitweapons.nut', '66-96; unitinfotype.nut:1232-1241', 'game-script', true, true, '每秒投送质量，单位 kg/s；游戏脚本消费。'),
  e('wpcost', 'atgmMaxDistance', 'ranks_common_shared.nut', '310,324; warpoints.blk:811-816', 'game-script', true, true, '反坦克导弹最大射程，单位 m；游戏脚本消费。'),
  e('global', 'exp_fighter', 'server/i18n/global.ts', '408', 'game-data', true, true, '战斗机奖励/权重系数（无量纲）；全局 BLK 字段，尚未被 web 客户端消费。'),
  e('global', 'exp_bomber', 'server/i18n/global.ts', '409', 'game-data', true, true, '轰炸机奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_assault', 'server/i18n/global.ts', '410', 'game-data', true, true, '攻击机奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_helicopter', 'server/i18n/global.ts', '411', 'game-data', true, true, '直升机奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_tank', 'server/i18n/global.ts', '412', 'game-data', true, true, '中轻坦奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_heavy_tank', 'server/i18n/global.ts', '413', 'game-data', true, true, '重型坦克奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_tank_destroyer', 'server/i18n/global.ts', '414', 'game-data', true, true, '坦歼奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_SPAA', 'server/i18n/global.ts', '415', 'game-data', true, true, '防空车奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_destroyer', 'server/i18n/global.ts', '416', 'game-data', true, true, '驱逐舰奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_cruiser', 'server/i18n/global.ts', '417', 'game-data', true, true, '巡洋舰奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_torpedo_boat', 'server/i18n/global.ts', '418', 'game-data', true, true, '鱼雷艇奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'exp_gun_boat', 'server/i18n/global.ts', '419', 'game-data', true, true, '武装炮艇奖励/权重系数（无量纲）；全局 BLK 字段。'),
  e('global', 'rankRange', 'server/i18n/global.ts', '334', 'game-data', true, true, '适用权重/等级区间；全局 BLK 字段。'),
  e('global', 'ranks', 'server/i18n/global.ts', '335', 'game-data', true, true, '适用等级列表；全局 BLK 字段。'),
  e('global', 'minPlayerMRank', 'server/i18n/global.ts', '336', 'game-data', true, true, '玩家最低分房值，单位 mrank；全局 BLK 字段。'),
  e('global', 'mRanksCount', 'server/i18n/global.ts', '338', 'game-data', true, true, '分房跨度档位数（计数）；全局 BLK 字段。'),
];
