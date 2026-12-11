import type { CommonGroupRule, ContextParamRule, ParamMeta, SectionRule } from "./types.ts";

/** Ground vehicles (tankmodels / wheeled_vehicles) dedicated parameter dictionary. */
export const GROUND_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  maxFwdSpeed: { zh: "AI/简化最大前进速度 (km/h)", effect: "影响 AI 驾驶或简化物理前进极速；玩家载具实际极速由 VehiclePhys 传动与马力决定。" },
  maxRevSpeed: { zh: "AI/简化最大倒车速度 (km/h)", effect: "影响 AI 驾驶或简化物理倒车极速；玩家载具实际倒车极速由倒档齿比决定。" },
  speedYaw: { zh: "炮塔水平方向机转速 (°/s)", effect: "调大可加快炮塔水平旋转速度，调小则减慢。" },
  speedPitch: { zh: "火炮高低机俯仰转速 (°/s)", effect: "调大可加快火炮上下俯仰速度，调小则减慢。" },
  yaw: { zh: "炮塔/武器水平射界 [左限, 右限] (°)", effect: "扩大区间可增加炮塔或固定火炮的水平射界范围。" },
  pitch: { zh: "火炮俯仰角范围 [俯角, 仰角] (°)", effect: "调小下限可增加俯角，调大上限可增加仰角。" },
  power: { zh: "发动机功率 / 马力 (hp)", effect: "调大可提升地面载具加速与爬坡能力。" },
  head: { zh: "炮塔/武器头部骨骼节点名", effect: "该炮塔或武器头部绑定的骨骼节点（如 bone_turret），决定旋转与瞄准动画的基准；一般保持默认。" },
  tier: { zh: "改装件层级 (1–4)", effect: "该改装件在改装界面中的层级编号，用于分组与研发顺序；不改变性能。" },
  steeringTau: { zh: "转向响应时间常数（引擎内部值）", effect: "转向输入到车体偏转的滤波时间常数；调小转向更跟手。" },
  steeringSpd: { zh: "转向角速度（引擎内部值）", effect: "转向偏转的最大角速度。" },
  steeringNeutralSpd: { zh: "转向回中速度（引擎内部值）", effect: "松开转向后回到中位的速度。" },
  steeringSideGearRatio: { zh: "转向侧向齿比", effect: "转向时侧向传动使用的齿比。" },
  steeringToMaxGearRatio: { zh: "转向至最大齿比", effect: "转向联动到最大齿比时的传动比。" },
  steeringToEnableBrake: { zh: "转向联动制动开关", effect: "转向到极限时是否联动制动。" },
  steeringSensMult: { zh: "转向灵敏度倍率", effect: "转向输入灵敏度的倍率。" },
  trackCntPeriod: { zh: "履带接触点周期（引擎内部值）", effect: "履带接触点更新的周期参数。" },
  planeStartSpeed: { zh: "支援飞机起始速度（引擎内部值）", effect: "呼叫空中支援时支援飞机的起始速度。" },
  hasDmg2: { zh: "启用二级毁伤模型", effect: "控制是否启用精细毁伤判定，通常保持默认。" },
  rearmSmokeTimeOnField: { zh: "战地烟雾弹补给时间 (s)", effect: "调小可加快在占领点补充烟雾弹的速度。" },
  minDistBetween: { zh: "单位间最小防重叠间距 (m)", effect: "用于编队或刷新时的最小安全间隔距离。" },
  radarAnimVar: { zh: "雷达天线旋转动画变量名", effect: "绑定雷达天线 3D 旋转动画参数名。" },
  onRadarAs: { zh: "雷达回波目标类型标签", effect: "决定该载具在敌方雷达上被识别为履带、轮式、飞机或直升机特征。" },
  destroysRendInstances: { zh: "可碾压破坏场景小物件", effect: "设为 true 允许载具撞毁栅栏、路灯等场景可破坏物件。" },
  destroysTrees: { zh: "可撞倒树木开关", effect: "设为 true 允许载具直接压倒树木通行。" },
  partDamageFx: { zh: "部件受损基础火花/碎屑特效", effect: "绑定内构或装甲受损时播放的基础特效。" },
  damagedExhaustFx: { zh: "发动机受损排气管黑烟特效", effect: "绑定发动机受损后排气管喷出的浓烟特效。" },
  thermalExhaustFx: { zh: "热成像视角尾气热源特效", effect: "控制热成像瞄具中排气管尾气的红外特征。" },
  collisionSphere0: { zh: "主碰撞判定球体 0 [x, y, z, 半径]", effect: "用于粗略碰撞与障碍物检测的球体范围。" },
  collisionSphere1: { zh: "辅助碰撞判定球体 1 [x, y, z, 半径]", effect: "辅助碰撞检测球体范围。" },
  support_unit_class: { zh: "呼叫炮火支援的火炮单位类型", effect: "指定该载具呼叫炮击支援时对应的后台火炮实体。" },
  support_unit_tag: { zh: "呼叫支援类型标签", effect: "标记该支援技能类型（如 artillery 炮击支援）。" },
  changeTimeMult: { zh: "乘员伤亡换位耗时倍率", effect: "调小（如 0.2）可大幅缩短炮手或驾驶员阵亡后其他乘员接替岗位的时间。" },
  defaultDistance: { zh: "默认火炮交汇距离 (m)", effect: "设定翼载机枪/机炮的默认弹道交汇归零距离。" },
  damagedFireFx: { zh: "受损回火火焰特效", effect: "发动机受损时排气管回火特效，纯视觉参数。" },
  thermalFireFx: { zh: "热成像视角回火特效", effect: "热成像下的排气管回火特征，纯视觉参数。" },
  backfireSound: { zh: "发动机回火音效事件名", effect: "绑定排气管回火时的音效资源。" },
  autoSightDistanceCorrection: { zh: "激光测距自动装定密位", effect: "设为 true 时测距完成后自动修正火炮仰角与瞄具密位，设为 false 需手动抬炮。" },
  maxRPM: { zh: "发动机最大转速 (RPM)", effect: "调大直接按比例提高各档位理论极速与资料卡最高时速（建议配合调大 horsePowers）。" },
  minRPM: { zh: "发动机怠速/最小转速 (RPM)", effect: "影响低速起步与怠速声音，一般无需大幅修改。" },
  maxRpm: { zh: "发动机最大转速 (RPM)", effect: "调大直接按比例提高各档位理论极速与资料卡最高时速。" },
  minRpm: { zh: "发动机最小转速 (RPM)", effect: "影响低速怠速转速，一般保持默认。" },
  driveGearRadius: { zh: "主动轮半径 (m)", effect: "调大可在相同转速下提高车速，但会轻微降低轮边牵引扭矩。" },
  mainGearRatio: { zh: "主减速比", effect: "数值越小极速越高但起步加速变慢；数值越大起步越猛但极速降低。" },
  sideGearRatio: { zh: "侧减速比", effect: "数值越小极速越高；数值越大爬坡与低速扭矩更强。" },
  gearRatio: { zh: "档位齿比", effect: "绝对值越小极速越高，绝对值越大低速扭矩越强。" },
  neutralGearRatio: { zh: "空挡原地转向齿比", effect: "调小或配合高马力可加快原地中心转向速度。" },
  maxBrakeForce: { zh: "最大制动力 (N)", effect: "调大可大幅缩短急刹距离（高速改车建议同步调大）。" },
  useNeutralGear: { zh: "启用原地中心转向", effect: "设为 true 可让坦克支持原地零半径转向。" },
  fricFrontal: { zh: "正面摩擦系数", effect: "调大抓地力更强、起步不打滑且爬坡能力更强。" },
  fricSideRot: { zh: "侧向旋转摩擦系数", effect: "调小可减小原地转向阻力、让坦克转向更快。" },
  tracksTensionK: { zh: "履带张力系数", effect: "影响履带贴合与弹跳表现，一般保持默认。" },
  wheelRadius: { zh: "负重轮半径 (m)", effect: "影响车轮碰撞与通过性，需与模型匹配，一般不改。" },
  springStiffness: { zh: "悬挂弹簧刚度", effect: "调大车身更硬、急刹点头更轻；过硬会导致颠簸。" },
  damping: { zh: "悬挂阻尼系数", effect: "调大可更快抑制开火或急刹后的车身晃动。" },
  maxTravelUp: { zh: "悬挂最大上行程 (m)", effect: "调大增强崎岖地形滤震能力。" },
  maxTravelDown: { zh: "悬挂最大下行程 (m)", effect: "调大增强过坑时履带接地性。" },
  trackMass: { zh: "单侧履带质量 (kg)", effect: "影响履带转动惯量与全车重量分布。" },
  CenterOfGravityClampY: { zh: "重心垂直高度钳位区间 [低, 高]", effect: "限制车身重心 Y 轴允许偏移范围，调低可显著防侧翻。" },
  suspensionOffsets: { zh: "悬挂安装偏移量 (x, y, z)", effect: "定义负重轮悬挂相对车体的基准行程偏移。" },
  defaultGearRadius: { zh: "默认主动/诱导轮半径 (m)", effect: "未单独指定时履带车轮的默认物理半径。" },
  frontBackGearRadius: { zh: "首尾轮（主动/诱导轮）半径 (m)", effect: "定义履带最前与最后车轮的物理碰撞半径。" },
  defaultDampeningForce: { zh: "悬挂默认阻尼力 [压缩, 回弹]", effect: "调大可更快稳住急刹与开火后的车身点头晃动。" },
  dampeningRelaxationRatio: { zh: "悬挂回弹阻尼比例", effect: "控制弹簧伸张回弹阶段的吸振阻尼强弱。" },
  dampeningCompressionRatio: { zh: "悬挂压缩阻尼比例", effect: "控制弹簧受压阶段的吸振阻尼强弱。" },
  animationMultiplier: { zh: "履带滚动动画速度倍率", effect: "匹配履带贴图滚动与实际车速的视觉同步系数。" },
  topGearRadius: { zh: "托带轮（上支撑轮）半径 (m)", effect: "定义履带上方支撑轮的物理半径。" },
  trackMesh: { zh: "物理履带板 3D 模型名", effect: "指定单节动态物理履带的 3D 模型资源，纯外观参数。" },
  trackLen: { zh: "单节履带板长度 (m)", effect: "定义动态履带每节链板的长度，用于履带贴合计算。" },
  trackCount: { zh: "单侧履带板总节数", effect: "定义整条履带由多少节履带板拼成，纯外观参数。" },
  trackFadeTime: { zh: "车辙印记淡出消失时间 (s)", effect: "履带压过地面留下的车辙印保留时长。" },
  trackStartOffset: { zh: "履带起始贴图偏移量", effect: "微调履带板初始对齐位置，纯外观参数。" },
  trackMaxHeight: { zh: "履带最大垂直高度包络 (m)", effect: "定义履带物理模拟的高度边界。" },
  wheel_l_drive: { zh: "左侧主动轮半径 / 毁伤权重", effect: "定义左侧主动轮的物理半径或在履带受损中的权重。" },
  wheel_r_drive: { zh: "右侧主动轮半径 / 毁伤权重", effect: "定义右侧主动轮的物理半径或在履带受损中的权重。" },
  trackMaxSinking: { zh: "履带松软地面最大下陷深度 (m)", effect: "控制泥地/雪地行驶时履带陷入地面的视觉与物理深度。" },
  trackEmitSparks: { zh: "硬地行驶履带摩擦火花开关", effect: "控制坦克在柏油/石板路高速行驶时是否迸发火花。" },
  trackConnector: { zh: "启用履带连接销物理约束", effect: "控制物理履带板之间的衔接约束开关。" },
  horDriveDm: { zh: "水平方向机毁伤节点 (DM)", effect: "绑定炮塔水平转动机构的内构节点，受损时将导致炮塔无法水平转动。" },
  verDriveDm: { zh: "高低机毁伤节点 (DM)", effect: "绑定火炮俯仰机构的内构节点，受损时将导致火炮无法俯仰。" },
  loaderDm: { zh: "装填手毁伤节点 (DM)", effect: "绑定装填手内构节点，受损时影响装填速度。" },
  autoLoader: { zh: "自动装弹机开关", effect: "设为 true 使装填时间不受乘员技能或装填手阵亡影响。" },
  salvoAmount: { zh: "单次齐射数量", effect: "调大可在单次射击中同时发射更多弹药/火箭。" },
  velRange: { zh: "AI 优先接战目标速度区间（单位未证实）", effect: "定义该优先级规则覆盖的目标速度范围 [最小, 最大]；客户端无换算。" },
  altRange: { zh: "AI 优先接战目标高度区间（单位未证实）", effect: "定义该优先级规则覆盖的目标高度范围 [最低, 最高]；客户端无换算。" },
  distRange: { zh: "AI 优先接战直线距离区间（单位未证实）", effect: "定义该优先级规则覆盖的直线距离范围 [最近, 最远]；客户端无换算。" },
  groundRangeRange: { zh: "AI 优先接战水平距离区间（单位未证实）", effect: "定义该优先级规则覆盖的水平投影距离范围 [最近, 最远]；客户端无换算。" },
  massRange: { zh: "AI 优先接战目标质量区间（单位未证实）", effect: "按目标质量筛选 AI 优先攻击的目标类型；不能照搬吨位(t)。" },
  priority: { zh: "优先级权重", effect: "调整该条目在所属队列、供油或接战系统中的优先顺序权重。" },
  targetMsl: { zh: "允许 AI 拦截来袭导弹", effect: "设为 true 允许该近防炮/副炮自动锁定并拦截敌方导弹。" },
  shellGroundRangeMax: { zh: "AI 对地/对海最大开火射程（单位未证实）", effect: "限制 AI 副炮对地面或水面目标自动开火的最远距离；单位未证实。" },
  targetPriorityDefault: { zh: "AI 默认目标优先级分值", effect: "未命中特殊规则时的默认目标接战权重。" },
  targetPriorityMin: { zh: "AI 最低接战优先级阈值", effect: "低于该优先级的目标 AI 将忽略不开火。" },
  shellMassRange: { zh: "AI 优先拦截炮弹质量区间（单位未证实）", effect: "定义近防/防空系统筛选目标弹药的质量范围；单位未证实。" },
  shellSpeedRange: { zh: "AI 优先拦截炮弹速度区间（单位未证实）", effect: "定义近防/防空系统筛选来袭目标的速度范围；单位未证实。" },
  secondGunnerDm: { zh: "副炮手/备用炮手毁伤节点 (DM)", effect: "主炮手阵亡后接管该炮塔的副炮手内构节点。" },
  emitterGenRange: { zh: "多管发射点编号生成范围", effect: "批量绑定连续编号的火箭巢/烟雾弹发射口节点范围。" },
  emitterGenFmt: { zh: "多管发射点节点命名模板", effect: "配合 emitterGenRange 自动生成发射口节点名，保持默认。" },
  createGunEffects: { zh: "生成炮口焰与后坐烟雾特效", effect: "控制该武器开火时是否播放炮口火光与烟雾粒子。" },
  AttackShellMaxRadius: { zh: "AI 拦截来袭炮弹/导弹最大半径 (m)", effect: "调大可扩大近防炮自动拦截来袭导弹的最大距离。" },
  forestallTime: { zh: "AI 火控前置预瞄时间 (s)", effect: "AI 副炮/防空炮追踪移动目标的提前量滤波时间。" },
  combustionTime: { zh: "弹药架起火燃烧持续时间 (s)", effect: "弹药架起火未立刻殉爆时的持续燃烧时长。" },
  detonateProb: { zh: "弹药架燃烧转殉爆概率", effect: "调小或设为 0 可大幅降低弹药架受损后发生殉爆摧毁的概率。" },
  detonatePortion: { zh: "弹药架起火殉爆波及比例区间", effect: "控制弹药架内参与殉爆的炮弹比例范围。" },
  endHitPower: { zh: "殉爆外缘衰减威力 [倍率, 威力]", effect: "定义弹药殉爆冲击波在最大杀伤半径边缘的剩余威力。" },
  wreckedPartId: { zh: "残骸关联弹药架编号", effect: "绑定载具摧毁后对应残骸显示的弹药架索引。" },
  rotatedTurret: { zh: "主旋转炮塔骨骼节点名", effect: "绑定该武器所属主炮塔的 3D 旋转节点。" },
  maxAdditionalPitch: { zh: "炮管额外附加仰角补偿 (°)", effect: "在基础仰角外允许的额外抬升角度微调。" },
  salvo: { zh: "单次齐射发射数量", effect: "调大可增加每次按键同时发射的烟雾弹/火箭/导弹枚数。" },
  hasNightVision: { zh: "该炮塔/武器具备夜视仪", effect: "设为 true 为该副炮/炮塔解锁夜视观瞄能力。" },
  stabilizerDmPart: { zh: "稳定器关联毁伤节点 (DM)", effect: "绑定火控/炮塔供电等内构节点，受损时将失去稳定器功能。" },
  shootingDmPart: { zh: "开火链路依赖毁伤节点 (DM)", effect: "绑定火控系统内构节点，受损时该武器将无法射击。" },
  ignoreLoaderPenalty: { zh: "免疫装填手阵亡装填惩罚", effect: "设为 true 后即使装填手阵亡也不拖慢装填速度。" },
  salvoDelay: { zh: "齐射组内各发间隔时间 (s)", effect: "单次齐射中每发烟雾弹或火箭之间的发射间隔。" },
  aimingFromBoneGun: { zh: "从炮管骨骼直接计算瞄准线", effect: "决定炮手瞄准基线是否直接绑定炮管节点。" },
  backupManualLoading: { zh: "自动装弹机损毁后允许手动装填", effect: "设为 true 后即使自动装弹机损毁，仍可由乘员手动装填开火。" },
  autoloader: { zh: "关联自动装弹机内构节点列表", effect: "绑定对应的自动装弹机与供电系统节点名，一般保持默认。" },
  nearArmorPower: { zh: "近距离爆炸穿甲能力 [穿深, 距离]", effect: "定义弹药殉爆在近距离能穿透的内部隔板厚度与距离。" },
  midArmorPower: { zh: "中距离爆炸穿甲能力 [穿深, 距离]", effect: "定义弹药殉爆在中距离的穿透能力与距离。" },
  farArmorPower: { zh: "远距离爆炸穿甲能力 [穿深, 距离]", effect: "定义弹药殉爆在远距离的穿透能力与距离。" },
  nearHitPower: { zh: "近距离爆炸毁伤威力 [威力, 距离]", effect: "定义弹药殉爆在近距离对周边模块造成的伤害值与距离。" },
  midHitPower: { zh: "中距离爆炸毁伤威力 [威力, 距离]", effect: "定义弹药殉爆在中距离对周边模块造成的伤害值与距离。" },
  farHitPower: { zh: "远距离爆炸毁伤威力 [威力, 距离]", effect: "定义弹药殉爆在远距离对周边模块造成的伤害值与距离。" },
  sightName: { zh: "炮手瞄具分划预设名", effect: "指定该载具默认使用的历史/现代瞄具分划板。" },
  nightVisionDmPart: { zh: "夜视/热成像关联毁伤节点 (DM)", effect: "绑定火控/观瞄内构节点，该部位受损时夜视热成像失效。" },
  sightSize: { zh: "车长周视镜画面视口尺寸", effect: "定义车长观瞄镜视角框的宽高比例。" },
  hidableInXrayViewer: { zh: "X 光内构视图可隐藏开关", effect: "控制车库 X 光视图下是否允许隐藏该附加装甲板，不影响实战。" },
  armorEffectiveThicknessMax: { zh: "装甲板最大等效厚度上限 (mm)", effect: "限制大倾角入射时该装甲板的最高等效厚度；调大更能跳弹/抗穿。" },
  genericArmorQuality: { zh: "动能弹抗穿等效材质系数", effect: "乘以物理厚度得出抗动能穿甲弹等效（如 1.2=高硬钢，调大直接提升抗穿深）。" },
  cumulativeArmorQuality: { zh: "破甲弹/导弹抗穿等效系数", effect: "决定复合装甲/间隔装甲对 HEAT 射流的等效防御倍率；调大显著增强防破甲。" },
  allowRicochet: { zh: "允许炮弹大倾角跳弹开关", effect: "设为 true 允许入射角过大时触发强制跳弹。" },
  notDamageType: { zh: "排除适用的伤害来源类型", effect: "指定哪类伤害（如 overheat 过热）不触发本条毁伤分支。" },
  full_expl: { zh: "完全殉爆概率权重", effect: "触发整车彻底殉爆摧毁的概率权重；设为 0 可大幅降低单发命中即殉爆的概率。" },
  cumulativeDamageMult: { zh: "破甲弹 (HEAT) 金属射流伤害倍率", effect: "调小可降低该部位受到破甲弹/反坦克导弹射流的毁伤。" },
  ignoreSolidDimension: { zh: "忽略实体厚度直接判定", effect: "用于乘员或小型精密部件的简化命中盒判定，一般保持默认。" },
  substitute: { zh: "乘员阵亡替补岗位", effect: "指定该乘员阵亡后由哪位乘员顶替其位置（如车长接替炮手）。" },
  genericEffectiveThicknessMax: { zh: "反应装甲 (ERA) 最大有效等效厚度 (mm)", effect: "调大可大幅提升该块爆炸反应装甲抗穿甲弹/破甲弹的等效防护。" },
  fireFx: { zh: "起火视觉特效预设", effect: "绑定载具起火时播放的火焰特效名称。" },
  nameTemplate: { zh: "节点命名模板", effect: "定义批量匹配模型节点或特效锚点时使用的名称模板。" },
  useVelocity: { zh: "特效继承载具速度", effect: "设为 true 时生成特效继承载具当前运动速度，设为 false 则静止生成。" },
  extraFx: { zh: "附加视觉特效名称", effect: "指定主特效之外同步播放的附加粒子特效名，纯视觉参数。" },
  xrayDmPart: { zh: "内构视图关联毁伤节点", effect: "指定车库 X-Ray 装甲预览中该层装甲对应的毁伤模块名，不影响实战防护。" },
  xrayTextThickness: { zh: "内构视图标注厚度 (mm)", effect: "仅控制车库 X-Ray 界面显示的参考装甲厚度数值，不影响实战计算。" },
  titleLoc: { zh: "内构视图标题键", effect: "指定车库 X-Ray 装甲层提示的本地化标题键。" },
  overrideTitle: { zh: "内构覆盖标题键", effect: "覆盖车库 X-Ray 预览中该内构部件的默认显示标题。" },
  hideDescription: { zh: "隐藏内构描述文本", effect: "设为 true 时在车库 X-Ray 预览中隐藏该部件的文字说明。" },
  kineticProtectionEquivalent: { zh: "抗动能弹等效防护厚度 (mm)", effect: "调大可提高该复合装甲或反应装甲对穿甲弹的等效防护厚度。" },
  cumulativeProtectionEquivalent: { zh: "抗破甲弹等效防护厚度 (mm)", effect: "调大可提高该复合装甲或反应装甲对破甲弹及反坦克导弹的等效防护厚度。" },
  cumulativeEffectiveThicknessMax: { zh: "破甲弹最大等效厚度上限 (mm)", effect: "调大可提高该装甲层抗聚能射流的等效厚度封顶值。" },
  solidArmorTestDepth: { zh: "实体装甲穿透检测深度 (m)", effect: "定义复合装甲内部计算连续等效厚度的射线检测深度。" },
  tandemPrechargeArmorQuality: { zh: "抗串联战斗部前级等效系数", effect: "调大可增强反应装甲对串联破甲弹前级装药的削弱效果。" },
  designationTurretIndex: { zh: "目标指示关联转塔编号", effect: "指定传感器或观瞄设备联动引导的武器转塔索引号。" },
  rcostAddParam: { zh: "改装件维修费附加系数", effect: "调小可降低安装该改装件后增加的载具维修费用。" },
  TrackSoundPath: { zh: "履带音效资源路径", effect: "指定履带行进音效库路径，纯音效参数。" },
  TrackSoundPathStudio: { zh: "履带 FMOD 音效路径", effect: "指定 FMOD 音频工程中的履带音效路径，纯音效参数。" },
  TrackSoundName: { zh: "履带行进音效事件名", effect: "绑定外部视角履带行进音效，纯音效参数。" },
  TrackSoundNameCockpit: { zh: "舱内履带音效事件名", effect: "绑定驾驶员/炮手舱内视角履带音效，纯音效参数。" },
  TrackSoundNameAi: { zh: "AI 履带音效事件名", effect: "绑定 AI 载具履带音效，纯音效参数。" },
  updateFromRangefinder: { zh: "交汇距离随测距仪自动更新", effect: "设为 true 时火炮交汇距离随测距结果动态调整。" },
  aimModeAvailable: { zh: "允许车长观瞄火控接管", effect: "设为 true 时车长视角可直接控制主炮瞄准与击发，设为 false 禁用。" },
  shellCasingExtractSound: { zh: "抛壳音效事件名", effect: "绑定开火后弹壳抛出时的音频事件，纯音效参数。" },
  leftLightPos: { zh: "左侧刹车灯坐标 (x, y, z)", effect: "定义车尾左侧刹车灯光源位置，纯视觉参数。" },
  lightInfluenceSize: { zh: "车灯光照影响范围", effect: "控制车灯光照覆盖范围，纯视觉参数。" },
  innerLightSize: { zh: "车灯核心光斑尺寸", effect: "控制刹车灯核心高亮区域尺寸，纯视觉参数。" },
  innerLightBrightnessFalloff: { zh: "车灯亮度衰减系数", effect: "控制刹车灯光晕向边缘衰减的速率，纯视觉参数。" },
  maxColorBrightness: { zh: "灯光最大色彩亮度", effect: "控制车灯光照峰值亮度，纯视觉参数。" },
  lightPatternSize: { zh: "灯光投影光斑尺寸", effect: "控制灯光投影图案大小，纯视觉参数。" },
  manufacturer: { zh: "发动机厂商标识", effect: "仅用于车库信息展示的发动机型号/厂商文本标识。" },
  radarCanLockTargetFromTPV: { zh: "允许第三人称雷达锁定", effect: "设为 true 允许在第三人称视角直接操作雷达锁定目标。" },
  smokeScreenDmPart: { zh: "发烟系统关联毁伤节点", effect: "指定影响热烟雾发烟器工作的内构模块节点名。" },
  smokeVisibilityType1: { zh: "烟雾遮蔽波段 1", effect: "定义该烟雾幕可遮蔽的光学/红外波段类型。" },
  smokeVisibilityType2: { zh: "烟雾遮蔽波段 2", effect: "定义该烟雾幕可遮蔽的第二光学/红外波段类型。" },
  rangefinderMounted: { zh: "配备测距仪开关", effect: "设为 true 表示该载具已安装光学或激光测距仪。" },
  isLaser: { zh: "激光测距仪标志", effect: "设为 true 时启用高精度瞬时激光测距，设为 false 为常规光学测距。" },
  rangefinderDmPart: { zh: "测距仪关联毁伤节点", effect: "绑定决定测距仪是否受损失效的内构模块节点名。" },
  distanceError: { zh: "街机测距误差曲线", effect: "定义街机模式下不同距离的测距误差，调小可提高测距精度。" },
  distanceThresholdMin: { zh: "街机测距误差最小距离档", effect: "定义街机测距误差插值表的近距节点。" },
  distanceThresholdMax: { zh: "街机测距误差最大距离档", effect: "定义街机测距误差插值表的远距节点。" },
  distanceErrorRealistic: { zh: "历史/全真测距误差曲线", effect: "定义历史与全真模式下各距离的测距误差，调小可提高测距精度。" },
  distanceThresholdMinRealistic: { zh: "历史/全真测距最小距离档", effect: "定义历史/全真测距误差插值表的近距节点。" },
  distanceThresholdMaxRealistic: { zh: "历史/全真测距最大距离档", effect: "定义历史/全真测距误差插值表的远距节点。" },
  timeMeasurementRange: { zh: "测距耗时区间 [最小, 最大] (s)", effect: "调小可缩短按下测距键后得出距离读数的等待时间。" },
  arcadePowerMult: { zh: "街机模式动力倍率", effect: "调大可提高街机模式下发动机的额外输出功率倍率。" },
  isAlwaysOn: { zh: "辅助动力单元 (APU) 常开", effect: "设为 true 时 APU 持续供电，主发动机熄火后仍维持炮塔电力。" },
  startDelay: { zh: "启动延迟时间 (s)", effect: "调小可缩短 APU 或子系统启动的等待延迟。" },
  stopDelay: { zh: "关闭延迟时间 (s)", effect: "控制子系统停止工作的缓冲延迟时间。" },
  chargingTime: { zh: "蓄电池充电时间 (s)", effect: "调小可加快主发动机或 APU 为车载电池充满电的速度。" },
  runFx: { zh: "运行状态特效名", effect: "绑定设备运行期间播放的排气/粒子特效，纯视觉参数。" },
  sfxStart: { zh: "启动音效事件名", effect: "绑定设备启动瞬间播放的音频事件，纯音效参数。" },
  sfxRun: { zh: "持续运行音效事件名", effect: "绑定设备持续运转期间播放的音频事件，纯音效参数。" },
  sfxStop: { zh: "停机音效事件名", effect: "绑定设备关闭瞬间播放的音频事件，纯音效参数。" },
  top: { zh: "顶部履带特效开关", effect: "控制履带上侧是否生成行驶扬尘特效，纯视觉参数。" },
  fireSplashRadiusConstraint: { zh: "弹药起火波及半径上限 (m)", effect: "调小可限制弹药架起火对周边舱室和乘员的波及范围。" },
  splashPressure: { zh: "舱内起火触发超压判定", effect: "设为 false 可关闭该隔舱起火引起的超压致死判定。" },
  ammoFirePressure: { zh: "弹药起火产生隔舱超压", effect: "设为 false 可防止弹药架泄压燃烧波及乘员舱导致超压损毁。" },
  changeMass: { zh: "改装件质量变化量 (kg)", effect: "定义安装该改装件后载具整备质量的增减值，调小可减轻车重。" },
  turret_turn: { zh: "炮塔旋转音效事件名", effect: "绑定炮塔/转塔转动时的电机或液压音效，纯音效参数。" },
  radarAntenaSpeed: { zh: "雷达天线旋转角速度 (°/s)", effect: "控制雷达天线视觉旋转扫描速度。" },
};

