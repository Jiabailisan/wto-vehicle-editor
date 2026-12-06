import type { ContextParamRule, ParamMeta, SectionRule } from "./types.ts";

const LEVEL_ENTRIES: Record<string, ParamMeta> = {};
for (let i = 1; i <= 50; i++) {
  LEVEL_ENTRIES[`level${i}`] = {
    zh: `技能等级 ${i} 对应数值`,
    effect: `乘员组该技能达到第 ${i} 级时的加成数值或插值点。`,
  };
}
const CURVE_POINT_ENTRIES: Record<string, ParamMeta> = {};
for (let i = 0; i <= 14; i++) {
  CURVE_POINT_ENTRIES[`p${i}`] = {
    zh: `曲线控制点 P${i}`,
    effect: `分段线性插值曲线第 ${i} 个控制点（通常为 [装药质量/输入值, 半径/穿深/伤害/数量]）。`,
  };
}
const ANGLE_CURVE_ENTRIES: Record<string, ParamMeta> = {};
for (let deg = 0; deg <= 90; deg += 1) {
  ANGLE_CURVE_ENTRIES[`slopeEffect${deg}deg`] = {
    zh: `${deg}° 倾角等效倍率`,
    effect: `弹丸以 ${deg}° 入射角命中装甲时的斜甲等效厚度系数。`,
  };
  ANGLE_CURVE_ENTRIES[`ricochetProbability${deg}deg`] = {
    zh: `${deg}° 入射跳弹概率`,
    effect: `弹丸以 ${deg}° 入射角命中装甲时的跳弹概率（0~1）。`,
  };
}
const RANK_ERA_ENTRIES: Record<string, ParamMeta> = {};
for (const [clsKey, clsZh] of [
  ["Aircraft", "固定翼"],
  ["Tank", "陆战"],
  ["Helicopter", "直升机"],
  ["Boat", "近岸舰艇"],
  ["Ship", "远洋海军"],
] as const) {
  for (let era = 1; era <= 10; era++) {
    RANK_ERA_ENTRIES[`needBuyToOpenNextInEra${clsKey}${era}`] = {
      zh: `解锁 ${clsZh}第 ${era + 1} 级所需载具数`,
      effect: `在 ${clsZh}第 ${era} 级中需购买的载具数量，达到后解锁下一大等级。`,
    };
  }
}

/**
 * Precision i18n dictionary for global game-wide BLK files
 * (damage_model, gameparams, fireparams, physmat, crew_skills, warpoints, modifications, rank).
 */
