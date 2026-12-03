/**
 * "Quick Tuning" tab of the editor panel: target-value calculators on top of raw BLK parameters.
 *
 * Players type the result they want (top speed, ready-rack size, stabilizer limit, water-jet
 * thrust, ...) and the panel derives the underlying BLK values, previews every write, mirrors
 * weapon edits into the weapon copies that modifications carry (e.g. the smoke-grenade
 * modification replaces `commonWeapons` with its own full copy), and stores the result in the same
 * per-file draft maps that the other tabs use, so saving works exactly as before.
 *
 * Both exports are injected verbatim into panel-html.ts, so the script must not contain
 * backticks or the "${" sequence.
 */

export const TUNING_CSS = String.raw`
  .muted-center { text-align: center; color: var(--muted); padding: 20px; }
  .tune-intro {
    margin: 0 0 11px; padding: 8px 12px; border: 1px solid var(--border); border-left: 3px solid var(--accent);
    border-radius: 8px; background: var(--panel); color: var(--muted); font-size: 12px; line-height: 1.55;
  }
  .tune-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(430px, 1fr)); gap: 11px; align-items: start; }
  .tune-card { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
  .tune-card.changed { border-color: var(--accent); box-shadow: 0 0 0 1px rgba(224,168,59,0.25); }
  .tune-head {
    display: flex; justify-content: space-between; align-items: baseline; gap: 10px;
    padding: 9px 13px; background: #141c26; border-bottom: 1px solid var(--border);
  }
  .tune-title { font-weight: 600; font-size: 13px; color: var(--accent); }
  .tune-sub { font-size: 11px; color: var(--muted); }
  .tune-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); border-bottom: 1px solid var(--border); }
  .tune-stat { padding: 8px 13px; border-right: 1px solid var(--border); }
  .tune-stat:last-child { border-right: none; }
  .tune-stat b { display: block; font: 600 18px/1.3 Consolas, "Cascadia Code", monospace; color: var(--text); }
  .tune-stat span { font-size: 11px; color: var(--muted); }
  .tune-stat small { display: block; font-size: 10.5px; color: var(--muted); }
  .tune-fields { padding: 10px 13px 4px; display: grid; gap: 8px; }
  .tune-field { display: grid; grid-template-columns: 170px 1fr 56px; align-items: center; gap: 3px 8px; }
  .tune-field .tf-label { font-size: 12px; }
  .tune-field .tf-unit { font-size: 11px; color: var(--muted); }
  .tune-field .tf-stock { grid-column: 2 / 4; font-size: 10.5px; color: var(--muted); }
  .tune-field.check input { justify-self: start; }
  .tune-preview {
    margin: 6px 13px 0; padding: 7px 10px; background: #10161e; border: 1px solid var(--border); border-radius: 6px;
    font: 11.5px/1.65 Consolas, "Cascadia Code", monospace; color: #b7c8dc;
  }
  .tune-preview .pv-title { color: var(--accent); font-weight: 600; }
  .tune-preview .pv-none { color: var(--muted); }
  .tune-preview .pv-sync { color: var(--muted); margin-top: 2px; }
  .tune-preview .pv-note { color: #8cc4ff; margin-top: 3px; font-family: "Segoe UI", "Microsoft YaHei", sans-serif; }
  .tune-preview .gear-row { display: flex; flex-wrap: wrap; gap: 0 14px; margin-top: 4px; padding-top: 4px; border-top: 1px dashed var(--border); color: var(--muted); }
  .tune-preview .gear-row em { font-style: normal; color: var(--accent); }
  .tune-actions { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 12px; }
  .tune-hint { margin: 0; padding: 8px 12px 10px; font-size: 11.5px; color: var(--muted); line-height: 1.55; border-top: 1px dashed var(--border); }
`;

