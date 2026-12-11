import type { CommonGroupRule, ContextParamRule, ParamMeta, SectionRule } from "./types.ts";
import { AIR_SHARED_PARAM_META } from "./air-shared.ts";

/** Helicopters dedicated parameter dictionary (inherits AIR_SHARED_PARAM_META with rotor/tail-boom overrides). */
export const HELICOPTER_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  ...AIR_SHARED_PARAM_META,
  mainTurret: { zh: "核心武器转塔标志", effect: "标识该转塔是否为机载主武器或核心观瞄转塔。" },
  turretIdx: { zh: "关联转塔 / 光电云台索引号", effect: "指定该瞄具、显示屏或干扰设备绑定的机载转塔编号。" },
  power: { zh: "涡轴发动机额定功率 (hp)", effect: "调大可提升直升机旋翼总距升力、悬停推重比与爬升能力。" },
  ArcadeRudderSensMultiplier: { zh: "街机方向舵灵敏度倍率", effect: "仅在街机空战中放大方向舵操纵灵敏度。" },
  shell: { zh: "弹壳抛壳口节点名", effect: "绑定开火后抛出空弹壳的 3D 模型节点，保持默认。" },
  gunDm: { zh: "火炮本体毁伤节点 (DM)", effect: "绑定该副炮/机炮对应的内构毁伤节点名。" },
  partsDP: { zh: "武器关联毁伤部件列表", effect: "列出影响该武器正常工作的内构节点（炮管/炮闩等）。" },
  breechInCockpit: { zh: "炮尾位于座舱内部标志", effect: "标识机炮炮闩是否靠近座舱内构区域。" },
  manifold_pressure: { zh: "座舱进气歧管压力表量程", effect: "定义座舱增压/进气压力仪表指针刻度范围。" },
  head_temperature: { zh: "座舱气缸头温度表量程 (°C)", effect: "定义风冷活塞机气缸头温度表指针范围。" },
  prop_pitch: { zh: "座舱螺旋桨桨距表量程", effect: "定义座舱仪表盘桨距角指示器范围。" },
  VneMach: { zh: "不可超越马赫数 (Mach)", effect: "调大可提高音速/超音速解体马赫上限。" },
  FlapsDestructionIndSpeedP2: { zh: "襟翼撕裂速度点 2", effect: "调大可提高满襟翼的防撕裂速度上限。" },
  UseAutoPropInertia: { zh: "自动计算螺旋桨转动惯量", effect: "由发动机根据桨叶尺寸自动推算螺旋桨惯量。" },
  CorrectPropellerToTransmissionLink: { zh: "启用精确传动-螺旋桨联动", effect: "启用发动机传动箱与螺旋桨转速的物理耦合模型。" },
  NumBlades: { zh: "螺旋桨/旋翼桨叶数量", effect: "定义单副螺旋桨或主旋翼的桨叶片数。" },
  ForceToBladeAngle: { zh: "气动力对桨叶角耦合系数", effect: "影响变距螺旋桨/旋翼桨叶挥舞与扭转响应。" },
  BladeToShaftTorqueMult: { zh: "桨叶阻力→传动轴反扭矩倍率", effect: "调小可减小直升机大总距时的机身反扭矩偏航。" },
  Coaxial: { zh: "共轴双旋翼布局标志", effect: "标记为卡莫夫等共轴反桨直升机（无需尾桨抵消扭矩）。" },
  RollDamping: { zh: "旋翼滚转气动阻尼曲线", effect: "影响直升机滚转时的旋翼自稳阻尼。" },
  DampingMultByFlow: { zh: "高速气流对旋翼阻尼倍率", effect: "影响直升机高速前飞时的旋翼稳定性。" },
  AirFlowSolver: { zh: "启用精细旋翼诱导气流求解器", effect: "控制旋翼升力与涡环状态的精细气动计算开关。" },
  AirFlow1: { zh: "旋翼轴向气流求解参数组 1", effect: "定义悬停与垂直爬升时的旋翼诱导速度参数。" },
  AirFlow2: { zh: "旋翼前飞气流求解参数组 2", effect: "定义高速前飞时的旋翼诱导速度参数。" },
  ScreenEffectThrustMultMax: { zh: "地面效应最大升力增幅倍率", effect: "直升机贴地悬停时地面效应提供的额外升力上限。" },
  ScreenEffectThrustMult10Dist: { zh: "地面效应衰减参考高度 (m)", effect: "离地超过该高度后地面效应升力加成显著衰减。" },
  VortexRingVFlowMult: { zh: "涡环状态下降率触发区间", effect: "定义直升机垂直急降进入“涡环失速”的下降速度阈值。" },
  VortexRingVFlowToReturnDist: { zh: "脱离涡环状态所需速度增量", effect: "调小可让直升机陷入涡环失速后更容易改出。" },
  Diameter: { zh: "螺旋桨/旋翼直径 (m)", effect: "定义桨盘总直径，影响转动惯量与升力面积。" },
  InertiaMomentCoeff: { zh: "螺旋桨/旋翼惯量系数", effect: "影响旋翼转速保持与变速响应快慢。" },
  PitchMin: { zh: "螺旋桨/旋翼最小桨距角 (°)", effect: "决定最小总距/桨叶角下限。" },
  Aoa0: { zh: "桨叶零升力基准迎角 (°)", effect: "定义螺旋桨/旋翼桨叶剖面的零升迎角。" },
  PitchCyclicPitchAngles: { zh: "直升机周期变距俯仰角范围 (°)", effect: "调大可显著提升直升机前压加速与拉起机动能力。" },
  PitchCyclicRollAngles: { zh: "直升机周期变距滚转角范围 (°)", effect: "调大可显著提升直升机左右侧翻滚转机动能力。" },
  PitchCoaxialDiffAngles: { zh: "共轴旋翼差动偏航桨距角 (°)", effect: "调大可加快共轴直升机（如卡-50/52）的原地偏航转向速度。" },
  GovernorType: { zh: "螺旋桨恒速调速器类型", effect: "指定螺旋桨自动变距调速器的工作模式。" },
  deadExplProb: { zh: "部件损毁时触发殉爆概率", effect: "设为 0 可防止该部位生命值归零时引发整机爆炸。" },
  Stabilizer: { zh: "水平尾翼面积 (m²)", effect: "调大增强俯仰静稳定性与配平能力。" },
  Keel: { zh: "垂直尾翼面积 (m²)", effect: "调大增强偏航方向稳定性、减少侧滑。" },
  Fuselage: { zh: "机身气动投影面积 (m²)", effect: "影响机身侧滑阻力与升力贡献。" },
  GovernorSpeed: { zh: "恒速螺旋桨调速响应速率", effect: "调大可加快恒速桨自动变距以稳定最佳转速的响应速度。" },
  GovernorMinParam: { zh: "螺旋桨调速器最低目标转速", effect: "设定调速器允许维持的最小转速下限。" },
  GovernorMaxParam: { zh: "螺旋桨调速器最高目标转速", effect: "设定 100% 桨距下的最高工作转速。" },
  GovernorAfterburnerParam: { zh: "螺旋桨 WEP/加力目标转速", effect: "开 WEP 时调速器自动拉高的最高发动机转速。" },
  HasFeatheringControl: { zh: "具备螺旋桨顺桨功能", effect: "设为 true 允许单发停车后将桨叶顺桨以大幅减小风车阻力。" },
  GovernorFast: { zh: "启用快速恒速桨调速器", effect: "加快螺旋桨桨距自动跟随油门/空速变化的速度。" },
  AlwaysEnableTorqueAndGyro: { zh: "始终启用螺旋桨反扭矩与陀螺效应", effect: "控制全真/历史模式下是否全程计算螺旋桨扭力矩。" },
  AlwaysEnableForce: { zh: "始终启用桨盘气动力计算", effect: "确保螺旋桨/旋翼在低速与悬停下持续产生有效推力。" },
  CriticalIas: { zh: "螺旋桨/旋翼临界极限空速 (km/h)", effect: "调大可防止超速飞行时旋翼失速或桨叶受损。" },
  DamagedFrictionAccel: { zh: "旋翼受损后减速阻力", effect: "旋翼桨叶受损后的额外转速衰减加速度。" },
  HasManualPitchControl: { zh: "支持手动调节螺旋桨桨距", effect: "允许在手动发动机管理 (MEC) 中自由调节桨距。" },
  HasAutoPitchControl: { zh: "支持自动恒速桨距控制", effect: "允许开启自动桨距以维持最佳推进效率。" },
  HasCyclicPitchControl: { zh: "支持直升机周期变距控制", effect: "标记该旋翼支持前后左右倾转飞行的周期变距。" },
  HasPitchCoaxialDiffControl: { zh: "支持共轴旋翼差动偏航控制", effect: "标记共轴双旋翼通过上下桨距差实现原地转向。" },
  PitchDamping: { zh: "旋翼俯仰气动阻尼曲线", effect: "影响直升机俯仰机动时的旋翼自稳阻尼。" },
  FlyBarAngleMax: { zh: "旋翼稳定杆最大偏转角 (°)", effect: "老式直升机机械陀螺稳定杆的最大摆角。" },
  FlyBarToCylicAxes: { zh: "稳定杆→周期变距耦合系数", effect: "机械稳定杆对主旋翼周期变距的自动修正比例。" },
  BladeAngleMax: { zh: "桨叶最大挥舞/安装角上限", effect: "限制旋翼桨叶在大机动下的极限挥舞角度。" },
  FlyBarStabilizationMult: { zh: "稳定杆自稳增益倍率", effect: "调整直升机机械稳定杆的姿态稳定力度。" },
  ArcadeTangAirFlowMin: { zh: "街机模式旋翼最小切向气流", effect: "防止街机模式下直升机旋翼因低速气流紊乱失速。" },
  NonAxialFlowShakeRange: { zh: "旋翼非轴向气流抖振区间", effect: "直升机高速侧飞或过渡态时旋翼产生机身抖动的速度范围。" },
  ArcadeAxialAirFlowRange: { zh: "街机模式旋翼轴向气流限幅", effect: "限制街机模式下旋翼垂直气流计算范围以防失控。" },
  ScreenEffectVelMult: { zh: "地面效应随前飞速度衰减系数", effect: "直升机加速前飞时地面效应升力加成的衰减快慢。" },
  FlapCompensatorEfficiency: { zh: "旋翼挥舞补偿器效率曲线", effect: "控制直升机旋翼自动挥舞抑制与操纵稳定性。" },
  WingCritOverload: { zh: "机翼结构极限过载强度 (N)", effect: "调大绝对值可大幅提升拉高 G 机动时的机翼抗拉断强度。" },
  ClToCmCoeff: { zh: "升力→俯仰力矩耦合系数", effect: "控制机翼升力变化引起的抬头/低头配平力矩。" },
  Wingspan: { zh: "主机翼总翼展 (m)", effect: "定义机翼左右翼尖总跨度，影响展弦比与滚转惯量。" },
  SweptWingAngle: { zh: "主机翼后掠角 (°)", effect: "定义机翼几何后掠角，影响高速波阻与低速失速特性。" },
  WingTaperRatio: { zh: "主机翼尖削比", effect: "定义主机翼弦长沿展向的收敛比（尖削比）；根/梢方向待确认。" },
  StabWidth: { zh: "水平尾翼展长 (m)", effect: "定义水平尾翼宽度，影响俯仰阻尼与安定性。" },
  FinHeight: { zh: "垂直尾翼高度 (m)", effect: "定义垂直尾翼高度，影响偏航安定性。" },
  WingAngle: { zh: "主机翼安装角 (°)", effect: "定义机翼相对机身纵轴的几何安装迎角。" },
  StabAngle: { zh: "水平尾翼安装角 (°)", effect: "定义平尾初始安装角，影响平飞配平姿态。" },
  KeelAngle: { zh: "垂直尾翼安装偏角 (°)", effect: "用于抵消单发螺旋桨反扭矩的垂尾预偏角度。" },
  WingLeftIn: { zh: "左翼内段气动面积 (m²)", effect: "左机翼内侧段有效升力面积。" },
  WingLeftMid: { zh: "左翼中段气动面积 (m²)", effect: "左机翼中段有效升力面积。" },
  WingLeftOut: { zh: "左翼外段气动面积 (m²)", effect: "左机翼外侧翼尖段有效升力面积。" },
  WingRightIn: { zh: "右翼内段气动面积 (m²)", effect: "右机翼内侧段有效升力面积。" },
  WingRightMid: { zh: "右翼中段气动面积 (m²)", effect: "右机翼中段有效升力面积。" },
  WingRightOut: { zh: "右翼外段气动面积 (m²)", effect: "右机翼外侧翼尖段有效升力面积。" },
  FocusOffset: { zh: "整机气动焦点纵向偏移 (m)", effect: "影响飞机俯仰静稳定性与拉杆灵敏度。" },
  WingVertPos: { zh: "机翼相对重心垂直高度 (m)", effect: "区分上单翼、中单翼或下单翼的滚转耦合特性。" },
  AlphaShift: { zh: "焦点随迎角移动基准系数", effect: "控制迎角增大时气动焦点的前后漂移量。" },
  WingInFocus: { zh: "机翼内段气动焦点横向位置", effect: "内翼段升力中心距机身中轴的横向力臂。" },
  WingMidFocus: { zh: "机翼中段气动焦点横向位置", effect: "中翼段升力中心距机身中轴的横向力臂。" },
  WingOutFocus: { zh: "机翼外段气动焦点横向位置", effect: "外翼段升力中心距机身中轴的横向力臂。" },
  WingV: { zh: "主机翼上反角 (°)", effect: "正值增强横滚自稳，负值增强滚转灵活性。" },
  LeftStab: { zh: "左水平尾翼气动焦点坐标", effect: "定义左平尾升力中心的三维力臂坐标。" },
  RightStab: { zh: "右水平尾翼气动焦点坐标", effect: "定义右平尾升力中心的三维力臂坐标。" },
  VertStab: { zh: "垂直尾翼气动焦点坐标", effect: "定义垂尾侧力中心的三维力臂坐标。" },
  WingVWingFocusMultiplier: { zh: "上反角焦点耦合倍率", effect: "影响侧滑与滚转之间的气动耦合强度。" },
  StabFlowInertia: { zh: "水平尾翼气流滞后惯性", effect: "影响拉杆俯仰响应的阻尼平滑度。" },
  VertStabFlowInertia: { zh: "垂直尾翼气流滞后惯性", effect: "影响方向舵偏航摆动的阻尼平滑度。" },
  RudderSens: { zh: "方向舵基础操纵灵敏度", effect: "调大可增强方向舵偏航操纵响应。" },
  ElevatorSens: { zh: "升降舵基础操纵灵敏度", effect: "调大可增强拉杆俯仰操纵响应与瞬盘手感。" },
  AileronSens: { zh: "副翼基础操纵灵敏度", effect: "调大可增强滚转操纵响应速度。" },
  AileronAngles: { zh: "副翼最大偏转角 [上偏, 下偏] (°)", effect: "调大可显著提高飞机滚转速率。" },
  ElevatorAngles: { zh: "升降舵最大偏转角 [上偏, 下偏] (°)", effect: "调大可显著增强俯仰拉起与压头机动能力。" },
  RudderAngles: { zh: "方向舵最大偏转角 [左偏, 右偏] (°)", effect: "调大可增强方向舵偏航操控力。" },
  EngineAcceleration: { zh: "发动机转速响应加速度", effect: "调大可加快涡轴/活塞发动机转速拉升响应。" },
  WheelRestitutionCoeff: { zh: "机轮触地弹性回弹系数", effect: "调小可减少降落触地时的弹跳。" },
  AxisDirection: { zh: "旋翼/螺旋桨主轴倾角 (°)", effect: "定义主旋翼或螺旋桨旋转轴相对于机身的前倾/侧倾角度。" },
  CyclicPitchAxisDirectionPitch: { zh: "直升机周期变距俯仰轴倾角", effect: "影响直升机前飞压头与拉起时的周期变距响应方向。" },
  RotationDirection: { zh: "螺旋桨/旋翼旋转方向", effect: "1 或 -1，决定桨叶顺/逆时针旋转及反扭矩方向。" },
  haveCCRPForRocket: { zh: "配备火箭弹 CCRP 引导", effect: "设为 true 启用火箭弹连续计算发射点引导，设为 false 关闭。" },
  haveCCIPForTurret: { zh: "配备机炮转塔弹道计算机 (CCIP)", effect: "设为 true 启用机炮转塔对地实时落点预测，设为 false 关闭。" },
  haveCCRPForTurret: { zh: "配备机炮转塔 CCRP 引导", effect: "设为 true 启用机炮转塔连续计算射击点引导，设为 false 关闭。" },
  parentNode: { zh: "父级挂载模型节点", effect: "指定武器或挂架依附的机体 3D 模型父节点名称。" },
  capName: { zh: "火箭巢整流罩节点名", effect: "绑定发射后脱落的火箭发射巢前盖模型节点，纯视觉参数。" },
  maxPitchRotationAngle: { zh: "挂架俯仰随动限角 (°)", effect: "限制可调挂架（如直升机火箭巢）随动俯仰的上下角度范围。" },
  pitchRotationParamName: { zh: "挂架俯仰动画变量名", effect: "绑定挂架随动俯仰动画的驱动变量名。" },
  center: { zh: "部件质心坐标 (x, y, z)", effect: "定义该结构质量块相对于机体原点的质心位置，影响整机重心。" },
  inertiaMoment: { zh: "部件三轴转动惯量", effect: "定义该结构块绕三轴的转动惯量，调小可提高滚转/俯仰角加速度。" },
  fm: { zh: "关联气动部件标识", effect: "将该质量块与对应气动模型部件关联。" },
  accelYaw: { zh: "转塔水平角加速度 (°/s²)", effect: "调大可缩短转塔水平旋转从静止加速至满速的时间。" },
  accelPitch: { zh: "转塔俯仰角加速度 (°/s²)", effect: "调大可缩短转塔俯仰旋转从静止加速至满速的时间。" },
  standbyAngles: { zh: "待机指向角 [水平, 俯仰] (°)", effect: "定义主动防御系统或转塔在未探测目标时的默认停靠角度。" },
  parkWhenDisabled: { zh: "停用时自动归位", effect: "设为 true 时系统关闭后自动转回待机角度。" },
  requireSensorDetection: { zh: "依赖传感器探测触发", effect: "指定该防御系统启动前必须由哪一传感器探测到目标。" },
  frequency: { zh: "调制谐波频率 (Hz)", effect: "定义红外干扰机信号调制的谐波频率参数。" },
  amplitude: { zh: "调制谐波振幅", effect: "定义红外干扰机信号调制的谐波强度幅度。" },
  ballisticTargeting: { zh: "启用弹道提前量解算", effect: "设为 true 时该转塔启用自动弹道提前量计算。" },
  enableAutopilot: { zh: "启用自动驾驶 / 悬停增稳", effect: "设为 true 允许在战局中开启自动驾驶或自动悬停模式。" },
  canTakeoffWithoutGear: { zh: "允许无起落架滑跑起飞", effect: "设为 true 允许载具在不依赖起落架的情况下完成起飞判定。" },
  rotorBladeAnglesCoeffs: { zh: "旋翼桨叶挥舞/变距系数", effect: "调整直升机主旋翼桨叶迎角与挥舞响应系数。" },
  invertedLimitsInViewer: { zh: "预览界面反转射界显示", effect: "仅影响车库内构预览中射界扇区的显示方向。" },
  swapLimitsInViewer: { zh: "预览界面交换左右射界", effect: "仅影响车库内构预览中射界扇区的左右映射。" },
  enginesInfraRedBrightnessMult: { zh: "发动机红外辐射特征倍率", effect: "调小可降低本机发动机红外热信号，缩短敌方红外导弹锁定距离。" },
  horAngles: { zh: "防御系统水平覆盖角 (°)", effect: "扩大区间可增加主动防御或干扰模块的水平拦截扇区。" },
  verAngles: { zh: "防御系统俯仰覆盖角 (°)", effect: "扩大区间可增加主动防御或干扰模块的俯仰拦截扇区。" },
  sensorDistance: { zh: "防御传感器探测距离 (m)", effect: "调大可使主动防御系统在更远距离提前发现来袭弹药。" },
  maxTargets: { zh: "最大同时处理目标数", effect: "调大可增加该系统同时跟踪或拦截的目标上限。" },
  angularRateMax: { zh: "最大跟踪角速度 (°/s)", effect: "调大可增强系统对高速横向掠过目标的跟踪能力。" },
  ally: { zh: "响应友方目标开关", effect: "设为 false 可避免防御系统误拦截友方弹药或单位。" },
  gunner1: { zh: "1 号机载武器操作员模型", effect: "绑定直升机武器操作员/副驾驶的 3D 外观模型，纯视觉参数。" },
  AoaShiftAdd: { zh: "变后掠翼附加迎角焦点偏移", effect: "不同后掠角档位下的额外气动焦点修正。" },
  turretIndex: { zh: "关联转塔 / 光电云台索引号", effect: "指定该瞄具、显示屏或干扰设备绑定的机载转塔编号。" },
  turret: { zh: "关联转塔 / 云台节点名", effect: "指定绑定的机载转塔或光电云台 3D 节点名称。" },
  turretNodeName: { zh: "关联转塔 / 云台节点名", effect: "指定绑定的机载转塔或光电云台 3D 节点名称。" },
  PitchMax: { zh: "旋翼最大总距 / 桨距上限 (°)", effect: "定义主旋翼或尾桨允许的最大桨距角，调大可提升最大升力与极速。" },
  WaterPropFlowSpeedCoeff: { zh: "旋翼下洗气流冷却液散热系数", effect: "控制悬停与低速时旋翼下洗气流对冷却液的散热效率。" },
  OilPropFlowSpeedCoeff: { zh: "旋翼下洗气流机油散热系数", effect: "控制悬停与低速时旋翼下洗气流对机油的散热效率。" },
  SlipStreamDistance: { zh: "旋翼下洗气流作用距离 (m)", effect: "定义旋翼下洗气流影响机身与尾梁气动面的有效距离。" },
  WaterSpeedPropCheckVal: { zh: "水面低飞旋翼触水检测速度", effect: "直升机贴水飞行时判定旋翼/机身触水损毁的参考速度。" },
  emtr_break_wing_tail: { zh: "短翼 / 尾梁断裂特效锚点", effect: "指定直升机短翼或尾梁被打断时的特效生成锚点，纯视觉参数。" },
  propellerStrainCoeff: { zh: "旋翼/螺旋桨应变系数（引擎内部值）", effect: "旋翼或螺旋桨受力应变的系数。" },
  turretTurnSfxPath: { zh: "炮塔转动音效事件路径", effect: "炮塔转动音效指向的事件路径，纯音频。" },
  turretTurnSfxPathStudio: { zh: "炮塔转动 FMOD Studio 事件路径", effect: "炮塔转动音效在 FMOD Studio 工程中的路径，纯音频。" },
  turretTurnSfxName: { zh: "炮塔转动音效事件名", effect: "炮塔转动时播放的音效事件名，纯音频。" },
  ClToCmByMach: { zh: "俯仰力矩系数随马赫曲线节点", effect: "该气动面的 Cl→Cm 插值表节点；客户端无换算。" },
  CyclicPitchToForceAngle: { zh: "周期变距→桨叶力方向映射角", effect: "旋翼气动模型中周期变距输入到桨叶力方向的映射角。" },
  CollectivePitchToForceAngle: { zh: "总距→桨叶力方向映射角", effect: "旋翼气动模型中总距输入到桨叶力方向的映射角。" },
  NonAxialFlowToForceAngle: { zh: "非轴向流→桨叶力方向映射角", effect: "非轴向气流对桨叶力方向的映射角。" },
  RotationToForceAngle: { zh: "旋翼旋转→桨叶力方向映射角", effect: "旋翼旋转对桨叶力方向的映射角。" },
  thermalGlowPower: { zh: "红外干扰机热像眩光强度", effect: "热成像视角下 IRCM 眩光的强度。" },
  thermalGlowAngles: { zh: "红外干扰机热像眩光张角（角度单位待确认）", effect: "热像眩光的张角；客户端无换算。" },
  thermalGlowSize: { zh: "红外干扰机热像眩光尺寸", effect: "热像眩光的显示尺寸。" },
  glowSize: { zh: "热像眩光尺寸", effect: "IRCM 眩光的显示尺寸。" },
  beamRadius: { zh: "IRCM 光束半径", effect: "红外干扰机光束的显示半径。" },
  glowOffset: { zh: "IRCM 眩光偏移", effect: "眩光相对光源的显示偏移。" },
  throttle_1: { zh: "油门表量程（第 1 指针）", effect: "油门表第 1 组指针的 [最小, 最大] 刻度值；数字仅为指针序号。" },
  throttle_2: { zh: "油门表量程（第 2 指针）", effect: "油门表第 2 组指针的刻度值。" },
  throttle_3: { zh: "油门表量程（第 3 指针）", effect: "油门表第 3 组指针的刻度值。" },
  altitude_min1: { zh: "高度表最低指针量程", effect: "高度表最低位指针的 [最小, 最大] 刻度值。" },
  prop_pitch_hour: { zh: "螺旋桨桨距表小时指针量程", effect: "桨距表小时指针的刻度值；后缀仅为原版命名。" },
  prop_pitch_min: { zh: "螺旋桨桨距表分钟指针量程", effect: "桨距表分钟指针的刻度值；后缀仅为原版命名。" },
  TorqueOmegaMinCoeff: { zh: "扭矩-转速系数下限", effect: "发动机扭矩随转速变化曲线的下限系数。" },
  mulCdminMainRotor: { zh: "主旋翼最小阻力系数倍率", effect: "主旋翼最小阻力系数的倍率。" },
  mulOswEffNumberMainRotor: { zh: "主旋翼 Oswald 效率倍率", effect: "主旋翼 Oswald 效率数的倍率。" },
  gunLightRadiusMul: { zh: "机炮灯光半径倍率", effect: "机炮开火灯光显示半径的倍率，纯视觉。" },
  AileronCd: { zh: "副翼阻力系数", effect: "副翼产生的附加阻力系数。" },
  hmdScreenBlockRad: { zh: "头显屏幕遮挡半径（引擎内部值）", effect: "头显（HMD）屏幕遮挡区域半径。" },
  head_temperature1: { zh: "气缸头温度表量程 1 (°C)", effect: "风冷活塞机气缸头温度表的第二指针/量程 1，与 head_temperature 同表。" },
  helmetDesignatorZone0: { zh: "头盔指示器分区 0 角度范围", effect: "头盔瞄准/指示器在分区 0 的角度范围。" },
  helmetDesignatorZone1: { zh: "头盔指示器分区 1 角度范围", effect: "头盔瞄准/指示器在分区 1 的角度范围。" },
  helmetDesignatorZone2: { zh: "头盔指示器分区 2 角度范围", effect: "头盔瞄准/指示器在分区 2 的角度范围。" },
  helmetDesignatorZone3: { zh: "头盔指示器分区 3 角度范围", effect: "头盔瞄准/指示器在分区 3 的角度范围。" },
  helmetDesignatorZone4: { zh: "头盔指示器分区 4 角度范围", effect: "头盔瞄准/指示器在分区 4 的角度范围。" },
};

