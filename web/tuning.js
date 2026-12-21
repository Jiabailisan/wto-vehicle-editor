// ---------------------------------------------------------------------------
// Quick Tuning: target values -> derived BLK parameters
// ---------------------------------------------------------------------------

const TUNE_TEXT = {
  zh: {
    iwGunTitle: '步兵枪械 · 射速、后坐与装填',
    iwAmmoTitle: '步兵弹药 · 初速、威力与弹道',
    iwHandTitle: '步兵操控 · 举枪、惯性与瞄具',
    iwRpm: '射速', iwRecoil: '单发后坐力', iwRecoilCtrl: '后坐残留比例',
    iwSpread: '散布总倍率', iwSpreadAngle: '基础散布角', iwReload: '标准装填时间',
    iwAltReload: '战术装填时间', iwQuickReload: '快速装填时间',
    iwSpeed: '初速', iwMass: '弹丸质量', iwPenMul: '穿深倍率', iwDmgMul: '伤害倍率',
    iwEffDist: '有效射程', iwMaxDist: '最大射程',
    iwInertia: '武器惯性质量', iwEquip: '举枪时间', iwHolster: '收枪时间',
    iwAds: '开镜速度倍率', iwSights: '照门至准星距离', iwMag: '瞄具放大倍率',
    iwZero: '归零距离', iwWeight: '武器重量',
    iwStatRpm: '射速', iwStatReload: '标准装填', iwStatSpeed: '初速', iwStatPen: '德马尔穿深系数', iwStatInertia: '惯性质量',
    iwGunHint: '射速按每分钟发数填写，面板会换算成游戏内核的每秒发数（gun__shotFreq）。后坐力是全自动连发时每发抬高准星的角度（弧度），散布总倍率与基础散布角共同决定弹丸落点范围。装填时间对应打空换弹匣、保留半仓与膛内有弹三种动作。这些改动保存后写入本单位的私有枪械模板，其他单位与 AI 步兵仍使用原版数值。',
    iwAmmoHint: '初速与弹丸质量决定弹道下坠与存速，穿深倍率按原版德马尔系数等比缩放，伤害倍率等比缩放整条距离-威力曲线（HitPower 各距离节点）。有效射程决定命中判定的有效距离，最大射程决定弹丸飞行的极限距离。弹药改动会写入本单位专属的弹药副本，不影响其他单位。',
    iwHandHint: '惯性质量与武器重量共同影响转身、移动后的枪口拖拽与士兵负重；举枪与收枪时间决定切枪快慢；开镜速度倍率越小开镜越慢；照门至准星距离越长瞄准越稳；归零距离决定弹道与准星重合的位置。',
    loading: '正在读取载具数据...',
    noData: '未能读取该载具的 BLK 数据，请到「完整载具参数修改」手动指定路径。',
    noCards: '当前载具没有可用的快速调校项目，请使用「常用载具参数修改」或「完整载具参数修改」。',
    intro: '输入想要的结果，面板会反算底层参数；输入完成（回车或离开输入框）即写入草稿，最后点底部的「保存并应用」。快速调校与「常用载具参数修改」共用同一份草稿，两边改的是同一处数值。武器参数会同时写入改装件携带的武器副本（例如装上烟雾弹改件后游戏换用的那一份）。',
    introInfantry: '输入想要的结果，面板会反算底层参数；输入完成（回车或离开输入框）即写入草稿，最后点底部的「保存并应用」。快速调校与「常用载具参数修改」共用同一份草稿。步兵的枪械与弹药改动写入本单位专属副本，其他单位与 AI 步兵仍用原版数值。',
    apply: '应用', applyAll: '全部应用到草稿', appliedAll: '已将 {n} 张卡片的改动写入草稿，记得点底部的「保存并应用」。',
    revert: '还原本组', pending: '输入中（回车或离开输入框后写入草稿）', draftFields: '{n} 个字段', revertTip: '把本组涉及的全部字段恢复为原版，包括在「常用载具参数修改」中对这些字段的修改（两页共用同一份草稿）。', stock: '原版', willWrite: '已写入草稿', noChange: '没有改动',
    synced: '同时写入 {n} 处改装件武器副本',
    twinSynced: '同时写入另外 {n} 门同款武器',
    applied: '已写入草稿，记得点底部的「保存并应用」。',
    reverted: '已还原本组参数（尚未保存）。',
    rounds: '发',
    mobTitle: '机动 · 传动极速', topFwd: '前进极速', topRev: '倒车极速', pw: '功重比',
    target: '目标前进极速', method: '调整方式', mMain: '主减速比（发动机参数不变）', mRpm: '发动机最高转速',
    hp: '发动机马力', rpm: '发动机最高转速', lblMain: '主减速比', lblRpm: '最高转速', lblHp: '马力', gearN: '挡', revShort: '倒',
    rpmOverridden: '调整方式选了「发动机最高转速」，目标极速会重新反算转速，上面单独填的转速不生效；想同时定转速和极速，请改用「主减速比」。',
    mobHint: '传动极速 = 最高转速 × 主动轮周长 ÷ 总传动比，是发动机转到最高转速时的车速上限，能否跑到还取决于马力和路面。单独改最高转速时，各挡速度按转速同比例变化；同时填了目标极速时，会在新转速下反算主减速比。',
    ammoTitle: '弹药 · ', ready: '待发弹架', autoLoader: '自动装弹机', rack: '弹架',
    slots: '{n} 个弹位', slowLoad: '装填耗时 ×{n}', readyStat: '待发弹药', capStat: '弹架总容量', bulletsStat: '总备弹',
    syncBullets: '总备弹设为弹架总容量', replDelay: '开始补弹前的延迟', replTime: '每发补弹时间',
    lblBullets: '总备弹', lblReplDelay: '补弹延迟', lblReplTime: '每发补弹时间',
    ammoHint: '待发弹药等于待发弹架（或自动装弹机）各弹位数量之和。容量会平均分到该组的每个弹位，每个弹位至少 1 发。总备弹与弹架总容量相同时，所有弹架都能装满。',
    multiWeapon: '该触发组有多门不同的武器，请在「常用载具参数」里分别设置备弹。',
    twinAmmo: '{n} 门同款武器共用这个弹架，总备弹会平均分给每一门（每门 {each} 发）。',
    wepTitle: '武器 · ', speedYaw: '水平转速', speedPitch: '俯仰转速', pitchMin: '俯仰下限', pitchMax: '俯仰上限',
    stab: '稳定器工作上限', bullets: '备弹', fireRate: '射速', reload: '装填时间', rpmUnit: '发/分',
    bulletsEach: '每门备弹', magRate: '弹匣内射速', magSize: '弹匣容量', magReload: '换弹匣时间',
    salvoSize: '每轮导弹/火箭数', salvoRate: '一轮内发射间隔', salvoReload: '打完一轮后的装填时间', magInterval: '弹匣内射击间隔',
    magStat: '弹匣', reloadStat: '换弹匣',
    linked: '与另外 {n} 门同款武器联动',
    twinTag: ' ×{n}',
    magHint: '弹匣供弹：打完一个弹匣（bulletsCartridge 发）后要等 reloadTime 秒换弹匣，弹匣内按 shotFreq 连发。多联装导弹和火箭发射器也是同一套参数：一轮能连发几枚、打完后多久装好下一轮。',
    lblLimitsRow: '分区俯仰限位',
    ltFix: '分区俯仰限位表（limitsTable）还停留在原版范围，当前俯仰范围不会完全生效；可点击下方「立即同步修正」一并修正。',
    bulletsMismatch: '提示：总备弹 {b} 与弹架总容量 {c} 不一致，改动容量时会按上面的勾选同步。',
    limitLine: 'wpcost 弹链携带上限 maxToRespawn（{n} 种弹链）：{a} → {b} 箱，每箱 {c} 发',
    countLine: 'wpcost 弹链可购买数量 maxCount（{n} 种弹链）：{a} → {b}',
    limFix: '总备弹已经改过，但 wpcost 里每种弹链的携带上限（maxToRespawn）还是原版，装弹界面装不满，装填量低于总备弹的 20% 时游戏会拒绝出击；可点击下方「立即同步修正」按备弹比例修正。',
    syncFixBtn: '立即同步修正',
    fixApplied: '已将同步修正写入草稿，记得点底部的「保存并应用」。',
    limitHint: '这门武器按弹箱装弹，每种弹链最多能带几箱写在 wpcost 的 maxToRespawn 里（一箱 = bulletsCartridge 发），改总备弹时会按比例一起调整；付费弹链的可购买数量 maxCount 不够时也会补齐。',
    wepHint: '改俯仰范围时，分区俯仰限位表（limitsTable）里与原版总限位相同的边界会一起改，避开车体的更严格限位保持不变。',
    sharedNote: '射速、装填时间和弹匣容量写在本车的武器挂载块里（覆盖武器文件的数值），只影响这辆车。',
    linkHint: '同款武器（触发组、武器文件和原版参数都相同）默认联动，改一次就写入每一门；取消勾选后分成单独的卡片。',
    waterTitle: '水上 · 喷水推进', jetsStat: '推进器', perMassStat: '单位质量推力', speedStat: '水上速度估算', speedStatSub: '相对原版（按阻力 ∝ 速度²）',
    thrustEach: '每台推力', jetY: '推力作用高度（Y）', cogY: '重心', none: '无',
    hullCoeff: '车体水阻系数', cdCoeff: '浮力球阻力系数', globalDefault: '默认', accelSub: '决定入水加速快慢',
    waterHint: '水上极速 ∝ √(推力 ÷ 水阻)：推力决定加速快慢，水阻决定极速。水阻分两项，都写在 floats 块里：每个浮力球按 500 × floatVolumesCd × 截面积 × 速度² 受阻（Cd 默认 0.47，是阻力的大头），车体按 500 × hullWaterCoeff × 吃水深度 × 速度² 受阻（默认值写在 config/gameparams.blk）。想跑得快又不想入水猛冲，应当调低 floatVolumesCd，推力保持在 EFV 的 6 牛/千克左右；Cd 调得很低时车身起伏的阻尼也会变小。推力加到原版的数倍时，模型喷口节点的位置和朝向可能把车头压进水里；改「推力作用高度」会给每台推进器写显式的 intake / exhaust 坐标和水平向后的 exhaustDir，放到重心下方即可让车头保持水平或微微上翘。速度估算按 PT-76 实测的阻力占比（浮力球约 2/3、车体约 1/3）计算，仅供参考；有波浪的地图会更慢。',
    // Fixed-wing & Helicopter
    airEngTitle: '航空动力 · 推力、功率与质量',
    airJetThrust: '单发静推力 ThrustMax0', airAbBoost: '加力推力倍率 AfterburnerBoost', airThrBoost: '油门加力倍率 ThrottleBoost',
    airPower: '单发额定功率 Power', airEmptyMass: '空机质量 EmptyMass', airMaxFuel: '最大内油 MaxFuelMass0',
    airTotalThrust: '总静推力', airAbThrust: '加力总推力', airTwStat: '空重推重比', airTotalPower: '总功率', airMassStat: '空机 / 满油',
    airFuelScale: '油耗倍率（越小越省油）',
    airSyncFuel: '按推力/功率反比例降低油耗（保持原版续航）',
    airSyncFuelLine: '同步调整油耗（{n} 项）：×{m}',
    airTankSyncLine: '同步内部油箱容量（{n} 个油箱）',
    airEngHint: '喷气机调高 ThrustMax0 / AfterburnerBoost 时，勾选油耗补偿会自动反比例缩小全部油门档位的 Mode*/ConsumptionMult（老式活塞机缩小 FuelConsumptionOn*），彻底解决改推力后油耗飙升的问题；也可直接把「油耗倍率」调小（如 0.1 = 10 倍续航）。修改 MaxFuelMass0 会自动同步分油箱容量。',
    airEnvTitle: '航空包线 · 速度、过载与结构强度',
    airVne: '最大解体表速 VNE', airMne: '最大解体马赫 MNE', airPosG: '最大正过载 (+G)', airNegG: '最大负过载 (-G)',
    airGearSpd: '起落架解体速度', airFlapsSpd: '襟翼解体速度 (P0)',
    airGStat: '结构过载极限', airVneStat: '解体表速', airMneStat: '解体马赫',
    airEnvHint: 'CritOverload 原版以牛顿为单位，本卡片按当前空机质量自动换算为直观的 G 值；调大 VNE / MNE / 过载可防止高速俯冲或剧烈机动断翼。调整襟翼 P0 速度时，所有襟翼档位（P0/P1/P2）限速按同比例放大。',
    airThmTitle: '航空温控 · 发动机过热与冷却',
    airTempScale: '耐热温度倍率', airWorkTime: '高温可持续时间（最短档）', airRecTime: '冷却恢复时间（最长档）',
    airWaterBoil: '发动机/冷却液沸点', airOilBoil: '机油沸点', airLoadTiers: '高温档位',
    airThmHint: '耐热温度倍率会同步放大发动机/机油沸点及所有 Load* 高温档位阈值；高温持续时间与冷却恢复时间以最短/最长档显示，修改后各档按同一比例缩放，保留原有档位差异；将高温持续时间设为 99999 秒、冷却恢复设为 1 秒即可实现长时间全加力/WEP 不过热。',
    // Naval
    navPropTitle: '舰艇机动 · 航速、动力与船舵',
    navFwdSpd: '最大前进航速', navRevSpd: '最大倒船航速', navHp: '主机马力', navRudArea: '船舵面积', navRudDefl: '最大舵角',
    navFwdStat: '前进极速', navRevStat: '倒船极速', navDispStat: '排水量 / 马力',
    navPropHint: '舰艇极速原版以 m/s 储存，此处已自动换算为 km/h（上方统计附带节 kn）；改动航速时会自动按比例同步 speedToTime 加速曲线，避免改高极速后加速卡顿。增大船舵面积与舵角可显著缩小转弯半径。',
    navSurvTitle: '舰艇生存 · 损管、堵漏与抗沉',
    navDcCoeff: '综合损管效率系数', navRepSpd: '破口堵漏速率', navMinCal: '最小破口口径', navMaxHeel: '最大抗横倾角', navDrownTime: '致命破口沉没时间',
    navDcStat: '损管效率', navRepStat: '堵漏速率', navCalStat: '破口阈值',
    navSurvHint: '调大综合损管效率与堵漏速率可显著加快灭火与抽水；最小破口口径已换算为毫米（mm），调大后小口径炮弹将无法在船体打出进水破口。',
    // Air WeaponSlots (fixed cannons & countermeasures) + Ordnance (missiles/rockets)
    airCmTitle: '干扰物 · 热诱 / 箔条', airCmBullets: '单发器干扰物数量', airCmTotal: '单套预设总量', airCmSlots: '同步挂架槽位',
    airCmHint: '改动会同步写入本机所有挂载预设中的同款干扰物发射器，一键增配热诱/箔条备弹。',
    airGunTitle: '机载火炮 · ', airGunHint: '改动同步写入 WeaponSlots 中所有同款机炮槽位，射速与备弹仅对本机生效。',
    ordTitle: '导弹 / 火箭 / 炸弹 / 鱼雷 · 快速调校', ordSelect: '选择挂载弹药', ordMass: '弹体质量', ordTorpSpd: '水中航速', ordTorpRange: '航程', ordArm: '解除保险距离', ordMaxDist: '最大射程', ordMaxG: '最大过载', ordEndSpd: '末端极速', ordExpl: '装药当量', ordProx: '近炸引信半径', ordSeeker: '导引头锁定距离',
    ordNoParams: '未能读取该弹药的可调校参数，请在上方下拉框切换其他挂载，或前往「完整载具参数修改」修改。',
    ordHint: '下拉列表包含本车全部导弹、火箭、舰载导弹发射器、炸弹与鱼雷（含换装的武器）；舰载发射器的各弹种组同步修改；开启「私有武器克隆」后保存时会自动克隆为本机专属武器，不污染其他载具与 AI。',
    // Shell / Ammunition & Radar / Sensor
    shTitle: '炮弹 / 弹药 · 穿深、初速与装药', shSelectGun: '选择火炮 / 机炮', shSelectShell: '选择弹种 / 弹链', shDefaultBelt: '默认弹药 (bullet)',
    shSpeed: '炮口初速', shPenMul: '穿深倍率', shExpl: '装药当量', shMass: '弹丸质量', shFuseThres: '引信触发厚度', shFuseDelay: '引信延迟距离',
    shStatSpd: '炮口初速', shStatPen: '穿深指标', shStatExpl: '装药当量',
    shNoShell: '该武器 BLK 不包含可调校的炮弹弹道参数，请在上方下拉框切换其他火炮/机炮，或前往「完整载具参数修改」修改。',
    shHint: '穿深倍率会基于原版值同步缩放 APFSDS 弹芯有效长度（lanzOdermattWorkingLength，自动排除脱落弹托 sabot 外壳）、穿甲系数（demarrePenetrationK）、穿深距离表（ArmorPower*）或破甲射流穿深（cumulativeDamage/armorPower）。开启「私有武器克隆」后仅对本车生效。',
    rdTitle: '雷达 / 传感器 · 距离、功率与扫描', rdSelect: '选择雷达 / 传感器',
    rdRangeMul: '探测距离倍率', rdPowerMul: '发射功率倍率', rdRcsMul: '目标 RCS 基准倍率', rdScanSpdMul: '扫描速率倍率', rdWidthMul: '扫描方位宽度倍率', rdNoClutter: '关闭地面杂波干扰',
    rdStatRange: '最大探测距离', rdStatPower: '发射功率', rdStatPeriod: '最快扫描周期',
    rdNoParams: '该传感器（如光电吊舱、激光测距或告警器）不含雷达收发机或扫描参数，请在上方下拉框切换主雷达，或前往「完整载具参数修改」修改。',
    rdHint: '探测距离倍率会同步缩放收发机（transivers）的 range/rangeMax、信号测距上限与显示量程（scopeRanges）。RCS 基准倍率越小（如 0.2）越容易发现隐身小目标；扫描速率倍率越大，扫描周期越短。',
  },
  en: {
    iwGunTitle: 'Infantry Gun · Rate of Fire, Recoil & Reload',
    iwAmmoTitle: 'Infantry Ammunition · Velocity, Damage & Ballistics',
    iwHandTitle: 'Infantry Handling · Equip, Inertia & Sights',
    iwRpm: 'Rate of fire', iwRecoil: 'Recoil per shot', iwRecoilCtrl: 'Recoil left on aim',
    iwSpread: 'Spread multiplier', iwSpreadAngle: 'Base spread angle', iwReload: 'Standard reload',
    iwAltReload: 'Tactical reload', iwQuickReload: 'Quick reload',
    iwSpeed: 'Muzzle velocity', iwMass: 'Bullet mass', iwPenMul: 'Penetration multiplier', iwDmgMul: 'Damage multiplier',
    iwEffDist: 'Effective range', iwMaxDist: 'Maximum range',
    iwInertia: 'Weapon inertia mass', iwEquip: 'Equip time', iwHolster: 'Holster time',
    iwAds: 'ADS speed multiplier', iwSights: 'Sight radius', iwMag: 'Sight magnification',
    iwZero: 'Zeroing distance', iwWeight: 'Weapon weight',
    iwStatRpm: 'Rate of fire', iwStatReload: 'Standard reload', iwStatSpeed: 'Muzzle velocity', iwStatPen: 'Demarre penetration K', iwStatInertia: 'Inertia mass',
    iwGunHint: 'Rate of fire is entered in rounds per minute and converted into the engine value gun__shotFreq (rounds per second). Recoil is the per-shot aim climb in radians; the spread multiplier and the base spread angle together set how far a round can stray. Reload times cover a full magazine swap, the tactical reload that keeps the magazine, and the quick reload with a round chambered. Saving writes these into a gun template private to this unit; other units and AI infantry keep the stock values.',
    iwAmmoHint: 'Muzzle velocity and bullet mass drive drop and retained velocity, the penetration multiplier scales the stock Demarre coefficient, and the damage multiplier scales the whole distance-versus-power curve (every HitPower node). Effective range is the distance the hit test still treats as effective, maximum range the travel limit. Ammo edits go into a bullet copy private to this unit.',
    iwHandHint: 'Inertia mass and weapon weight drive the muzzle drag after turning or moving and the soldier load; equip and holster times set how fast the weapon comes up; a smaller ADS multiplier means slower aiming; a longer sight radius is steadier; the zeroing distance is where the trajectory meets the sights.',
    loading: 'Loading vehicle data...',
    noData: 'Could not read this vehicle\'s BLK data. Pick a path in "Full Vehicle BLK".',
    noCards: 'No quick-tuning items for this vehicle. Use "Common Vehicle Params" or "Full Vehicle BLK".',
    intro: 'Type the result you want; the panel derives the underlying parameters and writes it to the draft as soon as you finish a field (Enter or leaving it); then use "Save & Apply" at the bottom. Quick Tuning and Common Vehicle Params share one draft and edit the same values. Weapon edits are also written into the weapon copies carried by modifications (e.g. the set the game switches to when the smoke-grenade modification is installed).',
    introInfantry: 'Type the result you want; the panel derives the underlying parameters and writes it to the draft as soon as you finish a field (Enter or leaving it); then use "Save & Apply" at the bottom. Quick Tuning and Common Vehicle Params share one draft. Infantry gun and ammo edits go into this unit\'s own copy; other units and AI infantry keep the stock values.',
    apply: 'Apply', applyAll: 'Apply All to Draft', appliedAll: 'Applied {n} cards to draft. Remember to click "Save & Apply".',
    revert: 'Revert group', pending: 'Typing (written to the draft on Enter or leaving the field)', draftFields: '{n} fields', revertTip: 'Restores every field this group covers to stock, including edits made to them in Common Vehicle Params (both tabs share one draft).', stock: 'Stock', willWrite: 'In the draft', noChange: 'No changes',
    synced: 'also written to {n} modification weapon copies',
    twinSynced: 'also written to {n} more identical weapons',
    applied: 'Added to the draft. Remember to click "Save & Apply".',
    reverted: 'Group reverted (not saved yet).',
    rounds: 'rds',
    mobTitle: 'Mobility · Gearbox Top Speed', topFwd: 'Forward', topRev: 'Reverse', pw: 'Power/weight',
    target: 'Target forward speed', method: 'Adjust via', mMain: 'Final drive ratio (engine unchanged)', mRpm: 'Engine max RPM',
    hp: 'Engine horsepower', rpm: 'Engine max RPM', lblMain: 'Final drive', lblRpm: 'Max RPM', lblHp: 'Horsepower', gearN: '', revShort: 'R',
    rpmOverridden: '"Adjust via" is set to engine RPM, so the target speed recomputes the RPM and the RPM typed above is ignored; to set both RPM and top speed, adjust via the final drive.',
    mobHint: 'Gearbox top speed = max RPM x drive sprocket circumference / total gear ratio: the speed cap at max RPM. Whether the vehicle reaches it also depends on power and terrain. Changing only the max RPM scales every gear with it; with a target speed as well, the final drive is derived at the new RPM.',
    ammoTitle: 'Ammo · ', ready: 'Ready rack', autoLoader: 'Autoloader', rack: 'Rack',
    slots: '{n} slots', slowLoad: 'loading x{n}', readyStat: 'Ready rounds', capStat: 'Rack capacity', bulletsStat: 'Total ammo',
    syncBullets: 'Set total ammo to rack capacity', replDelay: 'Delay before refilling', replTime: 'Refill time per round',
    lblBullets: 'Total ammo', lblReplDelay: 'Refill delay', lblReplTime: 'Refill time',
    ammoHint: 'Ready rounds are the sum of the ready-rack (or autoloader) slots. Capacity is spread evenly over the slots of a group, at least 1 round per slot. With total ammo equal to rack capacity every rack is filled.',
    multiWeapon: 'Several different weapons share this trigger; set their ammo separately in "Common Vehicle Params".',
    twinAmmo: '{n} identical weapons share this rack; total ammo is split evenly ({each} each).',
    wepTitle: 'Weapon · ', speedYaw: 'Traverse speed', speedPitch: 'Elevation speed', pitchMin: 'Min elevation', pitchMax: 'Max elevation',
    stab: 'Stabilizer speed limit', bullets: 'Ammo', fireRate: 'Rate of fire', reload: 'Reload time', rpmUnit: 'rpm',
    bulletsEach: 'Ammo per weapon', magRate: 'Rate within magazine', magSize: 'Magazine size', magReload: 'Magazine reload',
    salvoSize: 'Missiles/rockets per load', salvoRate: 'Interval within a load', salvoReload: 'Reload after a load', magInterval: 'Interval within magazine',
    magStat: 'Magazine', reloadStat: 'Mag reload',
    linked: 'Linked with {n} identical weapons',
    twinTag: ' x{n}',
    magHint: 'Magazine feed: after a magazine (bulletsCartridge rounds) is empty the weapon waits reloadTime seconds; within a magazine it fires at shotFreq. Multi-tube missile and rocket launchers use the same parameters: how many shots per load and how long until the next load is ready.',
    lblLimitsRow: 'Sector limit',
    ltFix: 'The per-sector limitsTable still has the stock range, so the current elevation range is not fully in effect; click "Sync Fix Now" below to fix it.',
    bulletsMismatch: 'Note: total ammo {b} differs from rack capacity {c}; it is synced (if ticked) when a capacity changes.',
    limitLine: 'wpcost belt limit maxToRespawn ({n} belt types): {a} → {b} boxes of {c} rounds',
    countLine: 'wpcost purchasable belts maxCount ({n} belt types): {a} → {b}',
    limFix: 'Total ammo was changed but the per-belt limits in wpcost (maxToRespawn) are still stock, so the loadout cannot be filled and the game refuses to start with less than 20% of the total loaded; click "Sync Fix Now" below to scale them.',
    syncFixBtn: 'Sync Fix Now',
    fixApplied: 'Sync fix written to draft. Remember to click "Save & Apply".',
    limitHint: 'This weapon is loaded by the box: how many boxes of each belt it may carry is wpcost maxToRespawn (one box = bulletsCartridge rounds). It is scaled together with total ammo, and maxCount (purchasable belts) of paid belts is raised when it falls short.',
    wepHint: 'When the elevation range changes, limitsTable borders equal to the stock global limits follow; tighter sectors (e.g. over the engine deck) stay as they are.',
    sharedNote: 'Rate of fire, reload time and magazine size are written into this vehicle\'s weapon mount (overriding the weapon file), so only this vehicle changes.',
    linkHint: 'Identical weapons (same trigger, weapon file and stock values) are linked: one edit is written to each of them. Untick to split them into separate cards.',
    waterTitle: 'Water · Water Jets', jetsStat: 'Jets', perMassStat: 'Thrust/mass', speedStat: 'Water speed estimate', speedStatSub: 'vs stock (drag ∝ speed²)',
    thrustEach: 'Thrust per jet', jetY: 'Thrust height (Y)', cogY: 'CoG', none: 'none',
    hullCoeff: 'Hull water drag', cdCoeff: 'Float volume Cd', globalDefault: 'default', accelSub: 'sets acceleration on water',
    waterHint: 'Top speed on water ∝ sqrt(thrust / drag): thrust sets acceleration, drag sets top speed. Both drag terms live in the floats block: every float volume gets 500 x floatVolumesCd x cross-section x speed² (Cd defaults to 0.47 and is the larger term), the hull gets 500 x hullWaterCoeff x draft x speed² (default in config/gameparams.blk). To go fast without a rocket launch, lower floatVolumesCd and keep thrust near the EFV\'s 6 N/kg; a very low Cd also damps bobbing less. At several times the stock thrust the model\'s exhaust node position/direction can push the bow under water; changing "Thrust height" writes explicit intake / exhaust points and a horizontal exhaustDir for every jet, and putting them below the centre of gravity keeps the bow level or slightly raised. The speed estimate uses drag shares measured on a PT-76 (float volumes ~2/3, hull ~1/3) and is only a guide; wavy maps are slower.',
    // Fixed-wing & Helicopter
    airEngTitle: 'Air Powerplant · Thrust, Power & Mass',
    airJetThrust: 'Static thrust ThrustMax0', airAbBoost: 'AfterburnerBoost', airThrBoost: 'ThrottleBoost',
    airPower: 'Engine power', airEmptyMass: 'Empty mass', airMaxFuel: 'Max internal fuel',
    airTotalThrust: 'Total thrust', airAbThrust: 'Afterburner', airTwStat: 'T/W (AB)', airTotalPower: 'Total power', airMassStat: 'Empty / Fuel',
    airFuelScale: 'Fuel burn scale (lower = longer)',
    airSyncFuel: 'Scale fuel burn inversely with thrust/power (keep endurance)',
    airSyncFuelLine: 'Fuel consumption scaled ({n} params): ×{m}',
    airTankSyncLine: 'Synced internal fuel tanks ({n} tanks)',
    airEngHint: 'When raising jet ThrustMax0 / AfterburnerBoost, fuel compensation scales all throttle Mode*/ConsumptionMult inversely (or FuelConsumptionOn* on pistons) so flight endurance stays intact. You can also lower "Fuel burn scale" directly (e.g. 0.1 = 10× endurance). Changing MaxFuelMass0 scales internal tank*_capacity automatically.',
    airEnvTitle: 'Airframe Envelope · Speed & G-Load',
    airVne: 'Rip IAS (VNE)', airMne: 'Rip Mach (MNE)', airPosG: 'Max positive G (+G)', airNegG: 'Max negative G (-G)',
    airGearSpd: 'Gear rip IAS', airFlapsSpd: 'Flaps rip IAS (P0)',
    airGStat: 'G-load limits', airVneStat: 'VNE', airMneStat: 'MNE',
    airEnvHint: 'CritOverload is stored in Newtons and automatically converted to G-load using EmptyMass. Raising flaps P0 speed scales P0/P1/P2 limits proportionally.',
    airThmTitle: 'Air Thermal · Overheat & Cooling',
    airTempScale: 'Temp threshold scale', airWorkTime: 'Overheat work time (shortest tier)', airRecTime: 'Cooldown time (longest tier)',
    airWaterBoil: 'Water/Engine boil', airOilBoil: 'Oil boil', airLoadTiers: 'Load tiers',
    airThmHint: 'Temp scale multiplies boiling points and all Load* thresholds across engine types. Work and cooldown times show the shortest/longest tier; an edit scales every tier by the same ratio, keeping their differences. Setting work time to 99999 s and cooldown to 1 s enables sustained WEP/afterburner.',
    // Naval
    navPropTitle: 'Naval Propulsion · Speed & Rudder',
    navFwdSpd: 'Max forward speed', navRevSpd: 'Max reverse speed', navHp: 'Engine horsepower', navRudArea: 'Rudder area', navRudDefl: 'Rudder deflection',
    navFwdStat: 'Forward', navRevStat: 'Reverse', navDispStat: 'Mass / Power',
    navPropHint: 'Ship speeds are stored in m/s and converted to km/h (knots shown in stats). Changing top speed scales speedToTime acceleration curves proportionally. Larger rudder area & deflection tighten turning.',
    navSurvTitle: 'Naval Survivability · Damage Control',
    navDcCoeff: 'Damage control coeff', navRepSpd: 'Breach repair speed', navMinCal: 'Min breach caliber', navMaxHeel: 'Max heeling angle', navDrownTime: 'Fatal breach drown time',
    navDcStat: 'Damage ctrl', navRepStat: 'Breach repair', navCalStat: 'Min caliber',
    navSurvHint: 'Raising damage control coeff and breach repair speed accelerates firefighting & pumping. Min breach caliber is converted to mm; raising it prevents small shells from causing flooding breaches.',
    // Air WeaponSlots (fixed cannons & countermeasures) + Ordnance (missiles/rockets)
    airCmTitle: 'Countermeasures · Flares / Chaff', airCmBullets: 'Rounds per dispenser', airCmTotal: 'Total per preset', airCmSlots: 'Synced slots',
    airCmHint: 'Edits are written to every matching countermeasure dispenser slot across all presets of this aircraft.',
    airGunTitle: 'Air Cannon · ', airGunHint: 'Edits are synced across all matching WeaponSlots cannon entries of this aircraft only.',
    ordTitle: 'Missile / Rocket / Bomb / Torpedo · Quick Tuning', ordSelect: 'Select ordnance', ordMass: 'Weight', ordTorpSpd: 'Speed in water', ordTorpRange: 'Range', ordArm: 'Arming distance', ordMaxDist: 'Max range', ordMaxG: 'Max G-load', ordEndSpd: 'Max speed', ordExpl: 'Explosive mass', ordProx: 'Proxy fuse radius', ordSeeker: 'Seeker lock range',
    ordNoParams: 'Could not load tunable parameters for this ordnance. Switch to another ordnance above or use Full Vehicle BLK.',
    ordHint: 'Lists every missile, rocket, naval missile launcher, bomb and torpedo on this vehicle (including swapped ones); naval launcher belts are edited together. With Private Weapon Cloning ON, edits are isolated to this vehicle without affecting AI.',
    // Shell / Ammunition & Radar / Sensor
    shTitle: 'Shell / Ammo · Penetration, Velocity & Filler', shSelectGun: 'Select gun / cannon', shSelectShell: 'Select shell / belt', shDefaultBelt: 'Default (bullet)',
    shSpeed: 'Muzzle velocity', shPenMul: 'Penetration scale', shExpl: 'Explosive mass', shMass: 'Projectile mass', shFuseThres: 'Fuse sensitivity', shFuseDelay: 'Fuse delay dist',
    shStatSpd: 'Muzzle vel', shStatPen: 'Penetration', shStatExpl: 'Explosive',
    shNoShell: 'This weapon BLK has no tunable shell ballistic parameters. Select another gun/cannon above or use Full Vehicle BLK.',
    shHint: 'Penetration scale multiplies APFSDS penetrator working length (lanzOdermattWorkingLength, excluding discarding sabot petals), demarrePenetrationK, ArmorPower* tables, and/or HEAT cumulativeDamage/armorPower proportionally from stock. With Private Weapon Cloning ON, edits only affect this vehicle.',
    rdTitle: 'Radar / Sensor · Range, Power & Scan', rdSelect: 'Select radar / sensor',
    rdRangeMul: 'Detection range scale', rdPowerMul: 'Tx power scale', rdRcsMul: 'Target RCS scale', rdScanSpdMul: 'Scan speed scale', rdWidthMul: 'Scan width scale', rdNoClutter: 'Disable ground clutter',
    rdStatRange: 'Max range', rdStatPower: 'Tx power', rdStatPeriod: 'Fastest sweep',
    rdNoParams: 'This sensor (e.g. targeting pod / RWR / laser) has no radar transceiver or scan parameters. Switch to a radar above or use Full Vehicle BLK.',
    rdHint: 'Detection range scale updates transceiver range/rangeMax, signal distance limits, and scopeRanges together. Lower RCS scale (e.g. 0.2) improves stealth target detection; higher scan speed shortens sweep period.',
  },
};