export const GROUND_CONTEXT_RULES: readonly ContextParamRule[] = [
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "skin",
    "name": "from",
    "zh": "涂装贴图替换源名称",
    "effect": "指定原版模型中被该涂装替换掉的原始贴图名，纯外观参数。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "skin",
    "name": "to",
    "zh": "涂装贴图目标名称",
    "effect": "指定替换后的新贴图资源名，纯外观参数。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "physsys",
    "name": "from",
    "zh": "物理约束起始节点",
    "effect": "定义悬挂/履带或物理关节约束连接的起始部件节点。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "physsys",
    "name": "to",
    "zh": "物理约束目标节点",
    "effect": "定义悬挂/履带或物理关节约束连接的目标部件节点。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "smokescreenexhaustemitters",
    "name": "emitter",
    "zh": "热烟幕排气口节点",
    "effect": "指定发动机制造热烟幕时的喷口模型节点。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "unitfx",
    "name": "emitter",
    "zh": "受损火焰 / 烟雾特效发射点",
    "effect": "指定载具受损起火或冒烟时的特效生成节点，纯视觉参数。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "commonweapons",
    "name": "emitter",
    "zh": "炮口 / 枪口发射点节点",
    "effect": "绑定炮弹或子弹实际射出的 3D 炮口节点名。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "sensors",
    "name": "blk",
    "zh": "车载雷达 / 告警传感器配置",
    "effect": "指向该载具搭载的搜索/跟踪雷达或激光告警器配置文件。"
  },
  {
    "domains": [
      "ground"
    ],
    "pathIncludes": "weapon_presets",
    "name": "blk",
    "zh": "武器挂载预设配置文件",
    "effect": "指向该载具的武器挂载预设 BLK 路径。"
  }
];

