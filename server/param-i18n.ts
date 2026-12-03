/**
 * Comprehensive Chinese parameter dictionary WITH modification-effect explanations,
 * context-aware overrides, priority ranking, and 4-domain section grouping rules
 * for War Thunder `aces.vromfs.bin` and `char.vromfs.bin` (`config/wpcost.blk`).
 */

export interface ParamMeta {
  readonly zh: string;
  readonly effect: string;
}

export const PARAM_META_EXACT: Readonly<Record<string, ParamMeta>> = {
  // --- 通用 / 根级 ---
  model: { zh: '3D 外观模型名称', effect: '指定载具使用的 3D 模型资产名，一般保持默认，填错会导致模型隐身或错位。' },
  fmFile: { zh: '气动模型文件路径', effect: '指向飞机气动/发动机 FM 的 .blk 路径，修改可切换整套气动模板。' },
  subclass: { zh: '载具子类型', effect: '决定载具底层物理与行为子类，不建议随意改动。' },
  type: { zh: '类型标识', effect: '声明当前模块或载具的类型标签，通常保持默认。' },
  expClass: { zh: '收益与击杀分类', effect: '影响战局内击杀播报图标与收益分类系数。' },
  moveType: { zh: '移动方式类型', effect: '区分陆地、空中、水面移动逻辑，保持默认即可。' },
  maxFwdSpeed: { zh: '最大前进速度（简化/AI 或船速）', effect: '水面载具与 AI 载具调大可提高极速；现代玩家坦克实际极速由 VehiclePhys 决定。' },
  maxRevSpeed: { zh: '最大倒车速度（简化/AI 或倒船速）', effect: '水面载具与 AI 载具调大可提高倒车极速；现代玩家坦克由倒档齿比决定。' },
  maxAngSpeed: { zh: '最大转向角速度（简化/AI）', effect: '简化物理或水面载具调大可加快转向速度。' },
  maxAccel: { zh: '最大加速度（简化/AI）', effect: '简化物理或水面载具调大可加快起步提速。' },
  maxDecel: { zh: '最大减速度（简化/AI）', effect: '调大可缩短刹车距离。' },
  maxAngAccel: { zh: '最大角加速度', effect: '调大可使转向起停更迅速。' },
  mass: { zh: '质量 (kg)', effect: '调小可减轻重量、提升推重比与机动性；调大增加惯性与撞击动能。' },
  hasExpl: { zh: '可殉爆开关', effect: '设为 false 可关闭该载具/模块的殉爆判定。' },
  hasDmg2: { zh: '启用二级毁伤模型', effect: '控制是否启用精细毁伤判定，通常保持默认。' },
  timeToFire: { zh: '起火延迟时间 (s)', effect: '调大可延缓受损后的起火触发时间。' },
  timeToSmoke: { zh: '冒烟延迟时间 (s)', effect: '调大可延缓受损后的冒烟时间。' },
  rearmSmokeTimeOnField: { zh: '战地烟雾弹补给时间 (s)', effect: '调小可加快在占领点补充烟雾弹的速度。' },
  canReloadNonGuns: { zh: '允许装填非火炮武器', effect: '设为 true 允许在战局内重新装填导弹/火箭等非火炮武器。' },
  stopChanceOnDeadPart: { zh: '关键模块损毁停机概率', effect: '调小（如 0）可降低模块损坏时强制停车的概率。' },
  allowHumanControl: { zh: '允许玩家操控', effect: '设为 true 允许玩家直接驾驶该单位。' },
  row: { zh: '曲线/映射数据行 [x, y]', effect: '定义插值曲线的坐标点（如速度-倍率或角度-限位），按顺序成对修改。' },

  // --- 动力与发动机 ---
  horsePowers: { zh: '发动机马力 (hp)', effect: '调大显著提升推重比、起步加速与爬坡能力；配合调高 maxRPM 或调小减速比可同步提升极速。' },
  maxRPM: { zh: '发动机最大转速 (RPM)', effect: '调大直接按比例提高各档位理论极速与资料卡最高时速（建议配合调大 horsePowers）。' },
  minRPM: { zh: '发动机怠速/最小转速 (RPM)', effect: '影响低速起步与怠速声音，一般无需大幅修改。' },
  maxRpm: { zh: '发动机最大转速 (RPM)', effect: '调大直接按比例提高各档位理论极速与资料卡最高时速。' },
  minRpm: { zh: '发动机最小转速 (RPM)', effect: '影响低速怠速转速，一般保持默认。' },
  torque: { zh: '发动机扭矩', effect: '调大增强低速爆发力与爬坡牵引力。' },
  fuelConsumption: { zh: '燃油消耗率', effect: '调小可延长续航时间、减少油耗。' },
  maxWaterTemp: { zh: '最高允许水温 (°C)', effect: '调大可防止发动机长时间高负荷过热开锅。' },
  maxOilTemp: { zh: '最高允许油温 (°C)', effect: '调大可防止发动机机油过热损坏。' },
  WaterTemperature: { zh: '引擎/水温过热阈值 (°C)', effect: '调大（如 2000）可大幅提高引擎过热温度红线，实现长时间全加力不过热！' },
  OilTemperature: { zh: '机油温度过热阈值 (°C)', effect: '调大（如 500）可大幅提高机油过热红线，防止机油过热损毁引擎。' },
  WorkTime: { zh: '该温度档位可持续运行时间 (s)', effect: '调大（如 99999）可让引擎在该高温档位下几乎无限期运行不损坏。' },
  RecoverTime: { zh: '过热后冷却恢复时间 (s)', effect: '调小（如 1）可让收油门后引擎瞬间降温恢复正常状态。' },
  WaterBoilingTemperature: { zh: '冷却液/缸体沸腾极限温度 (°C)', effect: '调大可防止引擎达到沸腾开锅温度而迅速损毁。' },
  OilBoilingTemperature: { zh: '机油沸腾极限温度 (°C)', effect: '调大可提高机油沸腾损坏的极限温度。' },
  ThrustMax: { zh: '最大推力 (kgf)', effect: '调大显著提升喷气机加速、爬升率与高空极速。' },
  ThrustMax0: { zh: '海平面静态最大推力 (kgf)', effect: '调大显著提升起飞加速与低空爬升性能。' },
  AfterburnerThrustMax: { zh: '加力最大推力 (kgf)', effect: '调大显著增强开加力时的爆发推力与极速。' },
  AfterburnerBoost: { zh: '加力推力倍率', effect: '调大提高加力燃烧室的额外推力增幅。' },
  Power: { zh: '发动机功率 (hp)', effect: '调大提升螺旋桨/直升机涡轴发动机的输出功率与爬升能力。' },
  PowerMax: { zh: '最大输出功率 (hp)', effect: '调大提升最大出力与机动性能。' },

  // --- 变速箱与传动 ---
  driveGearRadius: { zh: '主动轮半径 (m)', effect: '调大可在相同转速下提高车速，但会轻微降低轮边牵引扭矩。' },
  mainGearRatio: { zh: '主减速比', effect: '数值越小极速越高但起步加速变慢；数值越大起步越猛但极速降低。' },
  sideGearRatio: { zh: '侧减速比', effect: '数值越小极速越高；数值越大爬坡与低速扭矩更强。' },
  ratio: { zh: '变速箱各档位齿比列表', effect: '负数为倒档、0为空挡、正数为前进档；绝对值越小该档位极速越高，请保持档位顺序。' },
  gearRatio: { zh: '档位齿比', effect: '绝对值越小极速越高，绝对值越大低速扭矩越强。' },
  neutralGearRatio: { zh: '空挡原地转向齿比', effect: '调小或配合高马力可加快原地中心转向速度。' },
  maxBrakeForce: { zh: '最大制动力 (N)', effect: '调大可大幅缩短急刹距离（高速改车建议同步调大）。' },
  maxClutchForce: { zh: '最大离合器结合力', effect: '改超高马力时适当调大可防止离合打滑。' },
  steerType: { zh: '转向机构类型', effect: '定义离合/双流等转向方式，一般保持默认。' },
  gearChangeTime: { zh: '换挡耗时 (s)', effect: '调小可加快升降档响应，减少换挡顿挫。' },
  useNeutralGear: { zh: '启用原地中心转向', effect: '设为 true 可让坦克支持原地零半径转向。' },
  maxSteeringAngle: { zh: '轮式车最大转向角 (°)', effect: '调大可缩小轮式载具的转弯半径。' },
  steeringSpeed: { zh: '转向响应速度', effect: '调大可让方向盘打满更快、转向更灵敏。' },

  // --- 质量、燃油与重心 ---
  Empty: { zh: '空重/整备质量 (kg)', effect: '调小大幅提升推重比、加速、转向与刹车性能；过轻可能导致高速颠簸或翻车。' },
  Fuel: { zh: '满油燃油质量 (kg)', effect: '调小可减轻车重/机重，略微提升推重比。' },
  TakeOff: { zh: '标准起飞重量 (kg)', effect: '影响飞机重量基数，调小可提升推重比与机动性。' },
  momentOfInertia: { zh: '三轴转动惯量 (x, y, z)', effect: '调小可让车身/机身滚转、俯仰、偏航转向更灵敏。' },
  CenterOfGravity: { zh: '重心坐标偏移 (x, y, z)', effect: '降低 Y 值（第 2 个数）可降低重心、大幅减少高速转弯侧翻。' },

  // --- 履带、车轮与悬挂 ---
  fricFrontal: { zh: '正面摩擦系数', effect: '调大抓地力更强、起步不打滑且爬坡能力更强。' },
  fricSideLin: { zh: '侧向线性摩擦系数', effect: '调大减少高速过弯侧滑；调小更容易漂移甩尾。' },
  fricSideRot: { zh: '侧向旋转摩擦系数', effect: '调小可减小原地转向阻力、让坦克转向更快。' },
  tracksTensionK: { zh: '履带张力系数', effect: '影响履带贴合与弹跳表现，一般保持默认。' },
  wheelRadius: { zh: '负重轮半径 (m)', effect: '影响车轮碰撞与通过性，需与模型匹配，一般不改。' },
  springStiffness: { zh: '悬挂弹簧刚度', effect: '调大车身更硬、急刹点头更轻；过硬会导致颠簸。' },
  damping: { zh: '悬挂阻尼系数', effect: '调大可更快抑制开火或急刹后的车身晃动。' },
  maxTravelUp: { zh: '悬挂最大上行程 (m)', effect: '调大增强崎岖地形滤震能力。' },
  maxTravelDown: { zh: '悬挂最大下行程 (m)', effect: '调大增强过坑时履带接地性。' },

  // --- 武器、炮塔与稳定器 ---
  WeaponType: { zh: '武器类型编号', effect: '标识主炮/机枪/烟雾等分类，通常保持默认。' },
  trigger: { zh: '开火触发组名', effect: '绑定开火按键组（如 gunner0 主炮、machinegun 机枪）。' },
  weaponTrigger: { zh: '关联武器触发组', effect: '将弹药架或观瞄与对应武器组关联，保持默认。' },
  blk: { zh: '武器/弹药数据路径 (.blk)', effect: '指向具体火炮或弹种配置文件，修改可更换武器本体。' },
  emitter: { zh: '炮口发射点模型节点', effect: '绑定 3D 模型炮口发射位置节点名，填错会导致炮弹从错误位置射出。' },
  flash: { zh: '炮口焰特效节点', effect: '绑定炮口火焰特效位置节点名，保持默认即可。' },
  gun: { zh: '火炮俯仰模型节点', effect: '绑定 3D 模型中随俯仰运动的火炮节点名，改错会导致炮管不随瞄准动。' },
  head: { zh: '炮塔水平旋转模型节点', effect: '绑定 3D 模型中随水平旋转的炮塔节点名，改错会导致炮塔不旋转。' },
  barrel: { zh: '炮管模型节点', effect: '绑定炮管模型节点名，保持默认即可。' },
  gunnerDm: { zh: '炮手毁伤模型节点 (DM)', effect: '绑定操纵该武器的炮手内构节点，填错会影响炮手阵亡后的开火判定。' },
  horDriveDm: { zh: '水平方向机毁伤节点 (DM)', effect: '绑定炮塔水平转动机构的内构节点，受损时将导致炮塔无法水平转动。' },
  verDriveDm: { zh: '高低机毁伤节点 (DM)', effect: '绑定火炮俯仰机构的内构节点，受损时将导致火炮无法俯仰。' },
  barrelDP: { zh: '炮管毁伤节点 (DM)', effect: '绑定炮管内构毁伤节点，通常保持默认。' },
  breechDP: { zh: '炮闩毁伤节点 (DM)', effect: '绑定炮闩内构毁伤节点，通常保持默认。' },
  commanderDm: { zh: '车长毁伤节点 (DM)', effect: '绑定车长内构节点，影响车长超越射击与指挥加成。' },
  loaderDm: { zh: '装填手毁伤节点 (DM)', effect: '绑定装填手内构节点，受损时影响装填速度。' },
  driverDm: { zh: '驾驶员毁伤节点 (DM)', effect: '绑定驾驶员内构节点，受损时影响驾驶操作。' },
  recoilOffset: { zh: '炮管后坐行程 (m)', effect: '调小可减小开火时炮管视觉后坐距离。' },
  recoilTimes: { zh: '后坐/复进时间 [后坐, 复进] (s)', effect: '调小可加快炮管复进归位动画。' },
  defaultYaw: { zh: '默认水平指向角 (°)', effect: '决定出生时炮塔初始朝向角度。' },
  defaultPitch: { zh: '默认俯仰角 (°)', effect: '决定出生时火炮初始俯仰角度。' },
  autoLoader: { zh: '自动装弹机开关', effect: '设为 true 使装填时间不受乘员技能或装填手阵亡影响。' },
  reloadTime: { zh: '火炮装填时间 (s)', effect: '数值越小装填越快、射速越高（如改为 1.0 即 1 秒一发）。' },
  shotFreq: { zh: '武器射速 / 装填频率 (发/秒)', effect: '装填秒数 ≈ 1 ÷ shotFreq（如 0.25 = 4 秒/发，0.1666 = 6 秒/发）；数值越大装填越快、射速越高！' },
  shotFreqRndK: { zh: '射速随机波动系数', effect: '设为 0 可消除连发射速随机抖动。' },
  bullets: { zh: '武器备弹量 (发)', effect: '调大直接增加该武器携带的总弹药数量。' },
  bulletsCartridge: { zh: '单弹夹/弹链容量 (发)', effect: '调大可延长单次连续射击时间、减少换弹次数。' },
  maxDeltaAngle: { zh: '水平最大散布角 (°)', effect: '调小（如 0.01）可大幅提高火炮射击精准度、几乎指哪打哪。' },
  maxDeltaAngleVertical: { zh: '垂直最大散布角 (°)', effect: '调小可大幅减少炮弹上下散布误差。' },
  speedYaw: { zh: '炮塔水平方向机转速 (°/s)', effect: '调大直接加快炮塔水平转动速度，近战拉枪更迅速。' },
  speedPitch: { zh: '火炮高低机俯仰速度 (°/s)', effect: '调大直接加快火炮上下俯仰响应速度。' },
  fireConeAngle: { zh: '允许开火锥角 (°)', effect: '调大可放宽炮塔未完全对准准星时的开火允许角度。' },
  salvoAmount: { zh: '单次齐射数量', effect: '调大可在单次射击中同时发射更多弹药/火箭。' },
  hasVertical: { zh: '垂直双向稳定开关', effect: '设为 true 开启垂直稳定器，行进间瞄准不再上下剧烈颠簸。' },
  hasHorizontal: { zh: '水平稳定开关', effect: '设为 true 开启水平稳定器，车身转向时炮管自动稳住指向。' },
  horizontalSpeedLimit: { zh: '水平稳定最高生效时速 (km/h)', effect: '调大（如 300）可确保高速狂飙时水平稳定器依然完全生效。' },
  verticalSpeedLimit: { zh: '垂直稳定最高生效时速 (km/h)', effect: '调大（如 300）可确保高速狂飙时垂直稳定器依然完全生效。' },
  horizontalSpeedLimitKPH: { zh: '水平稳定最高生效时速 (km/h)', effect: '调大（如 300）可确保高速狂飙时水平稳定器依然完全生效！' },
  verticalSpeedLimitKPH: { zh: '垂直稳定最高生效时速 (km/h)', effect: '调大（如 300）可确保高速狂飙时垂直稳定器依然完全生效！' },
  shotsToMax: { zh: '连射至最大过热发数', effect: '调大（如 9999）可大幅延长主/副武器或机炮连续射击至过热的发数。' },
  cooldownTime: { zh: '武器过热冷却时间 (s)', effect: '调小可加快炮管过热后的散热冷却速度。' },
  cooldownDelay: { zh: '停火后开始冷却延迟 (s)', effect: '调小可让停火后立刻开始散热冷却。' },
  EmptyMass: { zh: '飞机/直升机空重 (kg)', effect: '调小大幅提升推重比、爬升率、加速与盘旋机动性。' },
  MaxFuelMass0: { zh: '主油箱最大燃油质量 (kg)', effect: '影响满油重量与续航时间，调小可减重增机动。' },
  Takeoff: { zh: '最大起飞重量 (kg)', effect: '影响起飞与挂载重量基准。' },
  Thrust: { zh: '发动机基础推力 (kgf)', effect: '调大增强发动机基础推力输出。' },
  ThrottleBoost: { zh: '节流阀推力增幅', effect: '调大提升常规最大油门推力。' },
  RPMMax: { zh: '发动机最大转速 (RPM)', effect: '调大提高发动机最大工作转速。' },
  RPMMaxAllowed: { zh: '发动机极限允许转速 (RPM)', effect: '调大可防止超速红线烧毁发动机。' },
  VNE: { zh: '不可超越表速 VNE (km/h)', effect: '调大（如 3000）可防止飞机高速俯冲时拉断解体。' },
  MNE: { zh: '不可超越马赫数 MNE (Mach)', effect: '调大（如 5.0）可防止超音速高速飞行时解体。' },
  CritOverload: { zh: '机翼极限过载结构强度 [负G, 正G]', effect: '调大绝对值可大幅提高拉高 G 机动时的机翼抗断强度！' },
  FlapsDestructionIndSpeedP0: { zh: '战斗襟翼撕裂表速 [襟翼比例, km/h]', effect: '调大第 2 个速度值可让战斗襟翼在更高空速下安全展开不折断。' },
  FlapsDestructionIndSpeedP1: { zh: '着陆襟翼撕裂表速 [襟翼比例, km/h]', effect: '调大第 2 个速度值可让满襟翼在更高空速下不折断。' },
  flapsLimByIas: { zh: '襟翼自动收起表速限位', effect: '调大前两个表速值可提高高速下襟翼可用速度上限。' },
  flapsLimByMach: { zh: '襟翼马赫数限位', effect: '调大可允许在更高马赫数下操作襟翼。' },
  Altitude_6: { zh: '推力曲线最高海拔节点 (m)', effect: '调大（如 35000）可提高高空发动机有效工作海拔上限。' },
  area: { zh: '船舵面积 (m²)', effect: '调大增强舵效、显著缩小舰艇转弯半径。' },
  deflection: { zh: '船舵最大偏转角 (°)', effect: '调大可加快舰艇转向速度。' },
  yaw: { zh: '水平射界 [左限, 右限] (°)', effect: '如 [-180, 180] 为全向旋转；调大可扩大无炮塔载具的左右射界。' },
  pitch: { zh: '俯仰射界 [最大俯角, 最大仰角] (°)', effect: '如 [-10, 20]；把第 1 个负数调小（如 -15）可获得更强俯角卖头能力！' },
  lim1: { zh: '分段俯仰限位区间 1', effect: '限制特定炮塔朝向角度下的俯仰角（如防撞发动机舱盖），调大俯角可解除限制。' },
  lim2: { zh: '分段俯仰限位区间 2', effect: '限制特定炮塔朝向角度下的俯仰角。' },
  lim3: { zh: '分段俯仰限位区间 3', effect: '限制特定炮塔朝向角度下的俯仰角。' },

  // --- 弹药架与待发弹药 ---
  backupManualLoading: { zh: '自动装弹机损毁后允许手动装填', effect: '设为 true 后即使自动装弹机被打坏仍可由乘员手动装填开火。' },
  firstStageRaduisConstraint: { zh: '待发弹药架判定半径约束', effect: '控制待发弹药逻辑判定范围，通常保持默认。' },
  firstStageRadiusConstraint: { zh: '待发弹药架判定半径约束', effect: '控制待发弹药逻辑判定范围，通常保持默认。' },
  removeLoadedAmmo: { zh: '受损时清空已装填炮弹', effect: '设为 false 可避免炮闩/装填手受损时直接丢失膛内已装好的炮弹。' },
  replenishmentDelay: { zh: '待发弹补弹前等待延迟 (s)', effect: '调小（如 0.1）可实现开火后立刻开始往待发弹药架补弹。' },
  replenishmentTime: { zh: '待发弹单发补弹耗时 (s)', effect: '调小（如 0.5）可大幅加快待发弹药架的补充速度。' },
  autoLoad: { zh: '由自动装弹机直接供弹', effect: '设为 true 标记该弹药架由自动装弹机供弹。' },
  autoloader: { zh: '关联自动装弹机内构节点列表', effect: '绑定对应的自动装弹机与供电系统节点名，一般保持默认。' },
  fatalExplosion: { zh: '弹药殉爆即致命摧毁', effect: '设为 false 后该弹药架殉爆不会直接判定整车秒杀。' },
  fatalFire: { zh: '弹药起火即致命摧毁', effect: '设为 false 后该弹药架起火不会直接判定整车摧毁。' },
  fireParamsPreset: { zh: '弹药起火/泄压预设', effect: '控制起火特效与尾舱泄压行为（如 turret_bustle），一般保持默认。' },
  hitPowerMult: { zh: '弹药殉爆/命中威力倍率', effect: '调小可降低本车弹药架被击中殉爆时的内部杀伤威力。' },
  nearArmorPower: { zh: '近距离爆炸穿甲能力 [穿深, 距离]', effect: '定义弹药殉爆在近距离能穿透的内部隔板厚度与距离。' },
  midArmorPower: { zh: '中距离爆炸穿甲能力 [穿深, 距离]', effect: '定义弹药殉爆在中距离的穿透能力与距离。' },
  farArmorPower: { zh: '远距离爆炸穿甲能力 [穿深, 距离]', effect: '定义弹药殉爆在远距离的穿透能力与距离。' },
  nearHitPower: { zh: '近距离爆炸毁伤威力 [威力, 距离]', effect: '定义弹药殉爆在近距离对周边模块造成的伤害值与距离。' },
  midHitPower: { zh: '中距离爆炸毁伤威力 [威力, 距离]', effect: '定义弹药殉爆在中距离对周边模块造成的伤害值与距离。' },
  farHitPower: { zh: '远距离爆炸毁伤威力 [威力, 距离]', effect: '定义弹药殉爆在远距离对周边模块造成的伤害值与距离。' },
  relativeVelArmorShift: { zh: '相对速度穿深修正区间', effect: '控制不同命中速度下的穿深修正范围，通常保持默认。' },
  relativeVelHitShift: { zh: '相对速度伤害修正区间', effect: '控制不同命中速度下的伤害修正范围，通常保持默认。' },
  count: { zh: '数量', effect: '调大可增加该节点对应的数量。' },

  // --- 观瞄、夜视、热成像与雷达 ---
  zoomOutFov: { zh: '最小倍率视野角 (FOV°)', effect: '角度越大视野越广（低倍观察更舒服）；角度越小倍率越高。' },
  zoomInFov: { zh: '最大倍率视野角 (FOV°)', effect: '角度越小放大倍率越高（例如改为 3.0 可获得超高倍远距狙击镜）。' },
  sightFov: { zh: '瞄具默认视野角 (FOV°)', effect: '控制进入炮手镜时的默认视野范围。' },
  resolution: { zh: '热成像/夜视分辨率 [宽, 高]', effect: '调大（如 1200, 800）可直接把一代糊屏热成像升级为三代超清热成像！' },
  noiseFactor: { zh: '画面噪点系数', effect: '调小（如 0.01）可消除热成像/夜视仪的雪花噪点。' },
  lightMult: { zh: '夜视增光倍率', effect: '调大可让微光夜视仪在黑夜中更明亮清晰。' },
  ghosting: { zh: '画面残影系数', effect: '设为 0 可消除移动视角时的夜视/热成像拖影。' },
  laser: { zh: '激光测距仪开关', effect: '设为 true 可开启瞬时精准激光测距与自动密位归零。' },

  // --- 武器过热、冷却与海拔/干扰物 ---
  overheat: { zh: '过热曲线/过热参数', effect: '控制连射积热与过热阈值；调大时间或调小积热可延长持续开火时间。' },
  timeToOverheat: { zh: '持续射击至过热时间 (s)', effect: '调大可显著延长主/副武器或机炮连续开火而不卡壳过热的时间。' },
  overheatTime: { zh: '武器过热时间 (s)', effect: '调大可大幅延长持续连射时间，防止机炮/机枪过热卡壳。' },
  overheatPenalty: { zh: '过热惩罚倍率', effect: '调小或设为 0 可消除武器过热后的散布增大或卡壳惩罚。' },
  coolDownTime: { zh: '武器冷却恢复时间 (s)', effect: '调小可加快停火后炮管散热冷却的速度。' },
  heatPerShot: { zh: '单发射击产热量', effect: '调小（如 0.001）可实现近乎无限连射不过热。' },
  jamChance: { zh: '过热卡壳概率', effect: '设为 0 可彻底防止机炮/机枪过热卡壳。' },
  MaxAltitude: { zh: '极限升限/最大海拔 (m)', effect: '调大可提高飞机/直升机的高空最大飞行高度上限。' },
  ServiceCeiling: { zh: '实用升限 (m)', effect: '调大可提升载具在高空保持爬升率的最大海拔。' },
  Ceiling: { zh: '实用升限/最大高度 (m)', effect: '调大可提升高空最大飞行高度。' },
  CritAltitude: { zh: '发动机临界高度 (m)', effect: '调大可延缓发动机推力/功率随海拔升高而衰减的高度。' },
  AltitudeMax: { zh: '最大工作海拔 (m)', effect: '调大可提高高空发动机或气动有效高度。' },
  countermeasures: { zh: '干扰物配置（热诱/箔条）', effect: '调整热诱弹与箔条的数量或抛射间隔。' },

  // --- 装甲与损伤 (DM) ---
  armorThickness: { zh: '装甲厚度 (mm)', effect: '调大直接提升该部位防护厚度，硬抗更高穿深炮弹；设为 0 则无装甲。' },
  armorClass: { zh: '装甲材质类型', effect: '决定等效系数（如均质钢/复合装甲/ERA），需填游戏内有效材质名。' },
  hp: { zh: '模块生命值 (HP)', effect: '调大可让该内构模块更耐打、不易被破片打黑。' },
  fireProtectionHp: { zh: '防火生命值', effect: '调大可大幅降低该部位被命中时起火的概率。' },
  createSecondaryShatters: { zh: '产生二次破片开关', effect: '设为 false 可阻止该部位被击穿后在车内产生二次后效破片。' },
  shatterDamageMult: { zh: '破片伤害倍率', effect: '调小可降低该部位受到的破片伤害。' },
  explosiveDamageMult: { zh: '高爆伤害倍率', effect: '调小可降低该部位受到的高爆/超压伤害。' },
  pressureDamageMult: { zh: '超压伤害倍率', effect: '调小或设为 0 可免疫高爆弹超压秒杀。' },

  // --- 固定翼/直升机气动与飞控 ---
  Vne: { zh: '不可超越表速 Vne (km/h)', effect: '调大可大幅提高飞机俯冲解体速度上限，防止高速拉断机翼。' },
  VneMach: { zh: '不可超越马赫数 (Mach)', effect: '调大可提高音速/超音速解体马赫上限。' },
  CritGLoad: { zh: '最大过载限制 (G)', effect: '调大可防止激烈机动时因过载过高拉断机翼。' },
  MaxSpeedNearGround: { zh: '海平面最大速度 (km/h)', effect: '配合推力调整可提升低空极速上限。' },
  MaxSpeedAtAltitude: { zh: '高空最大速度 (km/h)', effect: '配合推力调整可提升高空极速上限。' },
  FlapsDestructionIndSpeedP1: { zh: '襟翼撕裂速度点 1', effect: '调大可让襟翼在更高速度下放而不被气流吹断。' },
  FlapsDestructionIndSpeedP2: { zh: '襟翼撕裂速度点 2', effect: '调大可提高满襟翼的防撕裂速度上限。' },
  GearDestructionIndSpeed: { zh: '起落架撕裂速度 (km/h)', effect: '调大可防止高速放起落架时被折断。' },
  AirbrakeDestructionIndSpeed: { zh: '减速板撕裂速度 (km/h)', effect: '调大可防止高速开减速板损坏。' },
  AileronPowerLoss: { zh: '副翼高速舵面衰减', effect: '调小可减轻高速锁舵，保持高速滚转灵敏度。' },
  RudderPowerLoss: { zh: '方向舵高速舵面衰减', effect: '调小可减轻高速方向舵锁死。' },
  ElevatorsPowerLoss: { zh: '升降舵高速舵面衰减', effect: '调小可减轻高速拉起锁舵，提高高速盘旋能力。' },
  WingArea: { zh: '机翼面积 (m²)', effect: '调大增加升力、缩短盘旋半径并降低失速速度。' },
  CdMin: { zh: '最小零升阻力系数', effect: '调小可大幅减少空气阻力，显著提升极速与存能表现。' },
  Cl0: { zh: '零迎角升力系数', effect: '调大增加机翼基础升力。' },

  // --- 水面载具 ---
  rudderArea: { zh: '船舵面积', effect: '调大可增强舵效、缩小军舰转弯半径。' },
  rudderDeflection: { zh: '最大舵角 (°)', effect: '调大可加快军舰转向速度。' },
  rudderTime: { zh: '满舵转向耗时 (s)', effect: '调小可让打满舵响应更快、躲鱼雷更灵活。' },
  pumpSpeed: { zh: '抽水泵排水速度', effect: '调大可大幅加快进水后的排水损管速度。' },
  breachRepairSpeed: { zh: '船体破口堵漏速度', effect: '调大可显著缩短堵漏维修耗时。' },

  // --- wpcost.blk 经济 / 研发 / 维修 / 乘员 ---
  rank: { zh: '科技树时代等级 (I–X)', effect: '决定该载具在科技树中所属的等级行与开线门槛。' },
  value: { zh: '银狮购买价格 (SL)', effect: '调小（如 1）可几乎免费购买该载具。' },
  reqExp: { zh: '研发所需研发点 (RP)', effect: '调小（如 0 或 100）可极速研发解锁该载具。' },
  costGold: { zh: '金鹰购买价格 (GE)', effect: '修改金币载具的金鹰售价（设为 0 则不按金鹰售卖）。' },
  openCostGold: { zh: '联队车金鹰直购价 (GE)', effect: '修改联队载具提前用金鹰直购的价格。' },
  reqAir: { zh: '前置研发载具 ID', effect: '清空可解除前置载具研发限制。' },
  economicRank: { zh: '默认分房权重 (mrank)', effect: '每 3 级对应 1.0 BR，影响未单独指定模式时的分房权重。' },
  economicRankArcade: { zh: '街机分房权重 (AB mrank)', effect: '调小进低权房，调大进高权房（32 = 11.7，35 = 12.7）。' },
  economicRankHistorical: { zh: '历史分房权重 (RB mrank)', effect: '调小进低权房，调大进高权房（每 3 级 = 1.0 BR）。' },
  economicRankSimulation: { zh: '全真分房权重 (SB mrank)', effect: '调整全真模式下的分房权重等级。' },
  economicRankTankHistorical: { zh: '陆战历史对地权重 (mrank)', effect: '仅影响飞机/直升机带入陆战历史时的独立分房权重。' },
  economicRankTankSimulation: { zh: '陆战全真对地权重 (mrank)', effect: '仅影响飞机/直升机带入陆战全真时的独立分房权重。' },
  expMul: { zh: '研发点基础倍率', effect: '调大直接按比例倍增该载具的战斗研发点收益（保存后服务端立即生效）。' },
  rewardMulArcade: { zh: '街机银狮收益倍率', effect: '调大直接倍增街机模式银狮收益（保存后服务端立即生效）。' },
  rewardMulHistorical: { zh: '历史银狮收益倍率', effect: '调大直接倍增历史模式银狮收益（保存后服务端立即生效）。' },
  rewardMulSimulation: { zh: '全真银狮收益倍率', effect: '调大直接倍增全真模式银狮收益（保存后服务端立即生效）。' },
  repairCostArcade: { zh: '街机满修费用 (SL)', effect: '设为 0 可免除街机模式击毁维修费。' },
  repairCostHistorical: { zh: '历史满修费用 (SL)', effect: '设为 0 可免除历史模式击毁维修费。' },
  repairCostSimulation: { zh: '全真满修费用 (SL)', effect: '设为 0 可免除全真模式击毁维修费。' },
  freeRepairs: { zh: '免费维修次数', effect: '调大可增加该载具购入后的免费维修次数上限。' },
  trainCost: { zh: '基础成员组训练费 (SL)', effect: '调小可降低载具首次编入乘员槽位的银狮花费。' },
  train2Cost: { zh: '专家成员组升级费 (SL)', effect: '调小可大幅降低升级专家乘员组的银狮花费。' },
  train3Cost_gold: { zh: '王牌成员组金鹰费 (GE)', effect: '调小可降低直接购买王牌乘员组的金鹰花费。' },
  train3Cost_exp: { zh: '王牌成员组免费研发点 (RP)', effect: '调小可更快通过战斗经验白嫖王牌成员组。' },
  repairCostCoef: { zh: '改装件维修费增幅系数', effect: '设为 0 可使安装该改装件不再增加载具维修费。' },
  cost: { zh: '银狮价格 (SL)', effect: '调小可降低该改装件或弹药的银狮购买费用。' },
};

