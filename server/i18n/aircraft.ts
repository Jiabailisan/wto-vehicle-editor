import type { CommonGroupRule, ContextParamRule, ParamMeta, SectionRule } from "./types.ts";
import { AIR_SHARED_PARAM_META } from "./air-shared.ts";

/** Fixed-wing aircraft dedicated parameter dictionary (inherits AIR_SHARED_PARAM_META). */
export const AIRCRAFT_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  ...AIR_SHARED_PARAM_META,
  turretNo: { zh: "关联转塔 / 光电云台索引号", effect: "指定该瞄具、显示屏或干扰设备绑定的机载转塔编号。" },
  accSpd: { zh: "资料卡参考加速性能", effect: "用于配平参考与 AI 评估的加速指标。" },
  climbSpeed: { zh: "资料卡参考爬升率 (m/s)", effect: "用于配平参考与 AI 评估的爬升速度。" },
  turnTime: { zh: "资料卡参考盘旋时间 (s)", effect: "用于配平参考与 AI 评估的 360° 盘旋耗时。" },
  intensityMult: { zh: "尾焰/水汽视觉亮度倍率", effect: "控制加力火焰或边条拉烟特效的视觉强度，纯外观参数。" },
  maxRadius: { zh: "尾焰/涡流最大半径 (m)", effect: "控制加力火焰或边条拉烟的最大扩散半径，纯视觉参数。" },
  minRadius: { zh: "尾焰/涡流最小半径 (m)", effect: "控制加力火焰或边条拉烟的起始半径，纯视觉参数。" },
  SpawnSpeed: { zh: "空中出生初始空速 (km/h)", effect: "决定该飞机在空战/试飞空中出生点刷新时的初始速度。" },
  disableExhaustFxIfContrailIsActive: { zh: "高空拉凝结尾迹时隐藏尾气特效", effect: "高空出现凝结尾迹时自动关闭常规尾气特效，纯视觉参数。" },
  standardExhaustFxType: { zh: "常规推力尾焰特效类型", effect: "指定非加力状态下的喷口尾焰特效名。" },
  afterburnerExhaustFxType: { zh: "加力状态尾焰特效类型", effect: "指定开加力燃烧室时的喷口尾焰特效名。" },
  startExhaustFxType: { zh: "发动机启动喷火/黑烟特效类型", effect: "指定发动机刚点火启动时的尾气特效名。" },
  maxSpeedMultiplier: { zh: "街机模式极速倍率覆盖", effect: "街机空战中相对历史模式放大的极速倍率。" },
  wepOverspeed: { zh: "街机模式加力超速倍率", effect: "街机空战中开启加力/WEP 的极速增幅。" },
  maxClimbRateNom: { zh: "常规推力最大爬升率曲线", effect: "资料卡参考数据 [海拔m, 最大爬升率m/s]。" },
  autopilotImpl: { zh: "飞控/自动驾驶底层架构", effect: "指定电传飞控 (FBW) 或常规自动驾驶实现方式。" },
  ConvertAoa: { zh: "启用迎角坐标系转换", effect: "气动模型内部迎角映射开关，保持默认。" },
  ConvertAoaAI: { zh: "AI 启用迎角坐标系转换", effect: "AI 飞行逻辑内部迎角映射开关，保持默认。" },
  hasManeuverabilityMode: { zh: "支持关闭电传限制（超机动模式）", effect: "设为 true 允许在战局中切换关闭电传迎角与过载限制，设为 false 禁用该切换功能。" },
  aileronBooster: { zh: "液压助力副翼效率倍率", effect: "改装件“液压助力”提供的副翼高速防锁舵与滚转增幅。" },
  elevatorBooster: { zh: "液压助力升降舵效率倍率", effect: "改装件“液压助力”提供的升降舵高速防锁舵与俯仰增幅。" },
  seat: { zh: "弹射座椅 3D 模型节点名", effect: "绑定参与弹射动画的座椅模型节点。" },
  wreckDir: { zh: "座舱盖抛离方向向量", effect: "定义弹射前座舱盖飞离的方向。" },
  emitterRange: { zh: "减速伞挂点编号范围", effect: "定义多具减速伞发射口节点范围。" },
  emitterName: { zh: "减速伞挂载发射口节点", effect: "绑定减速伞放出位置的 3D 节点。" },
  chuteModel: { zh: "减速伞 3D 外观模型名", effect: "指定着陆展开的减速伞 3D 模型资源。" },
  chuteAnimVarName: { zh: "减速伞展开动画变量名", effect: "绑定减速伞充气展开动画的状态变量。" },
  chuteTimeScaleParam: { zh: "减速伞动画速率参数名", effect: "绑定减速伞展开动画速度缩放参数。" },
  chuteFallSpeed: { zh: "抛伞后减速伞下落速度", effect: "脱钩后减速伞飘落地面的视觉速度。" },
  flapsLimByIas: { zh: "襟翼自动收起表速限位", effect: "调大前两个表速值可提高高速下襟翼可用速度上限。" },
  flapsLimByMach: { zh: "襟翼马赫数限位", effect: "调大可允许在更高马赫数下操作襟翼。" },
  Altitude_6: { zh: "推力曲线最高海拔节点 (m)", effect: "调大（如 35000）可提高高空发动机有效工作海拔上限。" },
  jettisonable: { zh: "允许空中应急抛弃外挂", effect: "设为 true 允许飞行员在空战前一键抛弃该挂架炸弹/副油箱减重。" },
  pylonEjectionVel: { zh: "外挂武器弹射分离初速度 (m/s)", effect: "定义炸弹或导弹脱离挂架时的向下弹射速度向量。" },
  showInWeaponMenu: { zh: "在挂载选择菜单中显示", effect: "控制该武器预设是否在车库挂载界面可见。" },
  presetType: { zh: "挂载预设防护/任务分类", effect: "标识该预设归属的挂载类型（如装甲/反舰/空战）。" },
  azimuth: { zh: "RWR 接收天线水平朝向 (°)", effect: "定义该告警接收器覆盖扇区的中心水平方位角。" },
  elevation: { zh: "RWR 接收天线俯仰朝向 (°)", effect: "定义该告警接收器覆盖扇区的中心俯仰角。" },
  elevationWidth: { zh: "RWR 接收扇区俯仰张角 (°)", effect: "调大（如 180）可消除雷达告警器的头顶/机腹探测盲区。" },
  angleFinder: { zh: "RWR 具备精确测向能力", effect: "设为 true 可让告警器提供连续精准来袭方位而非粗略象限提示。" },
  flaps_fixed: { zh: "座舱襟翼固定档位指示开关", effect: "控制座舱襟翼指示灯按离散档位还是连续角度显示。" },
  gear_fixed: { zh: "座舱起落架固定式标记", effect: "标记仪表盘按不可收放起落架显示。" },
  trimmer: { zh: "座舱配平指示表量程", effect: "定义座舱内升降舵/副翼配平指针显示范围。" },
  opticType: { zh: "光电瞄具镜头类型", effect: "区分电视制导、红外成像或微光瞄具通道类型。" },
  mach: { zh: "座舱马赫数表量程 (Mach)", effect: "定义座舱仪表盘马赫数指针刻度范围。" },
  fuel_consume: { zh: "座舱瞬时油耗表量程", effect: "定义座舱燃油消耗速率表刻度范围。" },
  ClToCmByMach: { zh: "升力-俯仰力矩马赫修正", effect: "控制高速跨音速下气动焦点后移引起的低头/抬头力矩。" },
  detectLaunch: { zh: "RWR 具备导弹发射告警能力", effect: "设为 true 可让雷达告警器在敌方发射雷达弹时立刻响起发射警报。" },
  HasOil: { zh: "启用独立机油温控模型", effect: "控制该发动机是否单独模拟机油温度与过热。" },
  RateMaxLoadFactorMax: { zh: "电传过载软限位 [负G, 正G]", effect: "调大绝对值可让电传飞机拉出更高过载瞬盘。" },
  AoaLimits: { zh: "电传迎角保护边界 [负, 正] (°)", effect: "扩大负/正迎角边界可放宽电传飞控的迎角限制，提高大迎角机动范围。" },
  AoaLimitsMargin: { zh: "迎角保护提前缓冲裕度 (°)", effect: "距离迎角红线多少度开始柔化拉杆力度。" },
  AoaLimiterPushBackRateMult: { zh: "超迎角自动压头改出倍率", effect: "超过迎角上限时电传自动推杆压头的力度。" },
  AoAAntiHangRateDecline: { zh: "防深度失速挂起修正斜率", effect: "防止电传飞机在大迎角失速时卡死无法低头。" },
  LoadFactorFilterSmoothCoeff: { zh: "过载传感器滤波平滑系数", effect: "平滑过载限制器的高频信号抖动。" },
  LoadFactorLimiterStrengthMax: { zh: "过载限制器最大介入强度", effect: "调小可减弱电传系统对拉高 G 的压制力度。" },
  critMult: { zh: "教官临界迎角保护倍率", effect: "鼠标瞄准教官防止失速的临界迎角安全系数。" },
  overloadMult: { zh: "教官抗过载防断翼安全倍率", effect: "鼠标瞄准教官自动限制机动过载以防机翼过载折断的比例（调近 1.0 可发挥全部结构过载极限）。" },
  limitOverload: { zh: "教官启用防过载断翼限制", effect: "设为 false 可关闭鼠标瞄准的过载限制（建议配合调高 CritOverload）。" },
  overloadTimeRange: { zh: "教官允许短时超载时间窗口 (s)", effect: "允许短时间拉出高于常规限位过载的持续时间。" },
  limitLoadfactor: { zh: "教官启用硬性过载 G 值上限", effect: "设为 false 可解除教官硬性最大过载限制。" },
  loadFactorLimit: { zh: "教官硬性过载上限 [负G, 正G]", effect: "调大（如 [-15, 25]）可让鼠标瞄准直接拉出极限高 G 盘旋。" },
  forceAdvanced: { zh: "强制使用新版鼠标瞄准算法", effect: "开启更顺滑的高级鼠标瞄准控制逻辑。" },
  localDirYawPitchRotYZMax0: { zh: "鼠标瞄准俯仰/偏航耦合阈值", effect: "控制准星偏离较小时优先用方向舵还是先滚转拉杆。" },
  autoBankLevelMultToLocalDirYawPitchRotYZMax: { zh: "自动改平对俯仰偏航阈值倍率", effect: "控制平飞状态下教官微调瞄准的触发灵敏度。" },
  rollAndPullUpWishDirYMin: { zh: "滚转拉起最低垂直目标分量", effect: "决定教官何时选择滚转后拉杆而非直接压头。" },
  rollandPullUpWishDirMin: { zh: "滚转拉起最小目标偏角", effect: "决定教官启动大坡度滚转转向的最小准星偏角。" },
  allowedRollRateCoeff: { zh: "教官允许滚转速率系数曲线", effect: "控制鼠标瞄准自动滚转的柔和/激进程度。" },
  rollPidKpMult: { zh: "鼠标瞄准滚转 PID 增益倍率", effect: "控制教官滚转跟踪的紧致程度。" },
  dirXZFactorPitch0: { zh: "鼠标瞄准俯仰方向增益曲线", effect: "控制准星上下偏离时教官拉升降舵的响应曲线。" },
  dirXZFactorPitchMin: { zh: "鼠标瞄准俯仰最小增益", effect: "微小上下瞄准偏差时的最低升降舵响应。" },
  dirXZFactorYaw0: { zh: "鼠标瞄准偏航方向增益曲线", effect: "控制准星左右偏离时教官打方向舵的响应曲线。" },
  dirXZFactorYawMin: { zh: "鼠标瞄准偏航最小增益", effect: "微小左右瞄准偏差时的最低方向舵响应。" },
  dirXZToRollRateLim: { zh: "瞄准偏角→滚转速率限位", effect: "限制小幅瞄准调整时的最大滚转速度。" },
  rollRateLimToDirXZFactorMin: { zh: "滚转限速最小方向系数", effect: "鼠标瞄准滚转与偏航协调的平滑下限。" },
  rollRateLimToDirXZFactorMax: { zh: "滚转限速最大方向系数", effect: "鼠标瞄准滚转与偏航协调的平滑上限。" },
  overloadTimeRate: { zh: "教官过载耐受恢复速率", effect: "控制鼠标瞄准短时超载窗口的恢复快慢。" },
  UseAoAGLimits: { zh: "启用迎角与过载联合限幅", effect: "设为 false 可解除电传俯仰通道的联合迎角/G 值限制。" },
  SpeedMult: { zh: "自动油门速度误差增益曲线", effect: "控制自动油门根据空速偏差调节推力的灵敏度。" },
  hasFuelDumping: { zh: "支持空中应急放油开关", effect: "设为 true 允许战局内一键空中放油减重增机动。" },
  fuelDumpingRate: { zh: "空中放油速率 (kg/s)", effect: "调大可加快空中应急排油减重的速度。" },
  wingStrainCoeff: { zh: "机翼弹性弯曲形变系数", effect: "控制拉过载时机翼上翘弯曲的视觉幅度，纯外观参数。" },
  wingOverloadCoeff: { zh: "过载对机翼弯曲增益系数", effect: "控制高 G 机动时机翼形变响应强度，纯外观参数。" },
  wingStrainLimitDown: { zh: "机翼向下弯曲最大形变限幅", effect: "限制负过载或着陆时机翼下垂的最大视觉幅度。" },
  entryPoint: { zh: "边条拉烟涡流起始坐标", effect: "大迎角边条水汽拉烟特效的起点坐标，纯视觉参数。" },
  exitPoint: { zh: "边条拉烟涡流终止坐标", effect: "大迎角边条水汽拉烟特效的终点坐标，纯视觉参数。" },
  entryTangent: { zh: "边条拉烟起点切线方向", effect: "控制水汽拉烟起始弯曲形态，纯视觉参数。" },
  exitTangent: { zh: "边条拉烟终点切线方向", effect: "控制水汽拉烟尾部弯曲形态，纯视觉参数。" },
  exitTangentHeight: { zh: "边条拉烟尾端切线高度范围", effect: "视觉拉烟形态微调参数。" },
  exitTangentWidth: { zh: "边条拉烟尾端切线宽度范围", effect: "视觉拉烟形态微调参数。" },
  exitPointHeight: { zh: "边条拉烟终点高度分布", effect: "视觉拉烟形态微调参数。" },
  exitPointWidth: { zh: "边条拉烟终点宽度分布", effect: "视觉拉烟形态微调参数。" },
  noiseParms: { zh: "边条拉烟湍流噪点参数", effect: "控制水汽雾化的颗粒感，纯视觉参数。" },
  smoothIntensityParams: { zh: "边条拉烟渐隐平滑曲线", effect: "控制水汽拉烟首尾淡入淡出过渡，纯视觉参数。" },
  criticalAOA: { zh: "边条拉烟触发迎角区间 (°)", effect: "机翼迎角达到该区间时出现高机动水汽拉烟特效。" },
  absoluteCriticalAOS: { zh: "边条拉烟触发侧滑角区间 (°)", effect: "侧滑角达到该区间时触发水汽拉烟特效。" },
  absoluteCriticalAOA: { zh: "边条拉烟最大迎角区间 (°)", effect: "大迎角机动时拉烟最浓的迎角范围。" },
  fmPart: { zh: "关联气动部件名", effect: "绑定边条涡流或拉烟特效对应的气动模型部件名。" },
  nvIndex: { zh: "夜视/热成像配置索引", effect: "指定该观瞄视角引用的夜视或热成像画质配置编号。" },
  haveCCRPForBombs: { zh: "配备航弹连续计算投放点 (CCRP)", effect: "设为 true 启用目标点锁定自动投弹引导，设为 false 关闭。" },
  havePointOfInterestDesignator: { zh: "配备目标点指示器 (SPI)", effect: "设为 true 允许标记并锁定地面兴趣点用于制导武器投放。" },
  isBwOpticSight: { zh: "黑白光学瞄具显示", effect: "设为 true 时观瞄画面以黑白灰度显示，纯视觉参数。" },
  nozzleMoveSfx: { zh: "喷口作动音效事件名", effect: "绑定矢量喷口或收敛喷口调节时的音频事件，纯音效参数。" },
  nozzleAngleThreshold: { zh: "喷口音效触发偏角阈值 (°)", effect: "控制喷口偏转达到该角度变化时播放作动音效。" },
  aoa: { zh: "座舱迎角表量程", effect: "定义座舱迎角指示表的显示范围，纯视觉参数。" },
  cameraFromShell: { zh: "从制导武器视角取景", effect: "设为 true 时 MFD 画面显示电视/红外制导武器导引头视角。" },
  ilsColor: { zh: "平显符号配色", effect: "调整平视显示器（HUD）符号渲染颜色，纯视觉参数。" },
  lineWidthScale: { zh: "平显线条粗细倍率", effect: "调整 HUD 符号线条的全局宽度缩放，纯视觉参数。" },
  blockSensorIndex: { zh: "互斥禁用传感器索引", effect: "指定当前传感器模式激活时需同步停用的其他传感器编号。" },
  nodeName: { zh: "关联 3D 模型节点名", effect: "指定矢量喷口或活动部件绑定的模型节点名称。" },
  AfterburnerThrustMax: { zh: "加力最大推力 (kgf)", effect: "调大显著增强开加力时的爆发推力与极速。" },
  gearName: { zh: "关联起落架/舱门联动名", effect: "用于起落架收放与机腹挂架干涉检测。" },
  isWingLPositioned: { zh: "位于左翼挂点标志", effect: "标记该武器挂载于左机翼（参与左右配平计算）。" },
  isWingRPositioned: { zh: "位于右翼挂点标志", effect: "标记该武器挂载于右机翼（参与左右配平计算）。" },
  gearLimit: { zh: "起落架干涉禁止发射区间", effect: "防止起落架放下状态下误射与舱门干涉的武器。" },
  mixture: { zh: "座舱油气混合比手柄行程", effect: "绑定座舱混合比操纵杆动画行程。" },
  AltitudeMax: { zh: "最大工作海拔 (m)", effect: "调大可提高高空发动机或气动有效高度。" },
  CritGLoad: { zh: "最大过载限制 (G)", effect: "调大可防止激烈机动时因过载过高拉断机翼。" },
  WingArea: { zh: "机翼面积 (m²)", effect: "调大增加升力、缩短盘旋半径并降低失速速度。" },
  optSpeed: { zh: "最佳爬升指示空速 (m/s)", effect: "资料卡与 AI 参考的最佳爬升速度。" },
  CoolingEffectiveAirSpeed: { zh: "散热器基准有效空速 (km/h)", effect: "标定散热器达到额定散热效率的参考飞行速度。" },
  VelMaxMinMult: { zh: "飞控角速度随空速缩放曲线", effect: "控制自动驾驶在不同空速下的最大角速率缩放。" },
  fullAutopilotManeuverabilityModeTransition: { zh: "全自动驾驶机动模式切换阈值", effect: "全自动驾驶在机动模式之间切换的阈值；引擎内部值。" },
  fullAutopilotIndSpeedTransition: { zh: "全自动驾驶指示空速切换阈值（引擎内部值）", effect: "全自动驾驶按指示空速切换模式的阈值。" },
  fullAutopilotVtolTransition: { zh: "全自动驾驶垂直起降切换阈值", effect: "垂直起降模式切换的阈值；引擎内部值。" },
};

