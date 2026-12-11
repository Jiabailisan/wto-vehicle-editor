import type { ParamMeta, SectionRule } from "./types.ts";

/** Economy & BR (char.vromfs.bin -> config/wpcost.blk) dedicated parameter dictionary. */
export const WPCOST_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  tier: { zh: "改装件所属层级 (1–4)", effect: "决定该改装件在改装界面中位于第几行（1 级至 4 级）。" },
  rank: { zh: "科技树时代等级 (I–X)", effect: "决定该载具在科技树中所属的等级行与开线阈值。" },
  value: { zh: "银狮购买价格 (SL)", effect: "调小（如 1）可几乎免费购买该载具。" },
  reqExp: { zh: "研发所需研发点 (RP)", effect: "调小（如 0 或 100）可极速研发解锁该载具。" },
  costGold: { zh: "金鹰购买价格 (GE)", effect: "修改金币载具的金鹰售价（设为 0 则不按金鹰售卖）。" },
  openCostGold: { zh: "联队车金鹰直购价 (GE)", effect: "修改联队载具提前用金鹰直购的价格。" },
  reqAir: { zh: "前置研发载具 ID", effect: "清空可解除前置载具研发限制。" },
  economicRank: { zh: "默认分房权重 (mrank)", effect: "每 3 级对应 1.0 BR，影响未单独指定模式时的分房权重。" },
  economicRankArcade: { zh: "街机分房权重 (AB mrank)", effect: "调小进低权房，调大进高权房（32 = 11.7，35 = 12.7）。" },
  economicRankHistorical: { zh: "历史分房权重 (RB mrank)", effect: "调小进低权房，调大进高权房（每 3 级 = 1.0 BR）。" },
  economicRankSimulation: { zh: "全真分房权重 (SB mrank)", effect: "调整全真模式下的分房权重等级。" },
  economicRankTankHistorical: { zh: "陆战历史对地权重 (mrank)", effect: "仅影响飞机/直升机带入陆战历史时的独立分房权重。" },
  economicRankTankSimulation: { zh: "陆战全真对地权重 (mrank)", effect: "仅影响飞机/直升机带入陆战全真时的独立分房权重。" },
  expMul: { zh: "研发点基础倍率", effect: "调大直接按比例倍增该载具的战斗研发点收益（保存后服务端立即生效）。" },
  rewardMulArcade: { zh: "街机银狮收益倍率", effect: "调大直接倍增街机模式银狮收益（保存后服务端立即生效）。" },
  rewardMulHistorical: { zh: "历史银狮收益倍率", effect: "调大直接倍增历史模式银狮收益（保存后服务端立即生效）。" },
  rewardMulSimulation: { zh: "全真银狮收益倍率", effect: "调大直接倍增全真模式银狮收益（保存后服务端立即生效）。" },
  repairCostArcade: { zh: "街机满修费用 (SL)", effect: "设为 0 可免除街机模式击毁维修费。" },
  repairCostHistorical: { zh: "历史满修费用 (SL)", effect: "设为 0 可免除历史模式击毁维修费。" },
  repairCostSimulation: { zh: "全真满修费用 (SL)", effect: "设为 0 可免除全真模式击毁维修费。" },
  freeRepairs: { zh: "免费维修次数", effect: "调大可增加该载具购入后的免费维修次数上限。" },
  trainCost: { zh: "基础乘员组训练费 (SL)", effect: "调小可降低载具首次编入乘员槽位的银狮花费。" },
  train2Cost: { zh: "专家乘员组升级费 (SL)", effect: "调小可大幅降低升级专家乘员组的银狮花费。" },
  train3Cost_gold: { zh: "王牌乘员组金鹰费 (GE)", effect: "调小可降低直接购买王牌乘员组的金鹰花费。" },
  train3Cost_exp: { zh: "王牌乘员组免费研发点 (RP)", effect: "调小可更快通过战斗经验白嫖王牌乘员组。" },
  cost: { zh: "银狮价格 (SL)", effect: "调小可降低该改装件或弹药的银狮购买费用。" },
  modRequired: { zh: "需要维修工具包改装件", effect: "设为 false 时无需安装维修改装件即可执行战地维修，设为 true 需先解锁对应改装件。" },
  isStock: { zh: "默认白板自带弹药架", effect: "标记该组弹药架是否无需研发改装件即可携带。" },
  breachRepairSpeed: { zh: "船体破口堵漏速度", effect: "调大可显著缩短堵漏维修耗时。" },
  repairCostCoef: { zh: "改装件维修费增幅系数", effect: "设为 0 可使安装该改装件不再增加载具维修费。" },
  repairCostPerMinArcade: { zh: "街机每分钟维修费 (SL/min)", effect: "按分钟计的街机维修费；与满改维修费 repairCostFullUpgradedArcade 配套。" },
  repairCostPerMinHistorical: { zh: "历史每分钟维修费 (SL/min)", effect: "按分钟计的历史维修费。" },
  repairCostPerMinSimulation: { zh: "全真每分钟维修费 (SL/min)", effect: "按分钟计的全真维修费。" },
  repairCostFullUpgradedArcade: { zh: "街机满改维修费 (SL)", effect: "全改装状态下的街机击毁维修费上限。" },
  repairCostFullUpgradedHistorical: { zh: "历史满改维修费 (SL)", effect: "全改装状态下的历史击毁维修费上限。" },
  repairCostFullUpgradedSimulation: { zh: "全真满改维修费 (SL)", effect: "全改装状态下的全真击毁维修费上限。" },
  avgAwardArcade: { zh: "街机平均奖励 (SL)", effect: "该模式下的平均战斗银狮收益，用于经济结算与资料卡。" },
  avgAwardHistorical: { zh: "历史平均奖励 (SL)", effect: "该模式下的平均战斗银狮收益。" },
  avgAwardSimulation: { zh: "全真平均奖励 (SL)", effect: "该模式下的平均战斗银狮收益。" },
  battleTimeAwardArcade: { zh: "街机战斗时长奖励系数", effect: "按战斗时长结算的奖励系数；具体公式在引擎侧。" },
  battleTimeAwardHistorical: { zh: "历史战斗时长奖励系数", effect: "按战斗时长结算的奖励系数。" },
  battleTimeAwardSimulation: { zh: "全真战斗时长奖励系数", effect: "按战斗时长结算的奖励系数。" },
  battleTimeArcade: { zh: "街机平均战斗时长（引擎内部值，时间单位待确认）", effect: "用于经济结算的平均战斗时长；stock 72–81，客户端无调用点。" },
  battleTimeHistorical: { zh: "历史平均战斗时长（引擎内部值，时间单位待确认）", effect: "用于经济结算的平均战斗时长；单位未证实。" },
  battleTimeSimulation: { zh: "全真平均战斗时长（引擎内部值，时间单位待确认）", effect: "用于经济结算的平均战斗时长；单位未证实。" },
  repairTimeHrsArcade: { zh: "街机维修时长 (h)", effect: "载具击毁后的街机维修小时数；Hrs 后缀即小时。" },
  repairTimeHrsHistorical: { zh: "历史维修时长 (h)", effect: "载具击毁后的历史维修小时数。" },
  repairTimeHrsSimulation: { zh: "全真维修时长 (h)", effect: "载具击毁后的全真维修小时数。" },
  repairTimeHrsNoCrewArcade: { zh: "街机无乘员维修时长 (h)", effect: "未练乘员组时的街机维修小时数。" },
  repairTimeHrsNoCrewHistorical: { zh: "历史无乘员维修时长 (h)", effect: "未练乘员组时的历史维修小时数。" },
  repairTimeHrsNoCrewSimulation: { zh: "全真无乘员维修时长 (h)", effect: "未练乘员组时的全真维修小时数。" },
  weaponmask: { zh: "武器挂载位掩码", effect: "位掩码，标记该武器可用的挂载槽类型；按位组合，不是数量。" },
  weaponDamage: { zh: "武器伤害（引擎内部值，含义待确认）", effect: "武器伤害相关数值；stock 44346，客户端无调用点。" },
  totalBombCount: { zh: "挂载炸弹总数（枚）", effect: "该挂载方案携带的炸弹总数。" },
  totalBombRocketMass: { zh: "炸弹/火箭挂载总质量（引擎内部值，单位待确认）", effect: "该挂载方案的炸弹与火箭总质量；stock 4335。" },
  totalGuidedBombMass: { zh: "制导炸弹挂载总质量（引擎内部值，单位待确认）", effect: "该挂载方案的制导炸弹总质量；stock 4082。" },
  mass_per_sec: { zh: "每秒投送质量（引擎内部值，单位待确认）", effect: "按秒计的挂载投送质量；stock 约 10。" },
  hasCountermeasures: { zh: "携带干扰弹", effect: "该挂载方案是否包含干扰弹/箔条。" },
  isWeaponForCustomSlot: { zh: "可用于自定义挂载槽", effect: "该武器是否允许放进自定义挂载方案。" },
  allowed: { zh: "该模式允许使用", effect: "在 GameModeRestrictions 下标记该武器是否允许用于该模式。" },
  index: { zh: "槽位序号", effect: "自定义挂载方案中的槽位序号。" },
  maxCount: { zh: "最大数量", effect: "该改装件或物品可携带/堆叠的最大数量。" },
  ammoCount: { zh: "弹药数量", effect: "该改装件提供的弹药数量。" },
  validIfBought: { zh: "购买后生效", effect: "只有购买该改装件后才应用该条目。" },
  atgmMaxDistance: { zh: "反坦克导弹最大射程（引擎内部值，单位待确认）", effect: "stock 11000；客户端无调用点，单位未证实。" },
  crewTotalCount: { zh: "乘员总数（人）", effect: "该载具乘员组人数，用于资料卡与乘员技能计算。" },
  needBuyToOpenNextInTier1: { zh: "解锁下一层所需购买数（Tier 1）", effect: "在本层级购买多少辆载具后解锁下一层级。" },
  needBuyToOpenNextInTier2: { zh: "解锁下一层所需购买数（Tier 2）", effect: "在本层级购买多少辆载具后解锁下一层级。" },
  needBuyToOpenNextInTier3: { zh: "解锁下一层所需购买数（Tier 3）", effect: "在本层级购买多少辆载具后解锁下一层级。" },
  needBuyToOpenNextInTier4: { zh: "解锁下一层所需购买数（Tier 4）", effect: "在本层级购买多少辆载具后解锁下一层级。" },
  speed: { zh: "资料卡极速（引擎内部值，单位待确认）", effect: "stock 50；资料卡显示值，不直接驱动物理。" },
  turretSpeed: { zh: "资料卡炮塔转速参数对（引擎内部值，单位待确认）", effect: "stock 形如 [30, 10]，资料卡显示用。" },
  bulletsIconParam: { zh: "备弹图标参数索引（界面）", effect: "弹药图标显示参数索引，纯界面。" },
};

