import type { CommonGroupRule, ContextParamRule, ParamMeta, SectionRule } from "./types.ts";

/** Naval vessels (ships) dedicated parameter dictionary. */
export const NAVAL_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  maxFwdSpeed: { zh: "舰艇最大前进速度（引擎内部值，单位待确认）", effect: "仅由引擎/AI 消费；客户端代码与配置注释均未给出换算。stock 大和为 80，ShipPhys/engines/maxSpeed=14.04 m/s，但两者是否同单位无法证实，修改前请实机确认。" },
  maxRevSpeed: { zh: "舰艇最大倒船速度（引擎内部值，单位待确认）", effect: "仅由引擎/AI 消费；换算关系未在客户端找到，修改前请实机确认。" },
  speedYaw: { zh: "舰炮炮塔水平回旋速度 (°/s)", effect: "调大可加快主炮、副炮或防空炮塔的水平转向速度。" },
  speedPitch: { zh: "舰炮高低机俯仰速度 (°/s)", effect: "调大可加快舰炮炮管的俯仰调炮速度。" },
  yaw: { zh: "舰炮炮塔水平射界 [左限, 右限] (°)", effect: "扩大区间可增加该舰炮炮塔的水平覆盖射界。" },
  pitch: { zh: "舰炮俯仰角范围 [俯角, 仰角] (°)", effect: "调小下限增加俯角，调大上限增加仰角（防空/远射）。" },
  power: { zh: "舰艇主机推进功率 (hp)", effect: "调大可加快舰艇加速响应与转向保持航速的能力。" },
  head: { zh: "炮塔/武器头部骨骼节点名", effect: "该炮塔或武器头部绑定的骨骼节点（如 bone_turret），决定旋转与瞄准动画的基准；一般保持默认。" },
  salvoAmount: { zh: "齐射数量（引擎内部值，含义待确认）", effect: "名称为一次齐射的数量，但客户端无调用点，具体含义与单位需实机确认。" },
  anchorPos: { zh: "锚位置 [x,y,z]", effect: "舰船锚点相对船体的位置。" },
  waterSplashFx: { zh: "航行水花特效资源名（非冷却水）", effect: "舰船航行时水花特效的资源名，纯视觉。" },
  waterSplashFxBow: { zh: "舰艏水花特效资源名（非冷却水）", effect: "舰艏破浪水花特效的资源名，纯视觉。" },
  hangarFlagCam: { zh: "机库旗帜相机参数", effect: "机库界面中旗帜展示相机的参数。" },
  velRange: { zh: "目标速度区间（筛选范围）", effect: "按目标速度筛选 AI 接战/武器目标，[最小, 最大]；单位未在客户端证实，不沿用 ground 的 m/s。" },
  altRange: { zh: "目标高度区间（筛选范围）", effect: "按目标高度筛选接战目标，[最低, 最高]；单位未证实，不沿用 ground 的 m。" },
  distRange: { zh: "目标直线距离区间（筛选范围）", effect: "按直线距离筛选接战目标，[最近, 最远]；单位未证实。" },
  groundRangeRange: { zh: "目标水平距离区间（筛选范围）", effect: "按水平投影距离筛选接战目标，[最近, 最远]；单位未证实。" },
  massRange: { zh: "目标质量/吨位区间（筛选范围）", effect: "按目标质量筛选接战目标，[最小, 最大]；单位未证实，不沿用 ground 的 t。" },
  priority: { zh: "优先级权重", effect: "该条目在所属队列或接战系统中的优先顺序权重。" },
  targetMsl: { zh: "允许 AI 拦截来袭导弹", effect: "设为 true 允许该近防炮/副炮自动锁定并拦截敌方导弹。" },
  shellGroundRangeMax: { zh: "AI 对地/对海最大开火射程（筛选范围）", effect: "限制 AI 副炮对地面或水面目标自动开火的最远距离；单位未证实。" },
  targetPriorityDefault: { zh: "AI 默认目标优先级分值", effect: "未命中特殊规则时使用的默认接战权重。" },
  targetPriorityMin: { zh: "AI 最低接战优先级阈值", effect: "低于该阈值的目标 AI 不会开火。" },
  shellMassRange: { zh: "AI 优先拦截炮弹质量区间（筛选范围）", effect: "近防/防空系统筛选来袭弹药的质量范围；单位未证实。" },
  shellSpeedRange: { zh: "AI 优先拦截炮弹速度区间（筛选范围）", effect: "近防/防空系统筛选来袭弹药的速度范围；单位未证实。" },
  mass: { zh: "舰艇排水量 / 部件质量 (kg)", effect: "影响舰艇惯性、吃水与稳性；单部件块内表示局部质量。" },
  dustFx: { zh: "舰艇航行水花/尾流特效", effect: "指定舰艇航行时触发的视觉特效资源名，纯视觉参数。" },
  SoundMove: { zh: "舰艇航行音效事件名", effect: "指定舰艇移动时的 FMOD 音效事件名，纯音频参数。" },
  timeToFire: { zh: "起火延迟时间 (s)", effect: "调大可延缓受损后的起火触发时间。" },
  timeToSmoke: { zh: "冒烟延迟时间 (s)", effect: "调大可延缓受损后的冒烟时间。" },
  tankRearmOnCaptureZone: { zh: "允许在占领点补给弹药", effect: "设为 true 允许该载具在己方占领区自动补充弹药。" },
  ikPilotMaxUpdateDistance: { zh: "飞行员动作 IK 最大更新距离 (m)", effect: "超过此视距停止更新飞行员手脚联动动画，纯性能优化参数。" },
  ikPilotMaxRenderDistance: { zh: "飞行员动作 IK 最大渲染距离 (m)", effect: "超过此视距不渲染精细飞行员骨骼动作。" },
  isStackRearm: { zh: "启用弹药逐发堆叠式补给", effect: "控制战地占领点是否逐发补充弹药架。" },
  deadCoverCountToDelayedSinking: { zh: "触发延迟沉没的损毁隔舱数", effect: "调大可让舰艇承受更多隔舱彻底打穿才进入沉没倒计时。" },
  delayedSinkingBreachesFreq: { zh: "延迟沉没期破口新增频率", effect: "舰艇进入不可逆沉没阶段后新增进水破口的速率。" },
  delayedSinkingBreachesSize: { zh: "延迟沉没期破口尺寸范围", effect: "不可逆沉没阶段新破口的大小区间。" },
  minCaliberToBreach: { zh: "触发船体进水破口最小口径 (m)", effect: "调大可使小口径机炮/副炮无法在船体打出进水破口。" },
  minExplRadiusToBreach: { zh: "触发进水破口最小爆炸半径 (m)", effect: "调大可提高船体抗近失高爆弹撕裂破口的能力。" },
  deadCoverCounterfloodingRel: { zh: "损毁隔舱反注水平衡比例", effect: "控制舰艇自动反注水扶正横倾的补偿比例。" },
  counterFloodingWaterMassVel: { zh: "自动反注水扶正流速", effect: "调大可加快舰艇倾斜后的自动反注水平衡速度。" },
  shipDamageControlCoeff: { zh: "舰艇综合损管效率系数", effect: "调大可整体加快灭火、堵漏与损毁模块抢修速度。" },
  shipRudderAreaMult: { zh: "街机海战船舵效率倍率", effect: "街机海战中放大舵效、缩小转弯半径的倍率。" },
  depthTraceWarningDepth: { zh: "浅水搁浅预警水深 (m)", effect: "舰底离海底小于此深度时发出搁浅警告。" },
  depthTraceCriticalDepth: { zh: "浅水强制搁浅水深 (m)", effect: "水深小于此值时舰艇将触底搁浅停船。" },
  propSplashEffects: { zh: "螺旋桨尾流水花特效", effect: "绑定舰尾螺旋桨搅动海面的水花特效，纯视觉参数。" },
  boilerOverpressureStartFx: { zh: "锅炉超压泄气蒸汽特效", effect: "绑定锅炉受损漏气时的蒸汽特效，纯视觉参数。" },
  fuelLeakFxName: { zh: "海面漏油燃烧特效名", effect: "舰艇油箱受损后海面起火特效，纯视觉参数。" },
  fuelLeakStayFxName: { zh: "海面持续浮油燃烧特效", effect: "持续燃烧的海面浮油特效，纯视觉参数。" },
  fuelLeakFxTimeout: { zh: "海面漏油特效触发间隔", effect: "控制漏油燃烧特效生成间隔，纯视觉参数。" },
  fuelLeakLifetime: { zh: "海面浮油燃烧持续时长", effect: "控制海面浮油燃烧多久后熄灭，纯视觉参数。" },
  fuelLeakSpeed: { zh: "海面浮油扩散速度", effect: "控制漏油漂移扩散速率，纯视觉参数。" },
  fuelLeakTimeAfterExtinguish: { zh: "灭火后浮油残余时长 (s)", effect: "扑灭舰火后海面残余特效保留时间。" },
  fxEvent: { zh: "视觉特效事件名", effect: "绑定触发的火焰/爆炸/火花特效事件名。" },
  area: { zh: "船舵面积 (m²)", effect: "调大增强舵效、显著缩小舰艇转弯半径。" },
  deflection: { zh: "船舵最大偏转角 (°)", effect: "调大可加快舰艇转向速度。" },
  randomAngle: { zh: "额外随机散布偏角 (°)", effect: "叠加在弹道上的随机出弹偏角；设为 0 可消除附加随机散布。" },
  useGunnerTargetingQuality: { zh: "受炮手瞄准技能影响", effect: "设为 false 可让该武器瞄准精度不再受乘员技能等级拖累。" },
  turretLongSalvo: { zh: "允许炮塔持续齐射", effect: "控制多管炮塔是否支持长按持续齐射模式。" },
  salvoRndK: { zh: "齐射出弹时间随机差系数", effect: "模拟多管火炮齐射时微小的先后延迟；设为 0 可实现完全同步齐射。" },
  accuracyBotMultAir: { zh: "AI 炮手对空命中精度倍率", effect: "调整 AI 防空炮/自卫机枪对空中目标的综合精度系数。" },
  splashPenetrationConstraint: { zh: "弹药殉爆破片穿深上限 (mm)", effect: "限制弹药架殉爆时破片穿透周边隔板的最大穿深。" },
  damageEffect: { zh: "弹药架受损效果预设", effect: "指定该弹药架中弹后调用的起火/殉爆规则组名（如 ammunition_first_stage）。" },
  entityMunition: { zh: "弹药架供弹层级标识", effect: "标识该组弹药属于待发弹药架（first_stage）还是常规备弹架。" },
  shatterRadiusConstraint: { zh: "弹药架破片判定约束半径 (m)", effect: "限制弹药架内部破片判定影响范围，一般保持默认。" },
  dstrElevatorDisablesShooting: { zh: "扬弹机损毁禁止开火", effect: "设为 false 后即使扬弹机损毁仍可继续装填射击。" },
  shareDelay: { zh: "殉爆连锁引燃延迟 (s)", effect: "调大可延缓相邻弹药架被殉爆波及的时间。" },
  shareTime: { zh: "殉爆连锁传导耗时 (s)", effect: "影响相邻弹药架之间的火焰传导速度。" },
  shareCount: { zh: "殉爆最大波及弹药架数", effect: "调小可减少一次命中引发全车连锁殉爆的概率。" },
  shareDuration: { zh: "殉爆起火持续波及时长 (s)", effect: "控制弹药架起火向邻近舱室蔓延的持续时间。" },
  splashDamageConstraint: { zh: "弹药殉爆溅射伤害上限", effect: "限制该弹药架殉爆时向外扩散的最大伤害值。" },
  splashRadiusConstraint: { zh: "弹药殉爆溅射半径上限 (m)", effect: "限制弹药架殉爆影响周边舱室的最大半径。" },
  dmPartMain: { zh: "火控测距仪主毁伤节点 (DM)", effect: "舰艇射击指挥仪/测距塔的内构毁伤节点，受损后测距变慢。" },
  measureAccuracy: { zh: "火控测距精度系数", effect: "调大可大幅提高舰艇火控系统测距与解算提前量的准确度。" },
  targetLockTime: { zh: "火控锁定目标耗时 (s)", effect: "调小（如 0.2）可实现舰艇火控瞬间锁定目标。" },
  calcTime: { zh: "火控弹道解算耗时 (s)", effect: "调小（如 0.5）可大幅缩短舰艇测距仪给出绿圈提前量的等待时间。" },
  rotationSpeed: { zh: "火控指挥仪旋转速度 (°/s)", effect: "调大可加快测距塔转向新目标的速度。" },
  shipIndicationOn: { zh: "启用舰艇火控指示标", effect: "控制是否在 HUD 显示该射击指挥仪的弹道解算状态。" },
  shatterDamageMult: { zh: "破片伤害倍率", effect: "调小可降低该部位受到的破片伤害。" },
  fireDamageMult: { zh: "火焰持续灼烧伤害倍率", effect: "该部位承受起火灼烧的伤害倍率；调小可减缓起火造成的持续结构损伤。" },
  splashPenetrationToArmorThreshold: { zh: "高爆溅射穿透隔舱阈值", effect: "高爆破片穿透舰体外部结构触发内部毁伤所需的最小穿深。" },
  secondaryShatterDamageMult: { zh: "二次破片伤害倍率", effect: "防破片结构或内衬降低二次破片伤害的倍率；调小可提升抗破片防护能力。" },
  killEffect: { zh: "组合区摧毁效果类型", effect: "定义达到阈值后的结果（如 destruction 整车摧毁、damage 仅损伤）。" },
  pressureOpen: { zh: "敞开式炮位超压判定", effect: "设为 false 可关闭敞开式炮位受近炸高爆弹超压摧毁的判定。" },
  oneSided: { zh: "单面装甲碰撞判定", effect: "控制该装甲板仅从外侧生效还是双面均参与等效计算。" },
  hydroShockDamageMult: { zh: "水下水压冲击波伤害倍率", effect: "鱼雷或近失水下炸弹产生的水压毁伤倍率；调小可大幅增强舰艇抗鱼雷能力。" },
  hydroShockArmorQuality: { zh: "防雷隔舱抗水压等效系数", effect: "调大可提升水下防雷装甲带对鱼雷水压冲击的吸收能力。" },
  kineticPenetrationToArmorThreshold: { zh: "动能穿深触发毁伤阈值", effect: "动能弹击穿该隔舱触发额外毁伤所需的最小剩余穿深。" },
  disableShatterStopChanceOnDeadPart: { zh: "损毁部件仍阻挡破片开关", effect: "控制已损毁的内构模块是否继续吸收二次破片。" },
  dmgState: { zh: "部位初始毁伤状态", effect: "定义出生时该模块的默认损伤程度（0 为完好）。" },
  ElevatorsPowerLoss: { zh: "升降舵高速舵面衰减", effect: "调小可减轻高速拉起锁舵，提高高速盘旋能力。" },
  rudderArea: { zh: "船舵面积", effect: "调大可增强舵效、缩小舰艇转弯半径。" },
  rudderDeflection: { zh: "最大舵角 (°)", effect: "调大可加快舰艇转向速度。" },
  rudderTime: { zh: "满舵转向耗时 (s)", effect: "调小可让打满舵响应更快、躲鱼雷更灵活。" },
  pumpSpeed: { zh: "抽水泵排水速度", effect: "调大可大幅加快进水后的排水损管速度。" },
  partNo: { zh: "隔舱内关联设备节点 (DM)", effect: "指定位于该水密隔舱内部的弹药库/轮机等模块，进水超线后将失效。" },
  critWaterLevel: { zh: "设备进水失效临界水位", effect: "隔舱进水比例超过此值（0–1）时内部设备停机；调大至 1.0 可防止进水瘫痪设备。" },
  maxWaterAlive: { zh: "隔舱最大允许进水上限", effect: "决定该水密隔舱最多可涌入的海水比例；调小可防止进水过快导致沉船。" },
  hullMagneticMoment: { zh: "舰体磁场特征强度", effect: "影响触发磁性水雷的感应距离。" },
  boilerPressure: { zh: "舰艇锅炉工作蒸汽压力", effect: "影响舰艇蒸汽轮机动力输出与锅炉受损爆炸强度。" },
  Number: { zh: "水上浮筒/船体分段编号", effect: "水上飞机浮筒水动力碰撞分段序号。" },
  RudderFactor: { zh: "水上浮筒水舵转向系数", effect: "调大可增强水上飞机水面滑行时的转向灵敏度。" },
  headPosOnShootingHeightMult: { zh: "瞄准时座舱视角高度倍率", effect: "调整瞄准状态下飞行员视角的垂直抬升比例。" },
  minCrewMemberRepairCount: { zh: "允许维修的最低存活乘员数", effect: "调小（如 1）可让仅剩 1 名乘员时依然能正常维修车辆。" },
  shatterArmorQuality: { zh: "抗破片装甲等效系数", effect: "调大可提升该部位阻挡炮弹后效破片的能力。" },
  maxReverseSpeed: { zh: "舰艇最大倒船航速 (m/s)", effect: "调大可显著提高舰艇倒车规避鱼雷的速度。" },
  mulReaction: { zh: "船体流体反作用力系数", effect: "影响舰艇转向与急停时的水流阻力及横倾表现。" },
  bodyArea: { zh: "船体水下迎流截面积 (m²)", effect: "调小可减小航行水阻、提升舰艇加速与极速。" },
  engineRoomDmPart: { zh: "轮机舱毁伤节点 (DM)", effect: "绑定该动力组对应的轮机舱内构节点。" },
  funnelDmPart: { zh: "烟囱毁伤节点 (DM)", effect: "绑定该锅炉组对应的烟囱内构节点，受损会降低航速。" },
  passiveDetectionRangeBySpeedKts: { zh: "按航速(节)计算的被动声呐暴露距离", effect: "潜艇/舰艇不同航速下的噪声被探测距离区间。" },
  passiveDetectionRangeByThrottle: { zh: "按油门计算的被动声呐暴露距离", effect: "不同主机油门档位下的声呐噪声暴露距离。" },
  shipDamageControlEnabled: { zh: "启用舰艇损管系统", effect: "控制该舰艇是否具备灭火、堵漏与维修损管能力。" },
  binoculars: { zh: "望远镜/观瞄倍率配置", effect: "指定该载具望远镜视角使用的光学参数预设。" },
  repairSpeed: { zh: "破口基础堵漏维修速度", effect: "调大可大幅加快舰艇进水破口的抢修速度。" },
  sizeToRepair: { zh: "不同破口尺寸的修复耗时基准", effect: "定义小/中/大/特大船体破口对应的堵漏时间。" },
  waterMassVel: { zh: "破口进水流速系数", effect: "调小可大幅减缓船体破损后的海水涌入速度。" },
  waterMassMult: { zh: "进水总重量倍率", effect: "调小可降低进水对舰艇吃水深度与沉没的影响。" },
  additionalWaterDeathThreshold: { zh: "进水沉没浮力死亡阈值", effect: "调大可让舰艇承受更多进水而不立刻沉没。" },
  additionalWaterShouldDiePercent: { zh: "判定必沉进水比例阈值", effect: "调大可提高舰艇严重进水时的生还上限。" },
  fatalBreachDrownTime: { zh: "致命破口进水沉没耗时 (s)", effect: "调大可延长致命进水后的抢救时间窗口。" },
  maxHeelingAngle: { zh: "最大允许横倾角 (°)", effect: "调大可防止舰艇单侧进水倾斜角度过大而倾覆。" },
  maxHeelingTime: { zh: "极限横倾持续倾覆时间 (s)", effect: "调大可延长舰艇大角度横倾后的扶正抢救时间。" },
  criticalHeelingAnglePercent: { zh: "临界危险横倾角比例", effect: "触发倾覆倒计时的横倾角百分比。" },
  maxCriticalHeelingTime: { zh: "临界横倾最长存活时间 (s)", effect: "调大可防止舰艇快速翻船沉没。" },
  maxTrimmingAngle: { zh: "最大允许纵倾角 (°)", effect: "调大可防止舰首/舰尾进水纵倾过大而沉没。" },
  maxTrimmingTime: { zh: "极限纵倾持续沉没时间 (s)", effect: "调大可延长船头/船尾进水时的抢救时间。" },
  criticalTrimmingAnglePercent: { zh: "临界危险纵倾角比例", effect: "触发纵倾沉没倒计时的纵倾角百分比。" },
  maxCriticalTrimmingTime: { zh: "临界纵倾最长存活时间 (s)", effect: "调大可防止纵倾过快导致沉船。" },
  heelingDeathHeightOffsetMult: { zh: "横倾沉没吃水偏移倍率", effect: "控制倾斜状态下甲板上浪进水的高度判定。" },
  sideCenterOfMassOffsetPercent: { zh: "侧向重心偏移比例", effect: "影响舰艇受创进水后的稳心与扶正力矩。" },
  useBotForAi: { zh: "使用 AI 机器人逻辑", effect: "控制非玩家操控时是否启用 AI 行为树。" },
  customUpdateDiv: { zh: "物理更新分频系数", effect: "控制辅助逻辑的更新频率，保持默认即可。" },
  tailStartOffset: { zh: "尾焰/尾流起始位置偏移", effect: "定义船尾航迹或尾焰特效的起始坐标偏移。" },
  decorCutProps: { zh: "可破坏外挂装饰属性预设", effect: "定义受击可脱落的外部装饰件物理属性。" },
  debrisPreset: { zh: "残骸飞溅破片预设", effect: "绑定载具被摧毁时飞散残骸的特效预设。" },
  outputParam: { zh: "螺旋桨旋转动画驱动参数", effect: "将主机转速绑定到舰尾螺旋桨 3D 旋转动画，保持默认。" },
  engineDmPart: { zh: "主机/轮机舱毁伤节点 (DM)", effect: "绑定该推进轴对应的轮机舱内构节点，受损将损失航速。" },
  transmissionDmPart: { zh: "传动齿轮箱毁伤节点 (DM)", effect: "绑定该推进轴的变速箱内构节点。" },
  shaftDmPart: { zh: "螺旋桨传动轴毁伤节点 (DM)", effect: "绑定连接主机与螺旋桨的传动轴内构节点。" },
  propeller: { zh: "关联舰尾螺旋桨模型节点", effect: "指定该主机驱动的 3D 螺旋桨节点名。" },
  isFireBurnMark: { zh: "生成燃烧焦痕贴花", effect: "设为 true 时在受损位置叠加燃烧焦痕贴图，纯视觉参数。" },
  underwater: { zh: "允许水下触发特效", effect: "设为 true 时该特效可在水下正常播放，设为 false 则仅限水面以上。" },
  category: { zh: "分类标签", effect: "标识该旗帜、涂装或配置条目的归属分类。" },
  unlockId: { zh: "解锁条件标识", effect: "绑定该涂装或舰旗对应的成就/解锁任务 ID。" },
  texture: { zh: "贴图资源名", effect: "指定该旗帜、涂装或界面元素使用的纹理贴图资源。" },
  crouchDelta: { zh: "乘员俯身位偏移 (x, y, z)", effect: "定义乘员切换蹲姿/俯身状态时的三维位置偏移，纯视觉参数。" },
  deadHeadAttitudeMin: { zh: "乘员阵亡低头最小角度 (°)", effect: "控制乘员阵亡动画的头部下垂最小角度，纯视觉参数。" },
  deadHeadAttitudeMax: { zh: "乘员阵亡低头最大角度 (°)", effect: "控制乘员阵亡动画的头部下垂最大角度，纯视觉参数。" },
  TrackSoundPath: { zh: "航行/模板继承音效配置 (TrackSoundPath)", effect: "舰艇从通用载具模板继承的移动音效配置，一般保持默认。" },
  TrackSoundPathStudio: { zh: "航行/模板继承音效配置 (TrackSoundPathStudio)", effect: "舰艇从通用载具模板继承的移动音效配置，一般保持默认。" },
  TrackSoundName: { zh: "航行/模板继承音效配置 (TrackSoundName)", effect: "舰艇从通用载具模板继承的移动音效配置，一般保持默认。" },
  TrackSoundNameCockpit: { zh: "航行/模板继承音效配置 (TrackSoundNameCockpit)", effect: "舰艇从通用载具模板继承的移动音效配置，一般保持默认。" },
  TrackSoundNameAi: { zh: "航行/模板继承音效配置 (TrackSoundNameAi)", effect: "舰艇从通用载具模板继承的移动音效配置，一般保持默认。" },
  turret_turn: { zh: "舰炮炮塔旋转音效事件名", effect: "指定舰炮炮塔回旋时播放的 FMOD 音效事件名。" },
  radarAntenaSpeed: { zh: "雷达天线旋转角速度 (°/s)", effect: "控制雷达天线视觉旋转扫描速度。" },
};