export const AIRCRAFT_CONTEXT_RULES: readonly ContextParamRule[] = [
  {
    "domains": ["aircraft"],
    "pathIncludes": "rwr",
    "name": "power",
    "zh": "RWR 接收机功率标定值",
    "effect": "雷达告警接收机的功率标定参数；具体告警距离换算由游戏内核决定，修改后请实机确认。",
    "enZh": "RWR receiver power (calibration)",
    "enEffect": "Power calibration of the radar-warning receiver; the engine converts it into warning range, so verify any change in game."
  },
  {
    "domains": ["aircraft"],
    "pathIncludes": "fireextinguisher",
    "name": "power",
    "zh": "灭火系统功率标定值",
    "effect": "发动机灭火瓶/灭火系统的功率标定参数；实际灭火速率由游戏内核决定，修改后请实机确认。",
    "enZh": "Fire-extinguisher power (calibration)",
    "enEffect": "Power calibration of the engine fire-extinguisher system; the engine decides the actual rate, so verify changes in game."
  },
  {
    "domains": ["aircraft"],
    "pathIncludes": "rwr",
    "name": "range",
    "zh": "RWR 探测距离 (m)",
    "effect": "告警接收机可发现雷达照射的最大距离（米）；具体灵敏度曲线由游戏内核决定。",
    "enZh": "RWR detection range (m)",
    "enEffect": "Maximum distance at which the receiver detects a radar emission; the sensitivity curve is engine-side."
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "weaponslots",
    "name": "mass",
    "zh": "挂架 / 外挂附加质量 (kg)",
    "effect": "该挂架或外挂武器增加的额外挂载质量，影响飞机机动与爬升。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "propeller",
    "name": "mass",
    "zh": "螺旋桨质量 (kg)",
    "effect": "影响机头重心分布与螺旋桨转动惯量。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "propeller",
    "name": "pitch",
    "zh": "螺旋桨桨距角 (°)",
    "effect": "控制螺旋桨桨叶迎角/桨距范围，影响拉力与高空推进效率。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "propeller",
    "name": "pos",
    "zh": "螺旋桨桨毂中心坐标",
    "effect": "定义螺旋桨拉力作用点相对于机身原点的三维坐标。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "cockpit",
    "name": "pos",
    "zh": "座舱视角 / 仪表坐标",
    "effect": "定义座舱内飞行员视角或仪表部件的空间位置。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "cockpit",
    "name": "range",
    "zh": "座舱仪表量程范围",
    "effect": "定义座舱仪表指针的刻度显示范围，纯视觉参数。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "sensors",
    "name": "blk",
    "zh": "机载雷达 / 告警传感器配置",
    "effect": "指向该飞机搭载的机载雷达、RWR 或 MAW 传感器配置文件。"
  },
  {
    "domains": [
      "aircraft"
    ],
    "pathIncludes": "enginetype",
    "name": "type",
    "zh": "航空发动机类型",
    "effect": "声明该发动机类型（如 Jet 喷气 / Inline 直列 / Radial 星型），一般保持默认。"
  }
];

