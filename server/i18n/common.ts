import type { ContextParamRule, ParamMeta } from "./types.ts";

/** Slim neutral cross-domain BLK dictionary (only genuinely shared cross-domain keys). */
export const PARAM_META_EXACT: Readonly<Record<string, ParamMeta>> = {
  model: { zh: "3D 外观模型名称", effect: "指定载具使用的 3D 模型资产名，一般保持默认，填错会导致模型隐身或错位。" },
  subclass: { zh: "载具子类型", effect: "决定载具底层物理与行为子类，不建议随意改动。" },
  type: { zh: "类型标识", effect: "声明当前模块或载具的类型标签，通常保持默认。" },
  expClass: { zh: "收益与击杀分类", effect: "影响战局内击杀播报图标与收益分类系数。" },
  moveType: { zh: "移动方式类型", effect: "区分陆地、空中、水面移动逻辑，保持默认即可。" },
  maxAngSpeed: { zh: "最大转向角速度（简化/AI）", effect: "简化物理或水面载具调大可加快转向速度。" },
  maxAccel: { zh: "最大加速度（简化/AI）", effect: "简化物理或水面载具调大可加快起步提速。" },
  maxDecel: { zh: "最大减速度（简化/AI）", effect: "调大可缩短刹车距离。" },
  maxAngAccel: { zh: "最大角加速度", effect: "调大可使转向起停更迅速。" },
  mass: { zh: "质量 (kg)", effect: "调小可减轻重量、提升推重比与机动性；调大增加惯性与撞击动能。" },
  hasExpl: { zh: "可殉爆开关", effect: "设为 false 可关闭该载具/模块的殉爆判定。" },
  canReloadNonGuns: { zh: "允许装填非火炮武器", effect: "设为 true 允许在战局内重新装填导弹/火箭等非火炮武器。" },
  stopChanceOnDeadPart: { zh: "关键模块损毁停机概率", effect: "调小（如 0）可降低模块损坏时强制停车的概率。" },
  allowHumanControl: { zh: "允许玩家操控", effect: "设为 true 允许玩家直接驾驶该单位。" },
  name: { zh: "节点/配置项名称标识", effect: "标识当前子块的名称、特效层名或引用标识，一般保持默认。" },
  invertEnableLogic: { zh: "反转改装件启用逻辑", effect: "控制该改装件是安装时生效还是卸载时生效，保持默认。" },
  deactivationIsAllowed: { zh: "允许卸载/停用该改装件", effect: "控制玩家是否可在改装界面取消勾选此改装件。" },
  ccdPos: { zh: "连续碰撞检测 (CCD) 中心坐标", effect: "防止高速穿模的连续碰撞检测参考点坐标。" },
  Length: { zh: "机身总长度 (m)", effect: "影响气动俯仰阻尼、惯量参考长度与基础几何参数。" },
  Crew: { zh: "额定机组乘员人数", effect: "定义该飞机/载具的标准乘员数量。" },
  completely: { zh: "可完全修复至满血状态", effect: "设为 true 允许战地维修将该部件彻底修回完好状态。" },
  color: { zh: "灯光/显示屏/特效颜色 (R, G, B)", effect: "调整加力火焰光效或座舱 MFD 屏幕配色，纯视觉参数。" },
  takeoffDistance: { zh: "标称起飞滑跑距离 (m)", effect: "资料卡参考的标准起飞滑跑距离。" },
  landingDistance: { zh: "标称着陆滑跑距离 (m)", effect: "资料卡参考的标准着陆滑跑距离。" },
  exhaustEffectsBlk: { zh: "发动机排气尾焰特效配置文件", effect: "指向喷气/活塞发动机尾焰粒子特效配置。" },
  turn_it_off: { zh: "默认关闭该改装件效果", effect: "内部控制位，用于决定改装件初始激活状态。" },
  unitSystem: { zh: "资料卡计量单位制", effect: "标识资料卡数据采用公制 (Metric) 或英制。" },
  fxType: { zh: "特效类型名称", effect: "指定当前模块、武器命中或动作触发的视觉特效类型名称。" },
  endPositionNoiseStrength: { zh: "边条拉烟尾端摆动幅度", effect: "拉烟尾部随气流摆动的视觉噪点幅度。" },
  endPositionNoiseSpeed: { zh: "边条拉烟尾端摆动频率", effect: "拉烟尾部摆动速度，纯视觉参数。" },
  moveNodes: { zh: "物理约束联动更新节点", effect: "控制物理约束计算后是否同步移动对应 3D 节点。" },
  moveSecond: { zh: "允许移动约束第二端点", effect: "控制物理连杆约束是否同时位移末端质点。" },
  row: { zh: "曲线/映射数据行 [x, y]", effect: "定义插值曲线的坐标点（如速度-倍率或角度-限位），按顺序成对修改。" },
  useSimpleDeathConditionsAndEffects: { zh: "使用简化击毁判定", effect: "控制该载具是否使用简化的阵亡/爆炸条件，通常保持默认。" },
  hasQualityModels: { zh: "启用高精度外观模型", effect: "标识该载具拥有高清 LOD 模型资源，保持默认即可。" },
  maxAngAccel0: { zh: "初始最大角加速度", effect: "影响简化物理或步兵/舰艇起步转向的角加速度。" },
  maxAngAccelV: { zh: "高速最大角加速度", effect: "影响高速行驶时的转向角加速度。" },
  groundNormSmoothViscosity: { zh: "贴地法线平滑阻尼", effect: "控制车身随地形起伏时的姿态平滑过渡速度。" },
  explosionFx: { zh: "整车殉爆视觉特效", effect: "绑定载具被摧毁殉爆时播放的爆炸特效名。" },
  exhaustFx: { zh: "排气管尾气特效", effect: "绑定发动机排气管喷烟特效名。" },
  harmonizationSuffix: { zh: "国服/和谐模型后缀", effect: "用于切换特定地区涂装/模型版本，一般保持默认。" },
  ecsTemplate: { zh: "ECS 实体模板名", effect: "绑定发动机底层实体组件模板，保持默认即可。" },
  smokeScreenActivateTime: { zh: "发烟器启动延迟 (s)", effect: "开启发动机热烟雾后的出烟延迟时间；调小可瞬间起烟。" },
  smokeScreenEffectTime: { zh: "发烟器持续出烟时长 (s)", effect: "调大可显著延长发动机烟雾幕持续喷射时间。" },
  smokeScreenRad: { zh: "烟雾幕单团覆盖半径 (m)", effect: "调大可扩大单团烟雾的遮蔽范围。" },
  smokeScreenOffset: { zh: "烟雾生成坐标偏移 (x, y, z)", effect: "定义烟雾团相对于车尾/船尾的生成位置偏移。" },
  smokeScreenFx: { zh: "烟雾幕特效名称", effect: "绑定发烟器使用的烟雾粒子特效名。" },
  offset: { zh: "三维位置偏移 (x, y, z)", effect: "定义该传感器、放油口或挂点相对于载具原点的偏移坐标。" },
  walkSpeed: { zh: "步行移动速度 (m/s)", effect: "调大可提高步兵/乘员常规步行速度。" },
  runSpeed: { zh: "奔跑移动速度 (m/s)", effect: "调大可提高常规奔跑速度。" },
  sprintSpeed: { zh: "冲刺移动速度 (m/s)", effect: "调大可提高全力冲刺速度。" },
  haveCollision: { zh: "启用碰撞体判定", effect: "控制该姿态/部件是否参与物理碰撞检测。" },
  rotateAngles: { zh: "姿态旋转角度范围 (°)", effect: "定义该姿态下允许转动的角度区间。" },
  rotateSpeed: { zh: "姿态转向速率 (°/s)", effect: "调大可加快转身或姿态切换速度。" },
  collisionCenterPos: { zh: "碰撞体中心坐标 (x, y, z)", effect: "定义碰撞判定盒的中心位置。" },
  horsePowers: { zh: "发动机马力 (hp)", effect: "调大显著提升推重比、起步加速与爬坡能力；配合调高 maxRPM 或调小减速比可同步提升极速。" },
  torque: { zh: "发动机扭矩", effect: "调大增强低速爆发力与爬坡牵引力。" },
  fuelConsumption: { zh: "燃油消耗率", effect: "调小可延长续航时间、减少油耗。" },
  maxWaterTemp: { zh: "最高允许冷却液温度 (°C)", effect: "调大可提高发动机冷却液过热上限，延缓高负荷工况下的过热触发。" },
  maxOilTemp: { zh: "最高允许油温 (°C)", effect: "调大可防止发动机机油过热损坏。" },
  WorkTime: { zh: "该温度档位可持续运行时间 (s)", effect: "调大可延长发动机处于该高温区间的允许运行时间，调小则更快触发过热损伤。" },
  WaterBoilingTemperature: { zh: "冷却液/缸体沸腾极限温度 (°C)", effect: "调大可提高冷却液沸腾临界温度，降低持续高温导致发动机损毁的风险。" },
  Power: { zh: "发动机功率 (hp)", effect: "调大提升螺旋桨/直升机涡轴发动机的输出功率与爬升能力。" },
  PowerMax: { zh: "最大输出功率 (hp)", effect: "调大提升最大出力与机动性能。" },
  ManifoldPressure: { zh: "温控档位进气歧管压力 (ATA)", effect: "该温度模式对应的发动机进气压力参考值。" },
  ratio: { zh: "比例 / 系数", effect: "调整该模块中的比例、分配比或传动系数。" },
  maxClutchForce: { zh: "最大离合器结合力", effect: "改超高马力时适当调大可防止离合打滑。" },
  steerType: { zh: "转向机构类型", effect: "定义离合/双流等转向方式，一般保持默认。" },
  gearChangeTime: { zh: "换挡耗时 (s)", effect: "调小可加快升降档响应，减少换挡顿挫。" },
  maxSteeringAngle: { zh: "轮式车最大转向角 (°)", effect: "调大可缩小轮式载具的转弯半径。" },
  steeringSpeed: { zh: "转向响应速度", effect: "调大可让方向盘打满更快、转向更灵敏。" },
  Empty: { zh: "空重/整备质量 (kg)", effect: "调小大幅提升推重比、加速、转向与刹车性能；过轻可能导致高速颠簸或翻车。" },
  Fuel: { zh: "满油燃油质量 (kg)", effect: "调小可减轻车重/机重，略微提升推重比。" },
  TakeOff: { zh: "标准起飞重量 (kg)", effect: "影响飞机重量基数，调小可提升推重比与机动性。" },
  momentOfInertia: { zh: "三轴转动惯量 (x, y, z)", effect: "调小可让车身/机身滚转、俯仰、偏航转向更灵敏。" },
  CenterOfGravity: { zh: "重心坐标偏移 (x, y, z)", effect: "降低 Y 值（第 2 个数）可降低重心、大幅减少高速转弯侧翻。" },
  fricSideLin: { zh: "侧向线性摩擦系数", effect: "调大减少高速过弯侧滑；调小更容易漂移甩尾。" },
  WeaponType: { zh: "武器类型编号", effect: "标识主炮/机枪/烟雾等分类，通常保持默认。" },
  trigger: { zh: "开火触发组名", effect: "绑定开火按键组（如 gunner0 主炮、machinegun 机枪）。" },
  weaponTrigger: { zh: "关联武器触发组", effect: "将弹药架或观瞄与对应武器组关联，保持默认。" },
  blk: { zh: "武器/弹药数据路径 (.blk)", effect: "指向具体火炮或弹种配置文件，修改可更换武器本体。" },
  emitter: { zh: "发射点 / 挂载模型节点", effect: "绑定 3D 模型中的发射口、排气口或特效节点名称。" },
  flash: { zh: "炮口焰特效节点", effect: "绑定炮口火焰特效位置节点名，保持默认即可。" },
  gun: { zh: "火炮俯仰模型节点", effect: "绑定 3D 模型中随俯仰运动的火炮节点名，改错会导致炮管不随瞄准动。" },
  barrel: { zh: "炮管模型节点", effect: "绑定炮管模型节点名，保持默认即可。" },
  gunnerDm: { zh: "炮手毁伤模型节点 (DM)", effect: "绑定操纵该武器的炮手内构节点，填错会影响炮手阵亡后的开火判定。" },
  barrelDP: { zh: "炮管毁伤节点 (DM)", effect: "绑定炮管内构毁伤节点，通常保持默认。" },
  breechDP: { zh: "炮闩毁伤节点 (DM)", effect: "绑定炮闩内构毁伤节点，通常保持默认。" },
  commanderDm: { zh: "车长毁伤节点 (DM)", effect: "绑定车长内构节点，影响车长超越射击与指挥加成。" },
  driverDm: { zh: "驾驶员毁伤节点 (DM)", effect: "绑定驾驶员内构节点，受损时影响驾驶操作。" },
  recoilOffset: { zh: "炮管后坐行程 (m)", effect: "调小可减小开火时炮管视觉后坐距离。" },
  recoilTimes: { zh: "后坐/复进时间 [后坐, 复进] (s)", effect: "调小可加快炮管复进归位动画。" },
  defaultYaw: { zh: "默认水平指向角 (°)", effect: "决定出生时炮塔初始朝向角度。" },
  defaultPitch: { zh: "默认俯仰角 (°)", effect: "决定出生时火炮初始俯仰角度。" },
  reloadTime: { zh: "火炮装填时间 (s)", effect: "数值越小装填越快、射速越高（如改为 1.0 即 1 秒一发）。" },
  shotFreq: { zh: "武器射速 / 装填频率 (发/秒)", effect: "装填秒数 ≈ 1 ÷ shotFreq（如 0.25 = 4 秒/发，0.1666 = 6 秒/发）；数值越大装填越快、射速越高。" },
  shotFreqRndK: { zh: "射速随机波动系数", effect: "设为 0 可消除连发射速随机抖动。" },
  bullets: { zh: "武器备弹量 (发)", effect: "调大直接增加该武器携带的总弹药数量。" },
  fireConeAngle: { zh: "允许开火锥角 (°)", effect: "调大可放宽炮塔未完全对准准星时的开火允许角度。" },
  hasVertical: { zh: "垂直双向稳定开关", effect: "设为 true 开启垂直稳定器，行进间瞄准不再上下剧烈颠簸。" },
  hasHorizontal: { zh: "水平稳定开关", effect: "设为 true 开启水平稳定器，车身转向时炮管自动稳住指向。" },
  horizontalSpeedLimit: { zh: "水平稳定最高生效时速 (km/h)", effect: "调大（如 300）可确保高速狂飙时水平稳定器依然完全生效。" },
  verticalSpeedLimit: { zh: "垂直稳定最高生效时速 (km/h)", effect: "调大（如 300）可确保高速狂飙时垂直稳定器依然完全生效。" },
  horizontalSpeedLimitKPH: { zh: "水平稳定最高生效时速 (km/h)", effect: "调大（如 300）可确保高速狂飙时水平稳定器依然完全生效。" },
  verticalSpeedLimitKPH: { zh: "垂直稳定最高生效时速 (km/h)", effect: "调大（如 300）可确保高速狂飙时垂直稳定器依然完全生效。" },
  shotsToMax: { zh: "连射至最大过热发数", effect: "调大（如 9999）可大幅延长主/副武器或机炮连续射击至过热的发数。" },
  cooldownTime: { zh: "武器过热冷却时间 (s)", effect: "调小可加快炮管过热后的散热冷却速度。" },
  cooldownDelay: { zh: "停火后开始冷却延迟 (s)", effect: "调小可让停火后立刻开始散热冷却。" },
  Takeoff: { zh: "最大起飞重量 (kg)", effect: "影响起飞与挂载重量基准。" },
  Thrust: { zh: "发动机基础推力 (kgf)", effect: "调大增强发动机基础推力输出。" },
  lim1: { zh: "分段俯仰限位区间 1", effect: "限制武器在特定水平朝向角度下的俯仰角（如防撞结构遮挡），扩大区间可放宽限制。" },
  lim2: { zh: "分段俯仰限位区间 2", effect: "限制武器在特定水平朝向角度下的俯仰角。" },
  lim3: { zh: "分段俯仰限位区间 3", effect: "限制武器在特定水平朝向角度下的俯仰角。" },
  lim4: { zh: "分段俯仰限位区间 4", effect: "限制武器在特定水平朝向区间内的俯仰角，扩大区间可放宽遮挡限制。" },
  lim5: { zh: "分段俯仰限位区间 5", effect: "限制武器在特定水平朝向区间内的俯仰角。" },
  lim6: { zh: "分段俯仰限位区间 6", effect: "限制武器在特定水平朝向区间内的俯仰角。" },
  external: { zh: "外置挂载 / 外部部件标志", effect: "标记该部件、油箱或武器位于载具外部（飞机上会影响外挂阻力判定）。" },
  iconType: { zh: "挂载界面图标样式", effect: "控制改装/挂载界面显示的武器图标类型，不影响实战性能。" },
  dragCx: { zh: "外挂气动阻力系数 (Cx)", effect: "外挂该武器或挂架增加的额外空气阻力；设为 0 可实现满挂无阻力飞行。" },
  triggerGroup: { zh: "开火按键分组", effect: "指定该武器归属的开火组（如 primary 主炮、secondary 副炮、coaxial 同轴机枪、special 烟雾）。" },
  useEmitter: { zh: "按模型炮口节点出弹", effect: "设为 true 使弹道从模型指定炮口节点射出，保持默认。" },
  allowableDelta: { zh: "允许开火偏差角 (°)", effect: "炮管实际指向与准星夹角小于此值时即允许开火；调大可加快甩炮开火响应。" },
  ChainfireTime: { zh: "AI 炮手单次连射时长 (s)", effect: "控制 AI 自卫机枪/副炮单次持续射击时间；调大可增强持续压制火力。" },
  DelayAfterShoot: { zh: "AI 炮手射击后停顿间隔 (s)", effect: "AI 副炮/防空炮两次点射之间的等待时间；调小可大幅提高 AI 开火频率。" },
  accuracyAir: { zh: "AI 对空射击散布系数", effect: "控制 AI 防空炮/自卫炮手对空中目标的散布精度，调小可提高对空命中率。" },
  accuracyGnd: { zh: "AI 对地/对海射击散布系数", effect: "控制 AI 副炮对地面或水面目标的散布精度，调小可提高命中率。" },
  errMeasureVel: { zh: "AI 测速基础误差", effect: "AI 炮手预判目标飞行速度的误差基准；调小至 0 可让 AI 提前量更精准。" },
  errMeasureVelFast: { zh: "AI 对高速目标测速误差", effect: "AI 面对高速掠飞目标时的测速误差；调小可提升防空命中率。" },
  errMeasureVelFwdShift: { zh: "AI 提前量前向修正系数", effect: "控制 AI 射击提前量的前向偏移比例。" },
  errMeasureVelDir: { zh: "AI 目标航向预判误差", effect: "AI 估算目标运动方向的误差；调小可提高拦截命中率。" },
  errTargettingOn100kmph: { zh: "100 km/h 下的 AI 瞄准误差", effect: "目标高速移动时附加的 AI 瞄准偏移；调小可增强对高速目标命中率。" },
  errTargetting: { zh: "AI 基础瞄准散布误差", effect: "AI 炮手瞄准目标的基础角度误差；调小（如 0.1）可大幅提升 AI 副炮/防空炮准度。" },
  AttackMaxRadius: { zh: "AI 自动开火最大拦截半径 (m)", effect: "决定 AI 自卫机枪/副炮/防空炮开始自动接战的最大距离；调大可提前远程拦截。" },
  hasVerticalGunFreeMode: { zh: "允许垂直自由随动模式", effect: "控制稳定器在极限俯仰角时是否允许火炮自由随动，一般保持默认。" },
  horizontalOmegaMult: { zh: "水平稳定跟踪角速度倍率", effect: "稳定器补偿车身转向时的水平跟踪速率倍率；调大可让高速急转时准星更稳。" },
  verticalOmegaMult: { zh: "垂直稳定跟踪角速度倍率", effect: "稳定器补偿车身颠簸时的俯仰跟踪速率倍率；调大可让越野急刹时炮管更稳。" },
  isBulletBelt: { zh: "弹链连续供弹模式", effect: "标记该武器采用弹链供弹而非单发装填。" },
  reqModification: { zh: "前置解锁改装件 ID", effect: "需要预先研发并安装的改装件名；清空可解除挂载或改装件的前置依赖。" },
  prevModification: { zh: "改装树前置节点 ID", effect: "指向改装件树中连线的前置改装件 ID，清空可取消前置依赖。" },
  modClass: { zh: "改装件分类标签", effect: "决定该改装件归属机动、防护或火力列（mobility / protection / weapon）。" },
  image: { zh: "改装件界面图标路径", effect: "指定改装界面显示的图标纹理路径，不影响实战性能。" },
  verNode: { zh: "俯仰联动动画节点名", effect: "绑定随火炮俯仰同步运动的 3D 联动部件节点。" },
  verLimits: { zh: "俯仰联动输出角度范围 (°)", effect: "限制联动动画部件的最小/最大偏转角度。" },
  verOriginLimits: { zh: "俯仰联动输入基准范围 (°)", effect: "对应火炮俯仰角的映射起始与结束区间。" },
  fireConangle: { zh: "允许开火圆锥角 (°)", effect: "定义火炮指向与瞄准线夹角小于此值时允许击发；调大可放宽击发角度容差。" },
  walkMoveMagnitude: { zh: "行走时准星晃动幅度", effect: "调小或设为 0 可消除移动射击时的武器晃动。" },
  vertOffsetRestoreVisc: { zh: "后坐力上跳回正阻尼", effect: "调小可加快开火后枪口回正速度。" },
  vertOffsetMoveDownVisc: { zh: "压枪/下移阻尼系数", effect: "影响射击时枪口下压修正的平滑度。" },
  breathShakeMagnitude: { zh: "站姿呼吸准星晃动幅度", effect: "设为 0 可消除瞄准时的呼吸抖动。" },
  crouchBreathShakeMagnitude: { zh: "蹲姿呼吸准星晃动幅度", effect: "设为 0 可消除蹲姿瞄准抖动。" },
  crawlBreathShakeMagnitude: { zh: "卧姿呼吸准星晃动幅度", effect: "设为 0 可消除卧姿瞄准抖动。" },
  gunLen: { zh: "步兵武器枪身长度 (m)", effect: "用于近墙收枪碰撞检测，调小可减少贴墙卡枪。" },
  inventoryItemEcsTemplate: { zh: "关联弹匣/物品模板名", effect: "绑定步兵/武器槽位携带的弹匣实体模板。" },
  inventoryItemNum: { zh: "携带弹匣/物品数量", effect: "调大可增加单兵携带的备用弹匣数量。" },
  reactionTime: { zh: "AI 火控发现目标反应延迟 (s)", effect: "AI 防空炮/副炮发现目标到开始瞄准开火的延迟；调小（如 0.1）可瞬间反击。" },
  dummy: { zh: "占位/虚拟挂架标志", effect: "标记该武器槽位仅作为空挂架或结构占位，无实际发射功能。" },
  timeToHitRange: { zh: "AI 目标预计命中耗时区间 (s)", effect: "筛选在指定飞行时间内可击中的高价值目标。" },
  blockedByGroupId: { zh: "发射顺序受阻挂载组 ID", effect: "需先清空指定分组挂架后才允许投放本挂架武器。" },
  blockingGroupId: { zh: "本挂架所属优先投放组 ID", effect: "用于控制复合挂架内外侧炸弹的先后投放顺序。" },
  shellCasingMesh: { zh: "抛出空弹壳 3D 模型名", effect: "绑定开火时抛出的空弹壳外观模型，纯视觉参数。" },
  shellCasingImpulse: { zh: "抛出空弹壳初速度向量", effect: "控制弹壳飞出的方向与力度，纯视觉参数。" },
  shellCasingEmitter: { zh: "抛壳口 3D 节点名", effect: "绑定空弹壳生成的炮尾抛壳口位置。" },
  shellCasingLifeTime: { zh: "空弹壳存在时间 (s)", effect: "控制抛出的弹壳在画面中保留几秒后消失。" },
  openHatchTime: { zh: "开火前打开防尘盖/舱门耗时 (s)", effect: "调小为 0 可消除导弹发射箱/炮塔盖板开启前的开火延迟。" },
  hatchAnimVar: { zh: "武器舱盖动画变量名", effect: "绑定发射舱门/防尘盖开合动画的控制变量。" },
  linkShellCasingToGun: { zh: "抛壳方向随炮管俯仰联动", effect: "设为 true 使空弹壳按炮管实时角度抛出，纯视觉参数。" },
  recoilMultiplier: { zh: "开火后坐力视觉/物理倍率", effect: "调小可减轻主炮/机炮开火时的车身晃动与机头震动。" },
  sizeSalvo: { zh: "挂架齐射分组枚数", effect: "控制该挂架单次齐射释放的弹药数量。" },
  aimForOperatedShell: { zh: "允许瞄具引导手操导弹", effect: "设为 true 允许通过炮手或光电瞄具引导线导/激光制导导弹。" },
  amountPerTier: { zh: "单层/单组挂架弹药数量", effect: "定义挂载预设每一层级携带的弹药枚数。" },
  remotelyGuidedWeaponsMax: { zh: "允许同时制导导弹最大枚数", effect: "调大可允许同时引导多枚在空手操/激光制导导弹。" },
  emitterOffset: { zh: "炮口/挂点发射坐标偏移", effect: "微调弹药离开挂架或炮口时的生成位置偏移。" },
  turretIndex: { zh: "关联转塔/炮塔编号索引", effect: "指定该设备或观瞄系统绑定的武器转塔/炮塔序号。" },
  minSize: { zh: "挂架碰撞/排布最小尺寸", effect: "用于外挂武器空间排布与干涉检查。" },
  dynamicKv: { zh: "启用动态穿甲系数", effect: "开启后按瞬时着速动态计算穿甲后效。" },
  firstStageRaduisConstraint: { zh: "待发弹药架判定半径约束", effect: "控制待发弹药逻辑判定范围，通常保持默认。" },
  firstStageRadiusConstraint: { zh: "待发弹药架判定半径约束", effect: "控制待发弹药逻辑判定范围，通常保持默认。" },
  removeLoadedAmmo: { zh: "受损时清空已装填炮弹", effect: "设为 false 可避免炮闩/装填手受损时直接丢失膛内已装好的炮弹。" },
  replenishmentDelay: { zh: "待发弹补弹前等待延迟 (s)", effect: "调小（如 0.1）可实现开火后立刻开始往待发弹药架补弹。" },
  replenishmentTime: { zh: "待发弹单发补弹耗时 (s)", effect: "调小（如 0.5）可大幅加快待发弹药架的补充速度。" },
  autoLoad: { zh: "由自动装弹机直接供弹", effect: "设为 true 标记该弹药架由自动装弹机供弹。" },
  fatalExplosion: { zh: "弹药殉爆即致命摧毁", effect: "设为 false 后该弹药架殉爆不会直接判定整车摧毁。" },
  fatalFire: { zh: "弹药起火即致命摧毁", effect: "设为 false 后该弹药架起火不会直接判定整车摧毁。" },
  fireParamsPreset: { zh: "弹药起火/泄压预设", effect: "控制起火特效与尾舱泄压行为（如 turret_bustle），一般保持默认。" },
  hitPowerMult: { zh: "弹药殉爆/命中威力倍率", effect: "调小可降低本车弹药架被击中殉爆时的内部杀伤威力。" },
  relativeVelArmorShift: { zh: "相对速度穿深修正区间", effect: "控制不同命中速度下的穿深修正范围，通常保持默认。" },
  relativeVelHitShift: { zh: "相对速度伤害修正区间", effect: "控制不同命中速度下的伤害修正范围，通常保持默认。" },
  count: { zh: "数量", effect: "调大可增加该节点对应的数量。" },
  fireEvent: { zh: "弹药架起火特效事件名", effect: "绑定该弹药架起火时播放的视觉特效，一般保持默认。" },
  explosionEvent: { zh: "弹药架殉爆特效事件名", effect: "绑定该弹药架殉爆时播放的爆炸特效，一般保持默认。" },
  reloadTimeMult: { zh: "非待发弹药架装填耗时倍率", effect: "待发弹打空后从该弹药架取弹的装填倍率；改为 1.0 可消除空待发架惩罚。" },
  firstStage: { zh: "待发弹药架标识", effect: "设为 true 标记该弹药架优先供弹并享受快速装填。" },
  explodeHitPower: { zh: "殉爆基础毁伤威力", effect: "弹药或油箱殉爆时对本车/本舰造成的内部爆炸威力。" },
  explodeTreshold: { zh: "触发殉爆的最低伤害阈值", effect: "调大可显著提高弹药架抗殉爆阈值。" },
  explodeArmorPower: { zh: "殉爆内部穿甲能力 (mm)", effect: "弹药殉爆破片穿透内部防爆隔板的能力。" },
  explodeRadius: { zh: "殉爆杀伤半径 [内圈, 外圈] (m)", effect: "定义殉爆爆炸波的致命内圈与衰减外圈半径。" },
  zoomOutFov: { zh: "最小倍率视野角 (FOV°)", effect: "角度越大视野越广（低倍观察更舒服）；角度越小倍率越高。" },
  zoomInFov: { zh: "最大倍率视野角 (FOV°)", effect: "角度越小放大倍率越高（例如改为 3.0 可获得超高倍远距狙击镜）。" },
  sightFov: { zh: "瞄具默认视野角 (FOV°)", effect: "控制进入炮手镜时的默认视野范围。" },
  resolution: { zh: "热成像/夜视分辨率 [宽, 高]", effect: "调大（如 1200, 800）可直接把一代糊屏热成像升级为三代超清热成像。" },
  noiseFactor: { zh: "画面噪点系数", effect: "调小（如 0.01）可消除热成像/夜视仪的雪花噪点。" },
  lightMult: { zh: "夜视增光倍率", effect: "调大可让微光夜视仪在黑夜中更明亮清晰。" },
  ghosting: { zh: "画面残影系数", effect: "设为 0 可消除移动视角时的夜视/热成像拖影。" },
  laser: { zh: "激光测距仪开关", effect: "设为 true 可开启瞬时精准激光测距与自动密位归零。" },
  headPos: { zh: "默认视角机位坐标 (x, y, z)", effect: "调整默认第一人称/观瞄视角相对于载具原点的三维偏移。" },
  headPosOnShooting: { zh: "瞄准/开火时视角坐标", effect: "调整进入瞄准或开火状态时的第一人称视角坐标偏移。" },
  detectionHeight: { zh: "载具可见性探测基准高度 (m)", effect: "用于视野遮挡与点亮判定，调小更不易被远距草丛外发现。" },
  azimuthWidth: { zh: "RWR 接收扇区水平张角 (°)", effect: "调大（如 360）可扩大单个告警天线的水平探测范围、消除盲区。" },
  timeToOverheat: { zh: "持续射击至过热时间 (s)", effect: "调大可显著延长主/副武器或机炮连续开火而不卡壳过热的时间。" },
  overheatTime: { zh: "武器过热时间 (s)", effect: "调大可大幅延长持续连射时间，防止机炮/机枪过热卡壳。" },
  overheatPenalty: { zh: "过热惩罚倍率", effect: "调小或设为 0 可消除武器过热后的散布增大或卡壳惩罚。" },
  coolDownTime: { zh: "武器冷却恢复时间 (s)", effect: "调小可加快停火后炮管散热冷却的速度。" },
  heatPerShot: { zh: "单发射击产热量", effect: "调小（如 0.001）可实现近乎无限连射不过热。" },
  jamChance: { zh: "过热卡壳概率", effect: "设为 0 可彻底防止机炮/机枪过热卡壳。" },
  MaxAltitude: { zh: "极限升限/最大海拔 (m)", effect: "调大可提高飞机/直升机的高空最大飞行高度上限。" },
  ServiceCeiling: { zh: "实用升限 (m)", effect: "调大可提升载具在高空保持爬升率的最大海拔。" },
  Ceiling: { zh: "实用升限/最大高度 (m)", effect: "调大可提升高空最大飞行高度。" },
  CritAltitude: { zh: "发动机临界高度 (m)", effect: "调大可延缓发动机推力/功率随海拔升高而衰减的高度。" },
  countermeasures: { zh: "干扰物配置（热诱/箔条）", effect: "调整热诱弹与箔条的数量或抛射间隔。" },
  armorThickness: { zh: "装甲厚度 (mm)", effect: "调大直接提升该部位防护厚度，硬抗更高穿深炮弹；设为 0 则无装甲。" },
  armorClass: { zh: "装甲材质类型", effect: "决定等效系数（如均质钢/复合装甲/ERA），需填游戏内有效材质名。" },
  hp: { zh: "模块生命值 (HP)", effect: "调大可提升该内构模块的抗损毁能力，不易被破片击毁。" },
  fireProtectionHp: { zh: "防火生命值", effect: "调大可大幅降低该部位被命中时起火的概率。" },
  createSecondaryShatters: { zh: "产生二次破片开关", effect: "设为 false 可阻止该部位被击穿后在车内产生二次后效破片。" },
  explosiveDamageMult: { zh: "高爆伤害倍率", effect: "调小可降低该部位受到的高爆/超压伤害。" },
  pressureDamageMult: { zh: "超压伤害倍率", effect: "调小或设为 0 可免疫高爆弹超压摧毁。" },
  armorThrough: { zh: "内构等效阻挡厚度 (mm)", effect: "决定该内构部件（如炮管/发动机）对穿甲弹的等效阻挡厚度；调大更能吸收穿深。" },
  genericDamageMult: { zh: "常规直击伤害倍率", effect: "该部位承受动能/破片等常规伤害的倍率；调小可显著提高模块生存力。" },
  napalmDamageMult: { zh: "凝固汽油弹伤害倍率", effect: "该部位承受燃烧弹/凝固汽油弹的伤害倍率；调小可降低燃烧弹杀伤。" },
  hidableInViewer: { zh: "车库内构检视可隐藏开关", effect: "控制车库装甲/X光检视中是否允许隐藏该外挂部件，不影响实战防护。" },
  explosionArmorQuality: { zh: "抗高爆弹爆炸等效材质系数", effect: "决定复合装甲/重型裙板对抗高爆弹爆炸冲击的等效防御倍率；调大更防超压。" },
  conditionDamageType: { zh: "触发组合摧毁的伤害类型", effect: "限定何种伤害（如 explosion 超压爆炸）可触发该组合区的整区毁伤判定。" },
  conditionDamage: { zh: "触发组合摧毁的伤害阈值", effect: "累计或单次伤害达到此阈值时触发组合区摧毁（如超压致毁）；调大可提高抗超压能力。" },
  dmPart: { zh: "乘员对应毁伤节点 (DM)", effect: "将乘员岗位与 3D 内构模型中的人体毁伤节点绑定，保持默认。" },
  role: { zh: "乘员岗位职责", effect: "定义该乘员承担的职责（炮手/驾驶员/装填手/车长），决定阵亡后的功能损失。" },
  fHitCritical: { zh: "判定为严重击伤", effect: "设为 true 时命中本条分支即向战局播报严重击伤并触发对应毁伤惩罚。" },
  leak_water: { zh: "冷却液泄漏概率权重", effect: "控制冷却系统受损后的泄漏概率权重；设为 0 可关闭冷却液泄漏判定。" },
  fxEventName: { zh: "命中触发特效事件名", effect: "绑定命中后播放的火焰/爆炸/烟雾特效名，一般保持默认。" },
  explosionDamageMult: { zh: "爆炸毁伤倍率", effect: "调小可降低该部位承受高爆弹/航弹爆炸的伤害。" },
  restrainDamage: { zh: "单次命中最大承伤比例上限", effect: "限制单次命中最多造成该模块生命值的比例上限（如 0.5 表示单次最多损失 50% 生命值）；调小可显著提升抗损毁能力。" },
  formatVersion: { zh: "毁伤模型格式版本号", effect: "标识 DamageParts 数据块解析版本，请勿修改。" },
  Presents: { zh: "该项功能/配置启用开关", effect: "设为 true 表示存在并启用当前数据块定义的功能、通道或特性，设为 false 则关闭。" },
  Elevator: { zh: "升降舵面积 (m²)", effect: "调大增强俯仰拉起力矩与盘旋灵敏度。" },
  Angle: { zh: "部件设定角度 (°)", effect: "调整当前部件、几何结构或发射方向的角度设定值。" },
  RateMax: { zh: "飞控最大角速率限制 (°/s)", effect: "限制自动驾驶/增稳器允许的最大滚转或俯仰角速度；调大可解除飞控限速。" },
  Horizontal: { zh: "水平面控制/轴向开关", effect: "标记该飞控瞄准通道或喷口偏转轴工作在水平方向。" },
  AngleMax: { zh: "飞控最大允许姿态角 [负, 正] (°)", effect: "定义飞控/教官允许拉出的最大正负姿态角度。" },
  AdvancedMass: { zh: "启用精细分布质量模型", effect: "开启后按各部件真实坐标计算转动惯量。" },
  maxClimb: { zh: "该海拔最大爬升率 (m/s)", effect: "资料卡与 AI 参考的该高度最大爬升率。" },
  Vertical: { zh: "垂直面矢量喷口偏转角范围 (°)", effect: "定义矢量喷口在垂直方向上的偏转角度区间。" },
  Radius: { zh: "作用/几何半径 (m)", effect: "定义当前模块的有效作用半径或几何尺寸，具体含义取决于所在数据块。" },
  WaterRadiatorEffectPower: { zh: "水冷散热器散热效率指数", effect: "调大可显著增强水冷散热器的降温能力。" },
  WaterMinRadiatorThermalConductionCoeff: { zh: "关闭散热器时最低水冷导热率", effect: "影响散热器全关时的基础水冷散热能力。" },
  WaterMinThermostatThermalConductionCoeff: { zh: "水冷节温器最低导热系数", effect: "低温时节温器闭合状态下的基础水冷散热。" },
  WaterMinLevelThermalConductionCoeff: { zh: "低水位时最低水冷导热率", effect: "冷却液泄漏后剩余的最低散热能力。" },
  WaterThermostatInertia: { zh: "水冷节温器响应惯性", effect: "控制节温器随水温开合的平滑速度。" },
  WaterThermostatSetPoint: { zh: "水冷节温器开启目标温度 (°C)", effect: "水温达到此值时自动打开水冷散热回路。" },
  NoFlowMode: { zh: "无气流状态散热计算模式", effect: "控制停机/低速无迎面气流时的散热模型。" },
  WaterTemperatureNoFlow: { zh: "无气流状态极限稳态水温 (°C)", effect: "调小可防止低速盘旋或地面怠速时水温飙升过热。" },
  OilTemperatureNoFlow: { zh: "无气流状态极限稳态油温 (°C)", effect: "调小可防止低速爬升或悬停时机油过热。" },
  WaterThermalConductionCrossCoeffTable: { zh: "水冷-机油交叉传热系数表", effect: "定义水冷与机油回路之间的热交换耦合比例。" },
  AoaLimitsMult: { zh: "常规模式迎角保护边界倍率", effect: "缩放电传迎角上限；调大可允许更大迎角拉杆。" },
  AoaLimitsManeuverabilityMult: { zh: "超机动模式迎角边界倍率", effect: "开启超机动模式后放宽迎角保护的倍率。" },
  MaxFuelMassExternal0: { zh: "外挂副油箱最大载油量 (kg)", effect: "定义可抛弃副油箱的满油质量。" },
  VerticalOffset: { zh: "水上浮筒垂直安装偏移 (m)", effect: "定义浮筒水动力接触面的高度偏移。" },
  minCrewMemberAliveCount: { zh: "载具存活最低乘员人数", effect: "改为 1 后，车内只要还剩最后 1 名乘员就不会被判定乘员全灭击毁。" },
  variableThickness: { zh: "启用变厚度复合装甲模型", effect: "标记该装甲块随入射位置变化采用变厚度等效计算。" },
  ignoreDeadWithSplash: { zh: "忽略已损毁部位的高爆溅射", effect: "防止已损毁的部件重复吸收或触发高爆溅射判定。" },
  holsterTime: { zh: "收枪耗时 (s)", effect: "调小可加快切换主/副武器的收枪速度。" },
  equipTime: { zh: "拔枪/切枪耗时 (s)", effect: "调小可实现瞬间切枪就绪。" },
  predictTime: { zh: "武器瞄准预判平滑时间 (s)", effect: "影响准星跟随鼠标移动的平滑预测窗口。" },
  targetSpdVisc: { zh: "目标跟踪速度阻尼", effect: "影响瞄准移动目标时的准星阻尼感。" },
  gunSpdVisc: { zh: "枪口转向惯性阻尼", effect: "调小可让枪口转向更跟手、减少滞后感。" },
  gunSpdDeltaMult: { zh: "枪口转向角差倍率", effect: "控制准星偏离较大时的枪口追赶加速度。" },
  maxGunSpd: { zh: "枪口最大转向角速度 (°/s)", effect: "调大可加快步兵武器快速转身瞄准速度。" },
  moveToSpd: { zh: "举枪瞄准过渡速度", effect: "调大可加快开镜/举枪就位速度。" },
  lifetime: { zh: "特效/残骸持续时间 (s)", effect: "控制粒子特效或飞散残骸的存活时长，纯视觉参数。" },
  turbulence: { zh: "粒子/残骸湍流扰动强度", effect: "控制爆炸残骸或烟雾受气流扰动的随机摆动幅度，纯视觉参数。" },
  spiralForce: { zh: "残骸螺旋飞散力", effect: "控制爆炸残骸飞散时的螺旋角向加速度，纯视觉参数。" },
  spiralSpeed: { zh: "残骸螺旋旋转速度", effect: "控制爆炸残骸飞散时的自旋角速度，纯视觉参数。" },
  fxName: { zh: "关联视觉特效名称", effect: "指定该事件触发时播放的粒子特效资源名称，纯视觉参数。" },
  setOrientation: { zh: "特效继承节点朝向", effect: "设为 true 时特效沿锚点法线方向发射，设为 false 使用世界坐标系。" },
  centerDmgPart: { zh: "在受损部件中心生成特效", effect: "设为 true 时特效生成于受损模块几何中心，设为 false 使用默认锚点。" },
  from: { zh: "原贴图/源资源名", effect: "指定涂装替换规则中被替换的原始贴图或材质名称。" },
  to: { zh: "目标替换贴图/资源名", effect: "指定涂装替换规则中用于替换的新贴图或材质名称。" },
  nameLocId: { zh: "显示名称本地化键", effect: "指向本地化词表中该涂装、旗帜或部件的显示名称键。" },
  descLocId: { zh: "说明文本本地化键", effect: "指向本地化词表中该涂装或部件的描述文本键。" },
  downNode: { zh: "乘员骨骼 IK 末端节点", effect: "绑定乘员四肢逆向运动学（IK）链条的末端骨骼节点，纯视觉动画参数。" },
  midNode: { zh: "乘员骨骼 IK 关节节点", effect: "绑定乘员四肢 IK 链条的肘部/膝部关节节点，纯视觉动画参数。" },
  upNode: { zh: "乘员骨骼 IK 起始节点", effect: "绑定乘员四肢 IK 链条的肩部/髋部起始节点，纯视觉动画参数。" },
  targetNode: { zh: "乘员骨骼 IK 目标锚点", effect: "绑定乘员手脚抓取操纵杆或炮栓的目标节点，纯视觉动画参数。" },
  flexionDir: { zh: "乘员骨骼 IK 弯曲方向向量", effect: "定义乘员关节弯曲的参考空间方向，纯视觉动画参数。" },
  maxHeadHorAngle: { zh: "乘员头部水平转动限角 (°)", effect: "限制乘员模型头部左右转动的最大角度，纯视觉参数。" },
  maxHeadDownAngle: { zh: "乘员头部低头限角 (°)", effect: "限制乘员模型头部向下俯视的最大角度，纯视觉参数。" },
  maxHeadUpAngle: { zh: "乘员头部抬头限角 (°)", effect: "限制乘员模型头部向上仰视的最大角度，纯视觉参数。" },
  headNode: { zh: "乘员头部骨骼节点", effect: "绑定乘员头部 3D 骨骼节点名，纯视觉参数。" },
  pelvisNode: { zh: "乘员骨盆骨骼节点", effect: "绑定乘员躯干骨盆骨骼节点名，纯视觉参数。" },
  pelvisTargetNode: { zh: "乘员骨盆定位锚点", effect: "绑定乘员座椅骨盆固定参考节点名，纯视觉参数。" },
  suffix: { zh: "乘员模型/节点后缀", effect: "指定同组乘员骨骼节点匹配的命名后缀，纯视觉参数。" },
  node: { zh: "绑定 3D 模型节点名", effect: "指定当前毁伤部件、脱落残骸或特效绑定的模型节点名称。" },
  part: { zh: "关联部件 / 节点名", effect: "指定当前规则或结构块关联的部件或发射帽节点名称。" },
  EngineName: { zh: "发动机音效事件名", effect: "绑定玩家视角下的载具发动机音频事件，纯音效参数。" },
  EngineNameAi: { zh: "AI 视角发动机音效名", effect: "绑定外部/AI 单位发动机音频事件，纯音效参数。" },
  minDistance: { zh: "最小有效距离 (m)", effect: "定义火炮交汇、测距或导弹起爆/制导生效的最小距离阈值。" },
  cutDamage: { zh: "部件脱落损伤阈值", effect: "调大可提高该外部附件被打落脱落所需的损伤值。" },
  deviation: { zh: "脱落残骸飞散偏角", effect: "控制部件被打落飞出时的随机偏转角度，纯视觉参数。" },
  rotation: { zh: "脱落残骸旋转速率", effect: "控制部件被打落飞出时的翻转角速度，纯视觉参数。" },
  collisionNode: { zh: "关联碰撞体节点名", effect: "绑定该部件对应的碰撞检测节点名称。" },
  animation: { zh: "改装件关联动画名", effect: "指定安装该改装件后启用的 3D 部件动画名称。" },
  smokeScreenFxType: { zh: "发烟器烟雾特效类型", effect: "指定发动机热烟雾使用的粒子特效类型名。" },
  index: { zh: "配置项索引编号", effect: "指定当前子块引用的设备、通道或预设序号。" },
  maxMissileSalvoTimeInterval: { zh: "导弹齐射最大时间间隔 (s)", effect: "限制连续发射多枚制导导弹时的最大允许间隔时长。" },
  showBulletsInHud: { zh: "在 HUD 显示备弹数", effect: "设为 true 时在界面显示该武器的剩余弹药计数。" },
  powerButtonIdx: { zh: "电源控制按键索引", effect: "指定控制该传感器开关的内部按键槽位编号。" },
};