/** Context-specific overrides when a generic field name appears under a specific block path. */
export const CONTEXT_PARAM_META: ReadonlyArray<{
  readonly pathIncludes: string;
  readonly name: string;
  readonly zh: string;
  readonly effect: string;
}> = [
  { pathIncludes: 'ammostowages', name: 'count', zh: '该弹药架炮弹容量 (发)', effect: '调整该独立弹药架内可存放的炮弹发数。' },
  { pathIncludes: 'weapon', name: 'blk', zh: '火炮/机枪数据文件路径', effect: '指向该武器使用的炮身/射速/弹种配置文件，修改可替换武器。' },
  { pathIncludes: 'weapon', name: 'count', zh: '该武器弹药数量', effect: '调大增加该武器携带的弹药数量。' },
  { pathIncludes: 'engine', name: 'mass', zh: '发动机质量 (kg)', effect: '影响发动机模块局部质量与重心分布。' },
  { pathIncludes: 'turret', name: 'mass', zh: '炮塔质量 (kg)', effect: '影响炮塔局部质量分布。' },
  { pathIncludes: 'damageparts', name: 'hp', zh: '该部位生命值 (HP)', effect: '调大可使该装甲/内构部位更耐打，不易被直接击毁。' },
];

/** High-impact parameters marked with "★ 常用" and pinned to the top of their section. */
export const PRIORITY_PARAM_NAMES: readonly string[] = [
  'horsePowers', 'maxRPM', 'minRPM', 'ThrustMax', 'ThrustMax0', 'AfterburnerThrustMax', 'Power',
  'mainGearRatio', 'sideGearRatio', 'driveGearRadius', 'ratio', 'neutralGearRatio', 'maxBrakeForce',
  'Empty', 'Fuel', 'TakeOff', 'CenterOfGravity', 'mass',
  'fricFrontal', 'fricSideLin', 'fricSideRot', 'maxFwdSpeed', 'maxRevSpeed', 'maxAccel',
  'reloadTime', 'shotFreq', 'bullets', 'speedYaw', 'speedPitch', 'yaw', 'pitch',
  'hasVertical', 'hasHorizontal', 'horizontalSpeedLimit', 'verticalSpeedLimit',
  'replenishmentTime', 'replenishmentDelay', 'fatalExplosion', 'fatalFire', 'backupManualLoading',
  'zoomInFov', 'zoomOutFov', 'sightFov', 'resolution',
  'Vne', 'VneMach', 'CritGLoad', 'MaxSpeedNearGround', 'MaxSpeedAtAltitude', 'WingArea', 'CdMin',
  'armorThickness', 'hp',
  'rank', 'value', 'reqExp', 'costGold', 'expMul',
  'economicRankArcade', 'economicRankHistorical', 'economicRankSimulation',
  'rewardMulArcade', 'rewardMulHistorical', 'rewardMulSimulation',
  'repairCostArcade', 'repairCostHistorical', 'repairCostSimulation',
  'trainCost', 'train2Cost', 'train3Cost_gold', 'freeRepairs',
];