function tOwn(obj, key) {
  return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}
function tuneCacheSet(map, key, val, maxSize) {
  const cap = maxSize || 60;
  if (map.has(key)) map.delete(key);
  map.set(key, val);
  if (map.size > cap) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}
function tt(key, vars) {
  const dict = tOwn(TUNE_TEXT, lang) || TUNE_TEXT.zh;
  let s = tOwn(dict, key) || tOwn(TUNE_TEXT.zh, key) || key;
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

const WEAPON_PATH_RE = /^((?:modifications\/[^/]+\/effects\/)?)commonWeapons\/Weapon(?:\[\d+\])?$/;

/** Infantry units tune their own gun and ammo, so their intro line must not talk about modifications. */
function isInfantryTuneUnit() {
  const c = String((currentDetail && currentDetail.unitClass) || '').toLowerCase();
  return c.includes('human') || c.includes('soldier') || c.includes('infantry');
}

/**
 * Index the Weapon blocks of a unit BLK. A modification copy is matched to the main weapon with
 * the same trigger + weapon BLK (k-th copy to k-th main for twin mounts), so an edit made on
 * commonWeapons/Weapon[i]/... can be mirrored to modifications/<mod>/effects/commonWeapons/...
 */
function buildWeaponIndex(params, ovMap) {
  const blocks = new Map();
  for (const p of params) {
    const m = WEAPON_PATH_RE.exec(p.pathStr || '');
    if (!m) continue;
    let w = blocks.get(p.pathStr);
    if (!w) { w = { pathStr: p.pathStr, prefix: m[1], trigger: '', blk: '', stockBlk: '', copies: [] }; blocks.set(p.pathStr, w); }
    const nl = p.name.toLowerCase();
    const curOv = ovMap ? ovMap.get(paramKey(p.pathStr, p.name)) : undefined;
    const curVal = curOv !== undefined ? curOv.value : p.value;
    if (nl === 'trigger') w.trigger = String(curVal || '');
    if (nl === 'blk') {
      w.stockBlk = String(p.value || '').replace(/\\/g, '/').toLowerCase();
      w.blk = String(curVal || '').replace(/\\/g, '/').toLowerCase();
    }
  }
  const all = [...blocks.values()];
  const mains = all.filter((w) => !w.prefix);
  const keyOf = (w) => w.trigger.toLowerCase() + '|' + (w.stockBlk || w.blk);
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

function makeTuneCtx(file, ovOverride) {
  const byKey = new Map();
  for (const p of file.params) byKey.set(paramKey(p.pathStr, p.name), p);
  const ov = ovOverride || getOrCreateAcesFileMap(file.blkPath);
  return { file, byKey, ov, weapons: buildWeaponIndex(file.params, ov) };
}
function tStock(ctx, pathStr, name) { const p = ctx.byKey.get(paramKey(pathStr, name)); return p ? p.value : undefined; }
function tCur(ctx, pathStr, name) {
  const o = ctx.ov.get(paramKey(pathStr, name));
  return o ? o.value : tStock(ctx, pathStr, name);
}
function tNum(v) {
  if (v === null || v === undefined || typeof v === 'boolean') return NaN;
  if (typeof v === 'string' && v.trim() === '') return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}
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
function tSet(ctx, pathStr, name, type, value, repeated) {
  const k = paramKey(pathStr, name);
  const p = ctx.byKey.get(k);
  if (p && nearlyEqual(value, p.value)) { ctx.ov.delete(k); return; }
  const isRep = Boolean(repeated || (p && p.repeated));
  const needsCreate = !p && Boolean(pathStr);
  ctx.ov.set(k, {
    path: pathStr ? pathStr.split('/') : [],
    name,
    type: p ? p.type : type,
    value,
    ...(isRep ? { repeated: true } : {}),
    ...(needsCreate ? { createBlocks: true } : {}),
  });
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
function ammoWeaponTitle(weapon, guns) {
  const trigs = [...new Set(guns.map((g) => String(g.trigger || '')).filter(Boolean))];
  if (trigs.length < 2) return weaponLabel(weapon);
  const names = trigs.map((t) => (lang === 'zh' && tOwn(TRIGGER_ZH, t.toLowerCase())) || t);
  const blk = weapon.blk ? weapon.blk.split('/').pop().replace(/\.blk$/i, '') : '';
  return [names.length > 3 ? names[0] + '… (' + names.length + ')' : names.join(', '), blk].filter(Boolean).join(' · ');
}
function weaponLabel(w) {
  const trig = String(w.trigger || '');
  const name = (lang === 'zh' && tOwn(TRIGGER_ZH, trig.toLowerCase())) || trig;
  const blk = w.blk ? w.blk.split('/').pop().replace(/\.blk$/i, '') : '';
  return [name, blk].filter(Boolean).join(' · ');
}

// --- Weapon mount helpers ----------------------------------------------------------
// shotFreq / reloadTime / bulletsCartridge may be overridden in the vehicle's Weapon block (e.g. the ZSU-23-4
// sets reloadTime=4 there, aircraft presets set bulletsCartridge); the weapon file holds the default.
function mountValue(ctx, wctx, pathStr, name, stock) {
  const own = stock ? tStock(ctx, pathStr, name) : tCur(ctx, pathStr, name);
  if (own !== undefined) return own;
  if (!wctx) return undefined;
  return stock ? tStock(wctx, '', name) : tCur(wctx, '', name);
}

/**
 * Write a mount parameter on every linked weapon (and its modification copies). When the value equals the
 * weapon-file default and the mount had no stock override, the override is removed instead of duplicated.
 */
function mountChanges(ctx, wctx, members, name, type, value, label) {
  const out = [];
  const fileValue = wctx ? tCur(wctx, '', name) : undefined;
  const fromText = fmtVal(mountValue(ctx, wctx, members[0].pathStr, name, false));
  members.forEach((m, i) => {
    // Overrides are usually absent from stock blocks, so modification copies get them whether or not they have the key
    const paths = [m.pathStr, ...ctx.weapons.mirrorPaths(m.pathStr)];
    paths.forEach((pathStr, j) => {
      const stockOwn = tStock(ctx, pathStr, name);
      const unset = stockOwn === undefined && fileValue !== undefined && nearlyEqual(value, fileValue);
      out.push({ ctx, pathStr, name, type, value, label, unset, fromText, copy: j > 0, twin: i > 0 });
    });
  });
  return out;
}

/** Same change on every linked weapon block (plus copies); weapons after the first are flagged as twins. */
function linkedChanges(ctx, members, sub, name, type, value, label) {
  const out = [];
  members.forEach((m, i) => {
    for (const c of syncedChanges(ctx, m.pathStr + sub, name, type, value, label)) out.push(i > 0 ? { ...c, twin: true } : c);
  });
  return out;
}

const tuneUnlinked = new Set();
let tuneUnlinkedVeh = '';
const TWIN_SIG = [['', 'speedYaw'], ['', 'speedPitch'], ['/limits', 'yaw'], ['/limits', 'pitch'], ['', 'bullets'], ['', 'shotFreq'],
  ['', 'reloadTime'], ['', 'bulletsCartridge'], ['/gunStabilizer', 'horizontalSpeedLimitKPH'], ['/gunStabilizer', 'verticalSpeedLimitKPH']];

/**
 * Group identical main weapons (same trigger, weapon file and stock values of every tuned parameter, e.g. the
 * Gepard's two 35 mm guns or the ZSU-23-4's four 23 mm guns) so one card edits all of them. Groups the
 * player unlinked are returned as single-member groups.
 */
function isNavalUnitCtx(ctx) {
  return Boolean(ctx && (/\/ships\//i.test(ctx.file.blkPath || '') || ctx.file.params.some((p) => (p.pathStr || '').startsWith('ShipPhys/'))));
}

function weaponGroups(ctx) {
  const byKey = new Map();
  const groups = [];
  const isNaval = isNavalUnitCtx(ctx);
  for (const w of ctx.weapons.mains) {
    if (/dummy/.test(w.blk)) continue;
    // On naval ships, identical turrets use distinct gunner0/gunner1/... triggers & left/right yaw arcs; merge by blk + non-yaw signature!
    const trigPart = isNaval ? '' : w.trigger.toLowerCase();
    const sigFields = isNaval ? TWIN_SIG.filter(([, n]) => n !== 'yaw') : TWIN_SIG;
    const sig = trigPart + '|' + w.blk + '|' + sigFields.map(([sub, n]) => JSON.stringify(tStock(ctx, w.pathStr + sub, n))).join('|');
    let g = byKey.get(sig);
    if (!g) { g = { id: w.pathStr, members: [] }; byKey.set(sig, g); groups.push(g); }
    g.members.push(w);
  }
  const out = [];
  for (const g of groups) {
    if (g.members.length > 1 && tuneUnlinked.has(g.id)) {
      for (const m of g.members) out.push({ id: g.id, members: [m], size: g.members.length, split: true });
    } else {
      out.push({ id: g.id, members: g.members, size: g.members.length, split: false });
    }
  }
  return out;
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
  const stockTop = (stockFwd.length > 0 && stockMain > 0 && stockSide > 0)
    ? (tNum(tStock(ctx, E, 'maxRPM')) * 2 * Math.PI * tNum(tStock(ctx, M, 'driveGearRadius')) * 0.06 / (stockMain * stockSide * stockFwd[0]))
    : NaN;
  const hp = tNum(tCur(ctx, E, 'horsePowers'));
  const massT = vehicleMassKg(ctx) / 1000;

  const fields = [
    { key: 'target', label: tt('target'), unit: 'km/h', value: fmt(topF, 1), stock: fmt(stockTop, 1), step: 1, min: 1 },
    {
      key: 'method', label: tt('method'), type: 'select', value: hasMain ? 'main' : 'rpm',
      options: hasMain ? [['main', tt('mMain')], ['rpm', tt('mRpm')]] : [['rpm', tt('mRpm')]],
    },
  ];
  const minRpm = tNum(tCur(ctx, E, 'minRPM'));
  fields.push({ key: 'rpm', label: tt('rpm') + ' maxRPM', unit: 'rpm', value: fmt(rpm, 1), stock: fmt(tNum(tStock(ctx, E, 'maxRPM')), 1), step: 100, min: minRpm > 0 ? minRpm + 1 : 1 });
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
      const notes = [];
      const edited = editedFn(fields, st);
      const target = tNum(st.target);
      const rpmIn = tNum(st.rpm);
      // Engine RPM on its own scales every gear; a target speed on top of it is reached through the final drive
      let newRpm = edited('rpm') && rpmIn > 0 && !(minRpm > 0 && rpmIn <= minRpm) ? rpmIn : rpm;
      let newMain = main;
      const topAt = speedAt(newRpm, main, fwd[fwd.length - 1]);
      if (edited('target') && target > 0 && Math.abs(target - topAt) >= 0.05) {
        if (st.method === 'rpm' || !hasMain) {
          if (newRpm !== rpm) notes.push(tt('rpmOverridden'));
          const calcRpm = roundTo(rpm * target / topF, 1);
          newRpm = minRpm > 0 ? Math.max(minRpm + 50, calcRpm) : Math.max(100, calcRpm);
        } else {
          newMain = Math.max(0.001, roundTo(main * topAt / target, 4));
        }
      }
      if (newRpm !== rpm) changes.push({ ctx, pathStr: E, name: 'maxRPM', type: 'real', value: newRpm, label: tt('lblRpm') + ' maxRPM' });
      if (newMain !== main) changes.push({ ctx, pathStr: M, name: 'mainGearRatio', type: 'real', value: newMain, label: tt('lblMain') + ' mainGearRatio' });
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
      return { changes, notes, extra: '<div class="gear-row">' + gears.join('') + '</div>' };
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
  const cartOf = (stock) => { const v = tNum(mountValue(ctx, wctx, weapon.pathStr, 'bulletsCartridge', stock)); return v > 0 ? v : 1; };
  return { wpctx, sets, stockCart: cartOf(true), cart: cartOf(false) };
}

function bulletLimitKeys(info) {
  const keys = [];
  if (!info) return keys;
  for (const s of info.sets) {
    keys.push({ ctx: info.wpctx, pathStr: s, name: 'maxToRespawn', sharedLimit: true });
    if (tStock(info.wpctx, s, 'maxCount') !== undefined) keys.push({ ctx: info.wpctx, pathStr: s, name: 'maxCount', sharedLimit: true });
  }
  return keys;
}

/** Scale maxToRespawn by the change in boxes and keep maxCount (belts that can be bought) at least as large. */
function bulletLimitChanges(info, stockBullets, bullets, newCart) {
  const out = { changes: [], lines: [], outdated: false };
  if (!info || !(stockBullets > 0) || !(bullets > 0)) return out;
  const { wpctx, sets } = info;
  const cart = newCart > 0 ? newCart : info.cart;
  const stockSteps = Math.max(1, Math.ceil(stockBullets / info.stockCart));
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
  const isNaval = isNavalUnitCtx(ctx);
  const stowEntries = [];
  for (const [S, groupMap] of stows) {
    const groups = [...groupMap.values()].sort((a, b) => a.index - b.index);
    const trigRaw = tCur(ctx, S, 'weaponTrigger');
    const triggers = (Array.isArray(trigRaw) ? trigRaw : [trigRaw])
      .map((x) => String(x ?? '').trim())
      .filter(Boolean);
    const trigSet = new Set(triggers.map((x) => x.toLowerCase()));
    const mains = ctx.weapons.mains.filter((w) => trigSet.has(w.trigger.toLowerCase()));
    const sameGuns = mains.length > 1 && mains.every((m) => m.blk === mains[0].blk
      && tStock(ctx, m.pathStr, 'bullets') === tStock(ctx, mains[0].pathStr, 'bullets'));
    const guns = (mains.length === 1 || sameGuns) && tStock(ctx, mains[0].pathStr, 'bullets') !== undefined ? mains : [];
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
    stowEntries.push({ S, groups, triggers, mains, sameGuns, guns });
  }

  // On naval vessels, group identical turret stowages (ammo1/ammo2/ammo3) so one card edits all identical racks & turrets together!
  const groupedStows = [];
  if (isNaval) {
    const bySig = new Map();
    for (const ent of stowEntries) {
      const nSig = (ent.mains[0]?.blk || ent.triggers.map((x) => x.replace(/\d+$/, '')).join(','))
        + '|' + ent.groups.map((g) => g.slots.length + ':' + g.stock + ':' + (g.ready ? 1 : 0)).join(',');
      let bucket = bySig.get(nSig);
      if (!bucket) { bucket = []; bySig.set(nSig, bucket); groupedStows.push(bucket); }
      bucket.push(ent);
    }
  } else {
    for (const ent of stowEntries) groupedStows.push([ent]);
  }

  for (const members of groupedStows) {
    const primary = members[0];
    const { S, groups, triggers, mains, sameGuns, guns } = primary;
    const allGuns = [];
    for (const m of members) for (const g of m.guns) allGuns.push(g);
    const weapon = guns[0] || null;
    const hasReady = groups.some((g) => g.ready);
    const readyNow = groups.filter((g) => g.ready).reduce((acc, g) => acc + g.cur, 0);
    const capNow = groups.reduce((acc, g) => acc + g.cur, 0);
    const perGunNow = weapon ? tNum(tCur(ctx, weapon.pathStr, 'bullets')) : NaN;
    const bulletsNow = weapon ? guns.reduce((acc, g) => acc + (tNum(tCur(ctx, g.pathStr, 'bullets')) || 0), 0) : NaN;
    const perGunStock = weapon ? tNum(tStock(ctx, weapon.pathStr, 'bullets')) : NaN;
    const limits = weapon ? bulletLimitInfo(ctx, wpctx, weapon, weapon.blk ? weaponCtxByBlk.get(weapon.blk) : null) : null;
    const splitFor = (gunList, total) => gunList.map((_, i) => Math.floor(total / gunList.length) + (i < total % gunList.length ? 1 : 0));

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
    for (const m of members) {
      for (const g of m.groups) for (const s of g.slots) keys.push({ ctx, pathStr: s.pathStr, name: 'count' });
      for (const [n] of replNames) if (tStock(ctx, m.S, n) !== undefined) keys.push({ ctx, pathStr: m.S, name: n });
    }
    if (allGuns.length > 0) keys.push(...changeKeys(linkedChanges(ctx, allGuns, '', 'bullets', 'int', 0, '')));
    keys.push(...bulletLimitKeys(limits));

    const stats = [];
    if (hasReady) stats.push([tt('readyStat'), String(readyNow), '']);
    stats.push([tt('capStat'), String(capNow), members.length > 1 ? members.length + ' × ' + capNow : '']);
    if (weapon) stats.push([tt('bulletsStat'), fmt(bulletsNow, 0), guns.length > 1 ? guns.length + ' × ' + fmt(perGunNow, 0) : '']);

    const allTriggers = [...new Set(members.flatMap((m) => m.triggers || []))];
    const trigTitle = allTriggers.length > 2 ? (allTriggers[0] + '… (' + allTriggers.length + ')') : allTriggers.join(', ');
    cards.push({
      id: 'ammo:' + S,
      // Merged stowages can feed guns on several triggers (e.g. two VLS cells on gunner3 and gunner4): name them all.
      title: tt('ammoTitle') + (weapon ? ammoWeaponTitle(weapon, allGuns) + (allGuns.length > 1 ? tt('twinTag', { n: allGuns.length }) : '') : trigTitle || S.split('/').pop()),
      sub: members.length > 1 ? members.map((m) => m.S.split('/').pop()).join(' + ') : S,
      stats,
      fields,
      keys,
      ownedTriggers: weapon ? allTriggers.map((x) => x.toLowerCase()) : [],
      twinCount: Math.max(0, allGuns.length - 1, members.length - 1),
      hint: tt('ammoHint')
        + (mains.length > 1 && !sameGuns ? ' ' + tt('multiWeapon') : '')
        + (guns.length > 1 ? ' ' + tt('twinAmmo', { n: guns.length, each: fmt(perGunNow, 0) }) : '')
        + (limits ? ' ' + tt('limitHint') : ''),
      compute(st, applyFix) {
        const changes = [];
        const lines = [];
        const notes = [];
        let hasFix = false;
        let total = 0;
        let finalBullets = perGunNow;
        const edited = editedFn(fields, st);
        groups.forEach((g, i) => {
          const capEdited = edited('cap' + i);
          let target = capEdited ? Math.round(tNum(st['cap' + i])) : g.cur;
          if (!Number.isFinite(target)) target = g.cur;
          if (capEdited) target = Math.max(g.slots.length, target);
          total += target;
          if (!capEdited || target === g.cur) return;
          const n = g.slots.length;
          const base = Math.floor(target / n);
          const extra = target % n;
          members.forEach((m, mi) => {
            const mg = m.groups[i];
            if (!mg) return;
            mg.slots.forEach((s, j) => {
              changes.push({ ctx, pathStr: s.pathStr, name: 'count', type: s.type, value: base + (j < extra ? 1 : 0), silent: true, ...(mi > 0 ? { twin: true } : {}) });
            });
          });
          lines.push(g.label + ' ' + g.step + ': ' + g.cur + ' → ' + target + '  (' + n + ' × ' + base + (extra ? '~' + (base + 1) : '') + ')');
        });
        // Only follow the capacity when the player actually changed it, so opening the card never proposes writes
        if (weapon && st.sync && total !== capNow) {
          const label = (allGuns.length > 1 ? tt('bulletsEach') : tt('lblBullets')) + ' bullets';
          members.forEach((m, mi) => {
            if (m.guns.length === 0) return;
            const each = splitFor(m.guns, total);
            m.guns.forEach((g, gi) => {
              const isTwin = mi > 0 || gi > 0;
              for (const c of syncedChanges(ctx, g.pathStr, 'bullets', 'int', each[gi], label)) changes.push(isTwin ? { ...c, twin: true } : c);
            });
            if (mi === 0) finalBullets = each[0];
          });
        } else if (weapon && Number.isFinite(bulletsNow) && bulletsNow !== capNow) {
          notes.push(tt('bulletsMismatch', { b: bulletsNow, c: capNow }));
        }
        if (limits) {
          // The loadout counts boxes per gun (identical guns are merged), so the per-gun ammo sets the limit
          const lim = bulletLimitChanges(limits, perGunStock, finalBullets);
          const passiveOnly = lim.outdated && finalBullets === perGunNow;
          if (!passiveOnly || applyFix) {
            changes.push(...lim.changes);
            lines.push(...lim.lines);
          }
          // An earlier bullets edit (here or in another tab) left the wpcost limits behind
          if (passiveOnly) {
            hasFix = true;
            notes.push(tt('limFix'));
          }
        }
        for (const [n, , lblKey] of replNames) {
          const v = tNum(st[n]);
          if (edited(n) && v >= 0) {
            members.forEach((m, mi) => {
              if (tStock(ctx, m.S, n) !== undefined) {
                changes.push({ ctx, pathStr: m.S, name: n, type: 'real', value: v, label: tt(lblKey) + ' ' + n, ...(mi > 0 ? { twin: true } : {}) });
              }
            });
          }
        }
        return { changes, lines, notes, hasFix };
      },
    });
  }
  return cards;
}

// --- Card: per-weapon turret, stabilizer, ammo and rate of fire ---------------
function weaponCards(ctx, weaponCtxByBlk, stowageTriggers, wpctx) {
  const cards = [];
  // dummy_weapon entries only drive commander sights / optics and are left out by weaponGroups
  for (const grp of weaponGroups(ctx)) {
    const members = grp.members;
    const w = members[0];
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
    const hasPitch = !fixed && Array.isArray(pitchCur) && pitchCur.length === 2 && Array.isArray(pitchStock) && pitchStock.length === 2;
    if (hasPitch) {
      fields.push({ key: 'pitchMin', label: tt('pitchMin'), unit: '°', value: fmt(Number(pitchCur[0]), 2), stock: fmt(Number(pitchStock[0]), 2), step: 1 });
      fields.push({ key: 'pitchMax', label: tt('pitchMax'), unit: '°', value: fmt(Number(pitchCur[1]), 2), stock: fmt(Number(pitchStock[1]), 2), step: 1 });
    }
    const SB = P + '/gunStabilizer';
    const rawStabNames = ['horizontalSpeedLimitKPH', 'verticalSpeedLimitKPH'].filter((n) => has(SB, n));
    const activeStabNames = rawStabNames.filter((n) => {
      const flag = n === 'horizontalSpeedLimitKPH' ? 'hasHorizontal' : 'hasVertical';
      return tCur(ctx, SB, flag) !== false && tStock(ctx, SB, flag) !== false;
    });
    const stabNames = activeStabNames.length ? activeStabNames : rawStabNames;
    if (stabNames.length) fields.push({ key: 'stab', label: tt('stab'), unit: 'km/h', value: fmt(tNum(tCur(ctx, SB, stabNames[0])), 1), stock: fmt(tNum(tStock(ctx, SB, stabNames[0])), 1), step: 5, min: 0 });
    const ownBullets = !stowageTriggers.has(w.trigger.toLowerCase()) && has(P, 'bullets');
    if (ownBullets) fields.push({ key: 'bullets', label: members.length > 1 ? tt('bulletsEach') : tt('bullets'), unit: tt('rounds'), value: fmt(tNum(tCur(ctx, P, 'bullets')), 0), stock: fmt(tNum(tStock(ctx, P, 'bullets')), 0), step: 1, min: 0 });
    const wctx = w.blk ? weaponCtxByBlk.get(w.blk) : null;
    const limits = bulletLimitInfo(ctx, wpctx, w, wctx);

    // Fire control lives in the weapon file and may be overridden on this mount. Single-shot guns only have
    // shotFreq (0.2 = 5 s reload); magazines and multi-tube launchers add bulletsCartridge (rounds per load)
    // and reloadTime (time to reload once the load is empty).
    const mv = (n, stock) => tNum(mountValue(ctx, wctx, P, n, stock));
    const freqStock = mv('shotFreq', true), cartStock = mv('bulletsCartridge', true), reloadStock = mv('reloadTime', true);
    const isLauncher = Boolean(wctx && wctx.file.params.some((p) => /(^|\/)rocket(\/|$)/.test(p.pathStr || '')));
    const magazine = cartStock > 1 && reloadStock >= 0;
    const fire = [];
    if (freqStock > 0) {
      const asInterval = isLauncher || freqStock <= 1;
      const label = asInterval
        ? (magazine ? (isLauncher ? tt('salvoRate') : tt('magInterval')) : tt('reload'))
        : (magazine ? tt('magRate') : tt('fireRate'));
      fire.push(asInterval
        ? { key: 'rate', name: 'shotFreq', type: 'real', label, unit: 's', d: 3, show: (f) => (f > 0 ? 1 / f : NaN), toBlk: (v) => roundTo(1 / v, 6), step: 0.1, min: 0.01 }
        : { key: 'rate', name: 'shotFreq', type: 'real', label, unit: tt('rpmUnit'), d: 1, show: (f) => f * 60, toBlk: (v) => roundTo(v / 60, 4), step: 10, min: 1 });
    }
    if (magazine) {
      fire.push({ key: 'magSize', name: 'bulletsCartridge', type: 'int', label: isLauncher ? tt('salvoSize') : tt('magSize'), unit: tt('rounds'), d: 0, show: (x) => x, toBlk: (v) => Math.max(1, Math.round(v)), step: 1, min: 1 });
      fire.push({ key: 'magReload', name: 'reloadTime', type: 'real', label: isLauncher ? tt('salvoReload') : tt('magReload'), unit: 's', d: 3, show: (x) => x, toBlk: (v) => v, step: 0.5, min: 0 });
    } else if (reloadStock > 0) {
      fire.push({ key: freqStock > 0 ? 'magReload' : 'rate', name: 'reloadTime', type: 'real', label: tt('reload'), unit: 's', d: 3, show: (x) => x, toBlk: (v) => v, step: 0.1, min: 0.01 });
    }
    for (const f of fire) {
      fields.push({ key: f.key, label: f.label, unit: f.unit, value: fmt(f.show(mv(f.name, false)), f.d), stock: fmt(f.show(mv(f.name, true)), f.d), step: f.step, min: f.min });
    }
    if (fields.length === 0) continue;
    if (grp.size > 1) fields.push({ key: 'link', label: tt('linked', { n: grp.size - 1 }), type: 'check', value: !grp.split });

    const ltRowsOf = (m) => (hasPitch ? ctx.file.params.filter((p) => p.pathStr === m.pathStr + '/limitsTable' && Array.isArray(p.value) && p.value.length === 4) : []);
    const ltRows = ltRowsOf(w);

    const compute = (st, applyFix) => {
      const changes = [];
      const lines = [];
      const notes = [];
      let hasFix = false;
      const num = (k) => tNum(st[k]);
      const edited = editedFn(fields, st);
      const hasField = (k) => fields.some((f) => f.key === k);
      if (hasField('speedYaw') && edited('speedYaw') && num('speedYaw') >= 0) changes.push(...linkedChanges(ctx, members, '', 'speedYaw', 'real', num('speedYaw'), tt('speedYaw') + ' speedYaw'));
      if (hasField('speedPitch') && edited('speedPitch') && num('speedPitch') >= 0) changes.push(...linkedChanges(ctx, members, '', 'speedPitch', 'real', num('speedPitch'), tt('speedPitch') + ' speedPitch'));
      if (hasPitch) {
        let rowsOutdated = false, anyEdit = false;
        const pitchChanges = [];
        const ltChanges = [];
        members.forEach((m, mi) => {
          // Untouched pitch fields keep each weapon's exact current values, so the limitsTable check still runs on open
          const curM = tCur(ctx, m.pathStr + '/limits', 'pitch');
          if (!Array.isArray(curM) || curM.length !== 2) return;
          const lo = edited('pitchMin') ? num('pitchMin') : Number(curM[0]);
          const hi = edited('pitchMax') ? num('pitchMax') : Number(curM[1]);
          if (!(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi)) return;
          if (!nearlyEqual(lo, Number(curM[0])) || !nearlyEqual(hi, Number(curM[1]))) anyEdit = true;
          const tag = (c) => (mi > 0 ? { ...c, twin: true } : c);
          pitchChanges.push(...syncedChanges(ctx, m.pathStr + '/limits', 'pitch', 'point2', [lo, hi], tt('pitchMin') + '/' + tt('pitchMax') + ' limits/pitch').map(tag));
          const LT = m.pathStr + '/limitsTable';
          for (const row of ltRowsOf(m)) {
            const rawRow = tCur(ctx, LT, row.name);
            const cur = (Array.isArray(rawRow) && rawRow.length === 4 ? rawRow : row.value).map(Number);
            const next = [cur[0], cur[1],
              Number(row.value[2]) === Number(pitchStock[0]) ? lo : cur[2],
              Number(row.value[3]) === Number(pitchStock[1]) ? hi : cur[3]];
            if (!nearlyEqual(next, cur)) rowsOutdated = true;
            ltChanges.push(...syncedChanges(ctx, LT, row.name, 'point4', next, tt('lblLimitsRow') + ' ' + row.name).map(tag));
          }
        });
        if (anyEdit) {
          changes.push(...pitchChanges, ...ltChanges);
        } else if (rowsOutdated) {
          hasFix = true;
          notes.push(tt('ltFix'));
          if (applyFix) changes.push(...ltChanges);
        }
      }
      if (stabNames.length && edited('stab') && num('stab') >= 0) for (const n of stabNames) changes.push(...linkedChanges(ctx, members, '/gunStabilizer', n, 'real', num('stab'), tt('stab') + ' ' + n));
      const bulletsEdited = ownBullets && edited('bullets') && num('bullets') >= 0;
      if (bulletsEdited) changes.push(...linkedChanges(ctx, members, '', 'bullets', 'int', Math.round(num('bullets')), (members.length > 1 ? tt('bulletsEach') : tt('bullets')) + ' bullets'));
      let newCart = NaN;
      for (const f of fire) {
        const v = num(f.key);
        if (!edited(f.key) || !(v >= f.min) || (f.min === 0 && v < 0)) continue;
        const blkValue = f.toBlk(v);
        if (f.name === 'bulletsCartridge') newCart = blkValue;
        changes.push(...mountChanges(ctx, wctx, members, f.name, f.type, blkValue, f.label + ' ' + f.name + (f.unit === tt('rpmUnit') ? ' (' + fmt(v, 1) + ' ' + f.unit + ')' : '')));
      }
      // Belt limits follow this card when it owns the ammo, or when the magazine size changes the box count
      if (limits && (ownBullets || newCart > 0)) {
        const bulletsNow = tNum(tCur(ctx, P, 'bullets'));
        const finalBullets = bulletsEdited ? Math.round(num('bullets')) : bulletsNow;
        const lim = bulletLimitChanges(limits, tNum(tStock(ctx, P, 'bullets')), finalBullets, newCart);
        const passiveOnly = lim.outdated && !bulletsEdited && !(newCart > 0);
        if (!passiveOnly || applyFix) {
          changes.push(...lim.changes);
          lines.push(...lim.lines);
        }
        if (passiveOnly) {
          hasFix = true;
          notes.push(tt('limFix'));
        }
      }
      return { changes, lines, notes, hasFix };
    };

    const rawKeys = [];
    if (!fixed && has(P, 'speedYaw')) rawKeys.push(...linkedChanges(ctx, members, '', 'speedYaw', 'real', 0, ''));
    if (!fixed && has(P, 'speedPitch')) rawKeys.push(...linkedChanges(ctx, members, '', 'speedPitch', 'real', 0, ''));
    if (hasPitch) {
      for (const m of members) {
        rawKeys.push(...syncedChanges(ctx, m.pathStr + '/limits', 'pitch', 'point2', [0, 0], ''));
        for (const row of ltRowsOf(m)) rawKeys.push(...syncedChanges(ctx, m.pathStr + '/limitsTable', row.name, 'point4', [0, 0, 0, 0], ''));
      }
    }
    for (const n of stabNames) rawKeys.push(...linkedChanges(ctx, members, '/gunStabilizer', n, 'real', 0, ''));
    if (ownBullets) rawKeys.push(...linkedChanges(ctx, members, '', 'bullets', 'int', 0, ''));
    for (const f of fire) rawKeys.push(...linkedChanges(ctx, members, '', f.name, f.type, 0, ''));
    const keys = changeKeys(rawKeys);
    // Earlier versions wrote fire-control edits into the shared weapon file: keep them revertable here
    if (wctx) for (const f of fire) keys.push({ ctx: wctx, pathStr: '', name: f.name });
    if (limits && (ownBullets || magazine)) keys.push(...bulletLimitKeys(limits));
    const stats = [];
    if (has(P, 'speedYaw') && !fixed) stats.push([tt('speedYaw'), fmt(tNum(tCur(ctx, P, 'speedYaw')), 1) + ' °/s', '']);
    for (const f of fire) {
      const label = f.name === 'bulletsCartridge' ? tt('magStat') : f.name === 'reloadTime' && magazine ? tt('reloadStat') : f.label;
      stats.push([label, fmt(f.show(mv(f.name, false)), f.unit === tt('rpmUnit') || f.d === 0 ? 0 : 2) + ' ' + f.unit, '']);
    }

    const linked = members.length > 1;
    cards.push({
      id: (grp.split ? 'weapon1:' : 'weapon:') + P,
      title: tt('wepTitle') + weaponLabel(w) + (linked ? tt('twinTag', { n: members.length }) : ''),
      sub: linked ? members.map((m) => m.pathStr.split('/').pop()).join(' + ') : P,
      stats: stats.slice(0, 4),
      fields,
      keys,
      twinCount: members.length - 1,
      onToggle: grp.size > 1 ? (on) => {
        if (on) tuneUnlinked.delete(grp.id); else tuneUnlinked.add(grp.id);
        renderTuningView();
      } : null,
      hint: [
        hasPitch && ltRows.length ? tt('wepHint') : '',
        magazine ? tt('magHint') : '',
        fire.length ? tt('sharedNote') : '',
        limits && (ownBullets || magazine) ? tt('limitHint') : '',
        grp.size > 1 ? tt('linkHint') : '',
      ].filter(Boolean).join(' '),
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
  const total = thrusts.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
  const stockTotal = jets.reduce((a, j) => a + (tNum(tStock(ctx, j.pathStr, 'thrust')) || 0), 0);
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
  const speedFactor = (t, ratio) => (stockTotal > 0 && ratio > 0 && t >= 0 ? Math.sqrt(t / stockTotal / ratio) : NaN);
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
    const stockIn0 = intakeOf(jets[0], false);
    fields.push({
      key: 'jetY', label: tt('jetY'), unit: 'm', value: fmt(intakeOf(jets[0], true)[1], 3), step: 0.1,
      stock: (stockIn0 ? fmt(stockIn0[1], 3) : tt('none')) + (Number.isFinite(cogY) ? ' · ' + tt('cogY') + ' ' + fmt(cogY, 3) : ''),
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
          const stockAbsent = tStock(ctx, F, c.name) === undefined;
          const unset = stockAbsent && Number.isFinite(c.def) && nearlyEqual(v, c.def);
          const fromText = tCur(ctx, F, c.name) === undefined ? fmt(c.def, 4) + ' (' + tt('globalDefault') + ')' : undefined;
          changes.push({ ctx, pathStr: F, name: c.name, type: 'real', value: v, unset, label: tt(c.labelKey) + ' ' + c.name, fromText });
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

// --- Cards: Fixed-Wing Aircraft & Helicopter (FM BLK) -------------------------
function fmEngineTypes(fmCtx) {
  const types = new Set();
  for (const p of fmCtx.file.params) {
    const m = /^(EngineType\d+)\//.exec(p.pathStr || '');
    if (m) types.add(m[1]);
  }
  if (types.size === 0) {
    for (const p of fmCtx.file.params) {
      const m = /^(Engine\d+)\/(?:Main|Compressor|Temperature)\b/.exec(p.pathStr || '');
      if (m) types.add(m[1]);
    }
  }
  const sorted = [...types].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  // Count how many physical Engine<k> instances reference each EngineType index
  let engCount = 0;
  for (const p of fmCtx.file.params) {
    if (/^Engine\d+$/.test(p.pathStr || '') && p.name === 'Type') engCount++;
  }
  if (engCount === 0 && sorted.length > 0 && /^Engine\d+$/.test(sorted[0])) {
    engCount = sorted.length;
  }
  return { types: sorted, engineCount: Math.max(1, engCount) };
}

function airEngineCard(fmCtx) {
  if (!fmCtx) return null;
  const { types, engineCount } = fmEngineTypes(fmCtx);
  if (types.length === 0) return null;
  const E0 = types[0];
  const mainP = E0 + '/Main';
  const thrP = E0 + '/Main/ThrustMax';
  const engTypeStr = String(tCur(fmCtx, mainP, 'Type') || '').toLowerCase();
  const thrust0 = tNum(tCur(fmCtx, thrP, 'ThrustMax0'));
  const power0 = tNum(tCur(fmCtx, mainP, 'Power'));
  const isJet = engTypeStr === 'jet' || (engTypeStr === '' && thrust0 > 0 && !(power0 > 0));
  const abBoost = tNum(tCur(fmCtx, mainP, 'AfterburnerBoost'));
  const thrBoost = tNum(tCur(fmCtx, mainP, 'ThrottleBoost'));
  const emptyMass = tNum(tCur(fmCtx, 'Mass', 'EmptyMass'));
  const maxFuel = tNum(tCur(fmCtx, 'Mass', 'MaxFuelMass0'));

  const fields = [];
  if (isJet && thrust0 > 0) {
    fields.push({ key: 'thrust', label: tt('airJetThrust'), unit: 'kgf', value: fmt(thrust0, 0), stock: fmt(tNum(tStock(fmCtx, thrP, 'ThrustMax0')), 0), step: 200, min: 10 });
  } else if (power0 > 0) {
    fields.push({ key: 'power', label: tt('airPower'), unit: 'hp', value: fmt(power0, 0), stock: fmt(tNum(tStock(fmCtx, mainP, 'Power')), 0), step: 100, min: 10 });
  }
  if (abBoost > 0) fields.push({ key: 'ab', label: tt('airAbBoost'), unit: '×', value: fmt(abBoost, 3), stock: fmt(tNum(tStock(fmCtx, mainP, 'AfterburnerBoost')), 3), step: 0.05, min: 0.1 });
  if (thrBoost > 0) fields.push({ key: 'tb', label: tt('airThrBoost'), unit: '×', value: fmt(thrBoost, 3), stock: fmt(tNum(tStock(fmCtx, mainP, 'ThrottleBoost')), 3), step: 0.05, min: 0.1 });
  if (emptyMass > 0) fields.push({ key: 'empty', label: tt('airEmptyMass'), unit: 'kg', value: fmt(emptyMass, 0), stock: fmt(tNum(tStock(fmCtx, 'Mass', 'EmptyMass')), 0), step: 200, min: 50 });
  if (maxFuel > 0) fields.push({ key: 'fuel', label: tt('airMaxFuel'), unit: 'kg', value: fmt(maxFuel, 0), stock: fmt(tNum(tStock(fmCtx, 'Mass', 'MaxFuelMass0')), 0), step: 100, min: 10 });
  if (fields.length === 0) return null;

  // Compressor power keys (for piston / turboshaft proportional scaling; supports both EngineType<k> and legacy Engine<k>)
  const compPowerParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Compressor$/i.test(p.pathStr || '') && /^(Power\d*|PowerMax\d*|PowerAtCeiling\d*|PowerConstRPM\d*)$/i.test(p.name));
  // Modern jet/turboshaft throttle-mode ConsumptionMult (the primary fuel burn control on modern aircraft)
  const modeConsParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Main\/Mode\d+$/i.test(p.pathStr || '') && p.name === 'ConsumptionMult' && tNum(p.value) > 0);
  // Legacy / piston specific fuel consumption keys (FuelConsumptionOnIdle/HalfThr/FullThr/WEP)
  const FUEL_CONS_NAMES = ['FuelConsumptionOnIdle', 'FuelConsumptionOnHalfThr', 'FuelConsumptionOnFullThr', 'FuelConsumptionOnWEP'];
  const fuelConsParams = [];
  for (const et of types) {
    for (const fn of FUEL_CONS_NAMES) {
      const p = fmCtx.byKey.get(paramKey(et + '/Main', fn));
      if (p && tNum(p.value) > 0) fuelConsParams.push(p);
    }
  }
  const activeFuelParams = modeConsParams.length > 0 ? modeConsParams : fuelConsParams;
  // Internal fuel tanks (when Mass/SeparateFuelTanks = true)
  const internalTankParams = fmCtx.file.params.filter((p) => {
    if (p.pathStr !== 'Mass/Parts') return false;
    const m = /^tank(\d+)_capacity$/i.exec(p.name);
    if (!m || !(tNum(p.value) > 0)) return false;
    return tStock(fmCtx, 'Mass/Parts', 'tank' + m[1] + '_external') !== true;
  });

  const curFuelScale = activeFuelParams.length > 0
    ? tNum(tCur(fmCtx, activeFuelParams[0].pathStr, activeFuelParams[0].name)) / tNum(activeFuelParams[0].value)
    : 1;
  if (activeFuelParams.length > 0) {
    fields.push({ key: 'fuelScale', label: tt('airFuelScale'), unit: '×', value: fmt(curFuelScale, 3), stock: '1', step: 0.1, min: 0.01 });
    fields.push({ key: 'syncFuel', label: tt('airSyncFuel'), type: 'check', value: true });
  }

  const keys = [
    { ctx: fmCtx, pathStr: 'Mass', name: 'EmptyMass' },
    { ctx: fmCtx, pathStr: 'Mass', name: 'MaxFuelMass0' },
  ];
  for (const et of types) {
    keys.push({ ctx: fmCtx, pathStr: et + '/Main/ThrustMax', name: 'ThrustMax0' });
    keys.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'Power' });
    keys.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'AfterburnerBoost' });
    keys.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'ThrottleBoost' });
  }
  for (const cp of compPowerParams) keys.push({ ctx: fmCtx, pathStr: cp.pathStr, name: cp.name });
  for (const mp of modeConsParams) keys.push({ ctx: fmCtx, pathStr: mp.pathStr, name: mp.name });
  for (const fp of fuelConsParams) keys.push({ ctx: fmCtx, pathStr: fp.pathStr, name: fp.name });
  for (const tp of internalTankParams) keys.push({ ctx: fmCtx, pathStr: tp.pathStr, name: tp.name });

  const stats = [];
  if (isJet && thrust0 > 0) {
    const totKgf = thrust0 * engineCount;
    const abMul = (abBoost > 0 ? abBoost : 1) * (thrBoost > 0 ? thrBoost : 1);
    stats.push([tt('airTotalThrust'), fmt(totKgf, 0) + ' kgf', fmt(totKgf * 0.00980665, 1) + ' kN (' + engineCount + '×)']);
    stats.push([tt('airAbThrust'), fmt(totKgf * abMul, 0) + ' kgf', fmt(totKgf * abMul * 0.00980665, 1) + ' kN']);
    if (emptyMass > 0) stats.push([tt('airTwStat'), fmt((totKgf * abMul) / emptyMass, 2), 'dry ' + fmt(totKgf / emptyMass, 2)]);
  } else if (power0 > 0) {
    const totHp = power0 * engineCount;
    stats.push([tt('airTotalPower'), fmt(totHp, 0) + ' hp', engineCount + ' × ' + fmt(power0, 0)]);
    if (emptyMass > 0) stats.push([tt('pw'), fmt(totHp / (emptyMass / 1000), 1) + ' hp/t', '']);
  }
  if (emptyMass > 0) stats.push([tt('airMassStat'), fmt(emptyMass / 1000, 2) + ' t', maxFuel > 0 ? '+' + fmt(maxFuel / 1000, 2) + ' t' : '']);

  return {
    id: 'air_engine',
    title: tt('airEngTitle'),
    sub: (isJet ? 'Jet' : (engTypeStr || 'Prop')) + ' · ' + engineCount + '× · ' + fmCtx.file.blkPath.split('/').pop(),
    stats: stats.slice(0, 4),
    fields,
    keys,
    hint: tt('airEngHint'),
    compute(st) {
      const changes = [];
      const lines = [];
      const edited = editedFn(fields, st);
      let baseRatio = 1;
      let abRatio = 1;
      const stockThrust0 = tNum(tStock(fmCtx, thrP, 'ThrustMax0'));
      const stockPower0 = tNum(tStock(fmCtx, mainP, 'Power'));
      const stockMaxFuel = tNum(tStock(fmCtx, 'Mass', 'MaxFuelMass0'));
      if (isJet && edited('thrust')) {
        const v = tNum(st.thrust);
        if (v > 0 && thrust0 > 0) {
          baseRatio = v / thrust0;
          const stockRatio = stockThrust0 > 0 ? v / stockThrust0 : baseRatio;
          for (const et of types) {
            const stkT = tNum(tStock(fmCtx, et + '/Main/ThrustMax', 'ThrustMax0'));
            const curT = tNum(tCur(fmCtx, et + '/Main/ThrustMax', 'ThrustMax0'));
            if (stkT > 0 && stockThrust0 > 0) {
              changes.push({ ctx: fmCtx, pathStr: et + '/Main/ThrustMax', name: 'ThrustMax0', type: 'real', value: roundTo(stkT * stockRatio, 1), label: et + '/ThrustMax0' });
            } else if (curT > 0) {
              changes.push({ ctx: fmCtx, pathStr: et + '/Main/ThrustMax', name: 'ThrustMax0', type: 'real', value: roundTo(curT * baseRatio, 1), label: et + '/ThrustMax0' });
            }
          }
        }
      }
      if (!isJet && edited('power')) {
        const v = tNum(st.power);
        if (v > 0 && power0 > 0) {
          baseRatio = v / power0;
          const stockRatio = stockPower0 > 0 ? v / stockPower0 : baseRatio;
          for (const et of types) {
            const stkP = tNum(tStock(fmCtx, et + '/Main', 'Power'));
            const curP = tNum(tCur(fmCtx, et + '/Main', 'Power'));
            if (stkP > 0 && stockPower0 > 0) {
              changes.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'Power', type: 'real', value: roundTo(stkP * stockRatio, 1), label: et + '/Power' });
            } else if (curP > 0) {
              changes.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'Power', type: 'real', value: roundTo(curP * baseRatio, 1), label: et + '/Power' });
            }
          }
          for (const cp of compPowerParams) {
            const stkC = tNum(cp.value);
            const curC = tNum(tCur(fmCtx, cp.pathStr, cp.name));
            if (stkC > 0 && stockPower0 > 0) {
              changes.push({ ctx: fmCtx, pathStr: cp.pathStr, name: cp.name, type: cp.type, value: roundTo(stkC * stockRatio, 1), label: cp.pathStr + '/' + cp.name, silent: true });
            } else if (curC > 0) {
              changes.push({ ctx: fmCtx, pathStr: cp.pathStr, name: cp.name, type: cp.type, value: roundTo(curC * baseRatio, 1), label: cp.pathStr + '/' + cp.name, silent: true });
            }
          }
        }
      }
      if (edited('ab') && tNum(st.ab) > 0) {
        const v = roundTo(tNum(st.ab), 4);
        if (abBoost > 0) abRatio *= v / abBoost;
        for (const et of types) {
          if (tStock(fmCtx, et + '/Main', 'AfterburnerBoost') !== undefined) {
            changes.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'AfterburnerBoost', type: 'real', value: v, label: et + '/AfterburnerBoost' });
          }
        }
      }
      if (edited('tb') && tNum(st.tb) > 0) {
        const v = roundTo(tNum(st.tb), 4);
        if (thrBoost > 0) abRatio *= v / thrBoost;
        for (const et of types) {
          if (tStock(fmCtx, et + '/Main', 'ThrottleBoost') !== undefined) {
            changes.push({ ctx: fmCtx, pathStr: et + '/Main', name: 'ThrottleBoost', type: 'real', value: v, label: et + '/ThrottleBoost' });
          }
        }
      }
      const fuelScaleEdited = activeFuelParams.length > 0 && edited('fuelScale') && tNum(st.fuelScale) > 0;
      const userFuelMul = fuelScaleEdited && curFuelScale > 0 ? (tNum(st.fuelScale) / curFuelScale) : 1;
      const doSyncFuel = Boolean(st.syncFuel) && (baseRatio !== 1 || abRatio !== 1);
      if (activeFuelParams.length > 0 && (fuelScaleEdited || doSyncFuel)) {
        let countScaled = 0;
        for (const fp of activeFuelParams) {
          let div = 1;
          if (doSyncFuel) {
            if (modeConsParams.length > 0) {
              const modeThr = tNum(tCur(fmCtx, fp.pathStr, 'Throttle'));
              const isAbMode = modeThr > 1.01;
              div = isAbMode ? (baseRatio * abRatio) : baseRatio;
            } else {
              div = fp.name === 'FuelConsumptionOnWEP' ? (baseRatio * abRatio) : baseRatio;
            }
          }
          const netMul = userFuelMul / div;
          if (Math.abs(netMul - 1) < 1e-6) continue;
          const curF = tNum(tCur(fmCtx, fp.pathStr, fp.name));
          if (curF > 0) {
            const nextF = Math.max(0.0001, roundTo(curF * netMul, 6));
            changes.push({ ctx: fmCtx, pathStr: fp.pathStr, name: fp.name, type: fp.type, value: nextF, silent: true });
            countScaled++;
          }
        }
        if (countScaled > 0) {
          const dispMul = userFuelMul / (doSyncFuel ? (baseRatio !== 1 ? baseRatio : abRatio) : 1);
          lines.push(tt('airSyncFuelLine', { n: countScaled, m: fmt(dispMul, 3) }));
        }
      }
      if (edited('empty') && tNum(st.empty) > 0) {
        changes.push({ ctx: fmCtx, pathStr: 'Mass', name: 'EmptyMass', type: 'real', value: roundTo(tNum(st.empty), 1), label: 'Mass/EmptyMass' });
      }
      if (edited('fuel') && tNum(st.fuel) > 0) {
        const nextFuel = roundTo(tNum(st.fuel), 1);
        changes.push({ ctx: fmCtx, pathStr: 'Mass', name: 'MaxFuelMass0', type: 'real', value: nextFuel, label: 'Mass/MaxFuelMass0' });
        if (internalTankParams.length > 0 && (stockMaxFuel > 0 || maxFuel > 0)) {
          const tankRatio = stockMaxFuel > 0 ? nextFuel / stockMaxFuel : nextFuel / maxFuel;
          for (const tp of internalTankParams) {
            const baseCap = stockMaxFuel > 0 ? tNum(tp.value) : tNum(tCur(fmCtx, tp.pathStr, tp.name));
            if (baseCap > 0) {
              changes.push({ ctx: fmCtx, pathStr: tp.pathStr, name: tp.name, type: tp.type, value: roundTo(baseCap * tankRatio, 1), silent: true });
            }
          }
          lines.push(tt('airTankSyncLine', { n: internalTankParams.length }));
        }
      }
      return { changes, lines };
    },
  };
}