export const HELICOPTER_CONTEXT_RULES: readonly ContextParamRule[] = [
  {
    "domains": ["helicopter"],
    "pathIncludes": "rwr",
    "name": "power",
    "zh": "RWR 接收机功率标定值",
    "effect": "雷达告警接收机的功率标定参数；具体告警距离换算由游戏内核决定，修改后请实机确认。",
    "enZh": "RWR receiver power (calibration)",
    "enEffect": "Power calibration of the radar-warning receiver; the engine converts it into warning range, so verify any change in game."
  },
  {
    "domains": ["helicopter"],
    "pathIncludes": "fireextinguisher",
    "name": "power",
    "zh": "灭火系统功率标定值",
    "effect": "发动机灭火瓶/灭火系统的功率标定参数；实际灭火速率由游戏内核决定，修改后请实机确认。",
    "enZh": "Fire-extinguisher power (calibration)",
    "enEffect": "Power calibration of the engine fire-extinguisher system; the engine decides the actual rate, so verify changes in game."
  },
  {
    "domains": ["helicopter"],
    "pathIncludes": "rwr",
    "name": "range",
    "zh": "RWR 探测距离 (m)",
    "effect": "告警接收机可发现雷达照射的最大距离（米）；具体灵敏度曲线由游戏内核决定。",
    "enZh": "RWR detection range (m)",
    "enEffect": "Maximum distance at which the receiver detects a radar emission; the sensitivity curve is engine-side."
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "weaponslots",
    "name": "mass",
    "zh": "短翼挂架 / 导弹外挂质量 (kg)",
    "effect": "该挂架或外挂武器增加的额外质量，影响直升机悬停推重比。"
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "propeller",
    "name": "mass",
    "zh": "主旋翼 / 尾桨质量 (kg)",
    "effect": "影响旋翼转动惯量与整机重心分布。"
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "propeller",
    "name": "pitch",
    "zh": "旋翼总距 / 周期变距角 (°)",
    "effect": "控制旋翼桨叶迎角范围，影响升力与机动响应。"
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "propeller",
    "name": "pos",
    "zh": "旋翼 / 尾桨桨毂坐标",
    "effect": "定义主旋翼或尾桨升力/反扭矩中心坐标。"
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "gunneropticfps",
    "name": "pos",
    "zh": "光电瞄具观察机位坐标",
    "effect": "定义炮手光电瞄具的镜头空间位置。"
  },
  {
    "domains": [
      "helicopter"
    ],
    "pathIncludes": "sensors",
    "name": "blk",
    "zh": "机载雷达 / 告警传感器配置",
    "effect": "指向该直升机搭载的毫米波雷达、RWR 或 MAW 传感器配置文件。"
  }
];