export interface SectionRule {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly order: number;
  /** Exact top-level block names (lowercase, without [idx]) that route directly to this section. */
  readonly topBlocks?: readonly string[];
  /** Path prefix or substring patterns (lowercase) checked after hard structural blocks. */
  readonly pathKeywords: readonly string[];
  /** Parameter name substrings (lowercase) used for root/fallback matching. */
  readonly nameKeywords: readonly string[];
}

export const GROUND_SECTION_RULES: readonly SectionRule[] = [
  { id: 'g_engine', titleZh: '动力与发动机', titleEn: 'Engine & Powerplant', order: 10, topBlocks: ['auxiliarypowerunit'], pathKeywords: ['vehiclephys/engine'], nameKeywords: ['horsepower', 'maxrpm', 'minrpm', 'torque', 'arcadepowermult'] },
  { id: 'g_mechanics', titleZh: '变速箱、齿比与传动', titleEn: 'Transmission, Gears & Steering', order: 20, pathKeywords: ['vehiclephys/mechanics', 'gearratios'], nameKeywords: ['gear', 'ratio', 'clutch', 'brake', 'steer', 'drivegearradius'] },
  { id: 'g_mass', titleZh: '质量、燃油与重心', titleEn: 'Mass, Fuel & Center of Gravity', order: 30, pathKeywords: ['vehiclephys/mass', 'fueltanks'], nameKeywords: ['empty', 'fuel', 'centerofgravity', 'momentofinertia', 'mass'] },
  { id: 'g_mobility', titleZh: '履带、车轮与悬挂', titleEn: 'Tracks, Wheels & Suspension', order: 40, topBlocks: ['physsys', 'controldevices'], pathKeywords: ['vehiclephys/tracks', 'vehiclephys/suspension', 'vehiclephys/wheels', 'vehiclephys'], nameKeywords: ['fric', 'track', 'wheel', 'spring', 'damp', 'suspension', 'maxfwdspeed', 'maxrevspeed', 'maxaccel', 'maxdecel', 'maxangspeed'] },
  { id: 'g_turret', titleZh: '炮塔转速、射界与稳定器', titleEn: 'Turret Traverse, Limits & Stabilizer', order: 50, pathKeywords: ['gunstabilizer', 'stabilizer', 'limits', 'limitstable', '/turret'], nameKeywords: ['speedyaw', 'speedpitch', 'defaultyaw', 'defaultpitch', 'hasvertical', 'hashorizontal', 'speedlimit', 'yaw', 'pitch', 'turretspeed'] },
  { id: 'g_weapons', titleZh: '主炮与副武器', titleEn: 'Main Gun & Secondary Weapons', order: 60, topBlocks: ['weapon_presets', 'weaponpilons', 'weapons'], pathKeywords: ['commonweapons', 'weaponslots'], nameKeywords: ['reloadtime', 'shotfreq', 'recoil', 'bullet', 'barrel', 'breech', 'weapontype'] },
  { id: 'g_ammo', titleZh: '弹药架、待发弹药与殉爆', titleEn: 'Ammo Stowages, Ready Rack & Detonation', order: 70, topBlocks: ['ammostowages', 'ammo', 'compartments'], pathKeywords: ['ammostowages'], nameKeywords: ['replenishment', 'autoload', 'backupmanualloading', 'firststage', 'fatalexplosion', 'fatalfire'] },
  { id: 'g_optics', titleZh: '观瞄、夜视、热成像与雷达', titleEn: 'Optics, Night Vision, Thermal & Radar', order: 80, topBlocks: ['cockpit', 'sensors', 'nightvision', 'commanderview', 'gunconvergence', 'activeprotectionsystem', 'ircmprojector', 'antiaircomplexmenu'], pathKeywords: ['nightvision', 'sight', 'cockpit', 'rangefinder', 'sensors', 'radar'], nameKeywords: ['zoom', 'fov', 'sight', 'thermal', 'night', 'laser', 'rangefinder', 'resolution', 'radar'] },
  { id: 'g_mods', titleZh: '改装件覆盖 (modifications)', titleEn: 'Modifications Overrides', order: 85, topBlocks: ['modifications'], pathKeywords: [], nameKeywords: [] },
  { id: 'g_armor', titleZh: '装甲与损伤模型 (DM)', titleEn: 'Armor & Damage Model', order: 90, topBlocks: ['damageparts', 'damageeffects', 'metaparts', 'tank_crew', 'fireparams', 'repairparts', 'dmgangles', 'unitdmpartfx', 'dmgposoffset'], pathKeywords: ['damageparts', 'damageeffects'], nameKeywords: ['armor', 'hp', 'shatter', 'ricochet', 'pressure', 'damage'] },
  { id: 'g_visual', titleZh: '视觉特效、音效与外观', titleEn: 'Visual FX, Audio & Cosmetics', order: 95, topBlocks: ['unitfx', 'backfirefx', 'skin', 'user_skin', 'default_skin', 'sound', 'chainik', 'ikgunner', 'ikpilot', 'wreckedparts', 'attachables', 'xray_viewer_data', 'xrayoverride', 'stopsignallights', 'smokescreenexhaustemitters'], pathKeywords: [], nameKeywords: [] },
  { id: 'g_other', titleZh: '基础属性与其他参数', titleEn: 'General & Other Parameters', order: 99, pathKeywords: [], nameKeywords: [] },
];