function airEnvelopeCard(fmCtx) {
  if (!fmCtx) return null;
  const STR = 'Aerodynamics/WingPlane/Strength';
  const hasStrVne = tStock(fmCtx, STR, 'VNE') !== undefined;
  const hasRootVne = tStock(fmCtx, '', 'Vne') !== undefined;
  const vnePath = hasStrVne ? STR : hasRootVne ? '' : null;
  const vneName = hasStrVne ? 'VNE' : 'Vne';
  const hasStrMne = tStock(fmCtx, STR, 'MNE') !== undefined;
  const hasRootMne = tStock(fmCtx, '', 'VneMach') !== undefined;
  const mnePath = hasStrMne ? STR : hasRootMne ? '' : null;
  const mneName = hasStrMne ? 'MNE' : 'VneMach';
  const hasStrCrit = Array.isArray(tStock(fmCtx, STR, 'CritOverload'));
  const hasMassCrit = Array.isArray(tStock(fmCtx, 'Mass', 'WingCritOverload'));
  const critPath = hasStrCrit ? STR : hasMassCrit ? 'Mass' : null;
  const critName = hasStrCrit ? 'CritOverload' : 'WingCritOverload';
  const critCur = critPath !== null ? tCur(fmCtx, critPath, critName) : undefined;
  const critStock = critPath !== null ? tStock(fmCtx, critPath, critName) : undefined;
  const emptyMass = tNum(tCur(fmCtx, 'Mass', 'EmptyMass')) || tNum(tCur(fmCtx, 'Mass', 'Takeoff'));
  const hasCrit = critPath !== null && Array.isArray(critCur) && critCur.length === 2 && Array.isArray(critStock) && critStock.length === 2 && emptyMass > 0;
  const gearParam = fmCtx.file.params.find((p) => p.name === 'GearDestructionIndSpeed');
  const flapParams = fmCtx.file.params
    .filter((p) => /^FlapsDestructionIndSpeedP\d+$/i.test(p.name) && Array.isArray(p.value) && p.value.length === 2)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  const fields = [];
  const keys = [];
  const stats = [];

  if (vnePath !== null) {
    const vneCur = tNum(tCur(fmCtx, vnePath, vneName));
    const vneStk = tNum(tStock(fmCtx, vnePath, vneName));
    fields.push({ key: 'vne', label: tt('airVne'), unit: 'km/h', value: fmt(vneCur, 0), stock: fmt(vneStk, 0), step: 50, min: 100 });
    keys.push({ ctx: fmCtx, pathStr: vnePath, name: vneName });
    if (hasStrVne && hasRootVne) keys.push({ ctx: fmCtx, pathStr: '', name: 'Vne' });
    stats.push([tt('airVneStat'), fmt(vneCur, 0) + ' km/h', tt('stock') + ' ' + fmt(vneStk, 0)]);
  }
  if (mnePath !== null) {
    const mneCur = tNum(tCur(fmCtx, mnePath, mneName));
    const mneStk = tNum(tStock(fmCtx, mnePath, mneName));
    fields.push({ key: 'mne', label: tt('airMne'), unit: 'M', value: fmt(mneCur, 2), stock: fmt(mneStk, 2), step: 0.1, min: 0.3 });
    keys.push({ ctx: fmCtx, pathStr: mnePath, name: mneName });
    if (hasStrMne && hasRootMne) keys.push({ ctx: fmCtx, pathStr: '', name: 'VneMach' });
    stats.push([tt('airMneStat'), 'M ' + fmt(mneCur, 2), tt('stock') + ' ' + fmt(mneStk, 2)]);
  }
  const stockEmptyMass = tNum(tStock(fmCtx, 'Mass', 'EmptyMass')) || tNum(tStock(fmCtx, 'Mass', 'Takeoff')) || emptyMass;
  const nPerG = emptyMass * 9.80665;
  const stockNPerG = stockEmptyMass * 9.80665;
  if (hasCrit) {
    const negG = Number(critCur[0]) / nPerG;
    const posG = Number(critCur[1]) / nPerG;
    const negStk = Number(critStock[0]) / stockNPerG;
    const posStk = Number(critStock[1]) / stockNPerG;
    fields.push({ key: 'posG', label: tt('airPosG'), unit: 'G', value: fmt(posG, 1), stock: fmt(posStk, 1), step: 1, min: 1 });
    fields.push({ key: 'negG', label: tt('airNegG'), unit: 'G', value: fmt(negG, 1), stock: fmt(negStk, 1), step: 1 });
    keys.push({ ctx: fmCtx, pathStr: critPath, name: critName });
    stats.push([tt('airGStat'), '+' + fmt(posG, 1) + ' / ' + fmt(negG, 1) + ' G', '']);
  }
  if (gearParam) {
    const gCur = tNum(tCur(fmCtx, gearParam.pathStr, gearParam.name));
    const gStk = tNum(tStock(fmCtx, gearParam.pathStr, gearParam.name));
    fields.push({ key: 'gear', label: tt('airGearSpd'), unit: 'km/h', value: fmt(gCur, 0), stock: fmt(gStk, 0), step: 50, min: 50 });
    keys.push({ ctx: fmCtx, pathStr: gearParam.pathStr, name: gearParam.name });
  }
  if (flapParams.length > 0) {
    const f0 = flapParams[0];
    const fCur = tCur(fmCtx, f0.pathStr, f0.name);
    const fStk = tStock(fmCtx, f0.pathStr, f0.name);
    if (Array.isArray(fCur) && fCur.length === 2 && Array.isArray(fStk) && fStk.length === 2) {
      fields.push({ key: 'flaps', label: tt('airFlapsSpd'), unit: 'km/h', value: fmt(Number(fCur[1]), 0), stock: fmt(Number(fStk[1]), 0), step: 50, min: 50 });
      for (const fp of flapParams) keys.push({ ctx: fmCtx, pathStr: fp.pathStr, name: fp.name });
    }
  }
  if (fields.length === 0) return null;

  return {
    id: 'air_envelope',
    title: tt('airEnvTitle'),
    sub: fmCtx.file.blkPath.split('/').pop(),
    stats: stats.slice(0, 3),
    fields,
    keys,
    hint: tt('airEnvHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (vnePath !== null && edited('vne') && tNum(st.vne) > 0) {
        const v = roundTo(tNum(st.vne), 1);
        changes.push({ ctx: fmCtx, pathStr: vnePath, name: vneName, type: 'real', value: v, label: (vnePath ? vnePath + '/' : '') + vneName });
        if (hasStrVne && hasRootVne) changes.push({ ctx: fmCtx, pathStr: '', name: 'Vne', type: 'real', value: v, label: 'Vne' });
      }
      if (mnePath !== null && edited('mne') && tNum(st.mne) > 0) {
        const mVal = roundTo(tNum(st.mne), 3);
        changes.push({ ctx: fmCtx, pathStr: mnePath, name: mneName, type: 'real', value: mVal, label: mneName });
        if (hasStrMne && hasRootMne) changes.push({ ctx: fmCtx, pathStr: '', name: 'VneMach', type: 'real', value: mVal, label: 'VneMach' });
      }
      if (hasCrit && (edited('posG') || edited('negG'))) {
        const posN = edited('posG') && tNum(st.posG) > 0 ? Math.round(tNum(st.posG) * nPerG) : Number(critCur[1]);
        const negIn = tNum(st.negG);
        const negN = edited('negG') && Number.isFinite(negIn) && Math.abs(negIn) >= 0.5 ? (Math.round(-Math.abs(negIn) * nPerG) || 0) : Number(critCur[0]);
        changes.push({ ctx: fmCtx, pathStr: critPath, name: critName, type: 'point2', value: [negN, posN], label: critName });
      }
      if (gearParam && edited('gear') && tNum(st.gear) > 0) {
        changes.push({ ctx: fmCtx, pathStr: gearParam.pathStr, name: gearParam.name, type: 'real', value: roundTo(tNum(st.gear), 1), label: gearParam.name });
      }
      if (flapParams.length > 0 && edited('flaps') && tNum(st.flaps) > 0) {
        const f0 = flapParams[0];
        const stockBaseSpd = Number(f0.value[1]);
        const curBaseSpd = Number((tCur(fmCtx, f0.pathStr, f0.name) || f0.value)[1]);
        const baseSpd = stockBaseSpd > 0 ? stockBaseSpd : curBaseSpd;
        if (baseSpd > 0) {
          const ratio = tNum(st.flaps) / baseSpd;
          for (const fp of flapParams) {
            const src = stockBaseSpd > 0 ? fp.value : (tCur(fmCtx, fp.pathStr, fp.name) || fp.value);
            changes.push({ ctx: fmCtx, pathStr: fp.pathStr, name: fp.name, type: 'point2', value: [Number(src[0]), roundTo(Number(src[1]) * ratio, 1)], label: fp.name });
          }
        }
      }
      return { changes };
    },
  };
}

