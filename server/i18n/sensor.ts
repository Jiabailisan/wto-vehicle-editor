import type { ContextParamRule, ParamMeta, SectionRule } from "./types.ts";

/** Radar & sensors (gamedata/sensors) dedicated parameter dictionary. */
export const SENSOR_PARAM_META: Readonly<Record<string, ParamMeta>> = {
  size: { zh: "目标尺寸判定区间 (m)", effect: "定义传感器识别拦截目标的最小与最大物理尺寸范围。" },
  fsm: { zh: "目标状态机名称", effect: "指定该指令激活、停用或跳转的目标雷达状态机模块名。" },
  source: { zh: "参数数据来源", effect: "指定该动作读取输入数值的传感器通道或状态变量来源。" },
  event: { zh: "状态转移触发事件", effect: "定义触发该雷达状态切换的事件名称（如指令、超时或目标丢失）。" },
  actionTemplateName: { zh: "动作模板引用名", effect: "引用预定义的雷达状态机动作模板，用于复用模式切换逻辑。" },
  targetType: { zh: "可识别目标类型", effect: "指定该目标特征组匹配的单位类型（如战斗机、直升机、导弹或舰艇）。" },
  stateFrom: { zh: "转移起始状态", effect: "定义该状态机转换规则生效所需的当前状态名称。" },
  stateTo: { zh: "转移目标状态", effect: "定义触发转换后雷达状态机进入的新状态名称。" },
  active: { zh: "状态机/模块激活开关", effect: "设为 true 激活目标状态机或通道，设为 false 停用。" },
  command: { zh: "玩家操作指令名", effect: "绑定触发该状态切换的雷达快捷键指令名称。" },
  signal: { zh: "雷达信号波形名称", effect: "切换该工作模式下启用的雷达信号处理波形配置。" },
  search: { zh: "RWR 搜索波告警开关", effect: "设为 true 时探测到该威胁组的雷达搜索扫描即触发告警。" },
  launch: { zh: "RWR 导弹发射告警开关", effect: "设为 true 时探测到该威胁组的导弹制导/发射信号即触发高优先级告警。" },
  track: { zh: "RWR 锁定/跟踪告警开关", effect: "设为 true 时探测到该威胁组的雷达锁定跟踪即触发锁定告警。" },
  lock: { zh: "目标锁定判定开关", effect: "设为 true 启用该模式或通道的目标锁定能力，设为 false 禁用。" },
  transiver: { zh: "发射机通道名称", effect: "指定当前雷达模式使用的发射机/天线硬件配置块。" },
  text: { zh: "RWR 告警显示代号", effect: "定义该雷达威胁组在 RWR 屏幕上显示的识别代号文本。" },
  group: { zh: "关联雷达威胁组名", effect: "将该方向显示组与对应的 RWR 雷达威胁特征组关联。" },
  minValue: { zh: "信号测量下限阈值", effect: "定义该雷达信号在距离或多普勒速度维度上的最小可测阈值。" },
  maxValue: { zh: "信号测量上限阈值", effect: "调大可提高该雷达信号的最大可测距离或最大可测接近速度。" },
  elevationLimits: { zh: "扫描俯仰角限位 [下限, 上限] (°)", effect: "扩大区间可增大雷达天线在垂直方向上的俯仰扫描范围。" },
  azimuthLimits: { zh: "扫描方位角限位 [左限, 右限] (°)", effect: "扩大区间可增大雷达天线在水平方向上的左右扫描范围。" },
  rowMajor: { zh: "优先水平行扫描", effect: "设为 true 按水平行逐层扫描，设为 false 按垂直列扫描。" },
  groundClutter: { zh: "受地面杂波影响开关", effect: "设为 false 可消除低空下视时的地面回波杂波干扰。" },
  aircraftAsTarget: { zh: "探测空中目标开关", effect: "设为 true 允许该雷达信号探测并跟踪固定翼与直升机目标。" },
  groundVehiclesAsTarget: { zh: "探测地面载具开关", effect: "设为 true 允许该对地雷达信号探测坦克等地面目标。" },
  shipsAsTarget: { zh: "探测水面舰艇开关", effect: "设为 true 允许该雷达信号探测水面舰艇目标。" },
  detectWeapon: { zh: "探测导弹/炮弹目标开关", effect: "设为 true 允许雷达探测来袭导弹或炮弹。" },
  stateInit: { zh: "状态机初始状态", effect: "定义该雷达状态机启动时默认进入的初始工作状态。" },
  ignoreOwnWeapon: { zh: "忽略己方武器回波", effect: "设为 true 防止雷达误锁定己方刚发射的导弹或火箭。" },
  rangeMult: { zh: "探测距离倍率系数", effect: "调大可按比例放大该动作或模式下的有效探测距离。" },
  scanPattern: { zh: "扫描波束模式名", effect: "指定该雷达状态激活时调用的扫描图形与周期配置。" },
  signalWidthMin: { zh: "最小信号分辨宽度", effect: "调小可提高雷达对邻近距离或多普勒速度目标的分辨能力。" },
  pos: { zh: "波门中心初始位置", effect: "设定雷达距离波门或相对速度波门的初始对准位置。" },
  alpha: { zh: "跟踪滤波器比例系数 (Alpha)", effect: "控制目标轨迹平滑滤波器的响应权重，调大加快跟踪响应但增加抖动。" },
  betta: { zh: "跟踪滤波器速度系数 (Beta)", effect: "控制目标运动速度估计的平滑权重。" },
  rateLim: { zh: "跟踪角速度限幅区间", effect: "扩大区间可提高跟踪滤波器对高机动目标的角速度追随上限。" },
  rateLimTimeOut: { zh: "角速度限幅超时 (s)", effect: "定义目标角速度持续超限后判定脱锁的时间阈值。" },
  inertialTimeMax: { zh: "惯性外推保持时长 (s)", effect: "调大可延长目标短暂丢失回波后雷达依靠惯性维持锁定的时间。" },
  rollStabLimit: { zh: "滚转稳定限角 (°)", effect: "调大可扩大载机大坡度滚转时雷达天线保持水平稳定的角度上限。" },
  pitchStabLimit: { zh: "俯仰稳定限角 (°)", effect: "调大可扩大载机大仰角爬升或俯冲时雷达保持水平稳定的角度上限。" },
  angularAccuracy: { zh: "测角精度误差 (°)", effect: "调小可提高雷达对目标方位与俯仰角的测量精度。" },
  distanceAccuracy: { zh: "测距精度误差 (m)", effect: "调小可提高雷达对目标距离的测量精度。" },
  sourceType: { zh: "目标指示源类型", effect: "指定雷达获取锁定引导信号的来源类型（如光标、头显或光电）。" },
  indicate: { zh: "在雷达屏显示扫描区域", effect: "设为 true 在座舱/HUD 雷达显示器上渲染该扫描模式的指示图形。" },
  scanPatternSet: { zh: "扫描模式集合名", effect: "指定该雷达工作模式下可循环切换的扫描模式集合。" },
  num: { zh: "特征编号 / 计数", effect: "定义该目标识别特征条目对应的推进类型或数量标识。" },
  angleHalfSens: { zh: "天线半功率波束宽度 (°)", effect: "定义雷达主波束增益衰减一半时的夹角；调大放宽波束覆盖，调小提高角分辨率。" },
  sideLobesSensitivity: { zh: "天线旁瓣灵敏度 (dB)", effect: "调小（更负）可降低旁瓣接收灵敏度，减少地面杂波与箔条干扰。" },
  sideLobesAttenuation: { zh: "天线旁瓣抑制衰减 (dB)", effect: "调小（更负）可增强雷达主瓣相对旁瓣的抗杂波与抗干扰能力。" },
  targetId: { zh: "启用目标类型识别 (NCTR)", effect: "设为 true 允许雷达在锁定/跟踪时识别目标机型或类别。" },
  mainBeamNotchWidth: { zh: "主瓣切槽盲区宽度 (m/s)", effect: "调小可收窄脉冲多普勒雷达的零多普勒切槽（Notch）盲区，降低目标切雷达脱锁概率。" },
  mainBeamNotchMaxElevation: { zh: "切槽滤波最大仰角 (°)", effect: "定义地面杂波切槽滤波生效的波束仰角上限。" },
  scopeRangeSet: { zh: "显示量程集合名", effect: "指定该雷达模式下可切换的屏幕量程档位组。" },
  timeOut: { zh: "状态/目标保持超时 (s)", effect: "调大可延长目标失锁或状态自动回退前的等待时间。" },
  friendFoeId: { zh: "敌我识别 (IFF) 开关", effect: "设为 true 启用该雷达模式的敌我识别功能，设为 false 关闭。" },
  mainBeamDopplerSpeed: { zh: "启用主瓣多普勒测速", effect: "设为 true 启用基于主瓣多普勒频移的目标速度过滤。" },
  absDopplerSpeed: { zh: "使用绝对多普勒速度判定", effect: "控制速度门基于目标绝对径向速度还是相对载机速度过滤。" },
  range: { zh: "参考探测距离 (m)", effect: "调大可直接提升该雷达发射机对基准 RCS 目标的探测与锁定距离。" },
  preciseMinor: { zh: "启用次轴精细扫描", effect: "设为 true 提高扫描模式在次要轴向上的角采样精度。" },
  accelLim: { zh: "跟踪加速度限幅区间", effect: "扩大区间可提高距离滤波器对高过载机动目标的跟踪上限。" },
  accelLimTimeOut: { zh: "加速度限幅超时 (s)", effect: "定义目标径向加速度超限后触发脱锁的时间阈值。" },
  band: { zh: "雷达工作频段编号", effect: "指定该雷达发射机工作的无线电频段（对应敌方 RWR 的频段覆盖）。" },
  widthRange: { zh: "距离波门宽度", effect: "调大可放宽距离波门的捕获窗口，降低目标机动脱锁概率。" },
  multipathEffect: { zh: "低空多径效应参数", effect: "控制超低空飞行目标受海面/地面反射引起雷达高度误差的强度；调小可削弱贴地免疫效果。" },
  aiOnly: { zh: "仅限 AI 使用标志", effect: "设为 true 表示该状态机动作仅由 AI 逻辑触发。" },
  set: { zh: "写入/设定目标标志", effect: "控制该状态机动作执行设定还是清除目标操作。" },
  self: { zh: "以自身为中心参考", effect: "控制目标指示或波门计算是否以本机当前状态为基准。" },
  tws: { zh: "边跟踪边扫描 (TWS) 开关", effect: "设为 true 启用多目标边扫描边跟踪模式，支持同时引导多枚主动弹。" },
  dirRateLim: { zh: "外推方向角速度上限 (°/s)", effect: "限制失锁外推阶段目标方位角预测的最大变化速率。" },
  centerElevation: { zh: "默认扫描中心俯仰角 (°)", effect: "设定该扫描模式激活时的默认垂直仰角中心。" },
  rangeFinder: { zh: "雷达测距模式开关", effect: "设为 true 表示该信号通道支持火控雷达测距功能。" },
  sizeRange: { zh: "目标尺寸匹配区间 (m)", effect: "定义该目标类型识别条目对应的物理尺寸范围。" },
  dynamicRange: { zh: "接收机动态范围 (dB)", effect: "扩大动态范围可提高雷达在强杂波背景下分辨弱目标的能力。" },
  azimuthRange: { zh: "目标指示方位区间 (°)", effect: "定义允许进行目标指示的水平方位角范围。" },
  elevationRange: { zh: "目标指示俯仰区间 (°)", effect: "定义允许进行目标指示的垂直俯仰角范围。" },
  distanceRange: { zh: "目标指示距离区间 (m)", effect: "定义允许进行目标指示的最小与最大距离范围。" },
  distanceWidth: { zh: "目标指示距离窗口宽度 (m)", effect: "调大可放宽目标指示的距离捕获范围。" },
  distanceRelWidthMin: { zh: "相对距离最小窗口比例", effect: "定义距离捕获窗口相对目标距离的最小比例下限。" },
  updateActiveTargetUnderCue: { zh: "随光标实时更新当前目标", effect: "设为 true 时移动雷达光标自动将光标下目标设为关注目标。" },
  targetRadiusMin: { zh: "可探测最小目标半径 (m)", effect: "调小可使雷达探测到尺寸更小的目标。" },
  limit: { zh: "目标列表容量上限", effect: "调大可增加雷达同时维护的跟踪目标数量上限。" },
  posGateTimeInitial: { zh: "初始位置波门时间参数", effect: "定义刚截获目标时位置捕获波门的初始建立时间。" },
  posGateRangeInitial: { zh: "初始位置波门范围", effect: "调大可放宽初次锁定时的位置捕获窗口。" },
  posGateMaxTime: { zh: "位置波门最大保持时间 (s)", effect: "调大可延长跟踪阶段位置波门的最大容忍失锁时长。" },
  posGateRange: { zh: "稳态位置波门范围", effect: "调大可放宽持续跟踪阶段的位置波门容差。" },
  dopplerSpeedGateMaxTime: { zh: "多普勒速度门最大保持时间 (s)", effect: "调大可延长速度门失锁前的最大保持时间。" },
  dopplerSpeedGateRange: { zh: "多普勒速度门范围 (m/s)", effect: "调大可放宽速度门宽度，减少目标变速导致的脱锁。" },
  pauseMax: { zh: "照射中断最大容忍时间 (s)", effect: "调大可延长半主动导弹照射信号短暂中断后仍可恢复引导的时间。" },
  power: { zh: "雷达发射机功率 (W)", effect: "调大可提升雷达最大探测距离与锁定距离，调小则缩短作用距离。" },
  rangeMax: { zh: "雷达最大探测距离 (m)", effect: "调大可增加该雷达通道的最远探测与跟踪距离，调小则缩短。" },
  rangeMin: { zh: "雷达最小盲区距离 (m)", effect: "调小可缩短雷达近距探测盲区，调大则扩大盲区。" },
  rcs: { zh: "参考目标雷达反射截面（引擎内部值，单位待确认）", effect: "用于标定探测距离的参考 RCS；客户端无调用点，RCS 与距离的换算及单位均未证实，请勿按数值大小推断方向。" },
  pulsePower: { zh: "脉冲发射功率（引擎内部值，单位待确认）", effect: "雷达发射脉冲的功率；客户端无调用点，stock 取值 5000–70000 仅能说明量级，不能据此断言 W。" },
  azimuth: { zh: "天线/接收机方位角（引擎内部值，单位待确认）", effect: "该接收机或扫描扇区的水平方位角；具体扫描范围由 scanPatterns 决定，单位未在客户端证实。" },
  elevation: { zh: "天线/接收机俯仰角（引擎内部值，单位待确认）", effect: "该接收机或扫描扇区的垂直俯仰角；具体扫描范围由 scanPatterns 决定，单位未在客户端证实。" },
  elevationWidth: { zh: "俯仰波束宽度（引擎内部值，单位待确认）", effect: "该接收机在垂直方向上的波束宽度；单位未在客户端证实。" },
  yawStabLimit: { zh: "水平稳定器限位角（引擎内部值，单位待确认）", effect: "载机滚转或偏航时天线保持水平稳定的最大补偿角；单位未在客户端证实。" },
  sensorIndex: { zh: "关联传感器编号", effect: "该动作或模式读取的传感器/雷达通道编号。" },
  visibilityType: { zh: "可见度/探测类型标识", effect: "该传感器条目的可见度或探测类型标识；具体取值由引擎解释，修改前请对照同类条目。" },
  maxUnambiguousValue: { zh: "最大不模糊值", effect: "该信号在距离或多普勒维度上的最大不模糊测量值；具体量纲由所在块决定。" },
  mode: { zh: "模式名/模式标识", effect: "该传感器或界面条目的模式名称/标识，用于在多个模式间切换。" },
  signalSfxName: { zh: "告警音效事件名", effect: "威胁告警时播放的音效事件名，纯音频。" },
  weaponTargetsMax: { zh: "同时武器目标上限（个）", effect: "该通道可同时交战/制导的武器目标数量上限。" },
  txAngle: { zh: "发射天线波束角（角度单位待确认）", effect: "发射天线的波束张角；客户端无换算。" },
  txSidelobes: { zh: "发射天线旁瓣衰减（dB，待确认）", effect: "发射天线旁瓣相对主瓣的衰减；单位未证实。" },
  rxAngle: { zh: "接收天线波束角（角度单位待确认）", effect: "接收天线的波束张角；客户端无换算。" },
  launchedMissilesPredictedPositionsMax: { zh: "同时预测来袭导弹位置上限（个）", effect: "系统可同时预测位置的来袭导弹数量上限。" },
  matchSector: { zh: "匹配扇区开关", effect: "是否按扫描扇区匹配目标/信号。" },
  trackedTargetsMax: { zh: "同时跟踪目标上限（个）", effect: "该通道可同时跟踪的目标数量上限。" },
  targetRange: { zh: "目标指示距离范围（单位待确认）", effect: "目标指示/捕获的距离区间；单位未证实。" },
  designationSourceType: { zh: "目标指示源类型（枚举）", effect: "目标指示来源的类型枚举（光标/头显/光电等）。" },
  transmitter: { zh: "武器射频发射通道", effect: "RWR 超时判定读取的武器射频发射通道配置。" },
  rangeTargetToSpot: { zh: "目标可侦察距离（单位待确认）", effect: "从目标一侧计算的可侦察/点亮距离。" },
  rangeOwnerToSpot: { zh: "本机可侦察距离（单位待确认）", effect: "从本机一侧计算的可侦察/点亮距离。" },
  targetUnderCueScanPattern: { zh: "随光标扫描模式开关", effect: "设为 true 时使用随光标/提示的扫描模式。" },
  pulseWidth: { zh: "脉冲宽度（引擎内部值，单位待确认）", effect: "单次发射脉冲的持续时间；stock 取值 4e-7–4e-6，未找到换算或注释，不能据此断言秒/微秒。" },
  prf: { zh: "脉冲重复频率（引擎内部值，单位待确认）", effect: "每秒发射的脉冲数；stock 取值 600–7500，客户端无调用点，不能据此断言 Hz。" },
  period: { zh: "雷达扫描周期 (s)", effect: "调小可加快雷达完成单帧扫描的速度，调大则减慢扫描速率。" },
  width: { zh: "波束/扇区水平宽度", effect: "调大可展宽波束或扫描扇区覆盖范围，调小则收窄。" },
  barHeight: { zh: "单行扫描俯仰高度", effect: "调大可增加多行扫描时相邻扫描行的俯仰间隔。" },
  barsCount: { zh: "垂直扫描行数 (Bars)", effect: "调大可增加单帧扫描覆盖的垂直行数，同时会增加单帧耗时。" },
  detectLaunch: { zh: "导弹发射告警判定开关", effect: "设为 true 启用对敌方导弹发射信号的告警识别，设为 false 关闭。" },
  threatFlag: { zh: "RWR 威胁告警类别标志", effect: "定义该雷达威胁组触发的告警级别与图标分类。" },
  animatedRadarIdx: { zh: "动画关联雷达索引号", effect: "指定该天线动画对应的传感器/雷达编号。" },
  priorityLamp: { zh: "RWR 最高威胁指示灯编号", effect: "指定告警器面板上代表最高优先级雷达锁定的指示灯索引。" },
  lamp: { zh: "RWR 威胁类型指示灯编号", effect: "绑定该类雷达信号点亮的座舱指示灯编号。" },
  receiver: { zh: "关联 RWR 接收天线编号", effect: "将座舱方向指示灯绑定到对应的外部接收天线。" },
  "angleFinder": { zh: "接收机测向能力开关", effect: "该告警接收机是否具备测定信号方位（测向）的能力。" },
  "detectTracking": { zh: "跟踪告警检测开关", effect: "标记该接收机或威胁组参与被跟踪（锁定）告警检测。" },
  "band4": { zh: "频段 4 覆盖标志", effect: "标记该告警接收机是否覆盖第 4 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band5": { zh: "频段 5 覆盖标志", effect: "标记该告警接收机是否覆盖第 5 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band6": { zh: "频段 6 覆盖标志", effect: "标记该告警接收机是否覆盖第 6 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band7": { zh: "频段 7 覆盖标志", effect: "标记该告警接收机是否覆盖第 7 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band8": { zh: "频段 8 覆盖标志", effect: "标记该告警接收机是否覆盖第 8 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band9": { zh: "频段 9 覆盖标志", effect: "标记该告警接收机是否覆盖第 9 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band10": { zh: "频段 10 覆盖标志", effect: "标记该告警接收机是否覆盖第 10 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band11": { zh: "频段 11 覆盖标志", effect: "标记该告警接收机是否覆盖第 11 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band12": { zh: "频段 12 覆盖标志", effect: "标记该告警接收机是否覆盖第 12 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band15": { zh: "频段 15 覆盖标志", effect: "标记该告警接收机是否覆盖第 15 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "band16": { zh: "频段 16 覆盖标志", effect: "标记该告警接收机是否覆盖第 16 频段（RWR 频段覆盖标志，引擎内部值）。" },
  "barsOneWay": { zh: "扫描行单向扫描开关", effect: "扫描条仅单向推进而非往复扫描（search360 扫描模式）。" },
  "block": { zh: "威胁组封锁标志", effect: "该威胁组的封锁/屏蔽标志（引擎内部值，客户端无消费点）。" },
  "canMoveCamera": { zh: "相机可移动开关", effect: "允许该雷达视角的相机移动。" },
  "dopplerSpeedFinder": { zh: "多普勒测速开关", effect: "启用该通道上由多普勒频移测速的能力。" },
  "isSmoothMajor": { zh: "主轴平滑扫描开关", effect: "扫描模式主轴方向的平滑（引擎内部值，客户端无消费点）。" },
  "mandatoryRecognition": { zh: "强制识别开关", effect: "强制对该威胁组执行识别流程（引擎内部值）。" },
  "newTargetHoldTime": { zh: "新目标保持时间 (s)", effect: "新出现目标在 RWR 上的告警保持时间（引擎内部值）。" },
  "onlyExisting": { zh: "仅更新已有目标标志", effect: "为 true 时动作仅更新已跟踪目标，不新增目标。" },
  "priorityTargetSelection": { zh: "优先目标选择开关", effect: "存在多个目标时启用优先目标选择。" },
  "showBScope": { zh: "B 显显示开关", effect: "在 B 显（距离-多普勒显示）上显示该信号通道。" },
  "showMissileAimLead": { zh: "显示导弹瞄准提前量开关", effect: "在雷达显示上绘制导弹瞄准提前量指示。" },
  "showMissileDgftLaunchZone": { zh: "显示 DGFT 发射区开关", effect: "在雷达显示上绘制导弹 DGFT 发射区。" },
  "showMissileLaunchZone": { zh: "显示导弹发射区开关", effect: "在雷达显示上绘制导弹发射区。" },
  "signalHoldTime": { zh: "信号告警保持时间 (s)", effect: "信号告警在 RWR 上保持显示的时间（引擎内部值）。" },
  "targetHoldTime": { zh: "目标告警保持时间 (s)", effect: "目标告警在 RWR 上保持显示的时间（引擎内部值）。" },
  "targetRangeFinder": { zh: "目标测距开关", effect: "标记该告警接收机是否具备目标测距能力。" },
  "targetSuperResolution": { zh: "目标超分辨开关", effect: "RWR 目标显示的超分辨增强（引擎内部值，客户端无消费点）。" },
  "targetTracking": { zh: "RWR 目标跟踪显示开关", effect: "在 HUD 目标可见性逻辑中保持已识别目标被跟踪并显示。" },
  "timeMin": { zh: "最小时间参数", effect: "兴趣目标更新动作的最小时间阈值（引擎内部值，单位待确认）。" },
};

export const SENSOR_CONTEXT_RULES: readonly ContextParamRule[] = [
  {
    "domains": [
      "sensor"
    ],
    "pathIncludes": "scanpatterns",
    "name": "type",
    "zh": "雷达扫描波束形态类型",
    "effect": "定义该扫描扇区的波束扫描几何模式（如 pyramide 矩形扫描 / cylinder 柱面扫描）。",
    "enZh": "Radar scan beam pattern type",
    "enEffect": "Beam scan geometry for this sector (e.g. pyramide rectangular scan or cylinder scan)."
  },
  {
    "domains": [
      "sensor"
    ],
    "pathIncludes": "fsms",
    "name": "type",
    "zh": "雷达状态机动作类型",
    "effect": "定义状态机节点执行的控制逻辑或跳转类型，一般保持默认。",
    "enZh": "Radar FSM action type",
    "enEffect": "Control logic or transition action executed by this radar state-machine node; keep the default."
  }
];

export const SENSOR_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "s_transiver",
    "titleZh": "发射机、功率与探测距离",
    "titleEn": "Transceivers, Power & Range",
    "order": 10,
    "topBlocks": [
      "transivers",
      "illuminationtransmitter"
    ],
    "pathKeywords": [
      "transiver",
      "illumination"
    ],
    "nameKeywords": [
      "power",
      "rcs",
      "range",
      "antenna",
      "sideLobe",
      "sidelobe",
      "sensitivity"
    ]
  },
  {
    "id": "s_signals",
    "titleZh": "信号波形、多普勒与杂波滤波",
    "titleEn": "Signals, Doppler & Clutter",
    "order": 20,
    "topBlocks": [
      "signals"
    ],
    "pathKeywords": [
      "signals"
    ],
    "nameKeywords": [
      "doppler",
      "groundclutter",
      "distance",
      "angle",
      "absdoppler",
      "speed",
      "track"
    ]
  },
  {
    "id": "s_scan",
    "titleZh": "扫描模式、波束与量程",
    "titleEn": "Scan Patterns & Scope Ranges",
    "order": 30,
    "topBlocks": [
      "scanpatterns",
      "scanpatternsets",
      "scoperangesets"
    ],
    "pathKeywords": [
      "scanpattern",
      "scoperange"
    ],
    "nameKeywords": [
      "width",
      "barheight",
      "bars",
      "period",
      "azimuth",
      "elevation",
      "scoperange"
    ]
  },
  {
    "id": "s_rwr",
    "titleZh": "告警接收机与威胁识别 (RWR/MAW)",
    "titleEn": "RWR Receivers & Threat Groups",
    "order": 40,
    "topBlocks": [
      "receivers",
      "groups",
      "targetsdirectiongroups",
      "modethreatflags",
      "targettypeid"
    ],
    "pathKeywords": [
      "receivers",
      "groups",
      "threat"
    ],
    "nameKeywords": [
      "band",
      "threat",
      "direction",
      "detect",
      "launch",
      "lock"
    ]
  },
  {
    "id": "s_fsm",
    "titleZh": "雷达状态机与模式逻辑",
    "titleEn": "Radar FSM & Mode Logic",
    "order": 80,
    "topBlocks": [
      "fsms"
    ],
    "pathKeywords": [
      "fsms"
    ],
    "nameKeywords": []
  },
  {
    "id": "s_other",
    "titleZh": "基础属性与其他传感器参数",
    "titleEn": "General & Other Sensor Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];