export const AIRCRAFT_SECTION_RULES: readonly SectionRule[] = [
  { id: 'a_engine', titleZh: '发动机、推力与加力', titleEn: 'Engines, Thrust & Afterburner', order: 10, topBlocks: ['transmission0', 'transmission1'], pathKeywords: ['enginetype', 'engine0', 'engine1', 'engine2', 'engine3', 'propeller', 'thruster', 'afterburner', 'compressor'], nameKeywords: ['thrust', 'afterburner', 'power', 'horsepower', 'rpm', 'wep', 'throttle'] },
  { id: 'a_temp', titleZh: '引擎温度与过热冷却', titleEn: 'Engine Temperature & Overheat', order: 15, pathKeywords: ['/temperature'], nameKeywords: ['watertemperature', 'oiltemperature', 'boilingtemperature', 'worktime', 'recovertime'] },
  { id: 'a_aero', titleZh: '气动布局、机翼与升阻力', titleEn: 'Aerodynamics, Wings & Lift/Drag', order: 20, topBlocks: ['aerodynamics', 'focus', 'areas'], pathKeywords: ['aerodynamics', 'wingplane', 'fuselage', 'horstab', 'verstab'], nameKeywords: ['wingspan', 'wingarea', 'cl0', 'cdmin', 'oswald'] },
  { id: 'a_envelope', titleZh: '速度、马赫与过载包线', titleEn: 'Speed, Mach & G-Load Envelope', order: 30, topBlocks: ['passport', 'altspecs', 'restrictions'], pathKeywords: ['wingplane/strength', 'restrictions'], nameKeywords: ['vne', 'mne', 'critoverload', 'critgload', 'maxspeed', 'criticalspeed', 'destructionindspeed', 'flapslimby'] },
  { id: 'a_controls', titleZh: '飞控、自动驾驶、襟翼与起落架', titleEn: 'Flight Controls, Autopilot, Flaps & Gear', order: 40, topBlocks: ['availablecontrols', 'flybywire', 'instructor', 'autopilot', 'autotune', 'balancedata', 'gear'], pathKeywords: ['availablecontrols', 'flybywire', 'instructor', 'autopilot', 'gear'], nameKeywords: ['aileron', 'rudder', 'elevator', 'flaps', 'airbrake', 'gearactuator'] },
  { id: 'a_mass', titleZh: '质量、燃油与重心', titleEn: 'Mass, Fuel & Center of Gravity', order: 50, topBlocks: ['mass', 'selfsealingtanks', 'fueldumpingsettings', 'hook'], pathKeywords: ['mass'], nameKeywords: ['emptymass', 'maxfuelmass', 'takeoff', 'inertia', 'centerofgravity'] },
  { id: 'a_weapons', titleZh: '航炮、挂载与机载武器', titleEn: 'Cannons, Ordnance & Weapons', order: 60, topBlocks: ['commonweapons', 'weaponslots', 'weapon_presets', 'weapons'], pathKeywords: ['commonweapons', 'weaponslots', 'weapon_presets'], nameKeywords: ['reload', 'shotfreq', 'bullet', 'ammo', 'salvo'] },
  { id: 'a_sensors', titleZh: '雷达、告警、热诱与座舱瞄具', titleEn: 'Radar, RWR, Countermeasures & Cockpit', order: 70, topBlocks: ['cockpit', 'countermeasure', 'sensors', 'nightvision', 'radar', 'rwr', 'ircmprojector', 'gunneropticfps'], pathKeywords: ['cockpit', 'countermeasure', 'sensors', 'radar', 'rwr', 'nightvision'], nameKeywords: ['radar', 'rwr', 'flare', 'chaff', 'zoom', 'fov', 'thermal'] },
  { id: 'a_mods', titleZh: '改装件覆盖 (modifications)', titleEn: 'Modifications Overrides', order: 75, topBlocks: ['modifications'], pathKeywords: [], nameKeywords: [] },
  { id: 'a_armor', titleZh: '机体结构与损伤模型 (DM)', titleEn: 'Airframe Armor & Damage Model', order: 80, topBlocks: ['damageparts', 'damageeffects', 'damagepartstoavionicspartsmap', 'damagepartsdependencymap', 'metaparts', 'fireparams'], pathKeywords: ['damageparts', 'damageeffects'], nameKeywords: ['armor', 'hp', 'damage'] },
  { id: 'a_visual', titleZh: '视觉特效、音效与外观', titleEn: 'Visual FX, Audio & Cosmetics', order: 90, topBlocks: ['unitfx', 'skin', 'user_skin', 'default_skin', 'sound', 'ikpilot', 'ikgunner', 'cutting', 'bailout', 'turbulence', 'wreckedparts', 'lerxvapors', 'wingvapors'], pathKeywords: [], nameKeywords: [] },
  { id: 'a_other', titleZh: '基础属性与其他参数', titleEn: 'General & Other Parameters', order: 99, pathKeywords: [], nameKeywords: [] },
];