export const GROUND_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_engine",
    "titleZh": "动力与发动机",
    "titleEn": "Engine & Powerplant",
    "order": 10,
    "topBlocks": [
      "auxiliarypowerunit"
    ],
    "pathKeywords": [
      "vehiclephys/engine"
    ],
    "nameKeywords": [
      "horsepower",
      "maxrpm",
      "minrpm",
      "torque",
      "arcadepowermult"
    ]
  },
  {
    "id": "g_mechanics",
    "titleZh": "变速箱、齿比与传动",
    "titleEn": "Transmission, Gears & Steering",
    "order": 20,
    "pathKeywords": [
      "vehiclephys/mechanics",
      "gearratios"
    ],
    "nameKeywords": [
      "gearratio",
      "maingearratio",
      "sidegearratio",
      "neutralgearratio",
      "clutch",
      "brake",
      "steer",
      "drivegearradius"
    ]
  },
  {
    "id": "g_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 30,
    "pathKeywords": [
      "vehiclephys/mass",
      "fueltanks"
    ],
    "nameKeywords": [
      "empty",
      "fuel",
      "centerofgravity",
      "momentofinertia",
      "mass"
    ]
  },
  {
    "id": "g_mobility",
    "titleZh": "履带、车轮与悬挂",
    "titleEn": "Tracks, Wheels & Suspension",
    "order": 40,
    "topBlocks": [
      "physsys",
      "controldevices"
    ],
    "pathKeywords": [
      "vehiclephys/tracks",
      "vehiclephys/suspension",
      "vehiclephys/wheels",
      "vehiclephys"
    ],
    "nameKeywords": [
      "fric",
      "track",
      "wheel",
      "spring",
      "damp",
      "suspension",
      "maxfwdspeed",
      "maxrevspeed",
      "maxaccel",
      "maxdecel",
      "maxangspeed"
    ]
  },
  {
    "id": "g_turret",
    "titleZh": "炮塔转速、射界与稳定器",
    "titleEn": "Turret Traverse, Limits & Stabilizer",
    "order": 50,
    "pathKeywords": [
      "gunstabilizer",
      "stabilizer",
      "limits",
      "limitstable",
      "/turret"
    ],
    "nameKeywords": [
      "speedyaw",
      "speedpitch",
      "defaultyaw",
      "defaultpitch",
      "hasvertical",
      "hashorizontal",
      "speedlimit",
      "yaw",
      "pitch",
      "turretspeed"
    ]
  },
  {
    "id": "g_weapons",
    "titleZh": "主炮与副武器",
    "titleEn": "Main Gun & Secondary Weapons",
    "order": 60,
    "topBlocks": [
      "weapon_presets",
      "weaponpilons",
      "weapons"
    ],
    "pathKeywords": [
      "commonweapons",
      "weaponslots"
    ],
    "nameKeywords": [
      "reloadtime",
      "shotfreq",
      "recoil",
      "bullet",
      "barrel",
      "breech",
      "weapontype"
    ]
  },
  {
    "id": "g_ammo",
    "titleZh": "弹药架、待发弹药与殉爆",
    "titleEn": "Ammo Stowages, Ready Rack & Detonation",
    "order": 70,
    "topBlocks": [
      "ammostowages",
      "ammo",
      "compartments"
    ],
    "pathKeywords": [
      "ammostowages"
    ],
    "nameKeywords": [
      "replenishment",
      "autoload",
      "backupmanualloading",
      "firststage",
      "fatalexplosion",
      "fatalfire"
    ]
  },
  {
    "id": "g_optics",
    "titleZh": "观瞄、夜视、热成像与雷达",
    "titleEn": "Optics, Night Vision, Thermal & Radar",
    "order": 80,
    "topBlocks": [
      "cockpit",
      "sensors",
      "nightvision",
      "commanderview",
      "gunconvergence",
      "activeprotectionsystem",
      "ircmprojector",
      "antiaircomplexmenu"
    ],
    "pathKeywords": [
      "nightvision",
      "sight",
      "cockpit",
      "rangefinder",
      "sensors",
      "radar"
    ],
    "nameKeywords": [
      "zoom",
      "fov",
      "sight",
      "thermal",
      "night",
      "laser",
      "rangefinder",
      "resolution",
      "radar"
    ]
  },
  {
    "id": "g_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 85,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "g_armor",
    "titleZh": "装甲与损伤模型 (DM)",
    "titleEn": "Armor & Damage Model",
    "order": 90,
    "topBlocks": [
      "damageparts",
      "damageeffects",
      "metaparts",
      "tank_crew",
      "fireparams",
      "repairparts",
      "dmgangles",
      "unitdmpartfx",
      "dmgposoffset"
    ],
    "pathKeywords": [
      "damageparts",
      "damageeffects"
    ],
    "nameKeywords": [
      "armor",
      "hp",
      "shatter",
      "ricochet",
      "pressure",
      "damage"
    ]
  },
  {
    "id": "g_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 95,
    "topBlocks": [
      "unitfx",
      "backfirefx",
      "skin",
      "user_skin",
      "default_skin",
      "sound",
      "chainik",
      "ikgunner",
      "ikpilot",
      "wreckedparts",
      "attachables",
      "xray_viewer_data",
      "xrayoverride",
      "stopsignallights",
      "smokescreenexhaustemitters"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "g_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];

export const GROUND_COMMON_GROUPS: readonly CommonGroupRule[] = [
  {
    "id": "cg_power",
    "titleZh": "动力、质量与极速传动",
    "titleEn": "Power, Mass & Mobility",
    "fileScope": "unit",
    "names": [
      "Empty",
      "Fuel",
      "horsePowers",
      "maxRPM",
      "minRPM",
      "mainGearRatio",
      "sideGearRatio",
      "driveGearRadius",
      "ratio",
      "neutralGearRatio",
      "maxBrakeForce",
      "fricFrontal",
      "fricSideLin",
      "fricSideRot"
    ]
  },
  {
    "id": "cg_weapon_blk",
    "titleZh": "主炮/副武器装填、射速与过热（武器 BLK）",
    "titleEn": "Main/Secondary Gun Reload, RoF & Overheat",
    "fileScope": "weapon",
    "names": [
      "shotFreq",
      "reloadTime",
      "bulletsCartridge",
      "maxDeltaAngle",
      "maxDeltaAngleVertical",
      "shotsToMax",
      "cooldownTime",
      "cooldownDelay",
      "timeToOverheat",
      "overheatTime"
    ],
    "nameContains": [
      "overheat"
    ]
  },
  {
    "id": "cg_gun",
    "titleZh": "主炮俯仰、炮塔转速与稳定器",
    "titleEn": "Turret Traverse, Pitch & Stabilizer",
    "fileScope": "unit",
    "names": [
      "speedYaw",
      "speedPitch",
      "pitch",
      "yaw",
      "hasVertical",
      "hasHorizontal",
      "horizontalSpeedLimitKPH",
      "verticalSpeedLimitKPH",
      "horizontalSpeedLimit",
      "verticalSpeedLimit"
    ]
  },
  {
    "id": "cg_ammo",
    "titleZh": "备弹量、搬待发弹与殉爆开关",
    "titleEn": "Ammo Count, Ready Rack & Detonation",
    "fileScope": "unit",
    "names": [
      "bullets",
      "replenishmentTime",
      "replenishmentDelay",
      "backupManualLoading",
      "removeLoadedAmmo",
      "fatalExplosion",
      "fatalFire",
      "pressureDamageMult",
      "detonateProb",
      "changeTimeMult",
      "ignoreLoaderPenalty"
    ]
  },
  {
    "id": "cg_ammo_racks",
    "titleZh": "待发弹架与弹药槽位容量（车体 BLK）",
    "titleEn": "Ammo Stowage & Ready-Rack Capacity",
    "fileScope": "unit",
    "pathIncludes": [
      "ammostowages"
    ],
    "names": [
      "count"
    ]
  },
  {
    "id": "cg_water",
    "titleZh": "两栖喷水推进与水上阻力（车体 BLK）",
    "titleEn": "Amphibious Water Jets & Hull Drag",
    "fileScope": "unit",
    "pathIncludes": [
      "waterjets",
      "floats"
    ],
    "names": [
      "thrust",
      "floatVolumesCd",
      "hullWaterCoeff"
    ]
  },
  {
    "id": "cg_weapon_swap",
    "titleZh": "武器挂载与跨车替换（主炮 / 副炮 / 机枪）",
    "titleEn": "Weapon Mounts & Replacement",
    "fileScope": "unit",
    "pathIncludes": [
      "commonweapons"
    ],
    "names": [
      "blk"
    ]
  },
  {
    "id": "cg_sensor_swap",
    "titleZh": "雷达 / 传感器挂载与替换（车体 BLK）",
    "titleEn": "Radar / Sensor Mounts & Replacement",
    "fileScope": "unit",
    "pathIncludes": [
      "sensors"
    ],
    "names": [
      "blk"
    ]
  },
  {
    "id": "cg_optics",
    "titleZh": "观瞄倍率与热成像清晰度",
    "titleEn": "Optics Zoom & Thermal Resolution",
    "fileScope": "unit",
    "names": [
      "zoomInFov",
      "zoomOutFov",
      "sightFov",
      "resolution",
      "noiseFactor",
      "lightMult"
    ]
  }
];