export const GLOBAL_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  ...LEVEL_ENTRIES,
  ...CURVE_POINT_ENTRIES,
  ...ANGLE_CURVE_ENTRIES,
  ...RANK_ERA_ENTRIES,

  // Explosive, Overpressure & Nuclear (explosive.blk)
  strengthEquivalent: { zh: "TNT 威力当量系数", effect: "该炸药相对标准 TNT 的冲击波/超压威力换算倍率，调大直接提升装药等效 TNT 质量。" },
  brisanceEquivalent: { zh: "TNT 猛度当量系数", effect: "该炸药相对标准 TNT 的破片与局部破坏猛度倍率，影响破片速度与穿深。" },
  strengthEquivalentUnderwater: { zh: "水下 TNT 当量系数", effect: "该炸药在水下爆炸（鱼雷/深水炸弹/近失弹）时的等效 TNT 威力倍率。" },
  fillingRatio: { zh: "装药/弹体质量比系数", effect: "决定该类弹药破片生成公式中的装药与壳体质量换算系数。" },
  yield: { zh: "核爆当量 (kt)", effect: "核弹爆炸当量（千吨 TNT 级别）。" },
  innerRadius: { zh: "爆炸核心内半径 (m)", effect: "内半径范围内造成满额最大爆炸毁伤与穿深。" },
  outerRadius: { zh: "爆炸最大外半径 (m)", effect: "超出该距离后爆炸冲击波伤害衰减至零。" },
  thermalRadius: { zh: "热辐射杀伤半径 (m)", effect: "核爆或高温爆炸引起燃烧与热毁伤的作用半径。" },
  minRealSplashWaveRadius: { zh: "最小实体冲击波半径 (m)", effect: "冲击波传播动画与物理判定起始半径。" },
  explosiveCoreRadius: { zh: "爆心半径 (m)", effect: "爆心高能毁伤球体半径。" },
  p: { zh: "插值曲线点", effect: "定义距离/速度/质量到毁伤或波速的二维插值控制点。" },

  // Armor, Ricochet, Slope & Secondary Shatters
  armorQuality: { zh: "装甲材质等效系数", effect: "相对均质轧制钢 (RHA=1.0) 的等效抗穿深倍率，越大防护越强。" },
  genericArmorQuality: { zh: "通用装甲等效系数", effect: "未单独指定弹种时使用的默认装甲等效倍率。" },
  shatterArmorQuality: { zh: "抗破片等效系数", effect: "该装甲材质抵御破片与次生破片时的等效倍率。" },
  caliberToArmor: { zh: "碾压口径/装甲比阈值", effect: "弹丸口径与装甲厚度之比超过该值时触发强制碾压与倾角减免。" },
  ricochetAngle: { zh: "跳弹临界入射角 (°)", effect: "入射角度达到或超过该阈值时开始出现或必定发生跳弹。" },
  ricochetCosinePower: { zh: "跳弹余弦衰减指数", effect: "控制跳弹概率随入射角变化的曲线陡峭程度。" },
  ricochetDamage: { zh: "跳弹后残留伤害", effect: "弹丸发生跳弹时对命中装甲表面造成的残余损伤。" },
  ricochetProbability0deg: { zh: "0° 入射跳弹概率", effect: "接近平行擦过装甲（0°）时的跳弹概率（0~1）。" },
  ricochetProbability22deg: { zh: "22° 入射跳弹概率", effect: "22° 入射角下的跳弹概率（0~1）。" },
  ricochetProbability40deg: { zh: "40° 入射跳弹概率", effect: "40° 入射角下的跳弹概率（0~1）。" },
  ricochetProbability90deg: { zh: "90° 垂直跳弹概率", effect: "垂直命中装甲（90°）时的跳弹概率（通常为 0）。" },
  countPortion: { zh: "破片数量占比", effect: "该破片锥分组在总破片数中所占的比例权重。" },
  radiusScale: { zh: "毁伤半径缩放系数", effect: "缩放破片或爆炸的有效作用半径。" },
  radiusScales: { zh: "分级半径缩放系数", effect: "不同毁伤等级对应的作用半径缩放系数。" },
  oneSided: { zh: "单面装甲判定", effect: "设为 true 表示仅从正面进行法线穿透判定。" },
  hitTestType: { zh: "命中检测类型", effect: "指定该部件/材质的碰撞与射线命中检测模式。" },
  partClass: { zh: "毁伤部件类别", effect: "标识该毁伤模块所属的功能分类（如发动机/弹药/乘员/装甲）。" },
  armor_type: { zh: "装甲材质类型", effect: "引用 armor_classes.blk 中定义的装甲材质名称。" },
  xrayColor: { zh: "内构透视颜色", effect: "车库内构预览与命中回放中该材质/部件的高亮显示颜色。" },
  penetration: { zh: "穿深基准值 (mm)", effect: "该预设或毁伤分支对应的装甲穿透深度（毫米）。" },
  damage: { zh: "基础毁伤值", effect: "命中部件或乘员时扣除的基础生命值。" },
  damageType: { zh: "毁伤类型标识", effect: "指定该效果归属的毁伤机制（如 kinetic / explosion / shatter / fire / pressure）。" },
  isDamageRelative: { zh: "按百分比扣除生命值", effect: "设为 true 时伤害值按目标最大生命值比例计算，而非绝对数值。" },
  angles: { zh: "破片散布角度范围", effect: "定义次生破片锥的最小/最大扩散半角（度）。" },
  size: { zh: "破片/弹体尺寸参数", effect: "影响破片碰撞体积与命中判定面积。" },
  distance: { zh: "有效作用距离 (m)", effect: "破片或毁伤效果能够维持伤害的最大传播距离。" },
  dist: { zh: "判定距离 (m)", effect: "触发衰减或判定切换的距离阈值。" },

  // Fire, Repair & Damage Model Parts
  onHitChanceMultFire: { zh: "被击中起火概率倍率", effect: "调节该部件或材质受击后引燃起火的概率系数。" },
  fireDamagePowerRel: { zh: "起火每秒相对损伤", effect: "起火状态下每秒扣除部件最大生命值的比例。" },
  nonExtinguishFireTime: { zh: "不可熄灭燃烧时长 (s)", effect: "起火后前多少秒内无法自动熄灭。" },
  engineExtinguishFireSpeed: { zh: "高速气流灭火风速 (m/s)", effect: "飞机俯冲增速达到该空速时可尝试吹灭发动机起火。" },
  engineExtinguishFireSpeedChance: { zh: "高速气流灭火概率", effect: "达到吹灭空速时成功灭火的概率。" },
  partRepairHp: { zh: "修复后恢复生命值", effect: "战地维修完成后该部件恢复到的生命值。" },
  hpForRepair: { zh: "触发维修生命值阈值", effect: "部件生命值低于该值时允许玩家发起战地维修。" },
  hpMin: { zh: "最小基础生命值", effect: "部件或装甲板按面积计算生命值时的下限值。" },
  hpMax: { zh: "最大基础生命值", effect: "部件或装甲板按面积计算生命值时的上限值。" },
  hpPerSq: { zh: "单位面积生命值", effect: "每平方米部件/装甲面积对应的生命值密度。" },
  deadExplProb: { zh: "摧毁殉爆概率", effect: "该部件（如弹药架/油箱）生命值归零时直接引发殉爆的概率。" },
  fireTrace: { zh: "火焰尾迹特效", effect: "起火或燃烧弹飞行时绑定的火焰拖尾特效名称。" },
  explMat: { zh: "爆炸材质映射", effect: "命中不同地面/物体材质时对应的爆炸反馈材质类型。" },

  // World Physics, Tires, Physmat & Car Common
  physMaterial: { zh: "物理地面材质", effect: "对应地形/路面材质标识（如泥地、雪地、公路、沙地）。" },
  rollingFrictionK: { zh: "滚动阻力系数", effect: "载具在该材质地面行驶时的滚动阻力倍率，越小越顺滑。" },
  frictionMultiplier: { zh: "抓地摩擦倍率", effect: "履带或轮胎在该地面上的附着摩擦倍率，越大越不易打滑。" },
  isWater: { zh: "是否为水域材质", effect: "标记该物理材质是否按水面浮力与水阻处理。" },
  shakeMultiplier: { zh: "颠簸震动倍率", effect: "载具驶过该材质地形时的镜头与悬挂震动幅度系数。" },
  maxRPM: { zh: "默认最大转速 (RPM)", effect: "通用车辆底盘的默认发动机最高转速。" },
  idleRPM: { zh: "默认怠速转速 (RPM)", effect: "通用车辆底盘的默认发动机怠速转速。" },
  autoClutchRPM: { zh: "自动离合结合转速 (RPM)", effect: "自动挡起步时离合器开始结合的发动机转速。" },
  brakingCoeff: { zh: "通用制动系数", effect: "车辆刹车时的基础制动力倍率。" },
  inertia: { zh: "转动惯量", effect: "影响旋转或加速响应快慢的惯量参数。" },
  speed: { zh: "基准速度 (m/s)", effect: "该曲线或物理规则对应的速度阈值。" },
  minSpeed: { zh: "最低生效速度 (m/s)", effect: "低于该速度时不触发对应效果或破片伤害。" },
  caliber: { zh: "基准口径 (m)", effect: "规则匹配的弹药口径参考值。" },
  period: { zh: "判定周期 (s)", effect: "周期性伤害、过热或状态刷新的时间间隔。" },
  cut: { zh: "截断阈值", effect: "数值达到该阈值时截断或切换计算分支。" },
  pow_coef: { zh: "幂次指数系数", effect: "非线性公式中的幂指数权重。" },
  fk: { zh: "摩擦/阻力系数 fk", effect: "物理或毁伤衰减公式中的比例系数。" },
  iak: { zh: "入射角衰减系数", effect: "随入射角变化调整效果强度的系数。" },
  multiplier: { zh: "全局倍率系数", effect: "对该项规则最终结果生效的统一乘算倍率。" },
  value: { zh: "参数基准值", effect: "该全局规则条目的核心数值。" },
  emitVelocityScale: { zh: "抛射初速倍率", effect: "破片或粒子发射初速度的缩放倍率。" },
  speedToSpawnRate: { zh: "速度-生成率映射", effect: "运动速度对粒子/破片生成速率的映射。" },

  // Crew Skills, Warpoints, Modifications & Rank (char.vromfs.bin)
  max_skill_level: { zh: "技能最高等级上限", effect: "乘员组该项技能可点到的最高级数（原版通常为 5 级，对应 50 点细粒度）。" },
  use_leadership: { zh: "受车长领导力加成", effect: "设为 true 表示车长领导力技能会按比例提升此项技能表现。" },
  use_specializations: { zh: "受专家/王牌资格加成", effect: "设为 true 表示购买专家 (+3) 和王牌 (+2) 乘员资格时提升此项技能。" },
  tier: { zh: "改装件层级 (Tier)", effect: "改装件在研发界面中所属的 1~4 级行位。" },
  additiveBulletMod: { zh: "叠加式弹链改装", effect: "设为 true 表示该弹链改装在保留基础弹链的同时追加可选弹种。" },
  bulletMod: { zh: "弹链改装标识", effect: "标记该改装件属于武器弹链/弹药解锁类改装。" },
  modRequired: { zh: "前置依赖改装件", effect: "研发本改装件前必须先解锁的前置改装件名称。" },
  modOverdriveType: { zh: "改装件超频类型", effect: "指定改装件对载具性能的增益类别。" },
  modUpgradeType: { zh: "改装件升级类别", effect: "标识改装件归属的防护/机动/火力升级槽位。" },
  weaponMod: { zh: "武器类改装标记", effect: "设为 true 表示该改装件用于解锁挂载或替换武器。" },
  isTurretBelt: { zh: "自卫炮塔弹链", effect: "标记该改装件为轰炸机/攻击机自卫机枪塔专用弹链。" },
  rcostAddParam: { zh: "维修费附加系数", effect: "安装该改装件后增加的载具基础维修费比例。" },
  requiresModelReload: { zh: "需要重载 3D 模型", effect: "装备/卸载该改装件时是否触发机库载具外观重载。" },
  ecsGunModTemplate: { zh: "ECS 武器改装模板", effect: "绑定到 ECS 实体的武器改装组件模板名称。" },
  unit: { zh: "适用载具类型/ID", effect: "限定该规则或奖励条目作用的载具类别或具体 ID。" },
  defaultUnit: { zh: "默认回退载具", effect: "未命中特定规则时使用的默认载具配置。" },
  isReserve: { zh: "是否为初始白板车", effect: "标识该条目是否仅对初始免费载具生效。" },
  group: { zh: "规则分组名称", effect: "将该条目归类到对应的全局逻辑分组。" },
  my: { zh: "己方目标系数", effect: "作用于己方/玩家自身时的判定或奖励倍率。" },
  enemy: { zh: "敌方目标系数", effect: "作用于敌方单位时的判定或奖励倍率。" },
  condition: { zh: "触发条件", effect: "该全局规则或奖励生效所需满足的前提条件。" },
  template: { zh: "引用模板名称", effect: "继承或引用的基础配置模板。" },
  bf_class: { zh: "战场类别标识", effect: "指定该规则适用的兵种/战场类型。" },
  platform_lock: { zh: "平台锁定限制", effect: "限制该条目仅在特定平台生效。" },
  fx: { zh: "特效资源名称", effect: "触发时播放的粒子或视觉特效标识。" },
  destroyedFxType: { zh: "摧毁特效类型", effect: "弹丸/部件被摧毁时播放的特效类型。" },
  destroyedFxChance: { zh: "摧毁特效触发概率", effect: "触发摧毁特效的概率（0~1）。" },
  ricochetedFxType: { zh: "跳弹特效类型", effect: "发生跳弹时播放的火花/烟尘特效类型。" },
  ricochetedFxChance: { zh: "跳弹特效触发概率", effect: "跳弹时播放特效的概率（0~1）。" },

  // Water ricochet, bomb curves, damage_types & damage_system
  degToWater: { zh: "入水跳弹临界角 (°)", effect: "弹丸或航弹命中水面触发跳弹的入射角度阈值。" },
  speed2probability: { zh: "速度-跳弹概率映射", effect: "不同弹速对应的跳弹触发概率插值点。" },
  inherit: { zh: "继承父级毁伤类型", effect: "该毁伤类型所继承的基础毁伤模板名称。" },
  value0: { zh: "0 基准曲线值", effect: "航弹或毁伤衰减曲线在起始点的基准系数。" },
  value00: { zh: "0.0 节点系数", effect: "曲线在 0.0 位置对应的系数。" },
  value02: { zh: "0.2 节点系数", effect: "曲线在 0.2 位置对应的系数。" },
  value05: { zh: "0.5 节点系数", effect: "曲线在 0.5 位置对应的系数。" },
  value10: { zh: "1.0 节点系数", effect: "曲线在 1.0 位置对应的系数。" },
  value00deg: { zh: "0° 角度衰减系数", effect: "0° 入射角下的航弹/爆炸衰减系数。" },
  value45deg: { zh: "45° 角度衰减系数", effect: "45° 入射角下的航弹/爆炸衰减系数。" },
  value60deg: { zh: "60° 角度衰减系数", effect: "60° 入射角下的航弹/爆炸衰减系数。" },
  underwaterPenetrationScale: { zh: "水下穿深倍率", effect: "弹丸或爆炸在水下传播时的穿深缩放系数。" },
  underwaterDamageScale: { zh: "水下毁伤倍率", effect: "水下命中或爆炸时的伤害缩放系数。" },
  underwaterRadiusScale: { zh: "水下作用半径倍率", effect: "水下爆炸有效杀伤半径的缩放系数。" },
  minCaliberForSlopeEffect: { zh: "斜甲计算最小口径 (m)", effect: "低于该口径的弹丸不应用特定斜甲转正公式。" },
  maxArmorEffectiveScale: { zh: "装甲最大等效倍率上限", effect: "极端大倾角下装甲等效厚度的最大封顶倍数。" },
  armorBreachK: { zh: "破甲击穿系数", effect: "装甲板被击穿产生破口时的判定系数。" },
  cumulativeThicknessThreshold: { zh: "聚能射流最小触发厚度 (mm)", effect: "破甲弹金属射流产生次生破片的装甲厚度阈值。" },
  cumulativePierceThreshold: { zh: "聚能射流穿深阈值", effect: "聚能射流触发穿透后效的最低余量穿深。" },
  cumulativeAirArmor: { zh: "聚能射流空气等效装甲", effect: "金属射流在车内空气中穿行时每米折合的等效钢甲厚度。" },
  waterArmorThicknessEquivalent: { zh: "水体等效装甲系数", effect: "弹丸穿水时每米水深折合的均质钢等效厚度。" },
  groundArmorThicknessEquivalent: { zh: "泥土等效装甲系数", effect: "弹丸穿过地面掩体时每米泥土折合的等效钢甲厚度。" },
  ricochetNormalRandomMult: { zh: "装甲跳弹法线随机扰动", effect: "发生跳弹时出射方向的随机角度扰动幅度。" },
  ricochetNormalRandomMultGround: { zh: "地面跳弹法线随机扰动", effect: "地面跳弹时出射方向的随机扰动幅度。" },
  damageToHpRicochetThreshold: { zh: "跳弹损伤判定阈值", effect: "决定跳弹后是否对命中部件扣除残余生命值的阈值。" },

  // Engine & Gun Overheat (overheat.blk / overheat_supersonic.blk)
  engineOverheatCooldownTime: { zh: "发动机过热冷却时间 (s)", effect: "发动机进入过热状态后恢复至安全温度所需的冷却时长。" },
  engineOverheatTime: { zh: "发动机允许过热时长 (s)", effect: "发动机持续超温多久后开始产生结构损伤。" },
  engineCooldownTime: { zh: "发动机常规降温时间 (s)", effect: "收油门后发动机从高温回落至正常温度的基准时间。" },
  engineTempAfterOverheat: { zh: "过热后回落目标温度", effect: "发动机过热保护触发后回落到的基准温度比例。" },
  gunOverheatCooldownTime: { zh: "火炮过热冷却时间 (s)", effect: "机炮/机枪过热卡壳后恢复可射击所需的冷却时长。" },
  gunOverheatTime: { zh: "火炮连续射击过热时间 (s)", effect: "持续开火触发过热与散布恶化的基准时长。" },
  gunCooldownTime: { zh: "火炮常规散热时间 (s)", effect: "停火后炮管热量完全散尽所需的基准时间。" },
  gunTempAfterOverheat: { zh: "火炮过热后残留温度", effect: "过热后炮管保持的初始温度比例。" },

  // Warpoints & Rank multipliers
  exp_fighter: { zh: "战斗机奖励/权重系数", effect: "针对战斗机（Fighter）类别的收益或重生点系数。" },
  exp_bomber: { zh: "轰炸机奖励/权重系数", effect: "针对轰炸机（Bomber）类别的收益或重生点系数。" },
  exp_assault: { zh: "攻击机奖励/权重系数", effect: "针对攻击机（Strike Aircraft）类别的收益或重生点系数。" },
  exp_helicopter: { zh: "直升机奖励/权重系数", effect: "针对直升机类别的收益或重生点系数。" },
  exp_tank: { zh: "中轻坦奖励/权重系数", effect: "针对中型/轻型坦克类别的收益或重生点系数。" },
  exp_heavy_tank: { zh: "重型坦克奖励/权重系数", effect: "针对重型坦克类别的收益或重生点系数。" },
  exp_tank_destroyer: { zh: "坦歼奖励/权重系数", effect: "针对坦克歼击车类别的收益或重生点系数。" },
  exp_SPAA: { zh: "防空车奖励/权重系数", effect: "针对防空车（SPAA）类别的收益或重生点系数。" },
  exp_destroyer: { zh: "驱逐舰奖励/权重系数", effect: "针对驱逐舰类别的收益或重生点系数。" },
  exp_cruiser: { zh: "巡洋舰奖励/权重系数", effect: "针对巡洋舰类别的收益或重生点系数。" },
  exp_torpedo_boat: { zh: "鱼雷艇奖励/权重系数", effect: "针对鱼雷快艇类别的收益或重生点系数。" },
  exp_gun_boat: { zh: "炮艇奖励/权重系数", effect: "针对武装炮艇类别的收益或重生点系数。" },
  exp_torpedo_gun_boat: { zh: "鱼雷炮艇奖励/权重系数", effect: "针对鱼雷炮艇类别的收益或重生点系数。" },
  exp_submarine_chaser: { zh: "猎潜艇奖励/权重系数", effect: "针对猎潜艇类别的收益或重生点系数。" },
  exp_naval_ferry_barge: { zh: "驳船奖励/权重系数", effect: "针对武装驳船类别的收益或重生点系数。" },
  maxRespawnPointsMul: { zh: "最大重生点消耗倍率", effect: "同兵种多次重生时重生点消耗递增的封顶倍率。" },
  br_diff_mul_Air: { zh: "空战分房差重生点倍率", effect: "分房权重高于本车时对空战重生点消耗的减免系数。" },
  br_diff_mul_Tank: { zh: "陆战分房差重生点倍率", effect: "分房权重高于本车时对陆战重生点消耗的减免系数。" },
  max_br_diff: { zh: "最大生效分房差", effect: "计算重生点减免或跨权奖励时的最大权重差上限。" },
  spawn_pow: { zh: "重生点递增幂指数", effect: "控制连续重生时重生点成本增长的曲线幂次。" },
  useSpawnCostMulForWeapon: { zh: "挂载武器计入重生点倍率", effect: "设为 true 表示副武器挂载额外消耗随重生次数放大。" },
  useSpawnCostMulForBullet: { zh: "特殊弹药计入重生点倍率", effect: "设为 true 表示特殊弹种消耗随重生次数放大。" },
  crewExp: { zh: "乘员组经验转化系数", effect: "局内研发点转化为乘员组技能经验的比例系数。" },
  accuracyMultiplier: { zh: "精度倍率", effect: "对应等级/模式下的火炮或 AI 射击精度倍率。" },
  densityMultiplier: { zh: "弹幕/破片密度倍率", effect: "对应等级或模式下的弹幕或分布密度系数。" },
  redBlackoutMultiplier: { zh: "红视/黑视过载倍率", effect: "高过载下飞行员黑视与红视累积速率的缩放倍率。" },
  bonusPercent: { zh: "加成百分比 (%)", effect: "达成条件或连杀/活动奖励时的额外收益百分比。" },
  kills: { zh: "击杀数阈值", effect: "触发该阶段奖励或成就所需的击杀数量。" },
  cost: { zh: "基础银狮费用", effect: "该全局条目的基础银狮消耗。" },
  costGold: { zh: "金鹰费用", effect: "该全局条目的金鹰消耗。" },
};

