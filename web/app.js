const API_BASE = '/mods/jiabailisan.vehicle-editor/api';

function ownLookup(obj, key) {
  return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

const DOMAIN_LABELS = {
  ground: ['地面载具', 'Ground Vehicle'],
  aircraft: ['固定翼飞机', 'Fixed-Wing Aircraft'],
  helicopter: ['直升机', 'Helicopter'],
  naval: ['水面载具', 'Naval Vessel'],
  weapon: ['武器 / 弹药', 'Weapon / Ordnance'],
  sensor: ['雷达 / 传感器', 'Radar / Sensor'],
  infantry_weapon: ['步兵枪械 / 弹药', 'Infantry Weapon / Ammunition'],
  infantry_unit: ['步兵单位', 'Infantry Unit'],
};

const PARAM_META_LOWER = Object.create(null);
for (const [k, v] of Object.entries(PARAM_META_EXACT)) {
  PARAM_META_LOWER[k.toLowerCase()] = v;
}
const DOMAIN_META_LOWER = Object.create(null);
for (const [dom, dict] of Object.entries(DOMAIN_PARAM_META)) {
  const map = Object.create(null);
  for (const [k, v] of Object.entries(dict)) {
    map[k.toLowerCase()] = v;
  }
  DOMAIN_META_LOWER[dom] = map;
}
const DOMAIN_META_EN_LOWER = Object.create(null);
for (const [dom, dict] of Object.entries(DOMAIN_PARAM_META_EN)) {
  const map = Object.create(null);
  for (const [k, v] of Object.entries(dict)) {
    map[k.toLowerCase()] = v;
  }
  DOMAIN_META_EN_LOWER[dom] = map;
}

// Pre-indexed L1 context rules by lower-cased parameter name (O(1) bucket lookup instead of scanning 435+ rules).
const CONTEXT_RULES_BY_NAME = new Map();
if (typeof CONTEXT_PARAM_META !== 'undefined' && Array.isArray(CONTEXT_PARAM_META)) {
  for (const rule of CONTEXT_PARAM_META) {
    const key = String(rule.name || '').toLowerCase();
    const compiled = {
      rule,
      domains: rule.domains && rule.domains.length > 0 ? rule.domains : null,
      pathLower: String(rule.pathIncludes || '').toLowerCase(),
    };
    let bucket = CONTEXT_RULES_BY_NAME.get(key);
    if (!bucket) { bucket = []; CONTEXT_RULES_BY_NAME.set(key, bucket); }
    bucket.push(compiled);
  }
}

// Pre-compiled regex tables for describeGlobalFamily (compiled once instead of ~90 RegExp per param).
const COMPILED_GLOBAL_FAMILY_FAM = typeof GLOBAL_FAMILY_FAM !== 'undefined'
  ? GLOBAL_FAMILY_FAM.map(([re, zhF, enF]) => [new RegExp(re), zhF, enF])
  : [];
const COMPILED_GLOBAL_FAMILY_KW = typeof GLOBAL_FAMILY_KW !== 'undefined'
  ? GLOBAL_FAMILY_KW.map(([re, zhK, enK]) => [new RegExp(re), zhK, enK])
  : [];

/** The keyed object block that holds a parameter (e.g. `gun_mods__slots:object/scope:object` → `scope`). */
function pathSlotName(pathStr) {
  const segs = String(pathStr || '').split('/');
  const leaf = segs[segs.length - 1] || '';
  return leaf.replace(/:object.*$/i, '').replace(/:.*$/, '');
}

/** `item__id:i` -> `item__id`; BLK paths append the value type after a colon. */
function blkSegmentName(seg) {
  return String(seg || '').replace(/:object.*$/i, '').replace(/:.*$/, '');
}

// Data identifiers (template names, resource paths, ids, dynamic keyed blocks) are labelled as
// such instead of being described as tunable parameters. Coverage counts them separately.
const ENUM_PARAM_NAMES = new Set([
  'subclass', 'modclass', 'unitclass', 'unitmovetype', 'spawntype',
  'atgmvisibilitytype', 'aamguidancetype', 'guidedbombvisibilitytype', 'visibilitytype',
]);
const DATA_ID_NAMES = new Set([
  'ecstemplate', 'unit__classname', 'unit_crew__template', 'inventoryitemecstemplate',
  'reqmodification', 'prevmodification', 'tutorialmission', 'tutorialmissionweapon',
  'image', 'icon', 'customclassico', 'customimage', 'customtooltipimage', 'supportunitclass',
  'supportunittag', 'offscheckrightnode', 'helmetprotectiontemplate', 'bodyprotectiontemplate', 'commonskinpreset',
  'armordefaultlangid', 'armordefaulticon', 'model', 'stat_name', 'selweaponvar', 'commonweaponimage',
  'weaponupgrade1', 'weaponupgrade2', 'weaponupgrade3', 'country',
  'blk', 'path', 'name',
]);
const DATA_ID_PATH = /(sum_weapons|bannedweaponpreset|dependentweaponpreset|gun_mods__slots|inventory__itemcreatetemplates|human_equipment__weartemplates|weaponpresets?|custom_presets|weaponslot\[\d+\]\/weaponpreset)/i;
// Cockpit gauge fields repeat as <base><index>[_hour|_min|_10k]. Only these known bases are
// normalised, and only under cockpit/devices for aircraft/helicopter; the suffix is kept visible
// and is never turned into a unit conversion without evidence.
const INSTRUMENT_BASE_ZH = {
  rpm: '转速', altitude: '高度', head_temperature: '气缸头温度', fuel_consume: '燃料消耗',
  throttle: '油门', manifold_pressure: '进气压力', oil_temperature: '机油温度',
  water_temperature: '水温', oil_pressure: '机油压力', fuel_pressure: '燃油压力', fuel: '燃油量',
  ammo_counter: '弹药计数', clock_hour: '时钟小时', clock_min: '时钟分钟', clock_sec: '时钟秒',
  aoa_indexer: '迎角指示器',
  mach: '马赫', radio_altitude: '无线电高度', carb_temperature: '化油器温度',
  aviahorizon_pitch: '姿态仪俯仰', aviahorizon_roll: '姿态仪滚转',
  weapon_lock_lamp_flags: '武器锁定指示灯', speed: '速度',
};
const INSTRUMENT_BASE_EN = {
  rpm: 'RPM', altitude: 'altitude', head_temperature: 'cylinder-head temperature',
  fuel_consume: 'fuel consumption', throttle: 'throttle', manifold_pressure: 'manifold pressure',
  oil_temperature: 'oil temperature', water_temperature: 'water temperature',
  oil_pressure: 'oil pressure', fuel_pressure: 'fuel pressure', fuel: 'fuel quantity',
  ammo_counter: 'ammo counter', clock_hour: 'clock hour', clock_min: 'clock minute',
  clock_sec: 'clock second', aoa_indexer: 'AoA indexer',
  mach: 'Mach', radio_altitude: 'radio altitude', carb_temperature: 'carburetor temperature',
  aviahorizon_pitch: 'attitude-indicator pitch', aviahorizon_roll: 'attitude-indicator roll',
  weapon_lock_lamp_flags: 'weapon-lock indicator lamps', speed: 'speed',
};
function matchInstrumentSuffix(name) {
  const raw = String(name || '');
  const m = /^([a-z_]+?)([0-9]+)(?:_(hour|min|10k))?$/i.exec(raw);
  if (m) {
    const base = m[1].toLowerCase().replace(/_+$/, '');
    if (ownLookup(INSTRUMENT_BASE_ZH, base)) return { base, index: m[2], suffix: m[3] ? m[3].toLowerCase() : '' };
  }
  const m2 = /^([a-z_]+?)(?:_(hour|min|10k))?$/i.exec(raw);
  if (m2) {
    const base = m2[1].toLowerCase().replace(/_+$/, '');
    if (ownLookup(INSTRUMENT_BASE_ZH, base)) return { base, index: '', suffix: m2[2] ? m2[2].toLowerCase() : '' };
  }
  return null;
}
function isDataIdentifierParam(name, pathStr) {
  const n = String(name || '').toLowerCase();
  if (ENUM_PARAM_NAMES.has(n)) return false;
  if (n === 'weaponmask') return false;
  if (DATA_ID_NAMES.has(n)) return true;
  return DATA_ID_PATH.test(String(pathStr || ''));
}

/** First name-agnostic path rule of a domain that matches, or null. */
function matchPathRule(domain, pathStr) {
  const rules = ownLookup(DOMAIN_PATH_RULES, domain);
  if (!rules || rules.length === 0) return null;
  const pl = String(pathStr || '').toLowerCase();
  for (const rule of rules) {
    for (const inc of rule.pathIncludes || []) {
      if (pl.includes(String(inc).toLowerCase())) return rule;
    }
  }
  return null;
}

function fillPathRule(text, name, pathStr) {
  return String(text || '').split('{name}').join(String(name || '')).split('{slot}').join(pathSlotName(pathStr));
}

const DOMAIN_TOKEN_ZH = {
  sensor: { track: '跟踪', lock: '锁定', search: '搜索', launch: '发射', wing: '波束', turret: '天线', range: '探测距离' },
  weapon: { wing: '弹翼', track: '追踪', turret: '发射架' },
  aircraft: { turret: '转塔/云台', track: '追踪' },
  helicopter: { turret: '转塔/云台', track: '追踪' },
  naval: { track: '追踪' },
};

const TOKEN_ZH = {
  max: '最大', min: '最小', hor: '水平', ver: '垂直', fwd: '前进', rev: '倒车',
  left: '左', right: '右', up: '上', down: '下', front: '前', rear: '后', back: '后', side: '侧向',
  near: '近距', mid: '中距', far: '远距',
  arcade: '街机', historical: '历史', simulation: '全真',
  gunner: '炮手', commander: '车长', loader: '装填手', driver: '驾驶员', crew: '乘员',
  turret: '炮塔', gun: '火炮', cannon: '主炮', weapon: '武器', barrel: '炮管', breech: '炮闩',
  drive: '驱动机构', stabilizer: '稳定器', stab: '稳定器', recoil: '后坐',
  dm: '毁伤节点(DM)', dp: '毁伤部位(DP)', node: '模型节点', part: '部件',
  engine: '发动机', power: '功率', horsepower: '马力', horsepowers: '马力', rpm: '转速', torque: '扭矩',
  thrust: '推力', afterburner: '加力', fuel: '燃油', oil: '机油', water: '冷却水',
  gear: '齿轮/档位', ratio: '齿比', clutch: '离合器', brake: '制动', steer: '转向', steering: '转向',
  mass: '质量', empty: '空重', weight: '重量', inertia: '转动惯量', gravity: '重心',
  track: '履带', tracks: '履带', wheel: '车轮', suspension: '悬挂', spring: '弹簧', damp: '阻尼', damping: '阻尼', stiffness: '刚度', fric: '摩擦', friction: '摩擦',
  ammo: '弹药', shell: '炮弹', shells: '炮弹', bullet: '子弹', bullets: '备弹', reload: '装填', replenish: '补弹', replenishment: '补弹',
  autoload: '自动装弹', autoloader: '自动装弹机', salvo: '齐射', shot: '射击', freq: '频率',
  armor: '装甲', thickness: '厚度', hp: '生命值', shatter: '破片', ricochet: '跳弹', expl: '殉爆', explosion: '殉爆', explosive: '高爆',
  damage: '损伤', dmg: '损伤', fire: '起火', smoke: '烟雾', pressure: '超压', fatal: '致命',
  sight: '瞄具', optic: '光学观瞄', zoom: '倍率', fov: '视野角', night: '夜视', thermal: '热成像', vision: '视觉',
  radar: '雷达', laser: '激光', rangefinder: '测距仪', rwr: '雷达告警', ircm: '红外干扰', lws: '激光告警',
  wing: '机翼', flap: '襟翼', flaps: '襟翼', rudder: '舵面', aileron: '副翼', elevator: '升降舵', elevators: '升降舵',
  rotor: '旋翼', prop: '螺旋桨', propeller: '螺旋桨', airbrake: '减速板', mach: '马赫', gload: '过载',
  buoyancy: '浮力', torpedo: '鱼雷', pump: '抽水泵', breach: '破口',
  repair: '维修', reward: '奖励', train: '乘员组训练', cost: '费用', price: '价格', exp: '研发点', rank: '等级',
  speed: '速度', vel: '速度', velocity: '速度', accel: '加速度', decel: '减速度',
  time: '时间', delay: '延迟', timeout: '超时', interval: '间隔',
  angle: '角度', yaw: '水平角', pitch: '俯仰角', roll: '滚转角', limit: '限位', limits: '限位',
  offset: '偏移', pos: '位置', position: '位置', dir: '方向', rot: '旋转', radius: '半径', dist: '距离', distance: '距离', range: '范围',
  width: '宽度', height: '高度', length: '长度', scale: '缩放', size: '尺寸',
  mul: '倍率', mult: '倍率', coef: '系数', factor: '系数', chance: '概率', prob: '概率', count: '数量', num: '数量',
  temp: '温度', temperature: '温度', force: '作用力',
  color: '颜色', sound: '音效', fx: '特效', effect: '特效', anim: '动画', cam: '视角', camera: '视角',
  preset: '预设', blk: '配置文件', trigger: '触发组', emitter: '发射点', flash: '炮口焰',
  row: '数据行', col: '数据列', table: '映射表',
  enable: '启用', allow: '允许', has: '具备', use: '使用', is: '是否', backup: '备用', manual: '手动', auto: '自动',
  wp: '银狮', xp: '研发点', gold: '金鹰', earned: '获取', fail: '失败', win: '胜利', premium: '高账', award: '奖励',
  hud: 'HUD', marker: '标记', markers: '标记', indicator: '指示器', indicators: '指示器',
  realistic: '历史', simulator: '全真', show: '显示', draw: '绘制', hide: '隐藏', check: '检测',
  ally: '友军', allies: '友军', enemy: '敌方', friendly: '友伤', score: '积分', activity: '活跃度',
  restock: '补给', spawn: '重生', respawn: '重生', timer: '计时', period: '周期',
  start: '起始', end: '终止', head: '头部', taper: '收尖', pixel: '像素', half: '半宽',
  tex: '贴图', external: '外部', deformable: '形变', proximity: '近炸', shrapnel: '破片', mat: '材质',
  pve: 'PVE', clan: '联队', decor: '装饰', bonus: '加成', idle: '怠速', gearbox: '变速箱',
  tire: '轮胎', brakes: '制动', smoothness: '光滑度', metalness: '金属度', reflectance: '反射率',
  amplitude: '振幅', wind: '风力', dust: '尘土', dirt: '泥土', mud: '泥浆', snow: '积雪', sand: '沙地', rain: '雨滴',
  shake: '震动', sparks: '火花', viscosity: '粘滞阻力', kill: '击杀', kills: '击杀', streak: '连杀', streaks: '连杀',
  domination: '占点', human: '玩家', mission: '任务', campaign: '战役', dynamic: '动态', skirmish: '遭遇战',
  training: '教学', builder: '编辑器', session: '局数', sessions: '局数', player: '玩家', players: '玩家',
  free: '免费', reset: '重置', antibot: '防脚本', finish: '完成', unlock: '解锁', decal: '贴花',
};

function tokenizeParamName(name) {
  return String(name || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .split(/[^A-Za-z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

const WPCOST_ONLY_KEYS = new Set([
  'value', 'cost', 'rank', 'reqexp', 'costgold', 'opencostgold', 'minopencostgold',
  'expmul', 'rewardmularcade', 'rewardmulhistorical', 'rewardmulsimulation',
  'battletimeawardarcade', 'battletimeawardhistorical', 'battletimeawardsimulation',
  'repaircostarcade', 'repaircosthistorical', 'repaircostsimulation', 'freerepairs',
  'traincost', 'train2cost', 'train3cost_gold', 'train3cost_exp',
  'economicrank', 'economicrankarcade', 'economicrankhistorical', 'economicranksimulation',
  'economicranktankhistorical', 'economicranktanksimulation',
]);

const FSM_ACTION_ZH = {
  setenabled: ['启用开关', '控制是否开启该雷达或状态机模块（true 开启 / false 关闭）。'],
  setcueenabled: ['引导光标开关', '控制是否启用雷达/观瞄引导光标（true 开启 / false 关闭）。'],
  setcenterazimuth: ['扫描中心方位角 (°)', '设定该模式下雷达扫描扇区的水平中心偏转角度。'],
  setcenterelevation: ['扫描中心俯仰角 (°)', '设定该模式下雷达扫描扇区的垂直中心俯仰角度。'],
  setmodename: ['雷达模式显示名', '设定 HUD/座舱雷达界面中显示的工作模式名称键。'],
  setscanpatternset: ['扫描模式组', '切换该状态激活时使用的雷达扫描波束模式组。'],
  setscoperangeset: ['量程档位组', '切换该状态激活时雷达屏幕允许切换的量程集合。'],
  settransiver: ['发射机通道', '切换该模式下激活的雷达发射机配置。'],
  setsignal: ['信号波形模式', '切换该模式下使用的雷达信号/脉冲多普勒波形。'],
  setdistgatepos: ['距离波门位置', '设定雷达锁定/跟踪时的距离波门基准位置。'],
  setvelgatepos: ['速度波门位置', '设定多普勒速度波门的基准位置。'],
  settargetdesignationrange: ['目标指示距离范围', '设定该模式允许指示目标的距离区间。'],
  setuseweapon: ['绑定武器开关', '控制该雷达状态是否联动武器火控发射。'],
};

function humanizeParamKey(key) {
  return String(key || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const EN_CORE_EFFECTS = {
  horsepowers: 'Engine horsepower (hp); higher values improve acceleration and hill-climbing.',
  maxrpm: 'Engine maximum RPM; scales gearbox top speed and torque curve ceiling.',
  minrpm: 'Engine idle RPM.',
  empty: 'Empty vehicle mass (kg); lower mass improves power-to-weight ratio and mobility.',
  emptymass: 'Empty airframe mass (kg); lower mass improves thrust-to-weight ratio and maneuverability.',
  maxfuelmass0: 'Maximum internal fuel mass (kg).',
  thrustmax0: 'Static sea-level dry thrust (kgf); higher values increase acceleration and climb rate.',
  afterburnerboost: 'Afterburner thrust multiplier over dry thrust.',
  throttleboost: 'WEP / throttle boost multiplier.',
  vne: 'Never-exceed indicated airspeed (km/h); raising prevents structural overspeed rip.',
  vnemach: 'Never-exceed Mach number; raising prevents transonic/supersonic structural rip.',
  critoverload: 'Structural overload limit [negative, positive] in Newtons; wider bounds prevent wing rip.',
  reloadtime: 'Weapon reload time (s); lower values reload faster.',
  shotfreq: 'Weapon cyclic rate of fire (rounds/s); higher values fire faster.',
  bullets: 'Total ammunition capacity (rounds) for this weapon.',
  bulletscartridge: 'Rounds per magazine, clip, or salvo load.',
  caliber: 'Projectile / barrel caliber (m, e.g. 0.125 = 125 mm).',
  explosivemass: 'Explosive filler mass (kg TNT eq.); higher values increase blast and overpressure damage.',
  demarrepenetrationk: 'De Marre kinetic penetration coefficient; scales AP/APFSDS armor penetration.',
  armorpower: 'Armor penetration thickness (mm).',
  hp: 'Internal module hit points (HP); higher values increase survivability.',
  armorthickness: 'Armor plate thickness (mm).',
  rcs: 'Reference target radar cross-section (m²); lower values improve detection range against stealth targets.',
  period: 'Radar sweep period (s); lower values scan faster.',
  rudderarea: 'Ship rudder area (m²); larger area tightens turning radius.',
  damagecontrolcoeff: 'Naval damage control efficiency multiplier for firefighting and dewatering.',
  rank: 'Tech tree era rank (Rank I–IX).',
  reqexp: 'Research Points (RP) required to unlock this vehicle.',
  costgold: 'Golden Eagles (GE) purchase price.',
  expmul: 'Research Points (RP) reward multiplier.',
  freerepairs: 'Number of free repairs included with this vehicle.',
};

// ─── i18n-99-recovery: structural family descriptions ───────────────────────
// Shared by describeParam (zh) and describeParamEn (en) so every family entry
// carries both languages and neither side can fall back while the other is exact.
// Evidence basis: explicit blk structure (Areas/Focus/Autopilot/Aerodynamics/
// Nozzle/Gear/Mass/Propeller/APS/DamageEffects blocks) plus GUI consumers found
// in gui scripts; units stay engine-internal unless a field proves them.
function famPick(map, lang, key) {
  const e = ownLookup(map, key);
  if (!e) return null;
  return lang === 'en' ? { zh: e[2], effect: e[3] } : { zh: e[0], effect: e[1] };
}

// Flight-model passport geometry: top-level scalar fields of the flight model.
const AIRCRAFT_PASSPORT = {
  wingspan: ['翼展（m）', '机翼左右翼尖之间的距离。', 'Wingspan (m)', 'Distance between the left and right wing tips.'],
  sweptwingangle: ['后掠角（°）', '机翼后掠角。', 'Swept wing angle (°)', 'Sweep angle of the wing.'],
  wingtaperratio: ['机翼尖削比', '机翼平面形状的弦长收敛比（taper ratio）；根弦/尖弦方向待确认（引擎内部值）。', 'Wing taper ratio', 'Chord-convergence ratio of the wing planform (taper ratio); root/tip direction unconfirmed (engine value).'],
  length: ['机长（m）', '机身长度。', 'Length (m)', 'Fuselage length.'],
  stabwidth: ['平尾展长（m）', '水平尾翼的展长。', 'Stabilizer span (m)', 'Span of the horizontal stabilizer.'],
  finheight: ['垂尾高度（m）', '垂直尾翼（fin）的高度。', 'Fin height (m)', 'Height of the vertical stabilizer (fin).'],
  crew: ['乘员数', '机组成员数量。', 'Crew count', 'Number of crew members.'],
  wingangle: ['机翼安装角（°）', '机翼相对机身轴线的安装角。', 'Wing incidence angle (°)', 'Incidence angle of the wing relative to the fuselage axis.'],
  stabangle: ['平尾安装角（°）', '水平尾翼的安装角。', 'Stabilizer incidence angle (°)', 'Incidence angle of the horizontal stabilizer.'],
  keelangle: ['垂尾安装角（°）', '垂直尾翼的安装角。', 'Keel (fin) incidence angle (°)', 'Incidence angle of the vertical stabilizer.'],
  aileronangles: ['副翼偏转角范围 [°,°]', '副翼最大偏转角（p2 两点）。', 'Aileron deflection range [°,°]', 'Maximum aileron deflection (two-point p2).'],
  elevatorangles: ['升降舵偏转角范围 [°,°]', '升降舵最大偏转角（p2 两点）。', 'Elevator deflection range [°,°]', 'Maximum elevator deflection (two-point p2).'],
  rudderangles: ['方向舵偏转角范围 [°,°]', '方向舵最大偏转角（p2 两点）。', 'Rudder deflection range [°,°]', 'Maximum rudder deflection (two-point p2).'],
  vnemach: ['最大使用马赫数', '结构不超速马赫数（Vne 的马赫值）。', 'Never-exceed Mach number', 'Structural never-exceed speed expressed as a Mach number.'],
  arcaderudersensmultiplier: ['街机方向舵灵敏度倍率', '街机模式下方向舵灵敏度的倍率。', 'Arcade rudder sensitivity multiplier', 'Rudder sensitivity multiplier in arcade mode.'],
  arcaderuddersensmultiplier: ['街机方向舵灵敏度倍率', '街机模式下方向舵灵敏度的倍率。', 'Arcade rudder sensitivity multiplier', 'Rudder sensitivity multiplier in arcade mode.'],
  arcadelimitwepmultiplier: ['街机WEP限制倍率', '街机模式下WEP（战争应急功率）的限制倍率；WEP 为功率挡位而非武器。', 'Arcade WEP-limit multiplier', 'Multiplier limiting WEP (war emergency power) in arcade mode; WEP is a power setting, not a weapon.'],
  ruddersens: ['方向舵灵敏度', '方向舵操纵灵敏度系数。', 'Rudder sensitivity', 'Rudder control sensitivity coefficient.'],
  elevatorsens: ['升降舵灵敏度', '升降舵操纵灵敏度系数。', 'Elevator sensitivity', 'Elevator control sensitivity coefficient.'],
  aileronsens: ['副翼灵敏度', '副翼操纵灵敏度系数。', 'Aileron sensitivity', 'Aileron control sensitivity coefficient.'],
  elevatorsenscl: ['升降舵灵敏度（Cl 分量）', '升降舵灵敏度中升力系数相关分量（引擎内部值）。', 'Elevator sensitivity (Cl component)', 'Lift-coefficient-related elevator sensitivity component (engine value).'],
  elevonpitchanglesens: ['升降副翼俯仰角灵敏度', '升降副翼（elevon）俯仰角灵敏度。', 'Elevon pitch-angle sensitivity', 'Pitch-angle sensitivity of the elevons.'],
  maxclimbratenom: ['标称最大爬升率', '资料卡中的标称最大爬升率（引擎内部值）。', 'Nominal maximum climb rate', 'Nominal maximum climb rate (engine value).'],
  offsetformfdscreen: ['MFD 屏幕偏移 [x,y]', '用于定位 MFD 屏幕的偏移量（引擎内部值）。', 'MFD screen offset [x,y]', 'Offset pair used to position the MFD screen (engine value).'],
};

// Areas block: planform areas of the lifting and control surfaces (m²).
const AIRCRAFT_AREAS = {
  wingleftin: ['机翼左内段面积（m²）', 'Areas 块：左翼内段平面面积。', 'Left wing inner panel area (m²)', 'Planform area of the left-wing inner panel (Areas block).'],
  wingleftmid: ['机翼左中段面积（m²）', 'Areas 块：左翼中段平面面积。', 'Left wing mid panel area (m²)', 'Planform area of the left-wing mid panel (Areas block).'],
  wingleftout: ['机翼左外段面积（m²）', 'Areas 块：左翼外段平面面积。', 'Left wing outer panel area (m²)', 'Planform area of the left-wing outer panel (Areas block).'],
  wingrightin: ['机翼右内段面积（m²）', 'Areas 块：右翼内段平面面积。', 'Right wing inner panel area (m²)', 'Planform area of the right-wing inner panel (Areas block).'],
  wingrightmid: ['机翼右中段面积（m²）', 'Areas 块：右翼中段平面面积。', 'Right wing mid panel area (m²)', 'Planform area of the right-wing mid panel (Areas block).'],
  wingrightout: ['机翼右外段面积（m²）', 'Areas 块：右翼外段平面面积。', 'Right wing outer panel area (m²)', 'Planform area of the right-wing outer panel (Areas block).'],
  wingleftcut: ['机翼左段切割比例', 'Areas 块：左翼段切割（cut）比例（引擎内部值）。', 'Left wing cut ratio', 'Cut ratio of the left wing panel (engine value).'],
  wingrightcut: ['机翼右段切割比例', 'Areas 块：右翼段切割（cut）比例（引擎内部值）。', 'Right wing cut ratio', 'Cut ratio of the right wing panel (engine value).'],
  aileron: ['副翼面积（m²）', 'Areas 块：副翼平面面积。', 'Aileron area (m²)', 'Planform area of the aileron (Areas block).'],
  stabilizer: ['平尾面积（m²）', 'Areas 块：水平尾翼平面面积。', 'Stabilizer area (m²)', 'Planform area of the horizontal stabilizer (Areas block).'],
  elevator: ['升降舵面积（m²）', 'Areas 块：升降舵平面面积。', 'Elevator area (m²)', 'Planform area of the elevator (Areas block).'],
  keel: ['垂尾面积（m²）', 'Areas 块：垂直尾翼平面面积。', 'Keel (fin) area (m²)', 'Planform area of the vertical stabilizer (Areas block).'],
  rudder: ['方向舵面积（m²）', 'Areas 块：方向舵平面面积。', 'Rudder area (m²)', 'Planform area of the rudder (Areas block).'],
  fuselage: ['机身面积（m²）', 'Areas 块：机身平面面积。', 'Fuselage area (m²)', 'Planform area of the fuselage (Areas block).'],
};

// Focus block: centre-of-pressure / focus distribution of the airframe.
const AIRCRAFT_FOCUS = {
  focusoffset: ['焦点偏移', 'Focus 块：全机焦点整体偏移（引擎内部值）。', 'Focus offset', 'Overall centre-of-pressure offset of the Focus block (engine value).'],
  wingvertpos: ['机翼焦点垂向位置', 'Focus 块：机翼焦点的垂向位置（引擎内部值）。', 'Wing focus vertical position', 'Vertical position of the wing focus (engine value).'],
  alphashift: ['迎角偏移', 'Focus 块：迎角修正偏移（引擎内部值）。', 'Alpha shift', 'Angle-of-attack shift of the Focus block (engine value).'],
  flapsshift: ['襟翼焦点偏移', 'Focus 块：襟翼焦点偏移（引擎内部值）。', 'Flaps focus shift', 'Focus shift of the flaps (engine value).'],
  airbrakeshift: ['减速板焦点偏移', 'Focus 块：减速板焦点偏移（引擎内部值）。', 'Airbrakes focus shift', 'Focus shift of the airbrakes (engine value).'],
  gearshift: ['起落架焦点偏移', 'Focus 块：起落架焦点偏移（引擎内部值）。', 'Gear focus shift', 'Focus shift of the gear (engine value).'],
  gearfocusshift: ['起落架焦点偏移', 'Focus 块：起落架焦点偏移（引擎内部值）。', 'Gear focus shift', 'Focus shift of the gear (engine value).'],
  elevonfocusshift: ['升降副翼焦点偏移', 'Focus 块：升降副翼焦点偏移（引擎内部值）。', 'Elevon focus shift', 'Focus shift of the elevons (engine value).'],
  winginfocus: ['机翼内段焦点位置', 'Focus 块：机翼内段焦点沿展向的位置（引擎内部值）。', 'Wing inner focus position', 'Spanwise position of the wing inner-section focus (engine value).'],
  wingmidfocus: ['机翼中段焦点位置', 'Focus 块：机翼中段焦点沿展向的位置（引擎内部值）。', 'Wing mid focus position', 'Spanwise position of the wing mid-section focus (engine value).'],
  wingoutfocus: ['机翼外段焦点位置', 'Focus 块：机翼外段焦点沿展向的位置（引擎内部值）。', 'Wing outer focus position', 'Spanwise position of the wing outer-section focus (engine value).'],
  wingv: ['机翼 V 焦点参数', 'Focus 块：机翼 V 形焦点参数（引擎内部值）。', 'Wing V focus parameter', 'Wing V-focus parameter (engine value).'],
  leftstab: ['左平尾焦点位置 [x,y,z]', 'Focus 块：左平尾焦点坐标。', 'Left stabilizer focus [x,y,z]', 'Focus coordinates of the left stabilizer.'],
  rightstab: ['右平尾焦点位置 [x,y,z]', 'Focus 块：右平尾焦点坐标。', 'Right stabilizer focus [x,y,z]', 'Focus coordinates of the right stabilizer.'],
  vertstab: ['垂尾焦点位置 [x,y,z]', 'Focus 块：垂尾焦点坐标。', 'Vertical stabilizer focus [x,y,z]', 'Focus coordinates of the vertical stabilizer.'],
  wingvwingfocusmultiplier: ['机翼 V-机翼焦点倍率', 'Focus 块：V 形机翼焦点倍率（引擎内部值）。', 'Wing-V wing focus multiplier', 'Wing-V wing focus multiplier (engine value).'],
  sineaosmultiplier: ['正弦迎角倍率', 'Focus 块：正弦迎角倍率（引擎内部值）。', 'Sine AoA multiplier', 'Sine angle-of-attack multiplier (engine value).'],
  stabilizer: ['平尾焦点位置', 'Focus 块：平尾焦点位置（引擎内部值）。', 'Stabilizer focus position', 'Focus position of the horizontal stabilizer (engine value).'],
  keel: ['垂尾焦点位置', 'Focus 块：垂尾焦点位置（引擎内部值）。', 'Keel (fin) focus position', 'Focus position of the vertical stabilizer (engine value).'],
  rudder: ['方向舵焦点位置', 'Focus 块：方向舵焦点位置（引擎内部值）。', 'Rudder focus position', 'Focus position of the rudder (engine value).'],
  fuselage: ['机身焦点位置 [x,y,z]', 'Focus 块：机身焦点坐标。', 'Fuselage focus [x,y,z]', 'Focus coordinates of the fuselage.'],
};

// Aerodynamics: control-surface aero terms.
const AIRCRAFT_AERO = {
  aileroncd: ['副翼阻力系数', 'Aerodynamics 块：副翼偏转产生的附加阻力系数。', 'Aileron drag coefficient', 'Additional drag coefficient produced by aileron deflection.'],
  cltocmcoeff: ['Cl→Cm 转换系数', 'Aerodynamics 块：升力系数到俯仰力矩系数的转换系数（引擎内部值）。', 'Cl-to-Cm coefficient', 'Coefficient converting lift coefficient to pitching-moment coefficient (engine value).'],
  stabflowinertia: ['平尾流动惯性', 'Aerodynamics 块：平尾附面流动的惯性参数（引擎内部值）。', 'Stabilizer flow inertia', 'Flow-inertia parameter of the stabilizer (engine value).'],
  vertstabflowinertia: ['垂尾流动惯性', 'Aerodynamics 块：垂尾附面流动的惯性参数（引擎内部值）。', 'Vertical stabilizer flow inertia', 'Flow-inertia parameter of the vertical stabilizer (engine value).'],
};

// Autopilot channel parameters (channel-aware labels are built by the caller).
const AIRCRAFT_AUTOPILOT = {
  ratedeadzone: ['角速度死区', 'rate dead zone'],
  angledeadzone: ['角度死区', 'angle dead zone'],
  veldeadzone: ['速度死区', 'velocity dead zone'],
  climbdeadzone: ['爬升死区', 'climb dead zone'],
  posholdveltreshold: ['位置保持速度阈值', 'position-hold speed threshold'],
  anglelimbyraltitude: ['随无线电高度的角度限制', 'angle limit by radio altitude'],
  headingholdratetreshold: ['航向保持速率阈值', 'heading-hold rate threshold'],
  axestreshold: ['轴阈值', 'axis threshold'],
  rolllimbyraltitude: ['随无线电高度的滚转限制', 'roll limit by radio altitude'],
  pitchlimbyraltitude: ['随无线电高度的俯仰限制', 'pitch limit by radio altitude'],
  pidtas: ['PID 空速项', 'PID true-airspeed term'],
  pidalt: ['PID 高度项', 'PID altitude term'],
  altmax: ['高度保持最大高度', 'altitude-hold maximum altitude'],
  altdeadzone: ['高度保持死区', 'altitude-hold dead zone'],
  altholdclimbtreshold: ['高度保持爬升阈值', 'altitude-hold climb threshold'],
  posmax: ['位置上限', 'position limit'],
  posdeadzone: ['位置死区', 'position dead zone'],
  headingdeadzone: ['航向死区', 'heading dead zone'],
};

// Landing gear (shared by aircraft and helicopter Gear blocks).
const AIRCRAFT_GEAR = {
  centergeartype: ['中央起落架类型', '中央起落架的布局类型。', 'Centre gear type', 'Layout type of the centre landing gear.'],
  frontalspringsheight: ['前起落架弹簧高度（引擎内部值）', '前起落架弹簧的静态高度。', 'Front gear spring height (engine value)', 'Static height of the front gear spring.'],
  tailspringsheight: ['尾起落架弹簧高度（引擎内部值）', '尾起落架弹簧的静态高度。', 'Tail gear spring height (engine value)', 'Static height of the tail gear spring.'],
  frontalspringscoeff: ['前起落架弹簧系数', '前起落架弹簧刚度系数。', 'Front gear spring coefficient', 'Stiffness coefficient of the front gear spring.'],
  tailspringscoeff: ['尾起落架弹簧系数', '尾起落架弹簧刚度系数。', 'Tail gear spring coefficient', 'Stiffness coefficient of the tail gear spring.'],
  leftwheelradius: ['左机轮半径（引擎内部值）', '左起落架机轮半径。', 'Left wheel radius (engine value)', 'Radius of the left landing-gear wheel.'],
  rightwheelradius: ['右机轮半径（引擎内部值）', '右起落架机轮半径。', 'Right wheel radius (engine value)', 'Radius of the right landing-gear wheel.'],
  centerwheelradius: ['中央机轮半径（引擎内部值）', '中央起落架机轮半径。', 'Centre wheel radius (engine value)', 'Radius of the centre landing-gear wheel.'],
  wheelrestitutioncoeff: ['机轮弹性恢复系数', '机轮与地面碰撞的弹性恢复系数。', 'Wheel restitution coefficient', 'Restitution coefficient of the wheel on ground contact.'],
  distributionfactormin: ['载荷分配系数下限', '起落架载荷分配系数的下限。', 'Load distribution factor minimum', 'Lower bound of the gear load-distribution factor.'],
  distributionfactormax: ['载荷分配系数上限', '起落架载荷分配系数的上限。', 'Load distribution factor maximum', 'Upper bound of the gear load-distribution factor.'],
};

// Mass / structural limits block.
const AIRCRAFT_MASS = {
  wingcritoverload: ['机翼临界过载', 'Mass 块：机翼结构临界过载。', 'Wing critical overload', 'Critical structural overload of the wing (Mass block).'],
  minimallowfactor: ['最小载荷系数', 'Mass 块：最小载荷系数（引擎内部值）。', 'Minimal load factor', 'Minimal load factor (engine value).'],
  fuelaccumulatorflowrate: ['燃油蓄积器流量', 'Mass 块：燃油蓄积器的流量（引擎内部值）。', 'Fuel accumulator flow rate', 'Flow rate of the fuel accumulator (engine value).'],
  flapsdestructionindspeedp: ['襟翼解体表速节点 P', '襟翼展开度与对应解体表速 [展开度, km/h] 的基准节点；airlimits.nut 读取 .y 值。', 'Flap destruction speed node P', 'Base node of the flap-deployment vs. destruction-IAS pair [deployment, km/h]; airlimits.nut reads the .y value.'],
};

// Propeller / transmission / geometry block.
const AIRCRAFT_PROP = {
  engineacceleration: ['发动机加速度', 'Transmission 块：推进轴关联发动机的加速度参数。', 'Engine acceleration', 'Engine acceleration parameter bound to this transmission.'],
  propellerpitchsource0: ['螺旋桨桨距来源', 'Transmission 块：螺旋桨桨距控制来源。', 'Propeller pitch source', 'Pitch-control source of the propeller.'],
  useautopropinertia: ['自动螺旋桨惯量', 'Transmission 块：是否自动计算螺旋桨惯量。', 'Use auto propeller inertia', 'Whether propeller inertia is computed automatically.'],
  correctpropellertotransmissionlink: ['螺旋桨-传动链修正', 'Transmission 块：螺旋桨到传动链的修正开关。', 'Correct propeller-to-transmission link', 'Whether the propeller-to-transmission link is corrected.'],
  arcadeaxialairflowrange: ['街机轴向来流范围', 'PropellerType 块：街机模式轴向来流范围（引擎内部值）。', 'Arcade axial airflow range', 'Arcade-mode axial airflow range (engine value).'],
  arcadetaangairflowmin: ['街机切向来流最小值', 'PropellerType 块：街机模式切向来流最小值（引擎内部值）。', 'Arcade tangential airflow minimum', 'Arcade-mode tangential airflow minimum (engine value).'],
};

function describeAircraftFamily(p, lang) {
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const isEn = lang === 'en';

  // Resource / BLK references (fmFile, MetaPartsBlk, overheatBlk, damageParts*Blk, plain `blk`, ...).
  // Restricted to string-typed fields whose name carries Blk/File as a resource word
  // (so e.g. "profile" does not match); the value, when present, must be path-like.
  const resName = /[a-z](Blk|File)$/.test(name) || /^blk$/i.test(name);
  const resValue = p.value === undefined || (typeof p.value === 'string' && (/[/\\]/.test(p.value) || /\.(blk|bin|txt)$/i.test(p.value)));
  if (resName && p.type === 'string' && resValue) {
    return isEn
      ? { zh: 'Related resource (BLK / file)', effect: 'This field references a BLK or resource file; the value is a resource name or path.' }
      : { zh: '关联资源（BLK／文件）', effect: '该字段引用一个 BLK 或资源文件；值为资源名或路径。' };
  }

  // Passport geometry and top-level scalars (no block path).
  if (pathStr === '') {
    const r = famPick(AIRCRAFT_PASSPORT, lang, lower);
    if (r) return r;
    if (/^gearsinkrange/i.test(lower)) {
      const which = lower === 'gearsinkrangelr' ? 'L/R' : (lower === 'gearsinkrangec' ? 'C' : (lower === 'gearsinkrange2c' ? '2C' : ''));
      const suffix = which ? ' ' + which : '';
      return isEn
        ? { zh: 'Gear sink range' + suffix, effect: 'Landing-gear sink (compression stroke) range' + suffix + ' (engine value, unit unconfirmed).' }
        : { zh: '起落架沉程范围' + suffix, effect: '起落架沉程（压缩行程）范围' + suffix + '（引擎内部值，单位待确认）。' };
    }
  }

  // Areas block: planform areas of the lifting/control surfaces.
  if (pathLower.includes('areas')) {
    const r = famPick(AIRCRAFT_AREAS, lang, lower);
    if (r) return r;
  }

  // Focus block: centre-of-pressure / focus distribution.
  if (pathLower.includes('focus')) {
    const r = famPick(AIRCRAFT_FOCUS, lang, lower);
    if (r) return r;
  }

  // Aerodynamics: control-surface aero terms, 2D multiplier tables, sweep, arcade sensitivity.
  if (pathLower.includes('aerodynamics')) {
    const ang2d = /^anglesmultiplier(roll|pitch|yaw)2d(\d*)$/.exec(lower);
    if (ang2d) {
      const axisZh = ang2d[1] === 'roll' ? '滚转' : (ang2d[1] === 'pitch' ? '俯仰' : '偏航');
      return isEn
        ? { zh: ang2d[1] + '-axis 2D multiplier node ' + ang2d[2], effect: 'Control-surface ' + ang2d[1] + '-moment multiplier node of the AoA/Mach 2D table.' }
        : { zh: axisZh + '力矩倍率 2D 表节点 ' + ang2d[2], effect: '按迎角/马赫插值的舵面' + axisZh + '力矩倍率表节点。' };
    }
    const arcadeSens = /^arcadesensitivitymultiplier(\d+)$/.exec(lower);
    if (arcadeSens) {
      return isEn
        ? { zh: 'Arcade sensitivity node ' + arcadeSens[1], effect: 'Arcade-mode control sensitivity interpolation node (engine value).' }
        : { zh: '街机灵敏度插值节点 ' + arcadeSens[1], effect: '街机模式下舵面灵敏度的速度插值节点（引擎内部值）。' };
    }
    const sweep = /^sweepaxisbymachauto(\d+)$/.exec(lower);
    if (sweep) {
      return isEn
        ? { zh: 'Sweep-axis-by-Mach node ' + sweep[1], effect: 'Variable-sweep axis controlled by Mach number, node ' + sweep[1] + ' (engine value).' }
        : { zh: '马赫自动转轴节点 ' + sweep[1], effect: '随马赫数自动控制的变后掠转轴节点（引擎内部值）。' };
    }
    const r = famPick(AIRCRAFT_AERO, lang, lower);
    if (r) return r;
  }

  // Engine/Nozzle: control-input to thrust-vector deflection mappings (optionally speed-node suffixed).
  const td = /^(ailerons?|elevator|rudder|vtol|reverse|flaps|airbrake)tothrust(deflection)?(\d*)$/.exec(lower);
  if (td) {
    const surfKey = td[1] === 'aileron' ? 'ailerons' : td[1];
    const surfZh = ownLookup({ ailerons: '副翼', elevator: '升降舵', rudder: '方向舵', vtol: '矢量喷管', reverse: '反推', flaps: '襟翼', airbrake: '减速板' }, surfKey) || td[1];
    const surfEn = ownLookup({ ailerons: 'aileron', elevator: 'elevator', rudder: 'rudder', vtol: 'thrust-vector', reverse: 'reverse', flaps: 'flap', airbrake: 'airbrake' }, surfKey) || td[1];
    const nodeZh = td[3] ? '（速度节点 ' + td[3] + '）' : '';
    const nodeEn = td[3] ? ' (speed node ' + td[3] + ')' : '';
    return isEn
      ? { zh: surfEn + (td[2] ? ' → vector deflection' : ' → thrust') + nodeEn, effect: 'Control-input to thrust-vector nozzle deflection mapping (engine value).' }
      : { zh: surfZh + (td[2] ? '→矢量喷管偏转' : '→推力') + '映射' + nodeZh, effect: '操纵输入到推力矢量喷管偏转的映射（引擎内部值）。' };
  }

  // Autopilot channels (Roll/Pitch/Yaw/Throttle/Aim).
  if (pathLower.includes('autopilot')) {
    const chM = /autopilot\/(roll|pitch|yaw|throttle|aim)/.exec(pathLower);
    const ch = chM ? chM[1] : '';
    const chZh = ownLookup({ roll: '滚转', pitch: '俯仰', yaw: '偏航', throttle: '油门', aim: '瞄准' }, ch) || '';
    const rateM = /^ratemax(\d+)$/.exec(lower);
    if (rateM) {
      return isEn
        ? { zh: 'Autopilot ' + ch + ' rate limit (group ' + rateM[1] + ')', effect: 'Angular-rate limit of the autopilot ' + ch + ' channel.' }
        : { zh: '自动驾驶' + chZh + '角速度上限（第 ' + rateM[1] + ' 组）', effect: '自动驾驶' + chZh + '通道的角速度上限。' };
    }
    const aoaM = /^aoalimits(manoeuvrability)?mult(\d+)$/.exec(lower);
    if (aoaM) {
      const man = aoaM[1] ? '机动' : '';
      return isEn
        ? { zh: (aoaM[1] ? 'Manoeuvre ' : '') + 'AoA limit multiplier (group ' + aoaM[2] + ')', effect: 'Multiplier on the autopilot angle-of-attack limit.' }
        : { zh: '自动驾驶' + man + '迎角限制倍率（第 ' + aoaM[2] + ' 组）', effect: '自动驾驶' + man + '迎角限制的倍率。' };
    }
    const e = ownLookup(AIRCRAFT_AUTOPILOT, lower);
    if (e) {
      return isEn
        ? { zh: 'Autopilot ' + e[1] + (ch ? ' (' + ch + ')' : ''), effect: 'Engine-internal ' + e[1] + ' of this autopilot channel.' }
        : { zh: '自动驾驶' + e[0] + (chZh ? '（' + chZh + '通道）' : ''), effect: '该自动驾驶通道的' + e[0] + '参数（引擎内部值）。' };
    }
  }

  // Landing gear.
  if (pathLower.includes('gear')) {
    const r = famPick(AIRCRAFT_GEAR, lang, lower);
    if (r) return r;
  }

  // Mass / structural limits.
  if (pathLower.includes('mass')) {
    const r = famPick(AIRCRAFT_MASS, lang, lower);
    if (r) return r;
  }

  // Propeller / transmission / geometry.
  if (pathLower.includes('propeller') || pathLower.includes('transmission') || pathLower.includes('geometry')) {
    if (lower === 'rotationdirection') {
      return isEn
        ? { zh: 'Propeller rotation direction', effect: 'Rotation direction of the propeller/rotor (engine value).' }
        : { zh: '螺旋桨/旋翼旋转方向', effect: '螺旋桨或旋翼的旋转方向（引擎内部值）。' };
    }
    const cyc = /^cyclicpitchaxisdirection(pitch|yaw|roll)$/.exec(lower);
    if (cyc) {
      const axisZh = cyc[1] === 'pitch' ? '俯仰' : (cyc[1] === 'yaw' ? '偏航' : '滚转');
      return isEn
        ? { zh: 'Cyclic pitch axis direction (' + cyc[1] + ')', effect: 'Cyclic-pitch axis direction of the rotor, ' + cyc[1] + ' component (engine value).' }
        : { zh: '周期变距轴方向（' + axisZh + '）', effect: '旋翼周期变距轴的' + axisZh + '分量方向（引擎内部值）。' };
    }
    const r = famPick(AIRCRAFT_PROP, lang, lower);
    if (r) return r;
    const pkM = /^(propeller|engine|table)(\d+)$/i.exec(lower);
    if (pkM) {
      const pk = pkM[1].toLowerCase();
      const num = pkM[2];
      if (pk === 'table') return isEn ? { zh: 'Trim curve node ' + num, effect: 'Node ' + num + ' of the flight-control trim interpolation table.' } : { zh: '配平曲线节点 ' + num, effect: '飞控配平插值表的第 ' + num + ' 组节点。' };
      if (pk === 'engine') return isEn ? { zh: 'Engine index ' + num, effect: 'Index of the engine bound to this propulsion group.' } : { zh: '关联发动机编号 ' + num, effect: '该推进组绑定的发动机索引编号。' };
      return isEn ? { zh: 'Propeller/rotor index ' + num, effect: 'Index of the propeller or rotor bound to this propulsion group.' } : { zh: '关联螺旋桨/旋翼编号 ' + num, effect: '该推进组绑定的螺旋桨或旋翼索引编号。' };
    }
  }

  // Cockpit singletons.
  if (pathLower.includes('cockpit')) {
    if (lower === 'gunlightradiusmul') return isEn ? { zh: 'Gun-light radius multiplier', effect: 'Multiplier on the cockpit gun-light radius (engine value).' } : { zh: '火炮灯光半径倍率', effect: '座舱火炮灯光的半径倍率（引擎内部值）。' };
    if (lower === 'collimatorsize') return isEn ? { zh: 'Collimator (gunsight) size', effect: 'Size of the collimator gunsight reticle (engine value).' } : { zh: '反射式瞄准镜尺寸', effect: '反射式瞄准镜（准直仪）分划尺寸（引擎内部值）。' };
    if (lower === 'slotcount') return isEn ? { zh: 'Slot count', effect: 'Number of display/weapon slots of this cockpit (engine value).' } : { zh: '槽位数量', effect: '该座舱的显示/武器槽位数量（引擎内部值）。' };
  }

  // RWR (radar warning receiver) block.
  if (pathLower.includes('rwr')) {
    const rwr = {
      txangle: ['RWR 发射角范围', 'RWR transmitter angle range', 'RWR transmit angle range', 'Angle range of the RWR transmitter.'],
      txsidelobes: ['RWR 发射副瓣电平', 'RWR transmitter sidelobe level', 'RWR transmit sidelobe level', 'Sidelobe level of the RWR transmitter.'],
      rxangle: ['RWR 接收角范围', 'RWR receiver angle range', 'RWR receive angle range', 'Angle range of the RWR receiver.'],
      signalsfxname: ['RWR 信号音效名', 'RWR signal sound-effect name', 'RWR signal sound-effect name', 'Sound-effect name played for this RWR signal.'],
      matchsector: ['RWR 匹配扇区', 'RWR match sector', 'RWR match sector', 'Sector used to match RWR threats.'],
      trackedtargetsmax: ['RWR 跟踪目标上限', 'RWR tracked-targets maximum', 'RWR tracked-targets maximum', 'Maximum number of tracked RWR targets.'],
      targetrange: ['RWR 目标距离范围', 'RWR target range pair', 'RWR target range pair', 'Near/far target range pair of the RWR.'],
      launchlamp: ['RWR 发射指示灯', 'RWR launch indicator lamp', 'RWR launch indicator lamp', 'Launch indicator lamp of the RWR.'],
      launchlampblinkingperiod: ['RWR 发射灯闪烁周期', 'RWR launch-lamp blinking period', 'RWR launch-lamp blinking period', 'Blinking period of the RWR launch lamp.'],
    };
    const r = rwr[lower];
    if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
  }

  // MFD display pages (vignette / attitude-indicator arrows / ranges).
  if (pathLower.includes('multifunctiondisplays') || pathLower.includes('/mfd')) {
    if (lower === 'vignettepath') return isEn ? { zh: 'MFD page vignette texture', effect: 'Vignette texture of this MFD display page; reactivegui/radar.nut reads it.' } : { zh: 'MFD 页面晕影贴图', effect: '该 MFD 显示页的晕影贴图；reactivegui/radar.nut 读取。' };
    if (lower === 'arrowtex') return isEn ? { zh: 'MFD attitude arrow texture', effect: 'Arrow texture of the MFD attitude-indicator page.' } : { zh: 'MFD 姿态箭头贴图', effect: 'MFD 姿态指示页的箭头贴图。' };
    if (lower === 'arrowtexcoord') return isEn ? { zh: 'MFD attitude arrow UV', effect: 'UV coordinates of the MFD attitude-indicator arrow texture.' } : { zh: 'MFD 姿态箭头 UV', effect: 'MFD 姿态指示页箭头贴图的 UV 坐标。' };
    if (lower === 'limits') return isEn ? { zh: 'MFD attitude range limits', effect: 'Range limits of the MFD attitude-indicator page.' } : { zh: 'MFD 姿态量程限制', effect: 'MFD 姿态指示页的量程限制。' };
  }

  // Sound block.
  if (pathLower.includes('sound')) {
    if (lower === 'passbysfx') return isEn ? { zh: 'Pass-by sound effect', effect: 'Sound-effect resource played when this aircraft passes by.' } : { zh: '飞越音效', effect: '本机飞越时播放的音效资源名。' };
    if (lower === 'turretturnsfxpath' || lower === 'turretturnsfxpathstudio' || lower === 'turretturnsfxname') {
      return isEn ? { zh: 'Turret turn sound', effect: 'Sound-effect resource/path of the turret turn (gun_turn_manual).' } : { zh: '炮塔转动音效', effect: '炮塔转动的音效资源/路径（gun_turn_manual）。' };
    }
  }

  // Jet wash (visual).
  if (pathLower.includes('jetwash')) {
    const jw = {
      mindist: ['尾流最小距离', '尾流特效的最小距离。', 'Jet-wash minimum distance', 'Minimum distance of the jet-wash effect.'],
      maxpower: ['尾流最大强度', '尾流特效的最大强度。', 'Jet-wash maximum power', 'Maximum power of the jet-wash effect.'],
      maxsegments: ['尾流最大段数', '尾流特效的最大段数。', 'Jet-wash maximum segments', 'Maximum segment count of the jet-wash effect.'],
      radius: ['尾流半径', '尾流特效的半径。', 'Jet-wash radius', 'Radius of the jet-wash effect.'],
      timetolive: ['尾流存活时间', '尾流特效的存活时间。', 'Jet-wash lifetime', 'Lifetime of the jet-wash effect.'],
    };
    const r = ownLookup(jw, lower);
    if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
  }

  // Bailout / ejection.
  if (pathLower.includes('bailout')) {
    if (lower === 'ejectinterval') return isEn ? { zh: 'Ejection interval', effect: 'Interval between successive seat ejects (s).' } : { zh: '弹射间隔', effect: '座椅相继弹射的时间间隔（s）。' };
    if (lower === 'seatejectdelay') return isEn ? { zh: 'Seat eject delay', effect: 'Delay before the seat ejects (s).' } : { zh: '座椅弹射延迟', effect: '座椅弹射前的延迟（s）。' };
    if (lower === 'buttoneholdtime') return isEn ? { zh: 'Eject button hold time', effect: 'Hold time of the ejection button (s).' } : { zh: '弹射按钮按住时间', effect: '弹射按钮的按住时间（s）。' };
  }

  // Crew attach templates.
  if (pathLower.includes('attach')) {
    const at = /^(pilot|gunner)(\d)$/.exec(lower);
    if (at) {
      const whoZh = at[1] === 'pilot' ? '飞行员' : ' gunner';
      return isEn ? { zh: at[1] + ' seat template', effect: 'Crew template bound to this ' + at[1] + ' seat.' } : { zh: whoZh + '座椅模板', effect: '该' + whoZh + '座椅绑定的乘员模板。' };
    }
  }

  // Wing-cut emitter (cutting block).
  if (pathLower.includes('cutting') && /^emtr_break_/.test(lower)) {
    return isEn ? { zh: 'Wing-break emitter resource', effect: 'Emitter resource name used when the wing breaks (cutting block).' } : { zh: '断翼发射器资源名', effect: '机翼断裂（cutting 块）时使用的发射器资源名。' };
  }

  // Fuel-dump effect resources.
  if (pathLower.includes('fueldumpingsettings') && (lower === 'fx' || lower === 'burningfx')) {
    return isEn ? { zh: 'Fuel-dump effect resource', effect: 'Effect resource name of the fuel dump' + (lower === 'burningfx' ? ' (burning).' : '.') } : { zh: '放油特效资源名', effect: (lower === 'burningfx' ? '放油燃烧' : '放油') + '的特效资源名。' };
  }

  // autoTune: tuning-tool block, no client-side consumer found.
  if (pathLower.includes('autotune')) {
    const at = { mutationrate: ['调参变异率', 'tuning mutation rate'], stamprate: ['调参印记率', 'tuning stamp rate'], climbmult: ['爬升倍率', 'climb multiplier'], climbat: ['爬升高度', 'climb altitude'] };
    const r = ownLookup(at, lower);
    if (r) return isEn ? { zh: r[1], effect: 'Offline tuning-tool parameter (' + r[1] + '); no client-side consumer found, verify in game.' } : { zh: r[0], effect: '离线调参工具参数（' + r[0] + '）；未见客户端调用点，待实机确认。' };
  }

  // Helicopter / shared fixed-wing name-based fields (no block match).
  const xr = ownLookup(AIRCRAFT_X, lower);
  if (xr) return isEn ? { zh: xr[2], effect: xr[3] } : { zh: xr[0], effect: xr[1] };

  return null;
}

// ─── Weapon families ─────────────────────────────────────────────────────────
function describeWeaponFamily(p, lang) {
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const isEn = lang === 'en';

  // Hit-power / armour-power distance families (bomb, rocket, HE rounds).
  const hp = /^(near|mid|far|end)(hitpower|armorpower)$/i.exec(name);
  if (hp) {
    const bandZh = { near: '近', mid: '中', far: '远', end: '末' }[hp[1].toLowerCase()];
    const bandEn = hp[1].toLowerCase();
    const isHit = hp[2].toLowerCase() === 'hitpower';
    return isEn
      ? { zh: bandEn + ' ' + (isHit ? 'hit power' : 'armour power') + ' [power, distance]', effect: 'Distance-banded ' + (isHit ? 'hit-power' : 'armour-power') + ' pair [factor, distance]; one node of the falloff curve (engine value).' }
      : { zh: bandZh + (isHit ? '命中威力' : '穿甲威力') + ' [威力, 距离]', effect: '按距离分档的' + (isHit ? '命中威力' : '穿甲威力') + '节点 [倍率, 距离]；衰减曲线的一个节点（引擎内部值）。' };
  }

  // Armour-slope effect table (ballistics/slopeEffect/table).
  const se = /^slopeEffect(\d+)deg$/i.exec(name);
  if (se) {
    return isEn
      ? { zh: 'Slope-effect table node ' + se[1] + '°', effect: 'Armour-slope effect table node [slope angle, value]; paired with caliberToArmor (engine value).' }
      : { zh: '倾角修正表节点 ' + se[1] + '°', effect: '装甲倾角修正表节点 [倾角度, 修正值]；与 caliberToArmor 配套（引擎内部值）。' };
  }

  // DamageEffects: per-part on-hit / on-kill effects.
  if (pathLower.includes('onhit') || pathLower.includes('damageeffects')) {
    if (lower === 'break_fuse') return isEn ? { zh: 'Impact-fuse trigger', effect: 'Fuse action triggered when this round hits the named part (1 = enabled; engine value).' } : { zh: '命中引信击发', effect: '该弹命中指定内构部位时触发的引信动作（1 = 启用；引擎内部值）。' };
    if (lower === 'destruction') return isEn ? { zh: 'Part destruction on kill', effect: 'Whether the named part is destroyed when killed (1 = enabled; engine value).' } : { zh: '击杀时部件摧毁', effect: '该部件被击杀时是否摧毁（1 = 启用；引擎内部值）。' };
  }

  // Cumulative (HE) damage block.
  if (pathLower.includes('cumulativedamage')) {
    const r = ownLookup(WEAPON_FAMILY_CD, lower);
    if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
  }

  // Guidance / line-of-sight autopilot (beam-riding rockets).
  if (pathLower.includes('lineofsightautopilot') || pathLower.includes('accelcontrol') || pathLower.includes('guidance')) {
    const r = ownLookup(WEAPON_FAMILY_G, lower);
    if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
  }

  // Torpedo running / drop parameters.
  const tr = ownLookup(WEAPON_FAMILY_TORP, lower);
  if (tr && (pathLower.includes('torpedo') || pathLower.includes('arcadeprop'))) return isEn ? { zh: tr[2], effect: tr[3] } : { zh: tr[0], effect: tr[1] };

  // Bomb / rocket effect + misc structural fields.
  const wr = ownLookup(WEAPON_FAMILY_WF, lower);
  if (wr) return isEn ? { zh: wr[2], effect: wr[3] } : { zh: wr[0], effect: wr[1] };

  // Sound / reload resources.
  if (pathLower.includes('gunsound') || pathLower.includes('sound')) {
    if (lower === 'pathstudio') return isEn ? { zh: 'Studio sound path', effect: 'Sound path in the studio resource tree (engine value).' } : { zh: 'Studio 音效路径', effect: '音效在 studio 资源树中的路径（引擎内部值）。' };
    if (lower === 'outside' || lower === 'cockpit' || lower === 'ai') return isEn ? { zh: 'Gun sound (' + lower + ')', effect: 'Gun sound heard from the ' + lower + ' viewpoint (engine value).' } : { zh: '火炮音效（' + (lower === 'outside' ? '外部' : (lower === 'cockpit' ? '座舱' : 'AI')) + '）', effect: lower === 'outside' ? '外部视角的火炮音效（引擎内部值）。' : (lower === 'cockpit' ? '座舱视角的火炮音效（引擎内部值）。' : 'AI 视角的火炮音效（引擎内部值）。') };
  }
  if (lower === 'sound' || lower === 'soundpath' || lower === 'soundinside' || lower === 'reloadsound' || lower === 'reloadsoundpath' || lower === 'reloadsoundpathstudio' || lower === 'sfxreloadbullet') {
    return isEn ? { zh: 'Sound resource', effect: 'Sound resource/path used by this weapon (engine value).' } : { zh: '音效资源', effect: '该武器使用的音效资源/路径（引擎内部值）。' };
  }

  // Owner animation variables (gunner sight offsets).
  if (pathLower.includes('owneranimvars')) {
    return isEn ? { zh: 'Owner anim var (' + name + ')', effect: 'Animation variable of the owner gunner bound to this weapon (engine value).' } : { zh: '载员动画变量（' + name + '）', effect: '该武器绑定的载员（炮手/飞行员）动画变量（引擎内部值）。' };
  }

  // Smoke-shell FX family.
  if (/^smoke/.test(lower) && /fx$/.test(lower)) {
    return isEn ? { zh: 'Smoke-shell FX resource', effect: 'Effect resource of the smoke shell (engine value).' } : { zh: '烟雾弹特效资源', effect: '烟雾弹的特效资源名（引擎内部值）。' };
  }
  if (/^destruction.*fx$/.test(lower)) {
    return isEn ? { zh: 'Destruction FX resource', effect: 'Effect resource of the destroyed part (engine value).' } : { zh: '损毁特效资源', effect: '部件损毁的特效资源名（引擎内部值）。' };
  }

  // FX / texture resource catch-all (names ending in fx / tex).
  if (/fx$|tex$/.test(lower)) {
    return isEn ? { zh: 'FX resource (' + name + ')', effect: 'Effect resource name used by this weapon (engine value).' } : { zh: '特效资源（' + name + '）', effect: '该武器使用的特效资源名（引擎内部值）。' };
  }

  if (lower === 'type' || lower === 'weapontype') {
    return isEn ? { zh: 'Type', effect: 'Enumeration/type identifier of this weapon (engine value).' } : { zh: '类型', effect: '该武器的枚举/类型标识（引擎内部值）。' };
  }
  if (lower === 'preset_cost') {
    return isEn ? { zh: 'Preset cost', effect: 'Cost shown in the preset selector (engine value).' } : { zh: '预设费用', effect: '预设选择器中显示的费用（引擎内部值）。' };
  }
  if (lower === 'helicoptergroup') {
    return isEn ? { zh: 'Helicopter group', effect: 'Helicopter group this weapon belongs to (engine value).' } : { zh: '直升机编组', effect: '该武器所属的直升机编组（引擎内部值）。' };
  }
  if (lower === 'mesh') {
    return isEn ? { zh: 'Mesh resource', effect: 'Mesh resource of the weapon (engine value).' } : { zh: '网格资源', effect: '该武器的网格资源名（引擎内部值）。' };
  }
  if (lower === 'offsetofdemonstration') {
    return isEn ? { zh: 'Demonstration offset', effect: 'Offset used for the demonstration display (engine value).' } : { zh: '演示偏移', effect: '演示展示用的偏移量（引擎内部值）。' };
  }

  return null;
}

// ─── Ground families ─────────────────────────────────────────────────────────
function describeGroundFamily(p, lang) {
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const isEn = lang === 'en';

  // Active Protection System (APS) modules.
  if (pathLower.includes('activeprotectionsystem')) {
    // targets sub-block (fpv / lowspeed).
    if (pathLower.includes('targets') || pathLower.includes('fpv') || pathLower.includes('lowspeed')) {
      const tgt = {
        speed: ['目标速度范围', '可拦截目标的速度范围（引擎内部值）。', 'Target speed range', 'Speed range of interceptable targets.'],
        size: ['目标尺寸范围', '可拦截目标的尺寸范围（引擎内部值）。', 'Target size range', 'Size range of interceptable targets.'],
        self: ['含自身', '自身是否计入拦截目标（引擎内部值）。', 'Include self', 'Whether the own vehicle counts as a target.'],
        ally: ['含队友', '队友是否计入拦截目标（引擎内部值）。', 'Include ally', 'Whether allies count as targets.'],
      };
      const r = ownLookup(tgt, lower);
      if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
    }
    // ammo / shatter sub-block.
    if (pathLower.includes('ammo') || pathLower.includes('shatter') || pathLower.includes('damage')) {
      const sh = {
        explosivetype: ['拦截弹炸药类型', 'APS 拦截弹的炸药类型（引擎内部值）。', 'Interceptor explosive type', 'Explosive type of the APS interceptor.'],
        explosivemass: ['拦截弹装药质量', 'APS 拦截弹的装药质量（引擎内部值）。', 'Interceptor explosive mass', 'Explosive mass of the APS interceptor.'],
        mass: ['拦截弹质量', 'APS 拦截弹的质量（引擎内部值）。', 'Interceptor mass', 'Mass of the APS interceptor.'],
        countportion: ['破片数量份额', 'APS 拦截爆轰的破片数量份额（引擎内部值）。', 'Shatter count portion', 'Shrapnel count portion of the APS burst.'],
        radiusscale: ['破片半径缩放', '破片飞散半径的缩放（引擎内部值）。', 'Shatter radius scale', 'Radius scale of the shatter fragments.'],
        penetrationscale: ['破片穿深缩放', '破片穿深的缩放（引擎内部值）。', 'Shatter penetration scale', 'Penetration scale of the shatter fragments.'],
        damagescale: ['破片伤害缩放', '破片伤害的缩放（引擎内部值）。', 'Shatter damage scale', 'Damage scale of the shatter fragments.'],
        angles: ['破片散射角范围', '破片散射角度范围（引擎内部值）。', 'Shatter angles', 'Scatter angle range of the shatter fragments.'],
        breachconeangle: ['贯穿锥角', '破片毁伤的贯穿锥角（引擎内部值）。', 'Breach cone angle', 'Breach cone angle of the shatter damage.'],
        userealshatters: ['真实破片开关', '是否使用真实破片（引擎内部值）。', 'Use real shatters', 'Whether real shatter fragments are used.'],
        usesrealshatters: ['真实破片开关', '是否使用真实破片（引擎内部值）。', 'Use real shatters', 'Whether real shatter fragments are used.'],
      };
      const r = ownLookup(sh, lower);
      if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
    }
    // module-level fields.
    const aps = {
      sensorpos: ['APS 传感器位置 [x,y,z]', 'APS 探测器的安装位置。', 'APS sensor position [x,y,z]', 'Position of the APS sensor.'],
      dmpart: ['APS 毁伤部件名', 'APS 关联的毁伤部件名（引擎内部值）。', 'APS damage part', 'Damage part bound to the APS module.'],
      launcherdmpart: ['APS 发射器毁伤部件名', 'APS 发射器关联的毁伤部件名（引擎内部值）。', 'APS launcher damage part', 'Damage part bound to the APS launcher.'],
      turretnodename: ['APS 炮塔节点名', 'APS 发射器所在的炮塔节点名（引擎内部值）。', 'APS turret node name', 'Turret node the APS launcher is mounted on.'],
      mountnode: ['APS 安装节点名', 'APS 的安装节点名（引擎内部值）。', 'APS mount node', 'Node the APS module is mounted on.'],
      emmitter: ['APS 发射器资源名', 'APS 拦截弹发射器的资源名（引擎内部值）。', 'APS emitter', 'Emitter resource of the APS launcher.'],
      distance: ['APS 拦截距离', 'APS 的拦截距离（引擎内部值）。', 'APS intercept distance', 'Intercept distance of the APS.'],
      sensordistance: ['APS 探测距离', 'APS 探测器的探测距离（引擎内部值）。', 'APS sensor distance', 'Detection distance of the APS sensor.'],
      inaccuracy: ['APS 精度偏差 [x,y,z]', 'APS 拦截的精度偏差（引擎内部值）。', 'APS inaccuracy [x,y,z]', 'Aim inaccuracy of the APS interceptor.'],
      additionalheight: ['APS 附加高度', 'APS 拦截的附加高度（引擎内部值）。', 'APS additional height', 'Additional height of the APS intercept.'],
      shotfx: ['APS 发射特效', 'APS 拦截弹发射的特效资源名（引擎内部值）。', 'APS shot effect', 'Effect resource of the APS interceptor launch.'],
      explosionfx: ['APS 爆炸特效', 'APS 拦截弹爆炸的特效资源名（引擎内部值）。', 'APS explosion effect', 'Effect resource of the APS interceptor explosion.'],
      blastdistance: ['APS 爆炸 Blast 距离', 'APS 拦截弹爆炸 Blast 效果的距离（引擎内部值）。', 'APS blast distance', 'Blast distance of the APS interceptor explosion.'],
      verangles: ['APS 模块垂直拦截角范围', 'APS 模块的垂直拦截角度范围（引擎内部值）。', 'APS module vertical angle range', 'Vertical intercept angle range of the APS module.'],
      horangles: ['APS 模块水平拦截角范围', 'APS 模块的水平拦截角度范围（引擎内部值）。', 'APS module horizontal angle range', 'Horizontal intercept angle range of the APS module.'],
      aiming: ['APS 瞄准开关', 'APS 是否主动瞄准（引擎内部值）。', 'APS aiming', 'Whether the APS aims actively.'],
      explosiveaiming: ['APS 炸药瞄准开关', 'APS 是否对炸药主动瞄准（引擎内部值）。', 'APS explosive aiming', 'Whether the APS aims the explosive charge.'],
      reactiontime: ['APS 反应时间', 'APS 从发现到发射的反应时间（引擎内部值）。', 'APS reaction time', 'Reaction time of the APS.'],
      reloadtime: ['APS 重装时间', 'APS 拦截弹的重装时间（引擎内部值）。', 'APS reload time', 'Reload time of the APS interceptor.'],
      shotcount: ['APS 拦截弹数', 'APS 的拦截弹携带数量（引擎内部值）。', 'APS shot count', 'Number of APS interceptors carried.'],
    };
    const r = ownLookup(aps, lower);
    if (r) return isEn ? { zh: r[2], effect: r[3] } : { zh: r[0], effect: r[1] };
  }

  // Dust FX resource (top-level).
  if (lower === 'dustfx') {
    return isEn ? { zh: 'Dust effect resource', effect: 'Dust effect resource name of this unit (engine value).' } : { zh: '尘土特效资源', effect: '该单位的尘土特效资源名（引擎内部值）。' };
  }

  // Sound-block fields.
  if (pathLower.includes('sound')) {
    if (lower === 'gun_turn') return isEn ? { zh: 'Turret turn sound', effect: 'Sound resource of the turret turn (engine value).' } : { zh: '炮塔转动音效', effect: '炮塔转动的音效资源名（引擎内部值）。' };
    if (/^enginename/.test(lower)) return isEn ? { zh: 'Engine sound name', effect: 'Sound name of the engine (engine value).' } : { zh: '发动机音效名', effect: '发动机的音效名（引擎内部值）。' };
  }

  // IK gunner block.
  if (pathLower.includes('ikgunner')) {
    if (lower === 'crouchdelta') return isEn ? { zh: 'IK crouch delta', effect: 'Gunner IK crouch offset delta (engine value).' } : { zh: 'IK 蹲伏偏移', effect: '炮手 IK 的蹲伏偏移量（引擎内部值）。' };
    if (lower === 'dmname') return isEn ? { zh: 'IK damage-model name', effect: 'Damage-model name bound to the gunner IK (engine value).' } : { zh: 'IK 毁伤模型名', effect: '炮手 IK 绑定的毁伤模型名（引擎内部值）。' };
    if (/^deadheadattitude(min|max)$/.test(lower)) return isEn ? { zh: 'IK dead-head attitude ' + (lower.endsWith('min') ? 'min' : 'max'), effect: 'Dead-head attitude bound of the gunner IK (engine value).' } : { zh: 'IK 低头姿态' + (lower.endsWith('min') ? '下限' : '上限'), effect: '炮手 IK 低头姿态的' + (lower.endsWith('min') ? '下限' : '上限') + '（引擎内部值）。' };
  }

  // VehiclePhys mass classes / suspension / engine.
  if (pathLower.includes('mass') && /^cls_/.test(lower)) {
    return isEn ? { zh: 'Mass class (' + name + ')', effect: 'Mass-body class of this vehicle part (engine value).' } : { zh: '质量体类别（' + name + '）', effect: '该载具部件的质量体类别（引擎内部值）。' };
  }
  if (pathLower.includes('suspension')) {
    if (/^wheel_[lr]_front$/.test(lower)) return isEn ? { zh: 'Front wheel (' + (lower[5] === 'l' ? 'left' : 'right') + ')', effect: 'Front wheel parameter of the ' + (lower[5] === 'l' ? 'left' : 'right') + ' side (engine value).' } : { zh: '前机轮（' + (lower[5] === 'l' ? '左' : '右') + '）', effect: (lower[5] === 'l' ? '左' : '右') + '侧前机轮参数（引擎内部值）。' };
    if (lower === 'brokenwheelsteeringdeflection') return isEn ? { zh: 'Broken-wheel steering deflection', effect: 'Steering deflection of a broken wheel (engine value).' } : { zh: '破损车轮转向偏转', effect: '破损车轮的转向偏转量（引擎内部值）。' };
    if (lower === 'maxdisplacementoffsets') return isEn ? { zh: 'Max displacement offsets', effect: 'Maximum displacement offsets of the suspension (engine value).' } : { zh: '最大位移偏移', effect: '悬挂的最大位移偏移（引擎内部值）。' };
  }
  if (lower === 'rpmtau') {
    return isEn ? { zh: 'RPM time constant', effect: 'RPM response time constant of the engine (engine value).' } : { zh: 'RPM 时间常数', effect: '发动机转速响应的时间常数（引擎内部值）。' };
  }
  if (pathLower.includes('tracks') && lower === 'trackphysmat') return isEn ? { zh: 'Track physics material', effect: 'Physics material of the tracks (engine value).' } : { zh: '履带物理材质', effect: '履带的物理材质（引擎内部值）。' };
  if (pathLower.includes('mass') && lower === 'engineinertialmass') return isEn ? { zh: 'Engine inertial mass', effect: 'Inertial mass of the engine (engine value).' } : { zh: '发动机惯性质量', effect: '发动机的惯性质量（引擎内部值）。' };
  if (pathLower.includes('mechanics') && lower === 'gearType'.toLowerCase()) return isEn ? { zh: 'Gear type', effect: 'Type of the transmission gear (engine value).' } : { zh: '挡位类型', effect: '传动挡位的类型（引擎内部值）。' };

  // Damage / misc structural fields.
  if (pathLower.includes('dmgposoffset') && /^hatch_\d+$/.test(lower)) return isEn ? { zh: 'Hatch damage offset (' + name + ')', effect: 'Damage-position offset of this hatch (engine value).' } : { zh: '舱盖毁伤偏移（' + name + '）', effect: '该舱盖的毁伤位置偏移（引擎内部值）。' };
  if (lower === 'beamradius') return isEn ? { zh: 'Beam radius', effect: 'Beam radius of the projector (engine value).' } : { zh: '光束半径', effect: '投射器光束的半径（引擎内部值）。' };
  if (lower === 'responseimpulse') return isEn ? { zh: 'Response impulse', effect: 'Impulse response of the damage part (engine value).' } : { zh: '响应冲量', effect: '该部件的响应冲量（引擎内部值）。' };
  if (lower === 'behtreename') return isEn ? { zh: 'Behaviour tree name', effect: 'Name of the behaviour tree driving this unit (engine value).' } : { zh: '行为树名', effect: '驱动该单位的行为树名（引擎内部值）。' };
  if (lower === 'maxtorespawn') return isEn ? { zh: 'Max respawn count', effect: 'Maximum number of respawns (engine value).' } : { zh: '最大重生数', effect: '最大重生次数（引擎内部值）。' };
  if (lower === 'turretweaponindex') return isEn ? { zh: 'Turret weapon index', effect: 'Index of the turret weapon (engine value).' } : { zh: '炮塔武器索引', effect: '炮塔武器的索引编号（引擎内部值）。' };
  if (lower === 'opticanimvar' || lower === 'bladeanimvar') return isEn ? { zh: 'Anim var (' + name + ')', effect: 'Animation variable name (engine value).' } : { zh: '动画变量（' + name + '）', effect: '动画变量名（引擎内部值）。' };
  if (lower === 'arcadeturnpowermult') return isEn ? { zh: 'Arcade turn power multiplier', effect: 'Turn-power multiplier in arcade mode (engine value).' } : { zh: '街机转向动力倍率', effect: '街机模式转向动力的倍率（引擎内部值）。' };
  if (lower === 'additionalecstemplate') return isEn ? { zh: 'Additional ECS template', effect: 'Additional ECS template name (engine value).' } : { zh: '附加 ECS 模板', effect: '附加 ECS 模板名（引擎内部值）。' };
  if (lower === 'digforwardoffset') return isEn ? { zh: 'Dig forward offset', effect: 'Forward digging offset of the blade (engine value).' } : { zh: '前向挖掘偏移', effect: '铲刀前向挖掘的偏移（引擎内部值）。' };
  if (/^dig(maxspeed|maxrevspeed|dinglevel)$/.test(lower)) return isEn ? { zh: 'Bulldozer ' + name, effect: 'Bulldozer blade parameter (engine value).' } : { zh: '推土机 ' + name, effect: '推土铲参数（引擎内部值）。' };
  if (lower === 'customparent') return isEn ? { zh: 'Custom parent', effect: 'Custom parent node for the smoke screen (engine value).' } : { zh: '自定义父节点', effect: '烟雾幕的自定义父节点（引擎内部值）。' };
  if (/^shellcasing/.test(lower)) return isEn ? { zh: 'Shell casing ' + (lower.endsWith('scale') ? 'scale' : 'impulse offset'), effect: 'Shell-casing ejection parameter (engine value).' } : { zh: '药壳' + (lower.endsWith('scale') ? '缩放' : '冲量偏移'), effect: '药壳抛射参数（引擎内部值）。' };
  if (lower === 'type') return isEn ? { zh: 'Type', effect: 'Enumeration/type identifier of this part (engine value).' } : { zh: '类型', effect: '该部件的枚举/类型标识（引擎内部值）。' };
  if (lower === 'subclass') return isEn ? { zh: 'Subclass', effect: 'Subclass of this unit (engine value).' } : { zh: '子类别', effect: '该单位的子类别（引擎内部值）。' };

  return null;
}

// ─── Global config families ──────────────────────────────────────────────────
// Global-domain blocks are large config/tuning blocks (global.blk, presets/*).
// Purpose is stated by name family where the field is known, by name keyword
// where it can be inferred, and stays engine-internal otherwise.


function describeGlobalFamily(p, lang) {
  const name = p.name || '';
  const lower = name.toLowerCase();
  const isEn = lang === 'en';

  const bal = ownLookup(GLOBAL_BAL, lower);
  if (bal) return isEn ? { zh: bal[2], effect: bal[3] } : { zh: bal[0], effect: bal[1] };

  // Material / armour classes (c_wood*, c_dural*, percal, vests, controls).
  if (/^(wood|dural)[0-9_]*$/.test(lower) || /^(steel|steel_pilot|armor[0-9]+)$/.test(lower) || lower === 'none') {
    const mat = /^(wood)/.test(lower) ? ['木质', 'wood'] : (/^(dural)/.test(lower) ? ['杜拉铝', 'duralumin'] : (/^(steel)/.test(lower) ? ['钢', 'steel'] : (/^(armor)/.test(lower) ? ['装甲钢', 'armour steel'] : ['无', 'none'])));
    return isEn
      ? { zh: 'Material class (' + name + ')', effect: 'Protection model material class (' + mat[1] + '); the protection value is an engine value.' }
      : { zh: '材质类别（' + name + '）', effect: '防护模型的材质类别（' + mat[0] + '）；防护数值为引擎内部值。' };
  }

  // Known purpose families, stated by name prefix (pre-compiled once at startup).
  for (let i = 0; i < COMPILED_GLOBAL_FAMILY_FAM.length; i++) {
    const [re, zhF, enF] = COMPILED_GLOBAL_FAMILY_FAM[i];
    if (re.test(lower)) {
      return isEn
        ? { zh: 'Global config: ' + enF, effect: 'Global config block field (' + name + '); the engine interprets the value.' }
        : { zh: '全局配置：' + zhF, effect: '全局配置块字段（' + name + '）；数值由引擎解释。' };
    }
  }

  // Name-keyword inference for the remaining singletons (pre-compiled once at startup).
  for (let i = 0; i < COMPILED_GLOBAL_FAMILY_KW.length; i++) {
    const [re, zhK, enK] = COMPILED_GLOBAL_FAMILY_KW[i];
    if (re.test(lower)) {
      return isEn
        ? { zh: 'Global config: ' + enK + ' (' + name + ')', effect: 'Global config block field named by its ' + enK + ' role; the engine interprets the exact value.' }
        : { zh: '全局配置：' + zhK + '参数（' + name + '）', effect: '按字段名推断为' + zhK + '类的全局配置调参项；具体数值由引擎解释。' };
    }
  }

  // No family or keyword match: fall through to the domain tail, which
  // applies its own token rules to the remaining global fields.
  return null;
}




// ─── Helicopter / shared fixed-wing name-based fields ────────────────────────
const AIRCRAFT_X = {
  viewdistkinsight: ['视距内视距系数', '视距内的视距系数（引擎内部值）。', 'View-dist K in sight', 'View-distance factor in sight (engine value).'],
  tpscameratargetoffsetatzoom: ['变焦时TPS摄像机目标偏移', '变焦时第三人称摄像机目标偏移（引擎内部值）。', 'TPS camera target offset at zoom', 'Third-person camera target offset when zoomed (engine value).'],
  type: ['类型', '载具类型字段。', 'Type', 'Vehicle type field.'],
  paratrooper: ['伞兵', '伞兵运输/伞兵单位字段。', 'Paratrooper', 'Paratrooper transport/unit field.'],
  fireparamspreset: ['射击参数预设', '射击参数预设名。', 'Fire params preset', 'Name of the fire-parameters preset.'],
  fightaibehaviour: ['战斗AI行为', '战斗AI行为模式。', 'Fight AI behaviour', 'Combat AI behaviour mode.'],
  alphaaileronmin: ['副翼最小有效迎角', '副翼开始生效的最小迎角（°，引擎内部值）。', 'Alpha aileron min', 'Minimum angle of attack for aileron effect (°, engine value).'],
  alpharuddermin: ['方向舵最小有效迎角', '方向舵开始生效的最小迎角（°，引擎内部值）。', 'Alpha rudder min', 'Minimum angle of attack for rudder effect (°, engine value).'],
  alphaelevatormin: ['升降舵最小有效迎角', '升降舵开始生效的最小迎角（°，引擎内部值）。', 'Alpha elevator min', 'Minimum angle of attack for elevator effect (°, engine value).'],
  flapsradiator: ['襟翼/散热器', '襟翼散热器字段。', 'Flaps radiator', 'Flaps/radiator field.'],
  dvflapsin: ['襟翼收回差动', '襟翼收回时的差动值。', 'Dv flaps in', 'Differential value when flaps retract.'],
  dvflapsout: ['襟翼展开差动', '襟翼展开时的差动值。', 'Dv flaps out', 'Differential value when flaps extend.'],
  vslats: ['前缘缝翼', '前缘缝翼字段。', 'V slats', 'Leading-edge slats field.'],
  arcadehelpersensitivity: ['街机辅助灵敏度', '街机模式辅助灵敏度。', 'Arcade helpers sensitivity', 'Arcade-mode assist sensitivity.'],
  arcaderollcorrectionmultiplier: ['街机横滚修正倍率', '街机模式横滚修正倍率。', 'Arcade roll correction multiplier', 'Arcade-mode roll-correction multiplier.'],
  arcademaxrollcoeff: ['街机最大横滚系数', '街机模式最大横滚系数。', 'Arcade max roll coeff', 'Arcade-mode maximum roll coefficient.'],
  arcadeyawmodificators: ['街机偏航修正量', '街机模式偏航修正量。', 'Arcade yaw modificators', 'Arcade-mode yaw modificators.'],
  aileronmaxdv: ['副翼最大差动', '副翼最大差动值。', 'Aileron max dv', 'Maximum aileron differential.'],
  elevatormaxdv: ['升降舵最大差动', '升降舵最大差动值。', 'Elevator max dv', 'Maximum elevator differential.'],
  ruddermaxdv: ['方向舵最大差动', '方向舵最大差动值。', 'Rudder max dv', 'Maximum rudder differential.'],
  momentofinertia: ['转动惯量', '转动惯量（引擎内部值）。', 'Moment of inertia', 'Moment of inertia (engine value).'],
  vnecontrol: ['Vne 控制', 'never-exceed 速度（Vne）控制（引擎内部值）。', 'Vne control', 'Never-exceed-speed control (engine value).'],
  rwrindicator: ['RWR 指示器', '雷达告警接收机（RWR）指示器。', 'RWR indicator', 'Radar-warning-receiver indicator.'],
  tpscameraoffset: ['TPS 摄像机偏移', '第三人称摄像机偏移（引擎内部值）。', 'TPS camera offset', 'Third-person camera offset (engine value).'],
  wingtapperratio: ['机翼尖削比', '机翼尖削比（引擎内部值）。', 'Wing taper ratio', 'Wing taper ratio (engine value).'],
  arcaderuddersensmultiplier: ['街机方向舵灵敏度倍率', '街机模式方向舵灵敏度倍率。', 'Arcade rudder sens multiplier', 'Arcade-mode rudder-sensitivity multiplier.'],
  flapsangle: ['襟翼角度', '襟翼角度（°）。', 'Flaps angle', 'Flaps angle (°).'],
  slatsrelaoa: ['缝翼相对迎角', '缝翼相对迎角（°，引擎内部值）。', 'Slats rel AoA', 'Slats relative angle of attack (°, engine value).'],
  flapstoslats: ['襟翼-缝翼联动', '襟翼与缝翼的联动关系（引擎内部值）。', 'Flaps to slats', 'Flaps-to-slats linkage (engine value).'],
  wingwavemassrel: ['机翼波动质量比', '机翼跨音速波动质量比（引擎内部值）。', 'Wing wave mass rel', 'Wing transonic wave-drag mass ratio (engine value).'],
  wingspringdampjointmult: ['机翼弹簧阻尼关节倍率', '机翼弹簧-阻尼关节倍率（引擎内部值）。', 'Wing spring damp joint mult', 'Wing spring-damper joint multiplier (engine value).'],
  arcadepitchmodificators: ['街机俯仰修正量', '街机模式俯仰修正量。', 'Arcade pitch modificators', 'Arcade-mode pitch modificators.'],
  interceptortype: ['拦截机型', '拦截机型字段。', 'Interceptor type', 'Interceptor-type field.'],
  harmonizationsuffix: ['协调后缀', '字段协调（harmonization）后缀。', 'Harmonization suffix', 'Field harmonization suffix.'],
  mfdcamlinescale: ['MFD 摄像机线条缩放', 'MFD 摄像机线条缩放（引擎内部值）。', 'MFD cam line scale', 'MFD camera line scale (engine value).'],
  mfdcamfontscale: ['MFD 摄像机字体缩放', 'MFD 摄像机字体缩放（引擎内部值）。', 'MFD cam font scale', 'MFD camera font scale (engine value).'],
  enginesinfraredbrightnessmult: ['发动机红外亮度倍率', '发动机红外亮度倍率（引擎内部值）。', 'Engines infra-red brightness mult', 'Engine infra-red brightness multiplier (engine value).'],
  dmgpropeller: ['螺旋桨损伤', '螺旋桨损伤模型字段。', 'Dmg propeller', 'Propeller damage-model field.'],
  show: ['显示', '显示/隐藏开关。', 'Show', 'Show/hide toggle.'],
  stick_ailerons1: ['驾驶杆·副翼 1', '驾驶杆副翼通道 1（引擎内部值）。', 'Stick ailerons 1', 'Stick-aileron channel 1 (engine value).'],
  cutprobabilitymult: ['切断概率倍率', '机翼切断概率倍率（引擎内部值）。', 'Cut probability mult', 'Wing-cut probability multiplier (engine value).'],
  mulmass: ['质量倍率', '质量倍率（引擎内部值）。', 'Mul mass', 'Mass multiplier (engine value).'],
  gunnerscount: [' gunner 数量', ' gunner 数量。', 'Gunners count', 'Number of gunners.'],
  numspawnsperbattlesimulation: ['全真每战生成数', '全真模式每战生成数量。', 'Num spawns per battle (simulation)', 'Spawns per battle, simulation mode.'],
  numspawnsperbattlearcade: ['街机每战生成数', '街机模式每战生成数量。', 'Num spawns per battle (arcade)', 'Spawns per battle, arcade mode.'],
  numspawnsperbattlehistorical: ['历史每战生成数', '历史模式每战生成数量。', 'Num spawns per battle (historical)', 'Spawns per battle, historical mode.'],
  staticaimpitch: ['静态瞄准俯仰', '静态瞄准俯仰角（°，引擎内部值）。', 'Static aim pitch', 'Static aiming pitch (°, engine value).'],
  addmrank: ['附加军衔', '附加军衔字段。', 'Add rank', 'Additional rank field.'],
  texture: ['贴图', '贴图资源引用。', 'Texture', 'Texture resource reference.'],
  backgroundtexcoord: ['背景贴图坐标', '背景贴图坐标（引擎内部值）。', 'Background tex coord', 'Background texture coordinates (engine value).'],
  valuetextsize: ['数值文本大小', '数值文本大小（引擎内部值）。', 'Value text size', 'Value text size (engine value).'],
  arrowsize: ['箭头大小', '箭头大小（引擎内部值）。', 'Arrow size', 'Arrow size (engine value).'],
  seat: ['座椅', '座椅字段。', 'Seat', 'Seat field.'],
  linewidthscale: ['线宽缩放', '线宽缩放（引擎内部值）。', 'Line width scale', 'Line-width scale (engine value).'],
  rangelamps: ['距离灯', '距离灯字段。', 'Range lamps', 'Range-lamps field.'],
  priority: ['优先级', '优先级（引擎内部值）。', 'Priority', 'Priority (engine value).'],
  tracklamp: ['航迹灯', '航迹灯字段。', 'Track lamp', 'Track-lamp field.'],
};

// ─── Naval (ship) name-based fields ──────────────────────────────────────────


function describeNavalFamily(p, lang) {
  const name = p.name || '';
  const lower = name.toLowerCase();
  const isEn = lang === 'en';
  const e = ownLookup(NAVAL, lower);
  if (e) return isEn ? { zh: e[2], effect: e[3] } : { zh: e[0], effect: e[1] };
  return null;
}



function describeStructFamily(domain, p, lang) {
  if (domain === 'aircraft' || domain === 'helicopter') return describeAircraftFamily(p, lang);
  if (domain === 'weapon') return describeWeaponFamily(p, lang);
  if (domain === 'ground') return describeGroundFamily(p, lang);
  if (domain === 'naval') return describeNavalFamily(p, lang);
  if (domain === 'global') return describeGlobalFamily(p, lang);
  return null;
}



function describeParamEn(p, domain) {
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const segs = pathStr ? pathStr.split('/') : [];
  const parentRaw = blkSegmentName((segs[segs.length - 1] || '').replace(/\[\d+\]$/, ''));
  const domLbl = ownLookup(DOMAIN_LABELS, domain);
  const dLabel = (domLbl && domLbl[1]) || (domain === 'wpcost' ? 'Economy (wpcost)' : 'BLK Parameter');

  // `item__id:i` is an instance id, not a generic enum: answer before any domain dictionary
  // (the infantry dictionary has a broad `value` entry that would otherwise win on the EN side).
  if (domain !== 'wpcost' && lower === 'value' && parentRaw.toLowerCase() === 'item__id') {
    return { zh: 'Item instance id', effect: 'Instance id of this gun or item (item__id), generated by the game; keep the default.' };
  }

  // L1. Context-sensitive rules run FIRST (matching Chinese precedence, including infantry_weapon).
  const ctxBucketEn = CONTEXT_RULES_BY_NAME.get(lower);
  if (ctxBucketEn) {
    for (let i = 0; i < ctxBucketEn.length; i++) {
      const entry = ctxBucketEn[i];
      if (entry.domains && !entry.domains.includes(domain)) continue;
      if (!entry.rule.enZh && !entry.rule.enEffect) continue;
      if (pathLower.includes(entry.pathLower)) {
        return { zh: entry.rule.enZh || humanizeParamKey(name), effect: entry.rule.enEffect || '' };
      }
    }
  }

  // L2. Per-domain English dictionaries (including infantry_weapon + keyed path rules).
  if (domain === 'infantry_weapon') {
    const enMeta = ownLookup(DOMAIN_PARAM_META_EN.infantry_weapon || {}, name)
      || ownLookup(DOMAIN_META_EN_LOWER.infantry_weapon || {}, lower);
    if (enMeta) return { zh: enMeta.label, effect: enMeta.effect };
    const hpM = /^hitpower(\d+)m$/i.exec(name);
    if (hpM) {
      return {
        zh: 'Hit power at ' + hpM[1] + ' m',
        effect: 'Hit power multiplier at ' + hpM[1] + ' m (stored as [factor, distance]); one node of the damage falloff curve, typically 0.5–1.6.',
      };
    }
    const pathRule = matchPathRule('infantry_weapon', pathStr);
    if (pathRule) {
      return { zh: fillPathRule(pathRule.enLabel, name, pathStr), effect: fillPathRule(pathRule.enEffect, name, pathStr) };
    }
  }

  const enDomain = ownLookup(DOMAIN_PARAM_META_EN, domain);
  if (enDomain) {
    const enExact = ownLookup(enDomain, name) || ownLookup(DOMAIN_META_EN_LOWER[domain] || {}, lower);
    if (enExact) return { zh: enExact.label, effect: enExact.effect };
  }

  if (isDataIdentifierParam(name, pathStr)) {
    return { zh: 'Data identifier (not a user parameter)', effect: 'Template name, resource path, id or dynamic key; it is not a tunable number and must be a valid identifier the engine accepts.' };
  }
  // Structural families (i18n-99-recovery): shared zh/en family descriptions.
  const structFam = describeStructFamily(domain, p, 'en');
  if (structFam) return structFam;
  if ((domain === 'aircraft' || domain === 'helicopter') && pathLower.includes('cockpit/devices')) {
    const ins = matchInstrumentSuffix(name);
    if (ins) {
      const suffixEn = ins.suffix ? ', suffix ' + ins.suffix : '';
      const idxEn = ins.index ? ' (pointer ' + ins.index + suffixEn + ')' : (ins.suffix ? ' (suffix ' + ins.suffix + ')' : '');
      return { zh: INSTRUMENT_BASE_EN[ins.base] + ' gauge' + idxEn, effect: 'Scale [min, max] of this gauge pointer; ' + (ins.index ? 'the number is pointer ' + ins.index + ' on the same gauge' : 'no pointer number') + (ins.suffix ? ', and ' + ins.suffix + ' is only the stock naming suffix' : '') + ', not a proven unit conversion.' };
    }
  }
  // Path-scoped parameter families whose bare names repeat across blocks (English side).
  if (domain === 'ground') {
    if (pathLower.includes('torqformula') && /^[abc]$/.test(lower)) return { zh: 'Engine torque curve coefficient ' + lower.toUpperCase(), effect: 'Coefficient of the torque-versus-RPM fit used by the engine torque model.' };
    if (pathLower.includes('movablesuspension') && lower === 'speed') return { zh: 'Movable suspension speed (engine value)', effect: 'Movement speed of the movable suspension part.' };
    if (pathLower.includes('movablesuspension') && lower === 'maxspeedformove') return { zh: 'Movable suspension maximum speed (engine value)', effect: 'Maximum movement speed of the movable suspension part.' };
    if (pathLower.includes('activeprotectionsystem')) {
      if (lower === 'verangles') return { zh: 'APS vertical intercept angle range', effect: 'Vertical angle range the APS can intercept.' };
      if (lower === 'horangles') return { zh: 'APS horizontal intercept angle range', effect: 'Horizontal angle range the APS can intercept.' };
      if (lower === 'targetspeed') return { zh: 'APS target speed threshold (engine value)', effect: 'Speed threshold for an interceptable target.' };
      if (lower === 'shotcount') return { zh: 'APS interceptor count', effect: 'Number of interceptors fired per engagement.' };
    }
  }
  if (domain === 'aircraft') {
    if (/^anglesmultiplierpitch2d/i.test(name)) return { zh: 'Elevator pitch-angle multiplier node ' + name.replace(/^anglesmultiplierpitch2d/i, ''), effect: 'Elevator pitch-moment multiplier node interpolated over AoA/Mach.' };
    if (pathLower.includes('autopilot/pitch')) {
      if (lower === 'ratemax0' || lower === 'ratemax1') return { zh: 'Pitch rate limit (group ' + lower.slice(-1) + ')', effect: 'Angular-rate limit of the autopilot pitch channel.' };
      if (lower === 'aoalimitsmult0' || lower === 'aoalimitsmult1') return { zh: 'AoA limit multiplier (group ' + lower.slice(-1) + ')', effect: 'Multiplier on the autopilot angle-of-attack limit.' };
      const rate = /^ratemax([2-4])$/.exec(lower);
      if (rate) return { zh: 'Pitch rate limit (group ' + rate[1] + ')', effect: 'Angular-rate limit of the autopilot pitch channel.' };
      const aoa = /^aoalimitsmaneuverabilitymult([01])$/.exec(lower);
      if (aoa) return { zh: 'Manoeuvre AoA limit multiplier (group ' + aoa[1] + ')', effect: 'Multiplier on the autopilot AoA limit in manoeuvre mode.' };
    }
    if (pathLower.includes('fueldumpingsettings')) {
      const fd = { burntriggerjetlength: 'fuel-dump burn trigger jet length', burntriggermaxdistance: 'fuel-dump burn trigger max distance', maxemission: 'fuel-dump max emission rate', signal: 'fuel-dump signal type', loswidthincrease: 'fuel-dump line-of-sight width increase' };
      const fdVal = ownLookup(fd, lower);
      if (fdVal) return { zh: fdVal.charAt(0).toUpperCase() + fdVal.slice(1), effect: 'Engine-internal ' + fdVal + ' parameter in the fuel-dumping settings.' };
    }
    if (pathLower.includes('hook')) {
      if (lower === 'coeffhookj') return { zh: 'Arresting hook J coefficient', effect: 'J coefficient of the arresting-hook spring/damper model.' };
      if (lower === 'hookdeflectionangles') return { zh: 'Arresting hook deflection range', effect: 'Allowed deflection angle range of the arresting hook.' };
      if (lower === 'hookcxdiap') return { zh: 'Arresting hook drag coefficient', effect: 'Aerodynamic drag coefficient of the arresting hook.' };
      if (lower === 'hookmass') return { zh: 'Arresting hook mass (engine value)', effect: 'Mass parameter of the arresting hook.' };
    }
    if (pathLower.includes('fueldumpingsettings') && lower === 'minwepspeed') return { zh: 'Minimum IAS for fuel dumping (engine value)', effect: 'Lowest indicated airspeed at which fuel dumping is allowed.' };
  }
  if (domain === 'helicopter') {
    if (pathLower.includes('autopilot/throttle')) {
      if (lower === 'altmax') return { zh: 'Altitude-hold maximum altitude (engine value)', effect: 'Maximum altitude used by altitude hold.' };
      if (lower === 'altdeadzone') return { zh: 'Altitude-hold dead zone (engine value)', effect: 'Dead zone in which altitude hold does not correct.' };
      if (lower === 'altholdclimbtreshold') return { zh: 'Altitude-hold climb threshold (engine value)', effect: 'Threshold that triggers a climb correction in altitude hold.' };
    }
    if (pathLower.includes('autopilot/')) {
      const ap = { posmax: 'position limit', posdeadzone: 'position dead zone', posholdveltreshold: 'position-hold speed threshold', anglelimbyraltitude: 'angle limit by radio altitude', headingdeadzone: 'heading dead zone', headingholdratetreshold: 'heading-hold rate threshold', axestreshold: 'axis threshold', rolllimbyraltitude: 'roll limit by radio altitude', pitchlimbyraltitude: 'pitch limit by radio altitude', veldeadzone: 'velocity dead zone' };
      const apVal = ownLookup(ap, lower);
      if (apVal) return { zh: 'Autopilot ' + apVal + ' (engine value)', effect: 'Engine-internal ' + apVal + ' of this autopilot channel.' };
    }
    if (pathLower.includes('cockpit/devices')) {
      if (lower === 'prop_rpm') return { zh: 'Propeller RPM indicator parameter', effect: 'Display parameter of the cockpit propeller RPM gauge.' };
      if (lower === 'aviahorizon_pitch1') return { zh: 'Attitude indicator pitch parameter 1', effect: 'Pitch display parameter 1 of the cockpit attitude indicator.' };
      if (lower === 'aviahorizon_roll1') return { zh: 'Attitude indicator roll parameter 1', effect: 'Roll display parameter 1 of the cockpit attitude indicator.' };
    }
    if (lower === 'maxclimbratenom') return { zh: 'Nominal maximum climb rate (engine value)', effect: 'Nominal maximum climb rate in the aircraft passport.' };
    if (lower === 'arcadelimitwepmultiplier') return { zh: 'Arcade WEP-limit multiplier', effect: 'Multiplier limiting WEP (war emergency power) in arcade mode; WEP is a power setting, not a weapon.' };
    if (pathLower.includes('gear')) {
      if (lower === 'centergeartype') return { zh: 'Centre gear type', effect: 'Layout type of the centre landing gear.' };
      if (lower === 'frontalspringsheight') return { zh: 'Front gear spring height (engine value)', effect: 'Static height of the front gear spring.' };
      if (lower === 'tailspringsheight') return { zh: 'Tail gear spring height (engine value)', effect: 'Static height of the tail gear spring.' };
      if (lower === 'frontalspringscoeff') return { zh: 'Front gear spring coefficient', effect: 'Stiffness coefficient of the front gear spring.' };
      if (lower === 'tailspringscoeff') return { zh: 'Tail gear spring coefficient', effect: 'Stiffness coefficient of the tail gear spring.' };
      if (lower === 'leftwheelradius') return { zh: 'Left wheel radius (engine value)', effect: 'Radius of the left landing-gear wheel.' };
      if (lower === 'rightwheelradius') return { zh: 'Right wheel radius (engine value)', effect: 'Radius of the right landing-gear wheel.' };
      if (lower === 'centerwheelradius') return { zh: 'Centre wheel radius (engine value)', effect: 'Radius of the centre landing-gear wheel.' };
    }
    if (pathLower.includes('cockpit/devices') && lower === 'radio_altitude') return { zh: 'Radio altimeter parameter (engine value)', effect: 'Display/range parameter of the cockpit radio altimeter.' };
    if (pathLower.includes('cockpit/hmdblock') && lower === 'norm') return { zh: 'HMD normalisation parameter', effect: 'Normal or normalisation parameter of the HMD device.' };
  }
  if (domain === 'naval') {
    const splash = /^(side|bow)splash(speedmult|updirmult|spawnrate|normalmult|emissioncurve)$/i.exec(name);
    if (splash) {
      const side = splash[1].toLowerCase() === 'side' ? 'side' : 'bow';
      const map = { speedmult: 'speed multiplier', updirmult: 'up-direction multiplier', spawnrate: 'spawn rate', normalmult: 'normal multiplier', emissioncurve: 'emission curve' };
      return { zh: side.charAt(0).toUpperCase() + side.slice(1) + ' splash ' + map[splash[2].toLowerCase()], effect: 'Visual ' + side + ' splash ' + map[splash[2].toLowerCase()] + ' parameter.' };
    }
    if (pathLower.includes('shipsinkingfx') && lower === 'pos') return { zh: 'Sinking FX spawn position [x,y,z]', effect: 'Relative position of a ship-sinking effect emitter.' };
    if (pathLower.includes('wreckedparts') && lower === 'idx') return { zh: 'Wreck part index', effect: 'Index of this wreck part in the wreck list.' };
    if (pathLower.includes('unitfx')) {
      if (lower === 'fxactminsplashrad') return { zh: 'FX minimum splash radius (engine value)', effect: 'Smallest splash radius that triggers this effect.' };
      if (lower === 'fxacthitrad') return { zh: 'FX hit radius (engine value)', effect: 'Hit-detection radius of this effect.' };
    }
    if (pathLower.includes('sensors/sensor')) {
      if (lower === 'boxpos') return { zh: 'Sensor collision-box position [x,y,z]', effect: 'Sensor collision box position relative to the hull.' };
      if (lower === 'sensordmpartindex') return { zh: 'Sensor damage-part index', effect: 'Damage-model part index of this sensor.' };
    }
    if (pathLower.includes('torpedoes_movement_mode')) {
      if (lower === 'disttolive') return { zh: 'Torpedo effective distance (engine value)', effect: 'Distance over which the torpedo stays effective.' };
      if (lower === 'maxspeedinwater') return { zh: 'Torpedo maximum speed in water (engine value)', effect: 'Maximum torpedo speed in water.' };
    }
    if (pathLower.includes('damageparts') && lower === 'kineticprotectionequivalentpermeter') return { zh: 'Kinetic protection equivalent per metre (engine value)', effect: 'Kinetic protection equivalent per metre of this part.' };
    if (pathLower.includes('supportplane') && lower === 'planestartspeed') return { zh: 'Support plane start speed (engine value)', effect: 'Initial speed of the support aircraft when called in.' };
    if (pathLower.includes('radaranimations') && lower === 'animatedradaridx') return { zh: 'Animated radar index', effect: 'Sensor/radar index used by this antenna animation.' };
  }

  if (domain !== 'wpcost' && lower === 'value' && parentRaw) {
    if (parentRaw.toLowerCase() === 'item__id') {
      return { zh: 'Item instance id', effect: 'Instance id of this gun or item (item__id), generated by the game; keep the default.' };
    }
    if (pathLower.includes('digitaldevices')) return { zh: 'Digital gauge data-source key', effect: 'Data-source key read by the digital gauge (e.g. total_fuel), read directly by the GUI.' };
    const label = humanizeParamKey(parentRaw.replace(/^set/i, '') || parentRaw) + ' Value';
    const eff = p.type === 'bool'
      ? 'Boolean toggle for "' + parentRaw + '" (true = enable, false = disable).'
      : p.type === 'string'
        ? 'Target identifier or mode string for "' + parentRaw + '".'
        : 'Numeric target value applied by "' + parentRaw + '".';
    return { zh: label, effect: eff };
  }

  const label = humanizeParamKey(name);

  if (lower === 'maxfwdspeed') {
    return { zh: label, effect: domain === 'naval' ? 'Simplified / AI maximum forward speed (km/h); the real ship top speed comes from ShipPhys/engines/maxSpeed (stock Yamato: 14.04 m/s).' : 'Simplified / AI maximum forward speed (km/h); player tank top speed is governed by VehiclePhys.' };
  }
  if (lower === 'maxrevspeed') {
    return { zh: label, effect: domain === 'naval' ? 'Simplified / AI maximum reverse speed (km/h); the real reverse speed comes from ShipPhys.' : 'Simplified / AI maximum reverse speed (km/h).' };
  }
  if (lower === 'speedyaw') {
    return { zh: label, effect: (domain === 'aircraft' || domain === 'helicopter') ? 'Turret or optical gimbal horizontal traverse speed (deg/s).' : (domain === 'naval' ? 'Naval gun turret horizontal traverse speed (deg/s).' : 'Turret horizontal traverse speed (deg/s).') };
  }
  if (lower === 'speedpitch') {
    return { zh: label, effect: (domain === 'aircraft' || domain === 'helicopter') ? 'Turret or optical gimbal elevation speed (deg/s).' : 'Gun vertical elevation speed (deg/s).' };
  }
  if (lower === 'power') {
    return { zh: label, effect: domain === 'sensor' ? 'Radar transmitter power (W); higher values increase detection and lock range.' : 'Engine power output (hp); higher values improve acceleration and climb.' };
  }
  if (lower === 'rangemax') {
    return { zh: label, effect: domain === 'sensor' ? 'Maximum radar detection and tracking range (m).' : 'Maximum effective weapon or missile range (m).' };
  }
  if (lower === 'ratio' && pathLower.includes('gearratios')) {
    return { zh: label, effect: 'Gearbox gear ratio list (negative = reverse, 0 = neutral, positive = forward); smaller magnitude yields higher speed.' };
  }
  if (lower === 'mass') {
    if (domain === 'weapon') return { zh: label, effect: 'Projectile or missile mass (kg); affects kinetic energy, retention, and thrust-to-weight.' };
    if (domain === 'naval') return { zh: label, effect: 'Vessel displacement or component mass (kg).' };
    return { zh: label, effect: 'Component or vehicle mass (kg).' };
  }
  if (lower === 'value' && domain === 'wpcost') {
    return { zh: label, effect: 'Silver Lions (SL) purchase cost.' };
  }
  if (domain === 'wpcost') {
    const shipAngle = /^ship(maincaliber|aux|antiair)maxangle_(.+)$/i.exec(name);
    if (shipAngle) {
      const cls = shipAngle[1].toLowerCase() === 'maincaliber' ? 'main gun' : (shipAngle[1].toLowerCase() === 'aux' ? 'secondary gun' : 'anti-air gun');
      return { zh: 'Maximum ' + cls + ' elevation (key: ' + shipAngle[2] + ')', effect: 'Largest elevation allowed for this naval gun; the key is the weapon id and the value an angle (engine value, angle unit unconfirmed).' };
    }
    if (pathLower.includes('bulletsiconparams')) return { zh: 'Ammo icon parameter (key: ' + name + ')', effect: 'Entry of this weapon in the ammo-icon parameter table; the key is the weapon id and the value the icon parameter.' };
  }
  if (pathLower.includes('set_tex') && lower === 'param') return { zh: 'Skin texture parameter name', effect: 'Texture parameter replaced by this skin set_tex entry (e.g. camo_skin_tex).' };
  const coreEn = ownLookup(EN_CORE_EFFECTS, lower);
  if (coreEn) {
    return { zh: label, effect: coreEn };
  }

  const ctx = parentRaw ? (' under ' + parentRaw) : '';
  const endsWithNode = lower.endsWith('dm') || lower.endsWith('dp') || lower.endsWith('node') || lower.includes('emitter') || lower.includes('flash');
  let eff = '';
  if (p.type === 'string' && endsWithNode) {
    eff = '3D model or damage-model node binding' + ctx + '; keep default unless remapping geometry.';
  } else if (p.type === 'bool') {
    eff = dLabel + ' boolean toggle' + ctx + ' (true = enabled, false = disabled).';
  } else if (p.type === 'string') {
    eff = dLabel + ' asset path, preset, or identifier' + ctx + '.';
  } else if (lower.includes('delay') || lower.includes('time') || lower.includes('reload') || lower.includes('replenish')) {
    eff = 'Duration / timing parameter' + ctx + '; smaller values respond or cycle faster.';
  } else if (domain === 'wpcost' && (lower.includes('cost') || lower.includes('price') || lower.includes('repair'))) {
    eff = 'Economy cost parameter' + ctx + '; lower values reduce SL/GE cost (0 = free).';
  } else if (lower.includes('repair')) {
    eff = 'Field repair / damage-control parameter' + ctx + '.';
  } else if (lower.includes('mul') || lower.includes('mult') || lower.includes('coef') || lower.includes('factor') || lower.includes('scale')) {
    eff = 'Multiplier / scaling coefficient' + ctx + '.';
  } else if (lower.includes('speed') || lower.includes('vel') || lower.includes('accel') || lower.includes('power') || lower.includes('thrust') || lower.includes('rpm')) {
    eff = 'Performance parameter' + ctx + '; higher values generally increase speed, output, or responsiveness.';
  } else if (lower.includes('armor') || lower.includes('hp') || lower.includes('thickness')) {
    eff = 'Protection / durability parameter' + ctx + '; higher values improve survivability.';
  } else if (lower.includes('chance') || lower.includes('prob')) {
    eff = 'Probability / weight parameter' + ctx + '; set to 0 to disable trigger.';
  } else if (lower.includes('angle') || lower.includes('yaw') || lower.includes('pitch') || lower.includes('fov') || lower.includes('limit')) {
    eff = 'Angle / arc limit parameter' + ctx + '.';
  } else if (p.repeated) {
    eff = 'Multi-value list' + ctx + '; comma-separated entries rewritten in order on save.';
  } else if (p.type && (p.type.startsWith('point') || p.type.startsWith('ipoint'))) {
    eff = dLabel + ' vector/range parameter' + ctx + '.';
  } else {
    eff = dLabel + ' numeric parameter' + ctx + '.';
  }
  return { zh: label, effect: eff };
}

function describeParam(p, domain) {
  if (lang === 'en') return describeParamEn(p, domain);
  const name = p.name || '';
  const pathStr = p.pathStr || '';
  const pathLower = pathStr.toLowerCase();
  const lower = name.toLowerCase();
  const isWpcostDomain = domain === 'wpcost';

  // 0. Context-sensitive 'value' outside wpcost.blk (e.g. radar FSM setEnabled/value, setCenterAzimuth/value)
  if (!isWpcostDomain && lower === 'value') {
    const segs = pathStr ? pathStr.split('/') : [];
    const parentRaw = blkSegmentName((segs[segs.length - 1] || '').replace(/\[\d+\]$/, ''));
    const parentLow = parentRaw.toLowerCase();
    if (parentLow === 'item__id') {
      return { zh: '物品实例编号', effect: '该枪械/物品的实例编号（item__id），由游戏生成，一般保持默认。' };
    }
    if (pathLower.includes('digitaldevices')) return { zh: '数字仪表数据源键', effect: '数字仪表读取的数据源键（如 total_fuel），GUI 直接读取。' };
    const fsmZh = ownLookup(FSM_ACTION_ZH, parentLow);
    if (fsmZh) {
      return {
        zh: fsmZh[0] + ' (' + parentRaw + ')',
        effect: fsmZh[1],
      };
    }
    const stripped = parentRaw.replace(/^set/i, '');
    const pTokens = tokenizeParamName(stripped || parentRaw);
    const pZh = [];
    for (const tk of pTokens) {
      const z = ownLookup(TOKEN_ZH, tk);
      if (z && !pZh.includes(z)) pZh.push(z);
    }
    const targetName = pZh.length > 0 ? pZh.slice(0, 4).join('·') : (parentRaw || '当前项');
    if (p.type === 'bool') {
      return { zh: targetName + ' 开关设定值', effect: '针对「' + (parentRaw || '当前动作') + '」的布尔设定值：true 为启用/开启，false 为关闭。' };
    }
    if (p.type === 'string') {
      return { zh: targetName + ' 标识设定值', effect: '针对「' + (parentRaw || '当前动作') + '」指定的目标模式名、节点名或配置标识。' };
    }
    return { zh: targetName + ' 设定数值', effect: '针对「' + (parentRaw || '当前动作') + '」写入的目标数值。' };
  }

  // L1. Context-sensitive rules (evaluated FIRST; pre-indexed by lower-cased name)
  const ctxBucket = CONTEXT_RULES_BY_NAME.get(lower);
  if (ctxBucket) {
    for (let i = 0; i < ctxBucket.length; i++) {
      const entry = ctxBucket[i];
      if (entry.domains && !entry.domains.includes(domain)) continue;
      if (pathLower.includes(entry.pathLower)) {
        return { zh: entry.rule.zh, effect: entry.rule.effect };
      }
    }
  }

  // L2. Per-domain dedicated dictionary (all 10 domains)
  const domDict = ownLookup(DOMAIN_PARAM_META, domain);
  if (domDict) {
    const domExact = ownLookup(domDict, name);
    if (domExact) return domExact;
    const domLower = DOMAIN_META_LOWER[domain];
    if (domLower && domLower[lower]) return domLower[lower];
  }
  // Keyed object blocks (attachment ids, inventory items, wear slots): only the path can label them.
  const infantryPathRule = matchPathRule(domain, pathStr);
  if (infantryPathRule) {
    return {
      zh: fillPathRule(infantryPathRule.zhLabel, name, pathStr),
      effect: fillPathRule(infantryPathRule.zhEffect, name, pathStr),
    };
  }
  // Data identifiers are named as data, not described as tunable numbers.
  if (isDataIdentifierParam(name, pathStr)) {
    return { zh: '数据标识（非用户参数）', effect: '该字段是模板名、资源路径、ID 或动态键，不是可调数值；修改需填有效标识，并由游戏内核校验。' };
  }
  // Structural families (i18n-99-recovery): shared zh/en family descriptions.
  const structFam = describeStructFamily(domain, p, 'zh');
  if (structFam) return structFam;
  if ((domain === 'aircraft' || domain === 'helicopter') && pathLower.includes('cockpit/devices')) {
    const ins = matchInstrumentSuffix(name);
    if (ins) {
      const suffixZh = ins.suffix ? '，后缀 ' + ins.suffix : '';
      const idxZh = ins.index ? '（第 ' + ins.index + ' 指针' + suffixZh + '）' : (ins.suffix ? '（后缀 ' + ins.suffix + '）' : '');
      return { zh: INSTRUMENT_BASE_ZH[ins.base] + '仪表' + idxZh, effect: '该仪表指针的 [最小, 最大] 刻度值；' + (ins.index ? '数字表示同一仪表的第 ' + ins.index + ' 组指针/刻度' : '无指针编号') + (ins.suffix ? '，后缀 ' + ins.suffix + ' 仅为原版命名' : '') + '，不能据此断言单位换算。' };
    }
  }
  // Path-scoped parameter families whose bare names repeat across blocks.
  if (domain === 'ground') {
    if (pathLower.includes('torqformula') && /^[abc]$/.test(lower)) return { zh: '发动机扭矩曲线系数 ' + lower.toUpperCase(), effect: '扭矩-转速拟合公式的系数，参与发动机扭矩计算。' };
    if (pathLower.includes('movablesuspension') && lower === 'speed') return { zh: '悬挂可动部分速度（引擎内部值）', effect: '悬挂可动部件的运动速度。' };
    if (pathLower.includes('movablesuspension') && lower === 'maxspeedformove') return { zh: '悬挂移动最大速度（引擎内部值）', effect: '悬挂可动部件的最大运动速度。' };
    if (pathLower.includes('activeprotectionsystem')) {
      if (lower === 'verangles') return { zh: '主动防护垂直拦截角范围', effect: 'APS 可拦截的垂直角度范围。' };
      if (lower === 'horangles') return { zh: '主动防护水平拦截角范围', effect: 'APS 可拦截的水平角度范围。' };
      if (lower === 'targetspeed') return { zh: '主动防护目标速度阈值（引擎内部值）', effect: 'APS 判定可拦截目标的速度阈值。' };
      if (lower === 'shotcount') return { zh: '主动防护拦截弹数量', effect: 'APS 一次可发射的拦截弹数量。' };
    }
  }
  if (domain === 'aircraft') {
    if (/^anglesmultiplierpitch2d/i.test(name)) return { zh: '升降舵俯仰角倍率表节点 ' + name.replace(/^anglesmultiplierpitch2d/i, ''), effect: '按迎角/马赫插值的升降舵俯仰力矩倍率节点。' };
    if (pathLower.includes('autopilot/pitch')) {
      if (lower === 'ratemax0' || lower === 'ratemax1') return { zh: '俯仰角速度上限（第 ' + lower.slice(-1) + ' 组）', effect: '自动驾驶俯仰通道的角速度上限。' };
      if (lower === 'aoalimitsmult0' || lower === 'aoalimitsmult1') return { zh: '迎角限制倍率（第 ' + lower.slice(-1) + ' 组）', effect: '自动驾驶迎角限制的倍率。' };
      const rate = /^ratemax([2-4])$/.exec(lower);
      if (rate) return { zh: '俯仰角速度上限（第 ' + rate[1] + ' 组）', effect: '自动驾驶俯仰通道的角速度上限。' };
      const aoa = /^aoalimitsmaneuverabilitymult([01])$/.exec(lower);
      if (aoa) return { zh: '机动模式迎角限制倍率（第 ' + aoa[1] + ' 组）', effect: '机动模式下自动驾驶迎角限制的倍率。' };
    }
    if (pathLower.includes('fueldumpingsettings')) {
      const fd = { burntriggerjetlength: '放油燃烧触发射流长度', burntriggermaxdistance: '放油燃烧触发最大距离', maxemission: '放油最大排放率', signal: '放油信号类型', loswidthincrease: '放油视线宽度增量' };
      const fdVal = ownLookup(fd, lower);
      if (fdVal) return { zh: fdVal, effect: '空中放油设置中的' + fdVal + '参数；引擎内部值。' };
    }
    if (pathLower.includes('hook')) {
      if (lower === 'coeffhookj') return { zh: '着舰钩 J 系数', effect: '着舰钩阻尼/弹簧模型的 J 系数。' };
      if (lower === 'hookdeflectionangles') return { zh: '着舰钩偏转角范围', effect: '着舰钩允许的偏转角度范围。' };
      if (lower === 'hookcxdiap') return { zh: '着舰钩阻力系数', effect: '着舰钩的气动阻力系数。' };
      if (lower === 'hookmass') return { zh: '着舰钩质量（引擎内部值）', effect: '着舰钩的质量参数。' };
    }
    if (pathLower.includes('fueldumpingsettings') && lower === 'minwepspeed') return { zh: '放油最低表速（引擎内部值）', effect: '允许空中放油的最低表速。' };
  }
  if (domain === 'helicopter') {
    if (pathLower.includes('autopilot/throttle')) {
      if (lower === 'altmax') return { zh: '高度保持最大高度（引擎内部值）', effect: '自动驾驶高度保持的最大高度。' };
      if (lower === 'altdeadzone') return { zh: '高度保持死区（引擎内部值）', effect: '高度保持不修正的死区范围。' };
      if (lower === 'altholdclimbtreshold') return { zh: '高度保持爬升阈值（引擎内部值）', effect: '触发高度保持爬升修正的阈值。' };
    }
    if (pathLower.includes('autopilot/')) {
      const ap = { posmax: '位置上限', posdeadzone: '位置死区', posholdveltreshold: '位置保持速度阈值', anglelimbyraltitude: '随无线电高度的角度限制', headingdeadzone: '航向死区', headingholdratetreshold: '航向保持速率阈值', axestreshold: '轴阈值', rolllimbyraltitude: '随无线电高度的滚转限制', pitchlimbyraltitude: '随无线电高度的俯仰限制', veldeadzone: '速度死区' };
      const apVal = ownLookup(ap, lower);
      if (apVal) return { zh: '自动驾驶' + apVal + '（引擎内部值）', effect: '该自动驾驶通道的' + apVal + '参数。' };
    }
    if (pathLower.includes('cockpit/devices')) {
      if (lower === 'prop_rpm') return { zh: '螺旋桨转速指示参数', effect: '座舱螺旋桨转速表的显示参数。' };
      if (lower === 'aviahorizon_pitch1') return { zh: '地平仪俯仰指示参数 1', effect: '座舱地平仪的俯仰指示参数 1。' };
      if (lower === 'aviahorizon_roll1') return { zh: '地平仪滚转指示参数 1', effect: '座舱地平仪的滚转指示参数 1。' };
    }
    if (lower === 'maxclimbratenom') return { zh: '标称最大爬升率（引擎内部值）', effect: '资料卡/飞机护照中的标称最大爬升率。' };
    if (lower === 'arcadelimitwepmultiplier') return { zh: '街机模式WEP限制倍率', effect: '街机模式下WEP（战争应急功率）的限制倍率；WEP 为功率挡位而非武器。' };
    if (pathLower.includes('gear')) {
      if (lower === 'centergeartype') return { zh: '中央起落架类型', effect: '中央起落架的布局类型。' };
      if (lower === 'frontalspringsheight') return { zh: '前起落架弹簧高度（引擎内部值）', effect: '前起落架弹簧的静态高度。' };
      if (lower === 'tailspringsheight') return { zh: '尾起落架弹簧高度（引擎内部值）', effect: '尾起落架弹簧的静态高度。' };
      if (lower === 'frontalspringscoeff') return { zh: '前起落架弹簧系数', effect: '前起落架弹簧刚度系数。' };
      if (lower === 'tailspringscoeff') return { zh: '尾起落架弹簧系数', effect: '尾起落架弹簧刚度系数。' };
      if (lower === 'leftwheelradius') return { zh: '左机轮半径（引擎内部值）', effect: '左起落架机轮半径。' };
      if (lower === 'rightwheelradius') return { zh: '右机轮半径（引擎内部值）', effect: '右起落架机轮半径。' };
      if (lower === 'centerwheelradius') return { zh: '中央机轮半径（引擎内部值）', effect: '中央起落架机轮半径。' };
    }
    if (pathLower.includes('cockpit/devices') && lower === 'radio_altitude') return { zh: '无线电高度表参数（引擎内部值）', effect: '座舱无线电高度表的显示/量程参数。' };
    if (pathLower.includes('cockpit/hmdblock') && lower === 'norm') return { zh: '头显设备法线/归一化参数', effect: '头显（HMD）设备法线或归一化参数。' };
  }
  if (domain === 'naval') {
    const splash = /^(side|bow)splash(speedmult|updirmult|spawnrate|normalmult|emissioncurve)$/i.exec(name);
    if (splash) {
      const side = splash[1].toLowerCase() === 'side' ? '侧向' : '舰首';
      const map = { speedmult: '速度倍率', updirmult: '上方向倍率', spawnrate: '生成率', normalmult: '法线倍率', emissioncurve: '发射曲线' };
      return { zh: side + '水花' + map[splash[2].toLowerCase()], effect: '舰船' + side + '水花特效的' + map[splash[2].toLowerCase()] + '参数，纯视觉。' };
    }
    if (pathLower.includes('shipsinkingfx') && lower === 'pos') return { zh: '沉没特效生成位置 [x,y,z]', effect: '舰船沉没特效发射点的相对位置。' };
    if (pathLower.includes('wreckedparts') && lower === 'idx') return { zh: '残骸部件索引', effect: '该残骸部件在残骸列表中的索引。' };
    if (pathLower.includes('unitfx')) {
      if (lower === 'fxactminsplashrad') return { zh: '特效触发最小溅射半径（引擎内部值）', effect: '该特效触发所需的最小溅射半径。' };
      if (lower === 'fxacthitrad') return { zh: '特效命中半径（引擎内部值）', effect: '该特效的命中判定半径。' };
    }
    if (pathLower.includes('sensors/sensor')) {
      if (lower === 'boxpos') return { zh: '传感器碰撞盒位置 [x,y,z]', effect: '传感器碰撞盒相对舰体的位置。' };
      if (lower === 'sensordmpartindex') return { zh: '传感器毁伤部件索引', effect: '传感器对应的毁伤模型部件索引。' };
    }
    if (pathLower.includes('torpedoes_movement_mode')) {
      if (lower === 'disttolive') return { zh: '鱼雷有效距离（引擎内部值）', effect: '鱼雷保持有效状态的距离。' };
      if (lower === 'maxspeedinwater') return { zh: '鱼雷水中最大速度（引擎内部值）', effect: '鱼雷在水中的最大速度。' };
    }
    if (pathLower.includes('damageparts') && lower === 'kineticprotectionequivalentpermeter') return { zh: '每米动能防护等效值（引擎内部值）', effect: '该部件每米厚度的动能防护等效值。' };
    if (pathLower.includes('supportplane') && lower === 'planestartspeed') return { zh: '支援飞机起始速度（引擎内部值）', effect: '呼叫空中支援时支援飞机的起始速度。' };
    if (pathLower.includes('radaranimations') && lower === 'animatedradaridx') return { zh: '雷达动画关联索引', effect: '雷达天线动画对应的传感器/雷达索引。' };
  }
  // Domain-specific dynamic numbered key patterns
  if (domain === 'sensor') {
    const spM = /^scanPattern(\d+)$/i.exec(name);
    if (spM) return { zh: '扫描模式槽位 ' + spM[1], effect: '指定该扫描模式集合中第 ' + spM[1] + ' 档引用的扫描波束模式名。' };
    const rgM = /^range(\d+)$/i.exec(name);
    if (rgM) return { zh: '雷达屏幕量程档位 ' + rgM[1] + ' (m)', effect: '定义雷达显示器第 ' + rgM[1] + ' 档可切换的量程距离。' };
  }
  if (domain === 'weapon') {
    const ttgM = /^timeToHitToGain(\d+)$/i.exec(name);
    if (ttgM) return { zh: '剩余命中时间-增益节点 ' + ttgM[1], effect: '定义导弹自动驾驶仪随剩余飞行时间调节控制增益的第 ' + ttgM[1] + ' 组插值点。' };
  }
  if (domain === 'wpcost') {
    const shipAngle = /^ship(maincaliber|aux|antiair)maxangle_(.+)$/i.exec(name);
    if (shipAngle) {
      const cls = shipAngle[1].toLowerCase() === 'maincaliber' ? '主炮' : (shipAngle[1].toLowerCase() === 'aux' ? '副炮' : '防空炮');
      return { zh: cls + '最大仰角（键：' + shipAngle[2] + '）', effect: '该舰炮允许的最大仰角；键是武器 ID，值是角度（引擎内部值，角度单位待确认）。' };
    }
    if (pathLower.includes('bulletsiconparams')) return { zh: '弹药图标参数（键：' + name + '）', effect: '该武器在弹药图标参数表中的条目；键是武器 ID，值是图标参数。' };
  }
  if (pathLower.includes('set_tex') && lower === 'param') return { zh: '换装纹理参数名', effect: '皮肤 set_tex 条目中要替换的纹理参数名（如 camo_skin_tex）。' };
  if (domain === 'global') {
    if (pathLower.includes('partweight')) {
      const cls = pathLower.includes('partweightships') ? '海战舰艇' : (pathLower.includes('partweighttanks') ? '陆战载具' : '空战载具');
      return { zh: cls + '部件毁伤权重 (' + name + ')', effect: '摧毁或重创该内构部件（' + name + '）在击毁/助攻收益结算中所占的贡献权重。' };
    }
    if (pathLower.includes('mapnametomode')) {
      return { zh: '地图后缀「' + name + '」模式映射', effect: '将地图文件名后缀 ' + name + ' 映射到对应的游戏玩法模式名称。' };
    }
    if (pathLower.includes('mapintdifftoname')) {
      return { zh: '难度编号 ' + name + ' 对应模式名', effect: '将数字难度索引 ' + name + ' 映射到对应的模式标识字符串。' };
    }
    if (pathLower.includes('ragecost')) {
      return { zh: '特殊模式载具出击消耗 (' + name + ')', effect: '活动/特殊模式中部署载具 ' + name + ' 所需的点数消耗。' };
    }
    if (pathLower.includes('testflight_override')) {
      return { zh: '试飞地图覆盖配置 (' + name + ')', effect: '针对试飞场景 ' + name + ' 指定的替换地图或出生点配置。' };
    }
    if (pathLower.includes('crew_parameters')) {
      const bound = /Low$/i.test(name) ? '白板下限' : (/High$/i.test(name) ? '满级上限' : '曲线参数');
      return { zh: '乘员技能' + bound + ' (' + name + ')', effect: '定义乘员组该项技能在对应等级边界下的生效数值或插值曲线。' };
    }
    if (pathLower.includes('respawn_points') && /^(us|ussr|germ|uk|jp|cn|it|fr|sw|il)_/i.test(name)) {
      return { zh: '载具专属重生点系数 (' + name + ')', effect: '针对具体载具 ' + name + ' 单独设定的出击重生点消耗倍率。' };
    }
    if (pathLower.startsWith('tires/')) {
      return { zh: 'Pacejka 轮胎力学系数 (' + name + ')', effect: 'Pacejka 魔术公式轮胎抓地力、侧滑刚度与回正力矩标定系数（' + name + '）。' };
    }
    if (pathLower.startsWith('fmconstants')) {
      const sub = lower.includes('oil') ? '机油泄漏/温控' : (lower.includes('water') ? '冷却液泄漏/温控' : (lower.includes('wing') || lower.includes('flap') ? '翼面气动' : '全局气动/飞控'));
      return { zh: sub + '常量 (' + name + ')', effect: '全游航空器共享的气动与飞行模型全局常量（' + name + '）。' };
    }
    if (pathLower.startsWith('sensorsconstants')) {
      const sub = lower.includes('afterburner') ? '加力红外特征' : (lower.includes('infrared') ? '红外辐射特征' : (lower.includes('optic') ? '光学可见度特征' : '传感器物理'));
      return { zh: sub + '全局常量 (' + name + ')', effect: '全游导弹导引头与光电传感器计算目标辐射/锁定距离的全局常量（' + name + '）。' };
    }
    if (pathLower.startsWith('autopilot')) {
      return { zh: '自动驾驶飞控参数 (' + name + ')', effect: '控制 AI 或自动平飞/定高/盘旋模式飞控环路的全局参数（' + name + '）。' };
    }
    if (pathLower.startsWith('mouseaim')) {
      return { zh: '鼠标瞄准求解器参数 (' + name + ')', effect: '控制空战鼠标瞄准模式下舵面预测与收敛响应的全局参数（' + name + '）。' };
    }
    if (pathLower.startsWith('instructor')) {
      return { zh: '飞控教官保护参数 (' + name + ')', effect: '控制空战飞控教官防失速、迎角限制与过载保护的全局参数（' + name + '）。' };
    }
    const GLOBAL_BLOCK_SEMANTICS = {
      difficulty_settings: ['难度细分规则', '定义街机/历史/全真各难度档位下的细分行为与物理开关'],
      custom_difficulty: ['自定义难度规则', '定义自定义模式继承与覆盖的难度规则开关'],
      difficulty_presets: ['难度预设参数', '定义街机/历史/全真标准模式预设的规则参数'],
      water: ['水体物理与渲染', '控制海面波浪、浪花、反射与浮力渲染的水体全局参数'],
      scoutpresets: ['轻坦侦察预设', '控制轻型坦克侦察点亮范围、冷却与助攻加成的规则参数'],
      common: ['全局通用战斗参数', '全游共享的通用视角、特效、越界与战斗基础参数'],
      holerenderingradiusconstants: ['弹孔渲染半径常量', '控制不同口径炮弹在装甲表面渲染弹孔尺寸的视觉参数'],
      treedestractible: ['可破坏树木物理', '控制战车撞倒或爆炸摧毁树木时的倒伏与阻尼物理参数'],
      envicovermaterials: ['环境覆盖材质', '控制地面尘土、泥浆、积雪等覆盖层的贴图与混合参数'],
      apex: ['场景物理破坏 (Apex)', '控制建筑与场景可破坏碎块物理模拟的全局性能与参数'],
      terraform: ['动态地形形变', '控制炮弹弹坑与推土铲挖掘动态地形高度图的全局参数'],
      detectdefaults: ['默认视野侦测规则', '控制敌我载具目视发现距离、视角衰减与延迟的全局参数'],
      tracers: ['曳光弹渲染参数', '控制炮弹曳光头部发光、噪声与缩放的纯视觉参数'],
      outline: ['车库检视/描边渲染', '控制车库 X 光内构与装甲检视高亮描边的纯视觉参数'],
      windeffects: ['爆炸冲击波风场', '控制爆炸与开火对周围植被、烟雾施加风场推力的参数'],
      tankdirt: ['车体泥尘沾染特效', '控制陆战载具行驶在泥地/沙地时车身沾染泥尘的视觉参数'],
      reactivguiblk: ['座舱平显/HUD 界面', '控制现代飞机平显（HUD）与武器瞄准界面的显示参数'],
      vapor: ['跨音速边条拉烟特效', '控制大迎角边条涡流冷凝拉烟密度与阈值的视觉参数'],
      targeting: ['目标锁定与切换规则', '控制镜头锁定目标的最大距离、角度与自动切换逻辑'],
      globe: ['世界地图地球仪渲染', '控制主界面与任务简报地球仪光照、云层与旋转的视觉参数'],
      se_globe: ['世界大战地球仪渲染', '控制世界大战战略地球仪光照与显示的视觉参数'],
      ambientwindparams: ['环境风场动画参数', '控制战场草地与树木随风摆动频率与强度的视觉参数'],
      randomgrass: ['地表随机草丛渲染', '控制地表植被密度、视距与淡出过渡的纯视觉参数'],
      burnmarkparameters: ['焦痕/烧灼贴花参数', '控制炮口焰与火灾在载具表面留下焦黑痕迹的视觉参数'],
      joysticksettings: ['摇杆与镜头限位设置', '控制外设摇杆轴灵敏度与战车/VR 镜头限位的全局参数'],
      wodparams: ['炮塔/机身过载晃动', '控制高过载与炮塔旋转时镜头惯性晃动的参数'],
      foamtrails: ['鱼雷/舰艇尾迹泡沫', '控制鱼雷航迹与舰艇尾流白沫的渲染宽度与存续参数'],
      explosionpatch: ['爆炸弹坑贴花规则', '控制爆炸在地面和载具表面生成弹坑贴花的数量与偏移'],
      group_rating: ['AI 编队评分权重', '控制 AI 长机与僚机编队协同战术评估的权重参数'],
      tankbackfirefx: ['战车排气管回火特效', '控制陆战发动机高负荷或打滑时排气管喷火的视觉参数'],
      rendinstopt: ['场景物件 LOD 优化', '控制静态建筑与场景物件渲染细节层次的优化参数'],
      loading: ['加载界面排版参数', '控制游戏加载过场提示文字、进度条位置与淡入参数'],
      floatablepresets: ['水面漂浮物物理预设', '控制水面浮标、残骸等漂浮物体的浮力体素参数'],
      sensorview: ['传感器回放配色参数', '控制传感器/雷达调试与回放视图中各类目标的配色'],
      ikspringseatsdefault: ['座椅弹簧动力学默认参数', '控制乘员座椅减震反向运动学（IK）弹簧阻尼参数'],
      tankenvicover: ['陆战车体环境覆盖参数', '控制陆战载具表面雪/泥/尘环境覆盖层累积规则'],
      destructables: ['场景可破坏物全局参数', '控制围墙、树木、建筑等可破坏场景物体的物理参数'],
      floodfilter: ['聊天防刷屏过滤规则', '控制局内与大厅聊天频率限制与防刷屏阈值'],
      bombreflection: ['航弹水面跳弹规则', '控制航空炸弹低空掠水打水漂跳弹的物理阈值'],
      motion_blur: ['动态模糊渲染参数', '控制画面高速运动模糊强度与采样质量的视觉参数'],
      tankfuelleakfxparams: ['陆战漏油特效参数', '控制陆战载具油箱受损漏油与起火拖尾的视觉参数'],
      ambshadows: ['环境光遮蔽阴影参数', '控制全局环境光遮蔽（AO）与间接阴影渲染参数'],
      guilimits: ['界面控件渲染限额', '控制战斗 HUD 与界面元素最大同屏数量的限制参数'],
      splatter: ['镜头水花/泥点飞溅', '控制炮弹近炸或高速涉水时镜头玻璃沾染水滴/泥点的特效'],
      watertail: ['水面尾流/水花拖尾', '控制舰艇或水上飞机滑行时尾流水花渲染参数'],
      shipfuelleakfxparams: ['舰艇漏油特效参数', '控制海战舰艇油舱破损后海面浮油与燃烧的视觉参数'],
      leaveswind: ['树叶随风摆动参数', '控制植被叶片风场动画频率与幅度的视觉参数'],
      dustrain: ['沙尘/浮尘粒子特效', '控制战场空气中悬浮沙尘粒子密度与速度的视觉参数'],
      guisettings: ['全局界面显示设置', '控制战斗 UI 缩放、提示与图标样式的全局界面参数'],
      buildobjectsparams: ['战场部署工事/补给箱', '控制陆战可部署弹药箱与战场工事的建造与冷却规则'],
      dynamicmirror: ['座舱后视镜动态渲染', '控制飞机座舱后视镜实时反射分辨率与视距的参数'],
      armorpartnamesground: ['陆战装甲部件名称映射', '将内构模型节点名映射至车库装甲检视分组的规则'],
      shipcaustics: ['海战水下焦散光照', '控制船体水线以下阳光折射水波焦散光效的视觉参数'],
      timesofday: ['战场昼夜时段光照预设', '控制清晨、正午、黄昏、夜晚等时间段太阳高度与色调'],
      taa: ['时间性抗锯齿 (TAA)', '控制 TAA 抗锯齿画面锐化、历史帧混合与防鬼影参数'],
      underwaterrainx7: ['水下悬浮粒子特效', '控制水下视角悬浮气泡与微粒渲染的视觉参数'],
      destructionmodels: ['建筑倒塌破坏模型', '控制可破坏建筑坍塌切换与碎块生命周期的参数'],
      tracercolors: ['曳光弹颜色与缩放', '控制各口径曳光弹发光色彩与远距缩放的视觉参数'],
      turbulence: ['大气湍流与气流扰动', '控制高空或尾流区随机气动湍流强度的物理参数'],
      destructablesdeform: ['可破坏物受击形变', '控制场景障碍物受撞击或爆炸产生形变的物理参数'],
      haze: ['大气热浪与空气扭曲', '控制发动机尾焰、炮口焰与沙漠热浪空气折射的特效'],
      groundproximity: ['贴地告警与地面效应', '控制近地飞行告警高度与贴地气动/视觉效应参数'],
      cutholes: ['装甲穿孔裁剪参数', '控制弹丸击穿薄装甲时实时裁剪穿孔网格的视觉参数'],
      wakefrombullet: ['弹丸擦水激浪特效', '控制低飞弹丸掠过或击中水面时激起水柱的视觉参数'],
      dofgunnerfpscamera: ['炮手镜景深 (DoF)', '控制炮手第一人称瞄具边缘景深模糊的视觉参数'],
      shipsshootingtracking: ['海战炮弹落点追踪', '控制海战主炮齐射落水点与弹道追踪指示的全局参数'],
      dropsplashes: ['雨滴/水花溅射特效', '控制雨点砸在载具表面与水面产生微溅射的视觉参数'],
      navqueryfilterweights_human: ['步兵 AI 寻路代价权重', '控制步兵 AI 导航网格在不同地形上的通行权重'],
      icon_environment: ['车库图标渲染环境', '控制生成载具/物品预览图标时的打光与环境参数'],
      clouds: ['全局体积云渲染参数', '控制战场云层高度、密度、光照散射的视觉参数'],
      effectlodspresets: ['粒子特效 LOD 预设', '控制不同画质档位下爆炸与烟雾粒子裁剪距离的预设'],
      camomicronoise: ['涂装微观噪点纹理', '控制载具涂装近距离表面油漆颗粒感的视觉参数'],
      rendinstlandblend: ['场景物件与地表混合', '控制岩石/建筑底部与地面贴图自然过渡融合的渲染参数'],
      default_stars: ['夜空星辰渲染参数', '控制夜间战局星空亮度与星点密度的视觉参数'],
      designationlimits: ['目标指示与锁定限位', '控制光电/雷达目标指示器角度与距离边界的参数'],
      grasssettingsplanes: ['空战地表草丛设置', '控制驾驶航空器视角下地面草丛视距与密度的参数'],
      grasssettingstanks: ['陆战地表草丛设置', '控制驾驶陆战载具视角下草丛渲染视距与密度的参数'],
      airhiteffect: ['空爆破片视觉特效', '控制近炸引信或定时引信炮弹空中起爆时的视觉参数'],
      fog: ['战场大气雾效参数', '控制远景大气雾浓度、颜色与能见度的视觉参数'],
      sun: ['全局太阳光照参数', '控制太阳光强度、色温与阴影投射的视觉参数'],
      sky: ['全局天空盒与大气散射', '控制天空色带、瑞利散射与地平线光照的视觉参数'],
      rain: ['降雨天气渲染参数', '控制雨战中雨丝密度、下落速度与反射湿润度的参数'],
      snow: ['降雪天气渲染参数', '控制雪战中雪花密度、飘落速度与积雪效果的参数'],
      postfx: ['画面后处理 (PostFX)', '控制色调映射、泛光、暗角与色彩校正的全局视觉参数'],
      camera: ['全局摄像机基础参数', '控制战局观察视角、平滑过渡与抖动衰减的全局参数'],
      sound: ['全局音频混合参数', '控制战场声场衰减、多普勒效应与音量混音的参数'],
      fx: ['全局视觉特效参数', '控制通用粒子特效数量上限与渲染优化的全局参数'],
      rendinst: ['静态场景物件参数', '控制战场建筑、树木等静态实例物件的渲染与碰撞参数'],
      land: ['全局地形渲染参数', '控制地形高度图、细节贴图与地表法线的全局参数'],
    };
    const topBlk = (Array.isArray(p.path) && p.path.length > 0 ? p.path[0].replace(/\[\d+\]$/, '') : '').toLowerCase();
    const blkSem = ownLookup(GLOBAL_BLOCK_SEMANTICS, topBlk);
    if (blkSem) {
      return { zh: blkSem[0] + ' (' + name + ')', effect: blkSem[1] + '（字段：' + name + '）。' };
    }
  }

  // L3. Neutral global dictionary (wpcost-only keys already isolated in server/i18n/wpcost.ts, double-guarded here)
  if (isWpcostDomain || !WPCOST_ONLY_KEYS.has(lower)) {
    const exactMeta = ownLookup(PARAM_META_EXACT, name);
    if (exactMeta) return exactMeta;
    if (PARAM_META_LOWER[lower]) return PARAM_META_LOWER[lower];
  }

  // 2.5 Domain pattern-based human-grade descriptions
  const machM = /^(MachCrit|MachMax|MultMachMax|MultLineCoeff|MultLimit)([1-9])$/i.exec(name);
  if (machM) {
    const kind = machM[1].toLowerCase();
    const idx = machM[2];
    const axisMap = {
      '1': '阻力波阻曲线',
      '2': '升力斜率压缩曲线',
      '3': '最大升力衰减曲线',
      '4': '压力中心偏移曲线',
      '5': '失速迎角马赫修正',
      '6': '跨音速阻力峰值修正',
      '7': '高马赫气动阻尼修正',
    };
    const axisName = axisMap[idx] || ('马赫曲线 ' + idx);
    if (kind === 'machcrit') {
      return { zh: axisName + '·临界马赫数 (Mach)', effect: '跨音速压缩效应开始介入的马赫数节点；调大可延缓高速波阻激增或升力衰减。' };
    }
    if (kind === 'machmax') {
      return { zh: axisName + '·峰值马赫数 (Mach)', effect: '该项跨音速修正达到极值对应的马赫数节点。' };
    }
    if (kind === 'multmachmax') {
      return { zh: axisName + '·峰值倍率', effect: '达到峰值马赫数时的气动倍率；阻力项调小可提升超音速极速，升力项调大可改善高速盘旋。' };
    }
    if (kind === 'multlinecoeff') {
      return { zh: axisName + '·线性过渡斜率', effect: '临界马赫数到峰值马赫数之间的变化斜率系数。' };
    }
    return { zh: axisName + '·超音速极限倍率', effect: '超过峰值马赫数后的最终倍率下限/上限。' };
  }

  const fireTimeM = /^FireDamageAndRadiusByTime(\d+)$/i.exec(name);
  if (fireTimeM) {
    return {
      zh: '油箱起火随时间演变节点 ' + fireTimeM[1] + ' [时间s, 伤害, 半径m]',
      effect: '定义油箱起火第 ' + fireTimeM[1] + ' 阶段的持续时间、灼烧伤害与波及半径；调小伤害和半径可大幅降低起火导致载具损毁的概率。',
    };
  }

  const fireHpM = /^FireProbMultByHp(\d+)$/i.exec(name);
  if (fireHpM) {
    return {
      zh: '油箱生命值-起火概率倍率节点 ' + fireHpM[1] + ' [剩余生命值比, 倍率]',
      effect: '定义油箱剩余生命值处于第 ' + fireHpM[1] + ' 档时的起火概率倍率；调小倍率可降低油箱起火概率。',
    };
  }

  const thrustDefM = /^(Ailerons|Elevator|Rudder|Vtol|Reverse|Flaps|Airbrake)ToThrust(Deflection)?$/i.exec(name);
  if (thrustDefM) {
    const srcMap = { ailerons: '副翼', elevator: '升降舵', rudder: '方向舵', vtol: '垂起矢量', reverse: '反推', flaps: '襟翼', airbrake: '减速板' };
    const srcZh = ownLookup(srcMap, thrustDefM[1].toLowerCase()) || thrustDefM[1];
    const isDef = Boolean(thrustDefM[2]);
    return {
      zh: srcZh + (isDef ? '→矢量喷口偏转角映射' : '→喷口推力分配映射'),
      effect: isDef
        ? '控制操纵 ' + srcZh + ' 时矢量喷口随之偏转的角度，调大可增强过失速机动响应。'
        : '控制操纵 ' + srcZh + ' 时对各喷口推力大小的分配比例。',
    };
  }

  const angAxisM = /^(Angles|AnglesMultiplier)(Roll|Pitch|Yaw)$/i.exec(name);
  if (angAxisM && pathLower.includes('aerodynamics')) {
    const axisZh = angAxisM[2].toLowerCase() === 'roll' ? '滚转' : (angAxisM[2].toLowerCase() === 'pitch' ? '俯仰' : '偏航');
    const isMult = angAxisM[1].toLowerCase().includes('multiplier');
    return {
      zh: isMult ? ('舵面' + axisZh + '力矩倍率') : ('舵面' + axisZh + '最大偏转角 (°)'),
      effect: isMult
        ? '调整该舵面在' + axisZh + '轴向上的气动力矩系数。'
        : '定义该舵面在' + axisZh + '轴向上的最大偏转角度，调大可增强对应轴向机动响应。',
    };
  }

  const compM = /^(RPM|ATA|Altitude|Power|AfterburnerBoostMul|AfterburnerPressureBoost|AltitudeConstRPM|PowerConstRPM|PowerConstRPMCurvature|Ceiling|PowerAtCeiling)(\d+)$/i.exec(name);
  if (compM && pathLower.includes('compressor')) {
    const k = compM[1].toLowerCase();
    const st = compM[2];
    const descMap = {
      rpm: ['增压器第 ' + st + ' 级标定转速 (RPM)', '定义增压器该级工作时的基准发动机转速。'],
      ata: ['增压器第 ' + st + ' 级进气压力 (ATA)', '调大可提高增压进气压力与发动机出力。'],
      altitude: ['增压器第 ' + st + ' 级临界高度 (m)', '调大可提高该级增压器维持额定功率的最大海拔高度。'],
      power: ['增压器第 ' + st + ' 级额定功率 (hp)', '调大直接提升该高度段的发动机输出功率。'],
      afterburnerboostmul: ['增压器第 ' + st + ' 级加力/WEP 增压倍率', '调大可增强开启 WEP 时的额外功率增幅。'],
      afterburnerpressureboost: ['增压器第 ' + st + ' 级加力进气增压比', '调大可提高开启 WEP 时的进气压力与输出功率。'],
      altitudeconstrpm: ['增压器第 ' + st + ' 级恒转海拔 (m)', '定义保持恒定最大转速的参考海拔。'],
      powerconstrpm: ['增压器第 ' + st + ' 级恒转功率 (hp)', '定义在恒定转速海拔下的额定输出功率。'],
      powerconstrpmcurvature: ['增压器第 ' + st + ' 级功率曲线曲率', '控制低空至临界高度之间功率过渡曲线的弯曲程度。'],
      ceiling: ['增压器第 ' + st + ' 级高空衰减上限 (m)', '定义该级增压器高空功率曲线的最高参考海拔。'],
      poweratceiling: ['增压器第 ' + st + ' 级高空上限功率 (hp)', '调大可提高高空稀薄大气下的剩余输出功率。'],
    };
    const d = ownLookup(descMap, k);
    if (d) return { zh: d[0], effect: d[1] };
  }

  const propIdxM = /^(Propeller|Engine|EngineReductor|PropellerReductor|PropellerPitchSource|MidAxisPitch)(\d+)$/i.exec(name);
  if (propIdxM && pathLower.includes('transmission')) {
    const k = propIdxM[1].toLowerCase();
    const idx = propIdxM[2];
    if (k === 'propeller') return { zh: '传动箱关联螺旋桨/旋翼编号 ' + idx, effect: '将该传动装置与第 ' + idx + ' 号螺旋桨/旋翼绑定，保持默认。' };
    if (k === 'engine') return { zh: '传动箱关联发动机编号 ' + idx, effect: '将该传动装置与第 ' + idx + ' 号发动机绑定，保持默认。' };
    if (k === 'enginereductor') return { zh: '发动机 ' + idx + ' 输入减速比', effect: '调整发动机输出轴接入传动箱的减速比例。' };
    if (k === 'propellerreductor') return { zh: '螺旋桨/旋翼 ' + idx + ' 输出减速比', effect: '调整传动箱驱动螺旋桨/旋翼的最终减速比。' };
    if (k === 'midaxispitch') return { zh: '旋翼/螺旋桨 ' + idx + ' 中立桨距基准', effect: '定义传动轴对应的基准中立桨距位置。' };
    return { zh: '螺旋桨/旋翼 ' + idx + ' 变距控制源', effect: '指定控制该桨盘变距/总距的输入信号来源。' };
  }

  const sensMultM = /^SensitivityMultiplier(\d+)$/i.exec(name);
  if (sensMultM && pathLower.includes('aerodynamics')) {
    return {
      zh: '舵面灵敏度速度插值节点 ' + sensMultM[1],
      effect: '定义舵面操纵灵敏度随空速变化的第 ' + sensMultM[1] + ' 组插值点。',
    };
  }

  const devNumM = /^(pedals|compass|oil_pressure|fuel_pressure|water_temperature|oil_temperature|fuel|weapon|rpm|bank)(\d+)$/i.exec(name);
  if (devNumM && pathLower.includes('cockpit/devices')) {
    const map = {
      pedals: '座舱方向舵脚蹬', compass: '座舱磁罗盘', oil_pressure: '座舱机油压力表',
      fuel_pressure: '座舱燃油压力表', water_temperature: '座舱水温表', oil_temperature: '座舱油温表',
      fuel: '座舱燃油表', weapon: '座舱武器状态指示', rpm: '座舱转速表', bank: '座舱侧滑仪',
    };
    return {
      zh: (map[devNumM[1].toLowerCase()] || devNumM[1]) + ' ' + devNumM[2] + ' 量程',
      effect: '定义座舱仪表盘该指示表或操纵机构的显示/运动范围，纯座舱视觉参数。',
    };
  }

  const clCmM = /^ClToCmByMach(\d+)$/i.exec(name);
  if (clCmM && pathLower.includes('aerodynamics')) {
    return {
      zh: '升力→俯仰力矩马赫修正节点 ' + clCmM[1],
      effect: '定义高速跨音速下气动焦点移动产生低头/抬头力矩的第 ' + clCmM[1] + ' 个马赫节点。',
    };
  }

  const hitPowM = /^HitPower(\d+)m$/i.exec(name);
  if (hitPowM) {
    return {
      zh: '距离 ' + hitPowM[1] + ' 米处动能毁伤威力 [倍率, 距离m]',
      effect: '定义弹丸飞行至 ' + hitPowM[1] + ' 米处的剩余毁伤威力倍率；调大第 1 项可提高远距伤害。',
    };
  }

  const armPowM = /^ArmorPower(\d+)m$/i.exec(name);
  if (armPowM) {
    return {
      zh: '距离 ' + armPowM[1] + ' 米处垂直穿深 [穿深mm, 距离m]',
      effect: '定义弹丸在 ' + armPowM[1] + ' 米处的垂直穿甲厚度（mm）；调大第 1 项可直接增加穿深。',
    };
  }

  if (pathLower.includes('wingvapors')) {
    return {
      zh: '翼面/翼尖拉烟水汽参数 (' + name + ')',
      effect: '控制高机动大迎角时机翼表面与翼尖冷凝水汽拉烟的触发迎角、速度、浓度与形态，纯视觉特效参数。',
    };
  }

  if (pathLower.includes('volumetricafterburner')) {
    return {
      zh: '体积加力火焰渲染参数 (' + name + ')',
      effect: '控制喷气发动机加力燃烧室体积火焰的闪烁频率、过渡曲线与贴图偏移，纯视觉特效参数。',
    };
  }

  const bladeM = /^(BladePitch|BladeWidth)(\d+)$/i.exec(name);
  if (bladeM && pathLower.includes('propeller')) {
    const isPitch = bladeM[1].toLowerCase() === 'bladepitch';
    return {
      zh: (isPitch ? '桨叶截面扭转角节点 ' : '桨叶截面弦长节点 ') + bladeM[2],
      effect: isPitch ? '定义桨叶沿径向第 ' + bladeM[2] + ' 段的气动安装扭转角。' : '定义桨叶沿径向第 ' + bladeM[2] + ' 段的宽度，调大可增加拉力/升力。',
    };
  }

  if (/^Bip01/i.test(name) && pathLower.includes('attach')) {
    return {
      zh: '乘员骨骼挂点 (' + name + ')',
      effect: '将乘员模型骨骼绑定到座舱/炮位对应挂点，纯外观参数。',
    };
  }

  if (/^damagePartsTo.+Blk$/i.test(name)) {
    return {
      zh: '毁伤部件映射配置文件 (' + name + ')',
      effect: '将内构毁伤节点映射到气动、HUD、碰撞体、武器或特效系统的配置文件路径，保持默认。',
    };
  }

  const availCtrlM = /^(has|dv)(Aileron|Elevator|Rudder|Flaps|Gear)(Trim)?(Ground)?(Control)?$/i.exec(name);
  if (availCtrlM && pathLower.includes('availablecontrols')) {
    const surfMap = { aileron: '副翼', elevator: '升降舵', rudder: '方向舵', flaps: '襟翼', gear: '起落架' };
    const surfZh = surfMap[availCtrlM[2].toLowerCase()] || availCtrlM[2];
    const isDv = availCtrlM[1].toLowerCase() === 'dv';
    const isTrim = Boolean(availCtrlM[3]);
    const isGnd = Boolean(availCtrlM[4]);
    if (isDv) {
      return { zh: surfZh + '配平调节速率', effect: '控制手动配平 ' + surfZh + ' 时的调节步进速度。' };
    }
    if (isTrim) {
      return {
        zh: '具备' + surfZh + (isGnd ? '地面预设配平' : '空中手动配平'),
        effect: isGnd ? '允许在试飞/地面预先设定 ' + surfZh + ' 固定配平角。' : '设为 true 可在全真/手动模式中实时配平 ' + surfZh + '。',
      };
    }
    return { zh: '具备' + surfZh + '操控能力', effect: '标记该飞机是否允许玩家操控 ' + surfZh + '。' };
  }

  const rpmAutoM = /^(RPMAmplitude|ThrottleRPMAuto)(\d+)$/i.exec(name);
  if (rpmAutoM) {
    const isAmp = rpmAutoM[1].toLowerCase() === 'rpmamplitude';
    return {
      zh: (isAmp ? '发动机转速抖动区间 ' : '油门-转速自动映射节点 ') + rpmAutoM[2],
      effect: isAmp ? '定义发动机工作时的转速允许波动范围。' : '定义油门开度与发动机目标转速的对应曲线节点。',
    };
  }

  if (/^cls_/i.test(name) && pathLower.includes('collisionprops')) {
    return {
      zh: '碰撞体几何形态 (' + name + ')',
      effect: '定义该部件物理碰撞检测盒的几何类型（如 convex_hull 凸包），修改会影响碰撞判定轮廓。',
    };
  }

  if (pathLower.includes('damageeffects') && /_dm$/i.test(name)) {
    let partZh = name;
    if (/^spar\d*_l_dm$/i.test(name)) partZh = '左翼主梁';
    else if (/^spar\d*_r_dm$/i.test(name)) partZh = '右翼主梁';
    else if (/^wing\d*_l_dm$/i.test(name)) partZh = '左翼段';
    else if (/^wing\d*_r_dm$/i.test(name)) partZh = '右翼段';
    else if (/^tail_dm$/i.test(name)) partZh = '机尾结构';
    else if (/^fuse\d*_dm$/i.test(name)) partZh = '机身段';
    else if (/^engine\d*_dm$/i.test(name)) partZh = '发动机';
    else if (/^tank\d*_dm$/i.test(name)) partZh = '油箱';
    return {
      zh: '伤害传导系数 -> ' + partZh + ' (' + name + ')',
      effect: '当前部位受击时向 ' + partZh + ' 传导伤害的比例（0–1）；调小或设为 0 可防止连锁断翼/断尾/损机。',
    };
  }

  if (pathLower.includes('selfsealingtanks') && /^tank\d+_dm$/i.test(name)) {
    return {
      zh: '自封油箱防护开关 (' + name + ')',
      effect: '设为 true 为该油箱启用自封内衬，降低中弹后的漏油与起火概率；设为 false 则关闭。',
    };
  }

  if ((pathLower.includes('mass/parts') || pathLower.includes('partswithsurface')) && /_dm$/i.test(name)) {
    return {
      zh: '局部结构质量分布 (' + name + ') (kg)',
      effect: '精细质量模型中该部件所占局部质量，影响飞机重心位置与三轴转动惯量。',
    };
  }

  const tankPropM = /^tank(\d+)_(capacity|system|priority|external)$/i.exec(name);
  if (tankPropM) {
    const idx = tankPropM[1];
    const k = tankPropM[2].toLowerCase();
    if (k === 'capacity') return { zh: idx + ' 号油箱燃油容量 (kg)', effect: '调整该独立油箱最多可装载的燃油质量。' };
    if (k === 'system') return { zh: idx + ' 号油箱所属供油系统编号', effect: '指定该油箱归属哪一套供油管路（对应发动机 FuelSystemNum）。' };
    if (k === 'external') return { zh: idx + ' 号油箱为外挂副油箱标志', effect: '标记该油箱是否属于可抛弃的外挂副油箱。' };
    return { zh: idx + ' 号油箱消耗优先级', effect: '决定飞行耗油时优先抽干哪个油箱（影响飞行中重心移动）。' };
  }

  const fuelAccM = /^(FuelAccumulatorCapacity|FuelAccumulatorFlowRate|MinimalLoadFactor|FuelEngineFlowRate)(\d+)$/i.exec(name);
  if (fuelAccM) {
    const k = fuelAccM[1].toLowerCase();
    const idx = fuelAccM[2];
    if (k === 'fuelaccumulatorcapacity') return { zh: '燃油稳压蓄油器 ' + idx + ' 容量 (kg)', effect: '调大可增加负过载机动时维持发动机持续供油的缓冲油量。' };
    if (k === 'fuelaccumulatorflowrate') return { zh: '燃油稳压蓄油器 ' + idx + ' 供油速率', effect: '控制稳压蓄油器的最大供油流量。' };
    if (k === 'minimalloadfactor') return { zh: '供油系统 ' + idx + ' 负 G 断油阈值 (G)', effect: '低于此负过载时主油箱停止供油；调小可放宽负过载断油限制。' };
    return { zh: '发动机供油管路 ' + idx + ' 最大流量', effect: '限制该燃油系统向发动机供油的最大速率。' };
  }

  if (/^_?emtr_break_.+_(from|to)$/i.test(name) && pathLower.includes('cutting')) {
    return {
      zh: '结构断离切割线端点 (' + name + ')',
      effect: '定义机翼/平尾/垂尾被打断时 3D 模型分离切割线的空间坐标，纯视觉毁伤参数。',
    };
  }

  const wheelNodeM = /^wheel_([lrc])_(\d+)$/i.exec(name);
  if (wheelNodeM && pathLower.includes('suspension')) {
    const sideL = wheelNodeM[1].toLowerCase();
    const sideZh = sideL === 'l' ? '左侧' : (sideL === 'r' ? '右侧' : '中置');
    const wheelId = wheelNodeM[2];
    // Stock tankmodels place wheel_<side>_<N> under different suspension sub-blocks with
    // different meanings (gamedata/units/tankmodels): direct suspension = collision radius,
    // wheelsWidth = wheel width, wheelsDamageWeight = damage weight, driven/wheels = flags,
    // steeringDeflection = steering deflection, steeringNodes = bone node names (t strings).
    const parentSeg = (pathStr.split('/').pop() || '').toLowerCase();
    if (p.type === 't' || parentSeg === 'steeringnodes' || parentSeg === 'wheelscarts') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮关联骨骼名',
        effect: '该车轮绑定的骨骼节点名（bone_wheel_* 等），字符串资源引用，非数值参数。',
      };
    }
    if (parentSeg === 'wheelswidth') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮宽度',
        effect: '悬挂模型中该车轮/轮胎的宽度参数。',
      };
    }
    if (parentSeg === 'wheelsdamageweight') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮毁伤权重',
        effect: '毁伤模型中该车轮所占权重，影响车轮受损判定与毁伤分配。',
      };
    }
    if (parentSeg === 'driven') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮驱动标记',
        effect: '该车轮是否由传动系统驱动（布尔标记）。',
      };
    }
    if (parentSeg === 'wheels') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮启用标记',
        effect: '该车轮是否参与悬挂/车轮模拟（布尔标记）。',
      };
    }
    if (parentSeg === 'steeringdeflection') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮转向偏转角',
        effect: '转向时该车轮的最大转向偏转角。',
      };
    }
    if (parentSeg === 'suspension') {
      return {
        zh: sideZh + '第 ' + wheelId + ' 号车轮半径 (m)',
        effect: '定义该负重轮/轮胎的物理碰撞半径，需与 3D 模型匹配。',
      };
    }
    return {
      zh: sideZh + '第 ' + wheelId + ' 号车轮参数',
        effect: '悬挂系统 ' + sideZh + '第 ' + wheelId + ' 号车轮的参数（含义视所在子块而定）。',
    };
  }

  const lightIdxM = /^(lightPos|lightColor|lightRadius)(\d+)$/i.exec(name);
  if (lightIdxM && pathLower.includes('cockpit')) {
    const k = lightIdxM[1].toLowerCase();
    const idx = lightIdxM[2];
    if (k === 'lightpos') return { zh: '座舱仪表背光灯 ' + idx + ' 坐标', effect: '定义该座舱照明光源的三维位置，纯视觉参数。' };
    if (k === 'lightcolor') return { zh: '座舱仪表背光灯 ' + idx + ' 颜色 (R, G, B)', effect: '调整该座舱夜航背光灯颜色。' };
    return { zh: '座舱仪表背光灯 ' + idx + ' 照射半径 (m)', effect: '调整该座舱灯光的照明覆盖范围。' };
  }

  const thrGridM = /^(ThrustMaxCoeff|ThrAftMaxCoeff|TorqueMaxCoeff)_(\d+)_(\d+)$/i.exec(name);
  if (thrGridM) {
    const kind = thrGridM[1].toLowerCase();
    const label = kind === 'thraftmaxcoeff' ? '加力推力网格倍率' : (kind === 'torquemaxcoeff' ? '输出扭矩网格倍率' : '军推力网格倍率');
    return {
      zh: label + ' [高度档 ' + thrGridM[2] + ', 速度档 ' + thrGridM[3] + ']',
      effect: '对应海拔与空速节点下的发动机出力修正倍率；调大可增强该高度与速度区间的推力/加速表现。',
    };
  }

  const altVelM = /^(Altitude|Velocity)_(\d+)$/i.exec(name);
  if (altVelM && (pathLower.includes('thrustmax') || pathLower.includes('engine'))) {
    const isAlt = altVelM[1].toLowerCase() === 'altitude';
    return {
      zh: (isAlt ? '推力曲线海拔节点 ' : '推力曲线速度节点 ') + altVelM[2] + (isAlt ? ' (m)' : ' (km/h)'),
      effect: isAlt
        ? '定义发动机推力网格第 ' + altVelM[2] + ' 档对应的海拔高度；调高最高档海拔可增强高空推力保持。'
        : '定义发动机推力网格第 ' + altVelM[2] + ' 档对应的飞行空速。',
    };
  }

  const limM = /^lim(\d+)$/i.exec(name);
  if (limM && pathLower.includes('limitstable')) {
    return {
      zh: '分段俯仰限位区间 ' + limM[1],
      effect: '限制武器在特定水平方位区间内的俯仰角边界，扩大区间可放宽结构遮挡限位。',
    };
  }

  const aoaAddM = /^AoaShiftAdd(\d+)$/i.exec(name);
  if (aoaAddM) return { zh: '机翼迎角偏移修正节点 ' + aoaAddM[1], effect: '定义气动翼面第 ' + aoaAddM[1] + ' 档迎角偏移插值点。' };

  const airFlowM = /^AirFlow(\d+)$/i.exec(name);
  if (airFlowM) return { zh: '桨盘下洗气流修正节点 ' + airFlowM[1], effect: '定义螺旋桨或旋翼第 ' + airFlowM[1] + ' 档诱导气流插值点。' };

  const angMultIdxM = /^AnglesMultiplier(Roll|Pitch|Yaw)(\d+)$/i.exec(name);
  if (angMultIdxM) {
    const axZh = angMultIdxM[1].toLowerCase() === 'roll' ? '滚转' : (angMultIdxM[1].toLowerCase() === 'pitch' ? '俯仰' : '偏航');
    return { zh: '舵面' + axZh + '力矩倍率节点 ' + angMultIdxM[2], effect: '定义该舵面在' + axZh + '轴向的第 ' + angMultIdxM[2] + ' 组气动力矩倍率插值点。' };
  }

  const flapRipM = /^FlapsDestructionIndSpeedP(\d+)$/i.exec(name);
  if (flapRipM) return { zh: '襟翼解体表速节点 P' + flapRipM[1], effect: '定义襟翼展开度与对应解体表速 [展开度, km/h]，调大第 2 项可提高襟翼耐速。' };

  const propEngM = /^(prop|engine|Propeller|Table)(\d+)$/i.exec(name);
  if (propEngM) {
    const pk = propEngM[1].toLowerCase();
    if (pk === 'table') return { zh: '配平曲线数据表节点 ' + propEngM[2], effect: '定义飞控配平插值表第 ' + propEngM[2] + ' 组坐标点。' };
    if (pk === 'engine') return { zh: '关联发动机编号 ' + propEngM[2], effect: '指定该推进组绑定的发动机索引编号。' };
    return { zh: '关联螺旋桨/旋翼编号 ' + propEngM[2], effect: '指定该推进组绑定的螺旋桨或旋翼索引编号。' };
  }

  if (/^hatch_\d+$/i.test(name) && pathLower.includes('dmgangles')) {
    return { zh: '舱盖受损开启角度区间 (' + name + ')', effect: '控制载具损毁或起火时舱盖弹开的视觉旋转角度区间，纯视觉参数。' };
  }

  if (lower === 'speed' && (pathLower.includes('wreckages') || pathLower.includes('unitfx'))) {
    return { zh: '爆炸残骸初速区间 (m/s)', effect: '控制受损或殉爆时飞散残骸的最小与最大弹出初速度，纯视觉参数。' };
  }

  if (lower === 'time' && pathLower.includes('display')) {
    return { zh: 'MFD 显示当前时间开关', effect: '设为 true 时在座舱多功能显示屏上绘制时间读数，纯视觉参数。' };
  }

  // 3. Smart token-based Chinese meaning (domain-aware!)
  const tokens = tokenizeParamName(name);
  const domTok = ownLookup(DOMAIN_TOKEN_ZH, domain) || {};
  const translated = [];
  for (const tk of tokens) {
    const zh = ownLookup(domTok, tk) || ownLookup(TOKEN_ZH, tk);
    if (zh && !translated.includes(zh)) translated.push(zh);
  }
  let zhLabel = translated.slice(0, 4).join('·');
  if (translated.length === 1 && tokens.length >= 3) {
    zhLabel = translated[0] + ' (' + name + ')';
  }
  if (!zhLabel) {
    // Derive from parent block context instead of generic "发动机参数"
    if (domain === 'global') zhLabel = '全局配置项 (' + name + ')';
    else if (pathLower.includes('turret')) zhLabel = (domain === 'aircraft' || domain === 'helicopter') ? '转塔/云台附属参数' : '炮塔附属参数';
    else if (pathLower.includes('weapon')) zhLabel = '武器附属参数';
    else if (pathLower.includes('ammo')) zhLabel = '弹药架附属参数';
    else if (pathLower.includes('damage')) zhLabel = '毁伤模型参数';
    else if (pathLower.includes('engine')) zhLabel = '发动机附属参数';
    else if (pathLower.includes('mechanics')) zhLabel = '传动系统参数';
    else if (domain !== 'weapon' && (pathLower.includes('cockpit') || pathLower.includes('nightvision') || /(?:^|\/)(?:gunner|commander|driver)?sight/i.test(pathLower))) zhLabel = '观瞄与座舱参数';
    else if (pathLower.includes('aero') || pathLower.includes('wing')) zhLabel = '气动附属参数';
    else if (pathLower.includes('modifications')) zhLabel = '改装件属性';
    else zhLabel = '载具配置项';
  }

  // 4. Smart effect description by naming semantics + BLK type
  let effect = '';
  const endsWithNode = lower.endsWith('dm') || lower.endsWith('dp') || lower.endsWith('node') || lower.includes('emitter') || lower.includes('flash');
  if (p.type === 'string' && endsWithNode) {
    effect = '绑定 3D 模型或内构毁伤节点名，通常保持默认，改错可能导致模块判定或动画失效。';
  } else if (p.type === 'string' && (lower.includes('preset') || lower.includes('blk') || lower.includes('class') || lower.includes('trigger'))) {
    effect = '引用游戏内置预设、路径或类型标识，修改需填写有效内置名称。';
  } else if (p.type === 'bool') {
    effect = '布尔开关：设为 true 开启该行为/特性，设为 false 关闭。';
  } else if (lower.includes('delay') || lower.includes('time') || lower.includes('reload') || lower.includes('replenish')) {
    effect = '时间类参数：数值越小耗时越短、响应越快；数值越大等待越长。';
  } else if (isWpcostDomain && (lower.includes('cost') || lower.includes('price') || lower.includes('repair'))) {
    effect = '费用类参数：调小可降低对应银狮/金鹰消耗，设为 0 则免费。';
  } else if (lower.includes('repair')) {
    effect = '维修/损管类参数：调整战场抢修阈值、速率或耗时。';
  } else if (lower.includes('mul') || lower.includes('mult') || lower.includes('coef') || lower.includes('factor') || lower.includes('scale')) {
    effect = '倍率/系数类参数：调大按比例放大对应效果，调小减弱效果。';
  } else if (lower.includes('speed') || lower.includes('vel') || lower.includes('accel') || lower.includes('power') || lower.includes('thrust') || lower.includes('rpm')) {
    effect = '性能类参数：调大通常提升速度、出力或响应速率；调小则降低。';
  } else if (lower.includes('armor') || lower.includes('hp') || lower.includes('thickness')) {
    effect = '防护/耐久类参数：调大增强该部位抗打击能力，调小则更脆弱。';
  } else if (lower.includes('chance') || lower.includes('prob')) {
    effect = '概率类参数：调大提高触发概率，设为 0 可禁止触发。';
  } else if (lower.includes('angle') || lower.includes('yaw') || lower.includes('pitch') || lower.includes('fov') || lower.includes('limit')) {
    effect = '角度/限位类参数：调整运动范围、射界限位或视野角度。';
  } else if (p.repeated) {
    effect = '多值列表参数：按逗号分隔修改全部条目，保存时将按顺序重写该列表。';
  } else if (p.type && (p.type.startsWith('point') || p.type.startsWith('ipoint'))) {
    effect = '多维向量/区间参数：逗号分隔各轴坐标或区间端点数值。';
  } else if (p.type === 'string') {
    effect = '文本配置项：指定资源路径、标识名或规则名。';
  } else {
    effect = '数值参数：调整该项在对应模块中的物理或逻辑权重，改后重启生效。';
  }

  return { zh: zhLabel, effect };
}

function detectVehicleDomain(unitClass, blkPath) {
  const cls = String(unitClass || '').toLowerCase();
  const bp = String(blkPath || '').toLowerCase();
  // A soldier's own unit BLK is an infantry unit, not a ground vehicle, in every view (header
  // badge, common-parameters tab and full BLK explorer must agree). Keyed on the unit BLK path
  // only: an exp_human host with an independent weapon/sensor target file still resolves by
  // its actual file, because the weapon/sensor checks below run on those paths first.
  if (bp.startsWith('gamedata/units/humans/')) return 'infantry_unit';
  // Infantry ECS templates (gun/attachment/unit templates) are not vehicle weapons, and their
  // `gun__*` fields mean something else, so they get their own domain before anything else matches.
  if (bp.startsWith('templates/inf/')) return 'infantry_weapon';
  if (bp.includes('/weapons/') || bp.startsWith('gamedata/weapons/')) return 'weapon';
  if (bp.includes('/sensors/') || bp.startsWith('gamedata/sensors/')) return 'sensor';
  if (cls.includes('helicopter') || cls.includes('heli')) return 'helicopter';
  // Check ground BEFORE naval so exp_tank_destroyer never matches naval destroyer!
  if (cls.includes('tank') || cls.includes('spaa') || cls.includes('wheeled') || cls.includes('ground') || cls.includes('human') || bp.includes('/tankmodels/')) {
    return 'ground';
  }
  if (cls.includes('ship') || cls.includes('boat') || cls.includes('destroyer') || cls.includes('cruiser')
      || cls.includes('battleship') || cls.includes('frigate') || cls.includes('submarine')
      || cls.includes('naval') || cls.includes('barge') || bp.includes('/ships/')) {
    return 'naval';
  }
  return 'aircraft';
}

function buildBlockSummaryMap(allParams) {
  const byPath = new Map();
  for (const p of allParams || []) {
    const ps = p.pathStr || '';
    if (!byPath.has(ps)) byPath.set(ps, new Map());
    byPath.get(ps).set((p.name || '').toLowerCase(), p.value);
  }
  const fmtList = (v) => {
    if (Array.isArray(v)) {
      if (v.length <= 2) return v.join(', ');
      return v.slice(0, 2).join(', ') + ' 等' + v.length + '项';
    }
    return String(v);
  };
  const fmtRange = (v, unit) => {
    if (Array.isArray(v) && v.length >= 2) {
      const a = Math.round(Number(v[0]) * 100) / 100;
      const b = Math.round(Number(v[1]) * 100) / 100;
      return a + (unit || '') + '~' + b + (unit || '');
    }
    return '';
  };
  const shortBlk = (s) => {
    const str = String(s || '').replace(/\\/g, '/');
    const base = str.split('/').pop() || str;
    return base.replace(/\.blk$/i, '');
  };
  const summaryMap = new Map();
  for (const [ps, fields] of byPath.entries()) {
    if (!ps) continue;
    const parts = ps.split('/');
    const lastSeg = parts[parts.length - 1] || '';
    const idxM = /^(.+)\[(\d+)\]$/.exec(lastSeg);
    const segName = (idxM ? idxM[1] : lastSeg).toLowerCase();
    const segNum = idxM ? (Number(idxM[2]) + 1) : null;
    const psLow = ps.toLowerCase();
    const hints = [];

    // 1. Shatter segment angles (e.g. segment[0] -> 破片扇区 #1（角度 0°~10°）)
    if (segName === 'segment' && psLow.includes('shatter')) {
      const ang = fmtRange(fields.get('angles'), '°');
      const cp = fields.get('countportion');
      const details = [];
      if (ang) details.push('角度 ' + ang);
      if (cp !== undefined) details.push('占比 ' + (Math.round(Number(cp) * 100) / 100));
      hints.push('破片扇区' + (segNum ? ' #' + segNum : '') + (details.length ? '（' + details.join(' · ') + '）' : ''));
    }
    // 2. DamageEffects part / onHit / onKill
    else if (psLow.startsWith('damageeffects/')) {
      const parentPath = parts.slice(0, 2).join('/');
      const parentFields = byPath.get(parentPath);
      const dmNames = parentFields ? parentFields.get('name') : fields.get('name');
      if (segName === 'part') {
        hints.push('毁伤部位' + (segNum ? ' #' + segNum : '') + (dmNames ? '（' + fmtList(dmNames) + '）' : ''));
      } else if (segName === 'onhit' || segName === 'onkill' || segName === 'action') {
        const dType = fields.get('damagetype');
        const dmg = fields.get('damage');
        const sub = [];
        if (dmNames) sub.push(fmtList(dmNames));
        if (dType) sub.push(String(dType));
        if (dmg !== undefined) sub.push('伤害≥' + (Math.round(Number(dmg) * 10) / 10));
        const kindZh = segName === 'onkill' ? '击毁分支' : (segName === 'action' ? '毁伤动作' : '命中分支');
        hints.push(kindZh + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
      }
    }
    // 3. commonWeapons / WeaponSlots
    else if (segName === 'weapon' && (psLow.includes('commonweapons') || psLow.includes('weaponslots'))) {
      const trig = fields.get('triggergroup') || fields.get('trigger');
      const blk = fields.get('blk');
      const sub = [];
      if (trig) sub.push(String(trig));
      if (blk) sub.push(shortBlk(blk));
      hints.push('武器' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (segName === 'weaponpreset') {
      const nm = fields.get('name') || fields.get('icontype');
      hints.push('挂载预设' + (segNum ? ' #' + segNum : '') + (nm ? '（' + String(nm) + '）' : ''));
    } else if (segName === 'weaponslot') {
      const ord = fields.get('order') ?? fields.get('index');
      hints.push('挂架槽位' + (segNum ? ' #' + segNum : '') + (ord !== undefined ? '（序 ' + ord + '）' : ''));
    }
    // 4. Bullet / Shell top block
    else if (segName === 'bullet') {
      const bt = fields.get('bullettype');
      const cal = fields.get('caliber');
      const spd = fields.get('speed');
      const sub = [];
      if (bt) sub.push(String(bt));
      if (cal !== undefined) sub.push(Math.round(Number(cal) * 1000) + 'mm');
      if (spd !== undefined) sub.push(Math.round(Number(spd)) + 'm/s');
      hints.push('弹丸主体' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (/(?:^|\/)sabot(?:\/|$)/.test(psLow)) {
      hints.push('⚠ 脱落弹托外壳（非穿甲弹芯）');
    } else if (segName === 'kinetic' && psLow.includes('damage/kinetic')) {
      hints.push('★ 穿甲弹芯动能公式');
    }
    // 5. targetPriority
    else if (segName === 'targetpriority') {
      const prio = fields.get('priority');
      const dist = fmtRange(fields.get('distrange'), 'm');
      const sub = [];
      if (prio !== undefined) sub.push('权重 ' + prio);
      if (dist) sub.push(dist);
      hints.push('AI 目标优先级' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    }
    // 6. shipCover / avionics / ammoStowages / Temperature Mode / generic [N]
    else if (psLow.includes('shipcover') && (segName === 'cover' || segName === 'part')) {
      const pno = fields.get('partno') || fields.get('part');
      hints.push((segName === 'cover' ? '水密隔舱' : '舱内设备') + (segNum ? ' #' + segNum : '') + (pno ? '（' + fmtList(pno) + '）' : ''));
    } else if (segName === 'avionics') {
      const av = fields.get('avionics');
      hints.push('航电映射' + (segNum ? ' #' + segNum : '') + (av ? '（' + String(av) + '）' : ''));
    } else if (segName === 'shells' && psLow.includes('ammostowages')) {
      const em = fields.get('entitymunition');
      const cnt = fields.get('count');
      const sub = [];
      if (em) sub.push(String(em));
      if (cnt !== undefined) sub.push(cnt + '发');
      hints.push('弹药组' + (segNum ? ' #' + segNum : '') + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (/^mode\d+$/i.test(segName) && psLow.includes('temperature')) {
      const wt = fields.get('watertemperature');
      const alt = fields.get('altitude');
      const sub = [];
      if (wt !== undefined) sub.push('水温 ' + wt + '°C');
      if (alt !== undefined) sub.push(alt + 'm');
      hints.push('温控档位 ' + lastSeg + (sub.length ? '（' + sub.join(' · ') + '）' : ''));
    } else if (segNum !== null) {
      const idVal = fields.get('name') || fields.get('partno') || fields.get('part') || fields.get('dm') || fields.get('node') || fields.get('type') || fields.get('blk');
      if (idVal !== undefined) {
        hints.push('#' + segNum + '（' + (typeof idVal === 'string' && idVal.includes('/') ? shortBlk(idVal) : fmtList(idVal)) + '）');
      }
    }

    if (hints.length > 0) summaryMap.set(ps, hints.join(' '));
  }
  return summaryMap;
}

function classifyParamSection(p, rules) {
  const pathLower = (p.pathStr || '').toLowerCase();
  const nameLower = (p.name || '').toLowerCase();
  const topBlock = pathLower ? pathLower.split('/')[0].replace(/\[\d+\]$/, '') : '';
  const byId = (id) => rules.find((r) => r.id === id);

  // Aircraft root-level visual FX exact-name override (e.g. afterburnerExhaustFxType):
  // must run before Stage 3 nameKeywords, otherwise the "afterburner" keyword routes the
  // FX type to a_engine. Guarded by the fixed-wing a_visual rule existing and root-level path.
  const visualRule = byId("a_visual");
  if (visualRule && Array.isArray(visualRule.exactNames) && visualRule.exactNames.length > 0 && !pathLower) {
    if (visualRule.exactNames.some((en) => en.toLowerCase() === nameLower)) return visualRule;
  }

  // Stage 1: Exact top-level structural isolation (DM, visual FX, modifications, ammoStowages)
  // prevents cross-pollution (e.g. ammo_turret_dm -> turret, DamageParts/armor_engine -> engine).
  if (topBlock) {
    // Ground: inside commonWeapons, route turret traverse / limits / stabilizer to g_turret!
    if (topBlock === 'commonweapons' && byId('g_turret')) {
      const isTurretPath = pathLower.includes('/turret') || pathLower.includes('/limits') || pathLower.includes('/gunstabilizer') || pathLower.includes('/stabilizer');
      const isTurretParam = nameLower === 'speedyaw' || nameLower === 'speedpitch' || nameLower === 'defaultyaw' || nameLower === 'defaultpitch' || nameLower === 'turretspeed' || nameLower.includes('speedlimit');
      if (isTurretPath || isTurretParam) return byId('g_turret');
      return byId('g_weapons') || rules[rules.length - 1];
    }

    // Aircraft & Heli: EngineType*/Temperature* -> *_temp BEFORE EngineType* -> *_engine
    if (pathLower.includes('/temperature')) {
      const tempRule = byId('a_temp') || byId('h_temp');
      if (tempRule) return tempRule;
    }

    // Aircraft & Heli: WingPlane/Strength & Mass destruction limits -> envelope/controls
    if (pathLower.includes('wingplane/strength') || (topBlock === 'mass' && (nameLower.includes('destructionindspeed') || nameLower.includes('flapslim')))) {
      const envRule = byId('a_envelope') || byId('h_controls');
      if (envRule) return envRule;
    }

    // Exact topBlock match (case-insensitive)
    for (const rule of rules) {
      if (rule.topBlocks && rule.topBlocks.some((tb) => tb.toLowerCase() === topBlock)) return rule;
    }
  }

  // Stage 2: Specific pathKeywords match (case-insensitive)
  for (const rule of rules) {
    if (!rule.pathKeywords || rule.pathKeywords.length === 0) continue;
    for (const pk of rule.pathKeywords) {
      if (pathLower.includes(pk.toLowerCase())) return rule;
    }
  }

  // Stage 3: Parameter nameKeywords match (case-insensitive)
  for (const rule of rules) {
    if (!rule.nameKeywords || rule.nameKeywords.length === 0) continue;
    for (const nk of rule.nameKeywords) {
      if (nameLower.includes(nk.toLowerCase())) return rule;
    }
  }

  return rules[rules.length - 1];
}

// Safe in-page confirm dialog (never uses native window.confirm!)
let confirmResolve = null;
function openConfirmModal(title, message) {
  if (confirmResolve) {
    const prev = confirmResolve;
    confirmResolve = null;
    prev(false);
  }
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmModal').classList.add('open');
  return new Promise((resolve) => { confirmResolve = resolve; });
}
function closeConfirmModal(result) {
  document.getElementById('confirmModal').classList.remove('open');
  if (confirmResolve) {
    const fn = confirmResolve;
    confirmResolve = null;
    fn(result);
  }
}
document.getElementById('confirmCancel').addEventListener('click', () => closeConfirmModal(false));
document.getElementById('confirmOk').addEventListener('click', () => closeConfirmModal(true));
document.getElementById('confirmModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeConfirmModal(false);
});

const ROMAN_RANKS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const COUNTRY_NAMES = {
  country_usa: ['美国', 'USA'], country_germany: ['德国', 'Germany'], country_ussr: ['苏联', 'USSR'],
  country_britain: ['英国', 'Britain'], country_japan: ['日本', 'Japan'], country_china: ['中国', 'China'],
  country_italy: ['意大利', 'Italy'], country_france: ['法国', 'France'], country_sweden: ['瑞典', 'Sweden'],
  country_israel: ['以色列', 'Israel'],
};

const FIELD_GROUPS = [
  {
    id: 'br', titleZh: '分房权重与等级 (Rank & Battle Rating)', titleEn: 'Rank & Battle Rating (mrank)',
    fields: [
      { key: 'rank', zh: '科技树等级 (I–X)', en: 'Tech Tree Rank', step: 1, min: 1, max: 10 },
      { key: 'economicRankArcade', zh: '街机权重 (AB mrank)', en: 'Arcade BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankHistorical', zh: '历史权重 (RB mrank)', en: 'Realistic BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankSimulation', zh: '全真权重 (SB mrank)', en: 'Simulator BR (mrank)', step: 1, min: 0, max: 45, isBr: true },
      { key: 'economicRankTankHistorical', zh: '陆战历史对地权重', en: 'Ground RB BR (Air/Heli)', step: 1, min: 0, max: 45, isBr: true, optional: true },
      { key: 'economicRankTankSimulation', zh: '陆战全真对地权重', en: 'Ground SB BR (Air/Heli)', step: 1, min: 0, max: 45, isBr: true, optional: true },
    ],
  },
  {
    id: 'cost', titleZh: '研发与购买价格 (RP / SL / GE)', titleEn: 'Research & Purchase Costs',
    fields: [
      { key: 'reqExp', zh: '研发点需求 (RP)', en: 'Research Points (RP)', step: 1000, min: 0 },
      { key: 'value', zh: '银狮购买价格 (SL)', en: 'Silver Lions Cost (SL)', step: 1000, min: 0 },
      { key: 'costGold', zh: '金鹰价格 (GE)', en: 'Golden Eagles Cost (GE)', step: 100, min: 0 },
      { key: 'openCostGold', zh: '联队车金鹰直购价', en: 'Squadron Buyout (GE)', step: 100, min: 0 },
    ],
  },
  {
    id: 'reward', titleZh: '收益倍率（保存后服务端立即生效）', titleEn: 'Reward Multipliers (Live Server Sync)',
    fields: [
      { key: 'expMul', zh: '研发点倍率 (expMul)', en: 'RP Multiplier (expMul)', step: 0.05, min: 0.01 },
      { key: 'rewardMulArcade', zh: '街机银狮倍率', en: 'AB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'rewardMulHistorical', zh: '历史银狮倍率', en: 'RB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'rewardMulSimulation', zh: '全真银狮倍率', en: 'SB SL Multiplier', step: 0.05, min: 0.01 },
      { key: 'battleTimeAwardArcade', zh: '街机活跃时间奖励', en: 'AB Battle Time Award', step: 10, min: 0 },
      { key: 'battleTimeAwardHistorical', zh: '历史活跃时间奖励', en: 'RB Battle Time Award', step: 10, min: 0 },
      { key: 'battleTimeAwardSimulation', zh: '全真活跃时间奖励', en: 'SB Battle Time Award', step: 10, min: 0 },
    ],
  },
  {
    id: 'repair', titleZh: '维修费用与免费维修', titleEn: 'Repair & Maintenance',
    fields: [
      { key: 'repairCostArcade', zh: '街机满修费用 (SL)', en: 'AB Full Repair (SL)', step: 100, min: 0 },
      { key: 'repairCostHistorical', zh: '历史满修费用 (SL)', en: 'RB Full Repair (SL)', step: 100, min: 0 },
      { key: 'repairCostSimulation', zh: '全真满修费用 (SL)', en: 'SB Full Repair (SL)', step: 100, min: 0 },
      { key: 'freeRepairs', zh: '免费维修次数', en: 'Free Repairs', step: 1, min: 0 },
    ],
  },
];

let lang = 'zh';
let isDirty = false;
let page = 0;

const UI_TEXT = {
  zh: {
    title: 'WT-Offline 载具参数修改器',
    exportBtn: '导出配置', importBtn: '导入配置', resetAllBtn: '全部还原',
    searchPh: '搜索载具 ID / 中文名 / 英文名...',
    allCountries: '全部国家', allClasses: '全部兵种', allRanks: '全部等级',
    onlyMod: '仅已修改', clearFilter: '重置', prev: '上一页', next: '下一页',
    emptyTitle: '请从左侧选择一辆载具',
    emptyDesc: '选中载具后将自动识别其所属大类（地面载具 / 固定翼 / 直升机 / 水面载具），按专属功能分区列出全部可修改参数，并将高频参数置顶标注。',
    presets: '快捷预设:', pFreeRepair: '0 维修费', pDouble: '2× 收益倍率', pCheap: '1 银狮购车 / 0 研发', pSyncBr: '三模式 BR 同步为历史',
    tabWpcost: '常用经济分房参数修改', tabTuning: '快速调校', tabCommon: '常用载具参数修改', tabAces: '完整载具参数修改', tabWpRaw: '完整经济分房参数修改',
    cardNoticeTitle: '资料卡数值说明：游戏内资料卡不一定显示修改后的数值，对局中以修改值为准',
    cardNoticeBody: '· 飞机与直升机的最大速度、爬升率、转弯时间、升限、起飞距离、翼载、推重比，以及坦克与舰船的装甲厚度、舰船排水量，来自客户端预先计算的静态统计（char.vromfs.bin 的 config/unittags.blk），再叠加改装件增量；修改单位数据后，资料卡仍可能显示原版基础值。\n· 坦克的重量、最高速度、炮塔转速、马力与装填时间等由游戏按单位数据计算，可能随修改变化。\n· 舰船最高航速与潜艇最大深度可由单位数据精确换算，修改后会同步改写资料卡；其余预计算值无法精确换算，本模组不会改写，以免显示不准确的数字。\n· 步兵资料卡只显示射速、装填时间、武器重量、口径、初速、弹丸质量、枪口动能与后坐力等少数行；其中后坐力按“弹丸质量 × 初速 ÷ 武器重量”计算，与“单发后坐力”参数无关；散布、伤害倍率、射程等参数没有对应行。\n· 资料卡数值需在启动器重建并应用客户端副本、重新进入游戏后才会更新。',
    copySyncTag: '副本同步', copySyncTip: '改装件（如烟雾弹）携带的武器副本里也有这个参数，修改时会一起写入，装上改装件后改动依然有效。',
    colParam: '参数名称与字段名', colEffect: '修改效果', colValue: '参数值', colAction: '操作',
    revert: '↺ 还原', stock: '原版', stockValPrefix: '原值: ',
    sharedTag: '共享武器', sharedTip: '此参数位于共享武器 BLK 中，修改会影响所有装备同款武器的载具。',
    dirty: '● 有未保存修改',
    footerHint: '保存后：服务端收益立即生效；客户端增量补丁已写入，通过启动器重启游戏后全部物理与经济参数自动生效。',
    resetVeh: '还原当前载具', saveVeh: '保存并应用',
    toggleAll: '折叠/展开全部', loadBlk: '读取 BLK',
    modalCancel: '取消', modalOk: '确认执行',
    unsavedTitle: '存在未保存修改',
    unsavedMsg: '当前载具存在未保存的参数修改，切换载具将丢弃这些未保存内容。确定继续切换吗？',
    copyUrlBtn: '通过外部浏览器打开', armor3dBtn: '🛡 3D 装甲', batchBtn: '批量操作',
    onlyModBlk: '仅看已修改', pinModBlk: '已修改置顶', allSections: '全部分区', swapWep: '🔄 换武器', swapSensor: '📡 换传感器', addSensorBtn: '+ 加装新传感器', addCmSysBtn: '+ 添加干扰物对抗系统',
    syncSkipped: '补丁同步已跳过：无法读取原版数据包，客户端补丁保持上次结果',
    modDegraded: '模组功能降级：启动钩子执行失败，补丁保持上次结果',
    igIsolationOn: '本单位私有：枪械与弹药改动只写入该单位的专属副本，其他单位与 AI 步兵仍用原版数值。',
    igIsolationOff: '本单位私有（弹药隔离已关闭）：只有枪械本体参数按单位保存。',
    igUnsupported: '该单位缺少 squad_spawner+<unit>_unit 模板链，无法按单位编辑枪械。',
    igPrivateSuffix: '（本单位私有）',
    igPrivateBadge: '本单位私有',
    igPrivateTip: '保存时写入该单位专属的枪械模板与弹药副本：其他单位与 AI 步兵继续使用原版数值',
    aiIsoOn: 'AI 原版隔离: 开',
    aiIsoOff: 'AI 原版隔离: 关',
    aiIsoTitle: '开启后自动为改过性能的载具与步兵克隆原版 AI 副本（__wto_ai）：AI 照常满编出战且始终保持原版性能，不减少可用单位；副本沿用原单位的多语言名称，与原单位同名（重启游戏生效）',
    aiIsoOnToast: '已开启 AI 原版副本隔离（已生成 {n} 个原版 AI 副本）：AI 照常满编出战且保持原版性能，重启游戏后生效。',
    aiIsoOffToast: '已关闭 AI 原版副本隔离（已清理原版 AI 副本）：重启游戏后 AI 将直接使用当前改版单位。',
    aiIsoFail: '更新设置失败：',
    backToVehicles: '← 返回载具参数编辑',
    globalSearchPh: '搜索全局文件名 / 参数用途（如 explosive、超压、装甲、乘员）...',
    allCategories: '全部分类',
    catDamageModel: '💥 毁伤与弹道模型',
    catWorldPhysics: '⚙ 物理与战场规则',
    catGlobalEconomy: '💰 经济、乘员与研发',
    catProjectileTypes: '🎯 弹种全局预设 (179)',
    catInfantryTemplates: '🎖 步兵模板 (templates/inf)',
    openCustomGlobal: '+ 打开自定义路径的全局 BLK 文件',
    customPathPh: '如 gamedata/damage_model/projectile_types/ap.blk',
    openBtn: '打开',
    globalEmptyTitle: '🌐 全游全局参数编辑',
    globalEmptyDesc: '从左侧选择任意全局 BLK 文件（如 explosive.blk、armor_classes.blk、gameparams.blk、crew_skills.blk）。',
    globalEmptyNote: '⚠ 注意：全局文件作用于全游所有载具、武器与 AI，不参与单车隔离。',
    globalAppliesBadge: '🌐 全局生效（含 AI）',
    gSearchPh: '搜索中文含义 / 参数名 / 块路径（如 当量、超压、破片、跳弹、strengthEquivalent）...',
    allBlocks: '全部数据块',
    rawModeTitle: '直接以原始 BLK 文本格式编辑当前全局文件，保存时原样保留，不进行任何格式化',
    globalPageTitle: '进入全局参数编辑页，包含爆炸、防护、游戏规则、乘员技能与弹种预设等配置，支持分类与原始格式编辑',
    rawBannerMsg: '当前全局文件已启用「原始格式编辑」（原样保存不格式化）；下方表格已实时同步预览原始文本内容，并支持在表格中继续叠加微调。',
    bannerOpenRaw: '进入原始编辑',
    bannerClearRaw: '清除原始文本覆盖',
    rawValidate: '语法检查',
    rawCopy: '复制全文',
    rawClear: '清除原始文本覆盖',
    rawHint: '直接编辑原始 BLK 文本（Tab 键插入两空格）。保存时将原样写入，不对你的内容进行任何格式化；切回表格视图可实时预览修改项。',
    rawTextareaPh: '正在读取全局 BLK 原始文本...',
    addCustomParam: '+ 手动添加自定义全局参数',
    customGPathPh: '块路径（如 explosiveTypes/tnt）',
    customGNamePh: '参数名（如 strengthEquivalent）',
    customGValPh: '数值（勾选多值列表时用逗号分隔）',
    multiValue: '多值列表',
    addBtn: '添加',
    globalFooterHint: '保存后生成客户端补丁文件，需通过启动器重建并应用客户端副本后生效，不只是重启。',
    resetGlobalFile: '还原当前全局文件',
    gSelectFileHint: '请选择全局文件...',
  },
  en: {
    title: 'WT-Offline Vehicle Parameter Editor',
    exportBtn: 'Export', importBtn: 'Import', resetAllBtn: 'Reset All',
    searchPh: 'Search vehicle ID / name...',
    allCountries: 'All Countries', allClasses: 'All Classes', allRanks: 'All Ranks',
    onlyMod: 'Modified', clearFilter: 'Reset', prev: 'Prev', next: 'Next',
    emptyTitle: 'Select a vehicle on the left',
    emptyDesc: 'Automatically detects vehicle domain (Ground / Aircraft / Helicopter / Naval) and presents curated common parameters plus full BLK trees.',
    presets: 'Presets:', pFreeRepair: '0 Repair', pDouble: '2× Rewards', pCheap: '1 SL / 0 RP', pSyncBr: 'Sync BR to RB',
    tabWpcost: 'Common Economy & BR', tabTuning: 'Quick Tuning', tabCommon: 'Common Vehicle Params', tabAces: 'Full Vehicle BLK', tabWpRaw: 'Full wpcost.blk',
    cardNoticeTitle: 'About info-card values: the in-game info card may not show edited values; battles use the edited values',
    cardNoticeBody: '· Aircraft and helicopter top speed, climb rate, turn time, ceiling, take-off run, wing loading and thrust-to-weight, plus tank and ship armour thickness and ship displacement, come from statistics precomputed by the client (config/unittags.blk in char.vromfs.bin) plus modification bonuses; after editing a unit, the card may still show the stock base value.\n· Tank weight, top speed, turret traverse, horsepower and reload time are computed by the game from unit data and may follow your edits.\n· Ship top speed and submarine maximum depth can be derived exactly from unit data and are rewritten on the card when you edit them; other precomputed values cannot be derived exactly and are left unchanged rather than shown inaccurately.\n· The infantry card shows only a few rows: rate of fire, reload times, weapon weight, calibre, muzzle velocity, bullet mass, muzzle energy and recoil. Its recoil is computed as bullet mass × muzzle velocity ÷ weapon weight and is unrelated to the per-shot recoil parameter; spread, damage multipliers and ranges have no row.\n· Card values update only after the launcher rebuilds and applies the client copy and the game is restarted.',
    copySyncTag: 'Synced copies', copySyncTip: 'Modification weapon copies (e.g. smoke grenades) carry this parameter too; edits are written to them as well so they still apply with the modification installed.',
    colParam: 'Parameter & Field', colEffect: 'Effect', colValue: 'Value', colAction: 'Action',
    revert: '↺ Revert', stock: 'Stock', stockValPrefix: 'Stock: ',
    sharedTag: 'Shared Weapon', sharedTip: 'Located in a shared weapon BLK; modifying it affects all vehicles using this weapon.',
    dirty: '● Unsaved changes',
    footerHint: 'On save: server rewards update live; client BLK patches are written automatically and take effect on next game launch.',
    resetVeh: 'Reset Vehicle', saveVeh: 'Save & Apply',
    toggleAll: 'Collapse/Expand All', loadBlk: 'Load BLK',
    modalCancel: 'Cancel', modalOk: 'Confirm',
    unsavedTitle: 'Unsaved Changes',
    unsavedMsg: 'The current vehicle has unsaved edits. Switching vehicles will discard them. Continue?',
    copyUrlBtn: 'Open in External Browser', armor3dBtn: '🛡 3D Armor', batchBtn: 'Batch Ops',
    onlyModBlk: 'Modified Only', pinModBlk: 'Pin Modified', allSections: 'All Sections', swapWep: '🔄 Swap', swapSensor: '📡 Swap Sensor', addSensorBtn: '+ Add Sensor', addCmSysBtn: '+ Add Countermeasure System',
    syncSkipped: 'Patch sync skipped: stock pack unreadable, client patches keep the last result',
    modDegraded: 'Mod degraded: a startup hook failed, patches keep the last result',
    igIsolationOn: 'Unit-private: gun and ammo edits go into a copy only this unit reads; other units and AI infantry keep the stock values.',
    igIsolationOff: 'Unit-private (ammo isolation off): only the gun body parameters are saved per unit.',
    igUnsupported: 'This unit has no squad_spawner+<unit>_unit template chain, so its gun cannot be edited per unit.',
    igPrivateSuffix: ' (unit-private)',
    igPrivateBadge: 'Unit-private',
    igPrivateTip: 'Saved into a gun template and bullet copy private to this unit: other units and AI infantry keep the stock values',
    aiIsoOn: 'AI Stock Clone: ON',
    aiIsoOff: 'AI Stock Clone: OFF',
    aiIsoTitle: 'When ON, clones untouched stock __wto_ai units for modified vehicles and infantry so AI keeps full lineup diversity with stock performance; each clone keeps its original unit name in every language (takes effect on restart)',
    aiIsoOnToast: 'AI Stock Clone ON ({n} stock AI clones generated): AI keeps full lineup diversity with stock performance after restart.',
    aiIsoOffToast: 'AI Stock Clone OFF (clones cleaned up): AI will use your modified units after restart.',
    aiIsoFail: 'Failed to update setting: ',
    backToVehicles: '← Back to Vehicle Parameters',
    globalSearchPh: 'Search global file name / purpose (e.g. explosive, overpressure, armor, crew)...',
    allCategories: 'All Categories',
    catDamageModel: '💥 Damage & Ballistics Model',
    catWorldPhysics: '⚙ World Physics & Rules',
    catGlobalEconomy: '💰 Economy, Crew & Research',
    catProjectileTypes: '🎯 Global Projectile Presets (179)',
    catInfantryTemplates: '🎖 Infantry Templates (templates/inf)',
    openCustomGlobal: '+ Open global BLK from a custom path',
    customPathPh: 'e.g. gamedata/damage_model/projectile_types/ap.blk',
    openBtn: 'Open',
    globalEmptyTitle: '🌐 Global Parameter Editing',
    globalEmptyDesc: 'Select any global BLK file on the left (e.g. explosive.blk, armor_classes.blk, gameparams.blk, crew_skills.blk).',
    globalEmptyNote: '⚠ Note: global files apply to every vehicle, weapon and AI; they are not isolated per vehicle.',
    globalAppliesBadge: '🌐 Global (incl. AI)',
    gSearchPh: 'Search meaning / param name / block path (e.g. strengthEquivalent)...',
    allBlocks: 'All Blocks',
    rawModeTitle: 'Edit this global file as raw BLK text, saved verbatim without any formatting',
    globalPageTitle: 'Open the global BLK editor for explosives, protection, game rules, crew skills and projectile presets, with categories and raw-format editing',
    rawBannerMsg: 'Raw editing is on for this global file (saved verbatim, no reformatting); the table below previews the raw text live and still accepts table edits.',
    bannerOpenRaw: 'Enter Raw Editing',
    bannerClearRaw: 'Clear Raw Text Override',
    rawValidate: 'Check Syntax',
    rawCopy: 'Copy All',
    rawClear: 'Clear Raw Text Override',
    rawHint: 'Edit the raw BLK text directly (Tab inserts two spaces). It is written verbatim on save without reformatting; switch back to the table view to preview changes live.',
    rawTextareaPh: 'Reading global BLK raw text...',
    addCustomParam: '+ Manually add a custom global param',
    customGPathPh: 'Block path (e.g. explosiveTypes/tnt)',
    customGNamePh: 'Param name (e.g. strengthEquivalent)',
    customGValPh: 'Value (comma-separated when multi-value is checked)',
    multiValue: 'Multi-value list',
    addBtn: 'Add',
    globalFooterHint: 'Saving generates a client patch; it takes effect after the launcher rebuilds and applies the client copy — not just a game restart.',
    resetGlobalFile: 'Reset Current Global File',
    gSelectFileHint: 'Select a global file...',
  },
};

function t(key) { return (UI_TEXT[lang] && UI_TEXT[lang][key]) || UI_TEXT.zh[key] || key; }

function syncDirtyPill() {
  const pill = document.getElementById('dirtyPill');
  if (pill) {
    pill.textContent = t('dirty');
    pill.classList.toggle('show', hasPendingWork());
  }
}

function setDirty(flag) {
  isDirty = Boolean(flag);
  syncDirtyPill();
}

function applyUiLanguage() {
  document.getElementById('t_title').textContent = t('title');
  const cardNoticeTitle = document.getElementById('t_cardNoticeTitle');
  if (cardNoticeTitle) cardNoticeTitle.textContent = t('cardNoticeTitle');
  const cardNoticeBody = document.getElementById('t_cardNoticeBody');
  if (cardNoticeBody) cardNoticeBody.textContent = t('cardNoticeBody');
  document.getElementById('btnExport').textContent = t('exportBtn');
  document.getElementById('btnImport').textContent = t('importBtn');
  document.getElementById('btnResetAll').textContent = t('resetAllBtn');
  document.getElementById('qInput').placeholder = t('searchPh');
  document.getElementById('t_onlyMod').textContent = t('onlyMod');
  document.getElementById('btnClearFilter').textContent = t('clearFilter');
  document.getElementById('btnPrev').textContent = t('prev');
  document.getElementById('btnNext').textContent = t('next');
  document.getElementById('t_emptyTitle').textContent = t('emptyTitle');
  document.getElementById('t_emptyDesc').textContent = t('emptyDesc');
  document.getElementById('t_presetsLabel').textContent = t('presets');
  document.getElementById('presetFreeRepair').textContent = t('pFreeRepair');
  document.getElementById('presetDoubleReward').textContent = t('pDouble');
  document.getElementById('presetCheapBuy').textContent = t('pCheap');
  document.getElementById('presetSyncBr').textContent = t('pSyncBr');
  document.getElementById('t_tabWpcost').textContent = t('tabWpcost');
  document.getElementById('t_tabTuning').textContent = t('tabTuning');
  document.getElementById('t_tabCommonPhys').textContent = t('tabCommon');
  document.getElementById('t_tabAces').textContent = t('tabAces');
  document.getElementById('t_tabWpcostRaw').textContent = t('tabWpRaw');
  document.getElementById('footerHint').textContent = t('footerHint');
  document.getElementById('btnResetVehicle').textContent = t('resetVeh');
  document.getElementById('btnSaveVehicle').textContent = t('saveVeh');
  document.getElementById('btnCommonToggleAll').textContent = t('toggleAll');
  document.getElementById('btnAcesToggleAll').textContent = t('toggleAll');
  document.getElementById('btnWpToggleAll').textContent = t('toggleAll');
  document.getElementById('btnLoadAcesPath').textContent = t('loadBlk');
  document.getElementById('confirmCancel').textContent = t('modalCancel');
  document.getElementById('confirmOk').textContent = t('modalOk');
  document.getElementById('countrySelect').options[0].textContent = t('allCountries');
  document.getElementById('classSelect').options[0].textContent = t('allClasses');
  document.getElementById('rankSelect').options[0].textContent = t('allRanks');
  document.getElementById('btnCopyUrl').textContent = t('copyUrlBtn');
  document.getElementById('btnArmor3d').textContent = t('armor3dBtn');
  document.getElementById('btnBatchModal').textContent = t('batchBtn');
  document.getElementById('t_acesOnlyMod').textContent = t('onlyModBlk');
  document.getElementById('t_acesPinMod').textContent = t('pinModBlk');
  document.getElementById('t_wpOnlyMod').textContent = t('onlyModBlk');
  document.getElementById('t_wpPinMod').textContent = t('pinModBlk');
  const setTxt = (id, zh, en) => { const el = document.getElementById(id); if (el) el.textContent = lang === 'zh' ? zh : en; };
  const setPh = (id, zh, en) => { const el = document.getElementById(id); if (el) el.placeholder = lang === 'zh' ? zh : en; };
  setPh('commonSearchInput', '搜索常用参数中英文名（如 装填、马力、推力、过载、炮塔，数值框支持 *2 / /1.5 / +50）...', 'Search common params (e.g. reload, horsePowers, thrust; inputs support *2 / /1.5 / +50)...');
  setPh('acesSearchInput', '搜索中文含义 / 英文参数名 / 块路径（如 马力、齿比、装填、推力、马赫、horsePowers）...', 'Search parameter name or path (e.g. horsePowers, speedYaw, rangeMax)...');
  setPh('wpSearchInput', '搜索中文含义 / 参数名（如 训练费、维修、改装件、trainCost、repairCost）...', 'Search wpcost.blk params (e.g. repair, reward, rank, weapons)...');
  setTxt('profilesTitle', '多方案预设管理', 'Config Profiles');
  setTxt('profilesDesc', '在不同配置方案之间一键切换（例如「原版微调」与「娱乐强化」），切换后立即同步客户端补丁。', 'Switch between named presets instantly; client patches sync automatically on switch.');
  setPh('newProfileName', '新方案名称（如 娱乐强化）...', 'New profile name...');
  setTxt('t_cloneCur', '复制当前方案', 'Clone current');
  setTxt('btnCreateProfile', '新建并切换', 'Create & Switch');
  setTxt('btnProfilesClose', '关闭', 'Close');
  setTxt('copyVehTitle', '将本车配置复制到其他载具', 'Copy Config to Another Vehicle');
  setTxt('copyVehDesc', '自动将本车的经济与主/气动 BLK 修改映射到目标载具（共享武器/雷达补丁同步保留）。', 'Remaps economy and unit/FM BLK edits onto the target vehicle automatically.');
  setTxt('t_copyIncWpcost', '复制经济与分房 (wpcost)', 'Copy Economy & BR (wpcost)');
  setTxt('t_copyIncAces', '复制物理与武器 BLK (aces)', 'Copy Physical & Weapon BLK (aces)');
  setPh('copyVehSearch', '搜索目标载具名称或 ID...', 'Search target vehicle name or ID...');
  setTxt('btnCopyVehClose', '关闭', 'Close');
  const sortSel = document.getElementById('sortSelect');
  if (sortSel && sortSel.options.length >= 4) {
    sortSel.options[0].textContent = lang === 'zh' ? '默认排序' : 'Default Sort';
    sortSel.options[1].textContent = lang === 'zh' ? 'BR 升序' : 'BR Asc';
    sortSel.options[2].textContent = lang === 'zh' ? 'BR 降序' : 'BR Desc';
    sortSel.options[3].textContent = lang === 'zh' ? '已修改优先' : 'Modified First';
  }
  setTxt('batchTitle', '批量操作（作用于当前左侧筛选结果）', 'Batch Operations (Current Filter)');
  setTxt('batchEcoTitle', '经济与分房 (wpcost)', 'Economy & BR (wpcost)');
  setTxt('btnBatchFreeRepair', '全部设为 0 维修费（AB / RB / SB）', 'Set 0 Repair Cost (AB / RB / SB)');
  setTxt('btnBatchCheapBuy', '全部设为 1 银狮购车 / 0 研发点', 'Set 1 SL Purchase / 0 RP');
  setTxt('batchRewardLabel', '收益倍率倍数:', 'Reward factor:');
  setTxt('btnBatchRewardMul', '批量应用银狮与研发倍率', 'Apply SL & RP Multipliers');
  setTxt('batchCombatTitle', '实战性能批量倍率 (aces BLK)', 'Batch Combat Multipliers (aces BLK)');
  setTxt('batchCombatLabel', '性能倍率倍数:', 'Combat factor:');
  setTxt('batchCombatHint', '均基于原版值计算，不会重复叠乘', 'Computed from stock values (non-compounding)');
  setTxt('btnBatchTurretMul', '炮塔/转塔转速 ×N', 'Turret Traverse ×N');
  setTxt('btnBatchFireRateMul', '装填与射速 ×N', 'Reload / Fire Rate ×N');
  setTxt('btnBatchBulletsMul', '主副武器备弹量 ×N', 'Ammo Capacity ×N');
  setTxt('btnBatchPowerMul', '发动机马力/推力 ×N', 'Engine Power / Thrust ×N');
  setTxt('btnBatchResetFiltered', '还原当前筛选范围内的全部已修改载具', 'Reset All Filtered Modified Vehicles');
  setTxt('btnBatchClose', '关闭', 'Close');
  setTxt('exportTitle', '分享改装码 / 导出备份', 'Share Tune Code / Export Backup');
  setTxt('exportDesc', '生成紧凑「WTO1 改装码」可直接发到群聊/私信给他人一键导入；也可保存到本地 backups/ 或导出原始 JSON：', 'Generate a compact WTO1 share code to send to others, or save a local JSON backup:');
  setTxt('exportCodeTitle', '🎫 一键分享改装码（推荐发给他人）', '🎫 Compact Share Code (Recommended)');
  setPh('exportNoteInput', '可选填写分享备注（如：极速娱乐版 / 炮塔首上强化）...', 'Optional note (e.g. Fast Fun Build / Heavy Armor)...');
  setTxt('btnExportCopyCard', '📋 复制分享卡片（带摘要，推荐发群）', '📋 Copy Share Card (with Summary)');
  setTxt('btnExportCopyCode', '🔑 仅复制改装码', '🔑 Copy Code Only');
  setTxt('exportJsonSummary', '💾 本地备份文件与原始 JSON', '💾 Local Backup & Raw JSON');
  setTxt('btnExportSaveDisk', '保存到本地文件 (backups/)', 'Save to Disk (backups/)');
  setTxt('btnExportCopyJson', '复制 JSON 文本', 'Copy JSON');
  setTxt('btnExportDownload', '浏览器下载 (.json)', 'Download (.json)');
  setTxt('btnExportClose', '关闭', 'Close');
  setTxt('importTitle', '导入改装码 / 配置备份', 'Import Tune Code / Config Backup');
  setTxt('importDesc', '支持直接粘贴他人发来的「WTO1:...」改装码（整段聊天消息也可自动识别）、单车/全量 JSON，或拖入 .json 备份文件：', 'Paste a WTO1:... tune code (even an entire chat message), raw JSON, or drop a .json file below:');
  setTxt('btnImportPickFile', '📂 选择 .json / .txt 文件', '📂 Pick .json / .txt File');
  setTxt('btnImportPasteClip', '📋 从剪贴板粘贴', '📋 Paste Clipboard');
  setTxt('importDropHint', '也可直接将文件拖放到下方文本框', 'Or drag & drop a file onto the box below');
  setPh('importJsonArea', '在此粘贴 WTO1:... 改装码（含【WTO改装码】标题的整段聊天消息亦可）或原始 JSON...', 'Paste a WTO1:... tune code, chat message, or raw JSON here...');
  setTxt('importModeLabel', '导入方式：', 'Import mode:');
  setTxt('t_importMerge', '合并导入（保留已改其他载具，推荐）', 'Merge (keep other edited vehicles, recommended)');
  setTxt('t_importReplace', '覆盖导入（清空当前方案后导入）', 'Replace (clear current profile first)');
  setTxt('btnImportApplyText', '确认导入并应用', 'Confirm & Apply Import');
  setTxt('btnImportClose', '取消', 'Cancel');
  setTxt('wpkTitle', '跨车武器 / 导弹替换选择器', 'Universal Weapon / Missile Swapper');
  setPh('wpkSearch', '搜索全游任意武器中英文名或路径（如 霹雳-12、阿姆拉姆、aim_120、rvv_sd、FAB-5000、125mm）...', 'Search any weapon by name or path (e.g. aim_120, rvv_sd, fab_5000, 125mm)...');
  setTxt('btnWpkClose', '取消', 'Cancel');
  setPh('spkSearch', '搜索雷达/RWR/MLWS/光电（如 apg、zhuk、alr、aar_47、spo、ols）...', 'Search radar/RWR/MLWS/IRST (e.g. apg, zhuk, alr, aar_47, spo, ols)...');
  setTxt('btnSpkClose', '取消', 'Cancel');
  setTxt('btnDiffClose', '关闭', 'Close');
  // Re-localize already-populated country dropdown options on language switch.
  const cSelLang = document.getElementById('countrySelect');
  if (cSelLang && cSelLang.options.length > 1) {
    for (let i = 1; i < cSelLang.options.length; i++) {
      cSelLang.options[i].textContent = countryLabel(cSelLang.options[i].value);
    }
  }
  if (typeof updatePrivateWeaponsBtn === 'function') updatePrivateWeaponsBtn();
  if (typeof updateAiIsolationBtn === 'function') updateAiIsolationBtn();
  if (typeof updateGlobalPageButtonLabel === 'function') updateGlobalPageButtonLabel();
  // --- Global workspace chrome (i18n) ---
  const setT = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = t(key); };
  const setPHK = (id, key) => { const el = document.getElementById(id); if (el) el.placeholder = t(key); };
  setT('btnBackToVehicles', 'backToVehicles');
  setPHK('globalFileSearch', 'globalSearchPh');
  setT('t_globalOnlyMod', 'onlyModBlk');
  const gCatSel = document.getElementById('globalCatSelect');
  if (gCatSel && gCatSel.options.length >= 5) {
    gCatSel.options[0].textContent = t('allCategories');
    gCatSel.options[1].textContent = t('catDamageModel');
    gCatSel.options[2].textContent = t('catWorldPhysics');
    gCatSel.options[3].textContent = t('catGlobalEconomy');
    gCatSel.options[4].textContent = t('catProjectileTypes');
    if (gCatSel.options.length >= 6) gCatSel.options[5].textContent = t('catInfantryTemplates');
  }
  const gOpenSum = document.querySelector('#globalWorkspace details summary');
  if (gOpenSum) gOpenSum.textContent = t('openCustomGlobal');
  setPHK('globalCustomPath', 'customPathPh');
  setT('btnLoadCustomGlobal', 'openBtn');
  setT('gAppliesBadge', 'globalAppliesBadge');
  setT('t_gOnlyMod', 'onlyModBlk');
  setT('t_gPinMod', 'pinModBlk');
  setPHK('gSearchInput', 'gSearchPh');
  const gBlockSel = document.getElementById('gBlockSelect');
  if (gBlockSel && gBlockSel.options.length >= 1) gBlockSel.options[0].textContent = t('allBlocks');
  setT('btnGToggleAll', 'toggleAll');
  const gRawBtnEl = document.getElementById('btnGRawMode');
  if (gRawBtnEl) gRawBtnEl.title = t('rawModeTitle');
  const gPageBtnEl = document.getElementById('btnGlobalPage');
  if (gPageBtnEl) gPageBtnEl.title = t('globalPageTitle');
  const gBannerMsg = document.querySelector('#gRawOverrideBanner span');
  if (gBannerMsg) gBannerMsg.textContent = t('rawBannerMsg');
  setT('btnGBannerOpenRaw', 'bannerOpenRaw');
  setT('btnGBannerClearRaw', 'bannerClearRaw');
  setT('btnGRawValidate', 'rawValidate');
  setT('btnGRawCopy', 'rawCopy');
  setT('btnGRawClear', 'rawClear');
  const gRawHintEl = document.querySelector('#gRawEditorBox .raw-editor-hint');
  if (gRawHintEl) gRawHintEl.textContent = t('rawHint');
  setPHK('gRawTextarea', 'rawTextareaPh');
  const gAddSum = document.querySelector('#gCustomParamBox summary');
  if (gAddSum) gAddSum.textContent = t('addCustomParam');
  setPHK('customGPath', 'customGPathPh');
  setPHK('customGName', 'customGNamePh');
  setPHK('customGVal', 'customGValPh');
  setT('t_multiValue', 'multiValue');
  setT('btnAddCustomG', 'addBtn');
  setT('gFooterHint', 'globalFooterHint');
  setT('btnResetGlobalFile', 'resetGlobalFile');
  setT('btnSaveGlobalFile', 'saveVeh');
  setT('gPrevBtn', 'prev');
  setT('gNextBtn', 'next');
  if (typeof globalSelectedItem !== 'undefined' && !globalSelectedItem) { const gStat = document.getElementById('gParamStats'); if (gStat) gStat.textContent = t('gSelectFileHint'); }
  const gEmptyH2 = document.querySelector('#globalEmptyState h2');
  if (gEmptyH2) gEmptyH2.textContent = t('globalEmptyTitle');
  const gEmptyPs = document.querySelectorAll('#globalEmptyState p');
  if (gEmptyPs[0]) gEmptyPs[0].textContent = t('globalEmptyDesc');
  if (gEmptyPs[1]) gEmptyPs[1].textContent = t('globalEmptyNote');
  if (typeof globalPageOpen !== 'undefined' && globalPageOpen) {
    renderGlobalFileList();
    if (globalSelectedItem) { renderGlobalBlkView(); syncGlobalRawModeUi(); }
  }
  setDirty(isDirty);
}
const pageSize = 60;
let totalItems = 0;
let selectedId = null;
let currentDetail = null;
let activeTab = 'tuning';

let draftWpcost = {};
let draftAcesByFile = new Map();
let draftWpcostRaw = new Map();
let draftAcesRawTexts = new Map();
let draftWpcostRawText = null;
// Per-unit infantry weapon isolation (see /blk/infantry-gun): unit-private gun template ops and
// bullet-template ops, keyed exactly like the aces map so the shared BLK explorer can render them.
let infantryGunData = null;
let draftInfGunOps = new Map();
let draftInfBulletOps = new Map();
// The gun template and the bullet BLK are not files of their own on disk (the gun lives inside a
// shared template file, the bullet inside a shared weapons folder), so the three tabs address them
// through these two virtual keys. Everything else — sections, search, paging, revert — is the
// ordinary BLK explorer; only the override map and the blkPath differ.
const INF_GUN_SRC = '__inf_gun__';
const INF_BULLET_SRC = '__inf_bullet__';

let acesCurrentBlkPath = '';
let acesInspected = null;
let acesPage = 0;
let acesSectionFilter = '';
let acesAllOpen = true;
let acesRawMode = false;
let acesRawBaselineText = '';
let acesRawStockByBlk = new Map();
let acesRawLoadedBlkKey = '';
let acesRawPreviewInspected = null;

let commonBundle = null;
let commonAllOpen = true;

let wpInspected = null;
let wpPage = 0;
let wpSectionFilter = '';
let wpAllOpen = true;
let wpRawMode = false;
let wpRawBaselineText = '';
let wpRawStockText = null;
let wpRawPreviewInspected = null;
const blkPageSize = 150;

const NAT_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function compareBlkPaths(a, b) {
  const pa = a.path || [];
  const pb = b.path || [];
  const minLen = Math.min(pa.length, pb.length);
  for (let i = 0; i < minLen; i++) {
    const c = NAT_COLLATOR.compare(pa[i], pb[i]);
    if (c !== 0) return c;
  }
  if (pa.length !== pb.length) return pa.length - pb.length;
  return NAT_COLLATOR.compare(a.name || '', b.name || '');
}

function mrankToBr(mrank) {
  if (mrank === null || mrank === undefined || mrank === '') return '-';
  const n = Number(mrank);
  if (!Number.isFinite(n) || n < 0) return '-';
  return (1 + Math.floor(n / 3)) + '.' + [0, 3, 7][Math.trunc(n) % 3];
}

function showToast(msg, kind) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast ' + (kind || '');
  el.style.display = 'block';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.style.display = 'none'; }, 4500);
}

function countryLabel(code) {
  const pair = ownLookup(COUNTRY_NAMES, code);
  return pair ? (lang === 'zh' ? pair[0] : pair[1]) : String(code || '').replace(/^country_/, '');
}

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function paramKey(pathStr, name) { return (pathStr || '') + '::' + name; }

function formatBlkVal(val, type, repeated) {
  // BLK reals arrive as float32-widened doubles (13.329999923706055). Six decimals keeps the
  // displayed stock value readable without changing ints, strings or the parsed value on save.
  const one = (v) => (type === 'real' && typeof v === 'number' && Number.isFinite(v))
    ? String(Math.round(v * 1e6) / 1e6)
    : String(v);
  if (repeated && Array.isArray(val)) {
    return val.map((v) => Array.isArray(v) ? '[' + v.map(one).join(', ') + ']' : one(v)).join(', ');
  }
  if (Array.isArray(val)) return val.map(one).join(', ');
  return val === undefined || val === null ? '' : one(val);
}

function parseInputToBlkValue(rawStr, type, repeated, baseVal) {
  if (repeated) {
    const str = String(rawStr ?? '').trim();
    const isVecType = type.startsWith('point') || type.startsWith('ipoint') || type === 'color' || type === 'matrix';
    if (isVecType) {
      const bracketed = str.match(/\[[^\]]+\]/g);
      if (bracketed && bracketed.length > 0) {
        return bracketed.map((s) => parseSingleVal(s, type));
      }
      if (type === 'color' && !/[;\n]/.test(str)) {
        const toks = str.split(',').map((s) => s.trim()).filter(Boolean);
        // 4 comma-separated 0..255 integers without brackets represent a single RGBA color, not 4 packed ints.
        if (toks.length === 4 && toks.every((tok) => /^\d+$/.test(tok) && Number(tok) <= 255)) {
          return [parseSingleVal(str, type)];
        }
        if (toks.every((tok) => /^\d+$/.test(tok))) {
          return toks.map((s) => parseSingleVal(s, type));
        }
      }
      const items = str.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean);
      return items.map((s) => parseSingleVal(s, type));
    }
    const items = str.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
    return items.map((s) => parseSingleVal(s, type));
  }
  return parseSingleVal(rawStr, type, baseVal);
}

function parseSingleVal(rawStr, type, baseVal) {
  if (type === 'int' || type === 'real') {
    const s = String(rawStr ?? '').trim();
    if (s === '') return NaN;
    const exprM = /^([*/+]|-=|\+=|\*=|\/=)\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)$/i.exec(s);
    if (exprM && typeof baseVal === 'number' && Number.isFinite(baseVal)) {
      const op = exprM[1][0];
      const rhs = Number(exprM[2]);
      let computed = baseVal;
      if (op === '*') computed = baseVal * rhs;
      else if (op === '/') { if (rhs === 0) return NaN; computed = baseVal / rhs; }
      else if (op === '+') computed = baseVal + rhs;
      else if (op === '-') computed = baseVal - rhs;
      return type === 'int' ? Math.round(computed) : Number(computed.toPrecision(10));
    }
    return type === 'int' ? Math.trunc(Number(s)) : Number(s);
  }
  if (type === 'bool') {
    if (typeof rawStr === 'boolean') return rawStr;
    const s = String(rawStr ?? '').trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'yes') return true;
    if (s === 'false' || s === '0' || s === 'no') return false;
    return undefined;
  }
  if (type === 'string') return String(rawStr);
  if (type === 'int64') return String(rawStr ?? '').trim();
  const cleaned = String(rawStr ?? '').replace(/[\[\]()]/g, ' ').trim();
  if (!cleaned) return NaN;
  if (type === 'color') {
    const parts = cleaned.split(/[,\s]+/).filter(Boolean).map((x) => Number(x));
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      return parts.map((n) => Math.max(0, Math.min(255, Math.trunc(n))));
    }
    const n = Number(cleaned);
    return Number.isFinite(n) ? (Math.trunc(n) >>> 0) : NaN;
  }
  const nums = cleaned.split(/[,\s]+/).filter(Boolean).map((x) => Number(x));
  return type.startsWith('ipoint') ? nums.map((n) => Math.trunc(n)) : nums;
}

function isValidSingleBlkValue(val, type) {
  if (val === undefined) return false;
  if (type === 'int') return typeof val === 'number' && Number.isFinite(val) && Number.isInteger(val) && val >= -2147483648 && val <= 2147483647;
  if (type === 'real') return typeof val === 'number' && Number.isFinite(val);
  if (type === 'bool') return typeof val === 'boolean';
  if (type === 'string') return typeof val === 'string';
  if (type === 'int64') {
    const t = String(val).trim();
    if (!/^-?\d+$/.test(t)) return false;
    try { const b = BigInt(t); return b >= -9223372036854775808n && b <= 9223372036854775807n; } catch { return false; }
  }
  if (type === 'color') {
    if (typeof val === 'number') return Number.isFinite(val);
    return Array.isArray(val) && val.length === 4 && val.every((x) => typeof x === 'number' && Number.isFinite(x));
  }
  const vecLen = type === 'point2' || type === 'ipoint2' ? 2
    : type === 'point3' || type === 'ipoint3' ? 3
    : type === 'point4' || type === 'ipoint4' ? 4
    : type === 'matrix' ? 12 : 0;
  if (vecLen > 0) {
    return Array.isArray(val) && val.length === vecLen && val.every((x) => typeof x === 'number' && Number.isFinite(x));
  }
  if (typeof val === 'number') return Number.isFinite(val);
  if (Array.isArray(val)) return val.length > 0 && val.every((x) => isValidSingleBlkValue(x));
  return true;
}

function isValidParsedBlkValue(val, type, repeated) {
  if (val === undefined) return false;
  if (repeated) {
    return Array.isArray(val) && val.length > 0 && val.every((item) => isValidSingleBlkValue(item, type));
  }
  return isValidSingleBlkValue(val, type);
}

const TRIGGER_ZH = {
  gunner0: '主炮', gunner1: '副炮', gunner2: '辅助武器',
  cannon: '机炮', machinegun: '机枪', additionalguns: '额外机枪/炮',
  aam: '空空导弹', atgm: '反坦克导弹', agm: '空地导弹', rockets: '火箭弹', bombs: '炸弹',
  countermeasures: '干扰物(热诱/箔条)', torpedoes: '鱼雷', depth_charge: '深水炸弹',
};

function formatReadableHint(name, val, pathStr) {
  const nl = String(name || '').toLowerCase();
  const pl = String(pathStr || '').toLowerCase();
  const zh = typeof lang === 'undefined' || lang === 'zh';
  const wrap = (s) => (zh ? '（' + s + '）' : ' (' + s + ')');
  const n = Number(val);
  if (nl === 'shotfreq') {
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 2) return wrap((zh ? '约 ' : '≈ ') + Math.round(n * 60) + (zh ? ' 发/分' : ' rpm'));
    const sec = 1 / n;
    return wrap((zh ? '约 ' : '≈ ') + (sec >= 10 ? sec.toFixed(1) : sec.toFixed(2)) + (zh ? ' 秒/发' : ' s/round'));
  }
  if (nl === 'empty' || nl === 'emptymass' || nl === 'fuel' || nl === 'maxfuelmass0' || nl === 'takeoff' || nl === 'mass') {
    if (Number.isFinite(n) && n >= 1000) return wrap((n / 1000).toFixed(n >= 100000 ? 0 : 2) + (zh ? ' 吨' : ' t'));
  }
  if (nl === 'zoominfov' || nl === 'zoomoutfov' || nl === 'sightfov') {
    if (Number.isFinite(n) && n > 0.1) return wrap((zh ? '约 ' : '≈ ') + (73.74 / n).toFixed(1) + (zh ? '× 倍率' : '× zoom'));
  }
  if (nl === 'thrustmax0' || nl === 'thrust') {
    if (Number.isFinite(n) && n >= 100) return wrap((zh ? '约 ' : '≈ ') + (n * 0.00980665).toFixed(1) + ' kN');
  }
  if (nl === 'altitude_6' || nl === 'maxaltitude' || nl === 'ceiling' || nl === 'serviceceiling') {
    if (Number.isFinite(n) && n >= 1000) return wrap((n / 1000).toFixed(1) + ' km');
  }
  if (nl === 'watertemperature' || nl === 'oiltemperature' || nl === 'waterboilingtemperature' || nl === 'oilboilingtemperature') {
    if (Number.isFinite(n)) return wrap(n + ' °C');
  }
  if (nl === 'worktime' || nl === 'recovertime') {
    if (Number.isFinite(n) && n >= 60) return wrap((zh ? '约 ' : '≈ ') + (n / 60).toFixed(1) + (zh ? ' 分钟' : ' min'));
  }
  // Ship engine speeds are stored in m/s (verified: ShipPhys/engines maxSpeed 22.222 = 80 km/h).
  if ((nl === 'maxspeed' || nl === 'maxreversespeed') && pl.startsWith('shipphys/engines')) {
    if (Number.isFinite(n) && n > 0) return wrap((n * 3.6).toFixed(1) + ' km/h');
  }
  if (nl === 'pitch' && Array.isArray(val) && val.length === 2) {
    return zh ? '（俯角 ' + val[0] + '° / 仰角 ' + (val[1] >= 0 ? '+' : '') + val[1] + '°）'
      : ' (depression ' + val[0] + '° / elevation ' + (val[1] >= 0 ? '+' : '') + val[1] + '°)';
  }
  if ((nl === 'flapsdestructionindspeedp0' || nl === 'flapsdestructionindspeedp1') && Array.isArray(val) && val.length === 2) {
    return zh ? '（襟翼 ' + Math.round(val[0] * 100) + '% 限速 ' + val[1] + ' km/h）'
      : ' (flaps ' + Math.round(val[0] * 100) + '% limit ' + val[1] + ' km/h)';
  }
  return '';
}

function buildWeaponBlockLabels(params) {
  const meta = new Map();
  for (const p of params) {
    const nl = p.name.toLowerCase();
    if (nl !== 'trigger' && nl !== 'blk') continue;
    let rec = meta.get(p.pathStr);
    if (!rec) { rec = {}; meta.set(p.pathStr, rec); }
    if (nl === 'trigger') rec.trigger = String(p.value || '');
    if (nl === 'blk') rec.blk = String(p.value || '').split('/').pop().replace(/\.blk$/i, '');
  }
  const labels = new Map();
  for (const [pathStr, rec] of meta.entries()) {
    const tKey = (rec.trigger || '').toLowerCase().replace(/\s+/g, '');
    const tZh = ownLookup(TRIGGER_ZH, tKey) || rec.trigger || '';
    const parts = [tZh, rec.blk].filter(Boolean);
    if (parts.length > 0) labels.set(pathStr, parts.join(' · '));
  }
  return labels;
}

function valuesEqual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

async function parseApiResponse(resp) {
  let parsed = null;
  try {
    parsed = await resp.json();
  } catch {
    return { ok: false, error: resp.ok ? 'INVALID_JSON_RESPONSE' : ('HTTP_' + resp.status) };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: resp.ok ? 'INVALID_JSON_RESPONSE' : ('HTTP_' + resp.status) };
  }
  if (!resp.ok && parsed.ok !== false) {
    return { ...parsed, ok: false, error: parsed.error || ('HTTP_' + resp.status) };
  }
  return parsed;
}

async function apiGet(path) {
  try {
    return await parseApiResponse(await fetch(API_BASE + path));
  } catch (err) {
    return { ok: false, error: (err && err.message) ? err.message : 'NETWORK_ERROR' };
  }
}
async function apiPost(path, body) {
  try {
    return await parseApiResponse(await fetch(API_BASE + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    }));
  } catch (err) {
    return { ok: false, error: (err && err.message) ? err.message : 'NETWORK_ERROR' };
  }
}

let listLoadSeq = 0;
async function loadList(resetPage) {
  if (resetPage) page = 0;
  const reqSeq = ++listLoadSeq;
  const params = new URLSearchParams();
  const q = document.getElementById('qInput').value.trim();
  const country = document.getElementById('countrySelect').value;
  const unitClass = document.getElementById('classSelect').value;
  const rank = document.getElementById('rankSelect').value;
  const minBr = document.getElementById('minBrInput').value.trim();
  const maxBr = document.getElementById('maxBrInput').value.trim();
  const sort = document.getElementById('sortSelect').value;
  const onlyMod = document.getElementById('onlyModCheck').checked;
  if (q) params.set('q', q);
  if (country) params.set('country', country);
  if (unitClass) params.set('unitClass', unitClass);
  if (rank) params.set('rank', rank);
  if (minBr) params.set('minBr', minBr);
  if (maxBr) params.set('maxBr', maxBr);
  if (sort && sort !== 'default') params.set('sort', sort);
  if (onlyMod) params.set('onlyModified', '1');
  params.set('limit', String(pageSize));
  params.set('offset', String(page * pageSize));

  const data = await apiGet('/vehicles?' + params.toString());
  if (reqSeq !== listLoadSeq) return;
  if (!data.ok) {
    document.getElementById('listCount').textContent = (lang === 'zh' ? '加载失败: ' : 'Load failed: ') + (data.error || 'error');
    return;
  }
  totalItems = data.total;

  const rSel = document.getElementById('rankSelect');
  const targetMaxRank = Math.max(9, Number(data.maxRank) || 9);
  if (rSel.options.length - 1 < targetMaxRank) {
    for (let r = rSel.options.length; r <= targetMaxRank; r++) {
      const opt = document.createElement('option');
      opt.value = String(r);
      opt.textContent = 'Rank ' + (ROMAN_RANKS[r] || r);
      rSel.appendChild(opt);
    }
  }

  const cSel = document.getElementById('countrySelect');
  if (cSel.options.length <= 1 && Array.isArray(data.countries)) {
    for (const c of data.countries) {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = countryLabel(c);
      cSel.appendChild(opt);
    }
  }
  const uSel = document.getElementById('classSelect');
  if (uSel.options.length <= 1 && Array.isArray(data.unitClasses)) {
    for (const u of data.unitClasses) {
      const opt = document.createElement('option');
      opt.value = u; opt.textContent = u.replace(/^exp_/, '');
      uSel.appendChild(opt);
    }
  }

  if (data.activeProfileName) {
    const pBtn = document.getElementById('btnProfilesModal');
    if (pBtn) pBtn.textContent = (lang === 'zh' ? '🗂 方案: ' : '🗂 Profile: ') + data.activeProfileName;
  }
  if (typeof data.modifiedGlobals === 'number') {
    updateGlobalPageButtonLabel(data.modifiedGlobals);
  }
  document.getElementById('statModified').textContent = data.modifiedVehicles + (lang === 'zh' ? ' 辆已修改' : ' modified');
  const patchStats = data.patchStats || {};
  const pwCount = patchStats.privateWeapons ? patchStats.privateWeapons : 0;
  let patchStatText = patchStats.skipped
    ? t('syncSkipped')
    : (patchStats.wpcostOps + ' wpcost / ' + patchStats.acesFiles + ' aces' + (pwCount > 0 ? (' / ' + pwCount + (lang === 'zh' ? ' 私有武器' : ' priv-wep')) : ''));
  if (data.degraded) patchStatText += ' · ' + t('modDegraded');
  document.getElementById('statPatches').textContent = patchStatText;
  if (data.settings && typeof data.settings.privateWeapons === 'boolean') {
    privateWeaponsEnabled = data.settings.privateWeapons;
    updatePrivateWeaponsBtn();
  }
  if (data.settings && typeof data.settings.excludeModifiedFromAi === 'boolean') {
    aiIsolationEnabled = data.settings.excludeModifiedFromAi;
    updateAiIsolationBtn();
  }
  document.getElementById('listCount').textContent = (lang === 'zh' ? '匹配 ' : 'Matched ') + data.total + ' / ' + data.totalVehicles;
  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));
  if (page >= totalPages && data.total > 0) {
    page = totalPages - 1;
    return loadList(false);
  }
  document.getElementById('pageInfo').textContent = (page + 1) + ' / ' + totalPages;
  document.getElementById('btnPrev').disabled = page <= 0;
  document.getElementById('btnNext').disabled = (page + 1) >= totalPages;

  const listEl = document.getElementById('vehicleList');
  listEl.innerHTML = data.items.map((item) => {
    const active = item.id === selectedId ? ' active' : '';
    const title = lang === 'zh' ? item.nameZh : item.nameEn;
    const modBadge = item.modified ? '<span class="mod-dot">MOD ×' + item.overrideCount + '</span>' : '';
    return '<div class="veh-item' + active + '" data-id="' + esc(item.id) + '">'
      + '<div class="veh-title"><span>' + esc(title) + '</span>' + modBadge + '</div>'
      + '<div class="veh-sub"><span class="mono">' + esc(item.id) + '</span>'
      + '<span>' + esc(countryLabel(item.country)) + ' · R' + esc(ROMAN_RANKS[item.rank] || item.rank) + ' · RB ' + mrankToBr(item.economicRankHistorical) + '</span></div>'
      + '</div>';
  }).join('');

  for (const el of listEl.querySelectorAll('.veh-item')) {
    el.addEventListener('click', () => selectVehicle(el.getAttribute('data-id')));
  }
}

let unsavedResolve = null;
function openUnsavedGuardModal() {
  if (unsavedResolve) {
    const prev = unsavedResolve;
    unsavedResolve = null;
    prev('cancel');
  }
  return new Promise((resolve) => {
    unsavedResolve = resolve;
    const m = document.getElementById('unsavedModal');
    const titleEl = document.getElementById('unsavedTitle');
    const descEl = document.getElementById('unsavedDesc');
    const btnCancel = document.getElementById('btnUnsavedCancel');
    const btnDiscard = document.getElementById('btnUnsavedDiscard');
    const btnSave = document.getElementById('btnUnsavedSave');
    titleEl.textContent = lang === 'zh' ? '存在未保存的改动' : 'Unsaved Changes';
    descEl.textContent = lang === 'zh'
      ? '当前存在尚未保存的参数改动（含快速调校未应用的输入）。请选择下一步操作：'
      : 'There are unsaved edits (including unapplied Quick Tuning inputs). What would you like to do?';
    btnCancel.textContent = lang === 'zh' ? '取消' : 'Cancel';
    btnDiscard.textContent = lang === 'zh' ? '放弃并切换' : 'Discard & Switch';
    btnSave.textContent = lang === 'zh' ? '保存并切换' : 'Save & Switch';
    m.classList.add('open');
    const done = (choice) => {
      m.classList.remove('open');
      btnCancel.onclick = null;
      btnDiscard.onclick = null;
      btnSave.onclick = null;
      m.onclick = null;
      if (unsavedResolve === resolve) {
        unsavedResolve = null;
        resolve(choice);
      }
    };
    btnCancel.onclick = () => done('cancel');
    btnDiscard.onclick = () => done('discard');
    btnSave.onclick = () => done('save');
    m.onclick = (e) => { if (e.target === m) done('cancel'); };
  });
}

function hasPendingWork() {
  if (isDirty) return true;
  if (typeof hasPendingTuneChanges === 'function' && hasPendingTuneChanges()) return true;
  return false;
}

window.addEventListener('beforeunload', (ev) => {
  if (hasPendingWork() || globalDirty) {
    ev.preventDefault();
    ev.returnValue = '';
  }
});

let selectVehSeq = 0;
async function selectVehicle(id, skipDirtyCheck) {
  if (!skipDirtyCheck && selectedId && selectedId === id) return;
  if (!skipDirtyCheck && hasPendingWork() && selectedId && selectedId !== id) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      const saved = await saveCurrentVehicle();
      if (!saved) return;
    }
  }
  const reqSeq = ++selectVehSeq;
  const data = await apiGet('/vehicle?id=' + encodeURIComponent(id));
  if (reqSeq !== selectVehSeq) return;
  if (!data.ok) { showToast((lang === 'zh' ? '加载载具失败：' : 'Failed to load vehicle: ') + (data.error || 'error'), 'err'); return; }
  selectedId = id;
  setDirty(false);
  for (const el of document.querySelectorAll('.veh-item')) {
    el.classList.toggle('active', el.getAttribute('data-id') === id);
  }
  currentDetail = data.vehicle;
  draftWpcost = { ...currentDetail.base, ...(currentDetail.overrides || {}) };

  draftAcesByFile = new Map();
  for (const p of currentDetail.acesPatches || []) {
    const m = new Map();
    for (const op of p.ops || []) m.set(paramKey((op.path || []).join('/'), op.name), op);
    draftAcesByFile.set(p.targetBlk.toLowerCase(), m);
  }

  draftWpcostRaw = new Map();
  for (const op of currentDetail.wpcostRawOps || []) {
    draftWpcostRaw.set(paramKey((op.path || []).join('/'), op.name), op);
  }

  draftAcesRawTexts = new Map();
  if (currentDetail.acesRawTexts && typeof currentDetail.acesRawTexts === 'object') {
    for (const [k, v] of Object.entries(currentDetail.acesRawTexts)) {
      if (typeof v === 'string' && v.length > 0) draftAcesRawTexts.set(k.toLowerCase(), v);
    }
  }
  draftWpcostRawText = (typeof currentDetail.wpcostRawText === 'string' && currentDetail.wpcostRawText.length > 0)
    ? currentDetail.wpcostRawText
    : null;
  acesRawMode = false;
  wpRawMode = false;
  acesRawBaselineText = '';
  acesRawStockByBlk = new Map();
  acesRawLoadedBlkKey = '';
  wpRawBaselineText = '';
  wpRawStockText = null;
  acesRawPreviewInspected = null;
  wpRawPreviewInspected = null;

  acesInspected = null;
  commonBundle = null;
  tuneState.clear();
  if (typeof tuneCards !== 'undefined') tuneCards = [];
  wpInspected = null;
  acesSectionFilter = '';
  wpSectionFilter = '';
  acesPage = 0;
  wpPage = 0;

  infantryGunData = null;
  draftInfGunOps = new Map();
  draftInfBulletOps = new Map();
  // Infantry units have no vehicle gun BLK: opening the full editor on their own ECS gun template
  // (the field set the per-unit isolation actually writes) is what a player expects to see.
  const isInfantry = isInfantryUnitClass(currentDetail.unitClass);
  if (isInfantry) {
    await loadInfantryGun();
    if (reqSeq !== selectVehSeq || selectedId !== id) return;
  }
  // A vehicle opens on its own unit BLK (gamedata/units/tankmodels/<id>.blk), so a soldier opens on
  // gamedata/units/humans/<id>.blk; the gun template and the ammo file follow in the same dropdown.
  acesCurrentBlkPath = (isInfantry && infantryGunReady())
    ? infantryUnitBlkPath()
    : ((currentDetail.availableAcesBlks && currentDetail.availableAcesBlks[0]) || currentDetail.defaultAcesTarget || '');

  renderEditor();
  syncAcesRawModeUi();
  syncWpRawModeUi();
  if (activeTab === 'commonPhys' || activeTab === 'tuning') await loadCommonPhysBundle();
  if (activeTab === 'aces') await loadAcesBlk(acesCurrentBlkPath);
  if (activeTab === 'wpcostRaw') await loadWpcostRawBlk();
}

function updateModSummaryBadges() {
  if (!currentDetail) return;
  let acesCount = 0;
  for (const m of draftAcesByFile.values()) acesCount += m.size;
  const acesRawFileCount = draftAcesRawTexts.size;
  const wpRawTextCount = draftWpcostRawText ? 1 : 0;
  let wpCount = 0;
  for (const [k, v] of Object.entries(draftWpcost)) {
    const bv = ownLookup(currentDetail.base, k);
    if (v !== undefined && (bv === undefined || Math.abs(Number(v) - Number(bv)) > 1e-6)) wpCount++;
  }
  const el = document.getElementById('vehModSummary');
  const badges = [];
  if (wpCount > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? '经济改动 ' : 'Eco ') + wpCount + '</span>');
  if (acesCount > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? '物理BLK改动 ' : 'BLK ') + acesCount + '</span>');
  if (acesRawFileCount > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? '原始BLK文件 ' : 'Raw BLK ') + acesRawFileCount + '</span>');
  if (draftWpcostRaw.size > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? 'wpcost字段改动 ' : 'wpcost ') + draftWpcostRaw.size + '</span>');
  const infGunCount = draftInfGunOps.size + draftInfBulletOps.size;
  if (infGunCount > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? '步兵枪械改动 ' : 'Infantry gun ') + infGunCount + '</span>');
  if (wpRawTextCount > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? 'wpcost原始块' : 'Raw wpcost') + '</span>');
  if (wpCount + acesCount + acesRawFileCount + draftWpcostRaw.size + wpRawTextCount + infGunCount > 0) {
    badges.push('<button class="small" id="btnOpenDiff" title="' + (lang === 'zh' ? '查看本车全部已修改项并支持单项还原' : 'View all overrides for this vehicle with per-item revert') + '">📋 ' + (lang === 'zh' ? '改动清单' : 'Changes') + '</button>');
    badges.push('<button class="small" id="btnCopyVehicle" title="' + (lang === 'zh' ? '将当前载具已保存的配置复制到另一辆载具' : 'Copy saved config from this vehicle to another vehicle') + '">📑 ' + (lang === 'zh' ? '复制到他车' : 'Copy To...') + '</button>');
    badges.push('<button class="small" id="btnShareVehicle" title="' + (lang === 'zh' ? '导出当前载具的独立配置 JSON 方便分享给其他玩家' : 'Export single-vehicle shareable JSON config') + '">📤 ' + (lang === 'zh' ? '分享本车' : 'Share Vehicle') + '</button>');
  }
  el.innerHTML = badges.join('');
  const diffBtn = document.getElementById('btnOpenDiff');
  if (diffBtn) diffBtn.addEventListener('click', openDiffModal);
  const copyBtn = document.getElementById('btnCopyVehicle');
  if (copyBtn) copyBtn.addEventListener('click', openCopyVehicleModal);
  const shareBtn = document.getElementById('btnShareVehicle');
  if (shareBtn) shareBtn.addEventListener('click', openSingleVehicleExportModal);
}

function renderEditor() {
  if (!currentDetail) return;
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('editorContent').style.display = 'flex';

  const v = currentDetail;
  const domain = detectVehicleDomain(v.unitClass, v.defaultAcesTarget || '');
  const dLabel = DOMAIN_LABELS[domain] || DOMAIN_LABELS.ground;

  document.getElementById('vehName').textContent = (lang === 'zh' ? v.nameZh : v.nameEn) + ' (' + v.nameEn + ')';

  const tags = [
    '<span class="badge domain">' + esc(lang === 'zh' ? dLabel[0] : dLabel[1]) + '</span>',
    '<span class="badge mono">' + esc(v.id) + '</span>',
    '<span class="badge">' + esc(countryLabel(v.country)) + '</span>',
    '<span class="badge">' + esc(v.unitClass) + '</span>',
  ];
  if (v.premiumPack) tags.push('<span class="badge accent">Premium</span>');
  if (v.gift) tags.push('<span class="badge accent">Gift</span>');
  if (v.event) tags.push('<span class="badge accent">Event</span>');
  if (v.requires) tags.push('<span class="badge">Req: ' + esc(v.requires) + '</span>');
  document.getElementById('vehTags').innerHTML = tags.join('');

  const sel = document.getElementById('acesFileSelect');
  const files = acesTargetBlkFiles();
  const labels = infantrySourceLabels();
  sel.innerHTML = files.map((f) => {
    const label = isInfantrySourceKey(f) ? (labels[f] || f) : f;
    return '<option value="' + esc(f) + '"' + (f.toLowerCase() === acesCurrentBlkPath.toLowerCase() ? ' selected' : '') + '>' + esc(label) + '</option>';
  }).join('');
  // A virtual infantry source has no path a player could type: leave the manual box empty.
  document.getElementById('acesManualPath').value = isInfantrySourceKey(acesCurrentBlkPath) ? '' : acesCurrentBlkPath;

  renderWpcostFields();
  syncInfantryHints();
  updateModSummaryBadges();
}

/**
 * The entries of the "target BLK" dropdown, in order. Vehicles list their unit BLK first and then the
 * weapon files; a soldier follows the same shape: its own unit BLK, then the unit-private gun template
 * and ammo file, then everything else the unit references.
 */
function acesTargetBlkFiles() {
  const v = currentDetail || {};
  const seen = new Set();
  const files = [];
  const infSources = infantrySourceList();
  if (infSources.length > 0) {
    const unitBlk = infantryUnitBlkPath();
    if (unitBlk) {
      files.push(unitBlk);
      seen.add(unitBlk.toLowerCase());
    }
  }
  for (const src of infSources) {
    files.push(src.key);
    seen.add(src.key.toLowerCase());
  }
  for (const f of [...(v.availableAcesBlks || []), ...draftAcesByFile.keys()]) {
    const low = String(f).toLowerCase();
    if (!low || seen.has(low)) continue;
    seen.add(low);
    files.push(f);
  }
  if (files.length === 0 && v.defaultAcesTarget) files.push(v.defaultAcesTarget);
  return files;
}

function renderWpcostFields() {
  const container = document.getElementById('tabWpcost');
  const base = currentDetail.base;
  let html = '';
  for (const group of FIELD_GROUPS) {
    html += '<div class="section"><h3>' + esc(lang === 'zh' ? group.titleZh : group.titleEn) + '</h3><div class="field-grid">';
    for (const f of group.fields) {
      const val = draftWpcost[f.key];
      const baseVal = base[f.key];
      const changed = val !== undefined && (baseVal === undefined || Math.abs(Number(val) - Number(baseVal)) > 1e-6);
      const valStr = val === undefined ? '' : String(val);
      const baseStr = baseVal === undefined ? (lang === 'zh' ? '无' : 'None') : String(baseVal) + (f.isBr ? ' (BR ' + mrankToBr(baseVal) + ')' : '');
      html += '<div class="field' + (changed ? ' changed' : '') + '" data-fwrap="' + f.key + '">'
        + '<label><span>' + esc(lang === 'zh' ? f.zh : f.en) + '</span><span class="key mono">' + f.key + '</span></label>'
        + '<div class="field-input-row">'
        + '<input type="number" step="' + f.step + '" ' + (f.min !== undefined ? 'min="' + f.min + '"' : '') + ' ' + (f.max !== undefined ? 'max="' + f.max + '"' : '')
        + ' data-field="' + f.key + '" value="' + esc(valStr) + '" placeholder="' + (f.optional ? '默认' : '') + '">'
        + (f.isBr ? '<span class="br-pill mono" data-br="' + f.key + '">BR ' + mrankToBr(val) + '</span>' : '')
        + '</div>'
        + '<div class="base-hint"><span>' + (lang === 'zh' ? '原值: ' : 'Stock: ') + esc(baseStr) + '</span>'
        + (changed ? '<span style="color:var(--accent)">' + (lang === 'zh' ? '已改动' : 'Modified') + '</span>' : '')
        + '</div></div>';
    }
    html += '</div></div>';
  }
  container.innerHTML = html;

  for (const input of container.querySelectorAll('input[data-field]')) {
    input.addEventListener('input', () => {
      const k = input.getAttribute('data-field');
      if (input.value === '') {
        delete draftWpcost[k];
      } else {
        const n = Number(input.value);
        if (!Number.isFinite(n)) return;
        draftWpcost[k] = n;
      }
      const brEl = container.querySelector('[data-br="' + k + '"]');
      if (brEl) brEl.textContent = 'BR ' + mrankToBr(draftWpcost[k]);
      const wrap = container.querySelector('[data-fwrap="' + k + '"]');
      const bv = currentDetail.base[k];
      const ch = draftWpcost[k] !== undefined && (bv === undefined || Math.abs(Number(draftWpcost[k]) - Number(bv)) > 1e-6);
      if (wrap) wrap.classList.toggle('changed', ch);
      setDirty(true);
      updateModSummaryBadges();
    });
  }
}

// ---------------------------------------------------------------------------
// 4-Domain Grouped Section BLK Explorer with Priority Pinning & Sub-block Headers
// ---------------------------------------------------------------------------

function getOrCreateAcesFileMap(blkPath) {
  const k = blkPath.toLowerCase();
  if (!draftAcesByFile.has(k)) draftAcesByFile.set(k, new Map());
  return draftAcesByFile.get(k);
}

let commonBundleSeq = 0;
async function loadCommonPhysBundle() {
  if (!currentDetail) return;
  const reqSeq = ++commonBundleSeq;
  const reqVehId = currentDetail.id;
  const container = document.getElementById('commonPhysContainer');
  container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">'
    + (lang === 'zh' ? '正在读取载具本体、气动与主/副武器常用参数...' : 'Loading vehicle, flight model, and weapon parameters...')
    + '</div>';
  renderTuningView();
  // Quick Tuning also reads the vehicle's wpcost block (per-belt limits that must follow total ammo)
  const [res, wp] = await Promise.all([
    apiGet('/blk/common?id=' + encodeURIComponent(reqVehId)),
    apiGet('/blk/wpcost?id=' + encodeURIComponent(reqVehId)).catch(() => null),
  ]);
  if (reqSeq !== commonBundleSeq || selectedId !== reqVehId) return;
  commonBundle = res;
  tuneWpcost = wp && wp.ok ? { id: reqVehId, file: wp } : null;
  try {
    renderCommonPhysView();
  } catch (err) {
    container.innerHTML = '<div class="section" style="text-align:center;color:#ffb4ae;padding:20px">常用参数渲染失败：' + esc(err && err.message ? err.message : String(err)) + '</div>';
  }
  try {
    renderTuningView();
  } catch (err) {
    const tc = document.getElementById('tuningContainer');
    if (tc) tc.innerHTML = '<div class="section" style="text-align:center;color:#ffb4ae;padding:20px">快速调校渲染失败：' + esc(err && err.message ? err.message : String(err)) + '</div>';
  }
}

// --- APS one-click (ground) ---------------------------------------------------------------
// A hard-kill APS modelled on the stock Trophy block (us_m1a2_sep2_abrams_trophy: two modules, three
// interceptors each). Stock APS modules point at model nodes only that vehicle has (aps_*_dm parts,
// bone_countermeasure_* launcher turrets); an arbitrary tank has none of them, so the generated modules
// omit the damage parts and launcher turret (as the stock Arena and MUSS modules do) and mount and
// launch from the turret node the vehicle's own main weapon already uses.
function resolveApsMountNode(params) {
  const heads = [];
  for (const p of params || []) {
    if (p.name !== 'head' || p.type !== 'string' || typeof p.value !== 'string') continue;
    if (!/^commonweapons\/weapon(\[\d+\])?\/turret$/i.test(p.pathStr || '')) continue;
    heads.push(p.value);
  }
  if (heads.includes('bone_turret')) return 'bone_turret';
  return heads[0] || null;
}

function buildStandardApsOps(mountNode) {
  const root = 'ActiveProtectionSystem';
  const ops = [];
  const add = (path, name, type, value) => ops.push({ path: [root, ...path], name, type, value });
  add([], 'rearmTime', 'real', 45);
  add([], 'model', 'string', 'trophy_hv');
  add([], 'verAngles', 'point2', [-15, 35]);
  add([], 'horAngles', 'point2', [-180, 180]);
  add([], 'reactionTime', 'real', 0.3);
  add([], 'reloadTime', 'real', 1.5);
  add([], 'targetSpeed', 'point2', [70, 1000]);
  add([], 'shotCount', 'int', 6);
  const modules = [['LeftModule', 1.5, [-185, 15]], ['RightModule', -1.5, [-15, 185]]];
  for (const [mod, side, hor] of modules) {
    const m = [mod];
    add(m, 'sensorPos', 'point3', [0, 0.5, side]);
    add(m, 'horAngles', 'point2', hor);
    add(m, 'emitter', 'string', mountNode);
    add(m, 'verAngles', 'point2', [-15, 35]);
    add(m, 'distance', 'real', 15);
    add(m, 'sensorDistance', 'real', 250);
    add(m, 'reloadTime', 'real', 1.5);
    add(m, 'shotCount', 'int', 3);
    add(m, 'inaccuracy', 'point3', [0.01, 0.01, 0.01]);
    add(m, 'additionalHeight', 'real', 5);
    add(m, 'explosiveAiming', 'bool', true);
    add(m, 'shotFx', 'string', 'muzzle_ground_8mm_cmps_fx');
    add(m, 'explosionFx', 'string', 'hit_28_38mm_metal_he');
    add(m, 'mountNode', 'string', mountNode);
    add(m, 'reactionTime', 'real', 0.3);
    add(m, 'blastDistance', 'real', 0.25);
    const targets = [['fpv', [2, 200], [0.1, 4]], ['lowspeed', [70, 1000], [0.07, 0.5]]];
    for (const [tgt, speed, size] of targets) {
      const t = [mod, 'targets', tgt];
      add(t, 'speed', 'point2', speed);
      add(t, 'size', 'point2', size);
      add(t, 'self', 'bool', false);
      add(t, 'ally', 'bool', false);
    }
    add([mod, 'ammo'], 'mass', 'real', 1.2);
    add([mod, 'ammo'], 'explosiveType', 'string', 'comp_b');
    add([mod, 'ammo'], 'explosiveMass', 'real', 0.5);
    const sh = [mod, 'ammo', 'damage', 'shatter'];
    const seg = sh.concat(['segment']);
    add(sh, 'useRealShatters', 'bool', true);
    add(sh, 'countPortion', 'real', 2);
    add(seg, 'radiusScale', 'real', 5);
    add(seg, 'penetrationScale', 'real', 1);
    add(seg, 'damageScale', 'real', 1);
    add(seg, 'angles', 'point2', [0, 1.75]);
    add(seg, 'countPortion', 'real', 1);
    add([mod, 'ammo', 'damage', 'shatterDamage'], 'breachConeAngle', 'real', 45);
  }
  return ops.map((op) => Object.assign({}, op, { createBlocks: true }));
}
// --- end APS one-click ----------------------------------------------------------------------

function renderCommonPhysView() {
  const tabEl = document.getElementById('tabCommonPhys');
  const prevScroll = tabEl ? tabEl.scrollTop : 0;
  const container = document.getElementById('commonPhysContainer');
  if (!currentDetail || !commonBundle || !commonBundle.ok) {
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">未能读取该载具的 BLK 数据包，请切换到「完整载具参数修改」手动指定路径。</div>';
    return;
  }

  const domain = detectVehicleDomain(currentDetail.unitClass, currentDetail.defaultAcesTarget || '');
  // Infantry: the vehicle groups still cover the soldier BLK, and the unit's own gun template plus
  // bullet BLK join as two extra "files" so a rifle's fire rate, recoil and ballistics are editable
  // here instead of on a page of their own.
  const infFiles = infantrySourceFiles();
  const groups = [
    ...(COMMON_PARAM_GROUPS[domain] || COMMON_PARAM_GROUPS.ground),
    ...(infFiles.length > 0 ? (COMMON_PARAM_GROUPS.infantry_weapon || []) : []),
  ];
  const files = [...(commonBundle.files || []), ...infFiles];

  const isNonGunWeaponBlk = (blkPathStr) => {
    const bl = String(blkPathStr || '').replace(/\\/g, '/').toLowerCase();
    return /\/weapons\/(?:rocketguns|bombguns|countermeasures|torpedoes|mines|containers)\//.test(bl)
      || /(?:^|\/)(?:countermeasure|flare|chaff|empty_weapon|dummy)/.test(bl);
  };

  const allEntries = [];
  for (const file of files) {
    const blkPath = file.blkPath;
    const isInfantryWeapon = Boolean(file.isInfantryWeapon);
    const blkShort = isInfantryWeapon ? (file.label || blkPath) : blkPath.split('/').pop();
    const isWeaponFile = !isInfantryWeapon && blkPath.toLowerCase().includes('/weapons/');
    const isNonGunWeapon = isWeaponFile && isNonGunWeaponBlk(blkPath);
    const blockLabels = (isWeaponFile || isInfantryWeapon) ? new Map() : buildWeaponBlockLabels(file.params);
    // Modifications such as the smoke-grenade launcher carry a full copy of commonWeapons; those copies
    // are hidden here and edited together with their main weapon (see buildWeaponIndex in panel-tuning.ts).
    const weaponIndex = (isWeaponFile || isInfantryWeapon) ? null : buildWeaponIndex(file.params, ovMapForFile(file));
    // Infantry sources keep their own draft map: a gun/bullet edit must never turn into an aces patch.
    const entryDomain = isInfantryWeapon ? file.domain : (isWeaponFile ? 'weapon' : domain);
    const stockByKey = new Map(file.params.map((q) => [paramKey(q.pathStr, q.name), q]));
    for (const p of file.params) {
      const pl = (p.pathStr || '').toLowerCase();
      if (pl.startsWith('damageparts') || pl.startsWith('damageeffects') || pl.includes('damageparts/')) continue;
      if (pl.startsWith('cockpit/devices') || pl.startsWith('bullet') || pl.includes('/bullet')) continue;
      if (isWeaponFile && pl !== '' && !pl.includes('overheat')) continue;
      if (weaponIndex && weaponIndex.isMirroredCopy(p.pathStr || '')) continue;
      const mirrors = weaponIndex
        ? weaponIndex.mirrorPaths(p.pathStr || '').map((cp) => stockByKey.get(paramKey(cp, p.name))).filter(Boolean)
        : [];
      // Resolve nearest parent Weapon block label (e.g. for limits/pitch under Weapon[0])
      let wepTag = blockLabels.get(p.pathStr) || '';
      if (!wepTag && p.pathStr.includes('/')) {
        const parentPath = p.pathStr.slice(0, p.pathStr.lastIndexOf('/'));
        wepTag = blockLabels.get(parentPath) || '';
      }
      allEntries.push({
        file, blkPath, blkShort, isWeaponFile, isNonGunWeapon, wepTag, p, mirrors,
        ov: ovMapForFile(file), domain: entryDomain, isInfantryWeapon,
      });
    }
    // Also surface newly added custom sensor BLK overrides (e.g. sensors/sensor[2]/blk for MLWS/MAWS)
    if (!isWeaponFile && !isInfantryWeapon && !blkPath.toLowerCase().includes('/fm/')) {
      const ovMap = ovMapForFile(file);
      for (const [k, op] of ovMap.entries()) {
        if (stockByKey.has(k)) continue;
        const pStr = (op.path || []).join('/');
        const isCustomSensor = pStr.toLowerCase().startsWith('sensors/') && op.name.toLowerCase() === 'blk' && op.type === 'string';
        // A one-click APS lives only in the draft, so its fields are surfaced the same way to stay editable.
        const isCustomAps = pStr.toLowerCase().startsWith('activeprotectionsystem');
        if (isCustomSensor || isCustomAps) {
          const cp = { path: op.path, pathStr: pStr, name: op.name, type: op.type, value: isCustomAps ? op.value : undefined, repeated: Boolean(op.repeated), count: 1, isCustom: true };
          allEntries.push({ file, blkPath, blkShort, isWeaponFile: false, isNonGunWeapon: false, wepTag: '', p: cp, mirrors: [], ov: ovMap, domain: entryDomain });
        }
      }
    }
  }

  // Locate primary unit BLK for "+ Add Sensor" action
  const primaryUnitFile = files.find((f) => {
    if (f.isInfantryWeapon) return false;
    const l = (f.blkPath || '').toLowerCase();
    return !l.includes('/weapons/') && !l.includes('/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
  });

  // Rate of fire, reload time and magazine size of a gun mounted in commonWeapons live in two layers: the
  // weapon file (default) and the vehicle's own Weapon block (override, which the game uses when present).
  // Quick Tuning edits the Weapon block, so these weapon-file rows show and edit that same layer: one value
  // per field, written to every mount of the gun (and its modification copies) exactly as Quick Tuning does.
  const MOUNT_OVERRIDE_NAMES = ['shotFreq', 'reloadTime', 'bulletsCartridge'];
  const unitOvMap = primaryUnitFile ? ovMapForFile(primaryUnitFile) : null;
  const unitWeaponIndex = primaryUnitFile ? buildWeaponIndex(primaryUnitFile.params, unitOvMap) : null;
  const unitStockMap = new Map();
  if (primaryUnitFile) {
    for (const x of primaryUnitFile.params) {
      const uk = paramKey(x.pathStr, x.name);
      if (!unitStockMap.has(uk)) unitStockMap.set(uk, x.value);
    }
  }
  const unitStock = (pathStr, name) => unitStockMap.get(paramKey(pathStr, name));
  const mountsByWeapon = new Map();
  if (primaryUnitFile) {
    for (const q of primaryUnitFile.params) {
      if (q.name !== 'blk' || q.type !== 'string' || !/^commonweapons\/weapon(\[\d+\])?$/i.test(q.pathStr || '')) continue;
      if (unitWeaponIndex && unitWeaponIndex.isMirroredCopy(q.pathStr)) continue;
      const blkOv = unitOvMap.get(paramKey(q.pathStr, 'blk'));
      const weaponLow = String(blkOv ? blkOv.value : q.value || '').replace(/\\/g, '/').toLowerCase();
      if (!weaponLow) continue;
      if (!mountsByWeapon.has(weaponLow)) mountsByWeapon.set(weaponLow, []);
      mountsByWeapon.get(weaponLow).push(q.pathStr);
    }
  }
  /** Mount paths (with modification copies) a weapon-file row edits instead of the file, or null. */
  const mountLinkOf = (item) => {
    if (!item.isWeaponFile || item.p.pathStr || !MOUNT_OVERRIDE_NAMES.includes(item.p.name)) return null;
    const mains = mountsByWeapon.get(String(item.blkPath || '').replace(/\\/g, '/').toLowerCase());
    if (!mains || mains.length === 0) return null;
    const all = [];
    for (const m of mains) for (const pth of [m].concat(unitWeaponIndex ? unitWeaponIndex.mirrorPaths(m) : [])) if (!all.includes(pth)) all.push(pth);
    return { mains, all };
  };
  const mountState = (item, link) => {
    const name = item.p.name;
    const fileOv = item.ov.get(paramKey(item.p.pathStr, name));
    const fileCur = fileOv ? fileOv.value : item.p.value;
    const own = unitOvMap.get(paramKey(link.mains[0], name));
    const stockOwn = unitStock(link.mains[0], name);
    return {
      cur: own ? own.value : (stockOwn !== undefined ? stockOwn : fileCur),
      stock: stockOwn !== undefined ? stockOwn : item.p.value,
      fileCur,
      changed: Boolean(fileOv) || link.all.some((pth) => unitOvMap.has(paramKey(pth, name))),
    };
  };

  let totalShown = 0;
  const renderedRows = [];
  let html = '';
  const commonQ = (document.getElementById('commonSearchInput')?.value || '').trim().toLowerCase();

  for (const grp of groups) {
    const exactSet = new Set(grp.names.map((n) => n.toLowerCase()));
    const containsList = (grp.nameContains || []).map((s) => s.toLowerCase());
    const isSwapGroup = grp.id.endsWith('_weapon_swap');
    const isSensorSwapGroup = grp.id.endsWith('_sensor_swap');

    const matched = allEntries.filter(({ blkPath, blkShort, isWeaponFile, isNonGunWeapon, wepTag, p, isInfantryWeapon, ov, domain: entryDomain }) => {
      // Infantry groups only see the unit's gun/bullet, and vehicle groups never see them: a rifle's
      // `mass` is a bullet, not a tank's component mass, and a cannon's `reloadTime` is another thing.
      if (grp.fileScope === 'infantry') { if (!isInfantryWeapon) return false; }
      else if (isInfantryWeapon) return false;
      if (grp.fileScope === 'weapon' && (!isWeaponFile || isNonGunWeapon)) return false;
      if (grp.fileScope === 'unit' && isWeaponFile) return false;
      const pl = (p.pathStr || '').toLowerCase();
      if (grp.pathIncludes && grp.pathIncludes.length > 0) {
        if (!grp.pathIncludes.some((sub) => pl.includes(sub))) return false;
        // For engine temperature group, keep Boiling temps at Temperature root and Load* thresholds (skip Mode*/RadiatorMode*)
        if (grp.id.endsWith('_temp') && (pl.includes('/mode') || pl.includes('/radiatormode'))) return false;
      }
      if (grp.pathExcludes && grp.pathExcludes.some((sub) => pl.includes(sub))) return false;
      const nl = p.name.toLowerCase();
      const nameHit = exactSet.has(nl) || containsList.some((sub) => nl.includes(sub) && p.type !== 'string');
      if (!nameHit) return false;
      if (isSwapGroup) {
        if (p.type !== 'string' || p.repeated) return false;
        const swapOv = ov.get(paramKey(p.pathStr, p.name));
        const valLower = String(swapOv ? swapOv.value : p.value || '').trim().replace(/\\/g, '/').toLowerCase();
        if (!valLower.includes('gamedata/weapons/') || valLower.includes('/weaponpresets/') || /dummy|empty_weapon/.test(valLower)) return false;
      }
      if (isSensorSwapGroup) {
        if (p.type !== 'string' || p.repeated) return false;
      }
      if (commonQ) {
        const desc = describeParam(p, entryDomain);
        const hay = (p.name + ' ' + p.pathStr + ' ' + blkShort + ' ' + wepTag + ' ' + desc.zh + ' ' + desc.effect).toLowerCase();
        if (!commonQ.split(/\s+/).filter(Boolean).every((tk) => hay.includes(tk))) return false;
      }
      return true;
    });
    const sensorAddRow = isSensorSwapGroup && Boolean(primaryUnitFile) && !isInfantryUnitClass(currentDetail.unitClass);
    const apsAddRow = grp.id === 'cg_aps' && Boolean(primaryUnitFile) && domain === 'ground';
    if (matched.length === 0 && !((sensorAddRow || apsAddRow) && !commonQ)) continue;

    matched.sort((a, b) => (a.isWeaponFile === b.isWeaponFile ? 0 : a.isWeaponFile ? -1 : 1));
    const capped = (isSwapGroup || isSensorSwapGroup) ? matched : matched.slice(0, 60);
    totalShown += capped.length;

    let modInGrp = 0;
    for (const item of capped) {
      const link0 = mountLinkOf(item);
      if (link0 ? mountState(item, link0).changed : item.ov.has(paramKey(item.p.pathStr, item.p.name))) modInGrp++;
    }

    html += '<details class="blk-section"' + (commonAllOpen ? ' open' : '') + '>'
      + '<summary>'
      + '<span class="sec-title"><span class="sec-arrow">▶</span>' + esc(lang === 'zh' ? grp.titleZh : grp.titleEn) + '<span class="sec-en">' + esc(grp.titleEn) + '</span></span>'
      + '<span style="display:flex;gap:6px;align-items:center">'
      + (modInGrp > 0 ? '<span class="badge accent">' + (lang === 'zh' ? '已改 ' : 'Mod ') + modInGrp + '</span>' : '')
      + '<span class="badge">' + capped.length + (lang === 'zh' ? ' 项' : ' items') + '</span>'
      + '</span></summary>'
      + '<table class="blk-table"><thead><tr>'
      + '<th style="width:27%">' + esc(t('colParam')) + '</th>'
      + '<th style="width:31%">' + esc(t('colEffect')) + '</th>'
      + '<th style="width:32%">' + esc(t('colValue')) + '</th>'
      + '<th style="width:10%">' + esc(t('colAction')) + '</th>'
      + '</tr></thead><tbody>';

    // Rows that share a label (e.g. the same temperature limit in Load0 and Load1, or two engines)
    // get the first path segment where they differ, so identical-looking rows can be told apart.
    const labelSuffix = new Map();
    {
      const byLabel = new Map();
      for (const item of capped) {
        const lbl = describeParam(item.p, item.domain).zh + '|' + item.blkShort + '|' + (item.wepTag || '');
        if (!byLabel.has(lbl)) byLabel.set(lbl, []);
        byLabel.get(lbl).push(item);
      }
      for (const items of byLabel.values()) {
        if (items.length < 2) continue;
        const segs = items.map((it) => (it.p.pathStr || '').split('/'));
        let at = 0;
        while (at < 8 && segs.every((s) => s[at] === segs[0][at])) at++;
        items.forEach((it, i) => { if (segs[i][at]) labelSuffix.set(it, segs[i][at]); });
      }
    }
    for (const item of capped) {
      const rowIdx = renderedRows.length;
      renderedRows.push(item);
      const { blkPath, blkShort, isWeaponFile, isInfantryWeapon, wepTag, p, domain: entryDomain } = item;
      const ovMap = item.ov;
      const k = paramKey(p.pathStr, p.name);
      const ov = ovMap.get(k);
      const mountLink = mountLinkOf(item);
      item.mountLink = mountLink;
      const mState = mountLink ? mountState(item, mountLink) : null;
      const changed = mState ? mState.changed : Boolean(ov);
      const curVal = mState ? mState.cur : (ov ? ov.value : p.value);
      const stockBase = mState ? mState.stock : p.value;
      const stockStr = p.isCustom ? (lang === 'zh' ? '(新增字段)' : '(Custom)') : (formatBlkVal(stockBase, p.type, p.repeated) + formatReadableHint(p.name, stockBase, p.pathStr));
      const curHint = changed ? formatReadableHint(p.name, curVal, p.pathStr) : '';
      const liveHint = formatReadableHint(p.name, curVal, p.pathStr);
      const desc = describeParam(p, entryDomain);
      const mountNote = mountLink ? (lang === 'zh'
        ? '写入本车武器挂载块（' + mountLink.mains.length + ' 处），与快速调校同步；武器文件默认值 ' + formatBlkVal(mState.fileCur, p.type, false) + '。'
        : "Written to this vehicle's Weapon block (" + mountLink.mains.length + '), shared with Quick Tuning; weapon-file default ' + formatBlkVal(mState.fileCur, p.type, false) + '.') : '';

      let inputHtml = '';
      if (p.type === 'bool' && !p.repeated) {
        inputHtml = '<select data-ci="' + rowIdx + '">'
          + '<option value="true"' + (curVal === true ? ' selected' : '') + '>true</option>'
          + '<option value="false"' + (curVal === false ? ' selected' : '') + '>false</option>'
          + '</select>';
      } else {
        const displayVal = formatBlkVal(curVal, p.type, p.repeated);
        const valLower = String(curVal || p.value || '').trim().replace(/\\/g, '/').toLowerCase();
        const pathLowerForWep = (p.pathStr || '').toLowerCase();
        const isWeaponBlkField = !p.repeated && p.type === 'string' && p.name.toLowerCase() === 'blk'
          && !valLower.includes('/weaponpresets/')
          && (valLower.includes('gamedata/weapons/') || pathLowerForWep.includes('commonweapons') || pathLowerForWep.includes('weaponslots'));
        const isSensorBlkField = !p.repeated && p.type === 'string' && p.name.toLowerCase() === 'blk'
          && (valLower.includes('gamedata/sensors/') || pathLowerForWep.startsWith('sensors/'));
        if (isWeaponBlkField) {
          inputHtml = '<div style="display:flex;gap:4px;align-items:center">'
            + '<input class="mono" style="flex:1;min-width:0" type="text" data-ci="' + rowIdx + '" value="' + esc(displayVal) + '">'
            + '<button class="small" style="white-space:nowrap" data-cpickwep="' + rowIdx + '" title="' + (lang === 'zh' ? '从全游武器库选择任意导弹/航弹/火炮替换' : 'Pick any missile/bomb/gun from the game catalog') + '">' + esc(t('swapWep')) + '</button>'
            + (valLower.endsWith('.blk') ? '<button class="small" style="white-space:nowrap;padding:3px 6px" data-ceditwep="' + esc(displayVal) + '" title="' + (lang === 'zh' ? '直接打开此武器 BLK 进行参数微调' : 'Open this weapon BLK directly') + '">✎</button>' : '')
            + '</div>';
        } else if (isSensorBlkField) {
          inputHtml = '<div style="display:flex;gap:4px;align-items:center">'
            + '<input class="mono" style="flex:1;min-width:0" type="text" data-ci="' + rowIdx + '" value="' + esc(displayVal) + '">'
            + '<button class="small" style="white-space:nowrap" data-cpicksensor="' + rowIdx + '" title="' + (lang === 'zh' ? '从全游传感器库选择雷达/RWR/MLWS/光电替换' : 'Pick any radar/RWR/MLWS/IRST from the sensor catalog') + '">' + esc(t('swapSensor')) + '</button>'
            + (valLower.endsWith('.blk') ? '<button class="small" style="white-space:nowrap;padding:3px 6px" data-ceditwep="' + esc(displayVal) + '" title="' + (lang === 'zh' ? '直接打开此传感器 BLK 进行参数微调' : 'Open this sensor BLK directly') + '">✎</button>' : '')
            + '</div>';
        } else {
          inputHtml = '<div style="display:flex;gap:6px;align-items:center"><input class="mono" style="flex:1;min-width:0" type="text" data-ci="' + rowIdx + '" value="' + esc(displayVal) + '"'
            + ((!p.repeated && (p.type === 'int' || p.type === 'real')) ? ' title="' + (lang === 'zh' ? '支持直接输入数值或相对运算（如 *2、/1.5、+100、-=10）' : 'Enter a number or relative math (*2, /1.5, +100, -=10)') + '"' : '')
            + '><span class="stock-val mono" style="white-space:nowrap" data-chint="' + rowIdx + '">' + esc(liveHint.replace(/^[（ (]+|[）)]$/g, '')) + '</span></div>';
        }
      }

      // Infantry gun template edits stay unit-private even when privateWeaponsEnabled is off; only ammo sharing flips.
      const isSharedNow = !privateWeaponsEnabled && (isWeaponFile || (isInfantryWeapon && item.file.infantryKind === 'bullet'));
      const privateBadge = (!isSharedNow
        ? '<span class="badge ok" style="font-size:10px;padding:1px 5px" title="' + esc(t('igPrivateTip')) + '">'
          + esc(t('igPrivateBadge')) + '</span>'
        : '<span class="shared-tag" title="' + esc(t('sharedTip')) + '">' + esc(t('sharedTag')) + '</span>');
      const sharedBadge = (isWeaponFile || isInfantryWeapon)
        ? privateBadge
        : ''
        + (item.mirrors.length ? '<span class="sync-tag" title="' + esc(t('copySyncTip')) + '">' + esc(t('copySyncTag')) + ' ×' + item.mirrors.length + '</span>' : '');
      const isCustomApsRow = p.isCustom && (p.pathStr || '').toLowerCase().startsWith('activeprotectionsystem');
      const locHint = (wepTag ? '[' + wepTag + '] ' : '') + blkShort + (p.pathStr ? ' · ' + p.pathStr : '');
      html += '<tr class="' + (changed ? 'changed' : '') + '">'
        + '<td><div class="param-zh">'
        + (p.isCustom ? '<span class="badge ok" style="font-size:10px;padding:1px 5px">' + (lang === 'zh' ? '自定义' : 'Custom') + '</span>' : '')
        + '<span>' + esc(desc.zh) + (labelSuffix.has(item) ? '<span class="mono" style="color:var(--muted);font-size:11px;margin-left:4px">（' + esc(labelSuffix.get(item)) + '）</span>' : '') + '</span>' + sharedBadge + '</div>'
        + '<div class="param-key mono">' + esc(p.name)
        + '<span class="type-tag">' + esc(p.type) + '</span>'
        + (p.repeated ? '<span class="multi-tag">×' + p.count + '</span>' : '')
        + '</div><div class="stock-val mono" style="font-size:10px">' + esc(locHint) + '</div></td>'
        + '<td><div class="param-effect">' + esc(desc.effect) + '</div></td>'
        + '<td>' + inputHtml + '<div class="stock-val mono">' + esc(t('stockValPrefix')) + esc(stockStr) + (curHint ? ' → ' + esc(curHint) : '') + '</div>'
        + (mountNote ? '<div class="stock-val" style="color:var(--muted)">' + esc(mountNote) + '</div>' : '') + '</td>'
        + '<td>' + (changed && !isCustomApsRow ? '<button class="small danger" data-crevert="' + rowIdx + '" title="' + esc(lang === 'zh' ? '恢复为原版；快速调校与此页共用同一份草稿，快速调校中对应数值也会一起恢复。' : 'Restore stock; Quick Tuning shares this draft, so its matching value is restored too.') + '">' + esc(t('revert')) + '</button>' : '<span style="color:var(--muted);font-size:11px">' + esc(isCustomApsRow ? (lang === 'zh' ? '随APS移除' : 'Via APS') : t('stock')) + '</span>') + '</td>'
        + '</tr>';
    }
    // A soldier takes no sensors: the "+ add sensor" row would write into the unit BLK's sensors block.
    if (sensorAddRow) {
      const isAirDomain = domain === 'aircraft' || domain === 'helicopter';
      const hasStockCm = primaryUnitFile.params.some((p) => (p.pathStr || '').toLowerCase() === 'countermeasure' || (p.pathStr || '').toLowerCase().startsWith('countermeasure/'));
      const hasDraftCm = [...getOrCreateAcesFileMap(primaryUnitFile.blkPath).values()].some((op) => ((op.path || [])[0] || '').toLowerCase() === 'countermeasure');
      html += '<tr><td colspan="4" style="padding:8px 10px;background:#0e141c"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
        + '<button class="small primary" data-caddsensor="1">' + esc(t('addSensorBtn')) + '</button>'
        + (isAirDomain ? ('<button class="small' + (hasStockCm || hasDraftCm ? '' : ' primary') + '" data-caddcmsys="1" data-hasstockcm="' + (hasStockCm ? '1' : '0') + '" title="' + (lang === 'zh' ? '写入标准 MLWS+RWR 自动干扰物对抗程序块（支持自动识别红外/雷达导弹并抛射热诱与箔条）' : 'Inject standard MLWS+RWR auto-countermeasure program block (auto flare/chaff for IR/ARH/SARH/SACLOS missiles)') + '">' + esc(t('addCmSysBtn')) + (hasStockCm ? (lang === 'zh' ? ' (原版已有)' : ' (Stock)') : hasDraftCm ? (lang === 'zh' ? ' (已添加)' : ' (Added)') : '') + '</button>') : '')
        + (isAirDomain && hasDraftCm && !hasStockCm ? ('<button class="small danger" data-cremovecmsys="1">' + esc(lang === 'zh' ? '移除已加干扰物系统' : 'Remove Added CM System') + '</button>') : '')
        + '<span style="font-size:11px;color:var(--muted)">'
        + (lang === 'zh' ? '加装 MLWS 后需同时具备「干扰物对抗系统」才会自动抛射热诱/箔条。' : 'MLWS requires a Countermeasure System block to auto-release flares/chaff.')
        + '</span></div></td></tr>';
    }
    if (apsAddRow) {
      const zh = lang === 'zh';
      const hasStockAps = primaryUnitFile.params.some((p) => (p.pathStr || '').toLowerCase().startsWith('activeprotectionsystem'));
      const hasDraftAps = [...getOrCreateAcesFileMap(primaryUnitFile.blkPath).values()].some((op) => ((op.path || [])[0] || '').toLowerCase() === 'activeprotectionsystem');
      const mountNode = resolveApsMountNode(primaryUnitFile.params);
      let inner;
      if (hasStockAps) {
        inner = '<span style="font-size:11px;color:var(--muted)">' + esc(zh ? '该载具原版已配备主动防护系统，可直接修改上方参数。' : 'This vehicle already has a stock APS; edit its fields above.') + '</span>';
      } else if (hasDraftAps) {
        inner = '<button class="small danger" data-cremoveaps="1">' + esc(zh ? '移除一键加装的 APS' : 'Remove the added APS') + '</button>'
          + '<span style="font-size:11px;color:var(--muted)">' + esc(zh ? '已加装 Trophy 式硬杀伤 APS（左右两个模块，每侧 3 发），参数可在上方修改；保存并重启游戏后生效。' : 'A Trophy-style hard-kill APS (two modules, three rounds each) is added; edit it above, then save and restart the game.') + '</span>';
      } else if (!mountNode) {
        inner = '<span style="font-size:11px;color:var(--muted)">' + esc(zh ? '未找到主武器的炮塔节点，无法自动加装 APS。' : 'No main-weapon turret node found, so an APS cannot be added automatically.') + '</span>';
      } else {
        inner = '<button class="small primary" data-caddaps="1">' + esc(zh ? '+ 一键加装主动防护系统（APS）' : '+ Add Active Protection System (APS)') + '</button>'
          + '<span style="font-size:11px;color:var(--muted)">' + esc(zh
            ? '写入 Trophy 式硬杀伤 APS（左右两个模块，每侧 3 发），挂载在主炮炮塔节点 ' + mountNode + ' 上。实验功能：原版 APS 依赖专用模型节点，加装到其他载具后的拦截效果需实机确认。'
            : 'Writes a Trophy-style hard-kill APS (two modules, three rounds each) mounted on the main turret node ' + mountNode + '. Experimental: stock APS relies on dedicated model nodes, so verify interception in game.') + '</span>';
      }
      html += '<tr><td colspan="4" style="padding:8px 10px;background:#0e141c"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + inner + '</div></td></tr>';
    }
    html += '</tbody></table></details>';
  }

  document.getElementById('commonPhysSummary').textContent = lang === 'zh'
    ? ('已从 ' + files.length + ' 个关联 BLK 文件中精选 ' + totalShown + ' 项高频常用参数（完整列表可前往「完整载具参数修改」查看）')
    : ('Extracted ' + totalShown + ' curated common parameters from ' + files.length + ' linked BLK files (see "Full Vehicle BLK" for all fields)');
  container.innerHTML = html || '<div class="section" style="text-align:center;color:var(--muted);padding:20px">'
    + (lang === 'zh' ? '当前载具未匹配到常用参数，请前往「完整载具参数修改」查看全部字段。' : 'No curated parameters matched for this vehicle. Use "Full Vehicle BLK" to inspect all fields.')
    + '</div>';

  for (const el of container.querySelectorAll('[data-ci]')) {
    const idx = Number(el.getAttribute('data-ci'));
    const { p, mirrors } = renderedRows[idx];
    // The converted value (rpm, km/h, t, kN...) follows what is typed, before the edit is committed.
    const hintEl = container.querySelector('[data-chint="' + idx + '"]');
    if (hintEl && el.tagName === 'INPUT') {
      el.addEventListener('input', () => {
        const link = renderedRows[idx].mountLink;
        const prevOv0 = renderedRows[idx].ov.get(paramKey(p.pathStr, p.name));
        const curBase = link ? mountState(renderedRows[idx], link).cur : (prevOv0 ? prevOv0.value : p.value);
        const v = (p.type === 'int' || p.type === 'real') && !p.repeated ? parseSingleVal(el.value, p.type, curBase) : Number(el.value);
        hintEl.textContent = (typeof v === 'number' && Number.isFinite(v)) ? formatReadableHint(p.name, v, p.pathStr).replace(/^[（ (]+|[）)]$/g, '') : '';
      });
    }
    el.addEventListener('change', () => {
      const ovMap = renderedRows[idx].ov;
      const link = renderedRows[idx].mountLink;
      const prevOv0 = ovMap.get(paramKey(p.pathStr, p.name));
      const curBase = link ? mountState(renderedRows[idx], link).cur : (prevOv0 ? prevOv0.value : p.value);
      const parsed = parseInputToBlkValue(el.value, p.type, p.repeated, curBase);
      if (link && isValidParsedBlkValue(parsed, p.type, p.repeated)) {
        // Same rule as Quick Tuning (mountChanges): an override equal to what the mount falls back to is removed.
        const fileCur = mountState(renderedRows[idx], link).fileCur;
        for (const pth of link.all) {
          const key = paramKey(pth, p.name);
          const stockOwn = unitStock(pth, p.name);
          const fallback = stockOwn !== undefined ? stockOwn : fileCur;
          if (valuesEqual(parsed, fallback)) unitOvMap.delete(key);
          else unitOvMap.set(key, { path: pth.split('/'), name: p.name, type: p.type, value: parsed, ...(stockOwn === undefined ? { createBlocks: true } : {}) });
        }
        tuneState.clear();
        setDirty(true);
        updateModSummaryBadges();
        renderCommonPhysView();
        renderTuningView();
        return;
      }
      if (!isValidParsedBlkValue(parsed, p.type, p.repeated)) {
        el.value = formatBlkVal(curBase, p.type, p.repeated);
        showToast(lang === 'zh' ? '参数值格式不正确（请检查数值或向量维数）' : 'Invalid parameter value format', 'err');
        return;
      }
      for (const target of [p, ...mirrors]) {
        const k = paramKey(target.pathStr, target.name);
        if (!target.isCustom && valuesEqual(parsed, target.value)) ovMap.delete(k);
        else {
          const prevOv = ovMap.get(k);
          ovMap.set(k, {
            path: [...target.path], name: target.name, type: target.type, value: parsed,
            ...(target.repeated ? { repeated: true } : {}),
            ...((target.isCustom || (prevOv && prevOv.createBlocks)) && target.path.length > 0 ? { createBlocks: true } : {}),
          });
        }
      }
      tuneState.clear();
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
      renderTuningView();
    });
  }
  for (const btn of container.querySelectorAll('[data-cpickwep]')) {
    btn.addEventListener('click', () => {
      const row = renderedRows[Number(btn.getAttribute('data-cpickwep'))];
      const { file, p, mirrors } = row;
      const ovMap = row.ov;
      openWeaponPickerModal(p, file, ovMap, () => {
        tuneState.clear();
        setDirty(true);
        updateModSummaryBadges();
        renderCommonPhysView();
        renderTuningView();
      }, mirrors);
    });
  }
  for (const btn of container.querySelectorAll('[data-cpicksensor]')) {
    btn.addEventListener('click', () => {
      const row = renderedRows[Number(btn.getAttribute('data-cpicksensor'))];
      const { p } = row;
      const ovMap = row.ov;
      openSensorPickerModal(p, ovMap, () => {
        setDirty(true);
        updateModSummaryBadges();
        renderCommonPhysView();
        renderTuningView();
      });
    });
  }
  for (const btn of container.querySelectorAll('[data-caddsensor]')) {
    btn.addEventListener('click', () => {
      if (!primaryUnitFile) return;
      const ovMap = getOrCreateAcesFileMap(primaryUnitFile.blkPath);
      let maxIdx = -1;
      const checkPath = (ps) => {
        const m = /^sensors\/sensor(?:\[(\d+)\])?$/i.exec(ps || '');
        if (m) maxIdx = Math.max(maxIdx, m[1] !== undefined ? Number(m[1]) : 0);
      };
      for (const p of primaryUnitFile.params) checkPath(p.pathStr);
      for (const op of ovMap.values()) checkPath((op.path || []).join('/'));
      const nextIdx = maxIdx + 1;
      const newParam = {
        path: ['sensors', 'sensor[' + nextIdx + ']'],
        pathStr: 'sensors/sensor[' + nextIdx + ']',
        name: 'blk',
        type: 'string',
        value: '',
        isCustom: true,
      };
      openSensorPickerModal(newParam, ovMap, () => {
        setDirty(true);
        updateModSummaryBadges();
        renderCommonPhysView();
        renderTuningView();
      });
    });
  }
  for (const btn of container.querySelectorAll('[data-caddcmsys]')) {
    btn.addEventListener('click', async () => {
      if (!primaryUnitFile) return;
      if (btn.getAttribute('data-hasstockcm') === '1') {
        const ok = await openConfirmModal(
          lang === 'zh' ? '覆盖原版干扰物对抗系统' : 'Overwrite Stock Countermeasure System',
          lang === 'zh'
            ? '该载具原版已配置干扰物对抗系统（countermeasure）。确定要用标准模板覆盖它吗？'
            : 'This vehicle already has a stock countermeasure block. Overwrite it with the standard template?'
        );
        if (!ok) return;
      }
      const ovMap = getOrCreateAcesFileMap(primaryUnitFile.blkPath);
      const stdCmOps = [
        { path: ['countermeasure'], name: 'sensorsFusion', type: 'bool', value: true },
        { path: ['countermeasure'], name: 'matchAngleByTimeDiff', type: 'point4', value: [0, 2, 3, 10] },
        { path: ['countermeasure'], name: 'threatsTimeDiffMax', type: 'real', value: 3 },
        { path: ['countermeasure', 'threatId[0]'], name: 'name', type: 'string', value: 'SACLOS MISSILE' },
        { path: ['countermeasure', 'threatId[0]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR SACLOS LAUNCH'] },
        { path: ['countermeasure', 'threatId[1]'], name: 'name', type: 'string', value: 'SACLOS MISSILE + RADAR TRACK' },
        { path: ['countermeasure', 'threatId[1]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR SACLOS LAUNCH', 'RWR TRACK'] },
        { path: ['countermeasure', 'threatId[2]'], name: 'name', type: 'string', value: 'SARH MISSILE' },
        { path: ['countermeasure', 'threatId[2]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR SARH LAUNCH'] },
        { path: ['countermeasure', 'threatId[3]'], name: 'name', type: 'string', value: 'SARH MISSILE + RADAR TRACK' },
        { path: ['countermeasure', 'threatId[3]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR SARH LAUNCH', 'RWR TRACK'] },
        { path: ['countermeasure', 'threatId[4]'], name: 'name', type: 'string', value: 'ARH MISSILE' },
        { path: ['countermeasure', 'threatId[4]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR ARH LAUNCH', 'RWR TRACK'] },
        { path: ['countermeasure', 'threatId[5]'], name: 'name', type: 'string', value: 'IR MISSILE + RADAR TRACK' },
        { path: ['countermeasure', 'threatId[5]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR TRACK'] },
        { path: ['countermeasure', 'threatId[6]'], name: 'name', type: 'string', value: 'IR MISSILE' },
        { path: ['countermeasure', 'threatId[6]'], name: 'threatFlag', type: 'string', value: 'MLWS MISSILE' },
        { path: ['countermeasure', 'threatId[7]'], name: 'name', type: 'string', value: 'SARH OR IR MISSILE' },
        { path: ['countermeasure', 'threatId[7]'], name: 'threatFlag', type: 'string', repeated: true, value: ['MLWS MISSILE', 'RWR SARH/IR LAUNCH'] },
        { path: ['countermeasure', 'program[0]', 'threatIdCnf'], name: 'threatId', type: 'string', value: 'SACLOS MISSILE' },
        { path: ['countermeasure', 'program[1]'], name: 'flare', type: 'bool', value: true },
        { path: ['countermeasure', 'program[1]'], name: 'chaff', type: 'bool', value: true },
        { path: ['countermeasure', 'program[1]'], name: 'seriesSize', type: 'int', value: 2 },
        { path: ['countermeasure', 'program[1]'], name: 'seriesInterval', type: 'real', value: 1 },
        { path: ['countermeasure', 'program[1]'], name: 'interval', type: 'real', value: 0.1 },
        { path: ['countermeasure', 'program[1]', 'threatIdCnf[0]'], name: 'threatId', type: 'string', repeated: true, value: ['SACLOS MISSILE + RADAR TRACK', 'SARH MISSILE', 'SARH MISSILE + RADAR TRACK', 'ARH MISSILE'] },
        { path: ['countermeasure', 'program[1]', 'threatIdCnf[1]'], name: 'threatId', type: 'string', repeated: true, value: ['IR MISSILE + RADAR TRACK', 'IR MISSILE'] },
        { path: ['countermeasure', 'program[2]'], name: 'flare', type: 'bool', value: false },
        { path: ['countermeasure', 'program[2]'], name: 'chaff', type: 'bool', value: true },
        { path: ['countermeasure', 'program[2]'], name: 'seriesSize', type: 'int', value: 1 },
        { path: ['countermeasure', 'program[2]'], name: 'seriesInterval', type: 'real', value: 1 },
        { path: ['countermeasure', 'program[2]'], name: 'interval', type: 'real', value: 0.1 },
        { path: ['countermeasure', 'program[2]', 'threatIdCnf'], name: 'threatId', type: 'string', repeated: true, value: ['SACLOS MISSILE + RADAR TRACK', 'SARH MISSILE', 'SARH MISSILE + RADAR TRACK', 'ARH MISSILE'] },
        { path: ['countermeasure', 'program[3]'], name: 'flare', type: 'bool', value: true },
        { path: ['countermeasure', 'program[3]'], name: 'chaff', type: 'bool', value: false },
        { path: ['countermeasure', 'program[3]'], name: 'seriesSize', type: 'int', value: 4 },
        { path: ['countermeasure', 'program[3]'], name: 'seriesInterval', type: 'real', value: 1 },
        { path: ['countermeasure', 'program[3]'], name: 'interval', type: 'real', value: 0.1 },
        { path: ['countermeasure', 'program[3]', 'threatIdCnf'], name: 'threatId', type: 'string', repeated: true, value: ['IR MISSILE + RADAR TRACK', 'IR MISSILE'] },
        { path: ['countermeasure', 'program[4]'], name: 'flare', type: 'bool', value: true },
        { path: ['countermeasure', 'program[4]'], name: 'chaff', type: 'bool', value: true },
        { path: ['countermeasure', 'program[4]'], name: 'seriesSize', type: 'int', value: 4 },
        { path: ['countermeasure', 'program[4]'], name: 'seriesInterval', type: 'real', value: 1 },
        { path: ['countermeasure', 'program[4]'], name: 'interval', type: 'real', value: 0.1 },
        { path: ['countermeasure', 'program[4]', 'threatIdCnf'], name: 'threatId', type: 'string', value: 'SARH OR IR MISSILE' },
      ];
      for (const op of stdCmOps) {
        ovMap.set(paramKey(op.path.join('/'), op.name), { ...op, createBlocks: true });
      }
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
      showToast(
        lang === 'zh'
          ? '已添加标准干扰物对抗系统（自动识别红外/雷达导弹并抛射热诱与箔条），请保存并重启游戏生效！'
          : 'Added standard Countermeasure System (auto flare/chaff for IR/radar missiles). Save & restart to apply!',
        'ok'
      );
    });
  }
  for (const btn of container.querySelectorAll('[data-cremovecmsys]')) {
    btn.addEventListener('click', () => {
      if (!primaryUnitFile) return;
      const ovMap = getOrCreateAcesFileMap(primaryUnitFile.blkPath);
      for (const [k, op] of [...ovMap.entries()]) {
        if (((op.path || [])[0] || '').toLowerCase() === 'countermeasure') ovMap.delete(k);
      }
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
    });
  }
  for (const btn of container.querySelectorAll('[data-caddaps]')) {
    btn.addEventListener('click', () => {
      if (!primaryUnitFile) return;
      const mountNode = resolveApsMountNode(primaryUnitFile.params);
      if (!mountNode) return;
      const ovMap = getOrCreateAcesFileMap(primaryUnitFile.blkPath);
      for (const op of buildStandardApsOps(mountNode)) ovMap.set(paramKey(op.path.join('/'), op.name), op);
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
      showToast(lang === 'zh' ? '已加装主动防护系统（APS），请保存并重启游戏生效。' : 'APS added. Save and restart the game to apply.', 'ok');
    });
  }
  for (const btn of container.querySelectorAll('[data-cremoveaps]')) {
    btn.addEventListener('click', () => {
      if (!primaryUnitFile) return;
      const ovMap = getOrCreateAcesFileMap(primaryUnitFile.blkPath);
      for (const [k, op] of [...ovMap.entries()]) {
        if (((op.path || [])[0] || '').toLowerCase() === 'activeprotectionsystem') ovMap.delete(k);
      }
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
    });
  }
  for (const btn of container.querySelectorAll('[data-ceditwep]')) {
    btn.addEventListener('click', () => {
      const targetBlk = btn.getAttribute('data-ceditwep');
      if (!targetBlk) return;
      activeTab = 'aces';
      const acesBtn = document.querySelector('.tab-btn[data-tab="aces"]');
      for (const b of document.querySelectorAll('.tab-btn')) b.classList.toggle('active', b === acesBtn);
      document.getElementById('tabWpcost').style.display = 'none';
      document.getElementById('tabTuning').style.display = 'none';
      document.getElementById('tabCommonPhys').style.display = 'none';
      document.getElementById('tabAces').style.display = 'block';
      document.getElementById('tabWpcostRaw').style.display = 'none';
      document.querySelector('.quick-bar').style.display = 'none';
      const sel = document.getElementById('acesFileSelect');
      if (sel) {
        if (![...sel.options].some((o) => o.value.toLowerCase() === targetBlk.toLowerCase())) {
          const opt = document.createElement('option');
          opt.value = targetBlk;
          opt.textContent = targetBlk;
          sel.appendChild(opt);
        }
        sel.value = [...sel.options].find((o) => o.value.toLowerCase() === targetBlk.toLowerCase())?.value || targetBlk;
      }
      loadAcesBlk(targetBlk);
    });
  }
  for (const btn of container.querySelectorAll('[data-crevert]')) {
    btn.addEventListener('click', () => {
      const row = renderedRows[Number(btn.getAttribute('data-crevert'))];
      const { p, mirrors } = row;
      const ovMap = row.ov;
      for (const target of [p, ...mirrors]) ovMap.delete(paramKey(target.pathStr, target.name));
      if (row.mountLink) for (const pth of row.mountLink.all) unitOvMap.delete(paramKey(pth, p.name));
      tuneState.clear();
      setDirty(true);
      updateModSummaryBadges();
      renderCommonPhysView();
      renderTuningView();
    });
  }
  if (tabEl) tabEl.scrollTop = prevScroll;
}

let acesLoadSeq = 0;
async function loadAcesBlk(blkPath) {
  if (!currentDetail) return;
  const reqSeq = ++acesLoadSeq;
  const reqVehId = currentDetail.id;
  acesCurrentBlkPath = (blkPath || '').trim();
  if (acesRawMode) {
    acesRawLoadedBlkKey = '';
    const ta = document.getElementById('acesRawTextarea');
    if (ta) {
      ta.readOnly = true;
      ta.value = lang === 'zh' ? '// 正在切换目标 BLK...' : '// Switching target BLK...';
    }
  }
  document.getElementById('acesManualPath').value = isInfantrySourceKey(acesCurrentBlkPath) ? '' : acesCurrentBlkPath;
  const infSrc = infantrySourceFor(acesCurrentBlkPath);
  if (isInfantrySourceKey(acesCurrentBlkPath) && !infSrc) {
    // The chain may not be resolved yet (first open, or the unit page was never visited).
    await loadInfantryGun();
    if (reqSeq !== acesLoadSeq || selectedId !== reqVehId) return;
    renderInfantryAcesSource(acesCurrentBlkPath);
    return;
  }
  if (infSrc) { renderInfantryAcesSource(acesCurrentBlkPath); return; }
  document.getElementById('acesSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">'
    + (lang === 'zh' ? '正在从 aces.vromfs.bin 解码载具完整 BLK 参数...' : 'Decoding full BLK parameters from aces.vromfs.bin...')
    + '</div>';

  try {
    const q = new URLSearchParams({ id: reqVehId });
    if (acesCurrentBlkPath) q.set('path', acesCurrentBlkPath);
    const res = await apiGet('/blk/aces?' + q.toString());
    if (reqSeq !== acesLoadSeq || selectedId !== reqVehId) return;
    acesInspected = res;
    acesPage = 0;

    if (res.ok) {
      acesCurrentBlkPath = res.blkPath;
      document.getElementById('acesManualPath').value = res.blkPath;
      const fSel = document.getElementById('acesFileSelect');
      if (fSel) {
        let matchedOpt = [...fSel.options].find((o) => o.value.toLowerCase() === res.blkPath.toLowerCase());
        if (!matchedOpt) {
          matchedOpt = document.createElement('option');
          matchedOpt.value = res.blkPath;
          matchedOpt.textContent = res.blkPath;
          fSel.appendChild(matchedOpt);
        }
        fSel.value = matchedOpt.value;
      }
      document.getElementById('acesSourceBadge').textContent = (res.source === 'stock' ? (lang === 'zh' ? '原版备份 stock' : 'Stock') : (lang === 'zh' ? '当前包' : 'Active')) + ' · ' + res.params.length + (lang === 'zh' ? ' 项' : ' params');
      const bSel = document.getElementById('acesBlockSelect');
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
        + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
    } else {
      document.getElementById('acesSourceBadge').textContent = (lang === 'zh' ? '未找到: ' : 'Not found: ') + (res.error || 'unknown');
    }
    acesRawPreviewInspected = null;
    if (res.ok && draftAcesRawTexts.has(res.blkPath.toLowerCase())) {
      await refreshAcesRawPreview();
      if (reqSeq !== acesLoadSeq || selectedId !== reqVehId) return;
    }
    renderAcesBlkView();
    syncAcesRawModeUi();
    if (acesRawMode) await loadAcesRawText();
  } catch (err) {
    if (reqSeq !== acesLoadSeq || selectedId !== reqVehId) return;
    document.getElementById('acesSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:#ffb4ae;padding:20px">'
      + (lang === 'zh' ? '加载/渲染 BLK 失败：' : 'Failed to load/render BLK: ') + esc(err && err.message ? err.message : String(err)) + '</div>';
  }
}

let wpLoadSeq = 0;
async function loadWpcostRawBlk() {
  if (!currentDetail) return;
  const reqSeq = ++wpLoadSeq;
  const reqVehId = currentDetail.id;
  document.getElementById('wpSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">'
    + (lang === 'zh' ? '正在从 char.vromfs.bin 解码完整 wpcost.blk...' : 'Decoding full wpcost.blk from char.vromfs.bin...')
    + '</div>';
  try {
    const res = await apiGet('/blk/wpcost?id=' + encodeURIComponent(reqVehId));
    if (reqSeq !== wpLoadSeq || selectedId !== reqVehId) return;
    wpInspected = res;
    wpPage = 0;
    if (res.ok) {
      document.getElementById('wpSourceBadge').textContent = (res.source === 'stock' ? (lang === 'zh' ? '原版备份 stock' : 'Stock') : (lang === 'zh' ? '当前包' : 'Active')) + ' · ' + res.params.length + (lang === 'zh' ? ' 项' : ' params');
      const bSel = document.getElementById('wpBlockSelect');
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
        + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
    } else {
      document.getElementById('wpSourceBadge').textContent = (lang === 'zh' ? '读取失败: ' : 'Load failed: ') + (res.error || 'unknown');
    }
    wpRawPreviewInspected = null;
    if (res.ok && draftWpcostRawText) {
      await refreshWpRawPreview();
      if (reqSeq !== wpLoadSeq || selectedId !== reqVehId) return;
    }
    renderWpcostRawView();
    syncWpRawModeUi();
    if (wpRawMode) await loadWpRawText();
  } catch (err) {
    if (reqSeq !== wpLoadSeq || selectedId !== reqVehId) return;
    document.getElementById('wpSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:#ffb4ae;padding:20px">'
      + (lang === 'zh' ? '加载/渲染 wpcost.blk 失败：' : 'Failed to load/render wpcost.blk: ') + esc(err && err.message ? err.message : String(err)) + '</div>';
  }
}

const GLOBAL_TOPBLOCK_LABELS = {
  '': ['基础全局参数', 'Root Global Params'],
  explosivetypes: ['炸药当量表 (explosiveTypes)', 'Explosive Types'],
  explosivetypetosplashparams: ['空气爆炸溅射曲线', 'Air Splash Curves'],
  explosivetypetosplashparamsunderwater: ['水下爆炸溅射曲线', 'Underwater Splash Curves'],
  explosivetypetopressureparams: ['超压杀伤曲线', 'Overpressure Curves'],
  explosivetypetopressureopenparams: ['敞开式超压曲线', 'Open-Top Overpressure'],
  explosivetypetopressureparamsunderwater: ['水下超压曲线', 'Underwater Overpressure'],
  explosivetypetoshattersparams: ['炸药破片曲线', 'Explosive Shatter Curves'],
  yieldtoexplosionparameters: ['核爆当量参数', 'Nuclear Yield Params'],
  grounddamagepart: ['地面掩体毁伤部件', 'Ground Damage Part'],
  ricochetpenetrationmodifier: ['跳弹穿深衰减曲线', 'Ricochet Penetration Mod'],
  penetrationdistances: ['穿深采样距离表', 'Penetration Distances'],
  penetrationbyexplosivemassmodifier: ['装药质量穿深修正', 'Explosive Mass Pen Mod'],
  kineticenergytodamage: ['动能-伤害换算曲线', 'Kinetic Energy to Damage'],
  subcaliberdamagemass: ['次口径弹芯毁伤质量', 'Subcaliber Damage Mass'],
  tracestrategy: ['射线追踪采样策略', 'Trace Strategy'],
  splash: ['爆炸溅射与厚度图', 'Splash & Thickness Map'],
  fire: ['起火全局判定', 'Global Fire Rules'],
  shatter: ['破片全局判定', 'Global Shatter Rules'],
  kineticdamage: ['动能毁伤基础定义', 'Kinetic Damage Base'],
  boilerpressuresplashparams: ['锅炉超压溅射曲线', 'Boiler Splash Params'],
  presets: ['预设配置表 (presets)', 'Presets'],
  dynamic: ['动态战役奖励 (dynamic)', 'Dynamic Campaign Awards'],
  skirmish: ['遭遇战奖励 (skirmish)', 'Skirmish Awards'],
  builder: ['任务编辑器奖励 (builder)', 'Mission Builder Awards'],
  training: ['教学关卡奖励 (training)', 'Training Awards'],
  singlemission: ['单人任务奖励 (singleMission)', 'Single Mission Awards'],
  campaign: ['历史战役奖励 (campaign)', 'Historical Campaign Awards'],
  units: ['载具基础收益/系数 (units)', 'Unit Base Factors'],
  respawn_points: ['重生点消耗规则 (respawn_points)', 'Respawn Points'],
  partweight: ['空战部件毁伤权重 (partWeight)', 'Aircraft Part Weights'],
  partweighttanks: ['陆战部件毁伤权重 (partWeightTanks)', 'Tank Part Weights'],
  partweightships: ['海战部件毁伤权重 (partWeightShips)', 'Ship Part Weights'],
  crewskillpointscost: ['乘员技能点花费', 'Crew Skill Points Cost'],
  expert_to_ace_cost_reduce: ['专家升王牌费用减免', 'Expert to Ace Discount'],
  rewardmulvisual: ['奖励倍率显示配置', 'Reward Multiplier Visual'],
  def_ground_kill_wp_budget: ['街机陆战击杀银狮预算', 'AB Ground Kill WP Budget'],
  def_ground_kill_wp_budget_realistic: ['历史陆战击杀银狮预算', 'RB Ground Kill WP Budget'],
  def_ground_kill_wp_budget_simulator: ['全真陆战击杀银狮预算', 'SB Ground Kill WP Budget'],
  steer: ['转向系统 (Steer)', 'Steering'],
  handbrake: ['手刹系统 (HandBrake)', 'Handbrake'],
  commonattachments: ['通用挂点 (commonAttachments)', 'Common Attachments'],
  carshadows: ['车辆阴影配置 (carshadows)', 'Car Shadows'],
  spawnparams: ['轮胎生成参数 (SpawnParams)', 'Spawn Params'],
  visualparams: ['轮胎视觉参数 (VisualParams)', 'Visual Params'],
  texture: ['轮胎纹理贴图 (Texture)', 'Tire Textures'],
  physmats: ['物理材质表 (PhysMats)', 'Physics Materials'],
  materials: ['材质强度表 (materials)', 'Materials'],
  explmats: ['爆炸材质表 (explMats)', 'Explosion Materials'],
  modifications: ['改装件模板 (modifications)', 'Modification Templates'],
  crew_skills: ['乘员组技能曲线 (crew_skills)', 'Crew Skills'],
  crew_skills_calc: ['乘员技能公式参数 (crew_skills_calc)', 'Crew Skill Calc'],
  measure_type_by_skill_parameter: ['技能数值单位映射', 'Skill Measure Types'],
  repair_ranks: ['维修等级要求 (repair_ranks)', 'Repair Ranks'],
  train_req: ['乘员训练等级要求 (train_req)', 'Training Requirements'],
  crew_slots: ['乘员组槽位费用 (crew_slots)', 'Crew Slots'],
  needbuytoopennextinera: ['大等级解锁所需载具数', 'Era Unlock Requirements'],
  exp_for_playerrank: ['玩家等级经验表', 'Player Rank XP'],
  prestige_by_rank: ['军衔头衔分级', 'Prestige by Rank'],
  ww_settings: ['世界大战模式设置', 'World War Settings'],
  crew_parameters: ['乘员能力基准曲线 (crew_parameters)', 'Crew Parameters'],
  expnewnationbonus: ['新国家研发加成', 'New Nation RP Bonus'],
  expskillbonus: ['战局击杀技能研发加成', 'Skill RP Bonus'],
  allowedaircrafts: ['AI 允许固定翼列表', 'AI Allowed Aircraft'],
  allowedtanks: ['AI 允许陆战载具列表', 'AI Allowed Tanks'],
  allowedships: ['AI 允许舰艇列表', 'AI Allowed Ships'],
  testbots: ['测试机器人配置', 'Test Bots'],
  necessarymods: ['机器人必需改装件', 'Necessary Mods'],
  difficulty_presets: ['难度模式预设 (difficulty_presets)', 'Difficulty Presets'],
  difficulty_settings: ['难度细分规则 (difficulty_settings)', 'Difficulty Settings'],
  tracercolors: ['曳光弹颜色与缩放 (tracerColors)', 'Tracer Colors'],
  tracertrails: ['曳光弹尾迹特效 (tracerTrails)', 'Tracer Trails'],
  envicovermaterials: ['环境覆盖材质 (enviCoverMaterials)', 'Env Cover Materials'],
  water: ['水体物理与波浪 (water)', 'Water Params'],
  armorpartnamesground: ['陆战装甲部件名称映射', 'Ground Armor Part Names'],
  gearboxes: ['变速箱预设 (gearboxes)', 'Gearboxes'],
  engines: ['发动机预设 (engines)', 'Engines'],
  tires: ['轮胎物理预设 (tires)', 'Tires'],
  killstreaks: ['连杀支援配置 (killStreaks)', 'Kill Streaks'],
  bombingdefaults: ['默认投弹视界规则', 'Bombing Defaults'],
};

function buildGlobalSectionRules(inspected) {
  const seenOrder = [];
  const seenLower = new Set();
  for (const p of inspected.params) {
    const rawTop = Array.isArray(p.path) && p.path.length > 0 ? p.path[0].replace(/\[\d+\]$/, '') : '';
    const low = rawTop.toLowerCase();
    if (!seenLower.has(low)) {
      seenLower.add(low);
      seenOrder.push({ raw: rawTop, low });
    }
  }
  // When a global BLK has <= 20 distinct top-level blocks, each top block is its own exact section (zero false grouping!)
  if (seenOrder.length <= 20) {
    return seenOrder.map((tb, idx) => {
      const label = ownLookup(GLOBAL_TOPBLOCK_LABELS, tb.low);
      return {
        id: 'gtop_' + (tb.low || 'root'),
        order: idx + 1,
        titleZh: label ? label[0] : ('配置块：' + tb.raw),
        titleEn: label ? label[1] : ('Block: ' + tb.raw),
        topBlocks: tb.low ? [tb.low] : undefined,
        _isRootRule: tb.low === '',
      };
    });
  }
  // Large multi-block global BLKs (>20 top blocks): group cleanly by file-aware top-block buckets (never substring-matching nested paths!)
  const fp = (inspected.blkPath || '').toLowerCase();
  if (fp.endsWith('armor_classes.blk')) {
    return [
      { id: 'ga_era', order: 1, titleZh: '反应装甲 (ERA)', titleEn: 'ERA Armor', _matchTop: (t) => t.startsWith('era_') || t.includes('_era') },
      { id: 'ga_comp', order: 2, titleZh: '复合与非金属材质', titleEn: 'Composite & Non-Metal', _matchTop: (t) => t.startsWith('c_') || t.includes('composite') || t.includes('textolite') || t.includes('rubber') || t.includes('wood') || t.includes('glass') || t.includes('fabric') || t.includes('nylon') || t.includes('ceramic') || t.includes('poly') },
      { id: 'ga_metal', order: 3, titleZh: '钢/铝/钛金属装甲材质', titleEn: 'Metal Armor Classes', _matchTop: () => true },
    ];
  }
  if (fp.endsWith('secondary_shatter_presets.blk')) {
    return [
      { id: 'gs_all', order: 1, titleZh: '击穿后效破片预设表', titleEn: 'Secondary Spall Presets', _matchTop: () => true },
    ];
  }
  if (fp.endsWith('gameparams.blk')) {
    return [
      { id: 'gp_root', order: 1, titleZh: '基础全局参数', titleEn: 'Root Global Params', _matchTop: (t) => t === '' },
      { id: 'gp_diff', order: 2, titleZh: '难度模式与视角规则', titleEn: 'Difficulty & Views', _matchTop: (t) => t.startsWith('difficulty') },
      { id: 'gp_tracer', order: 3, titleZh: '曳光弹与视觉特效', titleEn: 'Tracers & Visual FX', _matchTop: (t) => t.startsWith('tracer') || t.includes('rain') || t.includes('effect') || t.includes('exhaust') || t.includes('smoke') || t.includes('water') || t.includes('envi') },
      { id: 'gp_dm', order: 4, titleZh: '毁伤、内构与夜视', titleEn: 'DM, Parts & Night Vision', _matchTop: (t) => t.includes('armor') || t.includes('damage') || t.includes('nightvision') || t.includes('aimnodes') || t.includes('dead') || t.includes('repair') || t.includes('buildobjects') },
      { id: 'gp_other', order: 99, titleZh: '其他全局配置块', titleEn: 'Other Global Blocks', _matchTop: () => true },
    ];
  }
  if (fp.endsWith('damagemodel.blk')) {
    return [
      { id: 'gd_root', order: 1, titleZh: '基础毁伤总控参数', titleEn: 'Core DM Params', _matchTop: (t) => t === '' || t === 'splash' || t === 'fire' || t === 'shatter' || t === 'tracestrategy' || t.includes('ricochet') || t.includes('penetration') || t.includes('kinetic') },
      { id: 'gd_repair', order: 2, titleZh: '战地维修与部件规则', titleEn: 'Repair & Part Rules', _matchTop: (t) => t.startsWith('repair') || t.includes('node') || t.includes('track') || t.includes('xray') },
      { id: 'gd_bullet', order: 3, titleZh: '弹种模型与弹孔贴图', titleEn: 'Bullet Types & Decals', _matchTop: (t) => t.startsWith('bullet') || t.startsWith('explpatch') || t.startsWith('decor') },
      { id: 'gd_other', order: 99, titleZh: '其他毁伤配置块', titleEn: 'Other DM Blocks', _matchTop: () => true },
    ];
  }
  if (fp.endsWith('car_params.blk')) {
    return [
      { id: 'gc_gear', order: 1, titleZh: '变速箱与传动预设', titleEn: 'Gearboxes & Engines', _matchTop: (t) => t === 'gearboxes' || t === 'engines' || t === 'tires' },
      { id: 'gc_veh', order: 2, titleZh: '车辆底盘配置表', titleEn: 'Car Chassis Configs', _matchTop: () => true },
    ];
  }
  if (fp.endsWith('gameplay.blk')) {
    return [
      { id: 'gg_root', order: 1, titleZh: '基础玩法参数', titleEn: 'Core Gameplay Params', _matchTop: (t) => t === '' },
      { id: 'gg_ks', order: 2, titleZh: '连杀支援与空中支援', titleEn: 'Kill Streaks & Air Support', _matchTop: (t) => t.includes('killstreak') || t.includes('missionsupport') },
      { id: 'gg_bomb', order: 3, titleZh: '投弹、飞控与自动驾驶', titleEn: 'Bombing & Autopilot', _matchTop: (t) => t.includes('bomb') || t.includes('autopilot') || t.includes('fmconstants') || t.includes('orbit') },
      { id: 'gg_other', order: 99, titleZh: '其他玩法配置块', titleEn: 'Other Gameplay Blocks', _matchTop: () => true },
    ];
  }
  return [
    { id: 'gm_root', order: 1, titleZh: '基础全局参数', titleEn: 'Root Global Params', _matchTop: (t) => t === '' },
    { id: 'gm_blocks', order: 2, titleZh: '全部配置子块', titleEn: 'All Config Blocks', _matchTop: () => true },
  ];
}

function classifyGlobalParamSection(p, effectiveRules) {
  const rawTop = Array.isArray(p.path) && p.path.length > 0 ? p.path[0].replace(/\[\d+\]$/, '') : '';
  const topLow = rawTop.toLowerCase();
  for (const r of effectiveRules) {
    if (r._isRootRule && topLow === '') return r;
    if (typeof r._matchTop === 'function' && r._matchTop(topLow)) return r;
    if (r.topBlocks && r.topBlocks.includes(topLow)) return r;
  }
  return effectiveRules[effectiveRules.length - 1];
}

function renderGroupedBlkExplorer(opts) {
  const {
    inspected, stockBaseline, overridesMap, rules, domain, sectionFilter, setSectionFilter,
    searchText, blockFilter, onlyMod, pinMod, pageNum, allOpen,
    chipsId, containerId, statsId, pageLabelId, prevBtnId, nextBtnId, onMutate,
  } = opts;
  const container = document.getElementById(containerId);
  const chipsEl = document.getElementById(chipsId);

  const scrollEl = container ? container.closest('.editor-body') : null;
  const prevScroll = scrollEl ? scrollEl.scrollTop : 0;

  if (!inspected || !inspected.ok) {
    chipsEl.innerHTML = '';
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">未能读取目标 BLK 文件（' + esc(inspected?.error || '未加载') + '）。</div>';
    document.getElementById(statsId).textContent = lang === 'zh' ? '0 项' : '0 items';
    return;
  }

  // Cache pre-described/classified params & block summary map per (inspected, rules, domain) for snappy search/filter/paging
  if (!inspected._cache || inspected._cache.rules !== rules || inspected._cache.domain !== domain || inspected._cache.lang !== lang) {
    const effectiveRules = domain === 'global' ? buildGlobalSectionRules(inspected) : rules;
    inspected._cache = {
      rules,
      effectiveRules,
      domain,
      lang,
      baseCombined: inspected.params.map((p) => {
        const desc = describeParam(p, domain);
        const sec = domain === 'global' ? classifyGlobalParamSection(p, effectiveRules) : classifyParamSection(p, effectiveRules);
        const nl = p.name.toLowerCase();
        const isPriority = domain !== 'global' && PRIORITY_SET.has(nl) && (domain === 'wpcost' || !WPCOST_ONLY_KEYS.has(nl));
        return { ...p, zh: desc.zh, effect: desc.effect, sec, isPriority };
      }),
      existingKeys: new Set(inspected.params.map((p) => paramKey(p.pathStr, p.name))),
      blockSummaryMap: buildBlockSummaryMap(inspected.params),
    };
  }
  const effectiveRules = inspected._cache.effectiveRules || rules;
  const combined = [...inspected._cache.baseCombined];
  const existingKeys = inspected._cache.existingKeys;
  for (const [k, op] of overridesMap.entries()) {
    if (!existingKeys.has(k)) {
      const p = {
        path: op.path, pathStr: op.path.join('/'), name: op.name, type: op.type,
        value: undefined, repeated: Boolean(op.repeated),
        count: op.repeated && Array.isArray(op.value) ? op.value.length : 1, isCustom: true,
      };
      const desc = describeParam(p, domain);
      const nl = p.name.toLowerCase();
      const isPriority = domain !== 'global' && PRIORITY_SET.has(nl) && (domain === 'wpcost' || !WPCOST_ONLY_KEYS.has(nl));
      const sec = domain === 'global' ? classifyGlobalParamSection(p, effectiveRules) : classifyParamSection(p, effectiveRules);
      combined.push({ ...p, zh: desc.zh, effect: desc.effect, sec, isPriority });
    }
  }

  let stockValMap = null;
  let rawDiffKeys = null;
  if (stockBaseline && stockBaseline.ok && Array.isArray(stockBaseline.params)) {
    if (!stockBaseline._paramMap) {
      const m = new Map();
      for (const sp of stockBaseline.params) m.set(paramKey(sp.pathStr, sp.name), sp);
      stockBaseline._paramMap = m;
    }
    stockValMap = stockBaseline._paramMap;
    // Precompute raw-diff keys once per (inspected, stockBaseline) pair instead of O(N log N) JSON.stringify in sort().
    if (!inspected._rawDiffCache || inspected._rawDiffCache.stock !== stockBaseline) {
      const diffs = new Set();
      for (const p of inspected._cache.baseCombined) {
        const k = paramKey(p.pathStr, p.name);
        const sp = stockValMap.get(k);
        if (!sp || !valuesEqual(p.value, sp.value)) diffs.add(k);
      }
      inspected._rawDiffCache = { stock: stockBaseline, diffs };
    }
    rawDiffKeys = inspected._rawDiffCache.diffs;
  }
  const isRowRawDiff = (p) => Boolean(rawDiffKeys && !p.isCustom && rawDiffKeys.has(paramKey(p.pathStr, p.name)));

  const q = searchText.trim().toLowerCase();
  const baseFiltered = combined.filter((p) => {
    const k = paramKey(p.pathStr, p.name);
    if (onlyMod && !overridesMap.has(k) && !isRowRawDiff(p)) return false;
    if (blockFilter !== '' && p.pathStr !== blockFilter) return false;
    if (q) {
      const ov = overridesMap.get(k);
      const valStr = formatBlkVal(ov ? ov.value : p.value, p.type, p.repeated).toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.zh.toLowerCase().includes(q) && !p.effect.toLowerCase().includes(q) && !p.pathStr.toLowerCase().includes(q) && !valStr.includes(q)) return false;
    }
    return true;
  });

  const secCounts = new Map();
  for (const p of baseFiltered) {
    secCounts.set(p.sec.id, (secCounts.get(p.sec.id) || 0) + 1);
  }
  let chipsHtml = '<span class="chip' + (sectionFilter === '' ? ' active' : '') + '" data-sec="">' + esc(t('allSections')) + ' (' + baseFiltered.length + ')</span>';
  for (const rule of effectiveRules) {
    const cnt = secCounts.get(rule.id) || 0;
    if (cnt === 0 && sectionFilter !== rule.id) continue;
    chipsHtml += '<span class="chip' + (sectionFilter === rule.id ? ' active' : '') + '" data-sec="' + esc(rule.id) + '">' + esc(lang === 'zh' ? rule.titleZh : rule.titleEn) + ' (' + cnt + ')</span>';
  }
  chipsEl.innerHTML = chipsHtml;
  for (const ch of chipsEl.querySelectorAll('.chip')) {
    ch.addEventListener('click', () => setSectionFilter(ch.getAttribute('data-sec') || ''));
  }

  const filtered = sectionFilter ? baseFiltered.filter((p) => p.sec.id === sectionFilter) : baseFiltered;

  // Fine-grained sorting: (Optional Modified first) -> Section order -> Priority ★ first -> Sub-block path -> Name
  filtered.sort((a, b) => {
    if (pinMod) {
      const aMod = (overridesMap.has(paramKey(a.pathStr, a.name)) || isRowRawDiff(a)) ? 0 : 1;
      const bMod = (overridesMap.has(paramKey(b.pathStr, b.name)) || isRowRawDiff(b)) ? 0 : 1;
      if (aMod !== bMod) return aMod - bMod;
    }
    if (a.sec.order !== b.sec.order) return a.sec.order - b.sec.order;
    const aPri = a.isPriority ? 0 : 1;
    const bPri = b.isPriority ? 0 : 1;
    if (aPri !== bPri) return aPri - bPri;
    return compareBlkPaths(a, b);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / blkPageSize));
  const safePage = Math.max(0, Math.min(pageNum, totalPages - 1));
  if (typeof opts.onPageClamp === 'function' && safePage !== pageNum) opts.onPageClamp(safePage);
  const slice = filtered.slice(safePage * blkPageSize, (safePage + 1) * blkPageSize);

  document.getElementById(statsId).textContent = lang === 'zh'
    ? ('本页 ' + slice.length + ' / 匹配 ' + filtered.length + ' / 总计 ' + combined.length + ' 项（已修改 ' + overridesMap.size + ' 项）')
    : ('Page ' + slice.length + ' / Matched ' + filtered.length + ' / Total ' + combined.length + ' (' + overridesMap.size + ' modified)');
  document.getElementById(pageLabelId).textContent = (safePage + 1) + ' / ' + totalPages;
  document.getElementById(prevBtnId).disabled = safePage <= 0;
  document.getElementById(nextBtnId).disabled = (safePage + 1) >= totalPages;

  if (slice.length === 0) {
    container.innerHTML = '<div class="section" style="text-align:center;color:var(--muted);padding:20px">'
      + (lang === 'zh' ? '没有匹配的参数，请尝试调整搜索词或分区筛选。' : 'No matching parameters. Try adjusting the search or section filter.')
      + '</div>';
    return;
  }

  const grouped = new Map();
  slice.forEach((p, idx) => {
    if (!grouped.has(p.sec.id)) grouped.set(p.sec.id, { rule: p.sec, rows: [] });
    grouped.get(p.sec.id).rows.push({ p, idx });
  });

  const isSharedWeaponBlk = Boolean(inspected.blkPath && inspected.blkPath.toLowerCase().includes('/weapons/'));
  const blockSummaryMap = inspected._cache.blockSummaryMap;
  let html = '';
  if (isSharedWeaponBlk) {
    if (privateWeaponsEnabled) {
      html += '<div class="section" style="border-color:rgba(63,185,80,0.45);background:rgba(63,185,80,0.08);color:#8be99c;font-size:12px">'
        + '✓ ' + (lang === 'zh'
          ? '已开启私有武器克隆：保存时将自动为当前载具克隆专属私有武器 BLK，不影响其他载具与 AI。'
          : 'Private Weapon Cloning is ON: edits will be saved to a vehicle-private clone without affecting other vehicles or AI.')
        + ' (' + esc(inspected.blkPath) + ')</div>';
    } else {
      html += '<div class="section" style="border-color:rgba(248,81,73,0.45);background:rgba(248,81,73,0.08);color:#ffb4ae;font-size:12px">'
        + '⚠ ' + esc(t('sharedTip')) + ' (' + esc(inspected.blkPath) + ')</div>';
    }
  }
  const groupedList = [...grouped.values()];
  if (pinMod) {
    groupedList.sort((a, b) => {
      const aHas = a.rows.some(({ p }) => overridesMap.has(paramKey(p.pathStr, p.name)) || isRowRawDiff(p)) ? 0 : 1;
      const bHas = b.rows.some(({ p }) => overridesMap.has(paramKey(p.pathStr, p.name)) || isRowRawDiff(p)) ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return a.rule.order - b.rule.order;
    });
  }
  for (const { rule, rows } of groupedList) {
    let modInSec = 0;
    for (const { p } of rows) if (overridesMap.has(paramKey(p.pathStr, p.name)) || isRowRawDiff(p)) modInSec++;
    html += '<details class="blk-section"' + (allOpen ? ' open' : '') + '>'
      + '<summary>'
      + '<span class="sec-title"><span class="sec-arrow">▶</span>' + esc(lang === 'zh' ? rule.titleZh : rule.titleEn) + '<span class="sec-en">' + esc(rule.titleEn) + '</span></span>'
      + '<span style="display:flex;gap:6px;align-items:center">'
      + (modInSec > 0 ? '<span class="badge accent">' + (lang === 'zh' ? '已改 ' : 'Mod ') + modInSec + '</span>' : '')
      + '<span class="badge">' + rows.length + (lang === 'zh' ? ' 项' : '') + '</span>'
      + '</span></summary>'
      + '<table class="blk-table"><thead><tr>'
      + '<th style="width:26%">' + esc(t('colParam')) + '</th>'
      + '<th style="width:31%">' + esc(t('colEffect')) + '</th>'
      + '<th style="width:33%">' + esc(t('colValue')) + '</th>'
      + '<th style="width:10%">' + esc(t('colAction')) + '</th>'
      + '</tr></thead><tbody>';

    let lastSubPath = null;
    let curSbId = '';
    let sbSeq = 0;
    for (let ri = 0; ri < rows.length; ri++) {
      const { p, idx } = rows[ri];
      const subLabel = p.pathStr || (lang === 'zh' ? '(root 根级)' : '(root)');
      if (subLabel !== lastSubPath) {
        lastSubPath = subLabel;
        curSbId = 'sb_' + (++sbSeq);
        const summary = blockSummaryMap.get(p.pathStr || '');
        const summaryHtml = summary ? (' <span class="badge info" style="font-size:11px;margin-left:6px">' + esc(summary) + '</span>') : '';
        // Count the contiguous chunk length so split sub-blocks (via priority/pinMod) show accurate counts.
        let chunkCnt = 1;
        while (ri + chunkCnt < rows.length && (rows[ri + chunkCnt].p.pathStr || (lang === 'zh' ? '(root 根级)' : '(root)')) === subLabel) {
          chunkCnt++;
        }
        html += '<tr class="subblock-row" data-sb-toggle="' + esc(curSbId) + '" title="' + (lang === 'zh' ? '点击折叠 / 展开此子块' : 'Click to collapse / expand sub-block') + '"><td colspan="4">'
          + '<span class="subblock-arrow">▾</span> <span class="mono">' + esc(subLabel) + '</span>'
          + summaryHtml
          + ' <span style="color:var(--muted);font-weight:400;margin-left:6px">(' + chunkCnt + (lang === 'zh' ? ' 项)' : ')') + '</span>'
          + '</td></tr>';
      }
      const k = paramKey(p.pathStr, p.name);
      const ov = overridesMap.get(k);
      const changed = Boolean(ov);
      const curVal = changed ? ov.value : p.value;
      const stockP = stockValMap ? stockValMap.get(k) : null;
      const isRawAdded = Boolean(stockValMap && !stockP && !p.isCustom);
      const isRawChanged = Boolean(stockValMap && stockP && isRowRawDiff(p));
      const stockStr = p.isCustom
        ? (lang === 'zh' ? '(新增字段)' : '(Custom)')
        : isRawAdded
          ? (lang === 'zh' ? '(原始文本新增)' : '(Added in raw)')
          : isRawChanged
            ? (formatBlkVal(stockP.value, stockP.type, stockP.repeated) + formatReadableHint(stockP.name, stockP.value, stockP.pathStr))
            : (formatBlkVal(p.value, p.type, p.repeated) + formatReadableHint(p.name, p.value, p.pathStr));
      let inputHtml = '';
      if (p.type === 'bool' && !p.repeated) {
        inputHtml = '<select data-bi="' + idx + '">'
          + '<option value="true"' + (curVal === true ? ' selected' : '') + '>' + (lang === 'zh' ? 'true (是)' : 'true') + '</option>'
          + '<option value="false"' + (curVal === false ? ' selected' : '') + '>' + (lang === 'zh' ? 'false (否)' : 'false') + '</option>'
          + '</select>';
      } else {
        const displayVal = formatBlkVal(curVal, p.type, p.repeated);
        const inputType = 'text';
        const stepAttr = p.type === 'real' ? ' step="any"' : p.type === 'int' ? ' step="1"' : '';
        const valLower = String(curVal || p.value || '').trim().replace(/\\/g, '/').toLowerCase();
        const pathLowerForWep = (p.pathStr || '').toLowerCase();
        const allowCrossEdit = domain !== 'global' && !globalPageOpen;
        const isPresetRef = valLower.includes('/weaponpresets/') || pathLowerForWep.includes('weapon_presets');
        const isWeaponBlkField = allowCrossEdit && !p.repeated && p.type === 'string' && p.name.toLowerCase() === 'blk' && !isPresetRef
          && (valLower.includes('gamedata/weapons/') || pathLowerForWep.includes('commonweapons') || pathLowerForWep.includes('weaponslots') || /^weapon(\[\d+\])?$/.test(pathLowerForWep));
        const isSensorBlkField = allowCrossEdit && !p.repeated && p.type === 'string' && p.name.toLowerCase() === 'blk'
          && (valLower.includes('gamedata/sensors/') || pathLowerForWep.startsWith('sensors/'));
        if (isWeaponBlkField) {
          inputHtml = '<div style="display:flex;gap:4px;align-items:center">'
            + '<input class="mono" style="flex:1;min-width:0" type="text" data-bi="' + idx + '" value="' + esc(displayVal) + '">'
            + '<button class="small" style="white-space:nowrap" data-pickwep="' + idx + '" title="' + (lang === 'zh' ? '从全游武器库选择任意导弹/航弹/火炮替换' : 'Pick any missile/bomb/gun from the game catalog') + '">' + esc(t('swapWep')) + '</button>'
            + (valLower.endsWith('.blk') ? '<button class="small" style="white-space:nowrap;padding:3px 6px" data-editwep="' + esc(displayVal) + '" title="' + (lang === 'zh' ? '直接打开此武器 BLK 进行参数微调' : 'Open this weapon BLK directly') + '">✎</button>' : '')
            + '</div>';
        } else if (isSensorBlkField) {
          inputHtml = '<div style="display:flex;gap:4px;align-items:center">'
            + '<input class="mono" style="flex:1;min-width:0" type="text" data-bi="' + idx + '" value="' + esc(displayVal) + '">'
            + '<button class="small" style="white-space:nowrap" data-picksensor="' + idx + '" title="' + (lang === 'zh' ? '从全游传感器库选择雷达/RWR/MLWS/光电替换' : 'Pick any radar/RWR/MLWS/IRST from the sensor catalog') + '">' + esc(t('swapSensor')) + '</button>'
            + (valLower.endsWith('.blk') ? '<button class="small" style="white-space:nowrap;padding:3px 6px" data-editwep="' + esc(displayVal) + '" title="' + (lang === 'zh' ? '直接打开此传感器 BLK 进行参数微调' : 'Open this sensor BLK directly') + '">✎</button>' : '')
            + '</div>';
        } else {
          inputHtml = '<input class="mono" type="' + inputType + '"' + stepAttr + ' data-bi="' + idx + '" value="' + esc(displayVal) + '">';
        }
      }
      html += '<tr data-sb-parent="' + esc(curSbId) + '" class="' + (changed || isRawAdded || isRawChanged ? 'changed' : '') + '">'
        + '<td><div class="param-zh">'
        + (p.isCustom ? '<span class="badge ok" style="font-size:10px;padding:1px 5px">' + (lang === 'zh' ? '自定义' : 'Custom') + '</span>' : '')
        + (isRawAdded ? '<span class="badge info" style="font-size:10px;padding:1px 5px">' + (lang === 'zh' ? '原始新增' : 'Raw +') + '</span>' : '')
        + (isRawChanged ? '<span class="badge info" style="font-size:10px;padding:1px 5px">' + (lang === 'zh' ? '原始修改' : 'Raw') + '</span>' : '')
        + (p.isPriority ? '<span class="star-tag">' + (lang === 'zh' ? '★ 常用' : '★ Key') + '</span>' : '')
        + '<span>' + esc(p.zh) + '</span></div>'
        + '<div class="param-key mono">' + esc(p.name)
        + '<span class="type-tag">' + esc(p.type) + '</span>'
        + (p.repeated ? '<span class="multi-tag">' + (lang === 'zh' ? '列表 ×' : 'List ×') + p.count + '</span>' : '')
        + '</div></td>'
        + '<td><div class="param-effect">' + esc(p.effect) + '</div></td>'
        + '<td>' + inputHtml + '<div class="stock-val mono">' + esc(t('stockValPrefix')) + esc(stockStr) + '</div></td>'
        + '<td>' + (changed ? '<button class="small danger" data-brevert="' + idx + '">' + esc(t('revert')) + '</button>' : '<span style="color:var(--muted);font-size:11px">' + esc(t('stock')) + '</span>') + '</td>'
        + '</tr>';
    }
    html += '</tbody></table></details>';
  }

  container.innerHTML = html;

  for (const sbRow of container.querySelectorAll('tr.subblock-row[data-sb-toggle]')) {
    sbRow.addEventListener('click', () => {
      const id = sbRow.getAttribute('data-sb-toggle');
      const collapsed = sbRow.classList.toggle('sb-collapsed');
      const tbody = sbRow.parentElement;
      if (!tbody) return;
      for (const childRow of tbody.querySelectorAll('tr[data-sb-parent="' + id + '"]')) {
        childRow.classList.toggle('sb-hidden', collapsed);
      }
    });
  }

  for (const el of container.querySelectorAll('[data-bi]')) {
    const idx = Number(el.getAttribute('data-bi'));
    const p = slice[idx];
    el.addEventListener('change', () => {
      const k = paramKey(p.pathStr, p.name);
      const prevOv0 = overridesMap.get(k);
      const curBase = prevOv0 ? prevOv0.value : p.value;
      const parsed = parseInputToBlkValue(el.value, p.type, p.repeated, curBase);
      if (!isValidParsedBlkValue(parsed, p.type, p.repeated)) {
        el.value = formatBlkVal(curBase, p.type, p.repeated);
        showToast(lang === 'zh' ? '参数值格式不正确（请检查数值或向量维数）' : 'Invalid parameter value format', 'err');
        return;
      }
      if (!p.isCustom && valuesEqual(parsed, p.value)) {
        overridesMap.delete(k);
      } else {
        const prevOv = overridesMap.get(k);
        overridesMap.set(k, {
          path: [...p.path], name: p.name, type: p.type, value: parsed,
          ...(p.repeated ? { repeated: true } : {}),
          ...((p.isCustom || (prevOv && prevOv.createBlocks)) && p.path.length > 0 ? { createBlocks: true } : {}),
        });
      }
      onMutate();
    });
  }
  for (const btn of container.querySelectorAll('[data-pickwep]')) {
    const idx = Number(btn.getAttribute('data-pickwep'));
    const p = slice[idx];
    btn.addEventListener('click', () => {
      openWeaponPickerModal(p, inspected, overridesMap, onMutate);
    });
  }
  for (const btn of container.querySelectorAll('[data-picksensor]')) {
    const idx = Number(btn.getAttribute('data-picksensor'));
    const p = slice[idx];
    btn.addEventListener('click', () => {
      openSensorPickerModal(p, overridesMap, onMutate);
    });
  }
  for (const btn of container.querySelectorAll('[data-editwep]')) {
    btn.addEventListener('click', () => {
      const targetBlk = btn.getAttribute('data-editwep');
      if (!targetBlk) return;
      const sel = document.getElementById('acesFileSelect');
      if (sel && ![...sel.options].some((o) => o.value.toLowerCase() === targetBlk.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = targetBlk;
        opt.textContent = targetBlk;
        sel.appendChild(opt);
      }
      if (sel) {
        const matchOpt = [...sel.options].find((o) => o.value.toLowerCase() === targetBlk.toLowerCase());
        if (matchOpt) sel.value = matchOpt.value;
      }
      loadAcesBlk(targetBlk);
    });
  }
  for (const btn of container.querySelectorAll('[data-brevert]')) {
    btn.addEventListener('click', () => {
      const p = slice[Number(btn.getAttribute('data-brevert'))];
      overridesMap.delete(paramKey(p.pathStr, p.name));
      onMutate();
    });
  }
  if (scrollEl) scrollEl.scrollTop = prevScroll;
}

/**
 * Show a virtual infantry source (the unit's own gun template or bullet BLK) in the full editor.
 * Nothing is fetched and no raw text exists to edit: the bytes belong to a shared file, and the
 * per-unit isolation is what makes the edit private.
 */
function renderInfantryAcesSource(key) {
  const src = infantrySourceFor(key);
  if (!src) {
    document.getElementById('acesSourceBadge').textContent = lang === 'zh' ? '未解析到步兵枪械链' : 'No infantry gun chain';
    document.getElementById('acesSectionsContainer').innerHTML = '<div class="section" style="text-align:center;color:#ffb4ae;padding:20px">'
      + infantryHintHtml() + '</div>';
    return;
  }
  acesInspected = { ...src.inspected, blkPath: key };
  acesPage = 0;
  acesRawPreviewInspected = null;
  document.getElementById('acesSourceBadge').textContent = t('igPrivateBadge') + ' · ' + src.params.length + (lang === 'zh' ? ' 项' : ' params');
  const bSel = document.getElementById('acesBlockSelect');
  const blocks = (src.inspected.blockPaths || []).filter(Boolean);
  bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + blocks.length + ')</option>'
    + blocks.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp) + '</option>').join('');
  if (!blocks.includes(bSel.value)) bSel.value = '';
  renderAcesBlkView();
  syncAcesRawModeUi();
}

function renderAcesBlkView() {
  const infSrc = infantrySourceFor(acesCurrentBlkPath);
  const ovMap = infSrc ? infSrc.ov : (acesCurrentBlkPath ? getOrCreateAcesFileMap(acesCurrentBlkPath) : new Map());
  // A soldier's own unit BLK is not a ground vehicle: its fields are stance/state nodes, hit zones,
  // weapon slots and the ECS template link, so it gets its own section wording instead of
  // transmission/armour sections (which would label a soldier's block "main gun & secondary").
  const blkLow = String(acesCurrentBlkPath || '').toLowerCase();
  const domain = infSrc ? infSrc.domain
    : (blkLow.startsWith('gamedata/units/humans/') ? 'infantry_unit'
      : (currentDetail ? detectVehicleDomain(currentDetail.unitClass, acesCurrentBlkPath) : 'ground'));
  const rules = DOMAIN_SECTION_RULES[domain] || DOMAIN_SECTION_RULES.ground;
  // A section id from another domain would filter everything out; drop it when the source changes.
  if (acesSectionFilter && !rules.some((r) => r.id === acesSectionFilter)) acesSectionFilter = '';
  const activeInspected = infSrc
    ? infSrc.inspected
    : ((acesRawPreviewInspected && acesRawPreviewInspected.ok) ? acesRawPreviewInspected : acesInspected);
  renderGroupedBlkExplorer({
    inspected: activeInspected,
    stockBaseline: (acesRawPreviewInspected && acesRawPreviewInspected.ok) ? acesInspected : null,
    overridesMap: ovMap,
    rules,
    domain,
    sectionFilter: acesSectionFilter,
    setSectionFilter: (secId) => { acesSectionFilter = secId; acesPage = 0; renderAcesBlkView(); },
    searchText: document.getElementById('acesSearchInput').value,
    blockFilter: document.getElementById('acesBlockSelect').value,
    onlyMod: document.getElementById('acesOnlyModCheck').checked,
    pinMod: document.getElementById('acesPinModCheck').checked,
    pageNum: acesPage,
    onPageClamp: (p) => { acesPage = p; },
    allOpen: acesAllOpen,
    chipsId: 'acesSectionChips',
    containerId: 'acesSectionsContainer',
    statsId: 'acesParamStats',
    pageLabelId: 'acesPageLabel',
    prevBtnId: 'acesPrevBtn',
    nextBtnId: 'acesNextBtn',
    onMutate: () => { setDirty(true); updateModSummaryBadges(); renderAcesBlkView(); },
  });
}

function renderWpcostRawView() {
  const activeInspected = (wpRawPreviewInspected && wpRawPreviewInspected.ok) ? wpRawPreviewInspected : wpInspected;
  renderGroupedBlkExplorer({
    inspected: activeInspected,
    stockBaseline: (wpRawPreviewInspected && wpRawPreviewInspected.ok) ? wpInspected : null,
    overridesMap: draftWpcostRaw,
    rules: WPCOST_SECTION_RULES,
    domain: 'wpcost',
    sectionFilter: wpSectionFilter,
    setSectionFilter: (secId) => { wpSectionFilter = secId; wpPage = 0; renderWpcostRawView(); },
    searchText: document.getElementById('wpSearchInput').value,
    blockFilter: document.getElementById('wpBlockSelect').value,
    onlyMod: document.getElementById('wpOnlyModCheck').checked,
    pinMod: document.getElementById('wpPinModCheck').checked,
    pageNum: wpPage,
    onPageClamp: (p) => { wpPage = p; },
    allOpen: wpAllOpen,
    chipsId: 'wpSectionChips',
    containerId: 'wpSectionsContainer',
    statsId: 'wpParamStats',
    pageLabelId: 'wpPageLabel',
    prevBtnId: 'wpPrevBtn',
    nextBtnId: 'wpNextBtn',
    onMutate: () => { setDirty(true); updateModSummaryBadges(); renderWpcostRawView(); },
  });
}


// ---------------------------------------------------------------------------
// Per-unit infantry weapon isolation.
//
// A soldier's gun is an ECS template inside a shared template file and its bullet is a BLK inside a
// shared weapons folder, so neither is a vehicle file the three tabs could address directly. The
// unit page therefore resolves the chain once (GET /blk/infantry-gun) and exposes the two editable
// layers as virtual BLK sources: the same explorer, the same overrides map mechanics and the same
// infantry_weapon domain wording the rest of the panel uses.
// ---------------------------------------------------------------------------
function isInfantryUnitClass(unitClass) {
  const c = String(unitClass || '').toLowerCase();
  return c.includes('human') || c.includes('soldier') || c.includes('infantry');
}

function isInfantrySourceKey(key) {
  const k = String(key || '');
  return k === INF_GUN_SRC || k === INF_BULLET_SRC;
}

function infantryGunReady() {
  return Boolean(currentDetail && isInfantryUnitClass(currentDetail.unitClass) && infantryGunData && infantryGunData.ok);
}

function seedInfGunDrafts() {
  draftInfGunOps = new Map();
  draftInfBulletOps = new Map();
  const saved = infantryGunData && infantryGunData.saved;
  if (!saved) return;
  for (const op of saved.gunOps || []) {
    draftInfGunOps.set(paramKey((op.path || []).join('/'), op.name), op);
  }
  for (const op of saved.bulletOps || []) {
    draftInfBulletOps.set(paramKey((op.path || []).join('/'), op.name), op);
  }
}

/**
 * Load the unit's gun/bullet chain and seed the drafts from whatever was saved before (including
 * edits written by the older dedicated tab), so opening any tab shows the stored values.
 */
let infGunLoadSeq = 0;
async function loadInfantryGun() {
  if (!currentDetail) return;
  const reqSeq = ++infGunLoadSeq;
  const reqVehId = currentDetail.id;
  if (!isInfantryUnitClass(currentDetail.unitClass)) {
    infantryGunData = null;
    draftInfGunOps = new Map();
    draftInfBulletOps = new Map();
    return;
  }
  let data;
  try {
    data = await apiGet('/blk/infantry-gun?id=' + encodeURIComponent(reqVehId));
  } catch (err) {
    data = { ok: false, error: String((err && err.message) || err) };
  }
  if (reqSeq !== infGunLoadSeq || selectedId !== reqVehId) return;
  infantryGunData = data;
  seedInfGunDrafts();
}

/**
 * The unit BLK a soldier is defined by: the first entry of the target-BLK dropdown, exactly like a
 * tank's model BLK is for a vehicle. Resolved from the live chain so the name can never drift.
 */
function infantryUnitBlkPath() {
  const res = (infantryGunData && infantryGunData.resolution) || {};
  const fromChain = String(res.unitBlkPath || '').trim();
  if (fromChain) return fromChain;
  if (!currentDetail) return '';
  return 'gamedata/units/humans/' + String(currentDetail.id || '').toLowerCase() + '.blk';
}

/**
 * Labels for the two virtual infantry sources, in the same "file path" style the vehicle dropdown
 * uses: the template file plus the template name, and the bullet BLK path, each marked unit-private.
 */
function infantrySourceLabels() {
  const res = (infantryGunData && infantryGunData.resolution) || {};
  const gunTpl = String(res.gunTemplate || '').trim();
  const gunFile = String(res.gunTemplateFile || 'templates/inf/weapons.blk').trim();
  const bulletPath = String(res.bulletBlk || '').trim();
  const suffix = t('igPrivateSuffix');
  return {
    [INF_GUN_SRC]: (gunTpl ? gunFile + ' → ' + gunTpl : gunFile) + suffix,
    [INF_BULLET_SRC]: (bulletPath || gunFile) + suffix,
  };
}

/**
 * The gun and bullet of the current unit as virtual files: { key, kind, domain, params, ov, inspected }.
 * `ov` is the live draft map the tab edits, so every tab writes through to the same per-unit ops.
 */
function infantrySourceList() {
  if (!infantryGunReady()) return [];
  const labels = infantrySourceLabels();
  const res = infantryGunData.resolution || {};
  const list = [];
  const gun = infantryGunData.gun;
  if (gun && gun.ok) {
    list.push({
      key: INF_GUN_SRC,
      kind: 'gun',
      domain: 'infantry_weapon',
      label: labels[INF_GUN_SRC],
      sub: res.gunTemplate || '',
      params: gun.params || [],
      inspected: gun,
      ov: draftInfGunOps,
    });
  }
  const bullet = infantryGunData.bullet;
  if (bullet && bullet.ok) {
    list.push({
      key: INF_BULLET_SRC,
      kind: 'bullet',
      domain: 'infantry_weapon',
      label: labels[INF_BULLET_SRC],
      sub: String(res.bulletBlk || '').split('/').pop() || '',
      params: bullet.params || [],
      inspected: bullet,
      ov: draftInfBulletOps,
    });
  }
  return list;
}

function infantrySourceFor(key) {
  if (!isInfantrySourceKey(key)) return null;
  return infantrySourceList().find((src) => src.key === key) || null;
}

/** Virtual sources of one kind ('gun' | 'bullet'), in the shape the quick-tuning cards take. */
function infantrySourcesByKind(kind) {
  return infantrySourceList().filter((src) => src.kind === kind);
}

/** The virtual sources in the plain "file" shape the common-parameters tab walks. */
function infantrySourceFiles() {
  return infantrySourceList().map((src) => ({
    blkPath: src.key,
    params: src.params,
    ov: src.ov,
    domain: src.domain,
    isInfantryWeapon: true,
    infantryKind: src.kind,
    label: src.label,
  }));
}

/** Override map of a tab file: infantry sources carry their own map, real BLKs use the aces draft. */
function ovMapForFile(file) {
  if (file && file.ov) return file.ov;
  return getOrCreateAcesFileMap(file.blkPath);
}

/** Override map of whatever the full editor currently shows (real BLK or virtual infantry source). */
function acesOvMapForCurrent() {
  const src = infantrySourceFor(acesCurrentBlkPath);
  return src ? src.ov : getOrCreateAcesFileMap(acesCurrentBlkPath);
}

/**
 * One-line note for the shared tabs, written in the same style and length as the vehicle summary
 * line above the common-parameter list. The template chain itself stays in the hover title.
 */
function infantryHintHtml() {
  if (!infantryGunReady()) {
    return '<span style="color:#ffb4ae">' + esc(t('igUnsupported')) + '</span>'
      + (infantryGunData && infantryGunData.error ? ' <span class="mono">(' + esc(infantryGunData.error) + ')</span>' : '');
  }
  const res = infantryGunData.resolution || {};
  const privateOn = privateWeaponsEnabled !== false;
  const chainTitle = [res.unitBlkPath, res.ecsTemplate, res.gunTemplate, res.bulletBlk].filter(Boolean).join(' → ');
  return '<span style="color:var(--muted)" title="' + esc(chainTitle) + '">'
    + esc(privateOn ? t('igIsolationOn') : t('igIsolationOff')) + '</span>';
}

/** Fill the per-unit infantry hint strip of the shared tabs (or hide it for other vehicles). */
function syncInfantryHints() {
  const show = Boolean(currentDetail && isInfantryUnitClass(currentDetail.unitClass));
  for (const id of ['acesInfHint', 'commonInfHint', 'tuningInfHint']) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.style.display = show ? 'block' : 'none';
    el.innerHTML = show ? infantryHintHtml() : '';
  }
}

let isSavingVehicle = false;
async function saveCurrentVehicle() {
  if (!currentDetail || isSavingVehicle) return false;
  isSavingVehicle = true;
  const saveBtn = document.getElementById('btnSaveVehicle');
  if (saveBtn) saveBtn.disabled = true;
  try {
    const savedVehId = currentDetail.id;
    if (typeof applyAllPendingTuneCards === 'function') applyAllPendingTuneCards(true);
    const acesPatches = [];
    for (const [blkPath, opMap] of draftAcesByFile.entries()) {
      if (opMap.size > 0) acesPatches.push({ targetBlk: blkPath, ops: [...opMap.values()] });
    }
    const acesRawTexts = Object.create(null);
    for (const [blkPath, rawText] of draftAcesRawTexts.entries()) {
      if (typeof rawText === 'string' && rawText.length > 0) acesRawTexts[blkPath] = rawText;
    }
    // undefined keeps the saved per-unit gun edit, null clears it, an object replaces it
    let infantryGun;
    if (isInfantryUnitClass(currentDetail.unitClass)) {
      if (infantryGunData && infantryGunData.ok) {
        if (draftInfGunOps.size === 0 && draftInfBulletOps.size === 0) {
          infantryGun = null;
        } else {
          infantryGun = {
            unitTemplate: infantryGunData.resolution.unitTemplate,
            gunTemplate: infantryGunData.resolution.gunTemplate,
            gunOps: [...draftInfGunOps.values()],
            ...(draftInfBulletOps.size > 0 && infantryGunData.resolution.bulletBlk
              ? { bulletBlk: infantryGunData.resolution.bulletBlk, bulletOps: [...draftInfBulletOps.values()] }
              : {}),
          };
        }
      }
    }
    const res = await apiPost('/vehicle', {
      id: savedVehId,
      overrides: draftWpcost,
      wpcostRawOps: [...draftWpcostRaw.values()],
      wpcostRawText: draftWpcostRawText,
      acesPatches,
      acesRawTexts,
      ...(infantryGun !== undefined ? { infantryGun } : {}),
    });
    if (!res.ok) {
      showToast((lang === 'zh' ? '保存失败：' : 'Save failed: ') + (res.error || 'unknown'), 'err');
      return false;
    }
    if (currentDetail && selectedId === savedVehId) {
      currentDetail.base = res.base;
      currentDetail.effective = res.effective;
      currentDetail.overrides = res.overrides;
      currentDetail.wpcostRawOps = res.wpcostRawOps || [];
      currentDetail.wpcostRawText = res.wpcostRawText || null;
      currentDetail.acesPatches = res.acesPatches || [];
      currentDetail.acesRawTexts = res.acesRawTexts || {};
      draftWpcost = { ...res.base, ...(res.overrides || {}) };
      draftAcesByFile = new Map();
      for (const p of currentDetail.acesPatches) {
        const m = new Map();
        for (const op of p.ops || []) m.set(paramKey((op.path || []).join('/'), op.name), op);
        draftAcesByFile.set(p.targetBlk.toLowerCase(), m);
      }
      draftWpcostRaw = new Map();
      for (const op of currentDetail.wpcostRawOps) {
        draftWpcostRaw.set(paramKey((op.path || []).join('/'), op.name), op);
      }
      draftAcesRawTexts = new Map();
      for (const [k, v] of Object.entries(currentDetail.acesRawTexts)) {
        if (typeof v === 'string' && v.length > 0) draftAcesRawTexts.set(k.toLowerCase(), v);
      }
      draftWpcostRawText = (typeof currentDetail.wpcostRawText === 'string' && currentDetail.wpcostRawText.length > 0)
        ? currentDetail.wpcostRawText
        : null;
      currentDetail.infantryGun = res.infantryGun || null;
      if (infantryGunData && infantryGunData.ok) {
        infantryGunData.saved = res.infantryGun || null;
        seedInfGunDrafts();
      }
      setDirty(false);
      renderWpcostFields();
      updateModSummaryBadges();
      syncAcesRawModeUi();
      syncWpRawModeUi();
      tuneState.clear();
      if (activeTab === 'tuning') renderTuningView();
      else if (typeof tuneCards !== 'undefined') tuneCards = [];
      if (activeTab === 'commonPhys') renderCommonPhysView();
      if (activeTab === 'aces') renderAcesBlkView();
      if (activeTab === 'wpcostRaw') renderWpcostRawView();
    }
    await loadList(false);
    const savedNameZh = (currentDetail && currentDetail.id === savedVehId) ? currentDetail.nameZh : savedVehId;
    const savedNameEn = (currentDetail && currentDetail.id === savedVehId) ? currentDetail.nameEn : savedVehId;
    const wpOpsCnt = (res.patchStats && res.patchStats.wpcostOps) || 0;
    const acesCnt = (res.patchStats && res.patchStats.acesFiles) || 0;
    if (res.patchStats && res.patchStats.skipped) {
      // The server could not read the stock packs, so nothing was written: say so instead of
      // reporting a successful sync of 0 ops.
      showToast(t('syncSkipped'), 'err');
    } else {
      showToast(
        lang === 'zh'
          ? ('已保存「' + savedNameZh + '」！共写入 ' + wpOpsCnt + ' 条 wpcost 补丁、' + acesCnt + ' 个 aces 物理补丁文件。请通过启动器重启游戏使客户端数据包全面生效。')
          : ('Saved "' + savedNameEn + '"! Wrote ' + wpOpsCnt + ' wpcost ops and ' + acesCnt + ' aces patch files. Restart via launcher for client packs to take effect.'),
        'ok'
      );
    }
    return true;
  } finally {
    isSavingVehicle = false;
    if (saveBtn) saveBtn.disabled = false;
  }
}

// Quick tuning functions are loaded from /assets/tuning.js

// Event bindings
let searchTimer = null;
document.getElementById('qInput').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadList(true), 180);
});
for (const id of ['countrySelect', 'classSelect', 'rankSelect', 'sortSelect', 'onlyModCheck']) {
  document.getElementById(id).addEventListener('change', () => loadList(true));
}
for (const id of ['minBrInput', 'maxBrInput']) {
  document.getElementById(id).addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadList(true), 220);
  });
}
let commonSearchTimer = null;
document.getElementById('commonSearchInput').addEventListener('input', () => {
  clearTimeout(commonSearchTimer);
  commonSearchTimer = setTimeout(() => { if (commonBundle) renderCommonPhysView(); }, 140);
});
document.getElementById('btnClearFilter').addEventListener('click', () => {
  document.getElementById('qInput').value = '';
  document.getElementById('countrySelect').value = '';
  document.getElementById('classSelect').value = '';
  document.getElementById('rankSelect').value = '';
  document.getElementById('minBrInput').value = '';
  document.getElementById('maxBrInput').value = '';
  document.getElementById('sortSelect').value = 'default';
  document.getElementById('onlyModCheck').checked = false;
  loadList(true);
});
document.getElementById('btnPrev').addEventListener('click', () => { if (page > 0) { page--; loadList(false); } });
document.getElementById('btnNext').addEventListener('click', () => { if ((page + 1) * pageSize < totalItems) { page++; loadList(false); } });

for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.addEventListener('click', async () => {
    activeTab = btn.getAttribute('data-tab');
    for (const b of document.querySelectorAll('.tab-btn')) b.classList.toggle('active', b === btn);
    document.getElementById('tabWpcost').style.display = activeTab === 'wpcost' ? 'block' : 'none';
    document.getElementById('tabTuning').style.display = activeTab === 'tuning' ? 'block' : 'none';
    document.getElementById('tabCommonPhys').style.display = activeTab === 'commonPhys' ? 'block' : 'none';
    document.getElementById('tabAces').style.display = activeTab === 'aces' ? 'block' : 'none';
    document.getElementById('tabWpcostRaw').style.display = activeTab === 'wpcostRaw' ? 'block' : 'none';
    // Economy presets only make sense next to the economy fields
    document.querySelector('.quick-bar').style.display = activeTab === 'wpcost' ? 'flex' : 'none';
    if (!currentDetail) return;
    // Tabs share the same draft maps, so re-render already loaded views to show edits made in other tabs
    if (activeTab === 'commonPhys' || activeTab === 'tuning') {
      if (!commonBundle) await loadCommonPhysBundle();
      else if (activeTab === 'commonPhys') renderCommonPhysView();
      else renderTuningView();
    }
    if (activeTab === 'aces') {
      if (!acesInspected) await loadAcesBlk(acesCurrentBlkPath);
      else renderAcesBlkView();
    }
    if (activeTab === 'wpcostRaw') {
      if (!wpInspected) await loadWpcostRawBlk();
      else renderWpcostRawView();
    }
  });
}
document.getElementById('btnCommonToggleAll').addEventListener('click', () => { commonAllOpen = !commonAllOpen; renderCommonPhysView(); });

document.getElementById('acesFileSelect').addEventListener('change', (e) => loadAcesBlk(e.target.value));
document.getElementById('btnLoadAcesPath').addEventListener('click', () => loadAcesBlk(document.getElementById('acesManualPath').value));

let acesSearchTimer = null;
document.getElementById('acesSearchInput').addEventListener('input', () => {
  clearTimeout(acesSearchTimer);
  acesSearchTimer = setTimeout(() => { acesPage = 0; renderAcesBlkView(); }, 140);
});
document.getElementById('acesBlockSelect').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesOnlyModCheck').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesPinModCheck').addEventListener('change', () => { acesPage = 0; renderAcesBlkView(); });
document.getElementById('acesPrevBtn').addEventListener('click', () => { if (acesPage > 0) { acesPage--; renderAcesBlkView(); } });
document.getElementById('acesNextBtn').addEventListener('click', () => { acesPage++; renderAcesBlkView(); });
document.getElementById('btnAcesToggleAll').addEventListener('click', () => { acesAllOpen = !acesAllOpen; renderAcesBlkView(); });

document.getElementById('btnAddCustomAces').addEventListener('click', () => {
  if (!acesCurrentBlkPath) return;
  const p = document.getElementById('customAcesPath').value.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const n = document.getElementById('customAcesName').value.trim();
  const t = document.getElementById('customAcesType').value;
  const v = document.getElementById('customAcesVal').value.trim();
  const isRep = Boolean(document.getElementById('customAcesRepeated') && document.getElementById('customAcesRepeated').checked);
  if (!n || (!v && t !== 'string')) { showToast(lang === 'zh' ? '请填写参数名与数值' : 'Please enter parameter name and value', 'err'); return; }
  if (!/^[A-Za-z0-9_.-]+$/.test(n)) { showToast(lang === 'zh' ? '参数名只能包含字母、数字、下划线、点或连字符' : 'Invalid parameter name', 'err'); return; }
  const pathArr = p ? p.split('/').map((s) => s.trim()).filter(Boolean) : [];
  const parsed = isRep ? parseInputToBlkValue(v, t, true) : parseSingleVal(v, t);
  if (!isValidParsedBlkValue(parsed, t, isRep)) { showToast(lang === 'zh' ? '数值格式或维度与所选类型不匹配，请检查后重试' : 'Invalid value format or dimension for selected type', 'err'); return; }
  const ovMap = acesOvMapForCurrent();
  const fullPathStr = pathArr.join('/');
  // eslint-disable-next-line no-unused-expressions
  ovMap.set(paramKey(fullPathStr, n), {
    path: pathArr, name: n, type: t, value: parsed,
    ...(isRep ? { repeated: true } : {}),
    ...(pathArr.length > 0 ? { createBlocks: true } : {}),
  });
  document.getElementById('customAcesName').value = '';
  document.getElementById('customAcesVal').value = '';
  // Clear filters that could hide the newly added custom parameter and surface it immediately
  const blockSel = document.getElementById('acesBlockSelect');
  if (blockSel && blockSel.value && blockSel.value !== fullPathStr) blockSel.value = '';
  const pinChk = document.getElementById('acesPinModCheck');
  if (pinChk && pinChk.checked) acesPage = 0;
  acesSectionFilter = '';
  setDirty(true);
  updateModSummaryBadges();
  renderAcesBlkView();
  showToast((lang === 'zh' ? '已添加自定义参数：' : 'Added custom param: ') + (fullPathStr ? fullPathStr + '/' : '') + n, 'ok');
});

let wpSearchTimer = null;
document.getElementById('wpSearchInput').addEventListener('input', () => {
  clearTimeout(wpSearchTimer);
  wpSearchTimer = setTimeout(() => { wpPage = 0; renderWpcostRawView(); }, 140);
});
document.getElementById('wpBlockSelect').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpOnlyModCheck').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpPinModCheck').addEventListener('change', () => { wpPage = 0; renderWpcostRawView(); });
document.getElementById('wpPrevBtn').addEventListener('click', () => { if (wpPage > 0) { wpPage--; renderWpcostRawView(); } });
document.getElementById('wpNextBtn').addEventListener('click', () => { wpPage++; renderWpcostRawView(); });
document.getElementById('btnWpToggleAll').addEventListener('click', () => { wpAllOpen = !wpAllOpen; renderWpcostRawView(); });

let isResettingVehicle = false;
document.getElementById('btnSaveVehicle').addEventListener('click', saveCurrentVehicle);
document.getElementById('btnResetVehicle').addEventListener('click', async () => {
  if (!currentDetail || isResettingVehicle || isSavingVehicle) return;
  const targetId = currentDetail.id;
  const ok = await openConfirmModal(
    lang === 'zh' ? '还原当前载具' : 'Reset Current Vehicle',
    lang === 'zh'
      ? ('确定要将「' + currentDetail.nameZh + '」的所有经济与物理自定义参数'
        + (isInfantryUnitClass(currentDetail.unitClass) ? '（含本单位私有枪械与弹药）' : '') + '还原为原版吗？')
      : ('Reset all custom economy and physics overrides'
        + (isInfantryUnitClass(currentDetail.unitClass) ? ' (including the unit-private gun and ammo)' : '')
        + ' for "' + currentDetail.nameEn + '"?'),
  );
  if (!ok) return;
  isResettingVehicle = true;
  try {
    const res = await apiPost('/vehicle/reset', { id: targetId });
    if (res.ok) {
      await selectVehicle(targetId, true);
      await loadList(false);
      showToast(lang === 'zh' ? '已还原该载具为原版参数。' : 'Vehicle reset to stock.', 'ok');
    } else {
      showToast((lang === 'zh' ? '还原失败：' : 'Reset failed: ') + (res.error || 'error'), 'err');
    }
  } finally {
    isResettingVehicle = false;
  }
});

let isResettingAll = false;
document.getElementById('btnResetAll').addEventListener('click', async () => {
  if (isResettingAll || isSavingVehicle) return;
  const ok = await openConfirmModal(
    lang === 'zh' ? '清空全部自定义参数' : 'Reset All Vehicles',
    lang === 'zh' ? '确定要清空所有载具的自定义修改并删除已生成的客户端增量补丁吗？此操作无法撤销。' : 'Clear all custom overrides and generated client patches? This cannot be undone.',
  );
  if (!ok) return;
  isResettingAll = true;
  try {
    const res = await apiPost('/vehicle/reset', { all: true });
    if (res.ok) {
      setDirty(false);
      if (selectedId) await selectVehicle(selectedId, true);
      await loadList(false);
      showToast(lang === 'zh' ? '已还原全部载具参数，客户端补丁已清空。' : 'All vehicle overrides cleared.', 'ok');
    } else {
      showToast((lang === 'zh' ? '清空失败：' : 'Reset all failed: ') + (res.error || 'error'), 'err');
    }
  } finally {
    isResettingAll = false;
  }
});

document.getElementById('presetFreeRepair').addEventListener('click', () => {
  if (!currentDetail) return;
  draftWpcost.repairCostArcade = 0; draftWpcost.repairCostHistorical = 0; draftWpcost.repairCostSimulation = 0;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetDoubleReward').addEventListener('click', () => {
  if (!currentDetail) return;
  const b = currentDetail.base;
  draftWpcost.expMul = Math.round((b.expMul || 1) * 200) / 100;
  draftWpcost.rewardMulArcade = Math.round((b.rewardMulArcade || 1) * 200) / 100;
  draftWpcost.rewardMulHistorical = Math.round((b.rewardMulHistorical || 1) * 200) / 100;
  draftWpcost.rewardMulSimulation = Math.round((b.rewardMulSimulation || 1) * 200) / 100;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetCheapBuy').addEventListener('click', () => {
  if (!currentDetail) return;
  draftWpcost.reqExp = 0; draftWpcost.value = 1;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});
document.getElementById('presetSyncBr').addEventListener('click', () => {
  if (!currentDetail) return;
  const rb = draftWpcost.economicRankHistorical ?? currentDetail.base.economicRankHistorical ?? 0;
  draftWpcost.economicRank = rb; draftWpcost.economicRankArcade = rb; draftWpcost.economicRankSimulation = rb;
  setDirty(true); renderWpcostFields(); updateModSummaryBadges();
});

let lastExportJsonText = '';
let lastExportCode = '';
let lastExportShareCard = '';
let exportMode = 'all'; // 'all' | 'single'
let exportVehicleId = '';
let exportEncodeSeq = 0;
let exportNoteTimer = null;
const exportModal = document.getElementById('exportModal');
const importModal = document.getElementById('importModal');

async function copyTextSafe(text, okMsgZh, okMsgEn) {
  let ok = false;
  if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = false; }
  }
  if (!ok) ok = copyTextFallback(text);
  showToast(
    ok ? (lang === 'zh' ? okMsgZh : okMsgEn) : (lang === 'zh' ? '复制失败，请手动选中复制。' : 'Copy failed; please copy manually.'),
    ok ? 'ok' : 'err',
  );
  return ok;
}

async function refreshExportShareCode() {
  const reqSeq = ++exportEncodeSeq;
  const note = (document.getElementById('exportNoteInput')?.value || '').trim();
  const res = await apiPost('/share-code/encode', {
    scope: exportMode === 'single' ? 'single' : 'all',
    vehicleId: exportMode === 'single' ? exportVehicleId : undefined,
    note,
  });
  if (reqSeq !== exportEncodeSeq) return false;
  if (!res || !res.ok) {
    showToast((lang === 'zh' ? '生成改装码失败: ' : 'Failed to encode share code: ') + (res?.error || 'error'), 'err');
    return false;
  }
  lastExportCode = res.code || '';
  lastExportShareCard = lang === 'zh' ? (res.shareCardZh || lastExportCode) : (res.shareCardEn || lastExportCode);
  lastExportJsonText = JSON.stringify(res.payload || {}, null, 2);
  document.getElementById('exportCodeArea').value = lastExportCode;
  document.getElementById('exportJsonArea').value = lastExportJsonText;
  const pct = res.rawBytes > 0 ? Math.max(0, Math.round((1 - res.codeLength / res.rawBytes) * 100)) : 0;
  document.getElementById('exportCodeStats').textContent = lang === 'zh'
    ? (`${res.rawBytes} B → ${res.codeLength} 字符 (压缩 ${pct}%)`)
    : (`${res.rawBytes} B -> ${res.codeLength} chars (-${pct}%)`);
  return true;
}

async function openSingleVehicleExportModal() {
  if (!currentDetail) return;
  if (hasPendingWork()) {
    showToast(
      lang === 'zh'
        ? '提示：当前载具存在未保存草稿，导出的将是已保存版本（可先点「保存并应用」再分享）。'
        : 'Note: unsaved draft changes exist; exporting last saved config (save first to include draft).',
      'ok'
    );
  }
  exportMode = 'single';
  exportVehicleId = currentDetail.id;
  document.getElementById('exportNoteInput').value = '';
  document.getElementById('exportTitle').textContent = (lang === 'zh' ? '分享单车改装码 · ' : 'Share Vehicle Tune Code · ') + (lang === 'zh' ? currentDetail.nameZh : currentDetail.nameEn);
  const savedEl = document.getElementById('exportSavedPath');
  savedEl.style.display = 'none';
  savedEl.textContent = '';
  const det = document.getElementById('exportJsonDetails');
  if (det) det.open = false;
  const ok = await refreshExportShareCode();
  if (ok) exportModal.classList.add('open');
}

document.getElementById('btnExport').addEventListener('click', async () => {
  exportMode = 'all';
  exportVehicleId = '';
  document.getElementById('exportNoteInput').value = '';
  document.getElementById('exportTitle').textContent = lang === 'zh' ? '分享全量改装码 / 导出备份' : 'Share Full Tune Code / Export Backup';
  const savedEl = document.getElementById('exportSavedPath');
  savedEl.style.display = 'none';
  savedEl.textContent = '';
  const det = document.getElementById('exportJsonDetails');
  if (det) det.open = false;
  const ok = await refreshExportShareCode();
  if (ok) exportModal.classList.add('open');
});
document.getElementById('exportNoteInput').addEventListener('input', () => {
  clearTimeout(exportNoteTimer);
  exportNoteTimer = setTimeout(() => { refreshExportShareCode(); }, 180);
});
document.getElementById('btnExportCopyCard').addEventListener('click', () => {
  if (!lastExportShareCard) return;
  copyTextSafe(lastExportShareCard, '已复制分享卡片（含摘要与改装码），可直接发给群友！', 'Copied share card (summary + tune code)!');
});
document.getElementById('btnExportCopyCode').addEventListener('click', () => {
  if (!lastExportCode) return;
  copyTextSafe(lastExportCode, '已复制 WTO1 改装码到剪贴板！', 'Copied WTO1 tune code to clipboard!');
});
document.getElementById('btnExportClose').addEventListener('click', () => exportModal.classList.remove('open'));
let isExportingDisk = false;
document.getElementById('btnExportSaveDisk').addEventListener('click', async () => {
  if (isExportingDisk) return;
  isExportingDisk = true;
  try {
    const res = exportMode === 'single' && exportVehicleId
      ? await apiPost('/vehicle/export/save', { id: exportVehicleId })
      : await apiPost('/export/save', {});
    if (res.ok) {
      const savedEl = document.getElementById('exportSavedPath');
      savedEl.style.display = 'block';
      savedEl.textContent = (lang === 'zh' ? '✓ 已保存到本地文件：' : '✓ Saved to disk: ') + res.filePath;
      showToast((lang === 'zh' ? '已导出备份到：' : 'Exported backup to: ') + res.filePath, 'ok');
    } else {
      showToast((lang === 'zh' ? '保存备份文件失败: ' : 'Save failed: ') + (res.error || 'error'), 'err');
    }
  } finally {
    isExportingDisk = false;
  }
});
document.getElementById('btnExportCopyJson').addEventListener('click', () => {
  copyTextSafe(lastExportJsonText, '已复制 JSON 配置到剪贴板！', 'Copied JSON config to clipboard!');
});
document.getElementById('btnExportDownload').addEventListener('click', () => {
  const blob = new Blob([lastExportJsonText], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (exportMode === 'single' && exportVehicleId)
    ? ('wto-vehicle-' + exportVehicleId.toLowerCase().replace(/[^a-z0-9_-]/g, '_') + '.json')
    : 'wto-vehicle-editor-backup.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
});

let importPreviewSeq = 0;
let importPreviewTimer = null;
let lastImportPreview = null;

async function updateImportPreview(rawText) {
  const reqSeq = ++importPreviewSeq;
  const box = document.getElementById('importPreviewBox');
  const modeRow = document.getElementById('importModeRow');
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    lastImportPreview = null;
    box.style.display = 'none';
    modeRow.style.display = 'none';
    return null;
  }
  const res = await apiPost('/share-code/decode', { text: trimmed });
  if (reqSeq !== importPreviewSeq) return null;
  if (!res || !res.ok) {
    lastImportPreview = null;
    modeRow.style.display = 'none';
    box.style.display = 'block';
    box.innerHTML = '<div style="color:#ffb4ae">⚠ ' + esc((lang === 'zh' ? '无法识别内容（请确认是完整的 WTO1:... 改装码或 JSON）：' : 'Unrecognized input: ') + (res?.error || 'invalid')) + '</div>';
    return null;
  }
  lastImportPreview = res;
  const isSingle = res.scope === 'single-vehicle';
  modeRow.style.display = isSingle ? 'none' : 'flex';
  const fmtBadge = res.format === 'code'
    ? (lang === 'zh' ? '🎫 WTO1 改装码' : '🎫 WTO1 Tune Code')
    : (lang === 'zh' ? '📄 JSON 配置' : '📄 JSON Config');
  const scopeBadge = isSingle
    ? (lang === 'zh' ? '单车分享' : 'Single Vehicle')
    : (lang === 'zh' ? ('全量备份 · ' + res.vehicles.length + ' 辆载具') : ('Full Backup · ' + res.vehicles.length + ' vehicles'));
  let html = '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px">'
    + '<span class="badge accent">' + esc(fmtBadge) + '</span>'
    + '<span class="badge info">' + esc(scopeBadge) + '</span>'
    + (res.globalCount > 0 ? ('<span class="badge info">' + (lang === 'zh' ? '全局 BLK ' : 'Global BLKs ') + res.globalCount + '</span>') : '')
    + (res.note ? ('<span style="color:var(--text);font-weight:600">「' + esc(res.note) + '」</span>') : '')
    + '</div>';
  if (res.vehicles.length > 0) {
    const shown = res.vehicles.slice(0, 12);
    html += '<div style="max-height:130px;overflow:auto;display:flex;flex-direction:column;gap:4px">';
    for (const v of shown) {
      const dispName = lang === 'zh' ? (v.nameZh || v.id) : (v.nameEn || v.id);
      const flags = [];
      if (v.wpcostCount > 0) flags.push((lang === 'zh' ? '经济 ' : 'Eco ') + v.wpcostCount);
      if (v.acesCount > 0) flags.push((lang === 'zh' ? '物理/装甲/武器 ' : 'BLK ') + v.acesCount);
      if (v.hasRawText) flags.push('RAW');
      if (v.hasInfantryGun) flags.push(lang === 'zh' ? '步兵枪械' : 'Infantry Gun');
      const warnTag = !v.exists
        ? ('<span class="badge" style="background:rgba(255,95,86,0.2);color:#ffb4ae">' + (lang === 'zh' ? '当前客户端未找到' : 'Not in client') + '</span>')
        : (v.willOverwrite ? ('<span class="badge" style="background:rgba(240,180,41,0.2);color:#ffd27d">' + (lang === 'zh' ? '将覆盖本地修改' : 'Overwrites local') + '</span>') : '');
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;border-radius:4px;background:#131c27">'
        + '<span><b>' + esc(dispName) + '</b> <span class="mono" style="color:var(--muted);font-size:11px">' + esc(v.id) + '</span></span>'
        + '<span style="display:flex;gap:5px;align-items:center;font-size:11px;color:var(--muted)">' + esc(flags.join(' · ') || '-') + ' ' + warnTag + '</span>'
        + '</div>';
    }
    if (res.vehicles.length > shown.length) {
      html += '<div style="color:var(--muted);font-size:11px;text-align:center">... ' + (lang === 'zh' ? ('其余 ' + (res.vehicles.length - shown.length) + ' 辆载具') : ('and ' + (res.vehicles.length - shown.length) + ' more')) + '</div>';
    }
    html += '</div>';
  }
  box.style.display = 'block';
  box.innerHTML = html;
  return res;
}

async function applyImportedJsonText(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    showToast(lang === 'zh' ? '请先粘贴改装码或 JSON 配置内容。' : 'Please paste a tune code or JSON first.', 'err');
    return;
  }
  if (hasPendingWork() || globalDirty) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      if (hasPendingWork()) {
        const okVeh = await saveCurrentVehicle();
        if (!okVeh) return;
      }
      if (globalDirty) {
        const okGlob = await saveCurrentGlobalFile();
        if (!okGlob) return;
      }
    }
  }
  const isReplace = Boolean(document.getElementById('importModeReplace')?.checked);
  if (isReplace && lastImportPreview && lastImportPreview.scope !== 'single-vehicle') {
    const confirmed = await openConfirmModal(
      lang === 'zh' ? '确认覆盖导入' : 'Confirm Replace Import',
      lang === 'zh' ? '覆盖导入将清空当前方案中已有的全部载具与全局修改后再导入，确定继续吗？' : 'Replace mode clears all existing overrides in the current profile before importing. Continue?',
    );
    if (!confirmed) return;
  }
  const res = await apiPost('/import', { text: trimmed, mode: isReplace ? 'replace' : 'merge' });
  if (res.ok) {
    importModal.classList.remove('open');
    setDirty(false);
    setGlobalDirty(false);
    await loadList(false);
    const targetToSelect = res.singleVehicleId || (Array.isArray(res.importedIds) && res.importedIds.length === 1 ? res.importedIds[0] : selectedId);
    if (targetToSelect) await selectVehicle(targetToSelect, true);
    if (globalPageOpen) {
      await loadGlobalCatalog();
      if (globalSelectedItem) await selectGlobalFile(globalSelectedItem, true);
    } else {
      resetGlobalWorkspaceState();
    }
    showToast(
      lang === 'zh'
        ? (res.singleVehicleId ? ('已导入单车改装配置：' + res.singleVehicleId + '！') : ('已导入 ' + res.importedCount + ' 辆载具配置！'))
        : (res.singleVehicleId ? ('Imported single-vehicle config: ' + res.singleVehicleId) : ('Imported config for ' + res.importedCount + ' vehicles!')),
      'ok'
    );
  } else {
    showToast((lang === 'zh' ? '导入失败: ' : 'Import failed: ') + (res.error || 'invalid'), 'err');
  }
}

document.getElementById('btnImport').addEventListener('click', () => {
  document.getElementById('importJsonArea').value = '';
  document.getElementById('importPreviewBox').style.display = 'none';
  document.getElementById('importModeRow').style.display = 'none';
  const mergeRadio = document.getElementById('importModeMerge');
  if (mergeRadio) mergeRadio.checked = true;
  lastImportPreview = null;
  importModal.classList.add('open');
  setTimeout(() => document.getElementById('importJsonArea').focus(), 40);
});
document.getElementById('btnImportClose').addEventListener('click', () => importModal.classList.remove('open'));
document.getElementById('btnImportPickFile').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('btnImportPasteClip').addEventListener('click', async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      const txt = await navigator.clipboard.readText();
      if (txt && txt.trim()) {
        document.getElementById('importJsonArea').value = txt;
        await updateImportPreview(txt);
        return;
      }
    }
  } catch {}
  showToast(lang === 'zh' ? '请直接在下方文本框按 Ctrl+V 粘贴。' : 'Press Ctrl+V inside the box below to paste.', 'ok');
  document.getElementById('importJsonArea').focus();
});
const importAreaEl = document.getElementById('importJsonArea');
importAreaEl.addEventListener('input', () => {
  clearTimeout(importPreviewTimer);
  importPreviewTimer = setTimeout(() => { updateImportPreview(importAreaEl.value); }, 180);
});
importAreaEl.addEventListener('dragover', (ev) => { ev.preventDefault(); importAreaEl.style.borderColor = 'var(--accent)'; });
importAreaEl.addEventListener('dragleave', () => { importAreaEl.style.borderColor = ''; });
importAreaEl.addEventListener('drop', async (ev) => {
  ev.preventDefault();
  importAreaEl.style.borderColor = '';
  const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
  if (!f) return;
  const txt = await f.text();
  importAreaEl.value = txt;
  await updateImportPreview(txt);
});
document.getElementById('btnImportApplyText').addEventListener('click', async () => {
  await applyImportedJsonText(document.getElementById('importJsonArea').value);
});
document.getElementById('importFile').addEventListener('change', async (ev) => {
  const file = ev.target.files[0]; if (!file) return;
  const txt = await file.text();
  document.getElementById('importJsonArea').value = txt;
  await updateImportPreview(txt);
  ev.target.value = '';
});

document.getElementById('btnLang').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  applyUiLanguage();
  updateGlobalPageButtonLabel();
  loadList(false);
  if (currentDetail) {
    renderEditor();
    if (activeTab === 'tuning') renderTuningView();
    if (activeTab === 'commonPhys') renderCommonPhysView();
    if (activeTab === 'aces') renderAcesBlkView();
    if (activeTab === 'wpcostRaw') renderWpcostRawView();
  }
  if (globalPageOpen) {
    renderGlobalFileList();
    if (globalSelectedItem) {
      document.getElementById('gFileTitle').textContent = lang === 'zh' ? globalSelectedItem.titleZh : globalSelectedItem.titleEn;
      document.getElementById('gFileDesc').textContent = lang === 'zh' ? globalSelectedItem.descZh : globalSelectedItem.descEn;
      updateGlobalModSummary();
      syncGlobalRawModeUi();
      renderGlobalBlkView();
      if (globalInspected) renderGlobalSourceBadge(globalInspected);
    }
  }
});

let privateWeaponsEnabled = true;
function updatePrivateWeaponsBtn() {
  const btn = document.getElementById('btnPrivateWeapons');
  if (!btn) return;
  if (lang === 'zh') {
    btn.textContent = '私有武器克隆: ' + (privateWeaponsEnabled ? '开' : '关');
  } else {
    btn.textContent = 'Private Weapons: ' + (privateWeaponsEnabled ? 'ON' : 'OFF');
  }
  btn.style.borderColor = privateWeaponsEnabled ? 'var(--ok)' : 'var(--border)';
  btn.style.color = privateWeaponsEnabled ? 'var(--ok)' : 'var(--muted)';
}
updatePrivateWeaponsBtn();

let aiIsolationEnabled = true;
function updateAiIsolationBtn() {
  const btn = document.getElementById('btnAiIsolation');
  if (!btn) return;
  btn.textContent = t(aiIsolationEnabled ? 'aiIsoOn' : 'aiIsoOff');
  btn.title = t('aiIsoTitle');
  btn.style.borderColor = aiIsolationEnabled ? 'var(--ok)' : 'var(--border)';
  btn.style.color = aiIsolationEnabled ? 'var(--ok)' : 'var(--muted)';
}
updateAiIsolationBtn();

document.getElementById('btnAiIsolation').addEventListener('click', async () => {
  const nextVal = !aiIsolationEnabled;
  const res = await apiPost('/settings', { excludeModifiedFromAi: nextVal });
  if (res.ok) {
    aiIsolationEnabled = Boolean(res.settings && res.settings.excludeModifiedFromAi);
    updateAiIsolationBtn();
    const aiCnt = (res.patchStats && res.patchStats.aiClones) || 0;
    showToast(t(aiIsolationEnabled ? 'aiIsoOnToast' : 'aiIsoOffToast').replace('{n}', String(aiCnt)), 'ok');
  } else {
    showToast(t('aiIsoFail') + (res.error || 'error'), 'err');
  }
});

document.getElementById('btnPrivateWeapons').addEventListener('click', async () => {
  const nextVal = !privateWeaponsEnabled;
  const res = await apiPost('/settings', { privateWeapons: nextVal });
  if (res.ok) {
    privateWeaponsEnabled = Boolean(res.settings && res.settings.privateWeapons);
    if (infantryGunData) infantryGunData.privateWeaponsEnabled = privateWeaponsEnabled;
    updatePrivateWeaponsBtn();
    syncInfantryHints();
    await loadList(false);
    if (currentDetail && activeTab === 'commonPhys') renderCommonPhysView();
    if (currentDetail && activeTab === 'aces') renderAcesBlkView();
    showToast(
      lang === 'zh'
        ? (privateWeaponsEnabled
          ? '已开启私有武器克隆：修改武器 BLK 时将自动克隆为本车专属文件，不影响其他载具与 AI（重启游戏生效）。'
          : '已关闭私有武器克隆：将直接修改原版武器 BLK，并自动清理冗余私有文件。')
        : (privateWeaponsEnabled ? 'Private weapon cloning enabled.' : 'Private weapon cloning disabled.'),
      'ok'
    );
  } else {
    showToast((lang === 'zh' ? '更新设置失败：' : 'Failed to update setting: ') + (res.error || 'error'), 'err');
  }
});

// Universal Weapon / Missile Replacement Picker Modal
const weaponPickerModal = document.getElementById('weaponPickerModal');
let wpkContext = null;
let wpkCategory = 'all';
let wpkTimer = null;

const WPK_CAT_LABELS = {
  all: ['全部', 'All'],
  missile: ['导弹 / 火箭', 'Missiles / Rockets'],
  bomb: ['航弹 / 制导炸弹', 'Bombs / GBUs'],
  air_gun: ['机载航炮 / 机枪', 'Air Guns'],
  ground: ['陆战火炮', 'Ground Guns'],
  naval: ['海战舰炮 / 鱼雷', 'Naval Guns / Torpedoes'],
  pod: ['吊舱 / 设备', 'Pods / Containers'],
};
function wpkCatLabel(key) {
  const pair = ownLookup(WPK_CAT_LABELS, key);
  return pair ? (lang === 'zh' ? pair[0] : pair[1]) : key;
}

function openWeaponPickerModal(targetParam, inspected, overridesMap, onMutate, mirrors) {
  const curKey = paramKey(targetParam.pathStr, targetParam.name);
  const curOv = overridesMap.get(curKey);
  const curVal = String(curOv ? curOv.value : targetParam.value || '');
  const curValNorm = curVal.trim().replace(/\\/g, '/').toLowerCase();

  const sameTargets = [];
  for (const p of (inspected && inspected.params ? inspected.params : [])) {
    if (p.type !== 'string' || p.repeated || p.name.toLowerCase() !== 'blk') continue;
    const ov = overridesMap.get(paramKey(p.pathStr, p.name));
    const vNorm = String(ov ? ov.value : p.value || '').trim().replace(/\\/g, '/').toLowerCase();
    if (vNorm && vNorm === curValNorm) sameTargets.push(p);
  }
  if (sameTargets.length === 0) sameTargets.push(targetParam);

  const singleTargets = [targetParam, ...(Array.isArray(mirrors) ? mirrors : [])];
  wpkContext = { targetParam, singleTargets, sameTargets, overridesMap, onMutate };
  if (curValNorm.includes('/rocketguns/')) wpkCategory = 'missile';
  else if (curValNorm.includes('/bombguns/')) wpkCategory = 'bomb';
  else if (curValNorm.includes('/groundmodels_weapons/')) wpkCategory = 'ground';
  else if (curValNorm.includes('/navalmodels_weapons/')) wpkCategory = 'naval';
  else wpkCategory = 'all';

  document.getElementById('wpkCurrent').textContent = (lang === 'zh' ? '当前武器：' : 'Current: ') + curVal + (lang === 'zh' ? ' （路径：' : ' (path: ') + (targetParam.pathStr || 'root') + (lang === 'zh' ? '）' : ')');
  document.getElementById('wpkSameCount').textContent = String(sameTargets.length);
  document.getElementById('wpkReplaceAllSame').checked = sameTargets.length > 1;
  document.getElementById('wpkSearch').value = '';
  weaponPickerModal.classList.add('open');
  loadWeaponCatalogList();
  setTimeout(() => document.getElementById('wpkSearch').focus(), 40);
}

let wpkLoadSeq = 0;
async function loadWeaponCatalogList() {
  const reqSeq = ++wpkLoadSeq;
  const q = document.getElementById('wpkSearch').value.trim();
  const res = await apiGet('/weapons/catalog?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(wpkCategory) + '&limit=150');
  if (reqSeq !== wpkLoadSeq) return;
  if (!res.ok) {
    document.getElementById('wpkStats').textContent = (lang === 'zh' ? '加载武器库失败：' : 'Failed to load weapon catalog: ') + (res.error || 'error');
    document.getElementById('wpkList').innerHTML = '';
    showToast((lang === 'zh' ? '加载武器库失败：' : 'Failed to load weapon catalog: ') + (res.error || 'error'), 'err');
    return;
  }

  const chipsEl = document.getElementById('wpkCategoryChips');
  let chipsHtml = '';
  for (const catKey of Object.keys(WPK_CAT_LABELS)) {
    const cnt = (res.counts && res.counts[catKey]) || 0;
    chipsHtml += '<span class="chip' + (wpkCategory === catKey ? ' active' : '') + '" data-wpkcat="' + catKey + '">' + esc(wpkCatLabel(catKey)) + ' (' + cnt + ')</span>';
  }
  chipsEl.innerHTML = chipsHtml;
  for (const ch of chipsEl.querySelectorAll('[data-wpkcat]')) {
    ch.addEventListener('click', () => {
      wpkCategory = ch.getAttribute('data-wpkcat') || 'all';
      loadWeaponCatalogList();
    });
  }

  document.getElementById('wpkStats').textContent = lang === 'zh'
    ? ('匹配 ' + res.total + ' 项（显示前 ' + res.items.length + ' 项，点击任意武器即可替换；替换后可在上方「目标 BLK」下拉框中直接编辑该武器参数）')
    : ('Matched ' + res.total + ' items (showing top ' + res.items.length + '; click any weapon to swap, then edit it via the Target BLK dropdown)');
  const listEl = document.getElementById('wpkList');
  if (!res.items.length) {
    listEl.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted)">' + (lang === 'zh' ? '未找到匹配武器，请更换关键词或切换到「全部」分类。' : 'No matching weapons found. Try another keyword or switch to All.') + '</div>';
    return;
  }
  listEl.innerHTML = res.items.map((w) => {
    const catLabel = wpkCatLabel(w.category);
    const locTitle = lang === 'zh' ? (w.nameZh || w.nameEn || '') : (w.nameEn || w.nameZh || '');
    const titleHtml = locTitle
      ? ('<span>' + esc(locTitle) + '</span> <span class="mono" style="color:var(--accent);font-size:11px;font-weight:400">' + esc(w.name) + '</span>')
      : ('<span class="mono" style="color:var(--accent)">' + esc(w.name) + '</span>');
    return '<div class="veh-item" data-wpkpath="' + esc(w.path) + '" style="padding:7px 10px">'
      + '<div class="veh-title"><span style="display:flex;gap:6px;align-items:baseline;flex-wrap:wrap">' + titleHtml + '</span><span class="badge" style="font-size:10px">' + esc(catLabel) + '</span></div>'
      + '<div class="veh-sub mono" style="font-size:11px">' + esc(w.path) + '</div>'
      + '</div>';
  }).join('');

  for (const row of listEl.querySelectorAll('[data-wpkpath]')) {
    row.addEventListener('click', () => {
      if (!wpkContext) return;
      const chosenPath = row.getAttribute('data-wpkpath');
      const replaceAll = document.getElementById('wpkReplaceAllSame').checked;
      const targets = replaceAll ? wpkContext.sameTargets : (wpkContext.singleTargets || [wpkContext.targetParam]);
      for (const p of targets) {
        const k = paramKey(p.pathStr, p.name);
        if (!p.isCustom && String(p.value || '').toLowerCase() === chosenPath.toLowerCase()) {
          wpkContext.overridesMap.delete(k);
        } else {
          const prevOv = wpkContext.overridesMap.get(k);
          wpkContext.overridesMap.set(k, {
            path: [...p.path], name: p.name, type: 'string', value: chosenPath,
            ...((p.isCustom || (prevOv && prevOv.createBlocks)) && p.path.length > 0 ? { createBlocks: true } : {}),
          });
        }
      }
      const sel = document.getElementById('acesFileSelect');
      if (sel && !globalPageOpen && ![...sel.options].some((o) => o.value.toLowerCase() === chosenPath.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = chosenPath;
        opt.textContent = chosenPath + ' (新替换)';
        sel.appendChild(opt);
      }
      const jumpAfter = !globalPageOpen && Boolean(document.getElementById('wpkJumpEdit') && document.getElementById('wpkJumpEdit').checked);
      weaponPickerModal.classList.remove('open');
      wpkContext.onMutate();
      if (jumpAfter) {
        if (sel) {
          const matchOpt = [...sel.options].find((o) => o.value.toLowerCase() === chosenPath.toLowerCase());
          if (matchOpt) sel.value = matchOpt.value;
        }
        activeTab = 'aces';
        for (const b of document.querySelectorAll('.tab-btn')) b.classList.toggle('active', b.getAttribute('data-tab') === 'aces');
        document.getElementById('tabTuning').style.display = 'none';
        document.getElementById('tabCommonPhys').style.display = 'none';
        document.getElementById('tabWpcost').style.display = 'none';
        document.getElementById('tabAces').style.display = 'block';
        document.getElementById('tabWpcostRaw').style.display = 'none';
        const qBar = document.querySelector('.quick-bar');
        if (qBar) qBar.style.display = 'none';
        loadAcesBlk(chosenPath);
        showToast(
          lang === 'zh'
            ? ('已替换为 ' + chosenPath.split('/').pop() + ' 并已跳转至该武器 BLK 编辑页！')
            : ('Replaced with ' + chosenPath.split('/').pop() + ' and opened its BLK editor.'),
          'ok'
        );
      } else {
        showToast(
          lang === 'zh'
            ? ('已将 ' + targets.length + ' 处武器槽位替换为 ' + chosenPath.split('/').pop() + '（可点右侧 ✎ 或上方目标 BLK 继续微调）')
            : ('Replaced ' + targets.length + ' weapon slot(s) with ' + chosenPath.split('/').pop() + '.'),
          'ok'
        );
      }
    });
  }
}

document.getElementById('btnWpkClose').addEventListener('click', () => weaponPickerModal.classList.remove('open'));
document.getElementById('wpkSearch').addEventListener('input', () => {
  clearTimeout(wpkTimer);
  wpkTimer = setTimeout(() => loadWeaponCatalogList(), 150);
});

// Sensor / Radar Picker Modal
const sensorPickerModal = document.getElementById('sensorPickerModal');
let spkContext = null;
let spkCategory = 'all';
const SPK_CAT_LABELS = {
  all: ['全部', 'All'],
  radar: ['雷达', 'Radar'],
  rwr: ['告警器 (RWR)', 'RWR'],
  mlws: ['导弹逼近 (MLWS/MAWS)', 'MLWS/MAWS'],
  irst: ['光电 / 红外 (IRST)', 'IRST / Optics'],
  naval: ['舰载雷达', 'Naval'],
};
function spkCatLabel(key) {
  const pair = ownLookup(SPK_CAT_LABELS, key);
  return pair ? (lang === 'zh' ? pair[0] : pair[1]) : key;
}

function openSensorPickerModal(targetParam, overridesMap, onMutate) {
  const curKey = paramKey(targetParam.pathStr, targetParam.name);
  const curOv = overridesMap.get(curKey);
  const curVal = String(curOv ? curOv.value : targetParam.value || '');
  const curValNorm = curVal.trim().replace(/\\/g, '/').toLowerCase();

  spkContext = { targetParam, overridesMap, onMutate };
  if (targetParam.isCustom && !curValNorm) spkCategory = 'mlws';
  else if (curValNorm.includes('/naval/')) spkCategory = 'naval';
  else if (/mlws|maws|lws|aar_/.test(curValNorm)) spkCategory = 'mlws';
  else if (/rwr|apr_|alr_|spo_/.test(curValNorm)) spkCategory = 'rwr';
  else if (/irst|ols|pirate|flir/.test(curValNorm)) spkCategory = 'irst';
  else spkCategory = 'all';

  document.getElementById('spkTitle').textContent = targetParam.isCustom && !curValNorm
    ? (lang === 'zh' ? '加装新传感器 (' + targetParam.pathStr + ')' : 'Add New Sensor (' + targetParam.pathStr + ')')
    : (lang === 'zh' ? '选择雷达 / 传感器替换' : 'Select Radar / Sensor');
  document.getElementById('spkCurrent').textContent = (lang === 'zh' ? '当前：' : 'Current: ') + (curVal || (lang === 'zh' ? '(新增槽位)' : '(new slot)')) + (lang === 'zh' ? ' （路径：' : ' (path: ') + (targetParam.pathStr || 'root') + (lang === 'zh' ? '）' : ')');
  document.getElementById('spkSearch').value = '';
  sensorPickerModal.classList.add('open');
  loadSensorCatalogList();
  setTimeout(() => document.getElementById('spkSearch').focus(), 40);
}

let spkLoadSeq = 0;
async function loadSensorCatalogList() {
  const reqSeq = ++spkLoadSeq;
  const q = document.getElementById('spkSearch').value.trim();
  const res = await apiGet('/sensors/catalog?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(spkCategory) + '&limit=150');
  if (reqSeq !== spkLoadSeq) return;
  if (!res.ok) {
    document.getElementById('spkStats').textContent = (lang === 'zh' ? '加载传感器库失败：' : 'Failed to load sensor catalog: ') + (res.error || 'error');
    document.getElementById('spkList').innerHTML = '';
    showToast((lang === 'zh' ? '加载传感器库失败：' : 'Failed to load sensor catalog: ') + (res.error || 'error'), 'err');
    return;
  }

  const chipsEl = document.getElementById('spkCategoryChips');
  let chipsHtml = '';
  for (const catKey of Object.keys(SPK_CAT_LABELS)) {
    const cnt = (res.counts && res.counts[catKey]) || 0;
    chipsHtml += '<span class="chip' + (spkCategory === catKey ? ' active' : '') + '" data-spkcat="' + catKey + '">' + esc(spkCatLabel(catKey)) + ' (' + cnt + ')</span>';
  }
  chipsEl.innerHTML = chipsHtml;
  for (const ch of chipsEl.querySelectorAll('[data-spkcat]')) {
    ch.addEventListener('click', () => {
      spkCategory = ch.getAttribute('data-spkcat') || 'all';
      loadSensorCatalogList();
    });
  }

  document.getElementById('spkStats').textContent = lang === 'zh'
    ? ('匹配 ' + res.total + ' 项（显示前 ' + res.items.length + ' 项，点击任意传感器即可写入；保存重启后生效）')
    : ('Matched ' + res.total + ' items (showing top ' + res.items.length + '; click any sensor to apply)');
  const listEl = document.getElementById('spkList');
  if (!res.items.length) {
    listEl.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted)">' + (lang === 'zh' ? '未找到匹配传感器，请更换关键词或切换到「全部」。' : 'No matching sensors found.') + '</div>';
    return;
  }
  listEl.innerHTML = res.items.map((s) => '<div class="veh-item" data-spkpath="' + esc(s.path) + '" style="padding:7px 10px">'
    + '<div class="veh-title"><span class="mono" style="color:var(--accent)">' + esc(s.name) + '</span>'
    + '<span class="badge" style="font-size:10px">' + esc(spkCatLabel(s.category)) + '</span></div>'
    + '<div class="veh-sub mono" style="font-size:11px">' + esc(s.path) + '</div>'
    + '</div>').join('');

  for (const row of listEl.querySelectorAll('[data-spkpath]')) {
    row.addEventListener('click', () => {
      if (!spkContext) return;
      const chosenPath = row.getAttribute('data-spkpath');
      const p = spkContext.targetParam;
      const k = paramKey(p.pathStr, p.name);
      if (!p.isCustom && String(p.value || '').toLowerCase() === chosenPath.toLowerCase()) {
        spkContext.overridesMap.delete(k);
      } else {
        spkContext.overridesMap.set(k, {
          path: [...p.path],
          name: p.name,
          type: 'string',
          value: chosenPath,
          ...(p.isCustom ? { createBlocks: true } : {}),
        });
      }
      const sel = document.getElementById('acesFileSelect');
      if (sel && ![...sel.options].some((o) => o.value.toLowerCase() === chosenPath.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = chosenPath;
        opt.textContent = chosenPath + ' (新传感器)';
        sel.appendChild(opt);
      }
      sensorPickerModal.classList.remove('open');
      spkContext.onMutate();
      showToast((lang === 'zh' ? '已设置传感器：' : 'Sensor set: ') + chosenPath.split('/').pop(), 'ok');
    });
  }
}

document.getElementById('btnSpkClose').addEventListener('click', () => sensorPickerModal.classList.remove('open'));
let spkTimer = null;
document.getElementById('spkSearch').addEventListener('input', () => {
  clearTimeout(spkTimer);
  spkTimer = setTimeout(loadSensorCatalogList, 160);
});

// Vehicle Modification Diff Summary Modal (with real stock lookup & Patch JSON preview)
const diffModal = document.getElementById('diffModal');
let diffPreviewMode = false;
document.getElementById('btnDiffClose').addEventListener('click', () => diffModal.classList.remove('open'));
document.getElementById('btnTogglePatchPreview').addEventListener('click', () => {
  diffPreviewMode = !diffPreviewMode;
  const listEl = document.getElementById('diffList');
  const prevEl = document.getElementById('diffPatchPreview');
  const btn = document.getElementById('btnTogglePatchPreview');
  if (diffPreviewMode) {
    const acesPatches = [];
    for (const [blkPath, opMap] of draftAcesByFile.entries()) {
      if (opMap.size > 0) acesPatches.push({ targetBlk: blkPath, ops: [...opMap.values()] });
    }
    const wpcostChanges = Object.create(null);
    for (const [key, val] of Object.entries(draftWpcost)) {
      const bv = ownLookup(currentDetail && currentDetail.base, key);
      if (val !== undefined && (bv === undefined || Math.abs(Number(val) - Number(bv)) > 1e-6)) wpcostChanges[key] = val;
    }
    const previewPayload = {
      vehicleId: currentDetail?.id,
      wpcost: wpcostChanges,
      wpcostRawOps: [...draftWpcostRaw.values()],
      acesPatches,
    };
    if (draftWpcostRawText) previewPayload.wpcostRawText = draftWpcostRawText;
    if (draftAcesRawTexts.size > 0) previewPayload.acesRawTexts = Object.fromEntries(draftAcesRawTexts.entries());
    if (currentDetail && isInfantryUnitClass(currentDetail.unitClass) && infantryGunData && infantryGunData.ok
      && (draftInfGunOps.size > 0 || draftInfBulletOps.size > 0)) {
      previewPayload.infantryGun = {
        unitTemplate: infantryGunData.resolution.unitTemplate,
        gunTemplate: infantryGunData.resolution.gunTemplate,
        gunOps: [...draftInfGunOps.values()],
        ...(draftInfBulletOps.size > 0 && infantryGunData.resolution.bulletBlk
          ? { bulletBlk: infantryGunData.resolution.bulletBlk, bulletOps: [...draftInfBulletOps.values()] }
          : {}),
      };
    }
    prevEl.value = JSON.stringify(previewPayload, null, 2);
    listEl.style.display = 'none';
    prevEl.style.display = 'block';
    btn.textContent = lang === 'zh' ? '📋 返回改动列表' : '📋 Back to Diff List';
  } else {
    listEl.style.display = 'block';
    prevEl.style.display = 'none';
    btn.textContent = lang === 'zh' ? '👁 预览补丁 JSON' : '👁 Preview Patch JSON';
  }
});

function lookupLoadedStockValue(kind, blkPath, key) {
  if (kind === 'wpcostRaw' && wpInspected && wpInspected.ok) {
    const found = (wpInspected.params || []).find((p) => paramKey(p.pathStr, p.name) === key);
    if (found) return formatBlkVal(found.value, found.type, found.repeated);
  }
  if (kind === 'aces') {
    const low = String(blkPath || '').toLowerCase();
    if (acesInspected && acesInspected.ok && String(acesInspected.blkPath || '').toLowerCase() === low) {
      const found = (acesInspected.params || []).find((p) => paramKey(p.pathStr, p.name) === key);
      if (found) return formatBlkVal(found.value, found.type, found.repeated);
    }
    if (commonBundle && commonBundle.ok) {
      const f = (commonBundle.files || []).find((x) => String(x.blkPath || '').toLowerCase() === low);
      if (f) {
        const found = (f.params || []).find((p) => paramKey(p.pathStr, p.name) === key);
        if (found) return formatBlkVal(found.value, found.type, found.repeated);
      }
    }
  }
  return 'stock';
}

function openDiffModal() {
  if (!currentDetail) return;
  diffPreviewMode = false;
  document.getElementById('diffList').style.display = 'block';
  document.getElementById('diffPatchPreview').style.display = 'none';
  document.getElementById('btnTogglePatchPreview').textContent = lang === 'zh' ? '👁 预览补丁 JSON' : '👁 Preview Patch JSON';
  document.getElementById('diffTitle').textContent = (lang === 'zh' ? '改动清单 · ' : 'Changes · ') + (lang === 'zh' ? currentDetail.nameZh : currentDetail.nameEn);
  const rows = [];
  // 1. Economy summary fields (including any non-panel keys like legacy economicRank)
  const seenWpcostKeys = new Set();
  for (const grp of FIELD_GROUPS) {
    for (const f of grp.fields) {
      seenWpcostKeys.add(f.key);
      const val = draftWpcost[f.key];
      const bv = currentDetail.base[f.key];
      if (val !== undefined && (bv === undefined || Math.abs(Number(val) - Number(bv)) > 1e-6)) {
        rows.push({
          kind: 'wpcost',
          group: lang === 'zh' ? '常用经济与分房 (wpcost)' : 'Common Economy (wpcost)',
          key: f.key,
          label: (lang === 'zh' ? f.zh : f.en) + ' (' + f.key + ')',
          from: bv === undefined ? '-' : String(bv),
          to: String(val),
        });
      }
    }
  }
  for (const [key, val] of Object.entries(draftWpcost)) {
    if (seenWpcostKeys.has(key)) continue;
    const bv = currentDetail.base[key];
    if (val !== undefined && (bv === undefined || Math.abs(Number(val) - Number(bv)) > 1e-6)) {
      rows.push({
        kind: 'wpcost',
        group: lang === 'zh' ? '常用经济与分房 (wpcost)' : 'Common Economy (wpcost)',
        key,
        label: key,
        from: bv === undefined ? '-' : String(bv),
        to: String(val),
      });
    }
  }
  // 2. wpcost raw ops & raw block text
  if (draftWpcostRawText) {
    rows.push({
      kind: 'wpcostRawText',
      group: 'char.vromfs.bin · config/wpcost.blk',
      key: '__raw__',
      label: lang === 'zh' ? '原始 BLK 数据块覆盖（不格式化）' : 'Raw BLK Block Override (Verbatim)',
      from: lang === 'zh' ? '原版 wpcost 块' : 'Stock wpcost block',
      to: draftWpcostRawText.split('\n').length + (lang === 'zh' ? ' 行原始文本' : ' lines raw text'),
    });
  }
  for (const [k, op] of draftWpcostRaw.entries()) {
    rows.push({
      kind: 'wpcostRaw',
      group: 'char.vromfs.bin · config/wpcost.blk',
      key: k,
      label: ((op.path && op.path.length) ? op.path.join('/') + '/' : '') + op.name,
      from: lookupLoadedStockValue('wpcostRaw', '', k),
      to: formatBlkVal(op.value, op.type, op.repeated),
    });
  }
  // 3. aces raw BLK files & aces BLK ops
  for (const [blkPath, rawText] of draftAcesRawTexts.entries()) {
    rows.push({
      kind: 'acesRawText',
      blkPath,
      group: blkPath,
      key: '__raw__',
      label: lang === 'zh' ? '原始 BLK 全文覆盖（不格式化）' : 'Raw BLK File Override (Verbatim)',
      from: lang === 'zh' ? '原版 BLK 文件' : 'Stock BLK file',
      to: rawText.split('\n').length + (lang === 'zh' ? ' 行原始文本' : ' lines raw text'),
    });
  }
  for (const [blkPath, opMap] of draftAcesByFile.entries()) {
    for (const [k, op] of opMap.entries()) {
      rows.push({
        kind: 'aces',
        blkPath,
        group: blkPath,
        key: k,
        label: ((op.path && op.path.length) ? op.path.join('/') + '/' : '') + op.name,
        from: lookupLoadedStockValue('aces', blkPath, k),
        to: formatBlkVal(op.value, op.type, op.repeated),
      });
    }
  }

  // 4. Per-unit infantry gun / bullet edits: they never appear as aces patches, so list them here
  // against the stock gun template / bullet BLK the unit chain resolved.
  const infLabels = infantrySourceLabels();
  for (const [kind, ops, src] of [
    ['gun', draftInfGunOps, infantrySourceFor(INF_GUN_SRC)],
    ['bullet', draftInfBulletOps, infantrySourceFor(INF_BULLET_SRC)],
  ]) {
    for (const [key, op] of ops.entries()) {
      const stock = src ? (src.params || []).find((q) => paramKey(q.pathStr, q.name) === key) : undefined;
      const name = ((op.path && op.path.length) ? op.path.join('/') + '/' : '') + op.name;
      const desc = describeParam(stock || { name: op.name, pathStr: (op.path || []).join('/'), type: op.type }, 'infantry_weapon');
      rows.push({
        kind: kind === 'gun' ? 'infGun' : 'infBullet',
        path: key,
        group: infLabels[kind === 'gun' ? INF_GUN_SRC : INF_BULLET_SRC],
        key,
        label: desc.zh + ' (' + name + ')',
        from: stock ? formatBlkVal(stock.value, stock.type, stock.repeated) : (lang === 'zh' ? '(新增字段)' : '(new field)'),
        to: formatBlkVal(op.value, op.type, op.repeated),
      });
    }
  }

  document.getElementById('diffSummaryText').textContent = lang === 'zh'
    ? ('共 ' + rows.length + ' 项自定义修改（可点击单项「↺ 还原」撤回）：')
    : (rows.length + ' custom overrides (click Revert on any item to undo):');

  const listEl = document.getElementById('diffList');
  if (rows.length === 0) {
    listEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted)">' + (lang === 'zh' ? '当前载具暂无改动。' : 'No overrides for this vehicle.') + '</div>';
  } else {
    let html = '';
    let lastGrp = null;
    rows.forEach((r, idx) => {
      if (r.group !== lastGrp) {
        lastGrp = r.group;
        html += '<div class="mono" style="font-size:11px;color:var(--accent);padding:6px 6px 3px;border-bottom:1px solid var(--border);margin-top:4px">' + esc(r.group) + '</div>';
      }
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 6px;border-bottom:1px solid rgba(42,54,71,0.45);font-size:12px">'
        + '<div style="min-width:0;flex:1"><div class="mono" style="word-break:break-all">' + esc(r.label) + '</div>'
        + '<div class="mono" style="font-size:11px;color:var(--muted)">' + esc(r.from) + ' → <span style="color:var(--ok)">' + esc(r.to) + '</span></div></div>'
        + '<button class="small danger" data-diffrev="' + idx + '">' + esc(t('revert')) + '</button>'
        + '</div>';
    });
    listEl.innerHTML = html;
    for (const btn of listEl.querySelectorAll('[data-diffrev]')) {
      btn.addEventListener('click', () => {
        const r = rows[Number(btn.getAttribute('data-diffrev'))];
        if (r.kind === 'wpcost') {
          const baseVal = ownLookup(currentDetail.base, r.key);
          if (baseVal === undefined) delete draftWpcost[r.key];
          else draftWpcost[r.key] = baseVal;
          renderWpcostFields();
        } else if (r.kind === 'wpcostRawText') {
          draftWpcostRawText = null;
          wpRawPreviewInspected = null;
          refreshWpRawPreview().then((ok) => {
            if (!ok) return;
            syncWpRawModeUi();
            if (wpRawMode) loadWpRawText();
            else if (activeTab === 'wpcostRaw') renderWpcostRawView();
          });
        } else if (r.kind === 'wpcostRaw') {
          draftWpcostRaw.delete(r.key);
          if (activeTab === 'wpcostRaw') renderWpcostRawView();
          if (activeTab === 'tuning') { tuneState.clear(); renderTuningView(); }
        } else if (r.kind === 'acesRawText') {
          draftAcesRawTexts.delete(r.blkPath);
          if ((acesCurrentBlkPath || '').trim().toLowerCase() === r.blkPath) {
            acesRawPreviewInspected = null;
            refreshAcesRawPreview().then((ok) => {
              if (!ok) return;
              syncAcesRawModeUi();
              if (acesRawMode) loadAcesRawText();
              else if (activeTab === 'aces') renderAcesBlkView();
            });
          }
        } else if (r.kind === 'aces') {
          const m = draftAcesByFile.get(r.blkPath);
          if (m) m.delete(r.key);
          if (activeTab === 'aces') renderAcesBlkView();
          if (activeTab === 'commonPhys') renderCommonPhysView();
          if (activeTab === 'tuning') { tuneState.clear(); renderTuningView(); }
        } else if (r.kind === 'infGun' || r.kind === 'infBullet') {
          if (r.kind === 'infGun') draftInfGunOps.delete(r.path);
          else draftInfBulletOps.delete(r.path);
          if (activeTab === 'aces') renderAcesBlkView();
          if (activeTab === 'commonPhys') renderCommonPhysView();
          if (activeTab === 'tuning') { tuneState.clear(); renderTuningView(); }
        }
        setDirty(true);
        updateModSummaryBadges();
        openDiffModal();
      });
    }
  }
  diffModal.classList.add('open');
}

// External browser URL copy helper (supports both Clipboard API and CEF execCommand fallback)
function copyTextFallback(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}

async function openUrlInSystemBrowser(url, okZh, okEn, fallbackHintZh, fallbackHintEn) {
  try {
    const res = await apiPost('/open-external', { url });
    if (res && res.ok) {
      showToast((lang === 'zh' ? okZh : okEn) + url, 'ok');
      return;
    }
  } catch {}
  let copied = false;
  if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(url); copied = true; } catch {}
  }
  if (!copied) copied = copyTextFallback(url);
  showToast(
    lang === 'zh'
      ? (copied ? fallbackHintZh + url : '拉起外部浏览器失败，请手动打开：' + url)
      : (copied ? fallbackHintEn + url : 'Failed to launch browser; open manually: ' + url),
    copied ? 'ok' : 'err',
  );
}

document.getElementById('btnArmor3d').addEventListener('click', async () => {
  const modPort = window.location.port || '27015';
  const fallbackUrl = 'http://127.0.0.1:27088/?modPort=' + encodeURIComponent(modPort)
    + (selectedId ? ('&vehicle=' + encodeURIComponent(selectedId)) : '');
  try {
    const res = await apiPost('/armor/launch', { vehicleId: selectedId || '', port: 27088 });
    if (res && res.ok && res.openedBrowser) {
      const msgZh = res.launchedServer
        ? ('已自动启动 3D 装甲编辑器并在外部浏览器打开：' + res.url)
        : (res.serverAlive
          ? ('已在外部浏览器打开 3D 装甲编辑器：' + res.url)
          : ('已拉起浏览器（请确保 wto-armor-editor 已放置于 tools/ 目录或手动启动）：' + res.url));
      const msgEn = res.launchedServer
        ? ('Auto-started 3D Armor Editor in external browser: ' + res.url)
        : (res.serverAlive
          ? ('Opened 3D Armor Editor in external browser: ' + res.url)
          : ('Opened browser (ensure wto-armor-editor is in tools/ or running): ' + res.url));
      showToast(lang === 'zh' ? msgZh : msgEn, res.serverAlive ? 'ok' : 'err');
      return;
    }
  } catch {}
  openUrlInSystemBrowser(
    fallbackUrl,
    '已在系统外部浏览器打开 3D 装甲编辑器：',
    'Opened 3D Armor Editor in external browser: ',
    '已复制 3D 装甲编辑器地址（请确保 wto-armor-editor 已启动）：',
    'Copied 3D Armor Editor URL (start wto-armor-editor first): ',
  );
});

document.getElementById('btnCopyUrl').addEventListener('click', () => {
  const fullUrl = window.location.origin + '/mods/jiabailisan.vehicle-editor/panel' + (selectedId ? ('?vehicle=' + encodeURIComponent(selectedId)) : '');
  openUrlInSystemBrowser(
    fullUrl,
    '已在系统外部浏览器打开：',
    'Opened in external browser: ',
    '已复制到剪切板：',
    'Copied to clipboard: ',
  );
});

// Batch operations modal wiring
const batchModal = document.getElementById('batchModal');
function getCurrentFilterPayload() {
  return {
    q: document.getElementById('qInput').value.trim(),
    country: document.getElementById('countrySelect').value,
    unitClass: document.getElementById('classSelect').value,
    rank: document.getElementById('rankSelect').value,
    minBr: document.getElementById('minBrInput').value.trim(),
    maxBr: document.getElementById('maxBrInput').value.trim(),
    onlyModified: document.getElementById('onlyModCheck').checked,
  };
}

// Multi-Profile Presets Modal wiring
const profilesModal = document.getElementById('profilesModal');
async function loadProfilesList() {
  const res = await apiGet('/profiles');
  const listEl = document.getElementById('profilesList');
  if (!res.ok) {
    listEl.innerHTML = '<div style="padding:14px;text-align:center;color:#ffb4ae">' + esc((lang === 'zh' ? '加载方案列表失败：' : 'Failed to load profiles: ') + (res.error || 'error')) + '</div>';
    return;
  }
  listEl.innerHTML = (res.profiles || []).map((pr) => {
    const activeBadge = pr.active ? ('<span class="mod-dot">' + (lang === 'zh' ? '当前' : 'ACTIVE') + '</span>') : '';
    const switchBtn = pr.active ? '' : ('<button class="small primary" data-pswitch="' + esc(pr.id) + '">' + (lang === 'zh' ? '切换' : 'Switch') + '</button>');
    const delBtn = (!pr.active && res.profiles.length > 1) ? ('<button class="small danger" data-pdel="' + esc(pr.id) + '">' + (lang === 'zh' ? '删除' : 'Delete') + '</button>') : '';
    return '<div class="veh-item' + (pr.active ? ' active' : '') + '" style="cursor:default;display:flex;justify-content:space-between;align-items:center;gap:8px">'
      + '<div><div class="veh-title"><span>' + esc(pr.name) + '</span>' + activeBadge + '</div>'
      + '<div class="veh-sub"><span>' + pr.vehicleCount + (lang === 'zh' ? ' 辆已修改' : ' modified') + '</span></div></div>'
      + '<div style="display:flex;gap:6px">' + switchBtn + delBtn + '</div></div>';
  }).join('');
  for (const btn of listEl.querySelectorAll('[data-pswitch]')) {
    btn.addEventListener('click', async () => {
      if (hasPendingWork() || globalDirty) {
        const choice = await openUnsavedGuardModal();
        if (choice === 'cancel') return;
        if (choice === 'save') {
          if (hasPendingWork()) {
            const saved = await saveCurrentVehicle();
            if (!saved) return;
          }
          if (globalDirty) {
            const gSaved = await saveCurrentGlobalFile();
            if (!gSaved) return;
          }
        }
      }
      const pid = btn.getAttribute('data-pswitch');
      const r = await apiPost('/profiles/switch', { profileId: pid });
      if (r.ok) {
        profilesModal.classList.remove('open');
        setDirty(false);
        setGlobalDirty(false);
        await loadList(false);
        if (selectedId) await selectVehicle(selectedId, true);
        if (globalPageOpen) {
          await loadGlobalCatalog();
          if (globalSelectedItem) await selectGlobalFile(globalSelectedItem, true);
        } else {
          resetGlobalWorkspaceState();
        }
        showToast((lang === 'zh' ? '已切换到方案：' : 'Switched to profile: ') + r.name, 'ok');
      } else {
        showToast((lang === 'zh' ? '切换方案失败: ' : 'Failed to switch profile: ') + (r.error || 'error'), 'err');
      }
    });
  }
  for (const btn of listEl.querySelectorAll('[data-pdel]')) {
    btn.addEventListener('click', async () => {
      const pid = btn.getAttribute('data-pdel');
      const ok = await openConfirmModal(lang === 'zh' ? '删除方案' : 'Delete Profile', lang === 'zh' ? '确定要删除该方案吗？此操作无法撤销。' : 'Delete this profile? This cannot be undone.');
      if (!ok) return;
      const r = await apiPost('/profiles/delete', { profileId: pid });
      if (r.ok) {
        await loadProfilesList();
        showToast(lang === 'zh' ? '已删除方案。' : 'Profile deleted.', 'ok');
      } else {
        showToast((lang === 'zh' ? '删除方案失败: ' : 'Failed to delete profile: ') + (r.error || 'error'), 'err');
      }
    });
  }
}
document.getElementById('btnProfilesModal').addEventListener('click', async () => {
  document.getElementById('newProfileName').value = '';
  profilesModal.classList.add('open');
  await loadProfilesList();
});
document.getElementById('btnProfilesClose').addEventListener('click', () => profilesModal.classList.remove('open'));
document.getElementById('btnCreateProfile').addEventListener('click', async () => {
  const name = document.getElementById('newProfileName').value.trim();
  if (!name) { showToast(lang === 'zh' ? '请输入新方案名称' : 'Please enter a profile name', 'err'); return; }
  if (hasPendingWork() || globalDirty) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      if (hasPendingWork()) {
        const saved = await saveCurrentVehicle();
        if (!saved) return;
      }
      if (globalDirty) {
        const gSaved = await saveCurrentGlobalFile();
        if (!gSaved) return;
      }
    }
  }
  const cloneCurrent = document.getElementById('newProfileClone').checked;
  const r = await apiPost('/profiles/create', { name, cloneCurrent });
  if (r.ok) {
    profilesModal.classList.remove('open');
    setDirty(false);
    setGlobalDirty(false);
    await loadList(false);
    if (selectedId) await selectVehicle(selectedId, true);
    if (globalPageOpen) {
      await loadGlobalCatalog();
      if (globalSelectedItem) await selectGlobalFile(globalSelectedItem, true);
    } else {
      resetGlobalWorkspaceState();
    }
    showToast((lang === 'zh' ? '已新建并切换到方案：' : 'Created & switched to profile: ') + r.name, 'ok');
  } else {
    showToast((lang === 'zh' ? '创建方案失败: ' : 'Failed to create profile: ') + (r.error || 'error'), 'err');
  }
});

// Copy Vehicle Config to Another Vehicle Modal wiring
const copyVehModal = document.getElementById('copyVehModal');
let copyVehTimer = null;
let copyTargetSeq = 0;
let isCopyingVehicle = false;
async function loadCopyTargets() {
  const reqSeq = ++copyTargetSeq;
  const q = document.getElementById('copyVehSearch').value.trim();
  const res = await apiGet('/vehicles?q=' + encodeURIComponent(q) + '&limit=40');
  if (reqSeq !== copyTargetSeq) return;
  const listEl = document.getElementById('copyVehList');
  if (!res.ok) {
    listEl.innerHTML = '<div style="padding:14px;text-align:center;color:#ffb4ae">' + esc((lang === 'zh' ? '加载目标载具失败：' : 'Failed to load targets: ') + (res.error || 'error')) + '</div>';
    return;
  }
  const items = (res.items || []).filter((it) => it.id !== selectedId);
  if (!items.length) {
    listEl.innerHTML = '<div style="padding:14px;text-align:center;color:var(--muted)">' + (lang === 'zh' ? '未找到匹配目标载具。' : 'No matching target vehicles.') + '</div>';
    return;
  }
  listEl.innerHTML = items.map((it) => '<div class="veh-item" data-copyto="' + esc(it.id) + '">'
    + '<div class="veh-title"><span>' + esc(lang === 'zh' ? it.nameZh : it.nameEn) + '</span><span class="badge mono" style="font-size:10px">RB ' + mrankToBr(it.economicRankHistorical) + '</span></div>'
    + '<div class="veh-sub"><span class="mono">' + esc(it.id) + '</span><span>' + esc(countryLabel(it.country)) + '</span></div>'
    + '</div>').join('');
  for (const row of listEl.querySelectorAll('[data-copyto]')) {
    row.addEventListener('click', async () => {
      if (!currentDetail || isCopyingVehicle) return;
      isCopyingVehicle = true;
      try {
        const toId = row.getAttribute('data-copyto');
        const includeWpcost = document.getElementById('copyIncWpcost').checked;
        const includeAces = document.getElementById('copyIncAces').checked;
        const r = await apiPost('/vehicle/copy', { fromId: currentDetail.id, toId, includeWpcost, includeAces });
        if (r.ok) {
          copyVehModal.classList.remove('open');
          await loadList(false);
          showToast(
            lang === 'zh'
              ? ('已将配置复制到 ' + toId + '（映射 ' + r.remappedFiles + ' 个 BLK 文件）！')
              : ('Copied config to ' + toId + ' (remapped ' + r.remappedFiles + ' BLK files)!'),
            'ok'
          );
        } else {
          showToast((lang === 'zh' ? '复制失败: ' : 'Copy failed: ') + (r.error || 'error'), 'err');
        }
      } finally {
        isCopyingVehicle = false;
      }
    });
  }
}
function openCopyVehicleModal() {
  if (!currentDetail) return;
  if (hasPendingWork()) {
    showToast(lang === 'zh' ? '提示：将复制已保存的配置（如有草稿请先点「保存并应用」）。' : 'Note: copies saved config (save draft first if needed).', 'ok');
  }
  document.getElementById('copyVehSearch').value = '';
  copyVehModal.classList.add('open');
  loadCopyTargets();
  setTimeout(() => document.getElementById('copyVehSearch').focus(), 40);
}
document.getElementById('btnCopyVehClose').addEventListener('click', () => copyVehModal.classList.remove('open'));
document.getElementById('copyVehSearch').addEventListener('input', () => {
  clearTimeout(copyVehTimer);
  copyVehTimer = setTimeout(() => loadCopyTargets(), 160);
});
document.getElementById('btnBatchModal').addEventListener('click', () => {
  const totalText = document.getElementById('listCount').textContent || '';
  document.getElementById('batchDesc').textContent = (lang === 'zh'
    ? '当前左侧筛选条件（' + totalText + '）。请选择要批量应用的操作：'
    : 'Applies to currently filtered vehicles (' + totalText + '). Choose an action:');
  batchModal.classList.add('open');
});
document.getElementById('btnBatchClose').addEventListener('click', () => batchModal.classList.remove('open'));

function parseBatchFactor(inputId, min, max, fallback) {
  const raw = String(document.getElementById(inputId)?.value ?? '').trim();
  if (raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min || n > max) return NaN;
  return n;
}

let isRunningBatch = false;
async function runBatchAction(action, labelZh, labelEn) {
  if (isRunningBatch) return;
  const filter = getCurrentFilterPayload();
  const rewardFactor = parseBatchFactor('batchRewardFactor', 0.1, 100, 2);
  const combatFactor = parseBatchFactor('batchCombatFactor', 0.1, 20, 2);
  if (action === 'rewardMul' && !Number.isFinite(rewardFactor)) {
    showToast(lang === 'zh' ? '收益倍率必须在 0.1 ~ 100 之间' : 'Reward multiplier must be between 0.1 and 100', 'err');
    return;
  }
  if ((action === 'turretSpeedMul' || action === 'fireRateMul' || action === 'bulletsMul' || action === 'powerMul') && !Number.isFinite(combatFactor)) {
    showToast(lang === 'zh' ? '实战性能倍率必须在 0.1 ~ 20 之间' : 'Combat multiplier must be between 0.1 and 20', 'err');
    return;
  }
  batchModal.classList.remove('open');
  if (hasPendingWork()) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      const saved = await saveCurrentVehicle();
      if (!saved) return;
    }
  }
  const ok = await openConfirmModal(
    lang === 'zh' ? '确认批量操作' : 'Confirm Batch Operation',
    lang === 'zh'
      ? ('确定要对当前筛选结果执行「' + labelZh + '」吗？')
      : ('Apply "' + labelEn + '" to all currently filtered vehicles?')
  );
  if (!ok) return;
  isRunningBatch = true;
  try {
    const res = await apiPost('/batch', { action, filter, rewardFactor: Number.isFinite(rewardFactor) ? rewardFactor : 2, combatFactor: Number.isFinite(combatFactor) ? combatFactor : 2 });
    if (res.ok) {
      await loadList(false);
      if (selectedId) await selectVehicle(selectedId, true);
      showToast(
        lang === 'zh'
          ? ('批量操作完成，共处理 ' + res.affectedCount + ' 辆载具。')
          : ('Batch completed: ' + res.affectedCount + ' vehicles updated.'),
        'ok'
      );
    } else {
      showToast((lang === 'zh' ? '批量操作失败: ' : 'Batch failed: ') + (res.error || 'error'), 'err');
    }
  } finally {
    isRunningBatch = false;
  }
}
document.getElementById('btnBatchFreeRepair').addEventListener('click', () => runBatchAction('freeRepair', '全部 0 维修费', 'Zero Repair Cost'));
document.getElementById('btnBatchCheapBuy').addEventListener('click', () => runBatchAction('cheapBuy', '1 银狮购车 / 0 研发点', '1 SL Buy / 0 RP'));
document.getElementById('btnBatchRewardMul').addEventListener('click', () => {
  const f = parseBatchFactor('batchRewardFactor', 0.1, 100, 2);
  if (!Number.isFinite(f)) { showToast(lang === 'zh' ? '收益倍率必须在 0.1 ~ 100 之间' : 'Reward multiplier must be between 0.1 and 100', 'err'); return; }
  runBatchAction('rewardMul', f + '× 银狮与研发收益倍率', f + 'x SL & RP Multipliers');
});
document.getElementById('btnBatchTurretMul').addEventListener('click', () => {
  const f = parseBatchFactor('batchCombatFactor', 0.1, 20, 2);
  if (!Number.isFinite(f)) { showToast(lang === 'zh' ? '实战性能倍率必须在 0.1 ~ 20 之间' : 'Combat multiplier must be between 0.1 and 20', 'err'); return; }
  runBatchAction('turretSpeedMul', '炮塔/转塔转速 ×' + f, 'Turret Traverse x' + f);
});
document.getElementById('btnBatchFireRateMul').addEventListener('click', () => {
  const f = parseBatchFactor('batchCombatFactor', 0.1, 20, 2);
  if (!Number.isFinite(f)) { showToast(lang === 'zh' ? '实战性能倍率必须在 0.1 ~ 20 之间' : 'Combat multiplier must be between 0.1 and 20', 'err'); return; }
  runBatchAction('fireRateMul', '装填与射速 ×' + f, 'Reload / Fire Rate x' + f);
});
document.getElementById('btnBatchBulletsMul').addEventListener('click', () => {
  const f = parseBatchFactor('batchCombatFactor', 0.1, 20, 2);
  if (!Number.isFinite(f)) { showToast(lang === 'zh' ? '实战性能倍率必须在 0.1 ~ 20 之间' : 'Combat multiplier must be between 0.1 and 20', 'err'); return; }
  runBatchAction('bulletsMul', '主副武器备弹量 ×' + f, 'Ammo Capacity x' + f);
});
document.getElementById('btnBatchPowerMul').addEventListener('click', () => {
  const f = parseBatchFactor('batchCombatFactor', 0.1, 20, 2);
  if (!Number.isFinite(f)) { showToast(lang === 'zh' ? '实战性能倍率必须在 0.1 ~ 20 之间' : 'Combat multiplier must be between 0.1 and 20', 'err'); return; }
  runBatchAction('powerMul', '发动机马力/推力 ×' + f, 'Engine Power / Thrust x' + f);
});
document.getElementById('btnBatchResetFiltered').addEventListener('click', () => runBatchAction('resetFiltered', '还原当前筛选范围内的已修改载具', 'Reset Filtered Vehicles'));

// Raw BLK text editing helpers (zero reformatting of user-edited raw text)
function updateRawTextStats(elId, text) {
  const el = document.getElementById(elId);
  if (!el) return;
  const lines = text ? text.split('\n').length : 0;
  el.textContent = (lang === 'zh' ? '行数: ' : 'Lines: ') + lines + ' · ' + text.length + (lang === 'zh' ? ' 字符' : ' chars');
}

function bindRawTextareaTabKey(textarea) {
  textarea.addEventListener('keydown', (ev) => {
    if (ev.key === 'Tab') {
      ev.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const val = textarea.value;
      textarea.value = val.slice(0, start) + '  ' + val.slice(end);
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      textarea.dispatchEvent(new Event('input'));
    }
  });
}

function syncAcesRawModeUi() {
  const virtual = isInfantrySourceKey(acesCurrentBlkPath);
  const blkKey = (acesCurrentBlkPath || '').trim().toLowerCase();
  // A virtual infantry source has no file of its own, so there is nothing to edit verbatim.
  const hasRaw = Boolean(!virtual && blkKey && draftAcesRawTexts.has(blkKey));
  const btn = document.getElementById('btnAcesRawMode');
  if (virtual && acesRawMode) acesRawMode = false;
  const box = document.getElementById('acesRawEditorBox');
  const banner = document.getElementById('acesRawOverrideBanner');
  const filterRow = document.getElementById('acesTableFilterRow');
  const chips = document.getElementById('acesSectionChips');
  const sections = document.getElementById('acesSectionsContainer');
  const pager = document.getElementById('acesPagerBar');
  const customBox = document.getElementById('acesCustomParamBox');
  const badge = document.getElementById('acesRawStatusBadge');
  if (btn) btn.style.display = virtual ? 'none' : '';
  if (customBox) customBox.style.display = (virtual || acesRawMode) ? 'none' : '';
  if (btn) {
    btn.textContent = acesRawMode
      ? (lang === 'zh' ? '返回参数表格' : 'Back to Table')
      : (hasRaw ? (lang === 'zh' ? '以原始格式编辑 (已改)' : 'Raw BLK (Edited)') : (lang === 'zh' ? '以原始格式编辑' : 'Edit Raw BLK'));
    btn.classList.toggle('primary', acesRawMode || hasRaw);
  }
  if (box) box.style.display = acesRawMode ? 'flex' : 'none';
  if (banner) banner.style.display = (!acesRawMode && hasRaw) ? 'flex' : 'none';
  if (filterRow) filterRow.style.display = acesRawMode ? 'none' : '';
  if (chips) chips.style.display = acesRawMode ? 'none' : '';
  if (sections) sections.style.display = acesRawMode ? 'none' : '';
  if (pager) pager.style.display = acesRawMode ? 'none' : '';
  if (badge) {
    badge.textContent = hasRaw
      ? (lang === 'zh' ? '已启用原始文本覆盖（原样保存，不格式化）' : 'Raw override active (verbatim)')
      : (lang === 'zh' ? '原版 BLK 原始文本（编辑后将原样保存）' : 'Stock BLK raw text');
    badge.className = 'badge ' + (hasRaw ? 'accent' : 'info');
  }
}

let acesRawLoadSeq = 0;
async function loadAcesRawText() {
  if (!currentDetail || !acesCurrentBlkPath) return;
  const reqSeq = ++acesRawLoadSeq;
  const reqVehId = currentDetail.id;
  const blkKey = acesCurrentBlkPath.trim().toLowerCase();
  const ta = document.getElementById('acesRawTextarea');
  if (draftAcesRawTexts.has(blkKey)) {
    const saved = draftAcesRawTexts.get(blkKey);
    // Never overwrite stock baseline with an unsaved draft: preserve stock text from acesRawStockByBlk.
    acesRawBaselineText = acesRawStockByBlk.has(blkKey) ? acesRawStockByBlk.get(blkKey) : null;
    acesRawLoadedBlkKey = blkKey;
    ta.readOnly = false;
    ta.value = saved;
    updateRawTextStats('acesRawStats', saved);
    syncAcesRawModeUi();
    return;
  }
  acesRawLoadedBlkKey = '';
  ta.readOnly = true;
  ta.value = lang === 'zh' ? '// 正在读取原始 BLK 文本...' : '// Loading raw BLK text...';
  try {
    const q = new URLSearchParams({ id: reqVehId, path: acesCurrentBlkPath });
    const res = await apiGet('/blk/aces-raw?' + q.toString());
    if (reqSeq !== acesRawLoadSeq || selectedId !== reqVehId || (acesCurrentBlkPath || '').trim().toLowerCase() !== blkKey) return;
    if (!res.ok) {
      ta.value = '';
      showToast((lang === 'zh' ? '读取原始 BLK 失败：' : 'Failed to load raw BLK: ') + (res.error || 'unknown'), 'err');
      return;
    }
    if (!res.hasSavedRaw) acesRawStockByBlk.set(blkKey, res.text);
    acesRawBaselineText = res.hasSavedRaw ? (acesRawStockByBlk.has(blkKey) ? acesRawStockByBlk.get(blkKey) : null) : res.text;
    acesRawLoadedBlkKey = blkKey;
    ta.readOnly = false;
    ta.value = res.text;
    updateRawTextStats('acesRawStats', res.text);
    syncAcesRawModeUi();
  } catch (err) {
    if (reqSeq !== acesRawLoadSeq || selectedId !== reqVehId) return;
    showToast((lang === 'zh' ? '读取原始 BLK 失败：' : 'Failed to load raw BLK: ') + (err && err.message ? err.message : String(err)), 'err');
  }
}

function syncWpRawModeUi() {
  const hasRaw = draftWpcostRawText !== null && draftWpcostRawText.length > 0;
  const btn = document.getElementById('btnWpRawMode');
  const box = document.getElementById('wpRawEditorBox');
  const banner = document.getElementById('wpRawOverrideBanner');
  const chips = document.getElementById('wpSectionChips');
  const sections = document.getElementById('wpSectionsContainer');
  const pager = document.getElementById('wpPagerBar');
  const badge = document.getElementById('wpRawStatusBadge');
  if (btn) {
    btn.textContent = wpRawMode
      ? (lang === 'zh' ? '返回参数表格' : 'Back to Table')
      : (hasRaw ? (lang === 'zh' ? '以原始格式编辑 (已改)' : 'Raw BLK (Edited)') : (lang === 'zh' ? '以原始格式编辑' : 'Edit Raw BLK'));
    btn.classList.toggle('primary', wpRawMode || hasRaw);
  }
  if (box) box.style.display = wpRawMode ? 'flex' : 'none';
  if (banner) banner.style.display = (!wpRawMode && hasRaw) ? 'flex' : 'none';
  if (chips) chips.style.display = wpRawMode ? 'none' : '';
  if (sections) sections.style.display = wpRawMode ? 'none' : '';
  if (pager) pager.style.display = wpRawMode ? 'none' : '';
  if (badge) {
    badge.textContent = hasRaw
      ? (lang === 'zh' ? '已启用 wpcost 原始块覆盖（原样保存，不格式化）' : 'Raw wpcost override active (verbatim)')
      : (lang === 'zh' ? '原版 wpcost 数据块（编辑后将原样保存）' : 'Stock wpcost block');
    badge.className = 'badge ' + (hasRaw ? 'accent' : 'info');
  }
}

let wpRawLoadSeq = 0;
async function loadWpRawText() {
  if (!currentDetail) return;
  const reqSeq = ++wpRawLoadSeq;
  const reqVehId = currentDetail.id;
  const ta = document.getElementById('wpRawTextarea');
  if (draftWpcostRawText !== null && draftWpcostRawText.length > 0) {
    wpRawBaselineText = wpRawStockText;
    ta.readOnly = false;
    ta.value = draftWpcostRawText;
    updateRawTextStats('wpRawStats', draftWpcostRawText);
    syncWpRawModeUi();
    return;
  }
  ta.readOnly = true;
  ta.value = lang === 'zh' ? '// 正在读取 wpcost 原始块...' : '// Loading wpcost raw block...';
  try {
    const res = await apiGet('/blk/wpcost-raw?id=' + encodeURIComponent(reqVehId));
    if (reqSeq !== wpRawLoadSeq || selectedId !== reqVehId) return;
    if (!res.ok) {
      ta.value = '';
      showToast((lang === 'zh' ? '读取 wpcost 原始块失败：' : 'Failed to load wpcost raw block: ') + (res.error || 'unknown'), 'err');
      return;
    }
    if (!res.hasSavedRaw) wpRawStockText = res.text;
    wpRawBaselineText = res.hasSavedRaw ? wpRawStockText : res.text;
    ta.readOnly = false;
    ta.value = res.text;
    updateRawTextStats('wpRawStats', res.text);
    syncWpRawModeUi();
  } catch (err) {
    if (reqSeq !== wpRawLoadSeq || selectedId !== reqVehId) return;
    showToast((lang === 'zh' ? '读取 wpcost 原始块失败：' : 'Failed to load wpcost raw block: ') + (err && err.message ? err.message : String(err)), 'err');
  }
}

async function validateRawBlkText(text) {
  const res = await apiPost('/blk/validate', { text });
  if (res.ok) {
    showToast(
      lang === 'zh'
        ? ('BLK 语法正确（根级 ' + res.paramsCount + ' 项参数，' + res.blocksCount + ' 个子块）')
        : ('Valid BLK syntax (' + res.paramsCount + ' params, ' + res.blocksCount + ' blocks)'),
      'ok',
    );
  } else {
    showToast((lang === 'zh' ? 'BLK 语法错误：' : 'BLK syntax error: ') + (res.error || 'unknown'), 'err');
  }
}

async function copyRawBlkText(text) {
  let ok = false;
  if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); ok = true; } catch { /* fallback */ }
  }
  if (!ok) ok = copyTextFallback(text);
  showToast(ok ? (lang === 'zh' ? '已复制原始 BLK 全文到剪贴板' : 'Copied raw BLK text to clipboard') : (lang === 'zh' ? '复制失败，请手动全选复制' : 'Copy failed'), ok ? 'ok' : 'err');
}

let acesRawPrevSeq = 0;
async function refreshAcesRawPreview() {
  const reqSeq = ++acesRawPrevSeq;
  const reqVehId = selectedId;
  const reqBlkPath = acesCurrentBlkPath;
  const blkKey = (reqBlkPath || '').trim().toLowerCase();
  const rawText = blkKey ? draftAcesRawTexts.get(blkKey) : undefined;
  if (!rawText) {
    acesRawPreviewInspected = null;
    if (acesInspected && acesInspected.ok) {
      const bSel = document.getElementById('acesBlockSelect');
      const prevVal = bSel.value;
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + acesInspected.blockPaths.length + ')</option>'
        + acesInspected.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
      bSel.value = prevVal;
    }
    return true;
  }
  const res = await apiPost('/blk/parse-preview', { text: rawText });
  if (reqSeq !== acesRawPrevSeq || selectedId !== reqVehId || (acesCurrentBlkPath || '').trim().toLowerCase() !== blkKey) return false;
  if (!res.ok) {
    acesRawPreviewInspected = null;
    showToast((lang === 'zh' ? '原始 BLK 存在语法错误，表格预览暂回退为原版：' : 'Raw BLK syntax error, table preview using stock: ') + (res.error || 'unknown'), 'err');
    return false;
  }
  acesRawPreviewInspected = { ok: true, blkPath: reqBlkPath, source: 'raw-preview', blockPaths: res.blockPaths, params: res.params };
  const bSel = document.getElementById('acesBlockSelect');
  const prevVal = bSel.value;
  bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
    + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
  bSel.value = prevVal;
  return true;
}

let wpRawPrevSeq = 0;
async function refreshWpRawPreview() {
  const reqSeq = ++wpRawPrevSeq;
  const reqVehId = selectedId;
  if (!draftWpcostRawText) {
    wpRawPreviewInspected = null;
    if (wpInspected && wpInspected.ok) {
      const bSel = document.getElementById('wpBlockSelect');
      const prevVal = bSel.value;
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + wpInspected.blockPaths.length + ')</option>'
        + wpInspected.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
      bSel.value = prevVal;
    }
    return true;
  }
  const res = await apiPost('/blk/parse-preview', { text: draftWpcostRawText });
  if (reqSeq !== wpRawPrevSeq || selectedId !== reqVehId) return false;
  if (!res.ok) {
    wpRawPreviewInspected = null;
    showToast((lang === 'zh' ? 'wpcost 原始块存在语法错误，表格预览暂回退为原版：' : 'wpcost raw syntax error, table preview using stock: ') + (res.error || 'unknown'), 'err');
    return false;
  }
  wpRawPreviewInspected = { ok: true, blkPath: 'config/wpcost.blk', source: 'raw-preview', blockPaths: res.blockPaths, params: res.params };
  const bSel = document.getElementById('wpBlockSelect');
  const prevVal = bSel.value;
  bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
    + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
  bSel.value = prevVal;
  return true;
}

document.getElementById('btnAcesRawMode').addEventListener('click', async () => {
  if (!currentDetail || !acesCurrentBlkPath) return;
  acesRawMode = !acesRawMode;
  syncAcesRawModeUi();
  if (acesRawMode) {
    await loadAcesRawText();
  } else {
    await refreshAcesRawPreview();
    renderAcesBlkView();
  }
});
document.getElementById('btnAcesBannerOpenRaw').addEventListener('click', async () => {
  acesRawMode = true;
  syncAcesRawModeUi();
  await loadAcesRawText();
});
const clearAcesRawOverride = async () => {
  const blkKey = (acesCurrentBlkPath || '').trim().toLowerCase();
  if (blkKey && draftAcesRawTexts.has(blkKey)) {
    draftAcesRawTexts.delete(blkKey);
    setDirty(true);
    updateModSummaryBadges();
  }
  await refreshAcesRawPreview();
  syncAcesRawModeUi();
  if (acesRawMode) await loadAcesRawText();
  else renderAcesBlkView();
  showToast(lang === 'zh' ? '已清除当前 BLK 的原始覆盖（请点击保存生效）' : 'Cleared raw BLK override (save to apply)', 'ok');
};
document.getElementById('btnAcesRawClear').addEventListener('click', clearAcesRawOverride);
document.getElementById('btnAcesBannerClearRaw').addEventListener('click', clearAcesRawOverride);
document.getElementById('btnAcesRawValidate').addEventListener('click', () => validateRawBlkText(document.getElementById('acesRawTextarea').value));
document.getElementById('btnAcesRawCopy').addEventListener('click', () => copyRawBlkText(document.getElementById('acesRawTextarea').value));
const acesRawTa = document.getElementById('acesRawTextarea');
bindRawTextareaTabKey(acesRawTa);
let acesRawUiTimer = null;
acesRawTa.addEventListener('input', () => {
  if (acesRawTa.readOnly) return;
  const blkKey = (acesCurrentBlkPath || '').trim().toLowerCase();
  if (!blkKey || acesRawLoadedBlkKey !== blkKey) return;
  const val = acesRawTa.value;
  const savedMap = currentDetail && currentDetail.acesRawTexts ? currentDetail.acesRawTexts : null;
  const hasSavedOnServer = Boolean(savedMap && Object.keys(savedMap).some((k) => k.toLowerCase() === blkKey && savedMap[k]));
  if (acesRawBaselineText !== null && val === acesRawBaselineText && !hasSavedOnServer) {
    draftAcesRawTexts.delete(blkKey);
  } else {
    draftAcesRawTexts.set(blkKey, val);
    setDirty(true);
  }
  clearTimeout(acesRawUiTimer);
  acesRawUiTimer = setTimeout(() => {
    updateRawTextStats('acesRawStats', acesRawTa.value);
    updateModSummaryBadges();
    syncAcesRawModeUi();
  }, 120);
});

document.getElementById('btnWpRawMode').addEventListener('click', async () => {
  if (!currentDetail) return;
  wpRawMode = !wpRawMode;
  syncWpRawModeUi();
  if (wpRawMode) {
    await loadWpRawText();
  } else {
    await refreshWpRawPreview();
    renderWpcostRawView();
  }
});
document.getElementById('btnWpBannerOpenRaw').addEventListener('click', async () => {
  wpRawMode = true;
  syncWpRawModeUi();
  await loadWpRawText();
});
const clearWpRawOverride = async () => {
  if (draftWpcostRawText !== null) {
    draftWpcostRawText = null;
    setDirty(true);
    updateModSummaryBadges();
  }
  await refreshWpRawPreview();
  syncWpRawModeUi();
  if (wpRawMode) await loadWpRawText();
  else renderWpcostRawView();
  showToast(lang === 'zh' ? '已清除 wpcost 原始块覆盖（请点击保存生效）' : 'Cleared wpcost raw override (save to apply)', 'ok');
};
document.getElementById('btnWpRawClear').addEventListener('click', clearWpRawOverride);
document.getElementById('btnWpBannerClearRaw').addEventListener('click', clearWpRawOverride);
document.getElementById('btnWpRawValidate').addEventListener('click', () => validateRawBlkText(document.getElementById('wpRawTextarea').value));
document.getElementById('btnWpRawCopy').addEventListener('click', () => copyRawBlkText(document.getElementById('wpRawTextarea').value));
const wpRawTa = document.getElementById('wpRawTextarea');
bindRawTextareaTabKey(wpRawTa);
let wpRawUiTimer = null;
wpRawTa.addEventListener('input', () => {
  if (wpRawTa.readOnly) return;
  const val = wpRawTa.value;
  const hasSavedOnServer = Boolean(currentDetail && currentDetail.wpcostRawText);
  if (wpRawBaselineText !== null && val === wpRawBaselineText && !hasSavedOnServer) {
    draftWpcostRawText = null;
  } else {
    draftWpcostRawText = val;
    setDirty(true);
  }
  clearTimeout(wpRawUiTimer);
  wpRawUiTimer = setTimeout(() => {
    updateRawTextStats('wpRawStats', wpRawTa.value);
    updateModSummaryBadges();
    syncWpRawModeUi();
  }, 120);
});

// =========================================================================
// Global Game-Wide Parameters Workspace (aces.vromfs.bin & char.vromfs.bin)
// =========================================================================
let globalPageOpen = false;
let globalCatalogItems = [];
let globalSelectedItem = null; // { pack, path, titleZh, titleEn, descZh, descEn }
let globalInspected = null;
let globalDraftOps = new Map();
let globalDraftRawText = null;
let globalSavedRawText = null;
let globalRawMode = false;
let globalRawBaselineText = null;
let globalRawStockText = null;
let globalRawPreviewInspected = null;
let globalPage = 0;
let globalSectionFilter = '';
let globalAllOpen = true;
let globalDirty = false;
let lastModifiedGlobalsCount = 0;

function resetGlobalWorkspaceState() {
  globalSelectedItem = null;
  globalInspected = null;
  globalRawPreviewInspected = null;
  globalDraftOps = new Map();
  globalDraftRawText = null;
  globalSavedRawText = null;
  globalRawMode = false;
  globalRawBaselineText = null;
  globalRawStockText = null;
  setGlobalDirty(false);
}

function updateGlobalPageButtonLabel(count) {
  if (typeof count === 'number') lastModifiedGlobalsCount = count;
  const btn = document.getElementById('btnGlobalPage');
  if (!btn) return;
  const base = lang === 'zh' ? '🌐 全局参数' : '🌐 Global BLKs';
  btn.textContent = lastModifiedGlobalsCount > 0 ? (base + ' (' + lastModifiedGlobalsCount + ')') : base;
  btn.classList.toggle('primary', globalPageOpen);
}

function setGlobalDirty(flag) {
  globalDirty = Boolean(flag);
  const pill = document.getElementById('gDirtyPill');
  if (pill) {
    pill.textContent = t('dirty');
    pill.classList.toggle('show', globalDirty);
  }
}

function updateGlobalModSummary() {
  const el = document.getElementById('gModSummary');
  if (!el) return;
  const badges = [];
  if (globalDraftOps.size > 0) badges.push('<span class="badge accent">' + (lang === 'zh' ? '字段改动 ' : 'Ops ') + globalDraftOps.size + '</span>');
  if (globalDraftRawText) badges.push('<span class="badge accent">' + (lang === 'zh' ? '原始文本覆盖' : 'Raw BLK') + '</span>');
  el.innerHTML = badges.join('');
}

function syncGlobalRawModeUi() {
  const hasRaw = globalDraftRawText !== null && globalDraftRawText.length > 0;
  const btn = document.getElementById('btnGRawMode');
  const box = document.getElementById('gRawEditorBox');
  const banner = document.getElementById('gRawOverrideBanner');
  const chips = document.getElementById('gSectionChips');
  const sections = document.getElementById('gSectionsContainer');
  const pager = document.getElementById('gPagerBar');
  const customBox = document.getElementById('gCustomParamBox');
  const badge = document.getElementById('gRawStatusBadge');
  if (btn) {
    btn.textContent = globalRawMode
      ? (lang === 'zh' ? '返回参数表格' : 'Back to Table')
      : (hasRaw ? (lang === 'zh' ? '以原始格式编辑 (已改)' : 'Raw BLK (Edited)') : (lang === 'zh' ? '以原始格式编辑' : 'Edit Raw BLK'));
    btn.classList.toggle('primary', globalRawMode || hasRaw);
  }
  if (box) box.style.display = globalRawMode ? 'flex' : 'none';
  if (banner) banner.style.display = (!globalRawMode && hasRaw) ? 'flex' : 'none';
  if (chips) chips.style.display = globalRawMode ? 'none' : '';
  if (sections) sections.style.display = globalRawMode ? 'none' : '';
  if (pager) pager.style.display = globalRawMode ? 'none' : '';
  if (customBox) customBox.style.display = globalRawMode ? 'none' : '';
  if (badge) {
    badge.textContent = hasRaw
      ? (lang === 'zh' ? '已启用原始文本覆盖（原样保存，不格式化）' : 'Raw override active (verbatim)')
      : (lang === 'zh' ? '原版全局 BLK 原始文本（编辑后将原样保存）' : 'Stock global BLK raw text');
    badge.className = 'badge ' + (hasRaw ? 'accent' : 'info');
  }
}

function renderGlobalFileList() {
  const q = (document.getElementById('globalFileSearch').value || '').trim().toLowerCase();
  const cat = document.getElementById('globalCatSelect').value;
  const onlyMod = document.getElementById('globalFileOnlyMod').checked;
  const listEl = document.getElementById('globalFileList');
  const catLabels = {
    damage_model: lang === 'zh' ? '💥 毁伤与弹道模型 (aces)' : '💥 Damage & Ballistics Model',
    world_physics: lang === 'zh' ? '⚙ 载具物理与战场规则 (aces)' : '⚙ World Physics & Rules',
    global_economy: lang === 'zh' ? '💰 经济、乘员与研发 (char)' : '💰 Economy, Crew & Research',
    projectile_types: lang === 'zh' ? '🎯 弹种全局预设 (projectile_types)' : '🎯 Global Projectile Presets',
    infantry_templates: lang === 'zh' ? '🎖 步兵模板 (templates/inf)' : '🎖 Infantry Templates',
  };
  const filtered = globalCatalogItems.filter((it) => {
    if (onlyMod && !it.modified) return false;
    if (cat && it.category !== cat) return false;
    if (q) {
      const hay = (it.path + ' ' + it.titleZh + ' ' + it.titleEn + ' ' + it.descZh + ' ' + it.descEn).toLowerCase();
      if (!q.split(/\s+/).filter(Boolean).every((tk) => hay.includes(tk))) return false;
    }
    return true;
  });
  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted);font-size:12px">' + (lang === 'zh' ? '未找到匹配的全局文件。' : 'No matching global files.') + '</div>';
    return;
  }
  const byCat = new Map();
  for (const it of filtered) {
    if (!byCat.has(it.category)) byCat.set(it.category, []);
    byCat.get(it.category).push(it);
  }
  let html = '';
  for (const catKey of ['damage_model', 'world_physics', 'global_economy', 'projectile_types', 'infantry_templates']) {
    const arr = byCat.get(catKey);
    if (!arr || arr.length === 0) continue;
    html += '<div style="padding:7px 8px 3px;font-size:11px;font-weight:700;color:var(--accent)">' + esc(catLabels[catKey] || catKey) + '</div>';
    for (const it of arr) {
      const active = globalSelectedItem && globalSelectedItem.pack === it.pack && globalSelectedItem.path === it.path ? ' active' : '';
      const modTag = it.modified ? ('<span class="mod-dot">' + (it.hasRawText ? 'RAW' : 'MOD') + (it.opCount > 0 ? ' ×' + it.opCount : '') + '</span>') : '';
      html += '<div class="veh-item' + active + '" data-gpack="' + esc(it.pack) + '" data-gpath="' + esc(it.path) + '">'
        + '<div class="veh-title"><span>' + esc(lang === 'zh' ? it.titleZh : it.titleEn) + '</span>' + modTag + '</div>'
        + '<div class="veh-sub"><span class="mono" style="font-size:10px">' + esc(it.path) + '</span></div>'
        + '</div>';
    }
  }
  listEl.innerHTML = html;
  for (const row of listEl.querySelectorAll('[data-gpath]')) {
    row.addEventListener('click', () => {
      const pack = row.getAttribute('data-gpack');
      const p = row.getAttribute('data-gpath');
      const found = globalCatalogItems.find((x) => x.pack === pack && x.path === p);
      if (found) selectGlobalFile(found);
    });
  }
}

async function loadGlobalCatalog() {
  const res = await apiGet('/globals/catalog');
  if (!res.ok) return;
  globalCatalogItems = res.items || [];
  updateGlobalPageButtonLabel(res.modifiedCount || 0);
  renderGlobalFileList();
}

let globalRawPrevSeq = 0;
async function refreshGlobalRawPreview() {
  const reqSeq = ++globalRawPrevSeq;
  const reqPack = globalSelectedItem?.pack;
  const reqPath = globalSelectedItem?.path;
  if (!globalDraftRawText) {
    globalRawPreviewInspected = null;
    if (globalInspected && globalInspected.ok) {
      const bSel = document.getElementById('gBlockSelect');
      const prevVal = bSel.value;
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + globalInspected.blockPaths.length + ')</option>'
        + globalInspected.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
      bSel.value = prevVal;
    }
    return true;
  }
  const res = await apiPost('/blk/parse-preview', { text: globalDraftRawText });
  if (reqSeq !== globalRawPrevSeq || !globalSelectedItem || globalSelectedItem.pack !== reqPack || globalSelectedItem.path !== reqPath) return false;
  if (!res.ok) {
    globalRawPreviewInspected = null;
    showToast((lang === 'zh' ? '全局原始 BLK 存在语法错误，表格预览暂回退为原版：' : 'Global raw BLK syntax error: ') + (res.error || 'unknown'), 'err');
    return false;
  }
  globalRawPreviewInspected = { ok: true, blkPath: reqPath || '', source: 'raw-preview', blockPaths: res.blockPaths, params: res.params };
  const bSel = document.getElementById('gBlockSelect');
  const prevVal = bSel.value;
  bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
    + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
  bSel.value = prevVal;
  return true;
}

let globalRawLoadSeq = 0;
async function loadGlobalRawText() {
  if (!globalSelectedItem) return;
  const reqSeq = ++globalRawLoadSeq;
  const reqPack = globalSelectedItem.pack;
  const reqPath = globalSelectedItem.path;
  const ta = document.getElementById('gRawTextarea');
  if (globalDraftRawText !== null && globalDraftRawText.length > 0) {
    globalRawBaselineText = globalRawStockText;
    ta.readOnly = false;
    ta.value = globalDraftRawText;
    updateRawTextStats('gRawStats', globalDraftRawText);
    syncGlobalRawModeUi();
    return;
  }
  ta.readOnly = true;
  ta.value = lang === 'zh' ? '// 正在读取全局 BLK 原始文本...' : '// Loading global raw BLK text...';
  try {
    const q = new URLSearchParams({ pack: reqPack, path: reqPath });
    const res = await apiGet('/globals/raw?' + q.toString());
    if (reqSeq !== globalRawLoadSeq || !globalSelectedItem || globalSelectedItem.pack !== reqPack || globalSelectedItem.path !== reqPath) return;
    if (!res.ok) {
      ta.value = '';
      showToast((lang === 'zh' ? '读取全局原始 BLK 失败：' : 'Failed to load global raw BLK: ') + (res.error || 'unknown'), 'err');
      return;
    }
    if (!res.hasSavedRaw) globalRawStockText = res.text;
    globalRawBaselineText = res.hasSavedRaw ? globalRawStockText : res.text;
    ta.readOnly = false;
    ta.value = res.text;
    updateRawTextStats('gRawStats', res.text);
    syncGlobalRawModeUi();
  } catch (err) {
    if (reqSeq !== globalRawLoadSeq) return;
    showToast((lang === 'zh' ? '读取全局原始 BLK 失败：' : 'Failed to load global raw BLK: ') + (err && err.message ? err.message : String(err)), 'err');
  }
}

function renderGlobalBlkView() {
  const activeInspected = (globalRawPreviewInspected && globalRawPreviewInspected.ok) ? globalRawPreviewInspected : globalInspected;
  const rules = DOMAIN_SECTION_RULES.global || [];
  renderGroupedBlkExplorer({
    inspected: activeInspected,
    stockBaseline: (globalRawPreviewInspected && globalRawPreviewInspected.ok) ? globalInspected : null,
    overridesMap: globalDraftOps,
    rules,
    domain: 'global',
    sectionFilter: globalSectionFilter,
    setSectionFilter: (secId) => { globalSectionFilter = secId; globalPage = 0; renderGlobalBlkView(); },
    searchText: document.getElementById('gSearchInput').value,
    blockFilter: document.getElementById('gBlockSelect').value,
    onlyMod: document.getElementById('gOnlyModCheck').checked,
    pinMod: document.getElementById('gPinModCheck').checked,
    pageNum: globalPage,
    onPageClamp: (p) => { globalPage = p; },
    allOpen: globalAllOpen,
    chipsId: 'gSectionChips',
    containerId: 'gSectionsContainer',
    statsId: 'gParamStats',
    pageLabelId: 'gPageLabel',
    prevBtnId: 'gPrevBtn',
    nextBtnId: 'gNextBtn',
    onMutate: () => { setGlobalDirty(true); updateGlobalModSummary(); renderGlobalBlkView(); },
  });
}

let globalSelectSeq = 0;
function renderGlobalSourceBadge(res) {
  const el = document.getElementById('gSourceBadge');
  if (!el) return;
  el.textContent = res.ok
    ? (res.source === 'stock' ? (lang === 'zh' ? '原版备份 stock' : 'Stock') : (lang === 'zh' ? '当前包' : 'Active')) + ' · ' + res.params.length + (lang === 'zh' ? ' 项' : ' params')
    : (lang === 'zh' ? '读取失败: ' : 'Load failed: ') + (res.error || 'unknown');
}
async function selectGlobalFile(item, skipDirtyCheck) {
  if (!skipDirtyCheck && globalSelectedItem && globalSelectedItem.pack === item.pack && globalSelectedItem.path === item.path) return;
  if (!skipDirtyCheck && globalDirty && globalSelectedItem && (globalSelectedItem.pack !== item.pack || globalSelectedItem.path !== item.path)) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      const saved = await saveCurrentGlobalFile();
      if (!saved) return;
    }
  }
  const reqSeq = ++globalSelectSeq;
  try {
    const q = new URLSearchParams({ pack: item.pack, path: item.path });
    const res = await apiGet('/globals/inspect?' + q.toString());
    if (reqSeq !== globalSelectSeq) return;
    globalSelectedItem = item;
    globalInspected = res;
    globalRawPreviewInspected = null;
    globalDraftOps = new Map();
    globalDraftRawText = null;
    globalSavedRawText = null;
    globalRawMode = false;
    globalRawBaselineText = null;
    globalRawStockText = null;
    globalPage = 0;
    globalSectionFilter = '';
    setGlobalDirty(false);
    renderGlobalFileList();

    document.getElementById('globalEmptyState').style.display = 'none';
    document.getElementById('globalEditorContent').style.display = 'flex';
    document.getElementById('gFileTitle').textContent = lang === 'zh' ? item.titleZh : item.titleEn;
    document.getElementById('gFilePack').textContent = item.pack;
    document.getElementById('gFilePath').textContent = item.path;
    document.getElementById('gFileDesc').textContent = lang === 'zh' ? item.descZh : item.descEn;

    for (const op of res.ops || []) {
      globalDraftOps.set(paramKey((op.path || []).join('/'), op.name), op);
    }
    globalDraftRawText = (typeof res.rawText === 'string' && res.rawText.length > 0) ? res.rawText : null;
    globalSavedRawText = globalDraftRawText;
    renderGlobalSourceBadge(res);
    if (res.ok) {
      const bSel = document.getElementById('gBlockSelect');
      bSel.innerHTML = '<option value="">' + (lang === 'zh' ? '全部数据块' : 'All Blocks') + ' (' + res.blockPaths.length + ')</option>'
        + res.blockPaths.map((bp) => '<option value="' + esc(bp) + '">' + esc(bp || (lang === 'zh' ? '(root 根级)' : '(root)')) + '</option>').join('');
    }
    if (res.ok && globalDraftRawText) {
      await refreshGlobalRawPreview();
      if (reqSeq !== globalSelectSeq) return;
    }
    updateGlobalModSummary();
    syncGlobalRawModeUi();
    renderGlobalBlkView();
  } catch (err) {
    if (reqSeq !== globalSelectSeq) return;
    showToast((lang === 'zh' ? '加载全局 BLK 失败：' : 'Failed to load global BLK: ') + (err && err.message ? err.message : String(err)), 'err');
  }
}

let isSavingGlobal = false;
async function saveCurrentGlobalFile() {
  if (!globalSelectedItem || isSavingGlobal) return false;
  isSavingGlobal = true;
  const saveBtn = document.getElementById('btnSaveGlobalFile');
  if (saveBtn) saveBtn.disabled = true;
  try {
    const savedItem = globalSelectedItem;
    const res = await apiPost('/globals/save', {
      pack: savedItem.pack,
      path: savedItem.path,
      ops: [...globalDraftOps.values()],
      rawText: globalDraftRawText,
    });
    if (!res.ok) {
      showToast((lang === 'zh' ? '保存全局文件失败：' : 'Save failed: ') + (res.error || 'unknown'), 'err');
      return false;
    }
    if (globalSelectedItem && globalSelectedItem.pack === savedItem.pack && globalSelectedItem.path === savedItem.path) {
      globalDraftOps = new Map();
      for (const op of res.ops || []) {
        globalDraftOps.set(paramKey((op.path || []).join('/'), op.name), op);
      }
      globalSavedRawText = (typeof res.rawText === 'string' && res.rawText.length > 0) ? res.rawText : null;
      globalDraftRawText = globalSavedRawText;
      setGlobalDirty(false);
      updateGlobalModSummary();
      syncGlobalRawModeUi();
      if (!globalRawMode) renderGlobalBlkView();
    }
    await loadGlobalCatalog();
    await loadList(false);
    showToast(
      lang === 'zh'
        ? ('已保存全局文件 ' + savedItem.path + '！通过启动器重启游戏后全局生效。')
        : ('Saved global file ' + savedItem.path + '! Restart via launcher to apply.'),
      'ok',
    );
    return true;
  } finally {
    isSavingGlobal = false;
    if (saveBtn) saveBtn.disabled = false;
  }
}

async function toggleGlobalWorkspace(open) {
  if (open === globalPageOpen) return;
  if (open && hasPendingWork()) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      const saved = await saveCurrentVehicle();
      if (!saved) return;
    } else if (choice === 'discard') {
      setDirty(false);
      tuneState.clear();
      if (typeof tuneCards !== 'undefined') tuneCards = [];
      if (selectedId) await selectVehicle(selectedId, true);
    }
  } else if (!open && globalDirty) {
    const choice = await openUnsavedGuardModal();
    if (choice === 'cancel') return;
    if (choice === 'save') {
      const saved = await saveCurrentGlobalFile();
      if (!saved) return;
    } else if (choice === 'discard') {
      setGlobalDirty(false);
      if (globalSelectedItem) await selectGlobalFile(globalSelectedItem, true);
    }
  }
  globalPageOpen = open;
  document.getElementById('vehicleWorkspace').style.display = open ? 'none' : '';
  document.getElementById('globalWorkspace').style.display = open ? '' : 'none';
  updateGlobalPageButtonLabel();
  if (open) {
    await loadGlobalCatalog();
    if (!globalSelectedItem && globalCatalogItems.length > 0) {
      await selectGlobalFile(globalCatalogItems[0], true);
    } else if (globalSelectedItem) {
      await selectGlobalFile(globalSelectedItem, true);
    }
  }
}

document.getElementById('btnGlobalPage').addEventListener('click', () => toggleGlobalWorkspace(!globalPageOpen));
document.getElementById('btnBackToVehicles').addEventListener('click', () => toggleGlobalWorkspace(false));
document.getElementById('globalFileSearch').addEventListener('input', renderGlobalFileList);
document.getElementById('globalCatSelect').addEventListener('change', renderGlobalFileList);
document.getElementById('globalFileOnlyMod').addEventListener('change', renderGlobalFileList);
document.getElementById('btnLoadCustomGlobal').addEventListener('click', () => {
  const pack = document.getElementById('globalCustomPack').value;
  const rawPath = (document.getElementById('globalCustomPath').value || '').trim().replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
  if (!rawPath || !rawPath.endsWith('.blk')) {
    showToast(lang === 'zh' ? '请输入以 .blk 结尾的完整路径' : 'Please enter a valid .blk path', 'err');
    return;
  }
  const existing = globalCatalogItems.find((x) => x.pack === pack && x.path === rawPath);
  if (existing) { selectGlobalFile(existing); return; }
  selectGlobalFile({
    pack,
    path: rawPath,
    category: pack === 'char.vromfs.bin' ? 'global_economy' : 'world_physics',
    titleZh: rawPath.split('/').pop(),
    titleEn: rawPath.split('/').pop(),
    descZh: '自定义全局 BLK (' + pack + ')',
    descEn: 'Custom global BLK (' + pack + ')',
  });
});

let gSearchTimer = null;
document.getElementById('gSearchInput').addEventListener('input', () => {
  clearTimeout(gSearchTimer);
  gSearchTimer = setTimeout(() => { globalPage = 0; renderGlobalBlkView(); }, 120);
});
document.getElementById('gBlockSelect').addEventListener('change', () => { globalPage = 0; renderGlobalBlkView(); });
document.getElementById('gOnlyModCheck').addEventListener('change', () => { globalPage = 0; renderGlobalBlkView(); });
document.getElementById('gPinModCheck').addEventListener('change', () => { globalPage = 0; renderGlobalBlkView(); });
document.getElementById('btnGToggleAll').addEventListener('click', () => { globalAllOpen = !globalAllOpen; renderGlobalBlkView(); });
document.getElementById('gPrevBtn').addEventListener('click', () => { if (globalPage > 0) { globalPage--; renderGlobalBlkView(); } });
document.getElementById('gNextBtn').addEventListener('click', () => { globalPage++; renderGlobalBlkView(); });

document.getElementById('btnGRawMode').addEventListener('click', async () => {
  if (!globalSelectedItem) return;
  globalRawMode = !globalRawMode;
  syncGlobalRawModeUi();
  if (globalRawMode) {
    await loadGlobalRawText();
  } else {
    await refreshGlobalRawPreview();
    renderGlobalBlkView();
  }
});
document.getElementById('btnGBannerOpenRaw').addEventListener('click', async () => {
  globalRawMode = true;
  syncGlobalRawModeUi();
  await loadGlobalRawText();
});
const clearGlobalRawOverride = async () => {
  if (globalDraftRawText !== null) {
    globalDraftRawText = null;
    setGlobalDirty(true);
    updateGlobalModSummary();
  }
  await refreshGlobalRawPreview();
  syncGlobalRawModeUi();
  if (globalRawMode) await loadGlobalRawText();
  else renderGlobalBlkView();
  showToast(lang === 'zh' ? '已清除当前全局文件的原始覆盖（请点击保存生效）' : 'Cleared global raw override (save to apply)', 'ok');
};
document.getElementById('btnGRawClear').addEventListener('click', clearGlobalRawOverride);
document.getElementById('btnGBannerClearRaw').addEventListener('click', clearGlobalRawOverride);
document.getElementById('btnGRawValidate').addEventListener('click', () => validateRawBlkText(document.getElementById('gRawTextarea').value));
document.getElementById('btnGRawCopy').addEventListener('click', () => copyRawBlkText(document.getElementById('gRawTextarea').value));
const gRawTa = document.getElementById('gRawTextarea');
bindRawTextareaTabKey(gRawTa);
let gRawUiTimer = null;
gRawTa.addEventListener('input', () => {
  if (gRawTa.readOnly) return;
  const val = gRawTa.value;
  if (globalRawBaselineText !== null && val === globalRawBaselineText && !globalSavedRawText) {
    globalDraftRawText = null;
  } else {
    globalDraftRawText = val;
    setGlobalDirty(true);
  }
  clearTimeout(gRawUiTimer);
  gRawUiTimer = setTimeout(() => {
    updateRawTextStats('gRawStats', gRawTa.value);
    updateGlobalModSummary();
    syncGlobalRawModeUi();
  }, 120);
});

document.getElementById('btnAddCustomG').addEventListener('click', () => {
  if (!globalSelectedItem) return;
  const pathStr = document.getElementById('customGPath').value.trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const name = document.getElementById('customGName').value.trim();
  const type = document.getElementById('customGType').value;
  const v = document.getElementById('customGVal').value;
  const isRep = Boolean(document.getElementById('customGRepeated') && document.getElementById('customGRepeated').checked);
  if (!name || !/^[A-Za-z0-9_.-]+$/.test(name)) {
    showToast(lang === 'zh' ? '参数名格式不正确（仅支持字母、数字、下划线、点、横杠）' : 'Invalid parameter name', 'err');
    return;
  }
  const parsed = parseInputToBlkValue(v, type, isRep);
  if (!isValidParsedBlkValue(parsed, type, isRep)) {
    showToast(lang === 'zh' ? '参数值格式不正确（请检查数值或向量维数）' : 'Invalid parameter value', 'err');
    return;
  }
  const pathArr = pathStr ? pathStr.split('/').map((s) => s.trim()).filter(Boolean) : [];
  const normPathStr = pathArr.join('/');
  globalDraftOps.set(paramKey(normPathStr, name), {
    path: pathArr, name, type, value: parsed,
    ...(isRep ? { repeated: true } : {}),
    ...(pathArr.length > 0 ? { createBlocks: true } : {}),
  });
  document.getElementById('customGName').value = '';
  document.getElementById('customGVal').value = '';
  const gBlockSel = document.getElementById('gBlockSelect');
  if (gBlockSel && gBlockSel.value && gBlockSel.value !== normPathStr) gBlockSel.value = '';
  const gPinChk = document.getElementById('gPinModCheck');
  if (gPinChk && gPinChk.checked) globalPage = 0;
  globalSectionFilter = '';
  setGlobalDirty(true);
  updateGlobalModSummary();
  renderGlobalBlkView();
  showToast((lang === 'zh' ? '已添加全局自定义参数 ' : 'Added global custom param ') + name, 'ok');
});

let isResettingGlobal = false;
document.getElementById('btnSaveGlobalFile').addEventListener('click', saveCurrentGlobalFile);
document.getElementById('btnResetGlobalFile').addEventListener('click', async () => {
  if (!globalSelectedItem || isResettingGlobal || isSavingGlobal) return;
  const targetItem = globalSelectedItem;
  const ok = await openConfirmModal(
    lang === 'zh' ? '还原当前全局文件' : 'Reset Global File',
    (lang === 'zh' ? '确定要清空全局文件「' : 'Reset all overrides for "') + targetItem.path + (lang === 'zh' ? '」的全部修改并还原为原版吗？' : '"?'),
  );
  if (!ok) return;
  isResettingGlobal = true;
  try {
    const res = await apiPost('/globals/reset', { pack: targetItem.pack, path: targetItem.path });
    if (res.ok) {
      await loadGlobalCatalog();
      await selectGlobalFile(targetItem, true);
      await loadList(false);
      showToast(lang === 'zh' ? '已还原该全局文件为原版。' : 'Global file reset to stock.', 'ok');
    } else {
      showToast((lang === 'zh' ? '还原失败：' : 'Reset failed: ') + (res.error || 'error'), 'err');
    }
  } finally {
    isResettingGlobal = false;
  }
});

// Close non-blocking modals on backdrop click and Escape key
for (const m of [weaponPickerModal, sensorPickerModal, diffModal, profilesModal, copyVehModal, batchModal, exportModal, importModal]) {
  if (!m) continue;
  m.addEventListener('click', (ev) => {
    if (ev.target === m) m.classList.remove('open');
  });
}

// Ctrl+S / Cmd+S quick save shortcut + Escape to close top open modal
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    const confirmM = document.getElementById('confirmModal');
    if (confirmM && confirmM.classList.contains('open')) {
      document.getElementById('btnConfirmCancel')?.click();
      return;
    }
    const unsavedM = document.getElementById('unsavedModal');
    if (unsavedM && unsavedM.classList.contains('open')) {
      document.getElementById('btnUnsavedCancel')?.click();
      return;
    }
    for (const m of [weaponPickerModal, sensorPickerModal, diffModal, profilesModal, copyVehModal, batchModal, exportModal, importModal]) {
      if (m && m.classList.contains('open')) {
        m.classList.remove('open');
        return;
      }
    }
    return;
  }
  if ((ev.ctrlKey || ev.metaKey) && String(ev.key || '').toLowerCase() === 's') {
    ev.preventDefault();
    // Commit any active focused input/select (`change` fires on blur) before saving.
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (globalPageOpen && globalSelectedItem) {
      document.getElementById('btnSaveGlobalFile').click();
    } else if (selectedId) {
      document.getElementById('btnSaveVehicle').click();
    }
  }
});

applyUiLanguage();

const initialVehicleParam = new URLSearchParams(window.location.search).get('vehicle');

loadList(true).then(async () => {
  if (initialVehicleParam) {
    const trimmed = initialVehicleParam.trim();
    if (trimmed) {
      await selectVehicle(trimmed, true);
    }
  }
}).catch((err) => {
  document.getElementById('listCount').textContent = (lang === 'zh' ? '加载失败: ' : 'Load failed: ') + (err?.message || err);
});