function airThermalCard(fmCtx) {
  if (!fmCtx) return null;
  const boilParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Temperature$/i.test(p.pathStr || '') && /^(WaterBoilingTemperature|OilBoilingTemperature)$/i.test(p.name));
  const loadTempParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Temperature\/Load\d+$/i.test(p.pathStr || '') && /^(WaterTemperature|OilTemperature)$/i.test(p.name));
  const workParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Temperature\/Load\d+$/i.test(p.pathStr || '') && p.name === 'WorkTime');
  const recParams = fmCtx.file.params.filter((p) => /^Engine(?:Type)?\d+\/Temperature\/Load\d+$/i.test(p.pathStr || '') && p.name === 'RecoverTime');
  if (boilParams.length === 0 && workParams.length === 0) return null;

  const waterBoil = boilParams.find((p) => p.name === 'WaterBoilingTemperature');
  const oilBoil = boilParams.find((p) => p.name === 'OilBoilingTemperature');
  const refTempParam = waterBoil || oilBoil || loadTempParams[0];
  const curScale = refTempParam && tNum(refTempParam.value) > 0 ? tNum(tCur(fmCtx, refTempParam.pathStr, refTempParam.name)) / tNum(refTempParam.value) : 1;
  const finPosMin = (arr) => { const f = arr.filter((x) => Number.isFinite(x) && x > 0); return f.length ? Math.min(...f) : NaN; };
  const finMax = (arr) => { const f = arr.filter(Number.isFinite); return f.length ? Math.max(...f) : NaN; };
  const minWork = finPosMin(workParams.map((p) => tNum(tCur(fmCtx, p.pathStr, p.name))));
  const stockMinWork = finPosMin(workParams.map((p) => tNum(p.value)));
  const maxRec = finMax(recParams.map((p) => tNum(tCur(fmCtx, p.pathStr, p.name))));
  const stockMaxRec = finMax(recParams.map((p) => tNum(p.value)));

  const fields = [];
  if (refTempParam) fields.push({ key: 'tScale', label: tt('airTempScale'), unit: '×', value: fmt(curScale, 2), stock: '1', step: 0.25, min: 0.5 });
  if (workParams.length && Number.isFinite(stockMinWork)) fields.push({ key: 'work', label: tt('airWorkTime'), unit: 's', value: fmt(minWork, 0), stock: fmt(stockMinWork, 0), step: 600, min: 1 });
  if (recParams.length && Number.isFinite(stockMaxRec)) fields.push({ key: 'rec', label: tt('airRecTime'), unit: 's', value: fmt(maxRec, 1), stock: fmt(stockMaxRec, 1), step: 10, min: 0.1 });

  const keys = [...boilParams, ...loadTempParams, ...workParams, ...recParams].map((p) => ({ ctx: fmCtx, pathStr: p.pathStr, name: p.name }));
  const stats = [];
  if (waterBoil) stats.push([tt('airWaterBoil'), fmt(tNum(tCur(fmCtx, waterBoil.pathStr, waterBoil.name)), 0) + ' °C', tt('stock') + ' ' + fmt(tNum(waterBoil.value), 0)]);
  if (oilBoil) stats.push([tt('airOilBoil'), fmt(tNum(tCur(fmCtx, oilBoil.pathStr, oilBoil.name)), 0) + ' °C', tt('stock') + ' ' + fmt(tNum(oilBoil.value), 0)]);
  if (workParams.length) stats.push([tt('airLoadTiers'), String(workParams.length), fmt(minWork, 0) + ' s']);

  return {
    id: 'air_thermal',
    title: tt('airThmTitle'),
    sub: fmCtx.file.blkPath.split('/').pop(),
    stats,
    fields,
    keys,
    hint: tt('airThmHint'),
    compute(st) {
      const changes = [];
      const lines = [];
      const edited = editedFn(fields, st);
      if (refTempParam && edited('tScale') && tNum(st.tScale) > 0) {
        const sc = tNum(st.tScale);
        let scaledTempCnt = 0;
        for (const p of [...boilParams, ...loadTempParams]) {
          const baseT = tNum(p.value);
          if (!(baseT > 0)) continue;
          changes.push({ ctx: fmCtx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(baseT * sc, 1), silent: true });
          scaledTempCnt++;
        }
        if (scaledTempCnt > 0) {
          lines.push(tt('airTempScale') + ': ×' + fmt(curScale, 2) + ' → ×' + fmt(sc, 2) + ' (' + scaledTempCnt + (lang === 'zh' ? ' 项)' : ' params)'));
        }
      }
      if (workParams.length && edited('work') && tNum(st.work) > 0) {
        const wv = roundTo(tNum(st.work), 1);
        // The field is the shortest positive tier; every positive tier scales by the same ratio from stock so Load0/Load1 keep their spread.
        const wf = stockMinWork > 0 ? wv / stockMinWork : NaN;
        let scaledWork = 0;
        for (const p of workParams) {
          const base = tNum(p.value);
          if (!(base > 0)) continue;
          const v = Number.isFinite(wf) ? roundTo(base * wf, 1) : wv;
          changes.push({ ctx: fmCtx, pathStr: p.pathStr, name: p.name, type: p.type, value: v, silent: true });
          scaledWork++;
        }
        if (scaledWork > 0) {
          lines.push(tt('airWorkTime') + ': ' + fmt(minWork, 0) + ' → ' + fmt(wv, 0) + ' s (' + scaledWork + (lang === 'zh' ? ' 档)' : ' tiers)'));
        }
      }
      if (recParams.length && edited('rec') && tNum(st.rec) > 0) {
        const rv = roundTo(tNum(st.rec), 1);
        const rf = stockMaxRec > 0 ? rv / stockMaxRec : NaN;
        let scaledRec = 0;
        for (const p of recParams) {
          const base = tNum(p.value);
          if (!(base > 0)) continue;
          const v = Number.isFinite(rf) ? roundTo(base * rf, 1) : rv;
          changes.push({ ctx: fmCtx, pathStr: p.pathStr, name: p.name, type: p.type, value: v, silent: true });
          scaledRec++;
        }
        if (scaledRec > 0) {
          lines.push(tt('airRecTime') + ': ' + fmt(maxRec, 1) + ' → ' + fmt(rv, 1) + ' s (' + scaledRec + (lang === 'zh' ? ' 档)' : ' tiers)'));
        }
      }
      return { changes, lines };
    },
  };
}