export const GLOBAL_CONTEXT_RULES: readonly ContextParamRule[] = [
  { domains: ["global"], pathIncludes: "explosiveTypeToPressure", name: "p0", zh: "超压曲线控制点 P0", effect: "装药质量到超压半径/穿深/伤害的第 0 个插值点。" },
  { domains: ["global"], pathIncludes: "explosiveTypeToSplash", name: "p0", zh: "爆炸溅射曲线控制点 P0", effect: "装药质量到爆炸溅射半径/穿深/伤害的第 0 个插值点。" },
  { domains: ["global"], pathIncludes: "explosiveTypeToShatters", name: "p0", zh: "破片曲线控制点 P0", effect: "装药/弹体质量到破片半径/穿深/数量的第 0 个插值点。" },
  { domains: ["global"], pathIncludes: "yieldToExplosionParameters", name: "penetration", zh: "核爆冲击波穿深 (mm)", effect: "核爆范围内冲击波对装甲的等效穿深（毫米）。" },
  { domains: ["global"], pathIncludes: "yieldToExplosionParameters", name: "damage", zh: "核爆中心毁伤值", effect: "核爆核心区域的绝对毁伤数值。" },
];

export const GLOBAL_SECTION_RULES: readonly SectionRule[] = [
  { id: "g_explosive_types", order: 1, titleZh: "炸药当量表 (TNT Equivalent)", titleEn: "Explosive Types", topBlocks: ["explosiveTypes"], nameKeywords: ["strengthEquivalent", "brisanceEquivalent"] },
  { id: "g_pressure_splash", order: 2, titleZh: "爆炸溅射、超压与核爆曲线", titleEn: "Splash, Overpressure & Nuclear", topBlocks: ["explosiveTypeToSplashParams", "explosiveTypeToPressureParams", "explosiveTypeToPressureOpenParams", "explosiveTypeToSplashParamsUnderwater", "explosiveTypeToPressureParamsUnderwater", "yieldToExplosionParameters"], pathKeywords: ["pressure", "splash", "yield"] },
  { id: "g_shatters", order: 3, titleZh: "破片与击穿后效预设", titleEn: "Shatters & Secondary Spall", topBlocks: ["explosiveTypeToShattersParams"], pathKeywords: ["shatter", "spall", "preset"], nameKeywords: ["shatter", "countPortion"] },
  { id: "g_armor_ricochet", order: 4, titleZh: "装甲材质、跳弹与斜甲等效", titleEn: "Armor, Ricochet & Slope Effect", pathKeywords: ["armor", "ricochet", "slope"], nameKeywords: ["armorQuality", "ricochet", "caliberToArmor"] },
  { id: "g_fire_dm", order: 5, titleZh: "起火、灭火与部件毁伤", titleEn: "Fire, Extinguish & DM Parts", pathKeywords: ["fire", "damage", "repair", "dm", "part"], nameKeywords: ["Fire", "Repair", "hpMin", "hpMax", "deadExplProb"] },
  { id: "g_crew", order: 6, titleZh: "乘员组技能与等级曲线", titleEn: "Crew Skills & Level Curves", pathKeywords: ["crew", "skill", "tank", "air", "ship", "gunner", "driver", "loader", "commander", "pilot"], nameKeywords: ["max_skill_level", "use_leadership", "use_specializations", "level"] },
  { id: "g_mods_econ", order: 7, titleZh: "改装件、奖励系数与研发规则", titleEn: "Mods, Warpoints & Research", pathKeywords: ["mod", "reward", "warpoint", "rank", "exp", "award"], nameKeywords: ["tier", "bulletMod", "rcostAddParam", "modRequired"] },
  { id: "g_world_phys", order: 8, titleZh: "物理材质、过热与底盘通用参数", titleEn: "World Physics, Overheat & Chassis", pathKeywords: ["phys", "tire", "car", "overheat", "material", "engine", "water", "ground"], nameKeywords: ["rollingFriction", "frictionMultiplier", "maxRPM", "brakingCoeff"] },
  { id: "g_other", order: 99, titleZh: "其他全局参数", titleEn: "Other Global Parameters" },
];