export const AIRCRAFT_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_engine",
    "titleZh": "发动机、推力与加力",
    "titleEn": "Engines, Thrust & Afterburner",
    "order": 10,
    "topBlocks": [
      "transmission0",
      "transmission1",
      "transmission2",
      "transmission3"
    ],
    "pathKeywords": [
      "enginetype",
      "engine0",
      "engine1",
      "engine2",
      "engine3",
      "propeller",
      "thruster",
      "afterburner",
      "compressor"
    ],
    "nameKeywords": [
      "thrust",
      "afterburner",
      "power",
      "horsepower",
      "rpm",
      "wep",
      "throttle"
    ]
  },
  {
    "id": "a_temp",
    "titleZh": "发动机温度与过热冷却",
    "titleEn": "Engine Temperature & Overheat",
    "order": 15,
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
    "id": "a_aero",
    "titleZh": "气动布局、机翼与升阻力",
    "titleEn": "Aerodynamics, Wings & Lift/Drag",
    "order": 20,
    "topBlocks": [
      "aerodynamics",
      "focus",
      "areas",
      "flexwing"
    ],
    "pathKeywords": [
      "aerodynamics",
      "wingplane",
      "fuselage",
      "horstab",
      "verstab"
    ],
    "nameKeywords": [
      "wingspan",
      "wingarea",
      "cl0",
      "cdmin",
      "oswald"
    ]
  },
  {
    "id": "a_envelope",
    "titleZh": "速度、马赫与过载包线",
    "titleEn": "Speed, Mach & G-Load Envelope",
    "order": 30,
    "topBlocks": [
      "passport",
      "altspecs",
      "restrictions"
    ],
    "pathKeywords": [
      "wingplane/strength",
      "restrictions"
    ],
    "nameKeywords": [
      "vne",
      "mne",
      "critoverload",
      "critgload",
      "maxspeed",
      "criticalspeed",
      "destructionindspeed",
      "flapslimby"
    ]
  },
  {
    "id": "a_controls",
    "titleZh": "飞控、自动驾驶、襟翼与起落架",
    "titleEn": "Flight Controls, Autopilot, Flaps & Gear",
    "order": 40,
    "topBlocks": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "autotune",
      "balancedata",
      "gear",
      "parachutes"
    ],
    "pathKeywords": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "gear"
    ],
    "nameKeywords": [
      "aileron",
      "rudder",
      "elevator",
      "flaps",
      "airbrake",
      "gearactuator"
    ]
  },
  {
    "id": "a_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 50,
    "topBlocks": [
      "mass",
      "selfsealingtanks",
      "fueldumpingsettings",
      "hook"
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
    "id": "a_weapons",
    "titleZh": "航炮、挂载与机载武器",
    "titleEn": "Cannons, Ordnance & Weapons",
    "order": 60,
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
      "ammo",
      "salvo"
    ]
  },
  {
    "id": "a_sensors",
    "titleZh": "雷达、告警、热诱与座舱瞄具",
    "titleEn": "Radar, RWR, Countermeasures & Cockpit",
    "order": 70,
    "topBlocks": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "radar",
      "rwr",
      "ircmprojector",
      "gunneropticfps"
    ],
    "pathKeywords": [
      "cockpit",
      "countermeasure",
      "sensors",
      "radar",
      "rwr",
      "nightvision"
    ],
    "nameKeywords": [
      "radar",
      "rwr",
      "flare",
      "chaff",
      "zoom",
      "fov",
      "thermal"
    ]
  },
  {
    "id": "a_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 75,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "a_armor",
    "titleZh": "机体结构与损伤模型 (DM)",
    "titleEn": "Airframe Armor & Damage Model",
    "order": 80,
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
    "id": "a_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 90,
    "topBlocks": [
      "unitfx",
      "skin",
      "user_skin",
      "default_skin",
      "sound",
      "ikpilot",
      "ikgunner",
      "cutting",
      "bailout",
      "turbulence",
      "wreckedparts",
      "lerxvapors",
      "wingvapors"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "a_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];

export const AIRCRAFT_COMMON_GROUPS: readonly CommonGroupRule[] = [
  {
    "id": "ca_thrust",
    "titleZh": "发动机推力、功率与极限海拔",
    "titleEn": "Thrust, Power & Altitude",
    "fileScope": "unit",
    "names": [
      "ThrustMax0",
      "Thrust",
      "AfterburnerBoost",
      "ThrottleBoost",
      "Power",
      "PowerMax",
      "RPMMax",
      "RPMMaxAllowed",
      "Altitude_6",
      "MaxAltitude",
      "ServiceCeiling",
      "Ceiling",
      "CritAltitude"
    ]
  },
  {
    "id": "ca_temp",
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
    "id": "ca_speed",
    "titleZh": "最大速度、起落架/襟翼限速与过载",
    "titleEn": "Speed, Gear/Flaps Limits & G-Load",
    "fileScope": "unit",
    "names": [
      "VNE",
      "MNE",
      "Vne",
      "VneMach",
      "VneControl",
      "CritOverload",
      "CritGLoad",
      "MaxSpeedNearGround",
      "MaxSpeedAtAltitude",
      "GearDestructionIndSpeed",
      "FlapsDestructionIndSpeedP0",
      "FlapsDestructionIndSpeedP1",
      "FlapsDestructionIndSpeedP2",
      "flapsLimByIas",
      "flapsLimByMach",
      "AirbrakeDestructionIndSpeed",
      "EmptyMass",
      "MaxFuelMass0",
      "Takeoff",
      "CdMin",
      "WingArea",
      "AileronPowerLoss",
      "ElevatorPowerLoss",
      "RudderPowerLoss",
      "AileronAngles",
      "ElevatorAngles",
      "RudderAngles",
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
    "id": "ca_weapon_blk",
    "titleZh": "机炮射速、装填与过热冷却（武器 BLK）",
    "titleEn": "Cannon RoF, Reload & Overheat",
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
    "id": "ca_slots",
    "titleZh": "机炮备弹、导弹挂载与干扰物数量（机体 BLK）",
    "titleEn": "Cannon Ammo, Missiles & Countermeasures",
    "fileScope": "unit",
    "names": [
      "bullets",
      "salvoAmount"
    ],
    "nameContains": [
      "countermeasure",
      "flare",
      "chaff"
    ]
  },
  {
    "id": "ca_weapon_swap",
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
    "id": "ca_sensor_swap",
    "titleZh": "雷达 / 传感器挂载与替换（雷达 / RWR / MLWS / 光电）",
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