export const HELI_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_rotor",
    "titleZh": "主旋翼、尾桨与气动升力",
    "titleEn": "Main Rotor, Tail Rotor & Lift",
    "order": 10,
    "topBlocks": [
      "aerodynamics",
      "propellers",
      "focus",
      "areas"
    ],
    "pathKeywords": [
      "propeller",
      "rotor",
      "aerodynamics"
    ],
    "nameKeywords": [
      "rotor",
      "blade",
      "lift",
      "cl0",
      "cdmin"
    ]
  },
  {
    "id": "h_engine",
    "titleZh": "涡轴发动机与功率",
    "titleEn": "Turboshaft Engines & Power",
    "order": 20,
    "topBlocks": [
      "transmission0",
      "transmission1"
    ],
    "pathKeywords": [
      "enginetype",
      "engine0",
      "engine1",
      "thruster"
    ],
    "nameKeywords": [
      "power",
      "horsepower",
      "thrust",
      "torque",
      "rpm"
    ]
  },
  {
    "id": "h_temp",
    "titleZh": "发动机温度与过热冷却",
    "titleEn": "Engine Temperature & Overheat",
    "order": 25,
    "pathKeywords": [
      "/temperature"
    ],
    "nameKeywords": [
      "watertemperature",
      "oiltemperature",
      "boilingtemperature",
      "worktime",
      "recovertime"
    ]
  },
  {
    "id": "h_controls",
    "titleZh": "飞控、自动驾驶、速度与过载",
    "titleEn": "Controls, Autopilot, Speed & G-Load",
    "order": 30,
    "topBlocks": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "autotune",
      "mouseaim",
      "gear",
      "passport"
    ],
    "pathKeywords": [
      "wingplane/strength",
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "gear"
    ],
    "nameKeywords": [
      "vne",
      "mne",
      "critoverload",
      "critgload",
      "maxspeed",
      "aileron",
      "rudder",
      "elevator"
    ]
  },
  {
    "id": "h_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 40,
    "topBlocks": [
      "mass",
      "selfsealingtanks",
      "fueldumpingsettings"
    ],
    "pathKeywords": [
      "mass"
    ],
    "nameKeywords": [
      "emptymass",
      "maxfuelmass",
      "takeoff",
      "inertia",
      "centerofgravity"
    ]
  },
  {
    "id": "h_weapons",
    "titleZh": "机炮、反坦克导弹与挂载",
    "titleEn": "Turret Gun, ATGMs & Ordnance",
    "order": 50,
    "topBlocks": [
      "commonweapons",
      "weaponslots",
      "weaponpilons",
      "weapon_presets",
      "weapons"
    ],
    "pathKeywords": [
      "commonweapons",
      "weaponslots",
      "weaponpilons",
      "weapon_presets"
    ],
    "nameKeywords": [
      "reload",
      "shotfreq",
      "bullet",
      "speedyaw",
      "speedpitch",
      "salvo"
    ]
  },
  {
    "id": "h_optics",
    "titleZh": "光电转塔、热成像、雷达与自卫干扰",
    "titleEn": "Optics, Thermal, Radar & IRCM/RWR",
    "order": 60,
    "topBlocks": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "ircmprojector",
      "activeprotectionsystem",
      "gunneropticfps",
      "gunnerfps"
    ],
    "pathKeywords": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "ircm",
      "radar",
      "rwr"
    ],
    "nameKeywords": [
      "zoom",
      "fov",
      "thermal",
      "laser",
      "resolution",
      "radar",
      "ircm"
    ]
  },
  {
    "id": "h_mods",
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
    "id": "h_armor",
    "titleZh": "机身装甲与损伤模型 (DM)",
    "titleEn": "Armor & Damage Model",
    "order": 70,
    "topBlocks": [
      "damageparts",
      "damageeffects",
      "damagepartstoavionicspartsmap",
      "damagepartsdependencymap",
      "metaparts",
      "fireparams"
    ],
    "pathKeywords": [
      "damageparts",
      "damageeffects"
    ],
    "nameKeywords": [
      "armor",
      "hp",
      "damage"
    ]
  },
  {
    "id": "h_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 90,
    "topBlocks": [
      "unitfx",
      "skin",
      "user_skin",
      "default_skin",
      "default_skin_tomoe",
      "attach",
      "sound",
      "ikpilot",
      "ikgunner",
      "cutting",
      "bailout",
      "turbulence",
      "wreckedparts"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "h_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];

export const HELICOPTER_COMMON_GROUPS: readonly CommonGroupRule[] = [
  {
    "id": "ch_power",
    "titleZh": "发动机推力/功率、最大速度与质量",
    "titleEn": "Engine Power, Speed & Mass",
    "fileScope": "unit",
    "names": [
      "Power",
      "PowerMax",
      "ThrustMax0",
      "Thrust",
      "horsePowers",
      "RPMMax",
      "maxRPM",
      "VNE",
      "Vne",
      "CritOverload",
      "CritGLoad",
      "MaxSpeedNearGround",
      "Altitude_6",
      "EmptyMass",
      "MaxFuelMass0",
      "Empty",
      "Fuel",
      "PitchMax",
      "BladeNumber",
      "ConsumptionMult",
      "FuelConsumptionOnIdle",
      "FuelConsumptionOnHalfThr",
      "FuelConsumptionOnFullThr",
      "FuelConsumptionOnWEP"
    ],
    "nameContains": [
      "_capacity"
    ]
  },
  {
    "id": "ch_temp",
    "titleZh": "发动机过热温度与耐热时长",
    "titleEn": "Engine Overheat Temperature & Duration",
    "fileScope": "unit",
    "pathIncludes": [
      "temperature/load",
      "temperature"
    ],
    "names": [
      "WaterBoilingTemperature",
      "OilBoilingTemperature",
      "WaterTemperature",
      "OilTemperature",
      "WorkTime",
      "RecoverTime"
    ]
  },
  {
    "id": "ch_weapon_blk",
    "titleZh": "机炮射速、装填与过热冷却（武器 BLK）",
    "titleEn": "Gun RoF, Reload & Overheat",
    "fileScope": "weapon",
    "names": [
      "shotFreq",
      "reloadTime",
      "bulletsCartridge",
      "maxDeltaAngle",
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
    "id": "ch_slots",
    "titleZh": "机炮备弹、导弹与干扰物数量（机体 BLK）",
    "titleEn": "Gun Ammo, Missiles & Countermeasures",
    "fileScope": "unit",
    "names": [
      "bullets",
      "speedYaw",
      "speedPitch",
      "salvoAmount"
    ],
    "nameContains": [
      "countermeasure",
      "flare",
      "chaff"
    ]
  },
  {
    "id": "ch_weapon_swap",
    "titleZh": "武器挂载与跨车替换（机炮 / 导弹 / 挂架）",
    "titleEn": "Weapon Mounts & Replacement",
    "fileScope": "unit",
    "pathIncludes": [
      "commonweapons",
      "weaponslots"
    ],
    "names": [
      "blk"
    ]
  },
  {
    "id": "ch_sensor_swap",
    "titleZh": "雷达 / 传感器挂载与替换（雷达 / RWR / MLWS / 光电）",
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
    "id": "ch_optics",
    "titleZh": "光电倍率与热成像",
    "titleEn": "Optics & Thermal",
    "fileScope": "unit",
    "names": [
      "zoomInFov",
      "zoomOutFov",
      "resolution",
      "noiseFactor"
    ]
  }
];