export const NAVAL_CONTEXT_RULES: readonly ContextParamRule[] = [
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "hidenodesindmg",
    "name": "node",
    "zh": "受损后隐藏的模型节点",
    "effect": "当该船体部位被击毁时自动隐藏对应的 3D 外观节点，纯视觉参数。"
  },
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "wreckedparts",
    "name": "node",
    "zh": "战损残骸部件节点",
    "effect": "指定战损或沉没时生成的残骸模型节点，纯视觉参数。"
  },
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "commonweapons",
    "name": "node",
    "zh": "舰炮炮位 / 挂点节点",
    "effect": "绑定舰炮炮塔或鱼雷发射管的 3D 模型节点。"
  },
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "sensors",
    "name": "blk",
    "zh": "舰载对空 / 对海雷达配置",
    "effect": "指向该舰艇搭载的雷达配置文件路径。"
  },
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "skin",
    "name": "from",
    "zh": "舰艇涂装贴图替换源",
    "effect": "指定原版舰艇模型中被替换的原始贴图名，纯外观参数。"
  },
  {
    "domains": [
      "naval"
    ],
    "pathIncludes": "skin",
    "name": "to",
    "zh": "舰艇涂装贴图目标",
    "effect": "指定替换后的舰艇涂装贴图名，纯外观参数。"
  }
];