export const WPCOST_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "wp_br",
    "titleZh": "科技树与分房权重",
    "titleEn": "Tech Tree & Battle Rating",
    "order": 10,
    "pathKeywords": [],
    "nameKeywords": [
      "rank",
      "economicrank",
      "reqair",
      "country",
      "unitclass",
      "researchtype"
    ]
  },
  {
    "id": "wp_cost",
    "titleZh": "研发、购车与乘员训练费用",
    "titleEn": "Research, Purchase & Crew Costs",
    "order": 20,
    "pathKeywords": [],
    "nameKeywords": [
      "value",
      "reqexp",
      "costgold",
      "opencost",
      "train",
      "spare",
      "talisman",
      "prem",
      "gift",
      "event"
    ]
  },
  {
    "id": "wp_reward",
    "titleZh": "收益倍率与战斗奖励",
    "titleEn": "Rewards & Multipliers",
    "order": 30,
    "pathKeywords": [],
    "nameKeywords": [
      "expmul",
      "rewardmul",
      "battletimeaward",
      "timedaward"
    ]
  },
  {
    "id": "wp_repair",
    "titleZh": "维修费用与免费维修",
    "titleEn": "Repair & Maintenance",
    "order": 40,
    "pathKeywords": [],
    "nameKeywords": [
      "repair",
      "freerepair"
    ]
  },
  {
    "id": "wp_mods",
    "titleZh": "改装件配置 (modifications)",
    "titleEn": "Modifications",
    "order": 50,
    "pathKeywords": [
      "modifications"
    ],
    "nameKeywords": []
  },
  {
    "id": "wp_weapons",
    "titleZh": "挂载与弹药费用 (weapons)",
    "titleEn": "Weapons & Ammo Costs",
    "order": 60,
    "pathKeywords": [
      "weapons"
    ],
    "nameKeywords": []
  },
  {
    "id": "wp_other",
    "titleZh": "其他经济与元数据参数",
    "titleEn": "Other Economy & Metadata",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];