export const HELI_SECTION_RULES: readonly SectionRule[] = [
  { id: 'h_rotor', titleZh: '主旋翼、尾桨与气动升力', titleEn: 'Main Rotor, Tail Rotor & Lift', order: 10, topBlocks: ['aerodynamics', 'propellers', 'focus', 'areas'], pathKeywords: ['propeller', 'rotor', 'aerodynamics'], nameKeywords: ['rotor', 'blade', 'lift', 'cl0', 'cdmin'] },
  { id: 'h_engine', titleZh: '涡轴发动机与功率', titleEn: 'Turboshaft Engines & Power', order: 20, topBlocks: ['transmission0', 'transmission1'], pathKeywords: ['enginetype', 'engine0', 'engine1', 'thruster'], nameKeywords: ['power', 'horsepower', 'thrust', 'torque', 'rpm'] },
  { id: 'h_temp', titleZh: '引擎温度与过热冷却', titleEn: 'Engine Temperature & Overheat', order: 25, pathKeywords: ['/temperature'], nameKeywords: ['watertemperature', 'oiltemperature', 'boilingtemperature', 'worktime', 'recovertime'] },
  { id: 'h_controls', titleZh: '飞控、自动驾驶、速度与过载', titleEn: 'Controls, Autopilot, Speed & G-Load', order: 30, topBlocks: ['availablecontrols', 'flybywire', 'instructor', 'autopilot', 'autotune', 'mouseaim', 'gear', 'passport'], pathKeywords: ['wingplane/strength', 'availablecontrols', 'flybywire', 'instructor', 'autopilot', 'gear'], nameKeywords: ['vne', 'mne', 'critoverload', 'critgload', 'maxspeed', 'aileron', 'rudder', 'elevator'] },
  { id: 'h_mass', titleZh: '质量、燃油与重心', titleEn: 'Mass, Fuel & Center of Gravity', order: 40, topBlocks: ['mass', 'selfsealingtanks', 'fueldumpingsettings'], pathKeywords: ['mass'], nameKeywords: ['emptymass', 'maxfuelmass', 'takeoff', 'inertia', 'centerofgravity'] },
  { id: 'h_weapons', titleZh: '机炮、反坦克导弹与挂载', titleEn: 'Turret Gun, ATGMs & Ordnance', order: 50, topBlocks: ['commonweapons', 'weaponslots', 'weapon_presets', 'weapons'], pathKeywords: ['commonweapons', 'weaponslots', 'weapon_presets'], nameKeywords: ['reload', 'shotfreq', 'bullet', 'speedyaw', 'speedpitch', 'salvo'] },
  { id: 'h_optics', titleZh: '光电转塔、热成像、雷达与自卫干扰', titleEn: 'Optics, Thermal, Radar & IRCM/RWR', order: 60, topBlocks: ['cockpit', 'countermeasure', 'sensors', 'nightvision', 'ircmprojector', 'activeprotectionsystem', 'gunneropticfps', 'gunnerfps'], pathKeywords: ['cockpit', 'countermeasure', 'sensors', 'nightvision', 'ircm', 'radar', 'rwr'], nameKeywords: ['zoom', 'fov', 'thermal', 'laser', 'resolution', 'radar', 'ircm'] },
  { id: 'h_mods', titleZh: '改装件覆盖 (modifications)', titleEn: 'Modifications Overrides', order: 65, topBlocks: ['modifications'], pathKeywords: [], nameKeywords: [] },
  { id: 'h_armor', titleZh: '机身装甲与损伤模型 (DM)', titleEn: 'Armor & Damage Model', order: 70, topBlocks: ['damageparts', 'damageeffects', 'damagepartstoavionicspartsmap', 'damagepartsdependencymap', 'metaparts', 'fireparams'], pathKeywords: ['damageparts', 'damageeffects'], nameKeywords: ['armor', 'hp', 'damage'] },
  { id: 'h_visual', titleZh: '视觉特效、音效与外观', titleEn: 'Visual FX, Audio & Cosmetics', order: 90, topBlocks: ['unitfx', 'skin', 'user_skin', 'default_skin', 'default_skin_tomoe', 'attach', 'sound', 'ikpilot', 'ikgunner', 'cutting', 'bailout', 'turbulence', 'wreckedparts'], pathKeywords: [], nameKeywords: [] },
  { id: 'h_other', titleZh: '基础属性与其他参数', titleEn: 'General & Other Parameters', order: 99, pathKeywords: [], nameKeywords: [] },
];