export const NAVAL_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "n_engine",
    "titleZh": "主机动力、航速与推进",
    "titleEn": "Engines, Speed & Propulsion",
    "order": 10,
    "pathKeywords": [
      "shipphys/engines",
      "shipphys/propeller"
    ],
    "nameKeywords": [
      "maxfwdspeed",
      "maxrevspeed",
      "maxaccel",
      "power",
      "horsepower",
      "thrust",
      "rpm"
    ]
  },
  {
    "id": "n_buoyancy",
    "titleZh": "排水量、浮力与水密隔舱",
    "titleEn": "Displacement, Buoyancy & Compartments",
    "order": 20,
    "topBlocks": [
      "breaches",
      "shipcover"
    ],
    "pathKeywords": [
      "shipphys/mass",
      "shipphys/buoyancy",
      "compartment",
      "shipcover"
    ],
    "nameKeywords": [
      "empty",
      "buoyancy",
      "centerofgravity",
      "inertia",
      "pump",
      "breach",
      "critwaterlevel",
      "maxwateralive"
    ]
  },
  {
    "id": "n_rudder",
    "titleZh": "船舵、转向与流体阻力",
    "titleEn": "Rudder, Turning & Hydrodynamics",
    "order": 30,
    "topBlocks": [
      "controldevices",
      "physsys"
    ],
    "pathKeywords": [
      "shipphys/hydrodynamics",
      "shipphys/rudder",
      "shipphys"
    ],
    "nameKeywords": [
      "rudder",
      "steer",
      "turn",
      "angspeed",
      "drag",
      "fric"
    ]
  },
  {
    "id": "n_weapons",
    "titleZh": "主炮、副炮与防空炮",
    "titleEn": "Main, Auxiliary & AA Guns",
    "order": 40,
    "topBlocks": [
      "commonweapons",
      "weapon_presets",
      "weapons",
      "supportplane"
    ],
    "pathKeywords": [
      "commonweapons",
      "weapon_presets"
    ],
    "nameKeywords": [
      "reload",
      "shotfreq",
      "speedyaw",
      "speedpitch",
      "bullet",
      "yaw",
      "pitch"
    ]
  },
  {
    "id": "n_ammo",
    "titleZh": "弹药库、鱼雷与深弹",
    "titleEn": "Magazines, Torpedoes & Depth Charges",
    "order": 50,
    "topBlocks": [
      "ammostowages",
      "ammo"
    ],
    "pathKeywords": [
      "ammostowages",
      "torpedo",
      "depth_charge",
      "mine"
    ],
    "nameKeywords": [
      "torpedo",
      "mine",
      "depth",
      "replenishment"
    ]
  },
  {
    "id": "n_firecontrol",
    "titleZh": "火控、测距仪与雷达",
    "titleEn": "Fire Control, Rangefinder & Radar",
    "order": 60,
    "topBlocks": [
      "sensors",
      "cockpit",
      "radar",
      "optics"
    ],
    "pathKeywords": [
      "sensors",
      "radar",
      "rangefinder",
      "firecontrol"
    ],
    "nameKeywords": [
      "radar",
      "rangefinder",
      "zoom",
      "fov",
      "accuracy"
    ]
  },
  {
    "id": "n_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 65,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "n_armor",
    "titleZh": "装甲带、水密隔舱与损伤模型",
    "titleEn": "Armor Belt, Compartments & DM",
    "order": 70,
    "topBlocks": [
      "damageparts",
      "damageeffects",
      "metaparts",
      "tank_crew",
      "fireparams",
      "hidenodesindmg"
    ],
    "pathKeywords": [
      "damageparts",
      "damageeffects"
    ],
    "nameKeywords": [
      "armor",
      "hp",
      "damage",
      "shatter"
    ]
  },
  {
    "id": "n_visual",
    "titleZh": "视觉特效、旗帜、音效与外观",
    "titleEn": "Visual FX, Flags, Audio & Cosmetics",
    "order": 90,
    "topBlocks": [
      "unitfx",
      "effects",
      "shipsinkingfx",
      "shipfuelleakfxparams",
      "boilerexplosionfx",
      "splashfirefx",
      "availableshipflags",
      "defaultshipflag",
      "ikgunner",
      "ikpilot",
      "wreckedparts",
      "sound",
      "soundemission",
      "skin",
      "user_skin",
      "default_skin",
      "attach",
      "xray_viewer_data"
    ],
    "pathKeywords": [
      "default_skin"
    ],
    "nameKeywords": []
  },
  {
    "id": "n_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];

export const NAVAL_COMMON_GROUPS: readonly CommonGroupRule[] = [
  {
    "id": "cn_reload",
    "titleZh": "主炮/副炮/防空炮装填时间、射速与过热（武器 BLK）",
    "titleEn": "Main/Secondary/AA Reload Time, RoF & Overheat",
    "fileScope": "weapon",
    "names": [
      "shotFreq",
      "reloadTime",
      "bulletsCartridge",
      "bullets",
      "shotsToMax",
      "cooldownTime",
      "cooldownDelay",
      "maxDeltaAngle",
      "maxDeltaAngleVertical"
    ],
    "nameContains": [
      "overheat"
    ]
  },
  {
    "id": "cn_ship",
    "titleZh": "最大航速、排水量、主机马力与操舰",
    "titleEn": "Speed, Displacement, Power & Rudder",
    "fileScope": "unit",
    "names": [
      "maxFwdSpeed",
      "maxRevSpeed",
      "maxAccel",
      "Empty",
      "horsePowers",
      "area",
      "deflection",
      "rudderArea",
      "rudderDeflection",
      "rudderTime",
      "pumpSpeed",
      "repairSpeed",
      "breachRepairSpeed",
      "shipDamageControlCoeff",
      "minCaliberToBreach",
      "maxHeelingAngle",
      "fatalBreachDrownTime",
      "maxReverseSpeed",
      "fireDamageMult",
      "dstrElevatorDisablesShooting"
    ]
  },
  {
    "id": "cn_turrets",
    "titleZh": "炮塔转速、俯仰射界与备弹（舰体 BLK）",
    "titleEn": "Turret Traverse, Pitch & Ammo",
    "fileScope": "unit",
    "names": [
      "bullets",
      "speedYaw",
      "speedPitch",
      "pitch",
      "yaw"
    ]
  },
  {
    "id": "cn_weapon_swap",
    "titleZh": "武器挂载与跨车替换（舰炮 / 防空炮）",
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
    "id": "cn_sensor_swap",
    "titleZh": "雷达 / 传感器挂载与替换（舰载雷达 / 火控）",
    "titleEn": "Radar / Sensor Mounts & Replacement",
    "fileScope": "unit",
    "pathIncludes": [
      "sensors"
    ],
    "names": [
      "blk"
    ]
  }
];

// ─── Family description table (migrated from web/app.js describeNavalFamily) ───
export const NAVAL = {
  subclass: ['子型', '舰船子型分类。', 'Subclass', 'Ship subclass.'],
  dustfx: ['尘土特效', '尘土特效资源名。', 'Dust FX', 'Dust effect resource name.'],
  harmonizationsuffix: ['协调后缀', '字段协调（harmonization）后缀。', 'Harmonization suffix', 'Field harmonization suffix.'],
  movetype: ['移动方式', '载具移动方式。', 'Move type', 'Movement type.'],
  maxdecel: ['最大减速度', '最大减速度（引擎内部值）。', 'Max decel', 'Maximum deceleration (engine value).'],
  groundnormsmoothviscosity: ['地面法向平滑黏度', '地面法向平滑黏度（引擎内部值）。', 'Ground norm smooth viscosity', 'Ground-normal smoothing viscosity (engine value).'],
  customupdatediv: ['自定义更新除数', '自定义更新除数（引擎内部值）。', 'Custom update div', 'Custom update divisor (engine value).'],
  soundmove: ['移动音效', '移动音效资源名。', 'Sound move', 'Movement sound resource name.'],
  tailstartoffset: ['尾部起始偏移', '尾部起始偏移（引擎内部值）。', 'Tail start offset', 'Tail start offset (engine value).'],
  ikpilotmaxupdatedistance: ['飞行员IK最大更新距离', '飞行员 IK 最大更新距离（引擎内部值）。', 'IK pilot max update distance', 'Pilot IK max update distance (engine value).'],
  ikpilotmaxrenderdistance: ['飞行员IK最大渲染距离', '飞行员 IK 最大渲染距离（引擎内部值）。', 'IK pilot max render distance', 'Pilot IK max render distance (engine value).'],
  type: ['类型', '载具类型字段。', 'Type', 'Vehicle type field.'],
  expclass: ['爆炸类别', '爆炸类别（引擎内部值）。', 'Exp class', 'Explosion class (engine value).'],
  exhaustfx: ['排气特效', '排气特效资源名。', 'Exhaust FX', 'Exhaust effect resource name.'],
  explosionfx: ['爆炸特效', '爆炸特效资源名。', 'Explosion FX', 'Explosion effect resource name.'],
  decorcutprops: ['装饰切割道具', '装饰切割道具（引擎内部值）。', 'Decor cut props', 'Decorative cut props (engine value).'],
  propsplasheffects: ['螺旋桨溅水特效', '螺旋桨溅水特效资源名。', 'Prop splash effects', 'Prop splash effect resource names.'],
  boileroverpressurestartfx: ['锅炉超压起始特效', '锅炉超压起始特效资源名。', 'Boiler overpressure start FX', 'Boiler overpressure-start effect resource name.'],
  depthtracewarningdepth: ['深度轨迹警告深度', '深度轨迹警告深度（引擎内部值）。', 'Depth trace warning depth', 'Depth-trace warning depth (engine value).'],
  depthtracecriticaldepth: ['深度轨迹临界深度', '深度轨迹临界深度（引擎内部值）。', 'Depth trace critical depth', 'Depth-trace critical depth (engine value).'],
  debrispreset: ['残骸预设', '残骸预设名。', 'Debris preset', 'Name of the debris preset.'],
  smokescreenrad: ['烟幕半径', '烟幕半径（引擎内部值）。', 'Smoke screen rad', 'Smoke-screen radius (engine value).'],
  smokescreenfxtype: ['烟幕特效类型', '烟幕特效类型。', 'Smoke screen FX type', 'Smoke-screen effect type.'],
  smokescreenfx: ['烟幕特效', '烟幕特效资源名。', 'Smoke screen FX', 'Smoke-screen effect resource name.'],
  smokescreenoffset: ['烟幕偏移', '烟幕偏移（引擎内部值）。', 'Smoke screen offset', 'Smoke-screen offset (engine value).'],
  onradaras: ['雷达显示身份', '在雷达上显示的身份。', 'On radar as', 'Identity shown on radar.'],
};