// --- Cards: Naval Vessels (ShipPhys & Damage Control) -------------------------
function navalPropulsionCard(ctx) {
  const E = 'ShipPhys/engines';
  const RUDDER_RE = /^ShipPhys\/hydrodynamics\/rudder(?:\[\d+\])?$/i;
  const stockMaxSpdMs = tNum(tStock(ctx, E, 'maxSpeed'));
  const maxSpdMs = tNum(tCur(ctx, E, 'maxSpeed'));
  if (!(stockMaxSpdMs > 0 || maxSpdMs > 0)) return null;
  const stockMaxRevMs = tNum(tStock(ctx, E, 'maxReverseSpeed'));
  const maxRevMs = tNum(tCur(ctx, E, 'maxReverseSpeed'));
  const stockHp = tNum(tStock(ctx, E, 'horsePowers'));
  const hp = tNum(tCur(ctx, E, 'horsePowers'));
  const massKg = tNum(tCur(ctx, 'ShipPhys/mass', 'Empty'));
  const rudAreaParams = ctx.file.params.filter((p) => RUDDER_RE.test(p.pathStr || '') && p.name === 'area' && tNum(p.value) > 0);
  const rudDeflParams = ctx.file.params.filter((p) => RUDDER_RE.test(p.pathStr || '') && p.name === 'deflection' && tNum(p.value) > 0);
  const rudArea = rudAreaParams.length ? tNum(tCur(ctx, rudAreaParams[0].pathStr, 'area')) : NaN;
  const rudDefl = rudDeflParams.length ? tNum(tCur(ctx, rudDeflParams[0].pathStr, 'deflection')) : NaN;
  const fwdCurve = ctx.byKey.get(paramKey(E + '/speedToTime', 'row'));
  const revCurve = ctx.byKey.get(paramKey(E + '/reverseSpeedToTime', 'row'));
  const stockRootMaxFwd = tNum(tStock(ctx, '', 'maxFwdSpeed'));

  const msToKmh = (v) => v * 3.6;
  const msToKn = (v) => v * 1.943844;

  const fields = [
    { key: 'fwd', label: tt('navFwdSpd'), unit: 'km/h', value: fmt(msToKmh(maxSpdMs), 1), stock: fmt(msToKmh(stockMaxSpdMs), 1), step: 5, min: 5 },
  ];
  const keys = [{ ctx, pathStr: E, name: 'maxSpeed' }];
  if (fwdCurve) keys.push({ ctx, pathStr: E + '/speedToTime', name: 'row' });
  if (tStock(ctx, '', 'maxFwdSpeed') !== undefined) keys.push({ ctx, pathStr: '', name: 'maxFwdSpeed' });

  if (stockMaxRevMs > 0) {
    fields.push({ key: 'rev', label: tt('navRevSpd'), unit: 'km/h', value: fmt(msToKmh(maxRevMs), 1), stock: fmt(msToKmh(stockMaxRevMs), 1), step: 2, min: 1 });
    keys.push({ ctx, pathStr: E, name: 'maxReverseSpeed' });
    if (revCurve) keys.push({ ctx, pathStr: E + '/reverseSpeedToTime', name: 'row' });
  }
  if (stockHp > 0) {
    fields.push({ key: 'hp', label: tt('navHp'), unit: 'hp', value: fmt(hp, 0), stock: fmt(stockHp, 0), step: 5000, min: 100 });
    keys.push({ ctx, pathStr: E, name: 'horsePowers' });
  }
  if (rudAreaParams.length > 0) {
    fields.push({ key: 'rArea', label: tt('navRudArea'), unit: 'm²', value: fmt(rudArea, 1), stock: fmt(tNum(rudAreaParams[0].value), 1), step: 2, min: 0.5 });
    for (const rp of rudAreaParams) keys.push({ ctx, pathStr: rp.pathStr, name: 'area' });
  }
  if (rudDeflParams.length > 0) {
    fields.push({ key: 'rDefl', label: tt('navRudDefl'), unit: '°', value: fmt(rudDefl, 1), stock: fmt(tNum(rudDeflParams[0].value), 1), step: 2, min: 5 });
    for (const rp of rudDeflParams) keys.push({ ctx, pathStr: rp.pathStr, name: 'deflection' });
  }

  const stats = [
    [tt('navFwdStat'), fmt(msToKmh(maxSpdMs), 1) + ' km/h', fmt(msToKn(maxSpdMs), 1) + ' kn'],
    [tt('navRevStat'), maxRevMs > 0 ? fmt(msToKmh(maxRevMs), 1) + ' km/h' : '-', maxRevMs > 0 ? fmt(msToKn(maxRevMs), 1) + ' kn' : ''],
    [tt('navDispStat'), massKg > 0 ? fmt(massKg / 1000, 0) + ' t' : '-', hp > 0 ? fmt(hp, 0) + ' hp' : ''],
  ];

  const scaleSpeedCurve = (p, ratio) => {
    const src = p.value;
    if (!Array.isArray(src)) return null;
    if (p.repeated) {
      return src.map((row) => (Array.isArray(row) && row.length === 2 ? [roundTo(Number(row[0]) * ratio, 2), Number(row[1])] : row));
    }
    return src.length === 2 ? [roundTo(Number(src[0]) * ratio, 2), Number(src[1])] : null;
  };

  return {
    id: 'naval_propulsion',
    title: tt('navPropTitle'),
    sub: E,
    stats,
    fields,
    keys,
    hint: tt('navPropHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (edited('fwd') && tNum(st.fwd) > 0) {
        const nextMs = roundTo(tNum(st.fwd) / 3.6, 3);
        const stockRatio = stockMaxSpdMs > 0 ? nextMs / stockMaxSpdMs : (maxSpdMs > 0 ? nextMs / maxSpdMs : 1);
        changes.push({ ctx, pathStr: E, name: 'maxSpeed', type: 'real', value: nextMs, label: tt('navFwdSpd') + ' (' + fmt(tNum(st.fwd), 1) + ' km/h)' });
        if (tStock(ctx, '', 'maxFwdSpeed') !== undefined) {
          const nextRoot = stockRootMaxFwd > 0 && stockMaxSpdMs > 0 ? roundTo(stockRootMaxFwd * stockRatio, 1) : roundTo(tNum(st.fwd), 1);
          changes.push({ ctx, pathStr: '', name: 'maxFwdSpeed', type: 'real', value: nextRoot, label: 'maxFwdSpeed', silent: true });
        }
        if (fwdCurve) {
          const scaled = scaleSpeedCurve(fwdCurve, stockRatio);
          if (scaled) changes.push({ ctx, pathStr: fwdCurve.pathStr, name: 'row', type: fwdCurve.type, value: scaled, repeated: fwdCurve.repeated, silent: true });
        }
      }
      if (stockMaxRevMs > 0 && edited('rev') && tNum(st.rev) > 0) {
        const nextMs = roundTo(tNum(st.rev) / 3.6, 3);
        const stockRatio = nextMs / stockMaxRevMs;
        changes.push({ ctx, pathStr: E, name: 'maxReverseSpeed', type: 'real', value: nextMs, label: tt('navRevSpd') + ' (' + fmt(tNum(st.rev), 1) + ' km/h)' });
        if (revCurve) {
          const scaled = scaleSpeedCurve(revCurve, stockRatio);
          if (scaled) changes.push({ ctx, pathStr: revCurve.pathStr, name: 'row', type: revCurve.type, value: scaled, repeated: revCurve.repeated, silent: true });
        }
      }
      if (stockHp > 0 && edited('hp') && tNum(st.hp) > 0) changes.push({ ctx, pathStr: E, name: 'horsePowers', type: 'real', value: roundTo(tNum(st.hp), 0), label: 'horsePowers' });
      if (rudAreaParams.length > 0 && edited('rArea') && tNum(st.rArea) > 0) {
        const stockA0 = tNum(rudAreaParams[0].value);
        const aRatio = stockA0 > 0 ? tNum(st.rArea) / stockA0 : 1;
        rudAreaParams.forEach((rp, idx) => {
          const v = idx === 0 ? roundTo(tNum(st.rArea), 2) : roundTo(tNum(rp.value) * aRatio, 2);
          changes.push({ ctx, pathStr: rp.pathStr, name: 'area', type: 'real', value: v, label: 'rudder/area', silent: idx > 0 });
        });
      }
      if (rudDeflParams.length > 0 && edited('rDefl') && tNum(st.rDefl) > 0) {
        const dVal = roundTo(tNum(st.rDefl), 1);
        rudDeflParams.forEach((rp, idx) => {
          changes.push({ ctx, pathStr: rp.pathStr, name: 'deflection', type: 'real', value: dVal, label: 'rudder/deflection', silent: idx > 0 });
        });
      }
      return { changes };
    },
  };
}

function navalSurvivabilityCard(ctx) {
  const DC = 'shipDamageControl';
  const BR = 'breaches';
  const stockDcCoeff = tNum(tStock(ctx, DC, 'shipDamageControlCoeff'));
  const stockRepSpd = tNum(tStock(ctx, BR, 'repairSpeed'));
  const stockMinCalM = tNum(tStock(ctx, BR, 'minCaliberToBreach'));
  const stockMaxHeel = tNum(tStock(ctx, BR, 'maxHeelingAngle'));
  const stockDrownTime = tNum(tStock(ctx, BR, 'fatalBreachDrownTime'));
  if (!(stockDcCoeff > 0 || stockRepSpd > 0 || stockMinCalM > 0 || stockMaxHeel > 0 || stockDrownTime > 0)) return null;

  const dcCoeff = tNum(tCur(ctx, DC, 'shipDamageControlCoeff'));
  const repSpd = tNum(tCur(ctx, BR, 'repairSpeed'));
  const minCalM = tNum(tCur(ctx, BR, 'minCaliberToBreach'));
  const maxHeel = tNum(tCur(ctx, BR, 'maxHeelingAngle'));
  const drownTime = tNum(tCur(ctx, BR, 'fatalBreachDrownTime'));

  const fields = [];
  const keys = [];
  const stats = [];

  if (stockDcCoeff > 0) {
    fields.push({ key: 'dc', label: tt('navDcCoeff'), unit: '', value: fmt(dcCoeff, 3), stock: fmt(stockDcCoeff, 3), step: 0.2, min: 0.05 });
    keys.push({ ctx, pathStr: DC, name: 'shipDamageControlCoeff' });
    stats.push([tt('navDcStat'), fmt(dcCoeff, 2), tt('stock') + ' ' + fmt(stockDcCoeff, 2)]);
  }
  if (stockRepSpd > 0) {
    fields.push({ key: 'rep', label: tt('navRepSpd'), unit: '', value: fmt(repSpd, 1), stock: fmt(stockRepSpd, 1), step: 5, min: 1 });
    keys.push({ ctx, pathStr: BR, name: 'repairSpeed' });
    stats.push([tt('navRepStat'), fmt(repSpd, 1), '']);
  }
  if (stockMinCalM > 0) {
    fields.push({ key: 'cal', label: tt('navMinCal'), unit: 'mm', value: fmt(minCalM * 1000, 0), stock: fmt(stockMinCalM * 1000, 0), step: 20, min: 1 });
    keys.push({ ctx, pathStr: BR, name: 'minCaliberToBreach' });
    stats.push([tt('navCalStat'), fmt(minCalM * 1000, 0) + ' mm', '']);
  }
  if (stockMaxHeel > 0) {
    fields.push({ key: 'heel', label: tt('navMaxHeel'), unit: '°', value: fmt(maxHeel, 1), stock: fmt(stockMaxHeel, 1), step: 5, min: 5 });
    keys.push({ ctx, pathStr: BR, name: 'maxHeelingAngle' });
  }
  if (stockDrownTime > 0) {
    fields.push({ key: 'drown', label: tt('navDrownTime'), unit: 's', value: fmt(drownTime, 0), stock: fmt(stockDrownTime, 0), step: 15, min: 5 });
    keys.push({ ctx, pathStr: BR, name: 'fatalBreachDrownTime' });
  }

  return {
    id: 'naval_surv',
    title: tt('navSurvTitle'),
    sub: DC + ' / ' + BR,
    stats: stats.slice(0, 3),
    fields,
    keys,
    hint: tt('navSurvHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (stockDcCoeff > 0 && edited('dc') && tNum(st.dc) > 0) changes.push({ ctx, pathStr: DC, name: 'shipDamageControlCoeff', type: 'real', value: roundTo(tNum(st.dc), 4), label: 'shipDamageControlCoeff' });
      if (stockRepSpd > 0 && edited('rep') && tNum(st.rep) > 0) changes.push({ ctx, pathStr: BR, name: 'repairSpeed', type: 'real', value: roundTo(tNum(st.rep), 2), label: 'breaches/repairSpeed' });
      if (stockMinCalM > 0 && edited('cal') && tNum(st.cal) > 0) changes.push({ ctx, pathStr: BR, name: 'minCaliberToBreach', type: 'real', value: roundTo(tNum(st.cal) / 1000, 4), label: 'minCaliberToBreach (' + fmt(tNum(st.cal), 0) + ' mm)' });
      if (stockMaxHeel > 0 && edited('heel') && tNum(st.heel) > 0) changes.push({ ctx, pathStr: BR, name: 'maxHeelingAngle', type: 'real', value: roundTo(tNum(st.heel), 1), label: 'maxHeelingAngle' });
      if (stockDrownTime > 0 && edited('drown') && tNum(st.drown) > 0) changes.push({ ctx, pathStr: BR, name: 'fatalBreachDrownTime', type: 'real', value: roundTo(tNum(st.drown), 1), label: 'fatalBreachDrownTime' });
      return { changes };
    },
  };
}

// --- Cards: Aircraft / Helicopter WeaponSlots (Cannons & Countermeasures) -----
function airSlotsCards(ctx, weaponCtxByBlk) {
  if (!ctx) return [];
  const slotWeapons = new Map();
  const SLOT_WEP_RE = /^WeaponSlots\/.*\/Weapon(?:\[\d+\])?$/;
  for (const p of ctx.file.params) {
    if (!SLOT_WEP_RE.test(p.pathStr || '')) continue;
    let w = slotWeapons.get(p.pathStr);
    if (!w) { w = { pathStr: p.pathStr, trigger: '', blk: '' }; slotWeapons.set(p.pathStr, w); }
    const nl = p.name.toLowerCase();
    const curVal = tCur(ctx, p.pathStr, p.name);
    if (nl === 'trigger') w.trigger = String(curVal || '');
    if (nl === 'blk') w.blk = String(curVal || '').replace(/\\/g, '/').toLowerCase();
  }
  const byGroup = new Map();
  for (const w of slotWeapons.values()) {
    if (!w.blk || /dummy/.test(w.blk)) continue;
    const tl = w.trigger.toLowerCase();
    const isCm = tl === 'countermeasures' || /countermeasure|flare|chaff/.test(w.blk);
    const isGun = tl === 'cannon' || tl === 'machinegun' || tl === 'additionalguns' || (/^gunner\d+$/.test(tl) && /cannon|gun/.test(w.blk));
    if (!isCm && !isGun) continue;
    const bp = ctx.byKey.get(paramKey(w.pathStr, 'bullets'));
    const bulSig = bp ? (bp.repeated && Array.isArray(bp.value)
      ? 'arr:' + bp.value.length + ':' + bp.value.reduce((a, b) => a + (Number(b) || 0), 0)
      : 'num:' + String(bp.value)) : 'none';
    const key = (isCm ? 'cm|' : 'gun|') + w.blk + '|' + bulSig;
    if (!byGroup.has(key)) byGroup.set(key, { isCm, blk: w.blk, trigger: w.trigger, members: [] });
    byGroup.get(key).members.push(w);
  }

  const cards = [];
  for (const [gKey, g] of byGroup.entries()) {
    const bulOwner = g.members.find((m) => ctx.byKey.has(paramKey(m.pathStr, 'bullets'))) || g.members[0];
    const P = bulOwner.pathStr;
    const blkShort = g.blk.split('/').pop().replace(/\.blk$/i, '');
    const bulParam = ctx.byKey.get(paramKey(P, 'bullets'));
    const bulCurRaw = tCur(ctx, P, 'bullets');
    const bulStkRaw = tStock(ctx, P, 'bullets');
    const isRepBul = Boolean(bulParam && bulParam.repeated && Array.isArray(bulCurRaw));
    const bulCur = isRepBul ? bulCurRaw.reduce((a, b) => a + (Number(b) || 0), 0) : tNum(bulCurRaw);
    const bulStk = isRepBul && Array.isArray(bulStkRaw) ? bulStkRaw.reduce((a, b) => a + (Number(b) || 0), 0) : tNum(bulStkRaw);
    const wctx = weaponCtxByBlk.get(g.blk) || null;
    const freqStock = !g.isCm ? tNum(mountValue(ctx, wctx, P, 'shotFreq', true)) : NaN;
    const freqCur = !g.isCm ? tNum(mountValue(ctx, wctx, P, 'shotFreq', false)) : NaN;

    const fields = [];
    const keys = [];
    if (bulParam && Number.isFinite(bulCur)) {
      fields.push({
        key: 'bullets',
        label: g.isCm ? tt('airCmBullets') : tt('bullets'),
        unit: tt('rounds'),
        value: fmt(bulCur, 0),
        stock: fmt(bulStk, 0),
        step: g.isCm ? 32 : 50,
        min: 1,
      });
      for (const m of g.members) keys.push({ ctx, pathStr: m.pathStr, name: 'bullets' });
    }
    if (!g.isCm && freqStock > 0) {
      fields.push({
        key: 'rpm',
        label: tt('fireRate'),
        unit: tt('rpmUnit'),
        value: fmt(freqCur * 60, 0),
        stock: fmt(freqStock * 60, 0),
        step: 100,
        min: 10,
      });
      for (const m of g.members) keys.push({ ctx, pathStr: m.pathStr, name: 'shotFreq' });
    }
    if (fields.length === 0) continue;

    const stats = [];
    if (Number.isFinite(bulCur)) stats.push([g.isCm ? tt('airCmBullets') : tt('bullets'), fmt(bulCur, 0), tt('stock') + ' ' + fmt(bulStk, 0)]);
    stats.push([tt('airCmSlots'), String(g.members.length), blkShort]);
    if (!g.isCm && freqCur > 0) stats.push([tt('fireRate'), fmt(freqCur * 60, 0) + ' ' + tt('rpmUnit'), '']);

    const scaleRepeatedBullets = (origArr, targetTotal) => {
      const nums = origArr.map((x) => Math.max(0, Number(x) || 0));
      const posIdx = nums.map((x, i) => (x > 0 ? i : -1)).filter((i) => i >= 0);
      if (posIdx.length === 0) return origArr.map(() => 0);
      const oldSum = posIdx.reduce((a, i) => a + nums[i], 0);
      const exact = posIdx.map((i) => (nums[i] * targetTotal) / oldSum);
      const floors = exact.map((e) => Math.floor(e));
      let rem = targetTotal - floors.reduce((a, b) => a + b, 0);
      const order = exact.map((e, k) => ({ k, frac: e - floors[k] })).sort((a, b) => b.frac - a.frac);
      for (let r = 0; r < order.length && rem > 0; r++, rem--) floors[order[r].k] += 1;
      const out = nums.map(() => 0);
      posIdx.forEach((i, k) => { out[i] = floors[k]; });
      return out;
    };

    cards.push({
      id: 'airslot:' + gKey,
      title: (g.isCm ? tt('airCmTitle') : (tt('airGunTitle') + blkShort)) + (g.members.length > 1 ? ' ×' + g.members.length : ''),
      sub: g.blk.split('/').pop(),
      stats,
      fields,
      keys,
      hint: g.isCm ? tt('airCmHint') : tt('airGunHint'),
      compute(st) {
        const changes = [];
        const edited = editedFn(fields, st);
        if (bulParam && edited('bullets') && tNum(st.bullets) > 0) {
          const nextTotal = Math.round(tNum(st.bullets));
          g.members.forEach((m, idx) => {
            const mp = ctx.byKey.get(paramKey(m.pathStr, 'bullets'));
            if (!mp) return;
            if (mp.repeated && Array.isArray(mp.value)) {
              const scaled = scaleRepeatedBullets(mp.value, nextTotal);
              changes.push({ ctx, pathStr: m.pathStr, name: 'bullets', type: 'int', value: scaled, repeated: true, label: tt('bullets'), twin: idx > 0 });
            } else {
              changes.push({ ctx, pathStr: m.pathStr, name: 'bullets', type: 'int', value: nextTotal, label: g.isCm ? tt('airCmBullets') : tt('bullets'), twin: idx > 0 });
            }
          });
        }
        if (!g.isCm && freqStock > 0 && edited('rpm') && tNum(st.rpm) > 0) {
          const nextFreq = roundTo(tNum(st.rpm) / 60, 4);
          const fileFreq = wctx ? tCur(wctx, '', 'shotFreq') : undefined;
          g.members.forEach((m, idx) => {
            const stockOwn = tStock(ctx, m.pathStr, 'shotFreq');
            const unset = stockOwn === undefined && fileFreq !== undefined && nearlyEqual(nextFreq, fileFreq);
            const fromText = fmtVal(mountValue(ctx, wctx, m.pathStr, 'shotFreq', false));
            changes.push({ ctx, pathStr: m.pathStr, name: 'shotFreq', type: 'real', value: nextFreq, unset, fromText, label: tt('fireRate') + ' (' + fmt(tNum(st.rpm), 0) + ' ' + tt('rpmUnit') + ')', twin: idx > 0 });
          });
        }
        return { changes };
      },
    });
  }
  return cards;
}

// --- Card: Unified Missile / Rocket Selector & Quick Tuning (ALL vehicle ordnance) ---
const tuneOrdnanceCache = new Map();
const tuneOrdnanceInFlight = new Set();
const tuneOrdnanceFailed = new Set();
let tuneSelectedOrdnance = '';
let tuneOrdnanceVehId = '';