export const NAVAL_SECTION_RULES: readonly SectionRule[] = [
  { id: 'n_engine', titleZh: '主机动力、航速与推进', titleEn: 'Engines, Speed & Propulsion', order: 10, pathKeywords: ['shipphys/engines', 'shipphys/propeller'], nameKeywords: ['maxfwdspeed', 'maxrevspeed', 'maxaccel', 'power', 'horsepower', 'thrust', 'rpm'] },
  { id: 'n_buoyancy', titleZh: '排水量、浮力与稳心', titleEn: 'Displacement, Buoyancy & Stability', order: 20, topBlocks: ['breaches'], pathKeywords: ['shipphys/mass', 'shipphys/buoyancy', 'compartment'], nameKeywords: ['empty', 'buoyancy', 'centerofgravity', 'inertia', 'pump', 'breach'] },
  { id: 'n_rudder', titleZh: '船舵、转向与流体阻力', titleEn: 'Rudder, Turning & Hydrodynamics', order: 30, topBlocks: ['controldevices', 'physsys'], pathKeywords: ['shipphys/hydrodynamics', 'shipphys/rudder', 'shipphys'], nameKeywords: ['rudder', 'steer', 'turn', 'angspeed', 'drag', 'fric'] },
  { id: 'n_weapons', titleZh: '主炮、副炮与防空炮', titleEn: 'Main, Auxiliary & AA Guns', order: 40, topBlocks: ['commonweapons', 'weapon_presets', 'weapons'], pathKeywords: ['commonweapons', 'weapon_presets'], nameKeywords: ['reload', 'shotfreq', 'speedyaw', 'speedpitch', 'bullet', 'yaw', 'pitch'] },
  { id: 'n_ammo', titleZh: '弹药库、鱼雷与深弹', titleEn: 'Magazines, Torpedoes & Depth Charges', order: 50, topBlocks: ['ammostowages', 'ammo'], pathKeywords: ['ammostowages', 'torpedo', 'depth_charge', 'mine'], nameKeywords: ['torpedo', 'mine', 'depth', 'replenishment'] },
  { id: 'n_firecontrol', titleZh: '火控、测距仪与雷达', titleEn: 'Fire Control, Rangefinder & Radar', order: 60, topBlocks: ['sensors', 'cockpit', 'radar', 'optics'], pathKeywords: ['sensors', 'radar', 'rangefinder', 'firecontrol'], nameKeywords: ['radar', 'rangefinder', 'zoom', 'fov', 'accuracy'] },
  { id: 'n_mods', titleZh: '改装件覆盖 (modifications)', titleEn: 'Modifications Overrides', order: 65, topBlocks: ['modifications'], pathKeywords: [], nameKeywords: [] },
  { id: 'n_armor', titleZh: '装甲带、水密隔舱与损伤模型', titleEn: 'Armor Belt, Compartments & DM', order: 70, topBlocks: ['damageparts', 'damageeffects', 'metaparts', 'tank_crew', 'fireparams', 'hidenodesindmg'], pathKeywords: ['damageparts', 'damageeffects'], nameKeywords: ['armor', 'hp', 'damage', 'shatter'] },
  { id: 'n_visual', titleZh: '视觉特效、旗帜、音效与外观', titleEn: 'Visual FX, Flags, Audio & Cosmetics', order: 90, topBlocks: ['unitfx', 'effects', 'shipsinkingfx', 'shipfuelleakfxparams', 'boilerexplosionfx', 'availableshipflags', 'defaultshipflag', 'ikgunner', 'ikpilot', 'wreckedparts', 'shipcover', 'sound', 'soundemission', 'skin', 'user_skin', 'default_skin', 'attach', 'xray_viewer_data'], pathKeywords: ['default_skin'], nameKeywords: [] },
  { id: 'n_other', titleZh: '基础属性与其他参数', titleEn: 'General & Other Parameters', order: 99, pathKeywords: [], nameKeywords: [] },
];