export const TUNING_SCRIPT = String.raw`
// ---------------------------------------------------------------------------
// Quick Tuning: target values -> derived BLK parameters
// ---------------------------------------------------------------------------

const TUNE_TEXT = {
  zh: {
    loading: '正在读取载具数据...',
    noData: '未能读取该载具的 BLK 数据，请到「完整载具参数」手动指定路径。',
    noCards: '当前载具没有可用的快速调校项目，请使用「常用载具参数」或「完整载具参数」。',
    intro: '输入想要的结果，面板会反算底层参数并预览将要写入的改动。点「应用」后改动进入草稿，最后点底部的「保存并应用」。武器参数会同时写入改装件携带的武器副本（例如装上烟雾弹改件后游戏换用的那一份）。',
    apply: '应用', revert: '还原本组', stock: '原版', willWrite: '将写入', noChange: '没有改动',
    synced: '同时写入 {n} 处改装件武器副本',
    applied: '已写入草稿，记得点底部的「保存并应用」。',
    reverted: '已还原本组参数（尚未保存）。',
    rounds: '发',
    mobTitle: '机动 · 传动极速', topFwd: '前进极速', topRev: '倒车极速', pw: '功重比',
    target: '目标前进极速', method: '调整方式', mMain: '主减速比（发动机参数不变）', mRpm: '发动机最高转速',
    hp: '发动机马力', lblMain: '主减速比', lblRpm: '最高转速', lblHp: '马力', gearN: '挡', revShort: '倒',
    mobHint: '传动极速 = 最高转速 × 主动轮周长 ÷ 总传动比，是发动机转到最高转速时的车速上限，能否跑到还取决于马力和路面。两种调整方式都会让所有挡位的速度按同一比例变化。',
    ammoTitle: '弹药 · ', ready: '待发弹架', autoLoader: '自动装弹机', rack: '弹架',
    slots: '{n} 个弹位', slowLoad: '装填耗时 ×{n}', readyStat: '待发弹药', capStat: '弹架总容量', bulletsStat: '总备弹',
    syncBullets: '总备弹设为弹架总容量', replDelay: '开始补弹前的延迟', replTime: '每发补弹时间',
    lblBullets: '总备弹', lblReplDelay: '补弹延迟', lblReplTime: '每发补弹时间',
    ammoHint: '待发弹药等于待发弹架（或自动装弹机）各弹位数量之和。容量会平均分到该组的每个弹位，每个弹位至少 1 发。总备弹与弹架总容量相同时，所有弹架都能装满。',
    multiWeapon: '该触发组有多门武器，请在「常用载具参数」里分别设置备弹。',
    wepTitle: '武器 · ', speedYaw: '水平转速', speedPitch: '俯仰转速', pitchMin: '俯仰下限', pitchMax: '俯仰上限',
    stab: '稳定器工作上限', bullets: '备弹', fireRate: '射速', reload: '装填时间', rpmUnit: '发/分',
    lblLimitsRow: '分区俯仰限位',
    ltFix: '分区俯仰限位表（limitsTable）还停留在原版范围，当前俯仰范围不会完全生效；点「应用」会一起修正。',
    bulletsMismatch: '提示：总备弹 {b} 与弹架总容量 {c} 不一致，改动容量时会按上面的勾选同步。',
    limitLine: 'wpcost 弹链携带上限 maxToRespawn（{n} 种弹链）：{a} → {b} 箱，每箱 {c} 发',
    countLine: 'wpcost 弹链可购买数量 maxCount（{n} 种弹链）：{a} → {b}',
    limFix: '总备弹已经改过，但 wpcost 里每种弹链的携带上限（maxToRespawn）还是原版，装弹界面装不满，装填量低于总备弹的 20% 时游戏会拒绝出击；点「应用」会按备弹比例一起修正。',
    limitHint: '这门武器按弹箱装弹，每种弹链最多能带几箱写在 wpcost 的 maxToRespawn 里（一箱 = bulletsCartridge 发），改总备弹时会按比例一起调整；付费弹链的可购买数量 maxCount 不够时也会补齐。',
    wepHint: '改俯仰范围时，分区俯仰限位表（limitsTable）里与原版总限位相同的边界会一起改，避开车体的更严格限位保持不变。',
    sharedNote: '射速和装填时间写在共享武器文件里，会影响装备同款武器的所有载具。',
    waterTitle: '水上 · 喷水推进', jetsStat: '推进器', perMassStat: '单位质量推力', speedStat: '水上速度估算', speedStatSub: '相对原版（按阻力 ∝ 速度²）',
    thrustEach: '每台推力', jetY: '推力作用高度（Y）', cogY: '重心', none: '无',
    hullCoeff: '车体水阻系数', cdCoeff: '浮力球阻力系数', globalDefault: '默认', accelSub: '决定入水加速快慢',
    waterHint: '水上极速 ∝ √(推力 ÷ 水阻)：推力决定加速快慢，水阻决定极速。水阻分两项，都写在 floats 块里：每个浮力球按 500 × floatVolumesCd × 截面积 × 速度² 受阻（Cd 默认 0.47，是阻力的大头），车体按 500 × hullWaterCoeff × 吃水深度 × 速度² 受阻（默认值写在 config/gameparams.blk）。想跑得快又不想入水猛冲，应当调低 floatVolumesCd，推力保持在 EFV 的 6 牛/千克左右；Cd 调得很低时车身起伏的阻尼也会变小。推力加到原版的数倍时，模型喷口节点的位置和朝向可能把车头压进水里；改「推力作用高度」会给每台推进器写显式的 intake / exhaust 坐标和水平向后的 exhaustDir，放到重心下方即可让车头保持水平或微微上翘。速度估算按 PT-76 实测的阻力占比（浮力球约 2/3、车体约 1/3）计算，仅供参考；有波浪的地图会更慢。',
  },
  en: {
    loading: 'Loading vehicle data...',
    noData: 'Could not read this vehicle\'s BLK data. Pick a path in "Full Vehicle BLK".',
    noCards: 'No quick-tuning items for this vehicle. Use "Common Vehicle Params" or "Full Vehicle BLK".',
    intro: 'Type the result you want; the panel derives the underlying parameters and previews every write. "Apply" puts the changes into the draft, then use "Save & Apply" at the bottom. Weapon edits are also written into the weapon copies carried by modifications (e.g. the set the game switches to when the smoke-grenade modification is installed).',
    apply: 'Apply', revert: 'Revert group', stock: 'Stock', willWrite: 'Will write', noChange: 'No changes',
    synced: 'also written to {n} modification weapon copies',
    applied: 'Added to the draft. Remember to click "Save & Apply".',
    reverted: 'Group reverted (not saved yet).',
    rounds: 'rds',
    mobTitle: 'Mobility · Gearbox Top Speed', topFwd: 'Forward', topRev: 'Reverse', pw: 'Power/weight',
    target: 'Target forward speed', method: 'Adjust via', mMain: 'Final drive ratio (engine unchanged)', mRpm: 'Engine max RPM',
    hp: 'Engine horsepower', lblMain: 'Final drive', lblRpm: 'Max RPM', lblHp: 'Horsepower', gearN: '', revShort: 'R',
    mobHint: 'Gearbox top speed = max RPM x drive sprocket circumference / total gear ratio: the speed cap at max RPM. Whether the vehicle reaches it also depends on power and terrain. Both methods scale every gear by the same factor.',
    ammoTitle: 'Ammo · ', ready: 'Ready rack', autoLoader: 'Autoloader', rack: 'Rack',
    slots: '{n} slots', slowLoad: 'loading x{n}', readyStat: 'Ready rounds', capStat: 'Rack capacity', bulletsStat: 'Total ammo',
    syncBullets: 'Set total ammo to rack capacity', replDelay: 'Delay before refilling', replTime: 'Refill time per round',
    lblBullets: 'Total ammo', lblReplDelay: 'Refill delay', lblReplTime: 'Refill time',
    ammoHint: 'Ready rounds are the sum of the ready-rack (or autoloader) slots. Capacity is spread evenly over the slots of a group, at least 1 round per slot. With total ammo equal to rack capacity every rack is filled.',
    multiWeapon: 'Several weapons share this trigger; set their ammo separately in "Common Vehicle Params".',
    wepTitle: 'Weapon · ', speedYaw: 'Traverse speed', speedPitch: 'Elevation speed', pitchMin: 'Min elevation', pitchMax: 'Max elevation',
    stab: 'Stabilizer speed limit', bullets: 'Ammo', fireRate: 'Rate of fire', reload: 'Reload time', rpmUnit: 'rpm',
    lblLimitsRow: 'Sector limit',
    ltFix: 'The per-sector limitsTable still has the stock range, so the current elevation range is not fully in effect; "Apply" fixes it as well.',
    bulletsMismatch: 'Note: total ammo {b} differs from rack capacity {c}; it is synced (if ticked) when a capacity changes.',
    limitLine: 'wpcost belt limit maxToRespawn ({n} belt types): {a} → {b} boxes of {c} rounds',
    countLine: 'wpcost purchasable belts maxCount ({n} belt types): {a} → {b}',
    limFix: 'Total ammo was changed but the per-belt limits in wpcost (maxToRespawn) are still stock, so the loadout cannot be filled and the game refuses to start with less than 20% of the total loaded; "Apply" scales them with the ammo.',
    limitHint: 'This weapon is loaded by the box: how many boxes of each belt it may carry is wpcost maxToRespawn (one box = bulletsCartridge rounds). It is scaled together with total ammo, and maxCount (purchasable belts) of paid belts is raised when it falls short.',
    wepHint: 'When the elevation range changes, limitsTable borders equal to the stock global limits follow; tighter sectors (e.g. over the engine deck) stay as they are.',
    sharedNote: 'Rate of fire and reload time live in the shared weapon file and affect every vehicle using that weapon.',
    waterTitle: 'Water · Water Jets', jetsStat: 'Jets', perMassStat: 'Thrust/mass', speedStat: 'Water speed estimate', speedStatSub: 'vs stock (drag ∝ speed²)',
    thrustEach: 'Thrust per jet', jetY: 'Thrust height (Y)', cogY: 'CoG', none: 'none',
    hullCoeff: 'Hull water drag', cdCoeff: 'Float volume Cd', globalDefault: 'default', accelSub: 'sets acceleration on water',
    waterHint: 'Top speed on water ∝ sqrt(thrust / drag): thrust sets acceleration, drag sets top speed. Both drag terms live in the floats block: every float volume gets 500 x floatVolumesCd x cross-section x speed² (Cd defaults to 0.47 and is the larger term), the hull gets 500 x hullWaterCoeff x draft x speed² (default in config/gameparams.blk). To go fast without a rocket launch, lower floatVolumesCd and keep thrust near the EFV\'s 6 N/kg; a very low Cd also damps bobbing less. At several times the stock thrust the model\'s exhaust node position/direction can push the bow under water; changing "Thrust height" writes explicit intake / exhaust points and a horizontal exhaustDir for every jet, and putting them below the centre of gravity keeps the bow level or slightly raised. The speed estimate uses drag shares measured on a PT-76 (float volumes ~2/3, hull ~1/3) and is only a guide; wavy maps are slower.',
  },
};

function tt(key, vars) {
  let s = (TUNE_TEXT[lang] && TUNE_TEXT[lang][key]) || TUNE_TEXT.zh[key] || key;
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

const WEAPON_PATH_RE = /^((?:modifications\/[^/]+\/effects\/)?)commonWeapons\/Weapon(?:\[\d+\])?$/;

/**
 * Index the Weapon blocks of a unit BLK. A modification copy is matched to the main weapon with
 * the same trigger + weapon BLK (k-th copy to k-th main for twin mounts), so an edit made on
 * commonWeapons/Weapon[i]/... can be mirrored to modifications/<mod>/effects/commonWeapons/...
 */
function buildWeaponIndex(params) {
  const blocks = new Map();
  for (const p of params) {
    const m = WEAPON_PATH_RE.exec(p.pathStr || '');
    if (!m) continue;
    let w = blocks.get(p.pathStr);
    if (!w) { w = { pathStr: p.pathStr, prefix: m[1], trigger: '', blk: '', copies: [] }; blocks.set(p.pathStr, w); }
    const nl = p.name.toLowerCase();
    if (nl === 'trigger') w.trigger = String(p.value || '');
    if (nl === 'blk') w.blk = String(p.value || '').replace(/\\/g, '/').toLowerCase();
  }
  const all = [...blocks.values()];
  const mains = all.filter((w) => !w.prefix);
  const keyOf = (w) => w.trigger.toLowerCase() + '|' + w.blk;
  const byPrefix = new Map();
  for (const w of all) {
    if (!w.prefix) continue;
    if (!byPrefix.has(w.prefix)) byPrefix.set(w.prefix, []);
    byPrefix.get(w.prefix).push(w);
  }
  const copyPaths = [];
  for (const list of byPrefix.values()) {
    const seen = new Map();
    for (const main of mains) {
      const k = keyOf(main);
      const nth = seen.get(k) || 0;
      seen.set(k, nth + 1);
      const match = list.filter((c) => keyOf(c) === k)[nth];
      if (match) { main.copies.push(match.pathStr); copyPaths.push(match.pathStr); }
    }
  }
  return {
    mains,
    isMirroredCopy(pathStr) {
      return copyPaths.some((c) => pathStr === c || pathStr.startsWith(c + '/'));
    },
    mirrorPaths(pathStr) {
      for (const main of mains) {
        if (pathStr === main.pathStr || pathStr.startsWith(main.pathStr + '/')) {
          const rest = pathStr.slice(main.pathStr.length);
          return main.copies.map((c) => c + rest);
        }
      }
      return [];
    },
  };
}

function makeTuneCtx(file) {
  const byKey = new Map();
  for (const p of file.params) byKey.set(paramKey(p.pathStr, p.name), p);
  return { file, byKey, ov: getOrCreateAcesFileMap(file.blkPath), weapons: buildWeaponIndex(file.params) };
}
function tStock(ctx, pathStr, name) { const p = ctx.byKey.get(paramKey(pathStr, name)); return p ? p.value : undefined; }
function tCur(ctx, pathStr, name) {
  const o = ctx.ov.get(paramKey(pathStr, name));
  return o ? o.value : tStock(ctx, pathStr, name);
}
function tNum(v) { const n = Number(v); return Number.isFinite(n) ? n : NaN; }
function roundTo(n, d) { const f = Math.pow(10, d); return Math.round(n * f) / f; }
function fmt(n, d) { return Number.isFinite(n) ? String(roundTo(n, d === undefined ? 2 : d)) : '-'; }
function fmtVal(v) {
  if (v === undefined) return tt('none');
  if (Array.isArray(v)) return '[' + v.map((x) => fmt(Number(x), 3)).join(', ') + ']';
  return typeof v === 'number' ? fmt(v, 4) : String(v);
}
function nearlyEqual(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => nearlyEqual(x, b[i]));
  return valuesEqual(a, b);
}
function tSet(ctx, pathStr, name, type, value) {
  const k = paramKey(pathStr, name);
  const p = ctx.byKey.get(k);
  if (p && nearlyEqual(value, p.value)) { ctx.ov.delete(k); return; }
  ctx.ov.set(k, { path: pathStr ? pathStr.split('/') : [], name, type: p ? p.type : type, value });
}
/** One change on the main weapon block plus the same change on every modification copy that has the parameter. */
function syncedChanges(ctx, pathStr, name, type, value, label) {
  const out = [{ ctx, pathStr, name, type, value, label }];
  for (const cp of ctx.weapons.mirrorPaths(pathStr)) {
    if (ctx.byKey.has(paramKey(cp, name))) out.push({ ctx, pathStr: cp, name, type, value, label, copy: true });
  }
  return out;
}
function changeKeys(changes) { return changes.map((c) => ({ ctx: c.ctx, pathStr: c.pathStr, name: c.name })); }
/**
 * Fields show rounded values (e.g. 400 rpm for shotFreq 6.667), so converting an untouched field back would
 * propose a write. Only a field the player edited may produce one; force lists every key (revert / keys).
 */
function editedFn(fields, st, force) {
  const init = {};
  for (const f of fields) init[f.key] = f.value;
  return (k) => Boolean(force) || (st[k] !== undefined && String(st[k]) !== String(init[k]));
}
function vehicleMassKg(ctx) {
  const MS = 'VehiclePhys/Mass';
  const takeOff = tNum(tCur(ctx, MS, 'TakeOff'));
  if (takeOff > 0) return takeOff;
  const empty = tNum(tCur(ctx, MS, 'Empty'));
  const fuel = tNum(tCur(ctx, MS, 'Fuel'));
  return empty > 0 ? empty + (fuel > 0 ? fuel : 0) : NaN;
}
function weaponLabel(w) {
  const trig = String(w.trigger || '');
  const name = (lang === 'zh' && TRIGGER_ZH[trig.toLowerCase()]) || trig;
  const blk = w.blk ? w.blk.split('/').pop().replace(/\.blk$/i, '') : '';
  return [name, blk].filter(Boolean).join(' · ');
}

// --- Card: gearbox top speed ------------------------------------------------
function mobilityCard(ctx) {
  const E = 'VehiclePhys/engine', M = 'VehiclePhys/mechanics', G = 'VehiclePhys/mechanics/gearRatios';
  const ratiosOf = (v) => (Array.isArray(v) ? v : [v]).map(Number).filter(Number.isFinite);
  const ratios = ratiosOf(tCur(ctx, G, 'ratio'));
  const fwd = ratios.filter((g) => g > 0).sort((a, b) => b - a);
  const rev = ratios.filter((g) => g < 0).map((g) => -g).sort((a, b) => b - a);
  const r = tNum(tCur(ctx, M, 'driveGearRadius'));
  const rpm = tNum(tCur(ctx, E, 'maxRPM'));
  const hasMain = tStock(ctx, M, 'mainGearRatio') !== undefined;
  const main = hasMain ? tNum(tCur(ctx, M, 'mainGearRatio')) : 1;
  const sideRaw = tCur(ctx, M, 'sideGearRatio');
  const side = sideRaw === undefined ? 1 : tNum(sideRaw);
  if (!(rpm > 0 && r > 0 && main > 0 && side > 0) || fwd.length === 0) return null;

  const speedAt = (rpmV, mainV, g) => rpmV * 2 * Math.PI * r * 0.06 / (mainV * side * g);
  const topF = speedAt(rpm, main, fwd[fwd.length - 1]);
  const topR = rev.length ? speedAt(rpm, main, rev[rev.length - 1]) : NaN;
  const stockFwd = ratiosOf(tStock(ctx, G, 'ratio')).filter((g) => g > 0).sort((a, b) => a - b);
  const stockMain = hasMain ? tNum(tStock(ctx, M, 'mainGearRatio')) : 1;
  const stockSide = tStock(ctx, M, 'sideGearRatio') === undefined ? 1 : tNum(tStock(ctx, M, 'sideGearRatio'));
  const stockTop = tNum(tStock(ctx, E, 'maxRPM')) * 2 * Math.PI * tNum(tStock(ctx, M, 'driveGearRadius')) * 0.06 / (stockMain * stockSide * stockFwd[0]);
  const hp = tNum(tCur(ctx, E, 'horsePowers'));
  const massT = vehicleMassKg(ctx) / 1000;

  const fields = [
    { key: 'target', label: tt('target'), unit: 'km/h', value: fmt(topF, 1), stock: fmt(stockTop, 1), step: 1, min: 1 },
    {
      key: 'method', label: tt('method'), type: 'select', value: hasMain ? 'main' : 'rpm',
      options: hasMain ? [['main', tt('mMain')], ['rpm', tt('mRpm')]] : [['rpm', tt('mRpm')]],
    },
  ];
  if (Number.isFinite(hp)) fields.push({ key: 'hp', label: tt('hp'), unit: 'hp', value: fmt(hp, 1), stock: fmt(tNum(tStock(ctx, E, 'horsePowers')), 1), step: 10, min: 1 });

  return {
    id: 'mobility',
    title: tt('mobTitle'),
    sub: fwd.length + ' / ' + rev.length + ' ' + (lang === 'zh' ? '前进/倒车挡' : 'fwd/rev gears'),
    stats: [
      [tt('topFwd'), fmt(topF, 1) + ' km/h', tt('stock') + ' ' + fmt(stockTop, 1)],
      [tt('topRev'), fmt(topR, 1) + ' km/h', ''],
      [tt('pw'), Number.isFinite(hp) && massT > 0 ? fmt(hp / massT, 1) + ' hp/t' : '-', Number.isFinite(massT) ? fmt(massT, 1) + ' t' : ''],
    ],
    fields,
    keys: [{ ctx, pathStr: M, name: 'mainGearRatio' }, { ctx, pathStr: E, name: 'maxRPM' }, { ctx, pathStr: E, name: 'horsePowers' }],
    hint: tt('mobHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      const target = tNum(st.target);
      let newRpm = rpm, newMain = main;
      if (edited('target') && target > 0 && Math.abs(target - topF) >= 0.05) {
        if (st.method === 'rpm' || !hasMain) {
          newRpm = roundTo(rpm * target / topF, 1);
          changes.push({ ctx, pathStr: E, name: 'maxRPM', type: 'real', value: newRpm, label: tt('lblRpm') + ' maxRPM' });
        } else {
          newMain = roundTo(main * topF / target, 4);
          changes.push({ ctx, pathStr: M, name: 'mainGearRatio', type: 'real', value: newMain, label: tt('lblMain') + ' mainGearRatio' });
        }
      }
      const newHp = tNum(st.hp);
      if (edited('hp') && newHp > 0 && Number.isFinite(hp) && !nearlyEqual(newHp, hp)) {
        changes.push({ ctx, pathStr: E, name: 'horsePowers', type: 'real', value: newHp, label: tt('lblHp') + ' horsePowers' });
      }
      const moved = newRpm !== rpm || newMain !== main;
      const cell = (label, g) => {
        const before = fmt(speedAt(rpm, main, g), 1);
        return '<span>' + esc(label) + ' ' + before + (moved ? ' → <em>' + fmt(speedAt(newRpm, newMain, g), 1) + '</em>' : '') + '</span>';
      };
      const gears = fwd.map((g, i) => cell((i + 1) + tt('gearN'), g));
      if (rev.length) gears.push(cell(tt('revShort'), rev[rev.length - 1]));
      return { changes, extra: '<div class="gear-row">' + gears.join('') + '</div>' };
    },
  };
}

// --- wpcost bullet-set limits ---------------------------------------------------
// The loadout screen (gui.vromfs.bin scripts/weaponry/unitBulletsGroup.nut) caps every bullet group at
// min(ceil(bullets / bulletsCartridge), purchased belts, wpcost modifications/<set>/maxToRespawn) boxes,
// and unitBulletsManager.nut checkBulletsCountReady refuses to start the battle when less than 20% of the
// total is loaded. Raising bullets alone therefore leaves e.g. the BTR-90's 2A42 belts at one 250-round
// box each, so these limits are scaled together with the ammo.
let tuneWpcost = null;

function makeWpcostCtx() {
  if (!tuneWpcost || !currentDetail || tuneWpcost.id !== currentDetail.id) return null;
  const byKey = new Map();
  for (const p of tuneWpcost.file.params) byKey.set(paramKey(p.pathStr, p.name), p);
  return { file: tuneWpcost.file, byKey, ov: draftWpcostRaw, weapons: { mains: [], mirrorPaths: () => [] } };
}

/** wpcost modifications that limit a weapon's bullet sets (their names match bullet-set blocks of the weapon BLK). */
function bulletLimitInfo(ctx, wpctx, weapon, wctx) {
  if (!wpctx || !wctx || !weapon) return null;
  const setNames = new Set();
  for (const p of wctx.file.params) {
    const seg = (p.pathStr || '').split('/')[0];
    if (seg) setNames.add(seg.toLowerCase());
  }
  const sets = [];
  for (const p of wpctx.file.params) {
    if (p.name !== 'maxToRespawn' || !(Number(p.value) > 0)) continue;
    const m = /^modifications\/([^/]+)$/.exec(p.pathStr || '');
    if (m && setNames.has(m[1].toLowerCase())) sets.push(p.pathStr);
  }
  if (sets.length === 0) return null;
  // Steps of the loadout slider: the Weapon block may override the weapon file's bulletsCartridge
  const unitCart = tNum(tCur(ctx, weapon.pathStr, 'bulletsCartridge'));
  const fileCart = tNum(tCur(wctx, '', 'bulletsCartridge'));
  const cart = unitCart > 0 ? unitCart : fileCart > 0 ? fileCart : 1;
  return { wpctx, sets, cart };
}

function bulletLimitKeys(info) {
  const keys = [];
  if (!info) return keys;
  for (const s of info.sets) {
    keys.push({ ctx: info.wpctx, pathStr: s, name: 'maxToRespawn' });
    if (tStock(info.wpctx, s, 'maxCount') !== undefined) keys.push({ ctx: info.wpctx, pathStr: s, name: 'maxCount' });
  }
  return keys;
}

/** Scale maxToRespawn by the change in boxes and keep maxCount (belts that can be bought) at least as large. */
function bulletLimitChanges(info, stockBullets, bullets) {
  const out = { changes: [], lines: [], outdated: false };
  if (!info || !(stockBullets > 0) || !(bullets > 0)) return out;
  const { wpctx, sets, cart } = info;
  const stockSteps = Math.max(1, Math.ceil(stockBullets / cart));
  const steps = Math.max(1, Math.ceil(bullets / cart));
  let nMax = 0, nCount = 0, maxFrom, maxTo, countFrom, countTo;
  for (const s of sets) {
    const stockMax = tNum(tStock(wpctx, s, 'maxToRespawn'));
    const want = Math.max(1, Math.ceil(stockMax * steps / stockSteps - 1e-9));
    const cur = tNum(tCur(wpctx, s, 'maxToRespawn'));
    out.changes.push({ ctx: wpctx, pathStr: s, name: 'maxToRespawn', type: 'int', value: want, silent: true });
    if (cur !== want) { if (nMax++ === 0) { maxFrom = cur; maxTo = want; } }
    const stockCount = tNum(tStock(wpctx, s, 'maxCount'));
    if (stockCount > 0) {
      const wantCount = Math.max(stockCount, want);
      const curCount = tNum(tCur(wpctx, s, 'maxCount'));
      out.changes.push({ ctx: wpctx, pathStr: s, name: 'maxCount', type: 'int', value: wantCount, silent: true });
      if (curCount !== wantCount) { if (nCount++ === 0) { countFrom = curCount; countTo = wantCount; } }
    }
  }
  if (nMax) out.lines.push(tt('limitLine', { n: nMax, a: maxFrom, b: maxTo, c: cart }));
  if (nCount) out.lines.push(tt('countLine', { n: nCount, a: countFrom, b: countTo }));
  out.outdated = nMax + nCount > 0;
  return out;
}

// --- Card: ammo racks / ready rack ------------------------------------------
function ammoCards(ctx, weaponCtxByBlk, wpctx) {
  const RE = /^(ammoStowages\/[^/]+)\/(shells(?:\[(\d+)\])?)\/([^/]+)$/;
  const stows = new Map();
  for (const p of ctx.file.params) {
    if (p.name !== 'count' || (p.type !== 'int' && p.type !== 'real')) continue;
    const m = RE.exec(p.pathStr || '');
    if (!m) continue;
    const S = m[1];
    const G = S + '/' + m[2];
    if (!stows.has(S)) stows.set(S, new Map());
    const groups = stows.get(S);
    if (!groups.has(G)) groups.set(G, { path: G, step: m[2], index: Number(m[3] || 0), slots: [] });
    groups.get(G).slots.push({ pathStr: p.pathStr, type: p.type });
  }

  const cards = [];
  for (const [S, groupMap] of stows) {
    const groups = [...groupMap.values()].sort((a, b) => a.index - b.index);
    const trigger = String(tCur(ctx, S, 'weaponTrigger') || '');
    const mains = ctx.weapons.mains.filter((w) => trigger && w.trigger.toLowerCase() === trigger.toLowerCase());
    const weapon = mains.length === 1 && tStock(ctx, mains[0].pathStr, 'bullets') !== undefined ? mains[0] : null;
    let rackNo = 0;
    for (const g of groups) {
      g.auto = tCur(ctx, g.path, 'autoLoad') === true;
      g.first = tCur(ctx, g.path, 'firstStage') === true;
      g.ready = g.auto || g.first;
      g.mult = tNum(tCur(ctx, g.path, 'reloadTimeMult'));
      g.cur = g.slots.reduce((acc, s) => acc + (tNum(tCur(ctx, s.pathStr, 'count')) || 0), 0);
      g.stock = g.slots.reduce((acc, s) => acc + (tNum(tStock(ctx, s.pathStr, 'count')) || 0), 0);
      g.label = g.auto ? tt('autoLoader') : g.first ? tt('ready') : tt('rack') + ' ' + (++rackNo);
    }
    const hasReady = groups.some((g) => g.ready);
    const readyNow = groups.filter((g) => g.ready).reduce((acc, g) => acc + g.cur, 0);
    const capNow = groups.reduce((acc, g) => acc + g.cur, 0);
    const bulletsNow = weapon ? tNum(tCur(ctx, weapon.pathStr, 'bullets')) : NaN;
    const bulletsStock = weapon ? tNum(tStock(ctx, weapon.pathStr, 'bullets')) : NaN;
    const limits = weapon ? bulletLimitInfo(ctx, wpctx, weapon, weapon.blk ? weaponCtxByBlk.get(weapon.blk) : null) : null;

    const fields = groups.map((g, i) => ({
      key: 'cap' + i,
      label: g.label + ' · ' + g.step,
      unit: tt('rounds'),
      value: String(g.cur),
      stock: String(g.stock) + ' · ' + tt('slots', { n: g.slots.length }) + (g.mult > 1 ? ' · ' + tt('slowLoad', { n: fmt(g.mult, 2) }) : ''),
      step: 1,
      min: g.slots.length,
    }));
    if (weapon) fields.push({ key: 'sync', label: tt('syncBullets'), type: 'check', value: true });
    const replNames = hasReady ? [['replenishmentDelay', 'replDelay', 'lblReplDelay'], ['replenishmentTime', 'replTime', 'lblReplTime']]
      .filter(([n]) => tStock(ctx, S, n) !== undefined) : [];
    for (const [n, labelKey] of replNames) {
      fields.push({ key: n, label: tt(labelKey), unit: 's', value: fmt(tNum(tCur(ctx, S, n)), 3), stock: fmt(tNum(tStock(ctx, S, n)), 3), step: 0.1, min: 0 });
    }

    const keys = [];
    for (const g of groups) for (const s of g.slots) keys.push({ ctx, pathStr: s.pathStr, name: 'count' });
    if (weapon) keys.push(...changeKeys(syncedChanges(ctx, weapon.pathStr, 'bullets', 'int', 0, '')));
    for (const [n] of replNames) keys.push({ ctx, pathStr: S, name: n });
    keys.push(...bulletLimitKeys(limits));

    const stats = [];
    if (hasReady) stats.push([tt('readyStat'), String(readyNow), '']);
    stats.push([tt('capStat'), String(capNow), '']);
    if (weapon) stats.push([tt('bulletsStat'), fmt(bulletsNow, 0), '']);

    cards.push({
      id: 'ammo:' + S,
      title: tt('ammoTitle') + (weapon ? weaponLabel(weapon) : trigger || S.split('/').pop()),
      sub: S,
      stats,
      fields,
      keys,
      hint: tt('ammoHint') + (mains.length > 1 ? ' ' + tt('multiWeapon') : '') + (limits ? ' ' + tt('limitHint') : ''),
      compute(st) {
        const changes = [];
        const lines = [];
        const notes = [];
        let total = 0;
        let finalBullets = bulletsNow;
        groups.forEach((g, i) => {
          let target = Math.round(tNum(st['cap' + i]));
          if (!Number.isFinite(target)) target = g.cur;
          target = Math.max(g.slots.length, target);
          total += target;
          if (target === g.cur) return;
          const n = g.slots.length;
          const base = Math.floor(target / n);
          const extra = target % n;
          g.slots.forEach((s, j) => {
            changes.push({ ctx, pathStr: s.pathStr, name: 'count', type: s.type, value: base + (j < extra ? 1 : 0), silent: true });
          });
          lines.push(g.label + ' ' + g.step + ': ' + g.cur + ' → ' + target + '  (' + n + ' × ' + base + (extra ? '~' + (base + 1) : '') + ')');
        });
        // Only follow the capacity when the player actually changed it, so opening the card never proposes writes
        if (weapon && st.sync && total !== capNow) {
          changes.push(...syncedChanges(ctx, weapon.pathStr, 'bullets', 'int', total, tt('lblBullets') + ' bullets'));
          finalBullets = total;
        } else if (weapon && Number.isFinite(bulletsNow) && bulletsNow !== capNow) {
          notes.push(tt('bulletsMismatch', { b: bulletsNow, c: capNow }));
        }
        if (limits) {
          const lim = bulletLimitChanges(limits, bulletsStock, finalBullets);
          changes.push(...lim.changes);
          lines.push(...lim.lines);
          // An earlier bullets edit (here or in another tab) left the wpcost limits behind
          if (lim.outdated && finalBullets === bulletsNow) notes.push(tt('limFix'));
        }
        const edited = editedFn(fields, st);
        for (const [n, , lblKey] of replNames) {
          const v = tNum(st[n]);
          if (edited(n) && v >= 0) changes.push({ ctx, pathStr: S, name: n, type: 'real', value: v, label: tt(lblKey) + ' ' + n });
        }
        return { changes, lines, notes };
      },
    });
  }
  return cards;
}

// --- Card: per-weapon turret, stabilizer, ammo and rate of fire ---------------
function weaponCards(ctx, weaponCtxByBlk, stowageTriggers, wpctx) {
  const cards = [];
  for (const w of ctx.weapons.mains) {
    // dummy_weapon entries only drive commander sights / optics, there is nothing to tune
    if (/dummy/.test(w.blk)) continue;
    const P = w.pathStr;
    const has = (path, name) => tStock(ctx, path, name) !== undefined;
    const yawLim = tStock(ctx, P + '/limits', 'yaw');
    const pitchStock = tStock(ctx, P + '/limits', 'pitch');
    const fixed = Array.isArray(yawLim) && Array.isArray(pitchStock)
      && yawLim.every((x) => Number(x) === 0) && pitchStock.every((x) => Number(x) === 0);
    const fields = [];
    if (!fixed && has(P, 'speedYaw')) fields.push({ key: 'speedYaw', label: tt('speedYaw'), unit: '°/s', value: fmt(tNum(tCur(ctx, P, 'speedYaw')), 2), stock: fmt(tNum(tStock(ctx, P, 'speedYaw')), 2), step: 1, min: 0 });
    if (!fixed && has(P, 'speedPitch')) fields.push({ key: 'speedPitch', label: tt('speedPitch'), unit: '°/s', value: fmt(tNum(tCur(ctx, P, 'speedPitch')), 2), stock: fmt(tNum(tStock(ctx, P, 'speedPitch')), 2), step: 1, min: 0 });
    const pitchCur = tCur(ctx, P + '/limits', 'pitch');
    const hasPitch = !fixed && Array.isArray(pitchCur) && pitchCur.length === 2;
    if (hasPitch) {
      fields.push({ key: 'pitchMin', label: tt('pitchMin'), unit: '°', value: fmt(Number(pitchCur[0]), 2), stock: fmt(Number(pitchStock[0]), 2), step: 1 });
      fields.push({ key: 'pitchMax', label: tt('pitchMax'), unit: '°', value: fmt(Number(pitchCur[1]), 2), stock: fmt(Number(pitchStock[1]), 2), step: 1 });
    }
    const SB = P + '/gunStabilizer';
    const stabNames = ['horizontalSpeedLimitKPH', 'verticalSpeedLimitKPH'].filter((n) => has(SB, n));
    if (stabNames.length) fields.push({ key: 'stab', label: tt('stab'), unit: 'km/h', value: fmt(tNum(tCur(ctx, SB, stabNames[0])), 1), stock: fmt(tNum(tStock(ctx, SB, stabNames[0])), 1), step: 5, min: 0 });
    const ownBullets = !stowageTriggers.has(w.trigger.toLowerCase()) && has(P, 'bullets');
    if (ownBullets) fields.push({ key: 'bullets', label: tt('bullets'), unit: tt('rounds'), value: fmt(tNum(tCur(ctx, P, 'bullets')), 0), stock: fmt(tNum(tStock(ctx, P, 'bullets')), 0), step: 1, min: 0 });
    const wctx = w.blk ? weaponCtxByBlk.get(w.blk) : null;
    const limits = ownBullets ? bulletLimitInfo(ctx, wpctx, w, wctx) : null;
    let rateKind = '';
    if (wctx && tStock(wctx, '', 'shotFreq') !== undefined) rateKind = 'shotFreq';
    else if (wctx && tStock(wctx, '', 'reloadTime') !== undefined) rateKind = 'reloadTime';
    if (rateKind === 'shotFreq') fields.push({ key: 'rate', label: tt('fireRate'), unit: tt('rpmUnit'), value: fmt(tNum(tCur(wctx, '', 'shotFreq')) * 60, 1), stock: fmt(tNum(tStock(wctx, '', 'shotFreq')) * 60, 1), step: 10, min: 1 });
    if (rateKind === 'reloadTime') fields.push({ key: 'rate', label: tt('reload'), unit: 's', value: fmt(tNum(tCur(wctx, '', 'reloadTime')), 3), stock: fmt(tNum(tStock(wctx, '', 'reloadTime')), 3), step: 0.1, min: 0.01 });
    if (fields.length === 0) continue;

    const LT = P + '/limitsTable';
    const ltRows = hasPitch ? ctx.file.params.filter((p) => p.pathStr === LT && Array.isArray(p.value) && p.value.length === 4) : [];

    const compute = (st, force) => {
      const changes = [];
      const lines = [];
      const notes = [];
      const num = (k) => tNum(st[k]);
      const edited = editedFn(fields, st, force);
      const hasField = (k) => fields.some((f) => f.key === k);
      if (hasField('speedYaw') && edited('speedYaw') && num('speedYaw') >= 0) changes.push(...syncedChanges(ctx, P, 'speedYaw', 'real', num('speedYaw'), tt('speedYaw') + ' speedYaw'));
      if (hasField('speedPitch') && edited('speedPitch') && num('speedPitch') >= 0) changes.push(...syncedChanges(ctx, P, 'speedPitch', 'real', num('speedPitch'), tt('speedPitch') + ' speedPitch'));
      // Untouched pitch fields keep the exact current values, so the limitsTable check below still runs on open
      const lo = hasPitch && edited('pitchMin') ? num('pitchMin') : hasPitch ? Number(pitchCur[0]) : NaN;
      const hi = hasPitch && edited('pitchMax') ? num('pitchMax') : hasPitch ? Number(pitchCur[1]) : NaN;
      if (hasPitch && Number.isFinite(lo) && Number.isFinite(hi) && lo < hi) {
        changes.push(...syncedChanges(ctx, P + '/limits', 'pitch', 'point2', [lo, hi], tt('pitchMin') + '/' + tt('pitchMax') + ' limits/pitch'));
        let rowsOutdated = false;
        for (const row of ltRows) {
          const cur = (tCur(ctx, LT, row.name) || row.value).map(Number);
          const next = [cur[0], cur[1],
            Number(row.value[2]) === Number(pitchStock[0]) ? lo : cur[2],
            Number(row.value[3]) === Number(pitchStock[1]) ? hi : cur[3]];
          if (!nearlyEqual(next, cur)) rowsOutdated = true;
          changes.push(...syncedChanges(ctx, LT, row.name, 'point4', next, tt('lblLimitsRow') + ' ' + row.name));
        }
        // An older edit changed limits/pitch but left limitsTable at stock: say why rows show up unasked
        const untouched = nearlyEqual(lo, Number(pitchCur[0])) && nearlyEqual(hi, Number(pitchCur[1]));
        if (untouched && rowsOutdated) notes.push(tt('ltFix'));
      }
      if (stabNames.length && edited('stab') && num('stab') >= 0) for (const n of stabNames) changes.push(...syncedChanges(ctx, SB, n, 'real', num('stab'), tt('stab') + ' ' + n));
      const bulletsEdited = ownBullets && edited('bullets') && num('bullets') >= 0;
      if (bulletsEdited) changes.push(...syncedChanges(ctx, P, 'bullets', 'int', Math.round(num('bullets')), tt('bullets') + ' bullets'));
      if (limits) {
        const bulletsNow = tNum(tCur(ctx, P, 'bullets'));
        const finalBullets = bulletsEdited ? Math.round(num('bullets')) : bulletsNow;
        const lim = bulletLimitChanges(limits, tNum(tStock(ctx, P, 'bullets')), finalBullets);
        changes.push(...lim.changes);
        lines.push(...lim.lines);
        if (lim.outdated && finalBullets === bulletsNow) notes.push(tt('limFix'));
      }
      if (rateKind === 'shotFreq' && edited('rate') && num('rate') > 0) changes.push({ ctx: wctx, pathStr: '', name: 'shotFreq', type: 'real', value: roundTo(num('rate') / 60, 4), label: tt('fireRate') + ' shotFreq (' + fmt(num('rate'), 1) + ' ' + tt('rpmUnit') + ')' });
      if (rateKind === 'reloadTime' && edited('rate') && num('rate') > 0) changes.push({ ctx: wctx, pathStr: '', name: 'reloadTime', type: 'real', value: num('rate'), label: tt('reload') + ' reloadTime' });
      return { changes, lines, notes };
    };

    const allState = {};
    for (const f of fields) allState[f.key] = f.value;
    const keys = changeKeys(compute(allState, true).changes);
    const stats = [];
    if (has(P, 'speedYaw') && !fixed) stats.push([tt('speedYaw'), fmt(tNum(tCur(ctx, P, 'speedYaw')), 1) + ' °/s', '']);
    if (rateKind === 'shotFreq') stats.push([tt('fireRate'), fmt(tNum(tCur(wctx, '', 'shotFreq')) * 60, 0) + ' ' + tt('rpmUnit'), '']);
    if (rateKind === 'reloadTime') stats.push([tt('reload'), fmt(tNum(tCur(wctx, '', 'reloadTime')), 2) + ' s', '']);

    cards.push({
      id: 'weapon:' + P,
      title: tt('wepTitle') + weaponLabel(w),
      sub: P,
      stats,
      fields,
      keys,
      hint: [hasPitch && ltRows.length ? tt('wepHint') : '', rateKind ? tt('sharedNote') : '', limits ? tt('limitHint') : ''].filter(Boolean).join(' '),
      compute,
    });
  }
  return cards;
}

// --- Card: amphibious water jets ----------------------------------------------
function waterCard(ctx, gameDefaults) {
  const F = 'VehiclePhys/floats';
  const jets = ctx.file.params.filter((p) => p.name === 'thrust' && /^VehiclePhys\/floats\/waterJet(?:\[\d+\])?$/.test(p.pathStr));
  if (jets.length === 0) return null;
  const thrusts = jets.map((j) => tNum(tCur(ctx, j.pathStr, 'thrust')));
  const total = thrusts.reduce((a, b) => a + b, 0);
  const stockTotal = jets.reduce((a, j) => a + tNum(tStock(ctx, j.pathStr, 'thrust')), 0);
  // Water drag terms the 2.61 client reads from the floats block:
  // - float volumes: 500 * floatVolumesCd * cross-section * v^2 per sphere, Cd defaults to 0.47 (hard-coded sphere Cd)
  // - hull: 500 * hullWaterCoeff * draft * v^2, default defaultHullWaterCoeff from config/gameparams.blk
  // (trackWaterCoeff only applies when waterClearance > 0, which no vehicle sets, so it is not offered here)
  // Shares at stock values measured on a PT-76: spheres ~2/3, hull ~1/3 of the total drag.
  const coeffs = [
    ['floatVolumesCd', 0.47, 'cdCoeff', 0.675],
    ['hullWaterCoeff', tNum((gameDefaults || {}).defaultHullWaterCoeff), 'hullCoeff', 0.325],
  ].map(([name, def, labelKey, share]) => {
    const stockRaw = tStock(ctx, F, name);
    const curRaw = tCur(ctx, F, name);
    return {
      name, labelKey, def, share,
      stock: stockRaw === undefined ? def : tNum(stockRaw),
      cur: curRaw === undefined ? def : tNum(curRaw),
      stockText: stockRaw === undefined ? (Number.isFinite(def) ? fmt(def, 3) + ' (' + tt('globalDefault') + ')' : tt('none')) : fmt(tNum(stockRaw), 3),
    };
  });
  // Total drag relative to stock, weighting each term by its measured share
  const dragRatio = (vals) => {
    let sum = 0, weight = 0;
    coeffs.forEach((c, i) => {
      if (c.stock > 0 && Number.isFinite(vals[i])) { sum += c.share * vals[i] / c.stock; weight += c.share; }
    });
    return weight > 0 ? sum / weight : 1;
  };
  const massKg = vehicleMassKg(ctx);
  const cog = tCur(ctx, 'VehiclePhys/Mass', 'CenterOfGravity');
  const cogY = Array.isArray(cog) ? Number(cog[1]) : NaN;
  const intakeOf = (j, cur) => { const v = cur ? tCur(ctx, j.pathStr, 'intake') : tStock(ctx, j.pathStr, 'intake'); return Array.isArray(v) && v.length === 3 ? v.map(Number) : null; };
  const hasIntake = jets.every((j) => intakeOf(j, true));
  // Water drag grows roughly with speed squared: speed ∝ sqrt(thrust / drag)
  const speedFactor = (t, ratio) => (stockTotal > 0 && ratio > 0 ? Math.sqrt(t / stockTotal / ratio) : NaN);
  const curRatio = dragRatio(coeffs.map((c) => c.cur));
  const keys = coeffs.map((c) => ({ ctx, pathStr: F, name: c.name }));
  for (const j of jets) for (const n of ['thrust', 'intake', 'exhaust', 'exhaustDir']) keys.push({ ctx, pathStr: j.pathStr, name: n });

  const fields = [
    { key: 'thrust', label: tt('thrustEach'), unit: 'N', value: fmt(thrusts[0], 0), stock: fmt(tNum(tStock(ctx, jets[0].pathStr, 'thrust')), 0), step: 1000, min: 0 },
  ];
  coeffs.forEach((c, i) => {
    fields.push({ key: 'coef' + i, label: tt(c.labelKey) + ' ' + c.name, unit: '', value: Number.isFinite(c.cur) ? fmt(c.cur, 4) : '', stock: c.stockText, step: 0.05, min: 0 });
  });
  if (hasIntake) {
    fields.push({
      key: 'jetY', label: tt('jetY'), unit: 'm', value: fmt(intakeOf(jets[0], true)[1], 3), step: 0.1,
      stock: fmt(intakeOf(jets[0], false)[1], 3) + (Number.isFinite(cogY) ? ' · ' + tt('cogY') + ' ' + fmt(cogY, 3) : ''),
    });
  }
  return {
    id: 'water',
    title: tt('waterTitle'),
    sub: F,
    stats: [
      [tt('jetsStat'), jets.length + ' × ' + fmt(thrusts[0], 0) + ' N', tt('stock') + ' ' + fmt(tNum(tStock(ctx, jets[0].pathStr, 'thrust')), 0)],
      [tt('perMassStat'), massKg > 0 ? fmt(total / massKg, 2) + ' N/kg' : '-', tt('accelSub')],
      [tt('speedStat'), '×' + fmt(speedFactor(total, curRatio), 2), tt('speedStatSub')],
    ],
    fields,
    keys,
    hint: tt('waterHint'),
    compute(st) {
      const changes = [];
      const lines = [];
      const edited = editedFn(fields, st);
      const thrust = tNum(st.thrust);
      let newTotal = total;
      if (edited('thrust') && thrust >= 0) {
        newTotal = thrust * jets.length;
        for (const j of jets) changes.push({ ctx, pathStr: j.pathStr, name: 'thrust', type: 'real', value: thrust, label: tt('thrustEach') + ' ' + j.pathStr.split('/').pop() });
      }
      const y = tNum(st.jetY);
      if (hasIntake && edited('jetY') && Number.isFinite(y) && !nearlyEqual(y, intakeOf(jets[0], true)[1])) {
        for (const j of jets) {
          const inl = intakeOf(j, true);
          const ex = tCur(ctx, j.pathStr, 'exhaust');
          const exXZ = Array.isArray(ex) && ex.length === 3 ? [Number(ex[0]), Number(ex[2])] : [inl[0], inl[2]];
          const tag = ' ' + j.pathStr.split('/').pop();
          changes.push({ ctx, pathStr: j.pathStr, name: 'intake', type: 'point3', value: [inl[0], y, inl[2]], label: 'intake' + tag });
          changes.push({ ctx, pathStr: j.pathStr, name: 'exhaust', type: 'point3', value: [exXZ[0], y, exXZ[1]], label: 'exhaust' + tag });
          if (tCur(ctx, j.pathStr, 'exhaustDir') === undefined) {
            changes.push({ ctx, pathStr: j.pathStr, name: 'exhaustDir', type: 'point3', value: [-1, 0, 0], label: 'exhaustDir' + tag });
          }
        }
      }
      const newVals = coeffs.map((c, i) => {
        const v = tNum(st['coef' + i]);
        if (!edited('coef' + i) || !(v >= 0)) return c.cur;
        if (!nearlyEqual(v, c.cur)) {
          const fromText = tCur(ctx, F, c.name) === undefined ? fmt(c.def, 4) + ' (' + tt('globalDefault') + ')' : undefined;
          changes.push({ ctx, pathStr: F, name: c.name, type: 'real', value: v, label: tt(c.labelKey) + ' ' + c.name, fromText });
        }
        return v;
      });
      const newRatio = dragRatio(newVals);
      if (newTotal !== total && massKg > 0) lines.push(tt('perMassStat') + ': ' + fmt(total / massKg, 2) + ' → ' + fmt(newTotal / massKg, 2) + ' N/kg');
      if (newTotal !== total || !nearlyEqual(newRatio, curRatio)) {
        lines.push(tt('speedStat') + ': ×' + fmt(speedFactor(total, curRatio), 2) + ' → ×' + fmt(speedFactor(newTotal, newRatio), 2));
      }
      return { changes, lines };
    },
  };
}

// --- View ------------------------------------------------------------------------
let tuneCards = [];
const tuneState = new Map();

function tuneStateFor(card) {
  if (!tuneState.has(card.id)) {
    const st = {};
    for (const f of card.fields) st[f.key] = f.value;
    tuneState.set(card.id, st);
  }
  return tuneState.get(card.id);
}

function effectiveTuneChanges(changes) {
  return changes.filter((c) => {
    const cur = tCur(c.ctx, c.pathStr, c.name);
    if (c.unset) return c.ctx.ov.has(paramKey(c.pathStr, c.name));
    return cur === undefined || !nearlyEqual(c.value, cur);
  });
}

function tunePreviewHtml(card) {
  const res = card.compute(tuneStateFor(card));
  const eff = effectiveTuneChanges(res.changes);
  const lines = [...(res.lines || [])];
  for (const c of eff) {
    if (c.silent || c.copy) continue;
    lines.push(c.label + ': ' + (c.fromText || fmtVal(tCur(c.ctx, c.pathStr, c.name))) + ' → ' + (c.unset ? tt('none') : fmtVal(c.value)));
  }
  const copies = eff.filter((c) => c.copy).length;
  let html = lines.length
    ? '<div class="pv-title">' + esc(tt('willWrite')) + '</div>' + lines.map((l) => '<div>' + esc(l) + '</div>').join('')
    : '<div class="pv-none">' + esc(tt('noChange')) + '</div>';
  if (copies && lines.length) html += '<div class="pv-sync">' + esc(tt('synced', { n: copies })) + '</div>';
  for (const note of res.notes || []) html += '<div class="pv-note">' + esc(note) + '</div>';
  if (res.extra) html += res.extra;
  return { html, count: eff.length };
}

function renderTuneField(ci, f, st) {
  const v = st[f.key];
  const attrs = ' data-tc="' + ci + '" data-tk="' + esc(f.key) + '"';
  let input;
  if (f.type === 'select') {
    input = '<select' + attrs + '>' + f.options.map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  } else if (f.type === 'check') {
    input = '<input type="checkbox"' + attrs + (v ? ' checked' : '') + '>';
  } else {
    input = '<input class="mono" type="number" step="' + (f.step === undefined ? 'any' : f.step) + '"'
      + (f.min !== undefined ? ' min="' + f.min + '"' : '') + attrs + ' value="' + esc(v === undefined ? '' : v) + '"'
      + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + '>';
  }
  return '<label class="tune-field' + (f.type === 'check' ? ' check' : '') + '">'
    + '<span class="tf-label">' + esc(f.label) + '</span>' + input + '<span class="tf-unit">' + esc(f.unit || '') + '</span>'
    + (f.stock !== undefined ? '<span class="tf-stock mono">' + esc(tt('stock') + ' ' + f.stock) + '</span>' : '')
    + '</label>';
}

function renderTuningView() {
  const container = document.getElementById('tuningContainer');
  if (!container || !currentDetail) return;
  if (!commonBundle) { container.innerHTML = '<div class="section muted-center">' + esc(tt('loading')) + '</div>'; return; }
  const files = commonBundle.ok ? (commonBundle.files || []) : [];
  const unitFile = files.find((f) => !/\/weapons\//i.test(f.blkPath) && !/\/flightmodels\/fm\//i.test(f.blkPath));
  if (!unitFile) { container.innerHTML = '<div class="section muted-center">' + esc(tt('noData')) + '</div>'; return; }

  const ctx = makeTuneCtx(unitFile);
  const weaponCtxByBlk = new Map();
  for (const f of files) if (/\/weapons\//i.test(f.blkPath)) weaponCtxByBlk.set(f.blkPath.toLowerCase(), makeTuneCtx(f));
  const stowageTriggers = new Set(ctx.file.params
    .filter((p) => p.name === 'weaponTrigger' && /^ammoStowages\/[^/]+$/.test(p.pathStr))
    .map((p) => String(p.value).toLowerCase()));

  const wpctx = makeWpcostCtx();
  tuneCards = [
    mobilityCard(ctx),
    ...ammoCards(ctx, weaponCtxByBlk, wpctx),
    ...weaponCards(ctx, weaponCtxByBlk, stowageTriggers, wpctx),
    waterCard(ctx, commonBundle.gameDefaults),
  ].filter(Boolean);
  if (tuneCards.length === 0) { container.innerHTML = '<div class="section muted-center">' + esc(tt('noCards')) + '</div>'; return; }

  let html = '<p class="tune-intro">' + esc(tt('intro')) + '</p><div class="tune-grid">';
  tuneCards.forEach((card, ci) => {
    const st = tuneStateFor(card);
    const changed = card.keys.some((k) => k.ctx.ov.has(paramKey(k.pathStr, k.name)));
    const pv = tunePreviewHtml(card);
    html += '<section class="tune-card' + (changed ? ' changed' : '') + '">'
      + '<div class="tune-head"><span class="tune-title">' + esc(card.title) + '</span><span class="tune-sub mono">' + esc(card.sub || '') + '</span></div>'
      + (card.stats.length ? '<div class="tune-stats">' + card.stats.map((s) => '<div class="tune-stat"><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b>' + (s[2] ? '<small>' + esc(s[2]) + '</small>' : '') + '</div>').join('') + '</div>' : '')
      + '<div class="tune-fields">' + card.fields.map((f) => renderTuneField(ci, f, st)).join('') + '</div>'
      + '<div class="tune-preview" data-tpv="' + ci + '">' + pv.html + '</div>'
      + '<div class="tune-actions">'
      + '<button class="small danger" data-trevert="' + ci + '"' + (changed ? '' : ' disabled') + '>' + esc(tt('revert')) + '</button>'
      + '<button class="small primary" data-tapply="' + ci + '"' + (pv.count ? '' : ' disabled') + '>' + esc(tt('apply')) + '</button>'
      + '</div>'
      + (card.hint ? '<p class="tune-hint">' + esc(card.hint) + '</p>' : '')
      + '</section>';
  });
  html += '</div>';
  container.innerHTML = html;

  for (const el of container.querySelectorAll('[data-tc]')) {
    const ci = Number(el.getAttribute('data-tc'));
    const key = el.getAttribute('data-tk');
    const onEdit = () => {
      const card = tuneCards[ci];
      tuneStateFor(card)[key] = el.type === 'checkbox' ? el.checked : el.value;
      const pv = tunePreviewHtml(card);
      container.querySelector('[data-tpv="' + ci + '"]').innerHTML = pv.html;
      container.querySelector('[data-tapply="' + ci + '"]').disabled = pv.count === 0;
    };
    el.addEventListener('input', onEdit);
    el.addEventListener('change', onEdit);
  }
  for (const btn of container.querySelectorAll('[data-tapply]')) {
    btn.addEventListener('click', () => {
      const card = tuneCards[Number(btn.getAttribute('data-tapply'))];
      const eff = effectiveTuneChanges(card.compute(tuneStateFor(card)).changes);
      for (const c of eff) {
        if (c.unset) c.ctx.ov.delete(paramKey(c.pathStr, c.name));
        else tSet(c.ctx, c.pathStr, c.name, c.type, c.value);
      }
      tuneState.clear();
      setDirty(true);
      updateModSummaryBadges();
      renderTuningView();
      showToast(tt('applied'), 'ok');
    });
  }
  for (const btn of container.querySelectorAll('[data-trevert]')) {
    btn.addEventListener('click', () => {
      const card = tuneCards[Number(btn.getAttribute('data-trevert'))];
      for (const k of card.keys) k.ctx.ov.delete(paramKey(k.pathStr, k.name));
      tuneState.clear();
      setDirty(true);
      updateModSummaryBadges();
      renderTuningView();
      showToast(tt('reverted'), 'ok');
    });
  }
}
`;