function listVehicleOrdnanceBlks() {
  if (!currentDetail) return { list: [], hasDefaultSibling: new Set() };
  const seen = new Set();
  const rawList = [];
  const allCandidates = [...(currentDetail.availableAcesBlks || []), ...draftAcesByFile.keys()];
  for (const ovMap of draftAcesByFile.values()) {
    for (const op of ovMap.values()) {
      if (op.name && op.name.toLowerCase() === 'blk' && typeof op.value === 'string') {
        allCandidates.push(op.value.trim().replace(/\\/g, '/').replace(/^\/+/, ''));
      }
    }
  }
  for (const raw of allCandidates) {
    const low = String(raw || '').toLowerCase();
    if (!low.endsWith('.blk')) continue;
    if (!(low.includes('/rocketguns/') || low.includes('/bombguns/') || low.includes('/torpedoes/') || /\/navalmodels_weapons\/.*rocket_launcher/.test(low))) continue;
    if (/countermeasure|flare|chaff|dummy_weapon/.test(low)) continue;
    if (seen.has(low)) continue;
    seen.add(low);
    rawList.push(raw);
  }
  rawList.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const hasDefaultSibling = new Set();
  const list = [];
  for (const item of rawList) {
    const low = item.toLowerCase();
    if (low.endsWith('_default.blk')) {
      const baseLow = low.slice(0, -'_default.blk'.length) + '.blk';
      if (seen.has(baseLow)) {
        hasDefaultSibling.add(baseLow);
        continue; // merged into base missile (backend auto-syncs _default sibling!)
      }
    }
    list.push(item);
  }
  return { list, hasDefaultSibling };
}

function ordnanceCards(weaponCtxByBlk) {
  if (!currentDetail) return [];
  if (tuneOrdnanceVehId !== currentDetail.id) {
    tuneOrdnanceVehId = currentDetail.id;
    tuneSelectedOrdnance = '';
    tuneOrdnanceFailed.clear();
  }
  const { list: allBlks, hasDefaultSibling } = listVehicleOrdnanceBlks();
  if (allBlks.length === 0) return [];

  if (!tuneSelectedOrdnance || !allBlks.some((b) => b.toLowerCase() === tuneSelectedOrdnance.toLowerCase())) {
    tuneSelectedOrdnance = allBlks[0];
  }
  const selLower = tuneSelectedOrdnance.toLowerCase();
  let wctx = weaponCtxByBlk.get(selLower) || tuneOrdnanceCache.get(selLower) || null;
  if (wctx && wctx.ov !== getOrCreateAcesFileMap(wctx.file.blkPath)) {
    wctx = makeTuneCtx(wctx.file);
    tuneCacheSet(tuneOrdnanceCache, selLower, wctx);
  }

  const options = allBlks.map((b) => {
    const low = b.toLowerCase();
    const short = b.split('/').pop().replace(/\.blk$/i, '');
    const defLow = low.endsWith('.blk') ? low.slice(0, -4) + '_default.blk' : '';
    const hasMod = (draftAcesByFile.get(low)?.size || 0) > 0 || (defLow && (draftAcesByFile.get(defLow)?.size || 0) > 0);
    const syncTag = hasDefaultSibling.has(low) ? (lang === 'zh' ? ' (含白板同步)' : ' (+default)') : '';
    return [low, short + syncTag + (hasMod ? (lang === 'zh' ? ' ● 已改' : ' ● Mod') : '')];
  });

  if (!wctx) {
    const failed = tuneOrdnanceFailed.has(selLower);
    if (!failed && !tuneOrdnanceInFlight.has(selLower)) {
      tuneOrdnanceInFlight.add(selLower);
      const reqId = currentDetail.id;
      const targetPath = tuneSelectedOrdnance;
      apiGet('/blk/aces?id=' + encodeURIComponent(reqId) + '&path=' + encodeURIComponent(targetPath)).then((res) => {
        tuneOrdnanceInFlight.delete(selLower);
        if (res && res.ok) {
          tuneOrdnanceFailed.delete(selLower);
          tuneCacheSet(tuneOrdnanceCache, selLower, makeTuneCtx(res));
        } else {
          tuneOrdnanceFailed.add(selLower);
        }
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      }).catch(() => {
        tuneOrdnanceInFlight.delete(selLower);
        tuneOrdnanceFailed.add(selLower);
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      });
    }
    return [{
      id: 'ord_picker',
      title: tt('ordTitle') + ' (' + allBlks.length + ')',
      sub: tuneSelectedOrdnance.split('/').pop(),
      stats: [],
      fields: [{ key: 'ordBlk', label: tt('ordSelect'), type: 'select', value: selLower, options }],
      keys: [],
      hint: failed ? tt('ordNoParams') : tt('loading'),
      onSelectOrdnance(nextLower) {
        if (nextLower === selLower) return;
        tuneOrdnanceFailed.delete(nextLower);
        tuneSelectedOrdnance = allBlks.find((b) => b.toLowerCase() === nextLower) || nextLower;
        tuneState.delete('ord_picker');
        renderTuningView();
      },
      compute() { return { changes: [] }; },
    }];
  }

  // Where the payload's parameters live: a missile/rocket file has a root `rocket` block, a naval launcher a
  // `bullet/rocket` block repeated in each belt, a bomb `bomb` and a torpedo `torpedo`. Every block of that
  // kind is written together, so all belts of a launcher stay identical.
  const kind = /\/bombguns\//.test(selLower) ? 'bomb' : /\/torpedoes\//.test(selLower) ? 'torpedo' : 'rocket';
  const rootRe = kind === 'bomb' ? /^bomb$/i : kind === 'torpedo' ? /^torpedo$/i : /^(?:rocket|(?:[^/]+\/)?bullet\/rocket)$/i;
  const roots = [];
  for (const p of wctx.file.params) {
    const ps = p.pathStr || '';
    if (rootRe.test(ps) && !roots.includes(ps)) roots.push(ps);
  }
  const R = roots.includes('rocket') ? 'rocket' : roots.find((r) => /^bullet\/rocket$/i.test(r)) || roots[0] || kind;
  const at = (sub) => (sub ? R + '/' + sub : R);
  /** Every place a field lives (one per belt for a naval launcher). */
  const placesOf = (sub, name) => roots.map((r) => (sub ? r + '/' + sub : r)).filter((ps) => wctx.byKey.has(paramKey(ps, name)));
  const writeAll = (changes, sub, name, value, label) => {
    placesOf(sub, name).forEach((ps, i) => {
      const p = wctx.byKey.get(paramKey(ps, name));
      const v = p && p.type === 'int' ? Math.round(value) : value;
      changes.push({ ctx: wctx, pathStr: ps, name, type: p ? p.type : 'real', value: v, label, silent: i > 0 });
    });
  };
  const keyAll = (keys, sub, name) => { for (const ps of placesOf(sub, name)) keys.push({ ctx: wctx, pathStr: ps, name }); };

  const maxDistM = tNum(tCur(wctx, at(''), 'maxDistance'));
  const maxG = tNum(tCur(wctx, at(''), 'loadFactorMax'));
  const endSpd = tNum(tCur(wctx, at(''), 'endSpeed'));
  const explKg = tNum(tCur(wctx, at(''), 'explosiveMass'));
  const massKg = kind !== 'rocket' ? tNum(tCur(wctx, at(''), 'mass')) : NaN;
  const torpSpd = kind === 'torpedo' ? tNum(tCur(wctx, at(''), 'maxSpeedInWater')) : NaN;
  const torpRange = kind === 'torpedo' ? tNum(tCur(wctx, at(''), 'distToLive')) : NaN;
  const armM = kind === 'torpedo' ? tNum(tCur(wctx, at(''), 'armDistance')) : NaN;
  const proxM = tNum(tCur(wctx, at('proximityFuse'), 'radius'));
  const seekerParam = ['guidance/radarSeeker/receiver|rangeMax', 'guidance/irSeeker|rangeBand0', 'guidance/laserSeeker|rangeMax', 'guidance/opticalSeeker|rangeBand0', 'guidance/opticalSeeker|rangeMax']
    .map((s) => { const [sub, n] = s.split('|'); return wctx.byKey.get(paramKey(at(sub), n)); })
    .find(Boolean);

  const fields = [{ key: 'ordBlk', label: tt('ordSelect'), type: 'select', value: selLower, options }];
  const keys = [];
  const stats = [];
  const stockOf = (sub, n) => tNum(tStock(wctx, at(sub), n));
  const hasDist = stockOf('', 'maxDistance') > 0;
  const hasMaxG = stockOf('', 'loadFactorMax') > 0;
  const hasEndSpd = stockOf('', 'endSpeed') > 0;
  const hasTorpSpd = kind === 'torpedo' && stockOf('', 'maxSpeedInWater') > 0;
  const hasTorpRange = kind === 'torpedo' && stockOf('', 'distToLive') > 0;
  const hasExpl = stockOf('', 'explosiveMass') > 0;
  const hasMass = kind !== 'rocket' && stockOf('', 'mass') > 0;
  const hasArm = kind === 'torpedo' && stockOf('', 'armDistance') >= 0;
  const hasProx = stockOf('proximityFuse', 'radius') > 0;

  if (hasDist) {
    fields.push({ key: 'dist', label: tt('ordMaxDist'), unit: 'km', value: fmt(maxDistM / 1000, 1), stock: fmt(stockOf('', 'maxDistance') / 1000, 1), step: 5, min: 0.5 });
    keyAll(keys, '', 'maxDistance');
    keyAll(keys, '', 'rangeMax');
    keyAll(keys, '', 'operatedDist');
    stats.push([tt('ordMaxDist'), fmt(maxDistM / 1000, 1) + ' km', '']);
  }
  if (hasMaxG) {
    fields.push({ key: 'maxG', label: tt('ordMaxG'), unit: 'G', value: fmt(maxG, 1), stock: fmt(stockOf('', 'loadFactorMax'), 1), step: 5, min: 1 });
    keyAll(keys, '', 'loadFactorMax');
    stats.push([tt('ordMaxG'), fmt(maxG, 1) + ' G', '']);
  }
  if (hasEndSpd) {
    fields.push({ key: 'spd', label: tt('ordEndSpd'), unit: 'm/s', value: fmt(endSpd, 0), stock: fmt(stockOf('', 'endSpeed'), 0), step: 100, min: 50 });
    keyAll(keys, '', 'endSpeed');
  }
  if (hasTorpSpd) {
    fields.push({ key: 'tspd', label: tt('ordTorpSpd'), unit: 'km/h', value: fmt(torpSpd * 3.6, 1), stock: fmt(stockOf('', 'maxSpeedInWater') * 3.6, 1), step: 5, min: 1 });
    keyAll(keys, '', 'maxSpeedInWater');
    stats.push([tt('ordTorpSpd'), fmt(torpSpd * 3.6, 1) + ' km/h', '']);
  }
  if (hasTorpRange) {
    fields.push({ key: 'trange', label: tt('ordTorpRange'), unit: 'km', value: fmt(torpRange / 1000, 1), stock: fmt(stockOf('', 'distToLive') / 1000, 1), step: 1, min: 0.1 });
    keyAll(keys, '', 'distToLive');
    stats.push([tt('ordTorpRange'), fmt(torpRange / 1000, 1) + ' km', '']);
  }
  if (hasExpl) {
    fields.push({ key: 'expl', label: tt('ordExpl'), unit: 'kg', value: fmt(explKg, 2), stock: fmt(stockOf('', 'explosiveMass'), 2), step: 2, min: 0.1 });
    keyAll(keys, '', 'explosiveMass');
    stats.push([tt('ordExpl'), fmt(explKg, 2) + ' kg', '']);
  }
  if (hasMass) {
    fields.push({ key: 'mass', label: tt('ordMass'), unit: 'kg', value: fmt(massKg, 1), stock: fmt(stockOf('', 'mass'), 1), step: 10, min: 0.1 });
    keyAll(keys, '', 'mass');
  }
  if (hasArm) {
    fields.push({ key: 'arm', label: tt('ordArm'), unit: 'm', value: fmt(armM, 0), stock: fmt(stockOf('', 'armDistance'), 0), step: 10, min: 0 });
    keyAll(keys, '', 'armDistance');
  }
  if (hasProx) {
    fields.push({ key: 'prox', label: tt('ordProx'), unit: 'm', value: fmt(proxM, 1), stock: fmt(stockOf('proximityFuse', 'radius'), 1), step: 2, min: 0.5 });
    keyAll(keys, 'proximityFuse', 'radius');
  }
  let seekerSub = '';
  const seekerRangeNames = [];
  if (seekerParam) {
    seekerSub = seekerParam.pathStr.slice(R.length + 1);
    const skCur = tNum(tCur(wctx, seekerParam.pathStr, seekerParam.name));
    const skStk = tNum(seekerParam.value);
    if (skStk > 0) {
      fields.push({ key: 'seeker', label: tt('ordSeeker'), unit: 'km', value: fmt(skCur / 1000, 1), stock: fmt(skStk / 1000, 1), step: 5, min: 0.5 });
      const skSubPath = at(seekerSub);
      for (const p of wctx.file.params) {
        if (p.pathStr === skSubPath && typeof p.value === 'number' && p.value > 0 && /^(?:rangeBand\d+|rangeMax)$/i.test(p.name)) {
          if (!seekerRangeNames.includes(p.name)) seekerRangeNames.push(p.name);
        }
      }
      if (!seekerRangeNames.includes(seekerParam.name)) seekerRangeNames.push(seekerParam.name);
      for (const rn of seekerRangeNames) keyAll(keys, seekerSub, rn);
    }
  }

  return [{
    id: 'ord_picker',
    title: tt('ordTitle') + ' (' + allBlks.length + ')',
    sub: wctx.file.blkPath.split('/').pop(),
    stats: stats.slice(0, 3),
    fields,
    keys,
    hint: tt('ordHint'),
    onSelectOrdnance(nextLower) {
      if (nextLower === selLower) return;
      tuneSelectedOrdnance = allBlks.find((b) => b.toLowerCase() === nextLower) || nextLower;
      tuneState.delete('ord_picker');
      renderTuningView();
    },
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (hasDist && edited('dist') && tNum(st.dist) > 0) {
        const mVal = Math.round(tNum(st.dist) * 1000);
        const distRatio = mVal / stockOf('', 'maxDistance');
        writeAll(changes, '', 'maxDistance', mVal, tt('ordMaxDist') + ' (' + fmt(tNum(st.dist), 1) + ' km)');
        for (const ps of placesOf('', 'rangeMax')) changes.push({ ctx: wctx, pathStr: ps, name: 'rangeMax', type: 'real', value: mVal, label: 'rangeMax', silent: true });
        for (const ps of placesOf('', 'operatedDist')) {
          const p = wctx.byKey.get(paramKey(ps, 'operatedDist'));
          const baseOp = p ? tNum(p.value) : NaN;
          const nextOp = baseOp > 0 ? Math.round(baseOp * distRatio) : mVal;
          changes.push({ ctx: wctx, pathStr: ps, name: 'operatedDist', type: p ? p.type : 'real', value: nextOp, label: 'operatedDist', silent: true });
        }
      }
      if (hasMaxG && edited('maxG') && tNum(st.maxG) > 0) writeAll(changes, '', 'loadFactorMax', roundTo(tNum(st.maxG), 1), 'loadFactorMax');
      if (hasEndSpd && edited('spd') && tNum(st.spd) > 0) writeAll(changes, '', 'endSpeed', roundTo(tNum(st.spd), 1), 'endSpeed');
      if (hasTorpSpd && edited('tspd') && tNum(st.tspd) > 0) writeAll(changes, '', 'maxSpeedInWater', roundTo(tNum(st.tspd) / 3.6, 3), tt('ordTorpSpd') + ' (' + fmt(tNum(st.tspd), 1) + ' km/h)');
      if (hasTorpRange && edited('trange') && tNum(st.trange) > 0) writeAll(changes, '', 'distToLive', Math.round(tNum(st.trange) * 1000), tt('ordTorpRange') + ' (' + fmt(tNum(st.trange), 1) + ' km)');
      if (hasExpl && edited('expl') && tNum(st.expl) > 0) writeAll(changes, '', 'explosiveMass', roundTo(tNum(st.expl), 3), 'explosiveMass');
      if (hasMass && edited('mass') && tNum(st.mass) > 0) writeAll(changes, '', 'mass', roundTo(tNum(st.mass), 2), tt('ordMass'));
      if (hasArm && edited('arm') && tNum(st.arm) >= 0) writeAll(changes, '', 'armDistance', roundTo(tNum(st.arm), 1), tt('ordArm'));
      if (hasProx && edited('prox') && tNum(st.prox) > 0) writeAll(changes, 'proximityFuse', 'radius', roundTo(tNum(st.prox), 1), 'proximityFuse/radius');
      if (seekerParam && seekerRangeNames.length && edited('seeker') && tNum(st.seeker) > 0) {
        const nextPrimaryM = Math.round(tNum(st.seeker) * 1000);
        const skRatio = nextPrimaryM / tNum(seekerParam.value);
        writeAll(changes, seekerSub, seekerParam.name, nextPrimaryM, tt('ordSeeker') + ' (' + fmt(tNum(st.seeker), 1) + ' km)');
        for (const rn of seekerRangeNames) {
          if (rn === seekerParam.name) continue;
          for (const ps of placesOf(seekerSub, rn)) {
            const p = wctx.byKey.get(paramKey(ps, rn));
            if (p && tNum(p.value) > 0) {
              changes.push({ ctx: wctx, pathStr: ps, name: rn, type: p.type, value: Math.round(tNum(p.value) * skRatio), label: rn, silent: true });
            }
          }
        }
      }
      return { changes };
    },
  }];
}


// --- Shell / Ammunition Quick Tuning (Ground / Naval / Air cannons) -------------
const shellBlkCache = new Map();
const shellBlkInFlight = new Set();
const shellBlkFailed = new Set();
let shellSelectedGun = '';
let shellSelectedGroup = '';
let shellLastVeh = '';