export const DOMAIN_SECTION_RULES = {
  ground: GROUND_SECTION_RULES,
  aircraft: AIRCRAFT_SECTION_RULES,
  helicopter: HELI_SECTION_RULES,
  naval: NAVAL_SECTION_RULES,
} as const;

export interface CommonGroupRule {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly names: readonly string[];
  readonly nameContains?: readonly string[];
  /** Optional source filter: 'weapon' only matches weapon BLKs, 'unit' only matches hull/FM BLKs. */
  readonly fileScope?: 'weapon' | 'unit';
  /** Optional path filter: pathStr must include at least one of these substrings (lowercase). */
  readonly pathIncludes?: readonly string[];
}

export const COMMON_PARAM_GROUPS: Readonly<Record<'ground' | 'aircraft' | 'helicopter' | 'naval', readonly CommonGroupRule[]>> = {
  ground: [
    {
      id: 'cg_power',
      titleZh: '动力、质量与极速传动',
      titleEn: 'Power, Mass & Mobility',
      fileScope: 'unit',
      names: [
        'Empty', 'Fuel', 'horsePowers', 'maxRPM', 'minRPM',
        'mainGearRatio', 'sideGearRatio', 'driveGearRadius', 'ratio',
        'neutralGearRatio', 'maxBrakeForce', 'fricFrontal', 'fricSideLin', 'fricSideRot',
      ],
    },
    {
      id: 'cg_weapon_blk',
      titleZh: '主炮/副武器装填、射速与过热（武器 BLK）',
      titleEn: 'Main/Secondary Gun Reload, RoF & Overheat',
      fileScope: 'weapon',
      names: [
        'shotFreq', 'reloadTime', 'bulletsCartridge', 'maxDeltaAngle', 'maxDeltaAngleVertical',
        'shotsToMax', 'cooldownTime', 'cooldownDelay', 'timeToOverheat', 'overheatTime',
      ],
      nameContains: ['overheat'],
    },
    {
      id: 'cg_gun',
      titleZh: '主炮俯仰、炮塔转速与稳定器',
      titleEn: 'Turret Traverse, Pitch & Stabilizer',
      fileScope: 'unit',
      names: [
        'speedYaw', 'speedPitch', 'pitch', 'yaw',
        'hasVertical', 'hasHorizontal', 'horizontalSpeedLimitKPH', 'verticalSpeedLimitKPH',
        'horizontalSpeedLimit', 'verticalSpeedLimit',
      ],
    },
    {
      id: 'cg_ammo',
      titleZh: '备弹量、搬待发弹与殉爆开关',
      titleEn: 'Ammo Count, Ready Rack & Detonation',
      fileScope: 'unit',
      names: [
        'bullets', 'replenishmentTime', 'replenishmentDelay', 'backupManualLoading', 'removeLoadedAmmo',
        'fatalExplosion', 'fatalFire',
      ],
    },
    {
      id: 'cg_optics',
      titleZh: '观瞄倍率与热成像清晰度',
      titleEn: 'Optics Zoom & Thermal Resolution',
      fileScope: 'unit',
      names: ['zoomInFov', 'zoomOutFov', 'sightFov', 'resolution', 'noiseFactor', 'lightMult'],
    },
  ],
  aircraft: [
    {
      id: 'ca_thrust',
      titleZh: '引擎推力、功率与极限海拔',
      titleEn: 'Thrust, Power & Altitude',
      fileScope: 'unit',
      names: [
        'ThrustMax0', 'Thrust', 'AfterburnerBoost', 'ThrottleBoost',
        'Power', 'PowerMax', 'RPMMax', 'RPMMaxAllowed',
        'Altitude_6', 'MaxAltitude', 'ServiceCeiling', 'Ceiling', 'CritAltitude',
      ],
    },
    {
      id: 'ca_temp',
      titleZh: '引擎过热温度与耐热时长',
      titleEn: 'Engine Overheat Temperature & Duration',
      fileScope: 'unit',
      pathIncludes: ['temperature/load', 'temperature'],
      names: [
        'WaterBoilingTemperature', 'OilBoilingTemperature',
        'WaterTemperature', 'OilTemperature', 'WorkTime', 'RecoverTime',
      ],
    },
    {
      id: 'ca_speed',
      titleZh: '最大速度、起落架/襟翼限速与过载',
      titleEn: 'Speed, Gear/Flaps Limits & G-Load',
      fileScope: 'unit',
      names: [
        'VNE', 'MNE', 'Vne', 'VneMach', 'VneControl', 'CritOverload', 'CritGLoad',
        'MaxSpeedNearGround', 'MaxSpeedAtAltitude',
        'GearDestructionIndSpeed', 'FlapsDestructionIndSpeedP0', 'FlapsDestructionIndSpeedP1', 'FlapsDestructionIndSpeedP2',
        'flapsLimByIas', 'flapsLimByMach', 'AirbrakeDestructionIndSpeed',
        'EmptyMass', 'MaxFuelMass0', 'Takeoff', 'CdMin', 'WingArea',
        'AileronPowerLoss', 'ElevatorPowerLoss', 'RudderPowerLoss',
      ],
    },
    {
      id: 'ca_weapon_blk',
      titleZh: '机炮射速、装填与过热冷却（武器 BLK）',
      titleEn: 'Cannon RoF, Reload & Overheat',
      fileScope: 'weapon',
      names: [
        'shotFreq', 'reloadTime', 'bulletsCartridge', 'maxDeltaAngle',
        'shotsToMax', 'cooldownTime', 'cooldownDelay', 'timeToOverheat', 'overheatTime',
      ],
      nameContains: ['overheat'],
    },
    {
      id: 'ca_slots',
      titleZh: '机炮备弹、导弹挂载与干扰物数量（机体 BLK）',
      titleEn: 'Cannon Ammo, Missiles & Countermeasures',
      fileScope: 'unit',
      names: ['bullets', 'salvoAmount'],
      nameContains: ['countermeasure', 'flare', 'chaff'],
    },
  ],
  helicopter: [
    {
      id: 'ch_power',
      titleZh: '引擎推力/功率、最大速度与质量',
      titleEn: 'Engine Power, Speed & Mass',
      fileScope: 'unit',
      names: [
        'Power', 'PowerMax', 'ThrustMax0', 'Thrust', 'horsePowers', 'RPMMax', 'maxRPM',
        'VNE', 'Vne', 'CritOverload', 'CritGLoad', 'MaxSpeedNearGround', 'Altitude_6',
        'EmptyMass', 'MaxFuelMass0', 'Empty', 'Fuel',
      ],
    },
    {
      id: 'ch_temp',
      titleZh: '引擎过热温度与耐热时长',
      titleEn: 'Engine Overheat Temperature & Duration',
      fileScope: 'unit',
      pathIncludes: ['temperature/load', 'temperature'],
      names: [
        'WaterBoilingTemperature', 'OilBoilingTemperature',
        'WaterTemperature', 'OilTemperature', 'WorkTime', 'RecoverTime',
      ],
    },
    {
      id: 'ch_weapon_blk',
      titleZh: '机炮射速、装填与过热冷却（武器 BLK）',
      titleEn: 'Gun RoF, Reload & Overheat',
      fileScope: 'weapon',
      names: [
        'shotFreq', 'reloadTime', 'bulletsCartridge', 'maxDeltaAngle',
        'shotsToMax', 'cooldownTime', 'cooldownDelay', 'timeToOverheat', 'overheatTime',
      ],
      nameContains: ['overheat'],
    },
    {
      id: 'ch_slots',
      titleZh: '机炮备弹、导弹与干扰物数量（机体 BLK）',
      titleEn: 'Gun Ammo, Missiles & Countermeasures',
      fileScope: 'unit',
      names: ['bullets', 'speedYaw', 'speedPitch', 'salvoAmount'],
      nameContains: ['countermeasure', 'flare', 'chaff'],
    },
    {
      id: 'ch_optics',
      titleZh: '光电倍率与热成像',
      titleEn: 'Optics & Thermal',
      fileScope: 'unit',
      names: ['zoomInFov', 'zoomOutFov', 'resolution', 'noiseFactor'],
    },
  ],
  naval: [
    {
      id: 'cn_reload',
      titleZh: '主炮/副炮/防空炮装填时间、射速与过热（武器 BLK）',
      titleEn: 'Main/Secondary/AA Reload Time, RoF & Overheat',
      fileScope: 'weapon',
      names: [
        'shotFreq', 'reloadTime', 'bulletsCartridge', 'bullets',
        'shotsToMax', 'cooldownTime', 'cooldownDelay', 'maxDeltaAngle', 'maxDeltaAngleVertical',
      ],
      nameContains: ['overheat'],
    },
    {
      id: 'cn_ship',
      titleZh: '最大航速、排水量、主机马力与操舰',
      titleEn: 'Speed, Displacement, Power & Rudder',
      fileScope: 'unit',
      names: [
        'maxFwdSpeed', 'maxRevSpeed', 'maxAccel', 'Empty', 'horsePowers',
        'area', 'deflection', 'rudderArea', 'rudderDeflection', 'rudderTime', 'pumpSpeed', 'breachRepairSpeed',
      ],
    },
    {
      id: 'cn_turrets',
      titleZh: '炮塔转速、俯仰射界与备弹（舰体 BLK）',
      titleEn: 'Turret Traverse, Pitch & Ammo',
      fileScope: 'unit',
      names: ['bullets', 'speedYaw', 'speedPitch', 'pitch', 'yaw'],
    },
  ],
};