/** Shared L1 context-sensitive rules (combined with per-domain context rules in index.ts). */
export const SHARED_CONTEXT_RULES: readonly ContextParamRule[] = [
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "modeColor", "zh": "MFD 模式配色", "effect": "该 MFD 页面模式标签的 RGB 配色，纯界面。", "enZh": "MFD mode colour", "enEffect": "RGB colour of the page mode label; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "verAngleColor", "zh": "MFD 俯仰刻度颜色", "effect": "MFD 俯仰角刻度的 RGB 配色，纯界面。", "enZh": "MFD elevation scale colour", "enEffect": "RGB colour of the elevation scale; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "horAngleColor", "zh": "MFD 方位刻度颜色", "effect": "MFD 方位角刻度的 RGB 配色，纯界面。", "enZh": "MFD azimuth scale colour", "enEffect": "RGB colour of the azimuth scale; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "scaleColor", "zh": "MFD 刻度颜色", "effect": "MFD 距离/角度刻度的 RGB 配色，纯界面。", "enZh": "MFD scale colour", "enEffect": "RGB colour of the range/angle scale; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "targetColor", "zh": "MFD 目标符号颜色", "effect": "MFD 目标符号的 RGB 配色，纯界面。", "enZh": "MFD target symbol colour", "enEffect": "RGB colour of the target symbol; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "textColor", "zh": "MFD 文本颜色", "effect": "MFD 页面文字的 RGB 配色，纯界面。", "enZh": "MFD text colour", "enEffect": "RGB colour of the page text; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "netColor", "zh": "MFD 网格颜色", "effect": "MFD 网格线的 RGB 配色，纯界面。", "enZh": "MFD grid colour", "enEffect": "RGB colour of the grid lines; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "netRowCnt", "zh": "MFD 网格行数", "effect": "MFD 网格的横向行数，纯界面。", "enZh": "MFD grid row count", "enEffect": "Number of grid rows on the MFD; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "circleCnt", "zh": "MFD 距离环数", "effect": "MFD 距离环的同心圆数量，纯界面。", "enZh": "MFD range-ring count", "enEffect": "Number of concentric range rings; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "angleMarkStep", "zh": "MFD 方位刻度步进", "effect": "MFD 方位刻度每隔多少度标记一次，纯界面。", "enZh": "MFD azimuth mark step", "enEffect": "Azimuth marking step in degrees; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "centralMark", "zh": "MFD 本机符号", "effect": "MFD 中心本机符号样式（plane/empty/cross），纯界面。", "enZh": "MFD own-ship symbol", "enEffect": "Own-ship symbol style at the centre (plane/empty/cross); UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "spiInfoOffset", "zh": "SPI 信息偏移", "effect": "SPI 目标信息相对符号的显示偏移，纯界面。", "enZh": "SPI info offset", "enEffect": "Display offset of the SPI target info relative to the symbol; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "ilsColor", "zh": "ILS 页面配色", "effect": "ILS 指引页面的 RGB 配色，纯界面。", "enZh": "ILS page colour", "enEffect": "RGB colour of the ILS guidance page; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "monoDisplayColor", "zh": "单色显示器配色", "effect": "单色 MFD 的 RGB 配色，纯界面。", "enZh": "Monochrome display colour", "enEffect": "RGB colour of the monochrome MFD; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "digitaldevices", "name": "value", "zh": "数字仪表数据源键", "effect": "数字仪表读取的数据源键（如 total_fuel），GUI 直接读取。", "enZh": "Digital gauge data-source key", "enEffect": "Data-source key read by the digital gauge (e.g. total_fuel), read directly by the GUI." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "beamShape", "zh": "MFD 波束形状", "effect": "雷达/RWR 页面波束符号形状（如 caret），纯界面渲染。", "enZh": "MFD beam shape", "enEffect": "Beam symbol shape on the radar/RWR page (e.g. caret); UI rendering only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "targetForm", "zh": "MFD 目标符号形状", "effect": "雷达页面目标符号形状（square/triangle），纯界面渲染。", "enZh": "MFD target symbol shape", "enEffect": "Target symbol shape on the radar page (square/triangle); UI rendering only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "fontScale", "zh": "MFD 字体缩放", "effect": "该页面文字的显示缩放倍率，纯界面。", "enZh": "MFD font scale", "enEffect": "Display scale of the page text; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "multifunctiondisplays", "name": "bloomForce", "zh": "MFD 泛光强度", "effect": "该页面符号/文字的泛光强度，纯界面。", "enZh": "MFD bloom strength", "enEffect": "Bloom strength of the page symbols/text; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "digitaldevices", "name": "format", "zh": "数字仪表 printf 格式", "effect": "数字仪表数值的 printf 格式串（如 %d），GUI 直接读取。", "enZh": "Digital gauge printf format", "enEffect": "printf format string for the digital gauge value (e.g. %d), read directly by the GUI." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "digitaldevices", "name": "padding", "zh": "数字仪表内边距", "effect": "数字仪表文字的内边距（像素），纯界面。", "enZh": "Digital gauge padding", "enEffect": "Text padding of the digital gauge in pixels; UI only." },
  { "domains": ["aircraft","helicopter"], "pathIncludes": "digitaldevices", "name": "multiplier", "zh": "数字仪表显示倍率", "effect": "数字仪表显示值相对原始值的倍率，GUI 直接读取。", "enZh": "Digital gauge display multiplier", "enEffect": "Multiplier applied to the raw value for display, read directly by the GUI." },
  {
    "domains": ["aircraft", "helicopter"],
    "pathIncludes": "cockpit",
    "name": "range",
    "zh": "座舱仪表量程范围",
    "effect": "定义座舱仪表指针的刻度显示范围，纯视觉参数。",
    "enZh": "Cockpit gauge scale range",
    "enEffect": "Display scale range of the cockpit instrument needle; purely visual."
  },
  {
    "domains": ["naval"],
    "pathIncludes": "turret",
    "name": "mass",
    "zh": "舰炮炮塔质量 (kg)",
    "effect": "影响该舰炮炮塔在船体中的局部质量分布。",
    "enZh": "Naval turret mass (kg)",
    "enEffect": "Local mass of this naval gun turret within the ship hull distribution."
  },
  {
    "domains": ["ground"],
    "pathIncludes": "turret",
    "name": "mass",
    "zh": "坦克炮塔质量 (kg)",
    "effect": "影响炮塔局部质量与重心分布。",
    "enZh": "Tank turret mass (kg)",
    "enEffect": "Local mass of the tank turret and its centre-of-gravity distribution."
  },
  {
    "pathIncludes": "gearratios",
    "name": "ratio",
    "zh": "变速箱各档位齿比列表",
    "effect": "负数为倒档、0为空挡、正数为前进档；绝对值越小该档位极速越高，请保持档位顺序。",
    "enZh": "Gearbox gear ratio list",
    "enEffect": "Negative = reverse, 0 = neutral, positive = forward; smaller magnitude gives higher top speed in that gear. Keep order."
  },
  {
    "pathIncludes": "targetpriority",
    "name": "priority",
    "zh": "AI 目标接战优先级权重",
    "effect": "数值越高，AI 副炮/防空炮越优先锁定并攻击符合此条件的目标。",
    "enZh": "AI target engagement priority",
    "enEffect": "Higher values make AI secondary and AA guns prioritize locking and firing at matching targets."
  },
  {
    "pathIncludes": "waterjet",
    "name": "force",
    "zh": "喷水推进器推力 (N)",
    "effect": "调大可提升两栖载具水上加速与极速。",
    "enZh": "Waterjet thrust force (N)",
    "enEffect": "Thrust of the amphibious waterjet propulsor; raising it increases water acceleration and top speed."
  },
  {
    "pathIncludes": "ammostowages",
    "name": "count",
    "zh": "该弹药架炮弹容量 (发)",
    "effect": "调整该独立弹药架内可存放的炮弹发数。",
    "enZh": "Ammo rack shell capacity",
    "enEffect": "Number of rounds stored inside this individual ammunition rack."
  },
  {
    "pathIncludes": "weapon",
    "name": "blk",
    "zh": "火炮/机枪数据文件路径",
    "effect": "指向该武器使用的炮身/射速/弹种配置文件，修改可替换武器。",
    "enZh": "Weapon BLK file path",
    "enEffect": "Path to the gun/weapon BLK defining fire rate and ammunition; changing it swaps the weapon."
  },
  {
    "pathIncludes": "weapon",
    "name": "count",
    "zh": "该武器弹药数量",
    "effect": "调大增加该武器携带的弹药数量。",
    "enZh": "Weapon ammo count",
    "enEffect": "Number of rounds carried by this weapon; raising it increases ammo capacity."
  },
  {
    "pathIncludes": "engine",
    "name": "mass",
    "zh": "发动机质量 (kg)",
    "effect": "影响发动机模块局部质量与重心分布。",
    "enZh": "Engine mass (kg)",
    "enEffect": "Local mass of the engine module and centre-of-gravity distribution."
  },
  {
    "pathIncludes": "turret",
    "name": "mass",
    "zh": "炮塔质量 (kg)",
    "effect": "影响炮塔局部质量分布。",
    "enZh": "Turret mass (kg)",
    "enEffect": "Local mass distribution of the turret."
  },
  {
    "pathIncludes": "damageparts",
    "name": "hp",
    "zh": "该部位生命值 (HP)",
    "effect": "调大可提升该装甲/内构部位的抗损毁能力，不易被直接击毁。",
    "enZh": "Part hit points (HP)",
    "enEffect": "Hit points of this armour or internal module; raising it increases resistance to destruction."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "damage",
    "zh": "触发毁伤分支的伤害阈值",
    "effect": "单次命中伤害达到此值时触发本条毁伤判定；调大可提高抗伤阈值、降低起火/解体概率。",
    "enZh": "Damage-branch trigger threshold",
    "enEffect": "Single-hit damage threshold that triggers this damage branch; raising it reduces fire or break probability."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "damagetype",
    "zh": "适用的伤害来源类型",
    "effect": "限定本条毁伤规则对应的伤害类型（cumulative 破甲 / explosion 爆炸 / shatter 破片 / fire 火焰）。",
    "enZh": "Applicable damage source type",
    "enEffect": "Damage type handled by this branch (cumulative, explosion, shatter, or fire)."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "name",
    "zh": "受影响的毁伤部位列表 (DM)",
    "effect": "指定本组毁伤效果绑定的内构或装甲部件名，一般保持默认。",
    "enZh": "Affected damage part list (DM)",
    "enEffect": "Internal or armour DM part names bound to this damage-effect group; keep default."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "fire",
    "zh": "命中起火概率权重",
    "effect": "被击中时触发起火的概率权重（0–1）；调小或设为 0 可大幅降低起火概率。",
    "enZh": "Fire ignition probability weight",
    "enEffect": "Probability weight (0-1) of catching fire on hit; lowering or setting to 0 reduces fire risk."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "flame",
    "zh": "明火燃烧概率权重",
    "effect": "命中后产生明火并持续灼烧周边模块的权重；调小可降低因起火导致载具损毁的风险。",
    "enZh": "Open-flame burn probability weight",
    "enEffect": "Probability weight of igniting an open flame that damages nearby modules."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "smoke",
    "zh": "受损冒烟概率权重",
    "effect": "命中后产生黑烟/白烟泄漏的概率权重，主要影响视觉与发动机受损表现。",
    "enZh": "Damage smoke probability weight",
    "enEffect": "Probability weight of emitting black/white smoke on hit; mainly visual and engine damage cue."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "expl",
    "zh": "命中殉爆/爆炸概率权重",
    "effect": "被击中时引发殉爆（如弹药架/油箱爆炸）的概率权重；设为 0 可防止该分支殉爆。",
    "enZh": "Detonation / explosion probability weight",
    "enEffect": "Probability weight of ammo-rack or fuel detonation on hit; setting to 0 prevents detonation on this branch."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "cut",
    "zh": "部件断离/解体概率权重",
    "effect": "受损达到阈值时导致机翼、尾翼或炮管等部件断离的权重；调小或设为 0 可降低部件断离概率。",
    "enZh": "Part sever / break-off weight",
    "enEffect": "Probability weight of severing a wing, tail or barrel when damaged; setting to 0 reduces severing."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "nothing",
    "zh": "无附加特效权重（仅扣血）",
    "effect": "命中后不触发起火/殉爆/断离的权重；调大可相对稀释起火与殉爆概率。",
    "enZh": "No-secondary-effect weight",
    "enEffect": "Weight for dealing HP damage without fire, explosion or sever; raising it dilutes secondary-effect chances."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "leak",
    "zh": "燃油泄漏概率权重",
    "effect": "油箱中弹后发生漏油的概率权重；调小或设为 0 可防止漏油耗尽。",
    "enZh": "Fuel leak probability weight",
    "enEffect": "Probability weight of puncturing a fuel tank to leak; setting to 0 prevents fuel leaks."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "probability",
    "zh": "触发毁伤动作的概率",
    "effect": "该条毁伤动作（起火/爆炸/断离）的触发概率（0–1）；设为 0 可免疫此项触发。",
    "enZh": "Damage action trigger probability",
    "enEffect": "Probability (0-1) that this damage action (fire/explosion/sever) triggers; setting to 0 disables it."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "kill",
    "zh": "触发即判定载具摧毁",
    "effect": "设为 false 可避免触发该毁伤分支时直接判定整车/整机阵亡。",
    "enZh": "Fatal kill on trigger",
    "enEffect": "If false, triggering this damage branch does not immediately destroy the vehicle."
  },
  {
    "pathIncludes": "damagepartstoavionicspartsmap",
    "name": "prob",
    "zh": "航电模块失效触发概率",
    "effect": "对应机体部位受损时导致雷达/航电失灵的概率（0–1）；设为 0 可防止航电因局部受损失效。",
    "enZh": "Avionics failure probability",
    "enEffect": "Probability (0-1) of disabling radar/avionics when the mapped part is hit; 0 prevents failure."
  },
  {
    "pathIncludes": "metaparts",
    "name": "part",
    "zh": "组合判定包含的部件列表",
    "effect": "列出归属于该组合区（如战斗室/隔舱）的乘员或内构节点。",
    "enZh": "Meta-part member list",
    "enEffect": "Crew or internal module DM parts belonging to this composite compartment."
  },
  {
    "pathIncludes": "metaparts",
    "name": "kill",
    "zh": "组合区摧毁即击毁载具",
    "effect": "设为 false 可避免该组合区超压或受损时直接判定整车摧毁。",
    "enZh": "Meta-part destruction kills vehicle",
    "enEffect": "If false, destroying or overpressuring this compartment does not immediately knock out the vehicle."
  },
  {
    "pathIncludes": "tank_crew",
    "name": "crew",
    "zh": "该舱室驻守水兵人数",
    "effect": "舰艇单个舱室/炮位分配的水兵人数；调大可提高总舰员池与抗损耗能力。",
    "enZh": "Compartment crew count",
    "enEffect": "Number of sailors assigned to this ship compartment or turret; raising it increases total crew pool."
  },
  {
    "pathIncludes": "shipcover",
    "name": "weight",
    "zh": "该水密隔舱浮力权重",
    "effect": "该隔舱占全舰总浮力的比例权重；调小可降低单个隔舱进水对整舰倾斜与沉没的影响。",
    "enZh": "Watertight compartment buoyancy weight",
    "enEffect": "Share of total hull buoyancy held by this compartment; lowering it reduces flooding list and sinking impact."
  },
  {
    "pathIncludes": "weapon",
    "name": "preset",
    "zh": "武器挂载预设名称",
    "effect": "绑定或依赖的武器挂载预设 ID，一般保持默认。",
    "enZh": "Weapon loadout preset name",
    "enEffect": "Weapon preset ID bound to or required by this mount; keep default."
  },
  {
    "pathIncludes": "weaponslots",
    "name": "order",
    "zh": "挂架槽位排序索引",
    "effect": "控制挂载界面从左到右的槽位排列顺序。",
    "enZh": "Weapon slot display order",
    "enEffect": "Left-to-right ordering index of this pylon slot in the secondary-weapons screen."
  },
  {
    "pathIncludes": "commonweapons",
    "name": "dm",
    "zh": "武器本体毁伤节点 (DM)",
    "effect": "绑定该火炮/机枪对应的内构毁伤节点，受损时将无法开火。",
    "enZh": "Weapon damage node (DM)",
    "enEffect": "Internal DM node bound to this weapon; disabling it stops the weapon from firing."
  },
  {
    "pathIncludes": "targetpriority",
    "name": "isunit",
    "zh": "目标优先级：仅限载具单位",
    "effect": "标记该 AI 火力优先规则适用于敌方载具目标。",
    "enZh": "Target priority: unit targets only",
    "enEffect": "Marks this AI firing-priority rule as applying to enemy vehicle units."
  },
  {
    "pathIncludes": "autopilot",
    "name": "kp",
    "zh": "飞控 PID 比例增益 (P)",
    "effect": "决定飞控/增稳器对姿态偏差的即时修正力度；过大易震荡，过小响应迟钝。",
    "enZh": "Autopilot PID proportional gain (P)",
    "enEffect": "Immediate corrective strength for attitude error; too high oscillates, too low feels sluggish."
  },
  {
    "pathIncludes": "autopilot",
    "name": "ki",
    "zh": "飞控 PID 积分增益 (I)",
    "effect": "用于消除飞控稳态误差（如配平偏差）。",
    "enZh": "Autopilot PID integral gain (I)",
    "enEffect": "Eliminates steady-state flight-control error such as trim offset."
  },
  {
    "pathIncludes": "autopilot",
    "name": "kd",
    "zh": "飞控 PID 微分增益 (D)",
    "effect": "抑制姿态过冲与抖动，提高飞控阻尼稳定性。",
    "enZh": "Autopilot PID derivative gain (D)",
    "enEffect": "Damps attitude overshoot and oscillation for smoother stabilization."
  },
  {
    "pathIncludes": "autopilot",
    "name": "imax",
    "zh": "飞控 PID 积分限幅上限",
    "effect": "限制积分项累积最大值，防止飞控饱和失控。",
    "enZh": "Autopilot PID integral clamp",
    "enEffect": "Maximum magnitude of accumulated integral term to prevent windup saturation."
  },
  {
    "pathIncludes": "autopilot",
    "name": "lim",
    "zh": "飞控 PID 输出限幅区间",
    "effect": "限制该 PID 通道输出给舵面的最小/最大控制量。",
    "enZh": "Autopilot PID output limits",
    "enEffect": "Min/max control output range sent by this PID channel to control surfaces."
  },
  {
    "pathIncludes": "autopilot",
    "name": "ratemult",
    "zh": "飞控角速率控制倍率",
    "effect": "缩放该轴向的自动驾驶/增稳角速率响应。",
    "enZh": "Autopilot angular-rate multiplier",
    "enEffect": "Scales the autopilot/SAS angular rate response along this axis."
  },
  {
    "pathIncludes": "temperature",
    "name": "rpm",
    "zh": "温控档位基准转速 (RPM)",
    "effect": "该温度模式对应的发动机转速参考点。",
    "enZh": "Temperature mode reference RPM",
    "enEffect": "Engine RPM reference point for this thermal/cooling regime."
  },
  {
    "pathIncludes": "temperature",
    "name": "throttle",
    "zh": "散热/温控档位油门阈值",
    "effect": "触发该散热器自动开度或温控档位的油门比例（如 0.9 = 90% 油门）。",
    "enZh": "Thermal mode throttle threshold",
    "enEffect": "Throttle fraction (e.g. 0.9 = 90%) that activates this cooling/radiator regime."
  },
  {
    "pathIncludes": "temperature",
    "name": "altitude",
    "zh": "温控档位基准海拔 (m)",
    "effect": "该温度模式标定的参考海拔高度。",
    "enZh": "Thermal mode reference altitude (m)",
    "enEffect": "Reference altitude calibrated for this engine thermal mode."
  },
  {
    "pathIncludes": "stages",
    "name": "mintime",
    "zh": "发动机启动/加速阶段最短耗时 (s)",
    "effect": "控制发动机启动或油门加速的最短过渡时间；调小可加快油门响应。",
    "enZh": "Engine stage min transition time (s)",
    "enEffect": "Minimum duration of this engine startup or spool-up stage; lowering speeds up throttle response."
  },
  {
    "pathIncludes": "stages",
    "name": "maxtime",
    "zh": "发动机启动/加速阶段最长耗时 (s)",
    "effect": "控制发动机启动或油门加速的最长过渡时间；调小可加快油门响应。",
    "enZh": "Engine stage max transition time (s)",
    "enEffect": "Maximum duration of this engine startup or spool-up stage; lowering speeds up throttle response."
  },
  {
    "pathIncludes": "flapsaxis",
    "name": "flaps",
    "zh": "该襟翼档位展开比例 (0–1)",
    "effect": "定义收起/战斗/起飞/着陆各档位对应的襟翼展开百分比（0=全收，1=全放）。",
    "enZh": "Flap notch extension ratio (0-1)",
    "enEffect": "Flap deployment fraction (0 = retracted, 1 = full) for this notch."
  },
  {
    "pathIncludes": "controldevices",
    "name": "node",
    "zh": "操控联动模型节点名",
    "effect": "绑定座舱摇杆/脚舵/手轮等随操作运动的 3D 节点名，保持默认。",
    "enZh": "Control-device animation node",
    "enEffect": "3D cockpit stick/pedal/wheel node animated by player input; keep default."
  },
  {
    "pathIncludes": "controldevices",
    "name": "turnspeed",
    "zh": "操控部件动画转动速度",
    "effect": "控制舵面/方向盘/手轮等操控连杆的视觉转动速率。",
    "enZh": "Control-device animation speed",
    "enEffect": "Visual rotation speed of cockpit sticks, wheels or linkage animations."
  },
  {
    "pathIncludes": "controldevices",
    "name": "absolutevalue",
    "zh": "使用绝对输入值驱动",
    "effect": "控制该操控连杆是按绝对位置还是增量速率跟随玩家输入。",
    "enZh": "Drive control device by absolute input",
    "enEffect": "Whether this cockpit control follows absolute input position or incremental rate."
  },
  {
    "pathIncludes": "cockpit",
    "name": "pos",
    "zh": "座舱/航电元素三维坐标 (x, y, z)",
    "effect": "定义抬头显示（HUD/ILS）或视角锚点在座舱内的相对空间位置。",
    "enZh": "Cockpit element position (x, y, z)",
    "enEffect": "Relative 3D position of a HUD/ILS display or view anchor inside the cockpit."
  },
  {
    "pathIncludes": "balancedata",
    "name": "maxspeed",
    "zh": "气动配平参考极速 (m/s)",
    "effect": "用于飞控配平计算的速度基准参考值。",
    "enZh": "Trim-balance reference max speed (m/s)",
    "enEffect": "Reference maximum airspeed used in aerodynamic trim calculations."
  },
  {
    "pathIncludes": "turbulence",
    "name": "maxspeed",
    "zh": "气动抖振参考极速 (m/s)",
    "effect": "用于高速机身抖振特效计算的速度基准参考值。",
    "enZh": "Buffeting reference max speed (m/s)",
    "enEffect": "Reference maximum airspeed used for high-speed airframe buffeting effects."
  },
  {
    "pathIncludes": "altspecs",
    "name": "maxspeed",
    "zh": "该海拔标称最大平飞速度 (m/s)",
    "effect": "资料卡与 AI 性能评估参考的该高度最高速度。",
    "enZh": "Altitude-spec max level speed (m/s)",
    "enEffect": "Nominal top level speed at this altitude used by stat cards and AI evaluation."
  },
  {
    "pathIncludes": "rwr",
    "name": "name",
    "zh": "RWR 告警器型号 / 威胁分组名",
    "effect": "标识雷达告警器型号（如 SPO-15）或雷达威胁分类标签。",
    "enZh": "RWR model / threat group name",
    "enEffect": "Identifies the radar warning receiver model (e.g. SPO-15) or radar threat group."
  },
  {
    "pathIncludes": "rwr",
    "name": "group",
    "zh": "该指示灯监听的雷达体制组",
    "effect": "定义触发该 RWR 告警灯的敌方雷达体制列表（如脉冲/连续波）。",
    "enZh": "RWR monitored radar group",
    "enEffect": "Enemy radar types (e.g. pulse, CW) that trigger this RWR warning indicator."
  },
  {
    "pathIncludes": "damagepartstoavionicspartsmap",
    "name": "damage",
    "zh": "航电受损触发伤害阈值",
    "effect": "单次伤害达到此值时按概率触发航电失效；调大可提高航电抗毁能力。",
    "enZh": "Avionics damage trigger threshold",
    "enEffect": "Single-hit damage threshold that can knock out avionics; raising it improves survivability."
  },
  {
    "pathIncludes": "damagepartstoavionicspartsmap",
    "name": "damagetype",
    "zh": "航电失效适用的伤害类型",
    "effect": "限定破片/爆炸/直击等哪类伤害会触发该航电失效分支。",
    "enZh": "Avionics failure damage types",
    "enEffect": "Restricts which damage types (shatter, explosion, direct hit) trigger avionics failure."
  },
  {
    "pathIncludes": "damagepartstoavionicspartsmap",
    "name": "dm",
    "zh": "航电绑定的内构毁伤节点 (DM)",
    "effect": "指定哪块机身内构被打中会连带导致该航电系统失灵。",
    "enZh": "Avionics bound damage node (DM)",
    "enEffect": "Internal DM node whose damage knocks out the linked avionics system."
  },
  {
    "pathIncludes": "damagepartsdependencymap",
    "name": "dp",
    "zh": "从属随动断裂部件列表",
    "effect": "主结构折断时一并隐藏或脱落的附属部件（如天线、拉线）。",
    "enZh": "Dependent break-off part list",
    "enEffect": "Secondary parts (e.g. antennas, wires) hidden or detached when the parent structure breaks."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "break",
    "zh": "部件结构损毁/失效权重",
    "effect": "受损达到阈值时判定该机构损坏停用的概率权重；调小可提升结构可靠性。",
    "enZh": "Structural failure probability weight",
    "enEffect": "Probability weight of disabling this mechanism when damaged; lowering improves reliability."
  },
  {
    "pathIncludes": "metaparts",
    "name": "pressure",
    "zh": "允许高爆弹超压击穿判定",
    "effect": "设为 false 可阻止高爆弹超压伤害直接导致该战斗室乘员阵亡。",
    "enZh": "Allow HE overpressure kill",
    "enEffect": "If false, HE overpressure cannot directly knock out the crew inside this compartment."
  },
  {
    "pathIncludes": "weaponslots",
    "name": "node",
    "zh": "挂载切换时隐藏的模型节点列表",
    "effect": "安装或卸载该挂架时自动隐藏对应的挂架/整流罩节点，保持默认。",
    "enZh": "Pylon toggle hidden model nodes",
    "enEffect": "Pylon or fairing 3D nodes automatically hidden when this slot is mounted or removed."
  },
  {
    "pathIncludes": "weapon_presets",
    "name": "idx",
    "zh": "弹药/挂架预设层级索引",
    "effect": "标识该挂载预设在挂载界面中的槽位编号。",
    "enZh": "Weapon preset slot index",
    "enEffect": "Slot index identifying this loadout preset in the secondary-weapons screen."
  },
  {
    "pathIncludes": "cockpit",
    "name": "part",
    "zh": "座舱弹孔/油污关联机体部位",
    "effect": "绑定机身受损时在座舱玻璃上显示弹孔或油污特效的部位名。",
    "enZh": "Cockpit damage-effect bound part",
    "enEffect": "Airframe part whose damage triggers bullet holes or oil stains on the canopy glass."
  },
  {
    "pathIncludes": "cockpit",
    "name": "speed",
    "zh": "空速表仪表量程 [最小, 最大] (m/s)",
    "effect": "定义座舱仪表盘空速表的显示刻度范围。",
    "enZh": "Airspeed indicator range [min, max] (m/s)",
    "enEffect": "Display scale range of the cockpit airspeed gauge."
  },
  {
    "pathIncludes": "gunneropticfps",
    "name": "pos",
    "zh": "光电转塔/电视制导镜头坐标",
    "effect": "定义炮手光电瞄具相机在机身中的安装位置。",
    "enZh": "EO turret / gunner optic position",
    "enEffect": "3D mounting position of the gunner electro-optic / TV sight camera."
  },
  {
    "pathIncludes": "engine",
    "name": "pos",
    "zh": "发动机质心/安装位置坐标",
    "effect": "定义发动机在机身中的空间安装坐标。",
    "enZh": "Engine mounting position",
    "enEffect": "3D mounting coordinates of the engine inside the airframe or hull."
  },
  {
    "pathIncludes": "engine",
    "name": "throttle",
    "zh": "发动机工作模式油门节点",
    "effect": "定义该推力/油耗模式对应的油门开度（负数代表反推）。",
    "enZh": "Engine mode throttle setting",
    "enEffect": "Throttle position for this thrust/consumption mode (negative values indicate thrust reverse)."
  },
  {
    "pathIncludes": "engine",
    "name": "rpm",
    "zh": "发动机工作模式转速比例",
    "effect": "该油门模式对应的归一化目标转速（0–1）。",
    "enZh": "Engine mode target RPM ratio",
    "enEffect": "Normalized target RPM ratio (0-1) for this throttle mode."
  },
  {
    "pathIncludes": "nozzle",
    "name": "ailerons",
    "zh": "副翼对矢量喷口偏转权重",
    "effect": "控制压杆滚转时矢量喷口辅助偏转的比例。",
    "enZh": "Aileron thrust-vector nozzle weight",
    "enEffect": "Weight of roll/aileron input applied to thrust-vectoring nozzle deflection."
  },
  {
    "pathIncludes": "nozzle",
    "name": "vtol",
    "zh": "垂直起降 (VTOL) 喷口偏转权重",
    "effect": "控制垂直起降推力矢量调节对喷口角度的影响权重。",
    "enZh": "VTOL nozzle deflection weight",
    "enEffect": "Weight of VTOL thrust-vector control on nozzle deflection angle."
  },
  {
    "pathIncludes": "nozzle",
    "name": "reverse",
    "zh": "反推力装置开启权重",
    "effect": "控制反推指令对喷口导流偏转的影响权重。",
    "enZh": "Thrust-reverser nozzle weight",
    "enEffect": "Weight of reverse-thrust input on nozzle deflector angle."
  },
  {
    "pathIncludes": "aerodynamics",
    "name": "flaps",
    "zh": "该襟翼预设对应的展开度 (0–1)",
    "effect": "定义该气动襟翼预设的展开比例。",
    "enZh": "Aerodynamic flap preset ratio (0-1)",
    "enEffect": "Flap deployment ratio defined for this aerodynamic preset."
  },
  {
    "pathIncludes": "areas",
    "name": "main",
    "zh": "该气动面主有效面积 (m²)",
    "effect": "定义机身、平尾或垂尾的主气动作用面积。",
    "enZh": "Primary aerodynamic surface area (m²)",
    "enEffect": "Main effective aerodynamic area of this fuselage, stabilizer or fin surface."
  },
  {
    "pathIncludes": "controldevices",
    "name": "node_handle",
    "zh": "操控手柄联动模型节点",
    "effect": "绑定座舱手轮/操纵杆手柄的 3D 模型节点。",
    "enZh": "Control handle 3D node",
    "enEffect": "3D cockpit node bound to the control wheel or stick handle."
  },
  {
    "pathIncludes": "controldevices",
    "name": "maxvalue",
    "zh": "操控联动最大行程值",
    "effect": "限制该操控连杆动画的最大偏转幅度。",
    "enZh": "Control-device max travel",
    "enEffect": "Maximum animation deflection limit of this cockpit control linkage."
  },
  {
    "pathIncludes": "controldevices",
    "name": "progressive",
    "zh": "渐进式动画驱动开关",
    "effect": "控制操控部件是否按累积值连续旋转。",
    "enZh": "Progressive animation mode",
    "enEffect": "Whether this cockpit control rotates continuously from accumulated input."
  },
  {
    "pathIncludes": "autotune",
    "name": "from",
    "zh": "自动配平区间起始值",
    "effect": "飞控自动调参插值段的起点值。",
    "enZh": "Autotune interval start",
    "enEffect": "Start value of this flight-control autotune interpolation segment."
  },
  {
    "pathIncludes": "autotune",
    "name": "to",
    "zh": "自动配平区间结束值",
    "effect": "飞控自动调参插值段的终点值。",
    "enZh": "Autotune interval end",
    "enEffect": "End value of this flight-control autotune interpolation segment."
  },
  {
    "pathIncludes": "autotune",
    "name": "speed",
    "zh": "自动配平标定空速 (m/s)",
    "effect": "该飞控自动调参数据段对应的参考空速。",
    "enZh": "Autotune reference airspeed (m/s)",
    "enEffect": "Reference airspeed for this flight-control autotune data segment."
  },
  {
    "pathIncludes": "physsys",
    "name": "find",
    "zh": "物理骨骼正则匹配规则",
    "effect": "自动批量匹配悬挂/天线等物理骨骼节点的正则表达式，保持默认。",
    "enZh": "Physics bone regex match rule",
    "enEffect": "Regex matching suspension or antenna physics skeleton nodes; keep default."
  },
  {
    "pathIncludes": "physsys",
    "name": "limitmin",
    "zh": "物理骨骼运动下限 (x, y, z)",
    "effect": "限制悬挂摆臂或物理挂件的最小位移/摆动角度。",
    "enZh": "Physics bone min limit (x, y, z)",
    "enEffect": "Minimum displacement or swing angle of this physics bone constraint."
  },
  {
    "pathIncludes": "physsys",
    "name": "limitmax",
    "zh": "物理骨骼运动上限 (x, y, z)",
    "effect": "限制悬挂摆臂或物理挂件的最大位移/摆动角度。",
    "enZh": "Physics bone max limit (x, y, z)",
    "enEffect": "Maximum displacement or swing angle of this physics bone constraint."
  },
  {
    "pathIncludes": "wingvapors",
    "name": "index",
    "zh": "翼尖拉烟网格顶点索引",
    "effect": "定义翼尖涡流/水汽特效的三角面片顶点序号，纯视觉参数。",
    "enZh": "Wing-vapor mesh vertex index",
    "enEffect": "Triangle-mesh vertex index for wingtip vapour trail rendering; purely visual."
  },
  {
    "pathIncludes": "afterburner",
    "name": "name",
    "zh": "加力尾焰视觉层名称",
    "effect": "定义体积加力火焰特效各渲染层的标识名，纯视觉参数。",
    "enZh": "Afterburner plume layer name",
    "enEffect": "Identifier for a volumetric afterburner flame render layer; purely visual."
  },
  {
    "pathIncludes": "damageeffects",
    "name": "part",
    "zh": "毁伤动作目标部件名",
    "effect": "指定该条 onHit/onKill 动作连带引爆、起火或折断的目标部件。",
    "enZh": "Damage-action target part",
    "enEffect": "Target DM part detonated, ignited or severed by this onHit/onKill action."
  },
  {
    "pathIncludes": "weaponslots",
    "name": "dm",
    "zh": "挂架武器毁伤节点 (DM)",
    "effect": "绑定该挂架武器的内构毁伤节点，受损时该挂架无法发射。",
    "enZh": "Pylon weapon damage node (DM)",
    "enEffect": "Internal DM node bound to this pylon weapon; disabling it stops firing from this slot."
  },
  {
    "pathIncludes": "weaponslots",
    "name": "index",
    "zh": "挂架槽位序号",
    "effect": "标识该外挂点在挂载矩阵中的编号索引。",
    "enZh": "Weapon slot index",
    "enEffect": "Index number of this hardpoint in the weapon-slot matrix."
  },
  {
    "pathIncludes": "sensors",
    "name": "node",
    "zh": "传感器/雷达天线模型节点",
    "effect": "绑定雷达或光电传感器在 3D 模型上的安装节点。",
    "enZh": "Sensor / radar antenna 3D node",
    "enEffect": "3D model mounting node for this radar or electro-optic sensor."
  },
  {
    "pathIncludes": "gunnerfps",
    "name": "pos",
    "zh": "机枪手第一人称视角坐标",
    "effect": "定义自卫机枪手视角相机在机身内的三维位置。",
    "enZh": "Gunner first-person camera position",
    "enEffect": "3D position of the defensive gunner camera inside the airframe."
  },
  {
    "pathIncludes": "propeller",
    "name": "pos",
    "zh": "螺旋桨/旋翼桨毂三维坐标",
    "effect": "定义螺旋桨或主/尾旋翼旋转中心相对于机身的空间坐标。",
    "enZh": "Propeller / rotor hub 3D position",
    "enEffect": "3D coordinates of the propeller or rotor rotation hub relative to the airframe."
  },
  {
    "pathIncludes": "physsys",
    "name": "from",
    "zh": "物理约束起始骨骼节点",
    "effect": "定义悬挂/天线物理连杆约束的起点骨骼名。",
    "enZh": "Physics constraint start bone",
    "enEffect": "Starting bone node of this suspension/antenna physics linkage constraint."
  },
  {
    "pathIncludes": "physsys",
    "name": "to",
    "zh": "物理约束终止骨骼节点",
    "effect": "定义悬挂/天线物理连杆约束的终点骨骼名。",
    "enZh": "Physics constraint end bone",
    "enEffect": "Ending bone node of this suspension/antenna physics linkage constraint."
  },
  {
    "pathIncludes": "fueldumpingsettings",
    "name": "maxspeed",
    "zh": "空中放油最大允许速度",
    "effect": "控制应急放油特效与速率计算的最大参考空速。",
    "enZh": "Fuel-dump max reference speed",
    "enEffect": "Maximum reference airspeed for emergency fuel dumping rate and vapour effect."
  },
  {
    "pathIncludes": "winch",
    "name": "length",
    "zh": "牵引拖车缆绳最大长度 (m)",
    "effect": "定义载具拖车钩缆绳的最大可拉伸距离。",
    "enZh": "Tow-cable max length (m)",
    "enEffect": "Maximum stretch length of the vehicle tow rope."
  },
  {
    "pathIncludes": "autopilot",
    "name": "source",
    "zh": "飞控配平参考输入源",
    "effect": "指定自动配平通道读取的物理输入信号（如旋翼反扭矩）。",
    "enZh": "Autopilot trim input source",
    "enEffect": "Physical input signal read by this automatic trim channel (e.g. rotor torque)."
  },
  {
    "pathIncludes": "rwr",
    "name": "text",
    "zh": "RWR 屏幕显示威胁代号文本",
    "effect": "定义座舱 RWR 显示屏上对该类雷达威胁显示的缩写文字。",
    "enZh": "RWR threat label text",
    "enEffect": "Abbreviated threat text shown on the cockpit RWR display for this radar group."
  },
  {
    "pathIncludes": "propellers",
    "name": "transition",
    "zh": "旋翼/螺旋桨阶段过渡阈值",
    "effect": "控制不同桨叶状态/转速阶段之间的平滑切换节点。",
    "enZh": "Propeller / rotor stage transition threshold",
    "enEffect": "Smooth transition threshold between propeller or rotor blade-state stages."
  },
  {
    "pathIncludes": "enginefx",
    "name": "start",
    "zh": "发动机排气管特效起始节点",
    "effect": "绑定排气管火焰或黑烟特效的起始 3D 节点。",
    "enZh": "Engine exhaust FX start node",
    "enEffect": "Starting 3D node for engine exhaust flame or smoke particle effects."
  },
  {
    "pathIncludes": "fireextinguisher",
    "name": "num",
    "zh": "机载发动机灭火器可用次数",
    "effect": "调大（如 10）可大幅增加飞机/直升机空中发动机灭火次数。",
    "enZh": "Airborne engine FPE charges",
    "enEffect": "Number of engine fire-extinguisher charges available in flight."
  },
  {
    "pathIncludes": "fireextinguisher",
    "name": "usetime",
    "zh": "灭火器单次喷射耗时 (s)",
    "effect": "调小可加快扑灭发动机火灾的速度。",
    "enZh": "Fire extinguisher discharge time (s)",
    "enEffect": "Duration of one extinguisher discharge; lowering puts out engine fires faster."
  },
  {
    "pathIncludes": "fireextinguisher",
    "name": "automatic",
    "zh": "自动触发发动机灭火开关",
    "effect": "设为 true 可在发动机起火时自动启动灭火系统。",
    "enZh": "Automatic engine fire extinguisher",
    "enEffect": "If true, automatically triggers the fire extinguisher when an engine fire starts."
  },
  {
    "pathIncludes": "shipcover",
    "name": "part",
    "zh": "水密隔舱对应的舰体分段名",
    "effect": "绑定该隔舱在 3D 船体毁伤模型中的对应分段。",
    "enZh": "Compartment hull section part",
    "enEffect": "3D hull damage-model section bound to this watertight compartment."
  },
  {
    "pathIncludes": "physsys",
    "name": "pos",
    "zh": "物理约束挂点相对位置 (0–1)",
    "effect": "定义该悬挂/连杆节点在两点连线上的插值位置比例。",
    "enZh": "Physics constraint relative position (0-1)",
    "enEffect": "Interpolated fraction along the line between constraint endpoints."
  },
  {
    "pathIncludes": "commonweapons",
    "name": "node",
    "zh": "武器显隐联动模型节点",
    "effect": "绑定该武器安装或切换时联动隐藏的模型节点。",
    "enZh": "Weapon visibility linked model node",
    "enEffect": "3D model node toggled when this weapon is installed or switched."
  },
  {
    "pathIncludes": "damagepartsdependencymap",
    "name": "dm",
    "zh": "主结构毁伤依赖源节点 (DM)",
    "effect": "当该主结构受损折断时，连带隐藏其下属附属部件。",
    "enZh": "Parent structural damage node (DM)",
    "enEffect": "Primary structural DM node whose severing hides dependent child parts."
  },
  {
    "pathIncludes": "shipphys/engines",
    "name": "maxspeed",
    "zh": "舰艇主机最大前进航速 (m/s)",
    "effect": "调大直接提升舰艇全速前进的最高航速（1 m/s ≈ 1.94 节）。",
    "enZh": "Naval max forward speed (m/s)",
    "enEffect": "Ship maximum ahead speed in m/s (1 m/s ≈ 1.94 kn); raising it increases top speed."
  },
  {
    "pathIncludes": "propellers",
    "name": "start",
    "zh": "旋翼/螺旋桨阶段起始阈值",
    "effect": "定义该桨叶状态阶段开始生效的起始参数值。",
    "enZh": "Propeller / rotor stage start threshold",
    "enEffect": "Starting parameter threshold where this propeller or rotor blade stage begins."
  },
  {
    "pathIncludes": "rudder",
    "name": "pos",
    "zh": "船舵三维安装坐标 (x, y, z)",
    "effect": "定义船舵水动力作用点相对于船体重心的位置。",
    "enZh": "Rudder 3D mounting position (x, y, z)",
    "enEffect": "Hydrodynamic centre position of the ship rudder relative to hull centre of gravity."
  },
  {
    "pathIncludes": "fueldumpingsettings",
    "name": "node",
    "zh": "空中放油口模型节点名",
    "effect": "绑定机翼/机尾放油雾化特效的 3D 节点。",
    "enZh": "Fuel-dump nozzle 3D node",
    "enEffect": "3D wing or tail nozzle node emitting the fuel-dump vapour effect."
  },
  {
    "pathIncludes": "triggergroupuse",
    "name": "primary",
    "zh": "火控指挥仪服务主炮组",
    "effect": "设为 true 表示该测距/火控系统为主炮提供弹道解算。",
    "enZh": "Fire-control director serves main battery",
    "enEffect": "If true, this rangefinder/director computes firing solutions for the primary guns."
  },
  {
    "pathIncludes": "triggergroupuse",
    "name": "secondary",
    "zh": "火控指挥仪服务副炮组",
    "effect": "设为 true 表示该火控系统为副炮提供弹道解算。",
    "enZh": "Fire-control director serves secondary battery",
    "enEffect": "If true, this fire-control system computes firing solutions for auxiliary guns."
  },
  {
    "pathIncludes": "triggergroupuse",
    "name": "machinegun",
    "zh": "火控指挥仪服务防空机炮组",
    "effect": "设为 true 表示该火控系统为防空炮提供对空解算。",
    "enZh": "Fire-control director serves AA battery",
    "enEffect": "If true, this fire-control system computes anti-aircraft solutions for AA guns."
  },
  {
    "domains": ["ground"],
    "pathIncludes": "tracks",
    "name": "width",
    "zh": "履带接地宽度 (m)",
    "effect": "调大可增大履带接地面积、显著改善泥地/雪地通过性。",
    "enZh": "Track contact width (m)",
    "enEffect": "Ground-contact width of the tracks; raising it lowers ground pressure and improves mud/snow mobility."
  },
  {
    "pathIncludes": "params",
    "name": "range",
    "zh": "标称最大航程 (km)",
    "effect": "资料卡与任务系统参考的标准航程数值。",
    "enZh": "Nominal maximum range (km)",
    "enEffect": "Nominal operating range referenced by stat cards and mission logic."
  },
  {
    "pathIncludes": "turbulence",
    "name": "maxpower",
    "zh": "尾流湍流最大扰动强度",
    "effect": "飞机尾流对后方近距飞机产生的气流扰动强度。",
    "enZh": "Wake turbulence max intensity",
    "enEffect": "Maximum aerodynamic disturbance induced by wake vortices on trailing aircraft."
  },
  {
    "pathIncludes": "turbulence",
    "name": "segmentlength",
    "zh": "尾流涡旋分段长度 (m)",
    "effect": "尾流湍流模拟的网格分段步长。",
    "enZh": "Wake vortex segment length (m)",
    "enEffect": "Simulation segment step length of the trailing wake vortex."
  },
  {
    "pathIncludes": "turbulence",
    "name": "startspeed",
    "zh": "尾流涡旋初始衰减速度",
    "effect": "控制机翼尾涡消散的初始速度。",
    "enZh": "Wake vortex initial decay speed",
    "enEffect": "Initial dissipation speed of the wingtip wake vortex."
  },
  {
    "pathIncludes": "turbulence",
    "name": "initialradius",
    "zh": "尾流涡旋初始半径 (m)",
    "effect": "控制翼尖尾涡刚生成时的半径。",
    "enZh": "Wake vortex initial radius (m)",
    "enEffect": "Initial core radius of newly formed wingtip wake vortices."
  },
  {
    "pathIncludes": "turbulence",
    "name": "radiusspeed",
    "zh": "尾流涡旋扩散速率",
    "effect": "控制尾涡随时间向外扩散的速度。",
    "enZh": "Wake vortex expansion rate",
    "enEffect": "Rate at which the wake vortex radius expands over time."
  },
  {
    "pathIncludes": "boilerexplosionfx",
    "name": "gearfrom",
    "zh": "锅炉爆炸特效触发航速档位",
    "effect": "定义触发该档位锅炉爆炸特效的最低航速档位。",
    "enZh": "Boiler explosion FX min speed gear",
    "enEffect": "Minimum engine telegraph gear that triggers this boiler-explosion effect."
  },
  {
    "pathIncludes": "boilerexplosionfx",
    "name": "event",
    "zh": "锅炉爆炸视觉特效事件名",
    "effect": "绑定舰艇锅炉被击穿时播放的蒸汽/爆炸特效。",
    "enZh": "Boiler explosion FX event",
    "enEffect": "Steam/explosion visual effect played when a ship boiler is penetrated."
  },
  {
    "pathIncludes": "attach",
    "name": "pilot1",
    "zh": "1 号飞行员/乘员模型预设",
    "effect": "指定座舱内渲染的飞行员 3D 外观模型。",
    "enZh": "Pilot 1 3D model preset",
    "enEffect": "3D crew model preset rendered for the primary pilot seat."
  },
  {
    "pathIncludes": "autotune",
    "name": "alt",
    "zh": "自动配平标定海拔 (m)",
    "effect": "飞控自动调参数据点对应的参考海拔高度。",
    "enZh": "Autotune reference altitude (m)",
    "enEffect": "Reference altitude for this flight-control autotune data point."
  },
  {
    "pathIncludes": "autotune",
    "name": "roc",
    "zh": "自动配平目标爬升率 (m/s)",
    "effect": "飞控自动调参标定的参考爬升速率。",
    "enZh": "Autotune target climb rate (m/s)",
    "enEffect": "Reference rate of climb calibrated for this autotune data point."
  },
  {
    "pathIncludes": "autotune",
    "name": "para",
    "zh": "自动配平目标气动参数名",
    "effect": "指定自动配平器微调的气动阻力/升力字段名。",
    "enZh": "Autotune target aero parameter",
    "enEffect": "Aerodynamic lift/drag parameter adjusted by the autotune solver."
  },
  {
    "pathIncludes": "activeprotectionsystem",
    "name": "speed",
    "zh": "主动防护 (APS) 拦截来袭目标速度区间 (m/s)",
    "effect": "定义主动防御系统可锁定拦截的来袭导弹/炮弹速度范围；调宽可拦截穿甲弹。",
    "enZh": "APS intercept target speed range (m/s)",
    "enEffect": "Incoming projectile speed window that APS can track and intercept; widening allows intercepting faster rounds."
  },
  {
    "pathIncludes": "bombing",
    "name": "roll",
    "zh": "允许投弹最大滚转坡度 (°)",
    "effect": "飞机滚转超过该角度时锁定投弹；调大至 180 可倒飞任意角度投弹。",
    "enZh": "Max bomb-release bank angle (°)",
    "enEffect": "Maximum aircraft roll angle allowing bomb release; 180 permits inverted drops."
  },
  {
    "pathIncludes": "bombing",
    "name": "altitude",
    "zh": "允许投弹海拔高度区间 (m)",
    "effect": "限制可投放该弹药的最低/最高高度范围。",
    "enZh": "Allowed bomb-release altitude range (m)",
    "enEffect": "Minimum and maximum altitude envelope permitting ordnance release."
  },
  {
    "pathIncludes": "bombing",
    "name": "tangage",
    "zh": "允许投弹俯仰角区间 [俯冲, 仰角] (°)",
    "effect": "调宽至 [-90, 90] 可解除俯冲/仰角投弹角度限制。",
    "enZh": "Allowed bomb-release pitch range (°)",
    "enEffect": "Pitch angle window [dive, climb] for ordnance release; [-90, 90] removes pitch locks."
  },
  {
    "pathIncludes": "rwr",
    "name": "search",
    "zh": "RWR 响应敌方搜索雷达信号",
    "effect": "设为 true 允许该威胁组在被敌方雷达扫描搜索时发出告警。",
    "enZh": "RWR alert on search radar",
    "enEffect": "If true, alerts when illuminated by an enemy search radar in this threat group."
  },
  {
    "pathIncludes": "rwr",
    "name": "track",
    "zh": "RWR 响应敌方跟踪锁定信号",
    "effect": "设为 true 允许该威胁组在被敌方雷达持续锁定时发出告警。",
    "enZh": "RWR alert on track lock",
    "enEffect": "If true, alerts when continuously tracked/locked by a radar in this threat group."
  },
  {
    "pathIncludes": "rwr",
    "name": "launch",
    "zh": "RWR 响应敌方导弹发射制导信号",
    "effect": "设为 true 允许该威胁组在敌方发射雷达弹时发出最高级警报。",
    "enZh": "RWR alert on missile launch",
    "enEffect": "If true, triggers highest-priority launch warning on radar-guided missile launch."
  },
  {
    "pathIncludes": "cockpit/devices",
    "name": "throttle",
    "zh": "座舱油门杆/油门指示行程",
    "effect": "绑定座舱油门推杆动画与油门刻度范围。",
    "enZh": "Cockpit throttle gauge / lever range",
    "enEffect": "Scale range for the cockpit throttle lever animation or gauge."
  },
  {
    "pathIncludes": "cockpit/devices",
    "name": "flaps",
    "zh": "座舱襟翼角度表量程",
    "effect": "绑定座舱仪表盘襟翼展开度指针范围。",
    "enZh": "Cockpit flaps gauge range",
    "enEffect": "Needle range of the cockpit flap-extension indicator."
  },
  {
    "pathIncludes": "cockpit/devices",
    "name": "rpm",
    "zh": "座舱转速表量程 (RPM)",
    "effect": "定义座舱发动机转速表指针的刻度范围。",
    "enZh": "Cockpit tachometer range (RPM)",
    "enEffect": "Scale range of the cockpit engine RPM needle."
  },
  {
    "pathIncludes": "cockpit/devicehints",
    "name": "node",
    "zh": "座舱仪表悬停提示绑定节点",
    "effect": "将座舱内 3D 仪表模型与提示标签关联，保持默认。",
    "enZh": "Cockpit gauge hint 3D node",
    "enEffect": "Links a 3D cockpit instrument mesh to its hover tooltip label; keep default."
  },
  {
    "pathIncludes": "tracks",
    "name": "height",
    "zh": "履带厚度/履带齿高度 (m)",
    "effect": "影响履带外观厚度与底盘离地间隙微调。",
    "enZh": "Track thickness / grouser height (m)",
    "enEffect": "Visual track pad thickness and slight ground-clearance adjustment."
  },
  {
    "pathIncludes": "gear",
    "name": "height",
    "zh": "起落架离地基准高度 (m)",
    "effect": "定义停机状态下机身相对地面的支撑高度。",
    "enZh": "Landing gear ground clearance (m)",
    "enEffect": "Static resting height of the airframe above ground on its landing gear."
  },
  {
    "pathIncludes": "weaponslots",
    "name": "light",
    "zh": "外挂轻量化/轻型挂架标记",
    "effect": "标记该挂架武器是否属于轻型挂载配置。",
    "enZh": "Light pylon / store flag",
    "enEffect": "Marks whether this weapon slot or store is treated as a light loadout."
  },
  {
    "pathIncludes": "autopilot",
    "name": "limits",
    "zh": "自动油门输出上下限区间",
    "effect": "限制自动驾驶油门通道可调节的最小/最大油门值。",
    "enZh": "Autothrottle output limits",
    "enEffect": "Minimum and maximum throttle values allowed for the autopilot throttle channel."
  },
  {
    "pathIncludes": "lerxvapors",
    "name": "density",
    "zh": "边条拉烟水汽浓度",
    "effect": "控制高机动边条拉烟的浓密程度，纯视觉参数。",
    "enZh": "LERX vapour density",
    "enEffect": "Opacity/density of high-AoA leading-edge root extension vapour trails; purely visual."
  },
  {
    "pathIncludes": "repairparts",
    "name": "speed",
    "zh": "该部件战地维修速度倍率",
    "effect": "调大可显著缩短该履带/车轮/模块受损后的维修耗时。",
    "enZh": "Field repair speed multiplier",
    "enEffect": "Repair speed multiplier for this damaged track, wheel or module; raising it shortens repair time."
  },
  {
    "pathIncludes": "countermeasures",
    "name": "node",
    "zh": "干扰弹/定向红外干扰发射口节点",
    "effect": "绑定热诱弹、箔条或 DIRCM 激光干扰器的 3D 发射节点。",
    "enZh": "Countermeasure emitter 3D node",
    "enEffect": "3D model emitter node for flares, chaff or DIRCM jammers."
  },
  {
    "pathIncludes": "multifunctiondisplays",
    "name": "scale",
    "zh": "座舱 MFD 屏幕内容缩放比例",
    "effect": "调整多功能显示屏界面文字与图表的缩放大小。",
    "enZh": "MFD content scale",
    "enEffect": "Display scale factor for text and symbology on the cockpit MFD."
  },
  {
    "pathIncludes": "cockpit",
    "name": "size",
    "zh": "座舱数字仪表/提示区尺寸",
    "effect": "定义座舱内数字钟或仪表提示框的显示尺寸。",
    "enZh": "Cockpit digital display size",
    "enEffect": "Display size of a cockpit digital clock or indicator area."
  },
  {
    "pathIncludes": "physsys",
    "name": "parent",
    "zh": "物理骨骼挂接父节点名",
    "effect": "指定该悬挂/天线物理节点的上级父骨骼，保持默认。",
    "enZh": "Physics bone parent node",
    "enEffect": "Parent skeleton node that this suspension or antenna bone attaches to; keep default."
  },
  {
    "pathIncludes": "physsys",
    "name": "occurence",
    "zh": "物理骨骼匹配出现序号",
    "effect": "当存在多个同名子节点时指定绑定第几个节点。",
    "enZh": "Physics bone occurrence index",
    "enEffect": "Selects which matching node to bind when multiple child nodes share a name."
  },
  {
    "pathIncludes": "physsys",
    "name": "point",
    "zh": "物理约束关联质点名",
    "effect": "指定物理连杆约束所连接的目标质点名称。",
    "enZh": "Physics constraint anchor point",
    "enEffect": "Target mass-point name connected by this physics linkage constraint."
  },
  {
    "pathIncludes": "hassweepcontrolmode",
    "name": "manual",
    "zh": "支持手动调节机翼后掠角",
    "effect": "设为 true 允许玩家在空战中手动自由控制可变后掠翼。",
    "enZh": "Manual wing-sweep control",
    "enEffect": "If true, allows the pilot to adjust variable wing sweep manually in flight."
  },
  {
    "pathIncludes": "hassweepcontrolmode",
    "name": "semiauto",
    "zh": "支持半自动机翼后掠控制",
    "effect": "允许结合自动与手动后掠翼控制模式。",
    "enZh": "Semi-automatic wing-sweep control",
    "enEffect": "Enables combined automatic and manual variable wing-sweep control."
  },
  {
    "pathIncludes": "hassweepcontrolmode",
    "name": "auto",
    "zh": "支持自动按马赫数调节后掠角",
    "effect": "设为 true 启用按飞行速度自动调节机翼后掠角。",
    "enZh": "Automatic Mach wing-sweep control",
    "enEffect": "If true, adjusts variable wing sweep automatically according to Mach number."
  },
  {
    "pathIncludes": "bailout",
    "name": "minheight",
    "zh": "允许跳伞/弹射最低高度 (m)",
    "effect": "低于该高度禁止跳伞；设为 0 可支持零高度弹射。",
    "enZh": "Min bailout / ejection altitude (m)",
    "enEffect": "Minimum height above ground for bailout; 0 enables zero-altitude ejection."
  },
  {
    "pathIncludes": "bailout",
    "name": "minspeed",
    "zh": "允许跳伞/弹射最低空速 (km/h)",
    "effect": "设为 0 支持地面零速度弹射。",
    "enZh": "Min bailout / ejection speed (km/h)",
    "enEffect": "Minimum airspeed for bailout; 0 enables zero-speed ground ejection."
  },
  {
    "pathIncludes": "afterburner",
    "name": "minheight",
    "zh": "加力尾焰最小高度范围",
    "effect": "控制体积加力尾焰的最小视觉尺度，纯外观参数。",
    "enZh": "Afterburner plume min length",
    "enEffect": "Minimum visual scale of the volumetric afterburner flame; purely visual."
  },
  {
    "pathIncludes": "fueldumpingsettings",
    "name": "minspeed",
    "zh": "空中放油最低参考速度",
    "effect": "放油雾化特效生效的最低空速。",
    "enZh": "Fuel-dump min reference speed",
    "enEffect": "Minimum airspeed at which the fuel-dumping vapour effect activates."
  },
  {
    "pathIncludes": "cockpit/devices",
    "name": "pedals",
    "zh": "座舱方向舵脚蹬行程",
    "effect": "绑定座舱脚蹬随方向舵偏转的动画范围。",
    "enZh": "Cockpit rudder pedal range",
    "enEffect": "Animation deflection range for cockpit rudder pedals."
  },
  {
    "pathIncludes": "commonweapons",
    "name": "light",
    "zh": "武器开火触发炮口动态光照",
    "effect": "控制该武器射击时是否照亮周边车体/地面，纯视觉参数。",
    "enZh": "Muzzle-flash dynamic light",
    "enEffect": "Whether firing this weapon casts dynamic muzzle-flash light; purely visual."
  },
  {
    "pathIncludes": "damagepartstofmpartsmap",
    "name": "dm",
    "zh": "映射源内构毁伤节点 (DM)",
    "effect": "指定该气动部位关联哪些内构毁伤节点，受损将影响气动性能。",
    "enZh": "Source damage node (DM)",
    "enEffect": "Internal DM nodes whose damage degrades the mapped aerodynamic FM part."
  },
  {
    "pathIncludes": "damagepartstofmpartsmap",
    "name": "fm",
    "zh": "映射目标气动模型部件名",
    "effect": "指定内构受损后对应扣减气动性能的 FM 部件名。",
    "enZh": "Target flight-model part (FM)",
    "enEffect": "Aerodynamic FM surface whose performance is reduced when the mapped DM node takes damage."
  },
  {
    "pathIncludes": "commanderview",
    "name": "optics",
    "zh": "车长周视镜光学分划样式",
    "effect": "指定车长瞄具视角使用的瞄准分划板预设。",
    "enZh": "Commander sight reticle preset",
    "enEffect": "Optical reticle preset used in the commander panoramic sight view."
  },
  {
    "pathIncludes": "bailout",
    "name": "part",
    "zh": "弹射联动座椅/舱盖部件名",
    "effect": "绑定跳伞弹射时依次弹出的座椅或舱盖部件。",
    "enZh": "Bailout ejected seat / canopy part",
    "enEffect": "Seat or canopy 3D part ejected in sequence during bailout."
  },
  {
    "pathIncludes": "modifications",
    "name": "group",
    "zh": "改装件互斥/关联分组名",
    "effect": "将同类或互斥改装件归入同一逻辑分组。",
    "enZh": "Modification group name",
    "enEffect": "Logical group name for related or mutually exclusive modifications."
  },
  {
    "pathIncludes": "autotune",
    "name": "maxheight",
    "zh": "自动配平最高参考海拔 (m)",
    "effect": "飞控自动调参覆盖的海拔高度上限。",
    "enZh": "Autotune max reference altitude (m)",
    "enEffect": "Upper altitude bound covered by flight-control autotune."
  },
  {
    "pathIncludes": "afterburner",
    "name": "maxheight",
    "zh": "加力尾焰最大视觉长度",
    "effect": "控制体积加力火焰的最大延伸长度，纯视觉参数。",
    "enZh": "Afterburner plume max length",
    "enEffect": "Maximum visual extension length of the volumetric afterburner flame; purely visual."
  },
  {
    "pathIncludes": "gunstabilizer",
    "name": "forceenabled",
    "zh": "强制默认开启稳定器",
    "effect": "设为 true 使该武器稳定器始终强制处于激活状态。",
    "enZh": "Force stabilizer always enabled",
    "enEffect": "If true, keeps this weapon stabilizer permanently active."
  },
  {
    "pathIncludes": "warhead",
    "name": "damage",
    "zh": "战斗部破甲/爆炸基础伤害",
    "effect": "调大可直接提升该战斗部命中后的基础毁伤威力。",
    "enZh": "Warhead base damage",
    "enEffect": "Base shaped-charge or blast damage dealt on impact; raising it increases lethality."
  },
  {
    "pathIncludes": "splashfirefx",
    "name": "damage",
    "zh": "溅射起火特效触发伤害阈值",
    "effect": "命中伤害达到此值时播放溅射火焰特效，纯视觉参数。",
    "enZh": "Splash-fire FX damage threshold",
    "enEffect": "Hit damage threshold to play splash-fire particle effects; purely visual."
  },
  {
    "pathIncludes": "splashfirefx",
    "name": "probability",
    "zh": "溅射起火特效播放概率",
    "effect": "控制命中后播放溅射火焰特效的概率，纯视觉参数。",
    "enZh": "Splash-fire FX probability",
    "enEffect": "Probability of playing the splash-fire particle effect on hit; purely visual."
  },
  {
    "pathIncludes": "attach",
    "name": "gunner1",
    "zh": "1 号机枪手/炮手外观模型",
    "effect": "指定武器位渲染的乘员 3D 外观模型。",
    "enZh": "Gunner 1 3D model preset",
    "enEffect": "3D crew model preset rendered at gunner station 1."
  },
  {
    "pathIncludes": "trackfakewheels",
    "name": "pos",
    "zh": "物理履带虚拟支撑轮坐标",
    "effect": "用于辅助物理履带贴合车轮弧线的虚拟圆心坐标，纯视觉参数。",
    "enZh": "Track helper-wheel position",
    "enEffect": "Virtual roller centre guiding physical track curvature around roadwheels; purely visual."
  },
  {
    "pathIncludes": "ammostowages",
    "name": "elevator",
    "zh": "关联扬弹机毁伤节点 (DM)",
    "effect": "舰艇炮塔对应的扬弹机内构节点，受损将大幅拖慢装填。",
    "enZh": "Ammo hoist damage node (DM)",
    "enEffect": "Ship turret ammunition elevator DM node; damaging it severely slows reload."
  },
  {
    "pathIncludes": "collisions",
    "name": "fx",
    "zh": "弹丸命中材质视觉特效名",
    "effect": "定义炮弹击中泥土/岩石/钢板/木头等不同材质时播放的爆炸或碎屑特效，纯视觉参数。",
    "enZh": "Material impact visual FX",
    "enEffect": "Explosion or debris effect played when hitting dirt, rock, steel or wood; purely visual."
  },
  {
    "pathIncludes": "bullet",
    "name": "speed",
    "zh": "炮弹/弹丸炮口初速 (m/s)",
    "effect": "调大直接让弹道更平直、提前量更小，并按德马尔公式大幅提升动能穿深。",
    "enZh": "Shell muzzle velocity (m/s)",
    "enEffect": "Initial projectile speed; raising it flattens trajectory, reduces lead and increases De Marre penetration."
  },
  {
    "pathIncludes": "bullet",
    "name": "damagetype",
    "zh": "弹丸毁伤判定类型",
    "effect": "定义该伤害分支属于超压 (pressure)、破片 (shatter) 还是聚能射流 (cumulative)。",
    "enZh": "Projectile damage type",
    "enEffect": "Specifies whether this damage branch uses pressure, shatter, or cumulative jet mechanics."
  },
  {
    "pathIncludes": "stabilityricochetmodifier",
    "name": "mod1",
    "zh": "弹丸稳定跳弹修正点 1 [角度, 系数]",
    "effect": "定义小入射角下的跳弹概率修正。",
    "enZh": "Stability ricochet point 1 [angle, factor]",
    "enEffect": "Ricochet probability modifier at shallow impact angles."
  },
  {
    "pathIncludes": "stabilityricochetmodifier",
    "name": "mod2",
    "zh": "弹丸稳定跳弹修正点 2 [角度, 系数]",
    "effect": "定义中入射角下的跳弹概率修正。",
    "enZh": "Stability ricochet point 2 [angle, factor]",
    "enEffect": "Ricochet probability modifier at medium impact angles."
  },
  {
    "pathIncludes": "stabilityricochetmodifier",
    "name": "mod3",
    "zh": "弹丸稳定跳弹修正点 3 [角度, 系数]",
    "effect": "定义大入射角下的跳弹概率修正。",
    "enZh": "Stability ricochet point 3 [angle, factor]",
    "enEffect": "Ricochet probability modifier at steep impact angles."
  },
  {
    "pathIncludes": "rocket/guidance",
    "name": "altitude",
    "zh": "导弹发射包线标定海拔 (m)",
    "effect": "该张导弹射程/截击表对应的参考海拔高度。",
    "enZh": "Missile launch-envelope altitude (m)",
    "enEffect": "Reference altitude for this missile range/engagement table."
  },
  {
    "pathIncludes": "rocket",
    "name": "maxspeed",
    "zh": "导弹最大飞行速度 (m/s)",
    "effect": "调大可提升导弹末段极速与追击能力。",
    "enZh": "Missile max flight speed (m/s)",
    "enEffect": "Maximum velocity cap of the missile; raising it improves terminal speed and pursuit."
  },
  {
    "pathIncludes": "rocket",
    "name": "time",
    "zh": "导弹爆炸烟雾持续时间 (s)",
    "effect": "控制弹头引爆后烟雾特效保留时长，纯视觉参数。",
    "enZh": "Missile explosion smoke duration (s)",
    "enEffect": "How long explosion smoke lingers after warhead detonation; purely visual."
  },
  {
    "pathIncludes": "bullet/damageeffects",
    "name": "destruction",
    "zh": "弹头引爆即彻底摧毁权重",
    "effect": "导弹/弹丸命中后触发毁灭性破坏的权重。",
    "enZh": "Catastrophic destruction weight",
    "enEffect": "Probability weight of triggering catastrophic destruction on impact."
  },
  {
    "pathIncludes": "flaps",
    "name": "presents",
    "zh": "该襟翼档位启用开关",
    "effect": "设为 true 可为原本缺少战斗/起飞襟翼的飞机启用该襟翼档位。",
    "enZh": "Flap notch enabled flag",
    "enEffect": "If true, enables this combat/takeoff/landing flap position on the aircraft."
  },
  {
    "pathIncludes": "transiver",
    "name": "power",
    "zh": "雷达发射机功率 (W)",
    "effect": "调大可显著提升雷达的最大探测距离与锁定距离。",
    "enZh": "Radar transmitter power (W)",
    "enEffect": "Radar transmitter power (W); raising it increases detection and lock-on range."
  },
  {
    "pathIncludes": "illumination",
    "name": "power",
    "zh": "照射雷达发射功率 (W)",
    "effect": "调大可提高半主动雷达导弹（SARH）的照射引导距离与抗干扰能力。",
    "enZh": "CW illuminator power (W)",
    "enEffect": "Transmit power of the SARH missile illuminator; raising it extends guidance range."
  },
  {
    "pathIncludes": "ircm",
    "name": "power",
    "zh": "红外干扰机发射功率",
    "effect": "调大可增强光电/红外干扰机对来袭红外导弹的偏转干扰能力。",
    "enZh": "IRCM jammer power",
    "enEffect": "Output power of the infrared countermeasure jammer against incoming IR missiles."
  },
  {
    "pathIncludes": "proximityfuse",
    "name": "radius",
    "zh": "近炸引信触发半径 (m)",
    "effect": "调大可增大导弹或防空炮弹近炸引信的触发范围，更容易在目标附近引爆。",
    "enZh": "Proximity fuze trigger radius (m)",
    "enEffect": "Trigger radius of the proximity fuze; raising it makes airburst detonation easier."
  },
  {
    "pathIncludes": "explosive",
    "name": "radius",
    "zh": "高爆杀伤半径 (m)",
    "effect": "调大可扩大弹头高爆冲击波与杀伤覆盖半径。",
    "enZh": "HE blast kill radius (m)",
    "enEffect": "High-explosive blast and fragmentation kill radius of the warhead."
  },
  {
    "pathIncludes": "smoke",
    "name": "radius",
    "zh": "爆炸烟雾半径 (m)",
    "effect": "控制爆炸后烟雾粒子扩散半径，纯视觉特效参数。",
    "enZh": "Explosion smoke radius (m)",
    "enEffect": "Spread radius of post-detonation smoke particles; purely visual."
  },
  {
    "pathIncludes": "propeller",
    "name": "radius",
    "zh": "螺旋桨/旋翼半径 (m)",
    "effect": "定义桨盘半径，直接影响旋翼升力与桨尖速度。",
    "enZh": "Propeller / rotor disc radius (m)",
    "enEffect": "Blade disc radius affecting thrust/lift and blade tip speed."
  },
  {
    "pathIncludes": "rotor",
    "name": "radius",
    "zh": "旋翼半径 (m)",
    "effect": "定义直升机旋翼旋转半径，直接影响升力与机动特性。",
    "enZh": "Helicopter rotor radius (m)",
    "enEffect": "Radius of the helicopter rotor affecting lift and flight handling."
  },
  {
    "pathIncludes": "seeker",
    "name": "rangemax",
    "zh": "导引头最大锁定距离 (m)",
    "effect": "调大可让导弹导引头在更远距离截获并锁定目标。",
    "enZh": "Seeker max lock-on range (m)",
    "enEffect": "Maximum distance at which the missile seeker can acquire and lock targets."
  },
  {
    "pathIncludes": "transiver",
    "name": "rangemax",
    "zh": "雷达最大探测距离 (m)",
    "effect": "调大可提高该雷达发射机/通道的最大探测与作用距离。",
    "enZh": "Radar transceiver max range (m)",
    "enEffect": "Maximum detection and operating range cap of this radar transceiver channel."
  },
  {
    "pathIncludes": "signals",
    "name": "rangemax",
    "zh": "雷达信号最大作用距离 (m)",
    "effect": "调大可提高该信号波形模式下的最远探测或跟踪距离。",
    "enZh": "Radar signal max range (m)",
    "enEffect": "Maximum detection or tracking range for this radar signal waveform mode."
  },
  {
    "pathIncludes": "aerodynamics",
    "name": "angle",
    "zh": "翼面安装角 / 偏转角 (°)",
    "effect": "调整该气动翼面或舵面的几何安装角或最大偏转角。",
    "enZh": "Aerodynamic surface incidence / deflection (°)",
    "enEffect": "Geometric incidence or maximum deflection angle of this aerodynamic surface."
  },
  {
    "pathIncludes": "flaps",
    "name": "angle",
    "zh": "襟翼偏转角 (°)",
    "effect": "调整襟翼下偏角度，影响升力增量与诱导阻力。",
    "enZh": "Flap deflection angle (°)",
    "enEffect": "Downward deflection angle of the flaps, affecting added lift and induced drag."
  },
  {
    "domains": ["weapon"],
    "pathIncludes": "sabot",
    "name": "demarrePenetrationK",
    "zh": "脱落弹托（外壳）德马尔穿深系数",
    "effect": "仅作用于 APFSDS 脱离的弹托外壳，改钢针真正穿深请改 bullet/damage/kinetic 下的 lanzOdermattWorkingLength。",
    "enZh": "Discarding sabot petal De Marre K",
    "enEffect": "Applies only to the discarded sabot petals of APFSDS; edit lanzOdermattWorkingLength under bullet/damage/kinetic for the penetrator."
  },
  {
    "domains": ["weapon"],
    "pathIncludes": "sabot",
    "name": "demarreSpeedPow",
    "zh": "脱落弹托（外壳）德马尔速度指数",
    "effect": "仅作用于 APFSDS 脱离的弹托外壳，不影响真正穿甲弹芯穿深。",
    "enZh": "Discarding sabot petal De Marre speed exponent",
    "enEffect": "Applies only to discarded sabot petals, not the APFSDS penetrator core."
  },
  {
    "domains": ["weapon"],
    "pathIncludes": "sabot",
    "name": "demarreMassPow",
    "zh": "脱落弹托（外壳）德马尔弹重指数",
    "effect": "仅作用于 APFSDS 脱离的弹托外壳，不影响真正穿甲弹芯穿深。",
    "enZh": "Discarding sabot petal De Marre mass exponent",
    "enEffect": "Applies only to discarded sabot petals, not the APFSDS penetrator core."
  },
  {
    "domains": ["weapon"],
    "pathIncludes": "sabot",
    "name": "demarreCaliberPow",
    "zh": "脱落弹托（外壳）德马尔口径指数",
    "effect": "仅作用于 APFSDS 脱离的弹托外壳，不影响真正穿甲弹芯穿深。",
    "enZh": "Discarding sabot petal De Marre caliber exponent",
    "enEffect": "Applies only to discarded sabot petals, not the APFSDS penetrator core."
  }
];