function shellCards(weaponCtxByBlk) {
  if (!currentDetail) return [];
  if (shellLastVeh !== currentDetail.id) { shellSelectedGun = ''; shellSelectedGroup = ''; shellLastVeh = currentDetail.id; shellBlkFailed.clear(); }
  const gunBlks = new Set();
  const isGunBlk = (p) => {
    const l = String(p || '').replace(/\\/g, '/').toLowerCase();
    if (!l.includes('/weapons/') || !l.endsWith('.blk')) return false;
    if (/\/(rocketguns|bombguns|drop_tank|torpedoes|mines|containers|equipment)\//.test(l)) return false;
    if (/countermeasure|smoke|flare|chaff|dummy_weapon|laser_designator|targeting_pod|target_pod|tgp/.test(l)) return false;
    return true;
  };
  for (const p of weaponCtxByBlk.keys()) if (isGunBlk(p)) gunBlks.add(p);
  for (const p of (currentDetail.availableAcesBlks || [])) if (isGunBlk(p)) gunBlks.add(p.toLowerCase());
  for (const [, ovMap] of draftAcesByFile.entries()) {
    for (const op of ovMap.values()) {
      if (op.name && op.name.toLowerCase() === 'blk' && typeof op.value === 'string' && isGunBlk(op.value)) {
        gunBlks.add(op.value.replace(/\\/g, '/').toLowerCase());
      }
    }
  }
  const list = [...gunBlks].sort((a, b) => {
    // Main gun first: cannons before other guns, machine guns last, then the larger calibre.
    const file = (x) => x.split('/').pop();
    const score = (x) => (/cannon/.test(file(x)) ? 0 : /machinegun|_mg_|^mg|_mg\./.test(file(x)) ? 2 : 1);
    const calibre = (x) => { const m = /(\d+)(?:_(\d+))?mm/.exec(file(x)); return m ? Number(m[1] + (m[2] ? '.' + m[2] : '')) : 0; };
    return score(a) - score(b) || calibre(b) - calibre(a) || a.localeCompare(b, undefined, { numeric: true });
  });
  if (list.length === 0) return [];
  if (!shellSelectedGun || !list.includes(shellSelectedGun)) shellSelectedGun = list[0];

  const gunOptions = list.map((low) => {
    const short = low.split('/').pop().replace(/\.blk$/i, '');
    const ov = draftAcesByFile.get(low);
    const hasMod = ov && ov.size > 0;
    return [low, short + (hasMod ? (lang === 'zh' ? ' ● 已改' : ' ● Mod') : '')];
  });

  let wctx = weaponCtxByBlk.get(shellSelectedGun) || null;
  const cachedEntry = shellBlkCache.get(shellSelectedGun);
  if (!wctx && cachedEntry && cachedEntry.ok) wctx = makeTuneCtx(cachedEntry);
  if (!wctx) {
    const targetPath = shellSelectedGun;
    const reqId = currentDetail.id;
    const failed = shellBlkFailed.has(targetPath);
    if (!failed && !shellBlkInFlight.has(targetPath)) {
      shellBlkInFlight.add(targetPath);
      apiGet('/blk/aces?id=' + encodeURIComponent(reqId) + '&path=' + encodeURIComponent(targetPath)).then((res) => {
        shellBlkInFlight.delete(targetPath);
        if (res && res.ok) {
          shellBlkFailed.delete(targetPath);
          tuneCacheSet(shellBlkCache, targetPath, res);
        } else {
          shellBlkFailed.add(targetPath);
        }
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      }).catch(() => {
        shellBlkInFlight.delete(targetPath);
        shellBlkFailed.add(targetPath);
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      });
    }
    return [{
      id: 'shell_picker', title: tt('shTitle'), sub: shellSelectedGun.split('/').pop(),
      stats: [], keys: [], hint: failed ? tt('shNoShell') : tt('loading'),
      fields: [{ key: 'shGun', label: tt('shSelectGun'), type: 'select', value: shellSelectedGun, options: gunOptions }],
      onSelectShellGun(val) { if (val === shellSelectedGun) return; shellBlkFailed.delete(val); shellSelectedGun = val; shellSelectedGroup = ''; tuneState.delete('shell_picker'); renderTuningView(); },
      compute() { return { changes: [] }; },
    }];
  }

  // Group bullet blocks by shell/belt prefix ("bullet" -> default, "<name>/bullet*" -> named shell/belt)
  const groups = new Map();
  for (const p of wctx.file.params) {
    const ps = p.pathStr || '';
    let gKey = null;
    let bPath = null;
    if (/^bullet(?:\[\d+\])?(?:\/|$)/.test(ps)) {
      gKey = '__default__';
      bPath = ps.split('/')[0];
    } else {
      const m = /^([^/]+)\/(bullet(?:\[\d+\])?)(?:\/|$)/.exec(ps);
      if (m) {
        gKey = m[1];
        bPath = m[1] + '/' + m[2];
      }
    }
    if (!gKey || !bPath) continue;
    if (!groups.has(gKey)) groups.set(gKey, { key: gKey, bulletPaths: new Set(), bulletType: '', bulletName: '', params: [] });
    const g = groups.get(gKey);
    g.bulletPaths.add(bPath);
    g.params.push(p);
    if (ps === bPath) {
      if (p.name === 'bulletType' && !g.bulletType) g.bulletType = String(p.value || '');
      if (p.name === 'bulletName' && !g.bulletName) g.bulletName = String(p.value || '');
    }
  }
  const groupList = [...groups.values()].filter((g) => g.params.some((p) => p.name === 'speed' && typeof p.value === 'number'));
  if (groupList.length === 0) {
    return [{
      id: 'shell_picker', title: tt('shTitle'), sub: shellSelectedGun.split('/').pop(),
      stats: [], keys: [], hint: tt('shNoShell'),
      fields: [{ key: 'shGun', label: tt('shSelectGun'), type: 'select', value: shellSelectedGun, options: gunOptions }],
      onSelectShellGun(val) { if (val === shellSelectedGun) return; shellBlkFailed.delete(val); shellSelectedGun = val; shellSelectedGroup = ''; tuneState.delete('shell_picker'); renderTuningView(); },
      compute() { return { changes: [] }; },
    }];
  }
  if (!shellSelectedGroup || !groupList.some((g) => g.key === shellSelectedGroup)) {
    const nonDef = groupList.find((g) => g.key !== '__default__');
    shellSelectedGroup = (nonDef || groupList[0]).key;
  }
  const curGroup = groups.get(shellSelectedGroup) || groupList[0];
  const shellOptions = groupList.map((g) => {
    const baseName = g.key === '__default__' ? tt('shDefaultBelt') : (g.bulletName || g.key);
    const tag = g.bulletType ? (' [' + g.bulletType.replace(/_tank$/i, '').toUpperCase() + ']') : '';
    return [g.key, baseName + tag];
  });

  const bPaths = [...curGroup.bulletPaths];
  const primaryPath = bPaths[0];
  const speedParams = curGroup.params.filter((p) => bPaths.includes(p.pathStr) && p.name === 'speed' && typeof p.value === 'number' && p.value > 0);
  const massParams = curGroup.params.filter((p) => bPaths.includes(p.pathStr) && p.name === 'mass' && typeof p.value === 'number' && p.value > 0);
  const explParams = curGroup.params.filter((p) => bPaths.includes(p.pathStr) && p.name === 'explosiveMass' && typeof p.value === 'number' && p.value > 0);
  const fuseThresParams = curGroup.params.filter((p) => bPaths.includes(p.pathStr) && p.name === 'explodeTreshold' && typeof p.value === 'number');
  const fuseDelayParams = curGroup.params.filter((p) => bPaths.includes(p.pathStr) && p.name === 'fuseDelayDist' && typeof p.value === 'number');
  // Exclude discarding sabot petals (`.../sabot/...`) so APFSDS penetration modifies the real long-rod penetrator!
  const isSabotPath = (ps) => /(?:^|\/)sabot(?:\/|$)/i.test(ps || '');
  const lanzParams = curGroup.params.filter((p) => !isSabotPath(p.pathStr) && p.name === 'lanzOdermattWorkingLength' && typeof p.value === 'number' && p.value > 0);
  const demarreParams = curGroup.params.filter((p) => !isSabotPath(p.pathStr) && p.name === 'demarrePenetrationK' && typeof p.value === 'number' && p.value > 0);
  const heatParams = curGroup.params.filter((p) => !isSabotPath(p.pathStr) && /\/cumulativeDamage$/i.test(p.pathStr) && p.name === 'armorPower' && typeof p.value === 'number' && p.value > 0);
  const apTableParams = curGroup.params
    .filter((p) => !isSabotPath(p.pathStr) && /\/armorpower$/i.test(p.pathStr) && /^ArmorPower/i.test(p.name) && Array.isArray(p.value) && p.value.length >= 2)
    .sort((a, b) => (Number(a.value[1]) || 0) - (Number(b.value[1]) || 0));

  const curSpd = speedParams.length ? (tNum(tCur(wctx, speedParams[0].pathStr, 'speed')) || 0) : 0;
  const stkSpd = speedParams.length ? (tNum(speedParams[0].value) || 0) : 0;
  const curMass = massParams.length ? (tNum(tCur(wctx, massParams[0].pathStr, 'mass')) || 0) : 0;
  const stkMass = massParams.length ? (tNum(massParams[0].value) || 0) : 0;
  const curExpl = explParams.length ? (tNum(tCur(wctx, explParams[0].pathStr, 'explosiveMass')) || 0) : 0;
  const stkExpl = explParams.length ? (tNum(explParams[0].value) || 0) : 0;
  const curThres = fuseThresParams.length ? (tNum(tCur(wctx, fuseThresParams[0].pathStr, 'explodeTreshold')) || 0) : 0;
  const stkThres = fuseThresParams.length ? (tNum(fuseThresParams[0].value) || 0) : 0;
  const curDelay = fuseDelayParams.length ? (tNum(tCur(wctx, fuseDelayParams[0].pathStr, 'fuseDelayDist')) || 0) : 0;
  const stkDelay = fuseDelayParams.length ? (tNum(fuseDelayParams[0].value) || 0) : 0;

  let curPenMul = 1;
  let penStatVal = '—';
  if (lanzParams.length > 0) {
    const cv = tNum(tCur(wctx, lanzParams[0].pathStr, lanzParams[0].name));
    const sv = tNum(lanzParams[0].value);
    if (sv > 0 && Number.isFinite(cv)) curPenMul = cv / sv;
    penStatVal = 'L ' + fmt(cv, 0) + ' mm';
  } else if (heatParams.length > 0) {
    const cv = tNum(tCur(wctx, heatParams[0].pathStr, heatParams[0].name));
    const sv = tNum(heatParams[0].value);
    if (sv > 0 && Number.isFinite(cv)) curPenMul = cv / sv;
    penStatVal = fmt(cv, 0) + ' mm';
  } else if (apTableParams.length > 0) {
    const cv = tCur(wctx, apTableParams[0].pathStr, apTableParams[0].name);
    const sv = apTableParams[0].value;
    if (Array.isArray(cv) && Array.isArray(sv) && tNum(sv[0]) > 0 && Number.isFinite(tNum(cv[0]))) curPenMul = tNum(cv[0]) / tNum(sv[0]);
    penStatVal = fmt(Array.isArray(cv) ? tNum(cv[0]) : tNum(sv[0]), 0) + ' mm';
  } else if (demarreParams.length > 0) {
    const cv = tNum(tCur(wctx, demarreParams[0].pathStr, demarreParams[0].name));
    const sv = tNum(demarreParams[0].value);
    if (sv > 0 && Number.isFinite(cv)) curPenMul = cv / sv;
    penStatVal = 'K ' + fmt(cv, 2);
  }
  const hasPen = lanzParams.length > 0 || heatParams.length > 0 || apTableParams.length > 0 || demarreParams.length > 0;

  const fields = [
    { key: 'shGun', label: tt('shSelectGun'), type: 'select', value: shellSelectedGun, options: gunOptions },
    { key: 'shGroup', label: tt('shSelectShell'), type: 'select', value: shellSelectedGroup, options: shellOptions },
  ];
  const keys = [];
  if (speedParams.length) {
    fields.push({ key: 'spd', label: tt('shSpeed'), unit: 'm/s', min: 10, step: 10, value: fmt(curSpd, 1), stock: fmt(stkSpd, 1) });
    for (const p of speedParams) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }
  if (hasPen) {
    fields.push({ key: 'penMul', label: tt('shPenMul'), unit: '×', min: 0.1, step: 0.1, value: fmt(curPenMul, 2), stock: '1.00×' });
    for (const p of [...lanzParams, ...heatParams, ...apTableParams, ...demarreParams]) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }
  if (explParams.length) {
    fields.push({ key: 'expl', label: tt('shExpl'), unit: 'kg', min: 0.001, step: 0.1, value: fmt(curExpl, 4), stock: fmt(stkExpl, 4) });
    for (const p of explParams) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }
  if (massParams.length) {
    fields.push({ key: 'mass', label: tt('shMass'), unit: 'kg', min: 0.001, step: 0.1, value: fmt(curMass, 4), stock: fmt(stkMass, 4) });
    for (const p of massParams) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }
  if (fuseThresParams.length) {
    fields.push({ key: 'thres', label: tt('shFuseThres'), unit: 'mm', min: 0, step: 0.5, value: fmt(curThres, 2), stock: fmt(stkThres, 2) });
    for (const p of fuseThresParams) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }
  if (fuseDelayParams.length) {
    fields.push({ key: 'delay', label: tt('shFuseDelay'), unit: 'm', min: 0, step: 0.1, value: fmt(curDelay, 3), stock: fmt(stkDelay, 3) });
    for (const p of fuseDelayParams) keys.push({ ctx: wctx, pathStr: p.pathStr, name: p.name });
  }

  const stats = [
    [tt('shStatSpd'), fmt(curSpd, 0) + ' m/s'],
    [tt('shStatPen'), penStatVal],
    ...(explParams.length ? [[tt('shStatExpl'), fmt(curExpl, 3) + ' kg']] : []),
  ];

  return [{
    id: 'shell_picker',
    title: tt('shTitle'),
    sub: shellSelectedGun.split('/').pop() + ' · ' + primaryPath,
    stats, fields, keys,
    hint: tt('shHint'),
    onSelectShellGun(val) { if (val === shellSelectedGun) return; shellBlkFailed.delete(val); shellSelectedGun = val; shellSelectedGroup = ''; tuneState.delete('shell_picker'); renderTuningView(); },
    onSelectShellGroup(val) { if (val === shellSelectedGroup) return; shellSelectedGroup = val; tuneState.delete('shell_picker'); renderTuningView(); },
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (speedParams.length && edited('spd') && tNum(st.spd) > 0) {
        const ratio = stkSpd > 0 ? tNum(st.spd) / stkSpd : 1;
        speedParams.forEach((p, idx) => {
          const val = idx === 0 ? roundTo(tNum(st.spd), 1) : roundTo(Number(p.value) * ratio, 1);
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: val, label: tt('shSpeed'), silent: idx > 0 });
        });
      }
      if (hasPen && edited('penMul') && tNum(st.penMul) > 0) {
        const mul = tNum(st.penMul);
        let firstShown = false;
        for (const p of lanzParams) {
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(Number(p.value) * mul, 1), label: tt('shPenMul') + ' (APFSDS L)', silent: firstShown });
          firstShown = true;
        }
        for (const p of heatParams) {
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(Number(p.value) * mul, 1), label: tt('shPenMul') + ' (HEAT)', silent: firstShown });
          firstShown = true;
        }
        for (const p of apTableParams) {
          const nextPt = [roundTo(Number(p.value[0]) * mul, 1), ...p.value.slice(1)];
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: nextPt, label: tt('shPenMul') + ' (' + p.name + ')', silent: firstShown });
          firstShown = true;
        }
        for (const p of demarreParams) {
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(Number(p.value) * mul, 3), label: tt('shPenMul') + ' (DeMarre K)', silent: firstShown });
          firstShown = true;
        }
      }
      if (explParams.length && edited('expl') && tNum(st.expl) > 0) {
        const ratio = stkExpl > 0 ? tNum(st.expl) / stkExpl : 1;
        explParams.forEach((p, idx) => {
          const val = idx === 0 ? roundTo(tNum(st.expl), 4) : roundTo(Number(p.value) * ratio, 4);
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: val, label: tt('shExpl'), silent: idx > 0 });
        });
      }
      if (massParams.length && edited('mass') && tNum(st.mass) > 0) {
        const ratio = stkMass > 0 ? tNum(st.mass) / stkMass : 1;
        massParams.forEach((p, idx) => {
          const val = idx === 0 ? roundTo(tNum(st.mass), 4) : roundTo(Number(p.value) * ratio, 4);
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: val, label: tt('shMass'), silent: idx > 0 });
        });
      }
      if (fuseThresParams.length && edited('thres') && tNum(st.thres) >= 0) {
        fuseThresParams.forEach((p, idx) => {
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(tNum(st.thres), 2), label: tt('shFuseThres'), silent: idx > 0 });
        });
      }
      if (fuseDelayParams.length && edited('delay') && tNum(st.delay) >= 0) {
        fuseDelayParams.forEach((p, idx) => {
          changes.push({ ctx: wctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(tNum(st.delay), 3), label: tt('shFuseDelay'), silent: idx > 0 });
        });
      }
      return { changes };
    },
  }];
}

// --- Radar / Sensor Quick Tuning ------------------------------------------------
const radarBlkCache = new Map();
const radarBlkInFlight = new Set();
const radarBlkFailed = new Set();
let radarSelectedBlk = '';
let radarLastVeh = '';

function radarCards() {
  if (!currentDetail) return [];
  if (radarLastVeh !== currentDetail.id) { radarSelectedBlk = ''; radarLastVeh = currentDetail.id; radarBlkFailed.clear(); }
  const sensorSet = new Set();
  for (const p of (currentDetail.availableAcesBlks || [])) {
    const low = String(p).replace(/\\/g, '/').toLowerCase();
    if (low.startsWith('gamedata/sensors/') && low.endsWith('.blk')) sensorSet.add(low);
  }
  // Include any replaced or newly added sensors from draft overrides (e.g. swapped radar or added MLWS)
  for (const [fileKey, ovMap] of draftAcesByFile.entries()) {
    const fk = String(fileKey).replace(/\\/g, '/').toLowerCase();
    if (fk.startsWith('gamedata/sensors/') && fk.endsWith('.blk') && ovMap && ovMap.size > 0) sensorSet.add(fk);
    if (!ovMap) continue;
    for (const op of ovMap.values()) {
      if (op && op.type === 'string' && typeof op.value === 'string') {
        const vLow = op.value.trim().replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
        if (vLow.startsWith('gamedata/sensors/') && vLow.endsWith('.blk')) sensorSet.add(vLow);
      }
    }
  }
  const list = [...sensorSet].sort((a, b) => {
    const isAux = (x) => /ir_tracker|tgp|rwr|alr|spo|optics|laser|lds|lws|mlws|maws|auto_target_tracker/.test(x) ? 1 : 0;
    return isAux(a) - isAux(b) || a.localeCompare(b, undefined, { numeric: true });
  });
  if (list.length === 0) return [];
  if (!radarSelectedBlk || !list.includes(radarSelectedBlk)) radarSelectedBlk = list[0];

  const radarOptions = list.map((low) => {
    const short = low.split('/').pop().replace(/\.blk$/i, '');
    const ov = draftAcesByFile.get(low);
    const hasMod = ov && ov.size > 0;
    return [low, short + (hasMod ? (lang === 'zh' ? ' ● 已改' : ' ● Mod') : '')];
  });

  let sctx = null;
  const cachedEntry = radarBlkCache.get(radarSelectedBlk);
  if (cachedEntry && cachedEntry.ok) sctx = makeTuneCtx(cachedEntry);
  if (!sctx) {
    const targetPath = radarSelectedBlk;
    const reqId = currentDetail.id;
    const failed = radarBlkFailed.has(targetPath);
    if (!failed && !radarBlkInFlight.has(targetPath)) {
      radarBlkInFlight.add(targetPath);
      apiGet('/blk/aces?id=' + encodeURIComponent(reqId) + '&path=' + encodeURIComponent(targetPath)).then((res) => {
        radarBlkInFlight.delete(targetPath);
        if (res && res.ok) {
          radarBlkFailed.delete(targetPath);
          tuneCacheSet(radarBlkCache, targetPath, res);
        } else {
          radarBlkFailed.add(targetPath);
        }
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      }).catch(() => {
        radarBlkInFlight.delete(targetPath);
        radarBlkFailed.add(targetPath);
        if (selectedId === reqId && activeTab === 'tuning') renderTuningView();
      });
    }
    return [{
      id: 'radar_picker', title: tt('rdTitle'), sub: radarSelectedBlk.split('/').pop(),
      stats: [], keys: [], hint: failed ? tt('rdNoParams') : tt('loading'),
      fields: [{ key: 'rdBlk', label: tt('rdSelect'), type: 'select', value: radarSelectedBlk, options: radarOptions }],
      onSelectRadar(val) { if (val === radarSelectedBlk) return; radarBlkFailed.delete(val); radarSelectedBlk = val; tuneState.delete('radar_picker'); renderTuningView(); },
      compute() { return { changes: [] }; },
    }];
  }

  const rangeParams = sctx.file.params.filter((p) => typeof p.value === 'number' && p.value > 0 && (
    (/^transivers\/[^/]+$/i.test(p.pathStr) && (p.name === 'range' || p.name === 'rangeMax'))
    || (/^signals\/[^/]+\/distance$/i.test(p.pathStr) && p.name === 'maxValue')
    || (/^scopeRanges$/i.test(p.pathStr) && /^range\d+$/i.test(p.name))
  ));
  const powerParams = sctx.file.params.filter((p) => typeof p.value === 'number' && p.value > 0
    && /^transivers\/[^/]+$/i.test(p.pathStr) && (p.name === 'power' || p.name === 'pulsePower'));
  const rcsParams = sctx.file.params.filter((p) => typeof p.value === 'number' && p.value > 0
    && /^transivers\/[^/]+$/i.test(p.pathStr) && p.name === 'rcs');
  const periodParams = sctx.file.params.filter((p) => typeof p.value === 'number' && p.value > 0
    && /^scanPatterns\/[^/]+$/i.test(p.pathStr) && p.name === 'period');
  const widthParams = sctx.file.params.filter((p) => typeof p.value === 'number' && p.value > 0
    && /^scanPatterns\/[^/]+$/i.test(p.pathStr) && p.name === 'width');
  const clutterParams = sctx.file.params.filter((p) => p.value === true
    && /^signals\/[^/]+$/i.test(p.pathStr) && p.name === 'groundClutter');

  if (rangeParams.length === 0 && powerParams.length === 0 && rcsParams.length === 0 && periodParams.length === 0 && widthParams.length === 0 && clutterParams.length === 0) {
    return [{
      id: 'radar_picker', title: tt('rdTitle'), sub: radarSelectedBlk.split('/').pop(),
      stats: [], keys: [], hint: tt('rdNoParams'),
      fields: [{ key: 'rdBlk', label: tt('rdSelect'), type: 'select', value: radarSelectedBlk, options: radarOptions }],
      onSelectRadar(val) { if (val === radarSelectedBlk) return; radarBlkFailed.delete(val); radarSelectedBlk = val; tuneState.delete('radar_picker'); renderTuningView(); },
      compute() { return { changes: [] }; },
    }];
  }

  const ratioOf = (arr) => {
    if (!arr.length) return 1;
    const cur = tNum(tCur(sctx, arr[0].pathStr, arr[0].name));
    const stk = tNum(arr[0].value);
    return (stk > 0 && Number.isFinite(cur)) ? (cur / stk) : 1;
  };
  const curRangeMul = ratioOf(rangeParams);
  const curPowerMul = ratioOf(powerParams);
  const curRcsMul = ratioOf(rcsParams);
  const curPeriod0 = periodParams.length ? tNum(tCur(sctx, periodParams[0].pathStr, periodParams[0].name)) : NaN;
  const curScanSpdMul = (periodParams.length && curPeriod0 > 0) ? (tNum(periodParams[0].value) / Math.max(0.001, curPeriod0)) : 1;
  const curWidthMul = ratioOf(widthParams);
  const allClutterOff = clutterParams.length > 0 && clutterParams.every((p) => tCur(sctx, p.pathStr, p.name) === false);

  const maxRangeKm = rangeParams.length ? Math.max(...rangeParams.map((p) => tNum(tCur(sctx, p.pathStr, p.name)) || 0)) / 1000 : 0;
  const maxPowerW = powerParams.length ? Math.max(...powerParams.map((p) => tNum(tCur(sctx, p.pathStr, p.name)) || 0)) : 0;
  const minPeriodS = periodParams.length ? Math.min(...periodParams.map((p) => { const v = tNum(tCur(sctx, p.pathStr, p.name)); return v > 0 ? v : 999; })) : 0;

  const fields = [{ key: 'rdBlk', label: tt('rdSelect'), type: 'select', value: radarSelectedBlk, options: radarOptions }];
  const keys = [];
  if (rangeParams.length) {
    fields.push({ key: 'rangeMul', label: tt('rdRangeMul'), unit: '×', min: 0.1, step: 0.1, value: fmt(curRangeMul, 2), stock: '1.00×' });
    for (const p of rangeParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }
  if (powerParams.length) {
    fields.push({ key: 'powerMul', label: tt('rdPowerMul'), unit: '×', min: 0.1, step: 0.5, value: fmt(curPowerMul, 2), stock: '1.00×' });
    for (const p of powerParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }
  if (rcsParams.length) {
    fields.push({ key: 'rcsMul', label: tt('rdRcsMul'), unit: '×', min: 0.05, step: 0.1, value: fmt(curRcsMul, 2), stock: '1.00×' });
    for (const p of rcsParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }
  if (periodParams.length) {
    fields.push({ key: 'scanSpdMul', label: tt('rdScanSpdMul'), unit: '×', min: 0.1, step: 0.5, value: fmt(curScanSpdMul, 2), stock: '1.00×' });
    for (const p of periodParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }
  if (widthParams.length) {
    fields.push({ key: 'widthMul', label: tt('rdWidthMul'), unit: '×', min: 0.1, step: 0.1, value: fmt(curWidthMul, 2), stock: '1.00×' });
    for (const p of widthParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }
  if (clutterParams.length) {
    fields.push({ key: 'noClutter', label: tt('rdNoClutter'), type: 'check', value: allClutterOff });
    for (const p of clutterParams) keys.push({ ctx: sctx, pathStr: p.pathStr, name: p.name });
  }

  const stats = [
    ...(maxRangeKm > 0 ? [[tt('rdStatRange'), fmt(maxRangeKm, 1) + ' km']] : []),
    ...(maxPowerW > 0 ? [[tt('rdStatPower'), fmt(maxPowerW, 0) + ' W']] : []),
    ...(minPeriodS > 0 && minPeriodS < 900 ? [[tt('rdStatPeriod'), fmt(minPeriodS, 2) + ' s']] : []),
  ];

  return [{
    id: 'radar_picker',
    title: tt('rdTitle'),
    sub: radarSelectedBlk.split('/').pop(),
    stats, fields, keys,
    hint: tt('rdHint'),
    onSelectRadar(val) { if (val === radarSelectedBlk) return; radarBlkFailed.delete(val); radarSelectedBlk = val; tuneState.delete('radar_picker'); renderTuningView(); },
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (rangeParams.length && edited('rangeMul') && tNum(st.rangeMul) > 0) {
        const mul = tNum(st.rangeMul);
        rangeParams.forEach((p, idx) => {
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: p.type, value: Math.round(Number(p.value) * mul), label: tt('rdRangeMul') + ' (' + rangeParams.length + ')', silent: idx > 0 });
        });
      }
      if (powerParams.length && edited('powerMul') && tNum(st.powerMul) > 0) {
        const mul = tNum(st.powerMul);
        powerParams.forEach((p, idx) => {
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(Number(p.value) * mul, 1), label: tt('rdPowerMul') + ' (' + powerParams.length + ')', silent: idx > 0 });
        });
      }
      if (rcsParams.length && edited('rcsMul') && tNum(st.rcsMul) > 0) {
        const mul = tNum(st.rcsMul);
        rcsParams.forEach((p, idx) => {
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: p.type, value: roundTo(Number(p.value) * mul, 3), label: tt('rdRcsMul') + ' (' + rcsParams.length + ')', silent: idx > 0 });
        });
      }
      if (periodParams.length && edited('scanSpdMul') && tNum(st.scanSpdMul) > 0) {
        const mul = tNum(st.scanSpdMul);
        periodParams.forEach((p, idx) => {
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: p.type, value: Math.max(0.005, roundTo(Number(p.value) / mul, 4)), label: tt('rdScanSpdMul') + ' (' + periodParams.length + ')', silent: idx > 0 });
        });
      }
      if (widthParams.length && edited('widthMul') && tNum(st.widthMul) > 0) {
        const mul = tNum(st.widthMul);
        widthParams.forEach((p, idx) => {
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: p.type, value: Math.min(180, roundTo(Number(p.value) * mul, 1)), label: tt('rdWidthMul') + ' (' + widthParams.length + ')', silent: idx > 0 });
        });
      }
      if (clutterParams.length && edited('noClutter')) {
        clutterParams.forEach((p, idx) => {
          const val = st.noClutter ? false : Boolean(p.value);
          changes.push({ ctx: sctx, pathStr: p.pathStr, name: p.name, type: 'bool', value: val, label: tt('rdNoClutter'), silent: idx > 0 });
        });
      }
      return { changes };
    },
  }];
}

// --- Cards: per-unit infantry weapon (gun template + bullet BLK) -----------------
// A soldier's gun lives inside the shared templates/inf/weapons.blk and its bullet inside a shared
// bullets folder, so neither is a vehicle file. The unit page resolves the chain and hands the cards
// a virtual source whose override map is the per-unit draft (see infantrySourceList in app.js), which
// is exactly what the save path turns into private templates.
function infantryTuneCtx(src) {
  return makeTuneCtx({ blkPath: src.key, params: src.params }, src.ov);
}

/**
 * Gun numbers of the unit, either as they currently stand (draft applied) or as the stock template
 * really is. The "原版 / Stock" line of a card must come from the second form: an edited gun that
 * already carries 1200 rpm is not its own stock value.
 */
function infantryGunValues(ctx, useStock) {
  const num = (name) => tNum(useStock ? tStock(ctx, '', name) : tCur(ctx, '', name));
  return {
    shotFreq: num('gun__shotFreq'),
    recoil: num('gun__recoilAmount'),
    recoilCtrl: num('gun__recoilControlMult'),
    spread: num('gun__spreadMult'),
    spreadAngle: num('gun_spread__maxDeltaAngle'),
    reload: num('gun__reloadTime'),
    altReload: num('gun__altReloadTime'),
    quickReload: num('gun__quickReloadTime'),
  };
}