export const WPCOST_SECTION_RULES: readonly SectionRule[] = [
  { id: 'wp_br', titleZh: '科技树与分房权重', titleEn: 'Tech Tree & Battle Rating', order: 10, pathKeywords: [], nameKeywords: ['rank', 'economicrank', 'reqair', 'country', 'unitclass', 'researchtype'] },
  { id: 'wp_cost', titleZh: '研发、购车与乘员训练费用', titleEn: 'Research, Purchase & Crew Costs', order: 20, pathKeywords: [], nameKeywords: ['value', 'reqexp', 'costgold', 'opencost', 'train', 'spare', 'talisman', 'prem', 'gift', 'event'] },
  { id: 'wp_reward', titleZh: '收益倍率与战斗奖励', titleEn: 'Rewards & Multipliers', order: 30, pathKeywords: [], nameKeywords: ['expmul', 'rewardmul', 'battletimeaward', 'timedaward'] },
  { id: 'wp_repair', titleZh: '维修费用与免费维修', titleEn: 'Repair & Maintenance', order: 40, pathKeywords: [], nameKeywords: ['repair', 'freerepair'] },
  { id: 'wp_mods', titleZh: '改装件配置 (modifications)', titleEn: 'Modifications', order: 50, pathKeywords: ['modifications'], nameKeywords: [] },
  { id: 'wp_weapons', titleZh: '挂载与弹药费用 (weapons)', titleEn: 'Weapons & Ammo Costs', order: 60, pathKeywords: ['weapons'], nameKeywords: [] },
  { id: 'wp_other', titleZh: '其他经济与元数据参数', titleEn: 'Other Economy & Metadata', order: 99, pathKeywords: [], nameKeywords: [] },
];