export const PRIORITY_PARAM_NAMES: readonly string[] = [
  "horsePowers",
  "maxRPM",
  "minRPM",
  "ThrustMax",
  "ThrustMax0",
  "AfterburnerThrustMax",
  "Power",
  "mainGearRatio",
  "sideGearRatio",
  "driveGearRadius",
  "ratio",
  "neutralGearRatio",
  "maxBrakeForce",
  "Empty",
  "Fuel",
  "TakeOff",
  "CenterOfGravity",
  "mass",
  "fricFrontal",
  "fricSideLin",
  "fricSideRot",
  "shipDamageControlCoeff",
  "pressureDamageMult",
  "detonateProb",
  "reloadTime",
  "shotFreq",
  "bullets",
  "speedYaw",
  "speedPitch",
  "yaw",
  "pitch",
  "hasVertical",
  "hasHorizontal",
  "horizontalSpeedLimit",
  "verticalSpeedLimit",
  "replenishmentTime",
  "replenishmentDelay",
  "lanzOdermattWorkingLength",
  "lanzOdermattDensity",
  "fatalExplosion",
  "fatalFire",
  "backupManualLoading",
  "zoomInFov",
  "zoomOutFov",
  "sightFov",
  "resolution",
  "Vne",
  "VneMach",
  "CritGLoad",
  "MaxSpeedNearGround",
  "MaxSpeedAtAltitude",
  "WingArea",
  "CdMin",
  "armorThickness",
  "hp",
  "rank",
  "value",
  "reqExp",
  "costGold",
  "expMul",
  "economicRankArcade",
  "economicRankHistorical",
  "economicRankSimulation",
  "rewardMulArcade",
  "rewardMulHistorical",
  "rewardMulSimulation",
  "repairCostArcade",
  "repairCostHistorical",
  "repairCostSimulation",
  "trainCost",
  "train2Cost",
  "train3Cost_gold",
  "freeRepairs"
];