function infantryGunCard(src) {
  const ctx = infantryTuneCtx(src);
  const v = infantryGunValues(ctx);
  const s = infantryGunValues(ctx, true);
  if (!Number.isFinite(v.shotFreq)) return null;
  const fieldSpecs = [
    ['rpm', 'gun__shotFreq', v.shotFreq * 60, s.shotFreq * 60, { label: tt('iwRpm'), unit: 'rpm', min: 1, step: 1, d: 0, stockSuffix: ' rpm' }],
    ['recoil', 'gun__recoilAmount', v.recoil, s.recoil, { label: tt('iwRecoil'), unit: 'rad', min: 0, step: 0.002, d: 4 }],
    ['recoilCtrl', 'gun__recoilControlMult', v.recoilCtrl, s.recoilCtrl, { label: tt('iwRecoilCtrl'), unit: '×', min: 0, step: 0.01, d: 3 }],
    ['spread', 'gun__spreadMult', v.spread, s.spread, { label: tt('iwSpread'), unit: '×', min: 0, step: 0.05, d: 3 }],
    ['spreadAngle', 'gun_spread__maxDeltaAngle', v.spreadAngle, s.spreadAngle, { label: tt('iwSpreadAngle'), unit: '°', min: 0, step: 0.005, d: 4 }],
    ['reload', 'gun__reloadTime', v.reload, s.reload, { label: tt('iwReload'), unit: 's', min: 0.05, step: 0.1, d: 2 }],
    ['altReload', 'gun__altReloadTime', v.altReload, s.altReload, { label: tt('iwAltReload'), unit: 's', min: 0.05, step: 0.1, d: 2 }],
    ['quickReload', 'gun__quickReloadTime', v.quickReload, s.quickReload, { label: tt('iwQuickReload'), unit: 's', min: 0.05, step: 0.1, d: 2 }],
  ];
  const fields = [];
  const keys = [];
  for (const [key, name, curVal, stkVal, meta] of fieldSpecs) {
    if (!Number.isFinite(curVal) && !Number.isFinite(stkVal)) continue;
    fields.push({
      key, label: meta.label, unit: meta.unit, min: meta.min, step: meta.step,
      value: fmt(curVal, meta.d),
      stock: fmt(stkVal, meta.d) + (meta.stockSuffix || ''),
    });
    keys.push({ ctx, pathStr: '', name });
  }
  return {
    id: 'infantry_gun',
    title: tt('iwGunTitle'),
    sub: src.sub,
    stats: [
      [tt('iwStatRpm'), fmt(v.shotFreq * 60, 0) + ' rpm'],
      ...(Number.isFinite(v.reload) ? [[tt('iwStatReload'), fmt(v.reload, 2) + ' s']] : []),
    ],
    fields,
    keys,
    hint: tt('iwGunHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      const set = (field, name, value) => {
        if (!Number.isFinite(value)) return;
        changes.push({ ctx, pathStr: '', name, type: 'real', value: roundTo(value, 6), label: field });
      };
      if (edited('rpm') && tNum(st.rpm) > 0) set(tt('iwRpm'), 'gun__shotFreq', tNum(st.rpm) / 60);
      if (edited('recoil') && tNum(st.recoil) >= 0) set(tt('iwRecoil'), 'gun__recoilAmount', tNum(st.recoil));
      if (edited('recoilCtrl') && tNum(st.recoilCtrl) >= 0) set(tt('iwRecoilCtrl'), 'gun__recoilControlMult', tNum(st.recoilCtrl));
      if (edited('spread') && tNum(st.spread) >= 0) set(tt('iwSpread'), 'gun__spreadMult', tNum(st.spread));
      if (edited('spreadAngle') && tNum(st.spreadAngle) >= 0) set(tt('iwSpreadAngle'), 'gun_spread__maxDeltaAngle', tNum(st.spreadAngle));
      if (edited('reload') && tNum(st.reload) > 0) set(tt('iwReload'), 'gun__reloadTime', tNum(st.reload));
      if (edited('altReload') && tNum(st.altReload) > 0) set(tt('iwAltReload'), 'gun__altReloadTime', tNum(st.altReload));
      if (edited('quickReload') && tNum(st.quickReload) > 0) set(tt('iwQuickReload'), 'gun__quickReloadTime', tNum(st.quickReload));
      return { changes };
    },
  };
}

function infantryAmmoCard(src) {
  const ctx = infantryTuneCtx(src);
  const speed = tNum(tCur(ctx, '', 'speed'));
  if (!Number.isFinite(speed)) return null;
  const massKg = tNum(tCur(ctx, '', 'mass'));
  const penK = tNum(tCur(ctx, 'damage/kinetic', 'demarrePenetrationK'));
  const stockPenK = tNum(tStock(ctx, 'damage/kinetic', 'demarrePenetrationK'));
  const effDist = tNum(tCur(ctx, '', 'effectiveDistance'));
  const maxDist = tNum(tCur(ctx, '', 'maxDistance'));
  const hitPower = [...ctx.byKey.values()].filter((p) => p.pathStr === 'hitpower' && /^hitpower\d+m$/i.test(p.name));
  // Stock baseline of the bullet BLK itself (the draft is the edited value, never the stock one).
  const stockSpeed = tNum(tStock(ctx, '', 'speed'));
  const stockMassG = tNum(tStock(ctx, '', 'mass')) * 1000;
  const stockEffDist = tNum(tStock(ctx, '', 'effectiveDistance'));
  const stockMaxDist = tNum(tStock(ctx, '', 'maxDistance'));
  const curPenMul = (stockPenK > 0 && Number.isFinite(penK)) ? (penK / stockPenK) : 1;
  let curDmgMul = 1;
  if (hitPower.length > 0) {
    const hp0 = hitPower[0];
    const hpCur = tCur(ctx, 'hitpower', hp0.name);
    const sv = Array.isArray(hp0.value) ? tNum(hp0.value[0]) : tNum(hp0.value);
    const cv = Array.isArray(hpCur) ? tNum(hpCur[0]) : tNum(hpCur);
    if (sv > 0 && Number.isFinite(cv)) curDmgMul = cv / sv;
  }
  const fields = [
    { key: 'speed', label: tt('iwSpeed'), unit: 'm/s', min: 1, step: 5, value: fmt(speed, 0), stock: fmt(stockSpeed, 0) },
  ];
  const keys = [{ ctx, pathStr: '', name: 'speed' }];
  if (Number.isFinite(massKg) || Number.isFinite(stockMassG)) {
    fields.push({ key: 'massG', label: tt('iwMass'), unit: 'g', min: 0.1, step: 0.1, value: fmt(massKg * 1000, 2), stock: fmt(stockMassG, 2) });
    keys.push({ ctx, pathStr: '', name: 'mass' });
  }
  if (stockPenK > 0) {
    fields.push({ key: 'penMul', label: tt('iwPenMul'), unit: '×', min: 0.1, step: 0.1, value: fmt(curPenMul, 2), stock: '1.00×' });
    keys.push({ ctx, pathStr: 'damage/kinetic', name: 'demarrePenetrationK' });
  }
  if (hitPower.length > 0) {
    fields.push({ key: 'dmgMul', label: tt('iwDmgMul'), unit: '×', min: 0.1, step: 0.1, value: fmt(curDmgMul, 2), stock: '1.00×' });
    for (const p of hitPower) keys.push({ ctx, pathStr: 'hitpower', name: p.name });
  }
  if (Number.isFinite(effDist) || Number.isFinite(stockEffDist)) {
    fields.push({ key: 'effDist', label: tt('iwEffDist'), unit: 'm', min: 1, step: 10, value: fmt(effDist, 0), stock: fmt(stockEffDist, 0) });
    keys.push({ ctx, pathStr: '', name: 'effectiveDistance' });
  }
  if (Number.isFinite(maxDist) || Number.isFinite(stockMaxDist)) {
    fields.push({ key: 'maxDist', label: tt('iwMaxDist'), unit: 'm', min: 1, step: 50, value: fmt(maxDist, 0), stock: fmt(stockMaxDist, 0) });
    keys.push({ ctx, pathStr: '', name: 'maxDistance' });
  }
  return {
    id: 'infantry_ammo',
    title: tt('iwAmmoTitle'),
    sub: src.sub,
    stats: [
      [tt('iwStatSpeed'), fmt(speed, 0) + ' m/s'],
      [tt('iwStatPen'), Number.isFinite(penK) ? fmt(penK, 3) : '-'],
    ],
    fields,
    keys,
    hint: tt('iwAmmoHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      if (edited('speed') && tNum(st.speed) > 0) {
        changes.push({ ctx, pathStr: '', name: 'speed', type: 'real', value: Math.round(tNum(st.speed)), label: tt('iwSpeed') });
      }
      if (edited('massG') && tNum(st.massG) > 0) {
        changes.push({ ctx, pathStr: '', name: 'mass', type: 'real', value: roundTo(tNum(st.massG) / 1000, 6), label: tt('iwMass') });
      }
      if (edited('penMul') && tNum(st.penMul) > 0 && stockPenK > 0) {
        changes.push({ ctx, pathStr: 'damage/kinetic', name: 'demarrePenetrationK', type: 'real', value: roundTo(stockPenK * tNum(st.penMul), 4), label: tt('iwPenMul') });
      }
      if (edited('dmgMul') && tNum(st.dmgMul) > 0) {
        const mul = tNum(st.dmgMul);
        for (const p of hitPower) {
          const val = Array.isArray(p.value)
            ? [roundTo(Number(p.value[0]) * mul, 4), ...p.value.slice(1).map(Number)]
            : roundTo(Number(p.value) * mul, 4);
          changes.push({
            ctx, pathStr: 'hitpower', name: p.name, type: p.type,
            value: val,
            label: tt('iwDmgMul'), silent: p !== hitPower[0],
          });
        }
      }
      if (edited('effDist') && tNum(st.effDist) > 0) {
        changes.push({ ctx, pathStr: '', name: 'effectiveDistance', type: 'real', value: Math.round(tNum(st.effDist)), label: tt('iwEffDist') });
      }
      if (edited('maxDist') && tNum(st.maxDist) > 0) {
        changes.push({ ctx, pathStr: '', name: 'maxDistance', type: 'real', value: Math.round(tNum(st.maxDist)), label: tt('iwMaxDist') });
      }
      return { changes };
    },
  };
}

function infantryHandlingCard(src) {
  const ctx = infantryTuneCtx(src);
  const inertia = tNum(tCur(ctx, '', 'gun__inertialMass'));
  if (!Number.isFinite(inertia)) return null;
  const specs = [
    ['inertia', 'gun__inertialMass', tt('iwInertia'), 'kg', 0.1, 0.1, 2],
    ['equip', 'weapon__equipTime', tt('iwEquip'), 's', 0.05, 0.05, 2],
    ['holster', 'weapon__holsterTime', tt('iwHolster'), 's', 0.05, 0.05, 2],
    ['adsSpeed', 'gun__adsSpeedMult', tt('iwAds'), '×', 0.1, 0.05, 2],
    ['sights', 'gun__sightsDistance', tt('iwSights'), 'm', 0.01, 0.01, 2],
    ['mag', 'gun__magnification', tt('iwMag'), '×', 0.5, 0.5, 2],
    ['zero', 'gun__zeroingDistance', tt('iwZero'), 'm', 1, 50, 0],
    ['weight', 'item__weight', tt('iwWeight'), 'kg', 0.1, 0.1, 2],
  ];
  const fields = [];
  const keys = [];
  for (const [key, name, label, unit, min, step, d] of specs) {
    const curVal = tNum(tCur(ctx, '', name));
    const stkVal = tNum(tStock(ctx, '', name));
    if (!Number.isFinite(curVal) && !Number.isFinite(stkVal)) continue;
    fields.push({ key, label, unit, min, step, value: fmt(curVal, d), stock: fmt(stkVal, d) });
    keys.push({ ctx, pathStr: '', name });
  }
  return {
    id: 'infantry_handling',
    title: tt('iwHandTitle'),
    sub: src.sub,
    stats: [[tt('iwStatInertia'), fmt(inertia, 2) + ' kg']],
    fields,
    keys,
    hint: tt('iwHandHint'),
    compute(st) {
      const changes = [];
      const edited = editedFn(fields, st);
      const set = (field, name, value, min) => {
        if (!Number.isFinite(value) || value <= (min === undefined ? 0 : min)) return;
        changes.push({ ctx, pathStr: '', name, type: 'real', value: roundTo(value, 6), label: field });
      };
      if (edited('inertia')) set(tt('iwInertia'), 'gun__inertialMass', tNum(st.inertia), 0);
      if (edited('equip')) set(tt('iwEquip'), 'weapon__equipTime', tNum(st.equip), 0);
      if (edited('holster')) set(tt('iwHolster'), 'weapon__holsterTime', tNum(st.holster), 0);
      if (edited('adsSpeed')) set(tt('iwAds'), 'gun__adsSpeedMult', tNum(st.adsSpeed), 0);
      if (edited('sights')) set(tt('iwSights'), 'gun__sightsDistance', tNum(st.sights), 0);
      if (edited('mag')) set(tt('iwMag'), 'gun__magnification', tNum(st.mag), 0);
      if (edited('zero')) set(tt('iwZero'), 'gun__zeroingDistance', tNum(st.zero), 0);
      if (edited('weight')) set(tt('iwWeight'), 'item__weight', tNum(st.weight), 0);
      return { changes };
    },
  };
}

function infantryWeaponCards() {
  if (typeof infantrySourcesByKind !== 'function') return [];
  const gunSrc = infantrySourcesByKind('gun')[0];
  const bulletSrc = infantrySourcesByKind('bullet')[0];
  const cards = [];
  if (gunSrc) {
    cards.push(infantryGunCard(gunSrc), infantryHandlingCard(gunSrc));
  }
  if (bulletSrc) cards.push(infantryAmmoCard(bulletSrc));
  return cards.filter(Boolean);
}

function hasPendingTuneChanges() {
  if (!tuneCards || tuneCards.length === 0) return false;
  return tuneCards.some((c) => effectiveTuneChanges(c.compute(tuneStateFor(c)).changes).length > 0);
}

/** Write one card's pending result into the draft. Returns true when something changed. */
function commitTuneCard(card, applyFix) {
  const eff = effectiveTuneChanges(card.compute(tuneStateFor(card), Boolean(applyFix)).changes);
  if (eff.length === 0) return false;
  for (const c of eff) {
    if (c.unset) c.ctx.ov.delete(paramKey(c.pathStr, c.name));
    else tSet(c.ctx, c.pathStr, c.name, c.type, c.value, c.repeated);
  }
  resetAppliedTuneStates(card.id);
  setDirty(true);
  updateModSummaryBadges();
  renderTuningView();
  return true;
}

function applyAllPendingTuneCards(silent) {
  let appliedCards = 0;
  for (const card of tuneCards) {
    const eff = effectiveTuneChanges(card.compute(tuneStateFor(card)).changes);
    if (eff.length === 0) continue;
    for (const c of eff) {
      if (c.unset) c.ctx.ov.delete(paramKey(c.pathStr, c.name));
      else tSet(c.ctx, c.pathStr, c.name, c.type, c.value, c.repeated);
    }
    tuneState.delete(card.id);
    appliedCards++;
  }
  if (appliedCards > 0) {
    setDirty(true);
    updateModSummaryBadges();
    if (!silent) {
      renderTuningView();
      showToast(tt('appliedAll', { n: appliedCards }), 'ok');
    }
  }
  return appliedCards;
}

// --- View ------------------------------------------------------------------------
let tuneCards = [];
const tuneState = new Map();

// tuneState only stores keys the player explicitly edited; untouched fields always reflect live draft values,
// so edits made in other tabs never turn into stale inverse writes here.
function tuneEditsFor(card) {
  if (!tuneState.has(card.id)) tuneState.set(card.id, {});
  return tuneState.get(card.id);
}
function tuneStateFor(card) {
  const st = {};
  for (const f of card.fields) st[f.key] = f.value;
  const edits = tuneState.get(card.id);
  if (edits) Object.assign(st, edits);
  return st;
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
    if (c.silent || c.copy || c.twin) continue;
    // Mount overrides that fall back to the weapon-file value carry that value, other unsets clear the parameter
    lines.push(c.label + ': ' + (c.fromText || fmtVal(tCur(c.ctx, c.pathStr, c.name))) + ' → ' + (c.unset && c.value === undefined ? tt('none') : fmtVal(c.value)));
  }
  const copies = eff.filter((c) => c.copy && !c.twin).length;
  const inDraft = card.keys.filter((k) => k.ctx.ov.has(paramKey(k.pathStr, k.name))).length;
  let html = lines.length
    ? '<div class="pv-title">' + esc(tt('pending')) + '</div>' + lines.map((l) => '<div>' + esc(l) + '</div>').join('')
    : (inDraft ? '<div class="pv-title">' + esc(tt('willWrite')) + ' · ' + esc(tt('draftFields', { n: inDraft })) + '</div>' : '<div class="pv-none">' + esc(tt('noChange')) + '</div>');
  if (card.twinCount && eff.some((c) => c.twin)) html += '<div class="pv-sync">' + esc(tt('twinSynced', { n: card.twinCount })) + '</div>';
  if (copies && lines.length) html += '<div class="pv-sync">' + esc(tt('synced', { n: copies })) + '</div>';
  for (const note of res.notes || []) html += '<div class="pv-note">' + esc(note) + '</div>';
  if (res.extra) html += res.extra;
  return { html, count: eff.length, hasFix: Boolean(res.hasFix) };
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

function resetAppliedTuneStates(appliedCardId) {
  for (const other of tuneCards) {
    if (other.id === appliedCardId) {
      tuneState.delete(other.id);
      continue;
    }
    const st = tuneState.get(other.id);
    if (!st) continue;
    // Keep other cards' state if the user has typed unsaved edits in them; refresh untouched cards cleanly
    const hasEdits = other.fields.some((f) => st[f.key] !== undefined && String(st[f.key]) !== String(f.value));
    if (!hasEdits) tuneState.delete(other.id);
  }
}

function renderTuningView() {
  const tabEl = document.getElementById('tabTuning');
  const prevScroll = tabEl ? tabEl.scrollTop : 0;
  const container = document.getElementById('tuningContainer');
  if (!container || !currentDetail) return;
  let focusRestore = null;
  const activeEl = document.activeElement;
  if (activeEl && container.contains(activeEl) && activeEl.hasAttribute('data-tc') && activeEl.hasAttribute('data-tk')) {
    const prevCard = tuneCards[Number(activeEl.getAttribute('data-tc'))];
    if (prevCard) focusRestore = { cardId: prevCard.id, key: activeEl.getAttribute('data-tk') };
  }
  if (!commonBundle) { container.innerHTML = '<div class="section muted-center">' + esc(tt('loading')) + '</div>'; return; }
  const files = commonBundle.ok ? (commonBundle.files || []) : [];
  const unitFile = files.find((f) => {
    const l = (f.blkPath || '').toLowerCase();
    return !l.includes('/weapons/') && !l.includes('/flightmodels/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
  });
  const fmFile = files.find((f) => /\/flightmodels\/fm\//i.test(f.blkPath));
  const hasInfSources = typeof infantrySourcesByKind === 'function'
    && (infantrySourcesByKind('gun').length > 0 || infantrySourcesByKind('bullet').length > 0);
  if (!unitFile && !fmFile && !hasInfSources) {
    container.innerHTML = '<div class="section muted-center">' + esc(tt('noData')) + '</div>';
    return;
  }

  const ctx = unitFile ? makeTuneCtx(unitFile) : null;
  const fmCtx = fmFile ? makeTuneCtx(fmFile) : null;
  // Weapon groups are keyed by block path, so unlinked groups only make sense for the vehicle they came from
  if (tuneUnlinkedVeh !== currentDetail.id) { tuneUnlinked.clear(); tuneUnlinkedVeh = currentDetail.id; }
  const weaponCtxByBlk = new Map();
  for (const f of files) if (/\/weapons\//i.test(f.blkPath)) weaponCtxByBlk.set(f.blkPath.toLowerCase(), makeTuneCtx(f));

  const wpctx = makeWpcostCtx();
  const builtAmmoCards = ctx ? ammoCards(ctx, weaponCtxByBlk, wpctx) : [];
  const stowageTriggers = new Set();
  for (const c of builtAmmoCards) {
    for (const tr of c.ownedTriggers || []) stowageTriggers.add(tr);
  }

  tuneCards = [
    ctx ? mobilityCard(ctx) : null,
    airEngineCard(fmCtx),
    airEnvelopeCard(fmCtx),
    airThermalCard(fmCtx),
    ctx ? navalPropulsionCard(ctx) : null,
    ctx ? navalSurvivabilityCard(ctx) : null,
    ...builtAmmoCards,
    ...(ctx ? weaponCards(ctx, weaponCtxByBlk, stowageTriggers, wpctx) : []),
    ...(ctx ? airSlotsCards(ctx, weaponCtxByBlk) : []),
    ...shellCards(weaponCtxByBlk),
    ...ordnanceCards(weaponCtxByBlk),
    ...radarCards(),
    ctx ? waterCard(ctx, commonBundle.gameDefaults) : null,
    ...infantryWeaponCards(),
  ].filter(Boolean);
  if (tuneCards.length === 0) { container.innerHTML = '<div class="section muted-center">' + esc(tt('noCards')) + '</div>'; return; }

  // Infantry has no modification-carried weapon copies; its own note says where the edits go.
  const introKey = isInfantryTuneUnit() ? 'introInfantry' : 'intro';
  let html = '<div class="tune-topbar"><p class="tune-intro">' + esc(tt(introKey)) + '</p></div><div class="tune-grid">';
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
      + (pv.hasFix ? '<button class="small primary" data-tfix="' + ci + '">' + esc(tt('syncFixBtn')) + '</button>' : '')
      + '<button class="small danger" data-trevert="' + ci + '" title="' + esc(tt('revertTip')) + '"' + (changed ? '' : ' disabled') + '>' + esc(tt('revert')) + '</button>'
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
      // The link box regroups identical weapons into one card or separate cards
      if (key === 'link' && card.onToggle) { card.onToggle(el.checked); return; }
      if (key === 'ordBlk' && card.onSelectOrdnance) { card.onSelectOrdnance(el.value); return; }
      if (key === 'shGun' && card.onSelectShellGun) { card.onSelectShellGun(el.value); return; }
      if (key === 'shGroup' && card.onSelectShellGroup) { card.onSelectShellGroup(el.value); return; }
      if (key === 'rdBlk' && card.onSelectRadar) { card.onSelectRadar(el.value); return; }
      tuneEditsFor(card)[key] = el.type === 'checkbox' ? el.checked : el.value;
      const pv = tunePreviewHtml(card);
      const pvEl = container.querySelector('[data-tpv="' + ci + '"]');
      if (pvEl) pvEl.innerHTML = pv.html;
      if (typeof syncDirtyPill === 'function') syncDirtyPill();
    };
    // Finishing a field (Enter, leaving it, picking an option) writes the card straight into the draft, so
    // Quick Tuning and Common Vehicle Params always show the same values; there is no separate Apply step.
    const onCommit = () => {
      onEdit();
      if (key === 'link' || key === 'ordBlk' || key === 'shGun' || key === 'shGroup' || key === 'rdBlk') return;
      if (commitTuneCard(tuneCards[ci]) && typeof renderCommonPhysView === 'function') renderCommonPhysView();
    };
    if (el.tagName === 'SELECT' || el.type === 'checkbox') {
      el.addEventListener('change', onCommit);
    } else {
      el.addEventListener('input', onEdit);
      el.addEventListener('change', onCommit);
    }
  }
  for (const btn of container.querySelectorAll('[data-tfix]')) {
    btn.addEventListener('click', () => {
      const card = tuneCards[Number(btn.getAttribute('data-tfix'))];
      if (commitTuneCard(card, true)) {
        if (typeof renderCommonPhysView === 'function') renderCommonPhysView();
        showToast(tt('fixApplied'), 'ok');
      }
    });
  }
  for (const btn of container.querySelectorAll('[data-trevert]')) {
    btn.addEventListener('click', () => {
      const card = tuneCards[Number(btn.getAttribute('data-trevert'))];
      for (const k of card.keys) {
        if (k.sharedLimit) {
          const pk = paramKey(k.pathStr, k.name);
          const otherOwns = tuneCards.some((o) => o !== card
            && o.keys.some((ok) => ok.ctx === k.ctx && paramKey(ok.pathStr, ok.name) === pk)
            && o.keys.some((ok) => !ok.sharedLimit && ok.ctx.ov.has(paramKey(ok.pathStr, ok.name))));
          if (otherOwns) continue;
        }
        k.ctx.ov.delete(paramKey(k.pathStr, k.name));
      }
      resetAppliedTuneStates(card.id);
      setDirty(true);
      updateModSummaryBadges();
      renderTuningView();
      if (typeof renderCommonPhysView === 'function') renderCommonPhysView();
      showToast(tt('reverted'), 'ok');
    });
  }
  if (focusRestore) {
    const newIdx = tuneCards.findIndex((c) => c.id === focusRestore.cardId);
    if (newIdx >= 0) {
      const target = container.querySelector('[data-tc="' + newIdx + '"][data-tk="' + focusRestore.key.replace(/"/g, '\\"') + '"]');
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
  }
  if (tabEl) tabEl.scrollTop = prevScroll;
}
