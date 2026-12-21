/**
 * In-Game Vehicle Parameter Editor (`jiabailisan.vehicle-editor`)
 *
 * Server-side script for WTOffline (Node 24 erasable TypeScript, zero external runtime deps).
 * - Indexes every vehicle from `datasets.vehicles`, `datasets.battleEconomy`, `datasets.unitNames`,
 *   and `catalogues.repair`.
 * - Reads real vehicle `.blk` trees directly from `aces.vromfs.bin` and `char.vromfs.bin`
 *   (preferring `wtoffline/stock/` for unpatched baselines) so players can inspect and edit
 *   EVERY available parameter on any vehicle.
 * - Exposes a local web panel (`/mods/jiabailisan.vehicle-editor/panel`) opened via the in-game
 *   embedded browser, plus REST APIs (`/mods/jiabailisan.vehicle-editor/api/*`).
 * - Applies economy & reward overrides live in memory for the running session, persists overrides
 *   in isolated mod storage (`ctx.storage.shared()`), and automatically generates incremental
 *   `*.blk.patch.jsonc` files inside `<modDir>/client/packs/` so the launcher rebuilds the client
 *   data packs automatically on next game launch.
 */
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { flattenBlkBlock, VehicleBlkInspector, type InspectedBlkParam } from './blk-inspector.ts';
import { encodeBlk, parseBlkText, setParam, type BlkBlock, type BlkValue } from './lib/blk/index.ts';
import { getFile, readArchive } from './lib/vromfs/index.ts';
import {
  panelAssetVersions,
  renderPanelAssets,
  renderPanelHtml,
} from './panel-html.ts';

export const SHARE_CODE_PREFIX = 'WTO1:';
const SHARE_CODE_MAX_INFLATE_BYTES = 4 * 1024 * 1024;

export function encodeShareCode(payload: Record<string, unknown>): { code: string; rawBytes: number; codeLength: number } {
  const jsonText = JSON.stringify(payload);
  const rawBuf = Buffer.from(jsonText, 'utf8');
  const deflated = deflateRawSync(rawBuf, { level: 9 });
  const b64url = deflated.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const code = SHARE_CODE_PREFIX + b64url;
  return { code, rawBytes: rawBuf.byteLength, codeLength: code.length };
}

export function decodeShareCodeOrJson(rawInput: string): { format: 'code' | 'json'; payload: Record<string, unknown> } {
  const text = String(rawInput ?? '').trim();
  if (!text) throw new Error('EMPTY_INPUT');

  // Support pasting an entire chat message containing a WTO1:<base64url> share code
  const codeMatch = /WTO1:([A-Za-z0-9_-]{8,})/.exec(text);
  if (codeMatch) {
    const b64 = codeMatch[1]!.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const compressed = Buffer.from(b64 + pad, 'base64');
    if (compressed.byteLength === 0 || compressed.byteLength > SHARE_CODE_MAX_INFLATE_BYTES) {
      throw new Error('INVALID_SHARE_CODE');
    }
    const inflated = inflateRawSync(compressed, { maxOutputLength: SHARE_CODE_MAX_INFLATE_BYTES });
    const parsed = JSON.parse(inflated.toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('INVALID_SHARE_PAYLOAD');
    }
    return { format: 'code', payload: parsed as Record<string, unknown> };
  }

  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_JSON_PAYLOAD');
  }
  return { format: 'json', payload: parsed as Record<string, unknown> };
}

// ---------------------------------------------------------------------------
// Minimal local type views matching WTOffline server-api.ts (zero external imports)
// ---------------------------------------------------------------------------

interface LocalizedName {
  readonly en?: string;
  readonly zh?: string;
}

interface CatalogueVehicleView {
  name: string;
  country: string;
  unitClass: string;
  rank: number;
  requires?: string;
  researchPoints: number;
  silverLions: number;
  goldenEagles: number;
  premiumPack: boolean;
  gift: boolean;
  event: boolean;
  researchType?: string;
  inTechTree: boolean;
  treeOrder: number;
  openCostGold: number;
  minOpenCostGold: number;
  economicRank: number;
  economicRankArcade: number;
  economicRankHistorical: number;
  economicRankSimulation: number;
  economicRankTankHistorical?: number;
  economicRankTankSimulation?: number;
}

interface VehicleEconomyView {
  unitClass: string;
  expMul: number;
  rewardMul: { arcade: number; historical: number; simulation: number };
  battleTimeAward: { arcade: number; historical: number; simulation: number };
  timedAward: { arcade: number; historical: number; simulation: number };
}

interface BattleEconomyDatasetView {
  vehicles?: Record<string, VehicleEconomyView>;
}

interface VehicleRepairView {
  readonly name: string;
  readonly cost: { readonly Arcade: number; readonly Historical: number; readonly Simulation: number };
  readonly costPerMin: { readonly Arcade: number; readonly Historical: number; readonly Simulation: number };
  readonly freeRepairs: number;
  readonly timeHours: { readonly Arcade: number; readonly Historical: number; readonly Simulation: number };
}

interface RepairRulesView {
  vehicle(name: string): VehicleRepairView | undefined;
}

interface ModHttpRequestView {
  readonly method: string;
  readonly path: string;
  readonly query: Readonly<Record<string, string>>;
  readonly headers: Readonly<Record<string, string | undefined>>;
  readonly body: Buffer;
}

interface ModHttpResponseView {
  readonly status?: number;
  readonly contentType?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body: Buffer | Uint8Array | string;
}

interface ServerModContextView {
  readonly modDir: string;
  readonly gameFolder: string;
  readonly dataFolder?: string;
  readonly port: number;
  readonly logger: {
    info(message: string): void;
    warn(message: string): void;
    error(message: string): void;
  };
  readonly storage: {
    shared(): {
      read<T = unknown>(): T | undefined;
      write(value: unknown): void;
    };
  };
  readonly hooks: {
    onDatasetsLoaded(handler: (datasets: {
      readonly vehicles: unknown[];
      readonly battleEconomy: Record<string, unknown>;
      readonly unitNames: Record<string, unknown>;
    }) => void): void;
    onCataloguesReady(handler: (catalogues: {
      readonly repair: unknown;
      readonly battleMatchmaker?: unknown;
    }) => void): void;
    onServerListening(handler: (info: { readonly port: number }) => void): void;
  };
  readonly routes: {
    readonly http: {
      register(subPath: string, handler: (req: ModHttpRequestView) => ModHttpResponseView | Promise<ModHttpResponseView>): void;
    };
    readonly matching: {
      register(method: string, handler: (req: { readonly userId: string | undefined }) => Record<string, unknown>): void;
    };
  };
}

// ---------------------------------------------------------------------------
// BLK types & editable wpcost summary field definitions
// ---------------------------------------------------------------------------

const VALID_BLK_TYPES = new Set([
  'int', 'real', 'bool', 'string', 'int64', 'color',
  'point2', 'point3', 'point4', 'ipoint2', 'ipoint3', 'ipoint4', 'matrix',
] as const);
type AnyBlkType =
  | 'int' | 'real' | 'bool' | 'string' | 'int64' | 'color'
  | 'point2' | 'point3' | 'point4' | 'ipoint2' | 'ipoint3' | 'ipoint4' | 'matrix';

interface WpcostFieldSpec {
  readonly key: string;
  readonly blkType: 'int' | 'real';
  readonly min?: number;
  readonly max?: number;
  readonly integer?: boolean;
}

const WPCOST_FIELDS: readonly WpcostFieldSpec[] = [
  { key: 'rank', blkType: 'int', min: 1, max: 10, integer: true },
  { key: 'economicRank', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'economicRankArcade', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'economicRankHistorical', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'economicRankSimulation', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'economicRankTankHistorical', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'economicRankTankSimulation', blkType: 'int', min: 0, max: 45, integer: true },
  { key: 'reqExp', blkType: 'int', min: 0, max: 10000000, integer: true },
  { key: 'value', blkType: 'int', min: 0, max: 100000000, integer: true },
  { key: 'costGold', blkType: 'int', min: 0, max: 1000000, integer: true },
  { key: 'openCostGold', blkType: 'int', min: 0, max: 1000000, integer: true },
  { key: 'expMul', blkType: 'real', min: 0.01, max: 100 },
  { key: 'rewardMulArcade', blkType: 'real', min: 0.01, max: 100 },
  { key: 'rewardMulHistorical', blkType: 'real', min: 0.01, max: 100 },
  { key: 'rewardMulSimulation', blkType: 'real', min: 0.01, max: 100 },
  { key: 'battleTimeAwardArcade', blkType: 'real', min: 0, max: 100000 },
  { key: 'battleTimeAwardHistorical', blkType: 'real', min: 0, max: 100000 },
  { key: 'battleTimeAwardSimulation', blkType: 'real', min: 0, max: 100000 },
  { key: 'repairCostArcade', blkType: 'int', min: 0, max: 1000000, integer: true },
  { key: 'repairCostHistorical', blkType: 'int', min: 0, max: 1000000, integer: true },
  { key: 'repairCostSimulation', blkType: 'int', min: 0, max: 1000000, integer: true },
  { key: 'freeRepairs', blkType: 'int', min: 0, max: 1000, integer: true },
];

const WPCOST_FIELD_MAP = new Map<string, WpcostFieldSpec>(
  WPCOST_FIELDS.map((spec) => [spec.key, spec]),
);
const WPCOST_FIELD_NAME_SET = new Set<string>(WPCOST_FIELDS.map((spec) => spec.key));
const INT32_MIN = -2147483648;
const INT32_MAX = 2147483647;
const INT64_MIN = -9223372036854775808n;
const INT64_MAX = 9223372036854775807n;

const VECTOR_LENGTHS: Readonly<Record<string, { len: number; integer: boolean }>> = {
  point2: { len: 2, integer: false },
  point3: { len: 3, integer: false },
  point4: { len: 4, integer: false },
  ipoint2: { len: 2, integer: true },
  ipoint3: { len: 3, integer: true },
  ipoint4: { len: 4, integer: true },
  matrix: { len: 12, integer: false },
};

interface GenericBlkOpSpec {
  path: string[];
  name: string;
  type: AnyBlkType;
  /** Single value when `repeated` is falsy; array of values when `repeated` is true. */
  value: unknown;
  repeated?: boolean;
  createBlocks?: boolean;
}

interface AcesPatchEntry {
  targetBlk: string;
  ops: GenericBlkOpSpec[];
}

/**
 * Per-unit infantry weapon isolation: the unit keeps its own private ECS gun template (a `_use`
 * child of the stock one) while AI squads keep spawning the untouched stock template.
 */
export interface StoredInfantryGunEdit {
  /** Unit ECS template read from the unit BLK (`squad_spawner+<id>_unit` → `<id>_unit`). */
  readonly unitTemplate: string;
  /** Stock gun template the unit's primary slot points at (e.g. `m16a4_gun`). */
  readonly gunTemplate: string;
  /** Ops applied to the private gun template. Root-level parameters only. */
  readonly gunOps: GenericBlkOpSpec[];
  /** Stock bullet BLK the edits below belong to (the gun's first `gun__shells` entry). */
  bulletBlk?: string;
  /** Ops applied to a private copy of that bullet BLK (damage, penetration, muzzle velocity). */
  readonly bulletOps: GenericBlkOpSpec[];
}

interface StoredVehicleOverrides {
  wpcost: Record<string, number>;
  wpcostRaw: GenericBlkOpSpec[];
  wpcostRawText?: string;
  aces: AcesPatchEntry[];
  acesRawTexts?: Record<string, string>;
  infantryGun?: StoredInfantryGunEdit;
}

interface VehicleEditorSettings {
  privateWeapons: boolean;
  excludeModifiedFromAi: boolean;
}

type GlobalPackName = 'aces.vromfs.bin' | 'char.vromfs.bin';

interface StoredGlobalOverride {
  pack: GlobalPackName;
  path: string;
  ops: GenericBlkOpSpec[];
  rawText?: string;
}

interface GlobalBlkCatalogItem {
  readonly pack: GlobalPackName;
  readonly path: string;
  readonly category: 'damage_model' | 'world_physics' | 'global_economy' | 'projectile_types' | 'infantry_templates';
  readonly titleZh: string;
  readonly titleEn: string;
  readonly descZh: string;
  readonly descEn: string;
}

const GLOBAL_BLK_CATALOG: readonly GlobalBlkCatalogItem[] = [
  // Category 1: Damage Model & Ballistics (aces.vromfs.bin)
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/explosive.blk', category: 'damage_model', titleZh: '炸药当量、超压与破片曲线', titleEn: 'Explosives, Overpressure & Shatters', descZh: '122 种炸药 TNT 当量、空气/水下爆炸溅射与超压曲线、6 类破片曲线、核弹当量', descEn: '122 explosive TNT equivalents, splash/overpressure curves, shatter presets, nuclear yields' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/damage_system.blk', category: 'damage_model', titleZh: '全局毁伤系统总控', titleEn: 'Global Damage System', descZh: '起火概率、殉爆机制、进水与乘员击杀判定规则', descEn: 'Fire chances, ammo detonation rules, flooding and crew kill thresholds' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/armor_classes.blk', category: 'damage_model', titleZh: '装甲材质等效系数', titleEn: 'Armor Class Modifiers', descZh: '均质钢、铸造钢、复合装甲、ERA 反应装甲、铝、橡胶等防护等效倍率', descEn: 'RHA, CHA, composite, ERA, aluminum and rubber armor quality multipliers' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/secondary_shatter_presets.blk', category: 'damage_model', titleZh: '击穿后效破片锥预设', titleEn: 'Secondary Spall Presets', descZh: '穿甲后车内二次破片数量、散布锥角、穿深与伤害预设', descEn: 'Post-penetration internal spall cone count, angles, penetration and damage' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet.blk', category: 'damage_model', titleZh: '装甲跳弹角度与概率', titleEn: 'Armor Ricochet Curves', descZh: '各类弹种（AP/APCBC/APDS/APFSDS/HEAT/HE）对装甲的跳弹角度与概率曲线', descEn: 'Ricochet angles and probabilities per shell class against armor' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet_of_ground.blk', category: 'damage_model', titleZh: '地面跳弹曲线', titleEn: 'Ground Ricochet Curves', descZh: '炮弹/航弹命中地面时的跳弹角度与概率', descEn: 'Shell and bomb ricochet curves on ground impact' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet_of_water.blk', category: 'damage_model', titleZh: '水面跳弹曲线', titleEn: 'Water Ricochet Curves', descZh: '炮弹/航弹命中水面时的打水漂跳弹参数', descEn: 'Shell and bomb skip-bombing ricochet curves on water' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/slope_effect.blk', category: 'damage_model', titleZh: '转正与斜甲等效曲线', titleEn: 'Slope Effect & Normalization', descZh: '各类弹种命中倾斜装甲时的穿深衰减与转正倍率曲线', descEn: 'Sloped armor effective thickness modifiers per projectile class' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/bomb.blk', category: 'damage_model', titleZh: '航弹默认物理与毁伤', titleEn: 'Bomb Defaults', descZh: '全游航空炸弹通用的默认爆炸、破片与引信基础参数', descEn: 'Default aerial bomb physics, blast and fuze fallbacks' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/damage_types.blk', category: 'damage_model', titleZh: '毁伤类型基础定义', titleEn: 'Damage Type Definitions', descZh: '动能、破片、聚能射流、起火、超压等毁伤类型的基础规则', descEn: 'Base definitions for kinetic, shatter, cumulative, fire and pressure damage' },
  // Category 2: World Physics & Battlefield Rules (aces.vromfs.bin)
  { pack: 'aces.vromfs.bin', path: 'config/gameparams.blk', category: 'world_physics', titleZh: '全游核心战斗参数总表', titleEn: 'Core Game Parameters', descZh: '维修时间、灭火、补员、炮管/履带损毁、探测、烟雾、G 力昏迷与浮力阻力', descEn: 'Repair, FPE, crew replenishment, barrel/track damage, spotting, G-LOC and buoyancy' },
  { pack: 'aces.vromfs.bin', path: 'config/fireparams.blk', category: 'world_physics', titleZh: '起火蔓延与灭火曲线', titleEn: 'Fire & Extinguish Parameters', descZh: '起火持续伤害速率、不可熄灭时长、气流灭火风速与烧毁时间', descEn: 'Fire burn rates, non-extinguish duration and airstream extinguish speeds' },
  { pack: 'aces.vromfs.bin', path: 'config/damagemodel.blk', category: 'world_physics', titleZh: '通用部件毁伤规则', titleEn: 'Common DM Rules', descZh: '发动机、油箱、弹药架、乘员等通用部件的毁伤判定参数', descEn: 'Common damage model rules for engine, fuel, ammo and crew modules' },
  { pack: 'aces.vromfs.bin', path: 'config/damagemodelparts.blk', category: 'world_physics', titleZh: '通用部件生命值与阈值', titleEn: 'Common DM Part HP', descZh: '各类载具部件的最小/最大生命值、单位面积生命值与维修阈值', descEn: 'Default min/max HP, HP per area and repair thresholds for DM parts' },
  { pack: 'aces.vromfs.bin', path: 'config/car_common.blk', category: 'world_physics', titleZh: '陆战车辆通用底盘参数', titleEn: 'Ground Chassis Common', descZh: '陆战车辆通用悬挂、离合器、制动与转向基础参数', descEn: 'Shared ground vehicle suspension, clutch, braking and steering defaults' },
  { pack: 'aces.vromfs.bin', path: 'config/car_params.blk', category: 'world_physics', titleZh: '陆战车辆行驶与阻力', titleEn: 'Ground Driving Params', descZh: '陆战车辆行驶速度衰减、坡度与阻力通用参数', descEn: 'Ground vehicle movement, slope and drag parameters' },
  { pack: 'aces.vromfs.bin', path: 'config/tires.blk', category: 'world_physics', titleZh: '轮式载具轮胎附着', titleEn: 'Wheel & Tire Friction', descZh: '各类轮胎在公路/泥地/雪地/沙地上的附着与滚阻系数', descEn: 'Tire grip and rolling resistance across terrain materials' },
  { pack: 'aces.vromfs.bin', path: 'config/physmat.blk', category: 'world_physics', titleZh: '地面物理材质摩擦阻力', titleEn: 'Terrain Physics Materials', descZh: '草地、雪地、沙地、泥沼、公路等地形的滚动阻力与抓地倍率', descEn: 'Rolling friction and grip multipliers for terrain surfaces' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/materials.blk', category: 'world_physics', titleZh: '空战机身通用材质强度', titleEn: 'Aircraft DM Materials', descZh: '飞机蒙皮、翼梁、木材、铝合金、钛合金等通用结构强度与抗火系数', descEn: 'Aircraft airframe material strength, armor quality and fire resistance' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/overheat.blk', category: 'world_physics', titleZh: '空战发动机过热曲线', titleEn: 'Engine Overheat Curves', descZh: '常规发动机水温/油温过热阈值与损毁时间曲线', descEn: 'Standard aircraft engine overheat thresholds and damage timers' },
  { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/overheat_supersonic.blk', category: 'world_physics', titleZh: '超音速气动过热曲线', titleEn: 'Supersonic Overheat Curves', descZh: '超音速飞行时的气动加热与发动机过热曲线', descEn: 'Supersonic aerodynamic heating and engine overheat curves' },
  { pack: 'aces.vromfs.bin', path: 'config/gameplay.blk', category: 'world_physics', titleZh: '战场核心玩法规则', titleEn: 'Core Gameplay Rules', descZh: '局内占点、重生、雷达/光学/侦察与玩法通用参数', descEn: 'Match capture, respawn, spotting and core gameplay parameters' },
  { pack: 'aces.vromfs.bin', path: 'config/explmat.blk', category: 'world_physics', titleZh: '爆炸材质反馈表', titleEn: 'Explosion Material Table', descZh: '不同表面材质命中爆炸时的反馈与衰减定义', descEn: 'Surface material explosion interaction definitions' },
  // Category 3: Global Economy, Crew Skills & Research (char.vromfs.bin)
  { pack: 'char.vromfs.bin', path: 'config/crew_skills.blk', category: 'global_economy', titleZh: '乘员组技能上限与倍率', titleEn: 'Crew Skills & Bonuses', descZh: '全兵种乘员技能等级上限与装填/生命/视野/维修/过载耐受加成曲线', descEn: 'Crew skill caps and bonus curves for reload, vitality, vision, repair and G-tolerance' },
  { pack: 'char.vromfs.bin', path: 'config/warpoints.blk', category: 'global_economy', titleZh: '局内行为基础奖励系数', titleEn: 'Battle Action Rewards', descZh: '击杀、助攻、占点、炸战区、命中、胜负等局内基础银狮/研发奖励系数', descEn: 'Base SL/RP reward multipliers for kills, assists, caps, bombing and victory' },
  { pack: 'char.vromfs.bin', path: 'config/modifications.blk', category: 'global_economy', titleZh: '全局改装件模板效果', titleEn: 'Global Modification Templates', descZh: '补件、灭火器、发动机/炮管/夜视/热成像等改装件的通用效果与维修费系数', descEn: 'Shared modification template bonuses, requirements and repair cost adders' },
  { pack: 'char.vromfs.bin', path: 'config/rank.blk', category: 'global_economy', titleZh: '研发惩罚与大等级门槛', titleEn: 'Rank & Research Penalties', descZh: '跨级研发效率惩罚表与各大等级解锁所需载具数量', descEn: 'Cross-rank research efficiency penalties and rank unlock requirements' },
  { pack: 'char.vromfs.bin', path: 'config/pve_awards.blk', category: 'global_economy', titleZh: '守卫/PVE 奖励参数', titleEn: 'PVE Awards Config', descZh: 'PVE 守卫模式波次与结算银狮/研发奖励系数', descEn: 'PVE wave and completion reward multipliers' },
  { pack: 'char.vromfs.bin', path: 'config/bots.blk', category: 'global_economy', titleZh: 'AI 机器人全局配置', titleEn: 'Global AI Bot Config', descZh: 'AI 机器人难度、命名与通用行为配置', descEn: 'Global AI bot naming and behavior parameters' },
  { pack: 'char.vromfs.bin', path: 'config/game_settings.blk', category: 'global_economy', titleZh: '全局游戏杂项设置', titleEn: 'Global Game Settings', descZh: '全局客户端/匹配相关的杂项开关与参数', descEn: 'Miscellaneous global game settings and flags' },
  // Category 4: Infantry ECS templates (aces.vromfs.bin). These stay game-wide edits, clearly
  // labelled as such; per-unit infantry gun and ammo edits live inside the three unit parameter tabs.
  { pack: 'aces.vromfs.bin', path: 'templates/inf/weapons.blk', category: 'infantry_templates', titleZh: '步兵枪械模板（伤害、射速、初速、后坐力）', titleEn: 'Infantry Gun Templates', descZh: '全部步兵枪械的 ECS 模板：射速、后坐力、散布与音效挂点。全局生效——所有单位与 AI 步兵共用同一模板；如需只改某个步兵单位，请选中该单位后在「快速调校 / 常用载具参数 / 完整载具参数」页签中编辑。', descEn: 'ECS templates of every infantry firearm: fire rate, recoil, spread and sound nodes. Game-wide: all units and AI infantry share these templates; to change only one unit, select that soldier and edit it in Quick Tuning / Common Vehicle Params / Full Vehicle BLK.' },
  { pack: 'aces.vromfs.bin', path: 'templates/inf/human_units.blk', category: 'infantry_templates', titleZh: '步兵单位模板（生命值、护甲、挂载武器）', titleEn: 'Infantry Unit Templates', descZh: '步兵 ECS 单位模板：基础生命值、护甲模板、主/副武器与手雷挂载。全局生效，AI 步兵与玩家步兵一同受影响；如需按单位改枪械，请选中该单位后在「快速调校 / 常用载具参数 / 完整载具参数」页签中编辑。', descEn: 'Infantry ECS unit templates: base hit points, armor templates and primary/secondary/grenade mounts. Game-wide: AI infantry is affected together with the player; for per-unit gun edits, select that soldier and edit it in Quick Tuning / Common Vehicle Params / Full Vehicle BLK.' },
];

/** Infantry gun fields the unit page exposes (root parameters only, see INFANTRY_GUN_ROOT_ONLY_OPS). */
export const INFANTRY_GUN_PARAM_ALLOWLIST: ReadonlySet<string> = new Set([
  'gun__shotfreq', 'gun__boltfreq', 'gun__reloadtime', 'gun__altreloadtime', 'gun__quickreloadtime', 'gun__inspecttime',
  'gun__recoilamount', 'gun__recoildiramount', 'gun__recoildir', 'gun__recoilrisemult', 'gun__recoilcontrolmult',
  'gun__visualrecoilmult', 'gun__recoilspinmult', 'gun__rotationspringmult', 'gun__crouchrecoilmult', 'gun__crawlrecoilmult',
  'gun__adsspeedmult', 'gun__spreadmult', 'gun_spread__maxdeltaangle', 'gun_spread__maxdeltaanglevertical',
  'gun__deviationinfireready',
  'gun__sightsdistance', 'gun__magnification', 'gun__zeroingdistance', 'gun__length', 'gun__inertialmass', 'item__weight',
  'weapon__holstertime', 'weapon__equiptime', 'combatfiringrange', 'combatshoottime',
  'gun__kineticdamagemult', 'gun__armorpowermult', 'gun__projectilevelocitymult',
]);

/** Bullet fields the unit page exposes: root ballistics plus the damage/penetration blocks. */
export const INFANTRY_BULLET_SECTION_PATHS: ReadonlySet<string> = new Set(['', 'damage/kinetic', 'hitpower']);
export const INFANTRY_BULLET_ROOT_ALLOWLIST: ReadonlySet<string> = new Set([
  'mass', 'cartridgemass', 'caliber', 'speed', 'cx', 'ballisticcaliber', 'damagecaliber',
  'maxdistance', 'effectivedistance', 'bulletname', 'bullettype',
  'stabilitythreshold', 'stabilitycalibertoarmorthreshold',
  'stabilityreductionafterricochet', 'stabilityreductionafterpenetration',
]);

/** Keep only the parameters the infantry unit page may edit: everything else stays global-only. */
export function filterInfantryGunParams(params: readonly InspectedBlkParam[]): InspectedBlkParam[] {
  return params.filter((param) => param.pathStr === '' && INFANTRY_GUN_PARAM_ALLOWLIST.has(param.name.toLowerCase()));
}

export function filterInfantryBulletParams(params: readonly InspectedBlkParam[]): InspectedBlkParam[] {
  return params.filter((param) => {
    if (!INFANTRY_BULLET_SECTION_PATHS.has(param.pathStr)) return false;
    if (param.pathStr !== '') return !param.name.startsWith('_');
    return INFANTRY_BULLET_ROOT_ALLOWLIST.has(param.name.toLowerCase());
  });
}

interface VehicleEditorProfile {
  name: string;
  updatedAt: string;
  vehicles: Record<string, StoredVehicleOverrides>;
  globals?: Record<string, StoredGlobalOverride>;
}

interface VehicleEditorStore {
  version: 1;
  activeProfile: string;
  profiles: Record<string, VehicleEditorProfile>;
  settings: VehicleEditorSettings;
  vehicles: Record<string, StoredVehicleOverrides>;
  globals: Record<string, StoredGlobalOverride>;
  baselines: Record<string, Record<string, number>>;
}

interface IndexedVehicle {
  readonly id: string;
  readonly nameEn: string;
  readonly nameZh: string;
  readonly searchText: string;
  readonly searchCompact: string;
  readonly country: string;
  readonly unitClass: string;
  readonly inTechTree: boolean;
  readonly premiumPack: boolean;
  readonly gift: boolean;
  readonly event: boolean;
  readonly requires?: string;
  readonly catalogueRef: CatalogueVehicleView;
  readonly currentValues: Record<string, number>;
}

/**
 * One stock localization table as it exists inside `lang.vromfs.bin`: the archive path plus its
 * decoded semicolon CSV text. Unit display names are spread over several tables, so the name index
 * is built from all of them instead of from `lang/units.csv` alone.
 */
export interface LocalizationTableInput {
  readonly table: string;
  readonly text: string;
}

/** One stock `<id>_<suffix>` row, kept verbatim so every language column can be copied. */
export interface UnitNameRow {
  readonly table: string;
  readonly header: readonly string[];
  readonly cells: readonly string[];
}

export type UnitNameSuffix = 'shop' | '0' | '1' | '2';

interface UnitLangEntry {
  shopEn?: string;
  shopZh?: string;
  readonly aliases: Set<string>;
  readonly rows: Map<UnitNameSuffix, UnitNameRow>;
}

/** Unit display names plus the column layout of `lang/units.csv`, the table clone names merge into. */
export interface UnitNameIndex {
  readonly units: Map<string, UnitLangEntry>;
  readonly unitsHeader: readonly string[];
}

/**
 * The four name keys every stock unit has: `_shop` (tech-tree cell and crew slot), `_0` (full
 * title), `_1` (mid-range marker) and `_2` (short kill-feed name).
 */
const UNIT_NAME_SUFFIXES: readonly UnitNameSuffix[] = ['shop', '0', '1', '2'];
const UNIT_NAME_KEY_RE = /^(.+)_(shop|0|1|2)$/;
/** The table a clone-name patch is merged into. */
const UNIT_NAME_PATCH_TABLE = 'lang/units.csv';
/**
 * The stock tables that carry unit display names, most authoritative first. Vehicles keep theirs in
 * `lang/units.csv`; infantry (and a few ground vehicles such as `us_hummer_h1`) keep theirs only in
 * `lang/inf.csv`. Every other table is scanned afterwards as a last resort, so an update that moves
 * a name still resolves instead of falling back to the internal id.
 */
const UNIT_NAME_TABLE_ORDER: readonly string[] = [UNIT_NAME_PATCH_TABLE, 'lang/inf.csv'];
/** Columns used when the pack's `lang/units.csv` cannot be read: the four every name table shares. */
const UNIT_NAME_FALLBACK_HEADER: readonly string[] = ['<ID|readonly|noverify>', '<English>', '<Chinese>', '<TChinese>', '<HChinese>'];

/**
 * Strip War Thunder's invisible zero-width spaces (\u200B etc.) inserted between
 * CJK characters in lang/units.csv for line wrapping, and normalize NBSP to space.
 */
function cleanLocalizedName(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Aggressive search key that ignores spaces, hyphens, underscores, punctuation,
 * and War Thunder nation/premium glyph prefixes so "苏27" matches "苏-27" and
 * "t3485" matches "T-34-85".
 */
function compactSearchKey(raw: string): string {
  return cleanLocalizedName(raw)
    .toLowerCase()
    .replace(/[\s\-_./\\'"“”‘’()（）[\]【】·•☆★▄▃▂␗␠◐␙␘␕␔␓␒␑␐◊]+/g, '');
}

function parseSemicolonCsvLine(line: string): string[] {
  const fields: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ';') {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

/**
 * Order the tables so the two that actually hold unit names (`lang/units.csv` for vehicles,
 * `lang/inf.csv` for infantry and a few ground vehicles) are read first; every other table follows
 * in archive order as a last resort.
 */
function orderUnitNameTables(tables: readonly LocalizationTableInput[]): readonly LocalizationTableInput[] {
  const rank = (table: string): number => {
    const index = UNIT_NAME_TABLE_ORDER.indexOf(table.trim().toLowerCase());
    return index < 0 ? UNIT_NAME_TABLE_ORDER.length : index;
  };
  return [...tables].sort((a, b) => rank(a.table) - rank(b.table));
}

/** A column that holds a language string (not the id, the comments or the length hint). */
function isTranslatableColumn(name: string): boolean {
  const low = name.trim().toLowerCase();
  if (!low.startsWith('<') || !low.endsWith('>')) return false;
  return low !== '<id|readonly|noverify>' && low !== '<comments>' && low !== '<max_chars>';
}

/** Re-map one stock row onto another table's column layout by header name (missing columns stay empty). */
function remapRowOntoHeader(row: UnitNameRow, header: readonly string[]): string[] {
  const from = new Map<string, number>();
  for (let index = 1; index < row.header.length; index++) {
    from.set(row.header[index]!.trim().toLowerCase(), index);
  }
  return header.map((name, index) => {
    if (index === 0) return '';
    const source = from.get(name.trim().toLowerCase());
    return source === undefined ? '' : (row.cells[source] ?? '');
  });
}

/**
 * Index every `<id>_shop` / `_0` / `_1` / `_2` key of the given tables. The first table that owns a
 * key wins, so the table order decides which name survives when two tables define the same id; the
 * whole row is kept, so a clone copy can carry every language column instead of only en/zh.
 */
export function indexUnitNames(tables: readonly LocalizationTableInput[]): UnitNameIndex {
  const units = new Map<string, UnitLangEntry>();
  let unitsHeader: readonly string[] = [];
  for (const { table, text } of orderUnitNameTables(tables)) {
    const tableKey = table.trim().toLowerCase();
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) continue;
    const header = parseSemicolonCsvLine(lines[0]!).map((name) => name.trim());
    if (header.length < 2) continue;
    if (unitsHeader.length === 0 && tableKey === UNIT_NAME_PATCH_TABLE) unitsHeader = header;
    const lowerHeader = header.map((name) => name.toLowerCase());
    const enCol = lowerHeader.indexOf('<english>');
    const zhCol = lowerHeader.indexOf('<chinese>');
    const tzhCol = lowerHeader.indexOf('<tchinese>');
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]!;
      // Every localization row starts with a quoted key; skipping the rest keeps a 43 MB scan cheap.
      if (line.charCodeAt(0) !== 34) continue;
      const keyEnd = line.indexOf('";');
      if (keyEnd < 0) continue;
      const match = UNIT_NAME_KEY_RE.exec(line.slice(1, keyEnd));
      if (!match) continue;
      const unitId = match[1]!;
      const suffix = match[2] as UnitNameSuffix;
      const cells = parseSemicolonCsvLine(line);
      let entry = units.get(unitId);
      if (!entry) {
        entry = { aliases: new Set<string>(), rows: new Map<UnitNameSuffix, UnitNameRow>() };
        units.set(unitId, entry);
      }
      const enVal = enCol >= 0 ? cleanLocalizedName(cells[enCol]) : '';
      const zhVal = zhCol >= 0 ? cleanLocalizedName(cells[zhCol]) : '';
      const tzhVal = tzhCol >= 0 ? cleanLocalizedName(cells[tzhCol]) : '';
      for (const alias of [enVal, zhVal, tzhVal]) if (alias) entry.aliases.add(alias);
      if (entry.rows.has(suffix)) continue;
      entry.rows.set(suffix, { table: tableKey, header, cells });
      if (suffix === 'shop') {
        if (enVal) entry.shopEn = enVal;
        if (zhVal) entry.shopZh = zhVal;
      } else if (suffix === '0') {
        if (enVal && !entry.shopEn) entry.shopEn = enVal;
        if (zhVal && !entry.shopZh) entry.shopZh = zhVal;
      }
    }
  }
  return { units, unitsHeader };
}

/**
 * The clone-name CSV patch merged into `lang/units.csv`: every clone gets the original unit's
 * `_shop` / `_0` / `_1` / `_2` rows with the key renamed, all language columns copied verbatim and
 * re-mapped onto `lang/units.csv`'s column layout.
 *
 * One table is enough because the game loads every table listed in `lang/localization.blk` into a
 * single key space: `lang/units.csv` already defines keys other files use (`shop/group/...`), and
 * stock vehicles such as `us_hummer_h1` keep their name only in `lang/inf.csv`. Clone keys are new,
 * so writing them here cannot shadow a stock key.
 *
 * A unit the stock tables give no name at all falls back to the rule vehicle clones always used:
 * the internal id becomes the display name.
 */
export function buildAiCloneLangCsv(
  clones: ReadonlyArray<{ readonly unitId: string; readonly cloneId: string }>,
  names?: UnitNameIndex,
): string | undefined {
  if (clones.length === 0) return undefined;
  const header = names && names.unitsHeader.length >= 2 ? names.unitsHeader : UNIT_NAME_FALLBACK_HEADER;
  const lines = [header.map((name) => escapeCsvCell(name)).join(';')];
  for (const { unitId, cloneId } of clones) {
    const entry = names?.units.get(unitId) ?? names?.units.get(unitId.toLowerCase());
    const rows = new Map<UnitNameSuffix, readonly string[]>();
    if (entry) {
      for (const [suffix, row] of entry.rows) rows.set(suffix, remapRowOntoHeader(row, header));
      // A unit whose stock name lives only under `_0`/`_1`/`_2` still needs a slot name: without
      // `_shop` the tech-tree cell and the crew slot fall back to the internal id again.
      if (!rows.has('shop')) {
        const donor = rows.get('0') ?? rows.get('1') ?? rows.get('2');
        if (donor) rows.set('shop', donor);
      }
    }
    // Copy exactly the keys the original owns (a unit with only `_shop`/`_0` keeps that set); a unit
    // the stock tables do not name at all gets all four keys spelling out its internal id, which is
    // the fallback vehicle clones always used.
    const suffixes = rows.size > 0 ? UNIT_NAME_SUFFIXES.filter((suffix) => rows.has(suffix)) : UNIT_NAME_SUFFIXES;
    for (const suffix of suffixes) {
      const values = rows.get(suffix)
        ?? header.map((name, index) => (index > 0 && isTranslatableColumn(name) ? unitId : ''));
      const cells = [escapeCsvCell(`${cloneId}_${suffix}`)];
      for (const value of values.slice(1)) cells.push(escapeCsvCell(value));
      lines.push(cells.join(';'));
    }
  }
  return `${lines.join('\n')}\n`;
}

interface WeaponLangEntry {
  canonicalName?: string;
  nameEn?: string;
  nameZh?: string;
  searchCompact: string;
}

interface CombinedLangData {
  readonly units: Map<string, UnitLangEntry>;
  readonly weapons: Map<string, WeaponLangEntry>;
  /** Column names of `lang/units.csv`: the table a clone-name patch is merged into. */
  readonly unitsHeader: readonly string[];
}

function canonicalizeWeaponBlkPath(rawPath: string, weaponLangMap?: Map<string, WeaponLangEntry>): string {
  const norm = rawPath.replaceAll('\\', '/');
  if (!weaponLangMap || !norm.toLowerCase().startsWith('gamedata/weapons/') || !norm.toLowerCase().endsWith('.blk')) {
    return norm;
  }
  const lastSlash = norm.lastIndexOf('/');
  const dir = norm.slice(0, lastSlash + 1);
  const baseNoExt = norm.slice(lastSlash + 1, -4);
  const canon = weaponLangMap.get(baseNoExt.toLowerCase())?.canonicalName;
  if (!canon) return norm;
  return `${dir}${canon}.blk`;
}

/**
 * Load unit localization and weapon localization from `lang.vromfs.bin` in a single archive read.
 *
 * Unit names are not all in `lang/units.csv`: vehicles keep theirs there, infantry (and a few ground
 * vehicles such as `us_hummer_h1`) keep theirs only in `lang/inf.csv`. Every `lang/*.csv` table is
 * therefore indexed (see `indexUnitNames`), and both the panel's search aliases and the AI clone
 * names read that one index.
 */
export function loadLocalizationFromLang(gameFolder: string): CombinedLangData {
  const weapons = new Map<string, WeaponLangEntry>();
  let units = new Map<string, UnitLangEntry>();
  let unitsHeader: readonly string[] = [];
  const empty: CombinedLangData = { units, weapons, unitsHeader };
  if (!gameFolder) return empty;
  const stockPath = join(gameFolder, 'wtoffline', 'stock', 'lang.vromfs.bin');
  const activePath = join(gameFolder, 'lang.vromfs.bin');
  const chosenPath = existsSync(stockPath) ? stockPath : existsSync(activePath) ? activePath : undefined;
  if (!chosenPath) return empty;

  try {
    const archive = readArchive(readFileSync(chosenPath));
    const keys = [...archive.files.keys()];

    // 1. Every lang table: unit names are spread over `units.csv` (vehicles) and `inf.csv` (infantry).
    const tables: LocalizationTableInput[] = [];
    for (const key of keys) {
      const low = key.toLowerCase();
      if (!low.startsWith('lang/') || !low.endsWith('.csv')) continue;
      try {
        tables.push({ table: low, text: Buffer.from(getFile(archive, key)).toString('utf8') });
      } catch {
        // One unreadable table must not cost every other name in the pack.
      }
    }
    ({ units, unitsHeader } = indexUnitNames(tables));

    // 2. lang/units_weaponry.csv
    const wepKey = keys.find((k) => k.toLowerCase() === 'lang/units_weaponry.csv');
    if (wepKey) {
      const text = Buffer.from(getFile(archive, wepKey)).toString('utf8');
      const lines = text.split(/\r?\n/);
      if (lines.length >= 2) {
        const header = parseSemicolonCsvLine(lines[0]!).map((h) => h.trim().toLowerCase());
        const enCol = header.findIndex((h) => h === '<english>');
        const zhCol = header.findIndex((h) => h === '<chinese>');
        const tzhCol = header.findIndex((h) => h === '<tchinese>');

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          if (!line) continue;
          const cols = parseSemicolonCsvLine(line);
          const rawId = cols[0];
          if (!rawId) continue;
          const lowerId = rawId.toLowerCase();
          if (!lowerId.startsWith('weapons/')) continue;
          const rest = lowerId.slice('weapons/'.length);
          const isShort = rest.endsWith('/short');
          const wepName = isShort ? rest.slice(0, -'/short'.length) : rest;
          if (!wepName || wepName.includes('/')) continue;
          const origRest = rawId.slice('weapons/'.length);
          const origWepName = isShort ? origRest.slice(0, -'/short'.length) : origRest;

          const enVal = enCol >= 0 ? cleanLocalizedName(cols[enCol]) : '';
          const zhVal = zhCol >= 0 ? cleanLocalizedName(cols[zhCol]) : '';
          const tzhVal = tzhCol >= 0 ? cleanLocalizedName(cols[tzhCol]) : '';

          let entry = weapons.get(wepName);
          if (!entry) {
            entry = { searchCompact: '' };
            weapons.set(wepName, entry);
          }
          if (!isShort) {
            entry.canonicalName = origWepName;
            if (enVal) entry.nameEn = enVal;
            if (zhVal) entry.nameZh = zhVal;
          } else {
            if (!entry.canonicalName) entry.canonicalName = origWepName;
            if (enVal && !entry.nameEn) entry.nameEn = enVal;
            if (zhVal && !entry.nameZh) entry.nameZh = zhVal;
          }
          const parts = [entry.searchCompact, compactSearchKey(enVal), compactSearchKey(zhVal), compactSearchKey(tzhVal)].filter(Boolean);
          entry.searchCompact = parts.join('|');
        }
      }
    }
  } catch {
    // Fallback gracefully if lang.vromfs.bin is unavailable
  }
  return { units, weapons, unitsHeader };
}

// ---------------------------------------------------------------------------
// Helpers: validation, store I/O, BLK patch generation
// ---------------------------------------------------------------------------

function createEmptyStore(): VehicleEditorStore {
  return {
    version: 1,
    activeProfile: 'default',
    profiles: {
      default: { name: '默认方案 / Default', updatedAt: new Date().toISOString(), vehicles: {}, globals: {} },
    },
    settings: { privateWeapons: true, excludeModifiedFromAi: true },
    vehicles: {},
    globals: {},
    baselines: {},
  };
}

function cloneVehiclesRecord(src: Record<string, StoredVehicleOverrides>): Record<string, StoredVehicleOverrides> {
  return JSON.parse(JSON.stringify(src)) as Record<string, StoredVehicleOverrides>;
}

function cloneGlobalsRecord(src: Record<string, StoredGlobalOverride> | undefined): Record<string, StoredGlobalOverride> {
  return src ? (JSON.parse(JSON.stringify(src)) as Record<string, StoredGlobalOverride>) : {};
}

function globalOverrideKey(pack: GlobalPackName, blkPath: string): string {
  return `${pack}::${blkPath.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase()}`;
}

function sanitizeGlobalPack(raw: unknown): GlobalPackName | undefined {
  if (raw === 'aces.vromfs.bin' || raw === 'char.vromfs.bin') return raw;
  return undefined;
}

function sanitizeGlobalBlkPath(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
  if (!cleaned || !cleaned.endsWith('.blk')) return undefined;
  if (!/^[a-z0-9_./-]+$/.test(cleaned)) return undefined;
  const segments = cleaned.split('/');
  if (segments.some((s) => !s || s === '.' || s === '..')) return undefined;
  const normalized = segments.join('/');
  if (normalized === 'config/wpcost.blk' || normalized === 'config/unittags.blk' || normalized === 'config/shop.blk') return undefined;
  return normalized;
}

function sanitizeGlobalsRecord(raw: unknown): Record<string, StoredGlobalOverride> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, StoredGlobalOverride> = {};
  for (const [, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const pack = sanitizeGlobalPack(rec.pack);
    const path = sanitizeGlobalBlkPath(rec.path);
    if (!pack || !path) continue;
    const ops = sanitizeGenericBlkOps(rec.ops);
    const rawText = typeof rec.rawText === 'string' && rec.rawText.length > 0 ? rec.rawText : undefined;
    if (ops.length === 0 && !rawText) continue;
    out[globalOverrideKey(pack, path)] = { pack, path, ops, ...(rawText ? { rawText } : {}) };
  }
  return out;
}

function mrankToBrNumber(mrank: number): number {
  if (!Number.isFinite(mrank) || mrank < 0) return 1.0;
  return 1 + Math.floor(mrank / 3) + ([0, 0.3, 0.7][Math.trunc(mrank) % 3] ?? 0);
}

function sanitizeWpcostOverrides(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const spec = WPCOST_FIELD_MAP.get(key);
    if (!spec) continue;
    if (val === null || val === undefined || val === '') continue;
    const num = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(num)) continue;
    let clamped = spec.integer ? Math.trunc(num) : Math.round(num * 10000) / 10000;
    if (spec.min !== undefined && clamped < spec.min) clamped = spec.min;
    if (spec.max !== undefined && clamped > spec.max) clamped = spec.max;
    out[key] = clamped;
  }
  return out;
}

function sanitizeTargetBlkPath(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().replaceAll('\\', '/').toLowerCase();
  if (!cleaned.endsWith('.blk')) return undefined;
  if (cleaned.startsWith('/') || /^[a-z]:/i.test(cleaned)) return undefined;
  if (!cleaned.startsWith('gamedata/')) return undefined;
  const segments = cleaned.split('/').filter((s) => s.length > 0);
  if (segments.length < 2) return undefined;
  if (segments.some((s) => s === '.' || s === '..' || !/^[a-z0-9._-]+$/.test(s))) return undefined;
  return segments.join('/');
}

export function coerceSingleBlkValue(type: AnyBlkType, rawVal: unknown): { ok: true; value: unknown } | { ok: false } {
  if (type === 'int') {
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return { ok: false };
    const t = Math.trunc(n);
    if (t < INT32_MIN || t > INT32_MAX) return { ok: false };
    return { ok: true, value: t };
  }
  if (type === 'real') {
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return { ok: false };
    return { ok: true, value: n };
  }
  if (type === 'bool') {
    if (typeof rawVal === 'boolean') return { ok: true, value: rawVal };
    const s = String(rawVal ?? '').trim().toLowerCase();
    return { ok: true, value: s === 'true' || s === '1' || s === 'yes' };
  }
  if (type === 'string') {
    return { ok: true, value: String(rawVal ?? '') };
  }
  if (type === 'int64') {
    const s = String(rawVal ?? '').trim();
    if (!/^-?\d+$/.test(s)) return { ok: false };
    try {
      const bi = BigInt(s);
      if (bi < INT64_MIN || bi > INT64_MAX) return { ok: false };
      return { ok: true, value: bi.toString() };
    } catch {
      return { ok: false };
    }
  }
  if (type === 'color') {
    if (Array.isArray(rawVal) && rawVal.length === 4) {
      const nums = rawVal.map((x) => Number(x));
      if (nums.some((n) => !Number.isFinite(n))) return { ok: false };
      return { ok: true, value: nums.map((n) => Math.max(0, Math.min(255, Math.trunc(n)))) };
    }
    if (typeof rawVal === 'string') {
      const parts = rawVal.trim().split(/[,\s]+/).filter(Boolean);
      if (parts.length === 4) {
        const nums = parts.map((x) => Number(x));
        if (nums.some((n) => !Number.isFinite(n))) return { ok: false };
        return { ok: true, value: nums.map((n) => Math.max(0, Math.min(255, Math.trunc(n)))) };
      }
    }
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return { ok: false };
    return { ok: true, value: Math.trunc(n) >>> 0 };
  }
  const vecSpec = VECTOR_LENGTHS[type];
  if (vecSpec) {
    const parts = Array.isArray(rawVal)
      ? rawVal.map((x) => Number(x))
      : String(rawVal ?? '').split(/[,\s]+/).filter(Boolean).map((x) => Number(x));
    if (parts.length !== vecSpec.len || parts.some((n) => !Number.isFinite(n))) return { ok: false };
    return { ok: true, value: vecSpec.integer ? parts.map((n) => Math.trunc(n)) : parts };
  }
  return { ok: false };
}

export function sanitizeGenericBlkOps(rawOps: unknown): GenericBlkOpSpec[] {
  if (!Array.isArray(rawOps)) return [];
  const out: GenericBlkOpSpec[] = [];
  const dedup = new Map<string, number>();

  for (const rawOp of rawOps) {
    if (!rawOp || typeof rawOp !== 'object' || Array.isArray(rawOp)) continue;
    const opRec = rawOp as Record<string, unknown>;
    const name = typeof opRec.name === 'string' ? opRec.name.trim() : '';
    if (!name || !/^[A-Za-z0-9_.-]+$/.test(name)) continue;
    const type: AnyBlkType = typeof opRec.type === 'string' && VALID_BLK_TYPES.has(opRec.type as AnyBlkType)
      ? (opRec.type as AnyBlkType)
      : 'real';
    const rawPathSegs = Array.isArray(opRec.path)
      ? opRec.path.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim())
      : typeof opRec.path === 'string' && opRec.path.trim().length > 0
        ? opRec.path.split('/').map((s) => s.trim()).filter((s) => s.length > 0)
        : [];
    if (rawPathSegs.some((seg) => seg.includes('::') || seg.includes('/') || seg.includes('\\') || /[\x00-\x1f]/.test(seg))) {
      continue;
    }
    const pathArr = rawPathSegs;
    const repeated = opRec.repeated === true;

    let coercedValue: unknown;
    if (repeated) {
      const items = Array.isArray(opRec.value)
        ? opRec.value
        : String(opRec.value ?? '').split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
      const converted: unknown[] = [];
      for (const item of items) {
        const c = coerceSingleBlkValue(type, item);
        if (c.ok) converted.push(c.value);
      }
      if (converted.length === 0) continue;
      coercedValue = converted;
    } else {
      const c = coerceSingleBlkValue(type, opRec.value);
      if (!c.ok) continue;
      coercedValue = c.value;
    }

    const createBlocks = opRec.createBlocks === true;
    const spec: GenericBlkOpSpec = {
      path: pathArr,
      name,
      type,
      value: coercedValue,
      ...(repeated ? { repeated: true } : {}),
      ...(createBlocks ? { createBlocks: true } : {}),
    };
    const key = `${pathArr.join('/')}::${name}`;
    const existingIdx = dedup.get(key);
    if (existingIdx !== undefined) {
      out[existingIdx] = spec;
    } else {
      dedup.set(key, out.length);
      out.push(spec);
    }
  }
  return out;
}

function sanitizeAcesPatches(raw: unknown): AcesPatchEntry[] {
  if (!Array.isArray(raw)) return [];
  const byTarget = new Map<string, GenericBlkOpSpec[]>();
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const targetBlk = sanitizeTargetBlkPath(rec.targetBlk);
    if (!targetBlk) continue;
    const ops = sanitizeGenericBlkOps(rec.ops);
    if (ops.length === 0) continue;
    const prev = byTarget.get(targetBlk) ?? [];
    byTarget.set(targetBlk, sanitizeGenericBlkOps([...prev, ...ops]));
  }
  return [...byTarget.entries()].map(([targetBlk, ops]) => ({ targetBlk, ops }));
}

function sanitizeAcesRawTexts(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  for (const [rawPath, text] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof text !== 'string' || text.length === 0) continue;
    const targetBlk = sanitizeTargetBlkPath(rawPath);
    if (!targetBlk) continue;
    out[targetBlk] = text;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/** Template names become BLK block names and ECS lookups: keep them conservative. */
const SAFE_TEMPLATE_NAME_RE = /^[A-Za-z0-9_]{1,96}$/;

/**
 * Guns can only be privately overridden through their own root parameters: nested blocks of the
 * stock template (`gun_mods__slots:object`, `_group` …) must not be re-declared by a `_use` child,
 * because an object block replaces the inherited one as a whole.
 */
export const INFANTRY_GUN_ROOT_ONLY_OPS = true;

const FORBIDDEN_INFANTRY_GUN_KEYS = new Set(['_use', 'item__template']);

export function sanitizeInfantryGunEdit(raw: unknown): StoredInfantryGunEdit | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;
  const unitTemplate = typeof rec.unitTemplate === 'string' ? rec.unitTemplate.trim() : '';
  const gunTemplate = typeof rec.gunTemplate === 'string' ? rec.gunTemplate.trim() : '';
  if (!SAFE_TEMPLATE_NAME_RE.test(unitTemplate) || !SAFE_TEMPLATE_NAME_RE.test(gunTemplate)) return undefined;

  // The gun template is the `_use` parent of our private clone, so only its own root parameters
  // may be overridden (excluding reserved ECS inheritance keys like `_use` / `item__template`).
  const gunOps = sanitizeGenericBlkOps(rec.gunOps).filter(
    (op) => op.path.length === 0 && !FORBIDDEN_INFANTRY_GUN_KEYS.has(op.name),
  );
  const bulletOps = sanitizeGenericBlkOps(rec.bulletOps);
  const rawBullet = typeof rec.bulletBlk === 'string' ? rec.bulletBlk.trim() : '';
  const bulletBlk = rawBullet.length > 0 ? sanitizeTargetBlkPath(rawBullet) : undefined;
  if (gunOps.length === 0 && (bulletOps.length === 0 || !bulletBlk)) {
    return undefined;
  }
  return {
    unitTemplate,
    gunTemplate,
    gunOps,
    ...(bulletBlk ? { bulletBlk } : {}),
    bulletOps: bulletBlk ? bulletOps : [],
  };
}

function hasAnyVehicleOverride(entry: StoredVehicleOverrides | undefined): boolean {
  if (!entry) return false;
  return Object.keys(entry.wpcost).length > 0
    || entry.wpcostRaw.length > 0
    || (typeof entry.wpcostRawText === 'string' && entry.wpcostRawText.length > 0)
    || entry.aces.length > 0
    || (entry.acesRawTexts !== undefined && Object.keys(entry.acesRawTexts).length > 0)
    || (entry.infantryGun !== undefined && (entry.infantryGun.gunOps.length > 0 || entry.infantryGun.bulletOps.length > 0));
}

function extractWpcostFieldsFromRawOps(rawOps: readonly GenericBlkOpSpec[] | undefined): Record<string, number> {
  if (!rawOps || rawOps.length === 0) return {};
  const out: Record<string, number> = {};
  for (const op of rawOps) {
    if (op.path.length !== 0 || op.repeated) continue;
    if (!WPCOST_FIELD_NAME_SET.has(op.name)) continue;
    if (typeof op.value === 'number' && Number.isFinite(op.value)) {
      out[op.name] = op.value;
    }
  }
  return sanitizeWpcostOverrides(out);
}

function extractWpcostFieldsFromRawText(rawText: string | undefined): Record<string, number> {
  if (!rawText) return {};
  try {
    const parsed = parseBlkText(rawText);
    const out: Record<string, number> = {};
    for (const p of parsed.params) {
      if (!WPCOST_FIELD_NAME_SET.has(p.name)) continue;
      if (p.value.type === 'int' || p.value.type === 'real') {
        out[p.name] = p.value.value;
      }
    }
    return sanitizeWpcostOverrides(out);
  } catch {
    return {};
  }
}

function readStore(storage: ServerModContextView['storage']): VehicleEditorStore {
  const raw = storage.shared().read<unknown>();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createEmptyStore();
  const obj = raw as Record<string, unknown>;
  const store = createEmptyStore();

  const readVehEntry = (entry: unknown): StoredVehicleOverrides | undefined => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return undefined;
    const rec = entry as Record<string, unknown>;
    const wpcost = sanitizeWpcostOverrides(rec.wpcost);
    const wpcostRaw = sanitizeGenericBlkOps(rec.wpcostRaw);
    const wpcostRawText = typeof rec.wpcostRawText === 'string' && rec.wpcostRawText.length > 0 ? rec.wpcostRawText : undefined;
    const aces = sanitizeAcesPatches(rec.aces);
    const acesRawTexts = sanitizeAcesRawTexts(rec.acesRawTexts);
    const infantryGun = sanitizeInfantryGunEdit(rec.infantryGun);
    const built: StoredVehicleOverrides = {
      wpcost,
      wpcostRaw,
      aces,
      ...(wpcostRawText !== undefined ? { wpcostRawText } : {}),
      ...(acesRawTexts !== undefined ? { acesRawTexts } : {}),
      ...(infantryGun !== undefined ? { infantryGun } : {}),
    };
    return hasAnyVehicleOverride(built) ? built : undefined;
  };

  if (obj.vehicles && typeof obj.vehicles === 'object' && !Array.isArray(obj.vehicles)) {
    for (const [vehId, entry] of Object.entries(obj.vehicles as Record<string, unknown>)) {
      const cleaned = readVehEntry(entry);
      if (cleaned) store.vehicles[vehId] = cleaned;
    }
  }
  store.globals = sanitizeGlobalsRecord(obj.globals);

  if (obj.baselines && typeof obj.baselines === 'object' && !Array.isArray(obj.baselines)) {
    for (const [vehId, entry] of Object.entries(obj.baselines as Record<string, unknown>)) {
      const cleaned = sanitizeWpcostOverrides(entry);
      if (Object.keys(cleaned).length > 0) {
        store.baselines[vehId] = cleaned;
      }
    }
  }

  if (obj.settings && typeof obj.settings === 'object' && !Array.isArray(obj.settings)) {
    const s = obj.settings as Record<string, unknown>;
    if (typeof s.privateWeapons === 'boolean') {
      store.settings.privateWeapons = s.privateWeapons;
    }
    if (typeof s.excludeModifiedFromAi === 'boolean') {
      store.settings.excludeModifiedFromAi = s.excludeModifiedFromAi;
    }
  }

const FORBIDDEN_PROFILE_KEYS = new Set([
  '__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty',
  'isPrototypeOf', 'propertyIsEnumerable', 'toLocaleString',
]);
function isSafeProfileId(pid: string): boolean {
  return Boolean(pid) && /^[a-z0-9_-]{1,48}$/i.test(pid) && !FORBIDDEN_PROFILE_KEYS.has(pid) && !(pid in Object.prototype);
}

  // Restore multi-profile presets if present, otherwise seed default profile from top-level vehicles
  if (obj.profiles && typeof obj.profiles === 'object' && !Array.isArray(obj.profiles)) {
    const nextProfiles: Record<string, VehicleEditorProfile> = {};
    for (const [pid, rawProf] of Object.entries(obj.profiles as Record<string, unknown>)) {
      if (!isSafeProfileId(pid) || !rawProf || typeof rawProf !== 'object' || Array.isArray(rawProf)) continue;
      const pr = rawProf as Record<string, unknown>;
      const name = typeof pr.name === 'string' && pr.name.trim() ? pr.name.trim().slice(0, 60) : pid;
      const updatedAt = typeof pr.updatedAt === 'string' ? pr.updatedAt : new Date().toISOString();
      const profVehicles: Record<string, StoredVehicleOverrides> = {};
      if (pr.vehicles && typeof pr.vehicles === 'object' && !Array.isArray(pr.vehicles)) {
        for (const [vehId, entry] of Object.entries(pr.vehicles as Record<string, unknown>)) {
          const cleaned = readVehEntry(entry);
          if (cleaned) profVehicles[vehId] = cleaned;
        }
      }
      const profGlobals = sanitizeGlobalsRecord(pr.globals);
      nextProfiles[pid] = { name, updatedAt, vehicles: profVehicles, globals: profGlobals };
    }
    if (Object.keys(nextProfiles).length > 0) {
      store.profiles = nextProfiles;
      const activeId = typeof obj.activeProfile === 'string' && Object.hasOwn(nextProfiles, obj.activeProfile)
        ? obj.activeProfile
        : Object.keys(nextProfiles)[0]!;
      store.activeProfile = activeId;
      store.profiles[activeId]!.vehicles = cloneVehiclesRecord(store.vehicles);
      store.profiles[activeId]!.globals = cloneGlobalsRecord(store.globals);
    }
  } else {
    store.profiles.default!.vehicles = cloneVehiclesRecord(store.vehicles);
    store.profiles.default!.globals = cloneGlobalsRecord(store.globals);
  }

  return store;
}

/** Compare a file already on disk with the text/binary payload about to be written. */
function fileContentEquals(filePath: string, content: string | Uint8Array): boolean {
  const existing = readFileSync(filePath);
  return typeof content === 'string'
    ? Buffer.from(content, 'utf8').equals(existing)
    : Buffer.compare(existing, content) === 0;
}

/**
 * Write `content` (BLK text or encoded BLK bytes) unless the file already holds exactly that,
 * via a temp file + rename so a crash never leaves a half-written pack file behind.
 */
function writeFileAtomicIfChanged(filePath: string, content: string | Uint8Array): void {
  // On case-insensitive filesystems (Windows NTFS), remove any existing mixed-case file so VROMFS
  // always sees the exact lowercase filename required by putFile().
  const dir = dirname(filePath);
  const base = basename(filePath);
  if (existsSync(dir)) {
    try {
      const sameCi = readdirSync(dir).find((e) => e.toLowerCase() === base.toLowerCase());
      if (sameCi && sameCi !== base) {
        rmSync(join(dir, sameCi), { force: true });
      }
    } catch {
      // Ignore directory scan failure
    }
  }
  if (existsSync(filePath)) {
    try {
      if (fileContentEquals(filePath, content)) return;
    } catch {
      // Fall through to rewrite
    }
  }
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${randomBytes(4).toString('hex')}.tmp`;
  try {
    writeFileSync(tmpPath, content);
    renameSync(tmpPath, filePath);
  } catch (err) {
    try { rmSync(tmpPath, { force: true }); } catch { /* ignore */ }
    throw err;
  }
}

function collectFilesWithSuffixRecursive(rootDir: string, suffix: string): string[] {
  if (!existsSync(rootDir)) return [];
  const results: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
      } else if (entry.endsWith(suffix)) {
        results.push(relative(rootDir, full).replaceAll('\\', '/'));
      }
    }
  };
  walk(rootDir);
  return results;
}

/** The complete output set of one client-pack sync: every write and every delete it decided on. */
export interface PatchWritePlan {
  readonly writes: Map<string, string | Uint8Array>;
  readonly deletes: Set<string>;
}

function createPatchWritePlan(): PatchWritePlan {
  return { writes: new Map(), deletes: new Set() };
}

function readPreviousContent(filePath: string): Buffer | undefined {
  try {
    return statSync(filePath).isFile() ? readFileSync(filePath) : undefined;
  } catch {
    return undefined;
  }
}

function planContentEquals(before: Buffer, content: string | Uint8Array): boolean {
  return typeof content === 'string'
    ? Buffer.from(content, 'utf8').equals(before)
    : Buffer.compare(before, content) === 0;
}

/**
 * Apply a finished patch plan: writes first, then deletions. A failure part-way restores the
 * previous bytes of every path this run already touched (and removes the files it created), so the
 * pack folder never keeps a half-applied artifact set — the launcher then builds what it built last
 * time instead of a mixture of old and new patch files.
 */
export function commitPatchWritePlan(plan: PatchWritePlan): void {
  const touched: Array<{ path: string; before: Buffer | undefined }> = [];
  try {
    for (const [absPath, content] of plan.writes) {
      if (plan.deletes.has(absPath)) continue;
      const before = readPreviousContent(absPath);
      if (before !== undefined && planContentEquals(before, content)) continue;
      touched.push({ path: absPath, before });
      writeFileAtomicIfChanged(absPath, content);
    }
    for (const absPath of plan.deletes) {
      if (plan.writes.has(absPath)) continue;
      const before = readPreviousContent(absPath);
      if (before === undefined) continue;
      touched.push({ path: absPath, before });
      rmSync(absPath, { force: true });
    }
  } catch (error) {
    for (const entry of touched.reverse()) {
      try {
        if (entry.before === undefined) rmSync(entry.path, { force: true });
        else writeFileAtomicIfChanged(entry.path, entry.before);
      } catch {
        // Best effort: keep restoring the remaining paths
      }
    }
    throw new Error(
      `client pack patch write failed and was rolled back (${touched.length} path(s) restored): ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

function pruneEmptyDirs(dir: string, stopAt: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    try {
      if (statSync(full).isDirectory()) pruneEmptyDirs(full, stopAt);
    } catch {
      // Ignore
    }
  }
  if (dir !== stopAt) {
    try {
      if (readdirSync(dir).length === 0) rmdirSync(dir);
    } catch {
      // Ignore
    }
  }
}

export function toRuntimeBlkValue(type: AnyBlkType, raw: unknown): BlkValue {
  if (type === 'int64') {
    const str = typeof raw === 'string' || typeof raw === 'number' ? String(raw).trim() : '0';
    try {
      const bi = BigInt(str);
      if (bi >= INT64_MIN && bi <= INT64_MAX) return { type: 'int64', value: bi };
    } catch {
      // Fallback below
    }
    return { type: 'int64', value: 0n };
  }
  if (type === 'color') {
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return { type: 'color', value: Math.trunc(raw) >>> 0 };
    }
    if (Array.isArray(raw) && raw.length >= 4) {
      const clampChan = (v: unknown, fallback: number): number => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(0, Math.min(255, Math.trunc(n))) : fallback;
      };
      const r = clampChan(raw[0], 0);
      const g = clampChan(raw[1], 0);
      const b = clampChan(raw[2], 0);
      const a = clampChan(raw[3], 255);
      return { type: 'color', value: (((a & 0xff) << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)) >>> 0 };
    }
    return { type: 'color', value: 0xff000000 >>> 0 };
  }
  if (type === 'point2' || type === 'ipoint2') {
    const arr = Array.isArray(raw) ? raw.map((n) => Number(n) || 0) : [0, 0];
    return type === 'point2'
      ? { type: 'point2', value: [arr[0] ?? 0, arr[1] ?? 0] }
      : { type: 'ipoint2', value: [Math.trunc(arr[0] ?? 0), Math.trunc(arr[1] ?? 0)] };
  }
  if (type === 'point3' || type === 'ipoint3') {
    const arr = Array.isArray(raw) ? raw.map((n) => Number(n) || 0) : [0, 0, 0];
    return type === 'point3'
      ? { type: 'point3', value: [arr[0] ?? 0, arr[1] ?? 0, arr[2] ?? 0] }
      : { type: 'ipoint3', value: [Math.trunc(arr[0] ?? 0), Math.trunc(arr[1] ?? 0), Math.trunc(arr[2] ?? 0)] };
  }
  if (type === 'point4' || type === 'ipoint4') {
    const arr = Array.isArray(raw) ? raw.map((n) => Number(n) || 0) : [0, 0, 0, 0];
    return type === 'point4'
      ? { type: 'point4', value: [arr[0] ?? 0, arr[1] ?? 0, arr[2] ?? 0, arr[3] ?? 0] }
      : { type: 'ipoint4', value: [Math.trunc(arr[0] ?? 0), Math.trunc(arr[1] ?? 0), Math.trunc(arr[2] ?? 0), Math.trunc(arr[3] ?? 0)] };
  }
  if (type === 'matrix') {
    const arr = Array.isArray(raw) ? raw.map((n) => Number(n) || 0) : new Array<number>(12).fill(0);
    while (arr.length < 12) arr.push(0);
    return { type: 'matrix', value: arr.slice(0, 12) as [number, number, number, number, number, number, number, number, number, number, number, number] };
  }
  if (type === 'bool') return { type: 'bool', value: Boolean(raw) };
  if (type === 'int') return { type: 'int', value: Math.trunc(Number(raw) || 0) };
  if (type === 'real') return { type: 'real', value: Number(raw) || 0 };
  return { type: 'string', value: String(raw ?? '') };
}

function navigateOrCreateBlkPath(root: BlkBlock, path: readonly string[]): BlkBlock {
  let cur = root;
  for (const seg of path) {
    const idxMatch = /^(.+)\[(\d+)\]$/.exec(seg);
    const name = idxMatch ? idxMatch[1]! : seg;
    const wantedIdx = idxMatch ? Number(idxMatch[2]!) : 0;
    let seen = 0;
    let found: BlkBlock | undefined;
    for (const child of cur.blocks) {
      if (child.name === name) {
        if (seen === wantedIdx) {
          found = child;
          break;
        }
        seen++;
      }
    }
    if (!found) {
      while (seen <= wantedIdx) {
        found = { name, params: [], blocks: [] };
        cur.blocks.push(found);
        seen++;
      }
    }
    cur = found!;
  }
  return cur;
}

function applyGenericOpToBlkTree(root: BlkBlock, op: GenericBlkOpSpec): void {
  const target = navigateOrCreateBlkPath(root, op.path);
  if (op.repeated && Array.isArray(op.value)) {
    target.params = target.params.filter((p) => p.name !== op.name);
    for (const item of op.value) {
      target.params.push({ name: op.name, value: toRuntimeBlkValue(op.type, item) });
    }
    return;
  }
  const nextVal = toRuntimeBlkValue(op.type, op.value);
  setParam(target, op.name, nextVal);
}

function collectPatchFilesRecursive(rootDir: string, baseDir = rootDir): string[] {
  if (!existsSync(rootDir)) return [];
  const results: string[] = [];
  for (const name of readdirSync(rootDir)) {
    const full = join(rootDir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...collectPatchFilesRecursive(full, baseDir));
    } else if (name.endsWith('.blk.patch.jsonc')) {
      results.push(relative(baseDir, full).replaceAll('\\', '/'));
    }
  }
  return results;
}

interface SerializedBlkBlueprint {
  readonly name?: string;
  readonly params?: ReadonlyArray<{ readonly name: string; readonly value: { readonly type: string; readonly value: unknown } }>;
  readonly blocks?: readonly SerializedBlkBlueprint[];
}

export function blkBlockToBlueprint(block: BlkBlock, includeName = false): SerializedBlkBlueprint {
  const params = block.params.map((p) => ({
    name: p.name,
    value: {
      type: p.value.type,
      value: p.value.type === 'int64' ? p.value.value.toString() : p.value.value,
    },
  }));
  const blocks = block.blocks.map((child) => blkBlockToBlueprint(child, true));
  return {
    ...(includeName ? { name: block.name } : {}),
    ...(params.length > 0 ? { params } : {}),
    ...(blocks.length > 0 ? { blocks } : {}),
  };
}

type SerializedBlkOp =
  | { op: 'setParam'; path: string[]; name: string; value: { type: AnyBlkType; value: unknown }; createBlocks?: boolean }
  | { op: 'removeParam'; path: string[]; name: string }
  | { op: 'addParam'; path: string[]; name: string; value: { type: AnyBlkType; value: unknown }; createBlocks?: boolean }
  | { op: 'addBlock'; path: string[]; name: string; block?: SerializedBlkBlueprint; createBlocks?: boolean; before?: string; after?: string }
  | { op: 'removeBlock'; path: string[] }
  | { op: 'cloneBlock'; from: string[]; toParent: string[]; newName: string; replaceExisting?: boolean };

/**
 * Validate ops against a mutable copy of the target stock BLK tree before writing `.patch.jsonc`:
 * - When `op.createBlocks` is true and an indexed block step (e.g. `sensors/sensor[2]`) does not yet exist,
 *   automatically emit the required `addBlock` op(s) first so `WT-Offline` `blk-patch.ts` can create it cleanly!
 * - When `op.createBlocks` is false and an indexed/missing block does not exist (e.g. copied from another vehicle),
 *   skip that op safely instead of causing a launcher `BlkPatchError`.
 */
export function preparePatchOpsForBlkTree(
  stockTree: BlkBlock | undefined,
  rawOps: Iterable<GenericBlkOpSpec>,
  targetLabel?: string,
  skippedTargets?: Set<string>,
): SerializedBlkOp[] {
  const ops: SerializedBlkOp[] = [];
  for (const op of rawOps) {
    if (!stockTree || op.path.length === 0) {
      ops.push(...expandGenericOp(op));
      continue;
    }
    let cur: BlkBlock = stockTree;
    let valid = true;
    const prefixPath: string[] = [];
    const pendingAddBlocks: SerializedBlkOp[] = [];

    for (const rawStep of op.path) {
      const m = /^(.+)\[(\d+)\]$/.exec(rawStep);
      const stepName = m ? m[1]! : rawStep;
      const stepIndex = m ? Number(m[2]!) : undefined;

      if (stepIndex === undefined) {
        let child = cur.blocks.find((b) => b.name === stepName);
        if (!child) {
          if (op.createBlocks) {
            child = { name: stepName, params: [], blocks: [] };
            cur.blocks.push(child);
          } else {
            valid = false;
            break;
          }
        }
        cur = child;
        prefixPath.push(rawStep);
      } else {
        const matching = cur.blocks.filter((b) => b.name === stepName);
        if (stepIndex < matching.length) {
          cur = matching[stepIndex]!;
          prefixPath.push(rawStep);
        } else if (op.createBlocks && stepIndex - matching.length < 64) {
          for (let k = matching.length; k <= stepIndex; k++) {
            pendingAddBlocks.push({
              op: 'addBlock',
              path: [...prefixPath],
              name: stepName,
              createBlocks: true,
            });
            const created: BlkBlock = { name: stepName, params: [], blocks: [] };
            cur.blocks.push(created);
            matching.push(created);
          }
          cur = matching[stepIndex]!;
          prefixPath.push(rawStep);
        } else {
          valid = false;
          break;
        }
      }
    }

    if (!valid) {
      if (skippedTargets && targetLabel) {
        skippedTargets.add(`${targetLabel}:${op.path.join('/')}/${op.name}`);
      }
      continue;
    }
    ops.push(...pendingAddBlocks, ...expandGenericOp(op));
  }
  return ops;
}

export const AI_CLONE_SUFFIX = '__wto_ai';
export function toAiCloneId(vehId: string): string {
  return `${vehId}${AI_CLONE_SUFFIX}`;
}

/**
 * The vehicle's own unit / FM-model BLK among `blks`: the first entry that is not a weapon,
 * flight-model (`fm/`), sensor or legacy weapon-preset file. Shared by the private-weapon host
 * lookup, the swapped-gun belt injection and the copy-to-another-vehicle remapping.
 */
function findPrimaryUnitBlk(blks: readonly string[]): string | undefined {
  return blks.find((b) => {
    const l = b.toLowerCase();
    return !l.includes('/weapons/') && !l.includes('/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
  });
}

function escapeCsvCell(text: string): string {
  return `"${text.replaceAll('"', '""')}"`;
}

/**
 * Info-card statistics the client keeps precomputed in `config/unittags.blk` (`<unit>/Shop`) that equal a
 * unit BLK field exactly. Verified against the full stock catalogue: ship `Shop.maxSpeed` equals
 * `ShipPhys/engines maxSpeed` (exact for every ship whose catalogue entry is current), and submarine
 * `Shop.maxDepth` equals the root `maxSubmarineControlDepth`. Every other card statistic is a simulation
 * output or a hand-set value and is deliberately not derived.
 */
export const CARD_SHOP_SYNC_RULES: readonly { readonly path: readonly string[]; readonly name: string; readonly shop: string }[] = [
  { path: ['shipphys', 'engines'], name: 'maxspeed', shop: 'maxSpeed' },
  { path: [], name: 'maxsubmarinecontroldepth', shop: 'maxDepth' },
];

/**
 * `setParam` ops that make the info card follow the player's edits of the fields in `CARD_SHOP_SYNC_RULES`.
 * Only fields that already exist in the stock `Shop` block are written; raw-text overrides are not parsed.
 */
export function deriveCardShopOps(
  store: { vehicles: Record<string, { aces: { targetBlk: string; ops: { path: string[]; name: string; value: unknown }[] }[] }> },
  vehicleIds: readonly string[],
  validVehicleIds: ReadonlySet<string>,
  inspector: Pick<VehicleBlkInspector, 'getUnittagsShopValue'> & { resolveUnitBlk(vehId: string): string | undefined },
): SerializedBlkOp[] {
  const ops: SerializedBlkOp[] = [];
  for (const vehId of vehicleIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    if (!entry || entry.aces.length === 0) continue;
    const unitBlk = inspector.resolveUnitBlk(vehId)?.toLowerCase();
    if (!unitBlk) continue;
    for (const rule of CARD_SHOP_SYNC_RULES) {
      let value: number | undefined;
      for (const acesEntry of entry.aces) {
        if (acesEntry.targetBlk.toLowerCase() !== unitBlk) continue;
        for (const op of acesEntry.ops) {
          if (op.name.toLowerCase() !== rule.name) continue;
          if (op.path.map((s) => s.toLowerCase()).join('/') !== rule.path.join('/')) continue;
          const num = typeof op.value === 'number' ? op.value : Number(op.value);
          if (Number.isFinite(num)) value = num;
        }
      }
      if (value === undefined) continue;
      const stock = inspector.getUnittagsShopValue(vehId, rule.shop);
      if (typeof stock !== 'number') continue;
      ops.push({ op: 'setParam', path: [vehId, 'Shop'], name: rule.shop, value: { type: 'real', value } });
    }
  }
  return ops;
}

/** Ammo belt names a weapon file offers (its top-level blocks holding `bullet` or `rocket` blocks). */
function weaponBeltNames(inspector: VehicleBlkInspector, weaponBlk: string): string[] {
  const tree = inspector.readStockAcesBlkTree(weaponBlk);
  if (!tree) return [];
  return tree.blocks
    .filter((b) => b.name.toLowerCase() !== 'bullet' && b.blocks.some((c) => /^(bullet|rocket)$/i.test(c.name)))
    .map((b) => b.name);
}

/**
 * Lower-case belt names of guns that the player's edits remove from the vehicle entirely and that no weapon
 * left on it (including weapons reached through preset files) still offers.
 */
function beltsOfReplacedGuns(
  inspector: VehicleBlkInspector,
  vehId: string,
  unitBlk: string,
  aces: readonly { targetBlk: string; ops: readonly { path: readonly string[]; name: string; value: unknown }[] }[],
): Set<string> {
  const isWeapon = (v: unknown): v is string => typeof v === 'string' && /^gamedata\/weapons\/.+\.blk$/i.test(v.replaceAll('\\', '/'));
  const norm = (v: string) => v.replaceAll('\\', '/').toLowerCase();
  const hostBlks = [norm(unitBlk)];
  const allVehBlks = inspector.findVehicleAcesBlks(vehId);
  for (const b of allVehBlks) {
    const l = norm(b);
    if (l.includes('/weaponpresets/') && !hostBlks.includes(l)) hostBlks.push(l);
  }
  const replaced = new Set<string>();
  const used = new Set<string>();
  const hostRefs = new Set<string>();
  for (const host of hostBlks) {
    const inspected = inspector.inspectAcesBlk(host);
    if (!inspected.ok) continue;
    const overrides = new Map<string, string>();
    for (const patch of aces) {
      if (norm(patch.targetBlk) !== host) continue;
      for (const op of patch.ops) if (op.name.toLowerCase() === 'blk' && isWeapon(op.value)) overrides.set(op.path.join('/').toLowerCase(), norm(op.value));
    }
    for (const p of inspected.params) {
      if (p.name.toLowerCase() !== 'blk' || !isWeapon(p.value)) continue;
      const stock = norm(p.value);
      hostRefs.add(stock);
      const now = overrides.get((p.pathStr ?? '').toLowerCase()) ?? stock;
      if (now !== stock) replaced.add(stock);
      used.add(now);
    }
  }
  // Weapons reachable only through containers or other files stay on the vehicle.
  for (const b of allVehBlks) {
    const l = norm(b);
    if (l.startsWith('gamedata/weapons/') && !hostRefs.has(l)) used.add(l);
  }
  const offered = new Set<string>();
  for (const w of used) for (const n of weaponBeltNames(inspector, w)) offered.add(n.toLowerCase());
  const orphan = new Set<string>();
  for (const w of replaced) {
    if (used.has(w)) continue;
    for (const n of weaponBeltNames(inspector, w)) if (!offered.has(n.toLowerCase())) orphan.add(n.toLowerCase());
  }
  return orphan;
}

/** Round names of a gun's default bullets (its own `bullet` blocks), in order. */
function defaultBulletNames(block: BlkBlock): string[] {
  return block.blocks
    .filter((b) => b.name.toLowerCase() === 'bullet')
    .map((b) => {
      const p = b.params.find((x) => x.name === 'bulletName' && x.value.type === 'string');
      return p && typeof p.value.value === 'string' ? p.value.value.toLowerCase() : '';
    });
}

function sameBulletNames(a: readonly string[], b: readonly string[]): boolean {
  return a.length > 0 && a.length === b.length && a.every((x, i) => x !== '' && x === b[i]);
}

/** The icon type a weapon file declares for its payload (missile, bomb, rocket, torpedo), if any. */
function weaponIconType(inspector: VehicleBlkInspector, weaponBlk: string): string | undefined {
  const tree = inspector.readStockAcesBlkTree(weaponBlk);
  if (!tree) return undefined;
  const stack: BlkBlock[] = [tree];
  while (stack.length > 0) {
    const b = stack.shift()!;
    const p = b.params.find((x) => x.name === 'iconType' && x.value.type === 'string');
    if (p && typeof p.value.value === 'string' && p.value.value !== '') return p.value.value;
    stack.push(...b.blocks);
  }
  return undefined;
}

function resolvePrimaryStockUnitBlk(vehId: string, inspector: VehicleBlkInspector): string | undefined {
  const low = vehId.toLowerCase();
  const candidates = [
    `gamedata/units/tankmodels/${low}.blk`,
    `gamedata/flightmodels/${low}.blk`,
    // Infantry (`exp_human`) unit BLKs live in units/humans; without this an edited squad
    // never gets a stock __wto_ai clone and AI keeps flying the player's modified stats.
    `gamedata/units/humans/${low}.blk`,
    `gamedata/units/ships/${low}.blk`,
  ];
  for (const c of candidates) {
    if (inspector.hasAcesBlk(c) === true) return c;
  }
  return undefined;
}

function scanBootReadyAiClones(modDir: string): Set<string> {
  const ready = new Set<string>();
  const acesRoot = join(modDir, 'client', 'packs', 'aces.vromfs.bin');
  const dirs = [
    join(acesRoot, 'gamedata', 'units', 'tankmodels'),
    join(acesRoot, 'gamedata', 'flightmodels'),
    join(acesRoot, 'gamedata', 'units', 'ships'),
    join(acesRoot, 'gamedata', 'units', 'humans'),
  ];
  const suffixBlk = `${AI_CLONE_SUFFIX}.blk`;
  for (const d of dirs) {
    if (!existsSync(d)) continue;
    try {
      for (const ent of readdirSync(d, { withFileTypes: true })) {
        if (!ent.isFile()) continue;
        const low = ent.name.toLowerCase();
        if (low.endsWith(suffixBlk)) {
          ready.add(low.slice(0, -suffixBlk.length));
        }
      }
    } catch {
      // Ignore unreadable dir
    }
  }
  return ready;
}

function expandGenericOp(op: GenericBlkOpSpec, pathPrefix: readonly string[] = []): SerializedBlkOp[] {
  const fullPath = [...pathPrefix, ...op.path];
  if (op.repeated && Array.isArray(op.value)) {
    const out: SerializedBlkOp[] = [{ op: 'removeParam', path: fullPath, name: op.name }];
    for (const item of op.value) {
      out.push({ op: 'addParam', path: fullPath, name: op.name, value: { type: op.type, value: item }, ...(op.createBlocks ? { createBlocks: true } : {}) });
    }
    return out;
  }
  return [{ op: 'setParam', path: fullPath, name: op.name, value: { type: op.type, value: op.value }, ...(op.createBlocks ? { createBlocks: true } : {}) }];
}

export interface PatchSyncStats {
  readonly wpcostOps: number;
  readonly acesFiles: number;
  readonly privateWeapons: number;
  readonly aiClones: number;
  /** Infantry units that got a private gun template in this sync. */
  readonly infantryGuns?: number;
  /** True when nothing was written because a stock pack could not be read. */
  readonly skipped?: boolean;
  /** Diagnostics to log and surface in the panel (unreadable packs, targets absent from stock). */
  readonly warnings?: readonly string[];
}

export function syncClientBlkPatches(
  modDir: string,
  store: VehicleEditorStore,
  validVehicleIds: ReadonlySet<string>,
  inspector: VehicleBlkInspector,
  weaponLangMap?: Map<string, WeaponLangEntry>,
  unitNames?: UnitNameIndex,
): PatchSyncStats {
  // Every existence check below answers `undefined` when a pack cannot be opened, and `undefined`
  // must never be treated as "the target is fine": a patch written for a target the stock pack does
  // not hold makes pack-overlay throw, and the launcher fails the whole client pack build. Without a
  // readable stock pack the edits cannot be validated at all, so keep the previous artifacts.
  const acesReadable = inspector.isPackAvailable('aces.vromfs.bin');
  const charReadable = inspector.isPackAvailable('char.vromfs.bin');
  const warnings: string[] = [];
  const skippedTargets = new Set<string>();
  if (!acesReadable || !charReadable) {
    const missing = [!acesReadable ? 'aces.vromfs.bin' : '', !charReadable ? 'char.vromfs.bin' : '']
      .filter((name) => name.length > 0)
      .join(' + ');
    warnings.push(
      `client pack patch sync skipped: cannot read ${missing} in "${inspector.gameFolder}" (neither wtoffline/stock/<pack> nor <gameFolder>/<pack> opens)`,
      'client/packs was left untouched, so the artifacts of the last successful sync stay in effect',
    );
    return { wpcostOps: 0, acesFiles: 0, privateWeapons: 0, aiClones: 0, skipped: true, warnings };
  }

  // 1. char.vromfs.bin/config/wpcost.blk.patch.jsonc (written after aces scan so swapped gun belts can be injected)
  const wpcostOps: SerializedBlkOp[] = [];
  const sortedIds = Object.keys(store.vehicles).sort();
  const plan = createPatchWritePlan();

  for (const vehId of sortedIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    if (!entry) continue;
    const hasWpcostEdits = (typeof entry.wpcostRawText === 'string' && entry.wpcostRawText.length > 0)
      || Object.keys(entry.wpcost).length > 0
      || entry.wpcostRaw.length > 0;
    // setParam/removeBlock against a block the stock economy file does not hold throws inside
    // pack-overlay and fails the whole client pack build, so a target absent from stock gets no patch.
    if (hasWpcostEdits && inspector.hasWpcostBlock(vehId) === false) {
      skippedTargets.add(`config/wpcost.blk:${vehId}`);
      continue;
    }
    if (typeof entry.wpcostRawText === 'string' && entry.wpcostRawText.length > 0) {
      try {
        const parsed = parseBlkText(entry.wpcostRawText);
        wpcostOps.push({ op: 'removeBlock', path: [vehId] });
        wpcostOps.push({ op: 'addBlock', path: [], name: vehId, block: blkBlockToBlueprint(parsed) });
      } catch {
        // Fallback to structured ops if stored raw text ever fails to parse
      }
    }
    for (const spec of WPCOST_FIELDS) {
      const val = entry.wpcost[spec.key];
      if (val === undefined) continue;
      wpcostOps.push({
        op: 'setParam',
        path: [vehId],
        name: spec.key,
        value: { type: spec.blkType, value: val },
      });
    }
    if (entry.wpcostRaw.length > 0) {
      const stockBlock = inspector.readStockWpcostVehicleBlock(vehId);
      if (stockBlock) {
        const prepared = preparePatchOpsForBlkTree(
          stockBlock,
          entry.wpcostRaw,
          `wpcost/${vehId}`,
          skippedTargets,
        );
        for (const op of prepared) {
          wpcostOps.push({ ...op, path: [vehId, ...op.path] });
        }
      } else {
        for (const rawOp of entry.wpcostRaw) {
          wpcostOps.push(...expandGenericOp(rawOp, [vehId]));
        }
      }
    }
  }

  // 2. aces.vromfs.bin/<targetBlk>.patch.jsonc + verbatim raw .blk files + private weapon BLK clones (wto_private/)
  const acesRoot = join(modDir, 'client', 'packs', 'aces.vromfs.bin');
  const privateWeaponsRoot = join(acesRoot, 'gamedata', 'weapons', 'wto_private');
  const genericOpsByTarget = new Map<string, Map<string, GenericBlkOpSpec>>();
  const rawBlkTextsByTarget = new Map<string, string>();
  const privatelyHandledRawWeapons = new Set<string>();
  const desiredPrivateRelPaths = new Set<string>();
  const desiredRawBlkRelPaths = new Set<string>();
  const usePrivateWeapons = store.settings.privateWeapons !== false;

  const pushOp = (targetBlk: string, op: GenericBlkOpSpec): void => {
    const key = targetBlk.replaceAll('\\', '/').toLowerCase();
    let opMap = genericOpsByTarget.get(key);
    if (!opMap) {
      opMap = new Map<string, GenericBlkOpSpec>();
      genericOpsByTarget.set(key, opMap);
    }
    opMap.set(`${op.path.join('/')}::${op.name}`, op);
  };

  // Whole-block additions (private infantry gun/unit templates, AI clone unit templates). They are
  // merged into the same per-target `.patch.jsonc` as the parameter ops above, so one file per BLK
  // target carries both the player's globals and the generated templates.
  const extraOpsByTarget = new Map<string, SerializedBlkOp[]>();
  const pushExtraOp = (targetBlk: string, op: SerializedBlkOp): void => {
    const key = targetBlk.replaceAll('\\', '/').toLowerCase();
    const list = extraOpsByTarget.get(key);
    if (list) list.push(op);
    else extraOpsByTarget.set(key, [op]);
  };

  for (const vehId of sortedIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    if (!entry) continue;

    // Resolve this vehicle's host BLKs (primary unit model BLK + any legacy weaponPresets/*.blk)
    const weaponHostBlks: string[] = [];
    const hasWeaponEdit = entry.aces.some((p) => p.targetBlk.startsWith('gamedata/weapons/'))
      || Object.keys(entry.acesRawTexts ?? {}).some((k) => k.toLowerCase().startsWith('gamedata/weapons/'));
    if (usePrivateWeapons && hasWeaponEdit) {
      const blks = inspector.findVehicleAcesBlks(vehId);
      const primaryUnitBlk = findPrimaryUnitBlk(blks);
      if (primaryUnitBlk) weaponHostBlks.push(primaryUnitBlk);
      for (const b of blks) {
        if (b.toLowerCase().includes('/weaponpresets/')) weaponHostBlks.push(b);
      }
    }

    // Track user-replaced weapon blk paths per host BLK so swapped missiles/guns
    // also seamlessly support private weapon cloning!
    const userOverriddenByHost = new Map<string, Set<string>>();
    const userReplacedByHostAndWeapon = new Map<string, Map<string, string[][]>>();
    for (const hostBlk of weaponHostBlks) {
      const hostLower = hostBlk.toLowerCase();
      const overriddenSet = new Set<string>();
      const replacedMap = new Map<string, string[][]>();
      const hostPatch = entry.aces.find((p) => p.targetBlk.toLowerCase() === hostLower);
      if (hostPatch) {
        for (const op of hostPatch.ops) {
          if (op.name.toLowerCase() === 'blk' && op.type === 'string' && typeof op.value === 'string') {
            const pathKey = op.path.join('/');
            overriddenSet.add(pathKey);
            const normTarget = op.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
            if (normTarget.startsWith('gamedata/weapons/') && normTarget.endsWith('.blk')) {
              const list = replacedMap.get(normTarget) ?? [];
              list.push([...op.path]);
              replacedMap.set(normTarget, list);
            }
          }
        }
      }
      userOverriddenByHost.set(hostLower, overriddenSet);
      userReplacedByHostAndWeapon.set(hostLower, replacedMap);
    }

    // Pass 1: push non-weapon patches (including user's unit & preset blk ops) first
    for (const patch of entry.aces) {
      if (usePrivateWeapons && weaponHostBlks.length > 0 && patch.targetBlk.startsWith('gamedata/weapons/') && patch.ops.length > 0) {
        continue;
      }
      for (const op of patch.ops) {
        pushOp(patch.targetBlk, op);
      }
    }

    // Pass 2: clone weapon BLKs privately & redirect both direct host refs and 2-level container refs.
    // Also auto-sync `<weapon>.blk` <-> `<weapon>_default.blk` sibling pairs on the same vehicle so editing one
    // covers both stock wingtip (`_default`) and unlocked pylons in a single edit!
    if (usePrivateWeapons && weaponHostBlks.length > 0) {
      const explicitWeaponTargets = new Set([
        ...entry.aces
          .filter((p) => p.targetBlk.startsWith('gamedata/weapons/') && p.ops.length > 0)
          .map((p) => p.targetBlk.toLowerCase()),
        ...Object.keys(entry.acesRawTexts ?? {})
          .map((k) => k.toLowerCase())
          .filter((k) => k.startsWith('gamedata/weapons/')),
      ]);
      const explicitOpsByWeapon = new Map<string, GenericBlkOpSpec[]>();
      for (const patch of entry.aces) {
        if (patch.targetBlk.startsWith('gamedata/weapons/') && patch.ops.length > 0) {
          explicitOpsByWeapon.set(patch.targetBlk.toLowerCase(), patch.ops);
        }
      }

      // Collect all container BLKs referenced by this vehicle (stock + user-swapped) for 2-level cloning
      const vehicleContainers = new Set<string>();
      for (const b of inspector.findVehicleAcesBlks(vehId)) {
        if (b.toLowerCase().includes('/containers/')) vehicleContainers.add(b.toLowerCase());
      }
      for (const replacedMap of userReplacedByHostAndWeapon.values()) {
        for (const targetLow of replacedMap.keys()) {
          if (targetLow.includes('/containers/')) vehicleContainers.add(targetLow);
        }
      }
      const containerList = [...vehicleContainers];
      // Track pending child-weapon redirects inside each container BLK
      const containerChildRedirects = new Map<string, Array<{ refs: string[][]; privateBlkRel: string }>>();

      const effectiveWeaponPatches: AcesPatchEntry[] = [];
      const seenEffectiveWeapons = new Set<string>();
      for (const patch of entry.aces) {
        if (!patch.targetBlk.startsWith('gamedata/weapons/') || patch.ops.length === 0) continue;
        // Containers themselves are handled in the container pass below
        if (patch.targetBlk.toLowerCase().includes('/containers/')) continue;
        const low = patch.targetBlk.toLowerCase();
        seenEffectiveWeapons.add(low);
        effectiveWeaponPatches.push(patch);
        const siblingLow = low.endsWith('_default.blk')
          ? `${low.slice(0, -'_default.blk'.length)}.blk`
          : `${low.slice(0, -'.blk'.length)}_default.blk`;
        if (!explicitWeaponTargets.has(siblingLow)) {
          effectiveWeaponPatches.push({ targetBlk: siblingLow, ops: patch.ops });
        }
      }
      const autoRawSiblingText = new Map<string, string>();
      for (const rawKey of Object.keys(entry.acesRawTexts ?? {})) {
        const low = rawKey.toLowerCase();
        if (!low.startsWith('gamedata/weapons/') || low.includes('/containers/')) continue;
        if (!seenEffectiveWeapons.has(low)) {
          seenEffectiveWeapons.add(low);
          effectiveWeaponPatches.push({ targetBlk: low, ops: [] });
        }
        const siblingLow = low.endsWith('_default.blk')
          ? `${low.slice(0, -'_default.blk'.length)}.blk`
          : `${low.slice(0, -'.blk'.length)}_default.blk`;
        if (!explicitWeaponTargets.has(siblingLow) && !seenEffectiveWeapons.has(siblingLow)) {
          const srcRaw = entry.acesRawTexts?.[rawKey];
          if (srcRaw) {
            seenEffectiveWeapons.add(siblingLow);
            autoRawSiblingText.set(siblingLow, srcRaw);
            effectiveWeaponPatches.push({ targetBlk: siblingLow, ops: [] });
          }
        }
      }

      const safeVeh = vehId.toLowerCase().replace(/[^a-z0-9_-]/g, '_');

      for (const patch of effectiveWeaponPatches) {
        const targetLower = patch.targetBlk.toLowerCase();
        const isAutoSibling = !explicitWeaponTargets.has(targetLower);
        const refsByHost: Array<{ hostLower: string; refs: string[][] }> = [];
        let totalRefCount = 0;
        for (const hostBlk of weaponHostBlks) {
          const hostLower = hostBlk.toLowerCase();
          const overriddenSet = userOverriddenByHost.get(hostLower) ?? new Set<string>();
          const stockRefs = inspector
            .findWeaponBlkRefPaths(hostBlk, patch.targetBlk)
            .filter((rp) => !overriddenSet.has(rp.join('/')));
          const swappedRefs = userReplacedByHostAndWeapon.get(hostLower)?.get(targetLower) ?? [];
          const combinedRefs = [...stockRefs, ...swappedRefs];
          if (combinedRefs.length > 0) {
            refsByHost.push({ hostLower, refs: combinedRefs });
            totalRefCount += combinedRefs.length;
          }
        }
        // Check 2-level references inside container BLKs (e.g. helicopter Hellfire/Spike/Hydra/Stinger rails & pods)
        const refsByContainer: Array<{ containerLower: string; refs: string[][] }> = [];
        let totalContainerRefCount = 0;
        for (const cLower of containerList) {
          const cRefs = inspector.findWeaponBlkRefPaths(cLower, patch.targetBlk);
          if (cRefs.length > 0) {
            refsByContainer.push({ containerLower: cLower, refs: cRefs });
            totalContainerRefCount += cRefs.length;
          }
        }

        const hasAnyRef = totalRefCount > 0 || totalContainerRefCount > 0;
        const rawWeaponText = entry.acesRawTexts?.[targetLower] ?? autoRawSiblingText.get(targetLower);
        const stockTree = hasAnyRef
          ? (rawWeaponText ? (() => { try { return parseBlkText(rawWeaponText); } catch { return inspector.readStockAcesBlkTree(patch.targetBlk); } })() : inspector.readStockAcesBlkTree(patch.targetBlk))
          : undefined;
        if (hasAnyRef && stockTree) {
          for (const op of patch.ops) {
            applyGenericOpToBlkTree(stockTree, op);
          }
          // Preserve original subdirectory & canonical CamelCase basename under wto_private/<safeVeh>/ so:
          // 1) different subfolders never collide, and
          // 2) War Thunder's case-sensitive lang/units_weaponry.csv lookup (`weapons/<basename>`) keeps the real localized name!
          const canonTarget = canonicalizeWeaponBlkPath(patch.targetBlk, weaponLangMap);
          const relAfterWeapons = canonTarget.toLowerCase().startsWith('gamedata/weapons/')
            ? canonTarget.slice('gamedata/weapons/'.length)
            : basename(canonTarget);
          const privateBlkRel = `gamedata/weapons/wto_private/${safeVeh}/${relAfterWeapons}`;
          const privateBlkDiskRel = privateBlkRel.toLowerCase();
          desiredPrivateRelPaths.add(`${safeVeh}/${relAfterWeapons}`.toLowerCase());
          const absPrivatePath = join(acesRoot, ...privateBlkDiskRel.split('/'));
          if (rawWeaponText && patch.ops.length === 0) {
            plan.writes.set(absPrivatePath, rawWeaponText);
          } else {
            plan.writes.set(absPrivatePath, encodeBlk(stockTree));
          }
          if (rawWeaponText) {
            privatelyHandledRawWeapons.add(`${vehId}::${targetLower}`);
          }

          for (const { hostLower, refs } of refsByHost) {
            for (const refPath of refs) {
              pushOp(hostLower, {
                path: refPath,
                name: 'blk',
                type: 'string',
                value: privateBlkRel,
              });
            }
          }
          for (const { containerLower, refs } of refsByContainer) {
            const list = containerChildRedirects.get(containerLower) ?? [];
            list.push({ refs, privateBlkRel });
            containerChildRedirects.set(containerLower, list);
          }
        } else if (!isAutoSibling) {
          for (const op of patch.ops) {
            pushOp(patch.targetBlk, op);
          }
        }
      }

      // Pass 2b: Clone any container BLKs that either were edited directly (table or raw) OR hold privately cloned child weapons
      const containersToClone = new Set<string>(containerChildRedirects.keys());
      for (const patch of entry.aces) {
        const low = patch.targetBlk.toLowerCase();
        if (low.startsWith('gamedata/weapons/') && low.includes('/containers/') && patch.ops.length > 0) {
          containersToClone.add(low);
        }
      }
      for (const rawKey of Object.keys(entry.acesRawTexts ?? {})) {
        const low = rawKey.toLowerCase();
        if (low.startsWith('gamedata/weapons/') && low.includes('/containers/')) {
          containersToClone.add(low);
        }
      }
      for (const cLower of containersToClone) {
        const refsByHost: Array<{ hostLower: string; refs: string[][] }> = [];
        let totalHostRefs = 0;
        for (const hostBlk of weaponHostBlks) {
          const hostLower = hostBlk.toLowerCase();
          const overriddenSet = userOverriddenByHost.get(hostLower) ?? new Set<string>();
          const stockRefs = inspector
            .findWeaponBlkRefPaths(hostBlk, cLower)
            .filter((rp) => !overriddenSet.has(rp.join('/')));
          const swappedRefs = userReplacedByHostAndWeapon.get(hostLower)?.get(cLower) ?? [];
          const combinedRefs = [...stockRefs, ...swappedRefs];
          if (combinedRefs.length > 0) {
            refsByHost.push({ hostLower, refs: combinedRefs });
            totalHostRefs += combinedRefs.length;
          }
        }
        const rawContainerText = entry.acesRawTexts?.[cLower];
        const cTree = totalHostRefs > 0
          ? (rawContainerText ? (() => { try { return parseBlkText(rawContainerText); } catch { return inspector.readStockAcesBlkTree(cLower); } })() : inspector.readStockAcesBlkTree(cLower))
          : undefined;
        const explicitOps = explicitOpsByWeapon.get(cLower) ?? [];
        const childRedirs = containerChildRedirects.get(cLower) ?? [];
        if (totalHostRefs > 0 && cTree) {
          for (const op of explicitOps) {
            applyGenericOpToBlkTree(cTree, op);
          }
          for (const redir of childRedirs) {
            for (const refPath of redir.refs) {
              applyGenericOpToBlkTree(cTree, {
                path: refPath,
                name: 'blk',
                type: 'string',
                value: redir.privateBlkRel,
              });
            }
          }
          const canonContainer = canonicalizeWeaponBlkPath(cLower, weaponLangMap);
          const relAfterWeapons = canonContainer.toLowerCase().startsWith('gamedata/weapons/')
            ? canonContainer.slice('gamedata/weapons/'.length)
            : basename(canonContainer);
          const privateContainerRel = `gamedata/weapons/wto_private/${safeVeh}/${relAfterWeapons}`;
          const privateContainerDiskRel = privateContainerRel.toLowerCase();
          desiredPrivateRelPaths.add(`${safeVeh}/${relAfterWeapons}`.toLowerCase());
          const absPrivateContainerPath = join(acesRoot, ...privateContainerDiskRel.split('/'));
          if (rawContainerText && explicitOps.length === 0 && childRedirs.length === 0) {
            plan.writes.set(absPrivateContainerPath, rawContainerText);
          } else {
            plan.writes.set(absPrivateContainerPath, encodeBlk(cTree));
          }
          if (rawContainerText) {
            privatelyHandledRawWeapons.add(`${vehId}::${cLower}`);
          }

          for (const { hostLower, refs } of refsByHost) {
            for (const refPath of refs) {
              pushOp(hostLower, {
                path: refPath,
                name: 'blk',
                type: 'string',
                value: privateContainerRel,
              });
            }
          }
        } else if (explicitOps.length > 0) {
          for (const op of explicitOps) {
            pushOp(cLower, op);
          }
        }
      }
    }

    // Auto-canonicalize swapped weapon blk paths (for case-sensitive units_weaponry.csv localization)
    // and auto-inject named gun belts into wpcost.blk + unit BLK so swapped cannons have selectable belts!
    const swappedGunPaths = new Set<string>();
    let primaryUnitHost: string | undefined;
    for (const patch of entry.aces) {
      const targetLow = patch.targetBlk.toLowerCase();
      if (targetLow.startsWith('gamedata/weapons/')) continue;
      if (!targetLow.includes('/fm/') && !targetLow.includes('/sensors/') && !targetLow.includes('/weaponpresets/')) {
        primaryUnitHost ??= targetLow;
      }
      for (const op of patch.ops) {
        if (op.name.toLowerCase() !== 'blk' || typeof op.value !== 'string') continue;
        const valLow = op.value.replaceAll('\\', '/').toLowerCase();
        if (!valLow.startsWith('gamedata/weapons/') || !valLow.endsWith('.blk')) continue;
        const canonVal = canonicalizeWeaponBlkPath(op.value, weaponLangMap);
        if (canonVal !== op.value) {
          // Only update if not already redirected to a private clone by the block above
          const existingOp = genericOpsByTarget.get(targetLow)?.get(`${op.path.join('/')}::${op.name}`);
          if (!existingOp || (typeof existingOp.value === 'string' && !existingOp.value.includes('/wto_private/'))) {
            pushOp(targetLow, { ...op, value: canonVal });
          }
        }
        if (!/\/(rocketguns|bombguns|containers|equipment|drop_tank|torpedoes|mines|wto_private)\//.test(valLow)) {
          swappedGunPaths.add(valLow);
        }
        // An aircraft weapon slot draws its icon from the WeaponPreset's own iconType, not from the weapon
        // file: a swapped missile or bomb kept showing the old weapon's icon. Use the new weapon's iconType
        // unless the player set one for that preset.
        const presetAt = op.path.findIndex((s) => /^weaponpreset(\[\d+\])?$/i.test(s));
        if (/\/(rocketguns|bombguns|torpedoes)\//.test(valLow) && presetAt > 0
          && /^weaponslots$/i.test(op.path[0] ?? '') && /^weapon(\[\d+\])?$/i.test(op.path[op.path.length - 1] ?? '')) {
          const presetPath = op.path.slice(0, presetAt + 1);
          const iconKey = `${presetPath.join('/')}::iconType`;
          const userSet = patch.ops.some((o) => o.name === 'iconType' && o.path.join('/') === presetPath.join('/'));
          const icon = weaponIconType(inspector, canonVal);
          if (icon && !userSet && !genericOpsByTarget.get(targetLow)?.has(iconKey)) {
            pushOp(targetLow, { path: presetPath, name: 'iconType', type: 'string', value: icon });
          }
        }
      }
    }
    if (swappedGunPaths.size > 0 && (validVehicleIds.size === 0 || validVehicleIds.has(vehId))) {
      if (!primaryUnitHost) {
        const vehBlks = inspector.findVehicleAcesBlks(vehId);
        const foundUnit = findPrimaryUnitBlk(vehBlks);
        if (foundUnit) primaryUnitHost = foundUnit.toLowerCase();
      }
      const stockWp = inspector.inspectWpcostVehicle(vehId);
      const existingWpMods = new Set<string>();
      if (stockWp.ok) {
        for (const p of stockWp.params) {
          if (p.path.length >= 2 && p.path[0]!.toLowerCase() === 'modifications') {
            existingWpMods.add(p.path[1]!.toLowerCase());
          }
        }
      }
      for (const rawOp of entry.wpcostRaw) {
        if (rawOp.path.length >= 2 && rawOp.path[0]!.toLowerCase() === 'modifications') {
          existingWpMods.add(rawOp.path[1]!.toLowerCase());
        }
      }
      // Belts of a gun the swap removes entirely stay in the host's wpcost; in battle the client takes the
      // first ammo group of that list as the default-rounds slot, finds no weapon for it and draws an empty
      // icon. They are removed, and the new gun's belts take their place in the list.
      const stockModOrder: string[] = [];
      if (stockWp.ok) {
        for (const p of stockWp.params) {
          if (p.path.length >= 2 && p.path[0]!.toLowerCase() === 'modifications' && !stockModOrder.includes(p.path[1]!)) stockModOrder.push(p.path[1]!);
        }
      }
      const userRawMods = new Set(entry.wpcostRaw
        .filter((o) => o.path.length >= 2 && o.path[0]!.toLowerCase() === 'modifications')
        .map((o) => o.path[1]!.toLowerCase()));
      const orphanBelts = primaryUnitHost ? beltsOfReplacedGuns(inspector, vehId, primaryUnitHost, entry.aces) : new Set<string>();
      const removedBelts = stockModOrder.filter((m) => orphanBelts.has(m.toLowerCase()) && !userRawMods.has(m.toLowerCase()));
      const beltAnchor = removedBelts[0];
      const injectedBelts = new Set<string>();
      const hostIconKeys = new Set<string>();
      if (stockWp.ok) {
        for (const p of stockWp.params) {
          if (p.path.length === 1 && p.path[0]!.toLowerCase() === 'bulletsiconparams') hostIconKeys.add(p.name.toLowerCase());
        }
      }
      const iconParamSet = new Set<string>();
      for (const gunPath of swappedGunPaths) {
        const gunTree = inspector.readStockAcesBlkTree(gunPath);
        if (!gunTree) continue;
        const weaponName = (gunPath.split('/').pop() ?? '').replace(/\.blk$/i, '');
        // A vehicle that carries this gun natively decides which belts are listed (a belt that only repeats
        // the default rounds is left out, so it does not show twice) and gives the default rounds their icon
        // badges through its bulletsIconParams/<weapon> entry.
        const beltNames = gunTree.blocks.filter((b) => b.blocks.some((c) => c.name.toLowerCase() === 'bullet') && b.name.toLowerCase() !== 'bullet').map((b) => b.name);
        const carrier = typeof inspector.findNativeGunCarrier === 'function' ? inspector.findNativeGunCarrier(weaponName, beltNames) : undefined;
        if (carrier?.iconParam && !hostIconKeys.has(weaponName.toLowerCase()) && !iconParamSet.has(weaponName.toLowerCase())) {
          iconParamSet.add(weaponName.toLowerCase());
          wpcostOps.push({ op: 'setParam', path: [vehId, 'bulletsIconParams'], name: weaponName, value: { type: carrier.iconParam.type, value: carrier.iconParam.value }, createBlocks: true });
        }
        const rootBullets = defaultBulletNames(gunTree);
        for (const blk of gunTree.blocks) {
          const bName = blk.name;
          const bLow = bName.toLowerCase();
          if (
            bLow === 'bullet' || bLow === 'overheat' || bLow === 'deviation' || bLow === 'gunsound'
            || bLow === 'damage' || bLow === 'visual' || bLow.endsWith('_new_gun')
          ) continue;
          const hasBullet = blk.blocks.some((c) => c.name.toLowerCase() === 'bullet');
          if (!hasBullet || injectedBelts.has(bName) || existingWpMods.has(bLow)) continue;
          // A vehicle that declares this exact gun decides the list. Otherwise (the closest vehicle only shares belt
          // names with a related gun) every belt is kept except one that just repeats the default rounds, unless
          // that vehicle lists it too (e.g. a missile launcher whose only belt is its default missile).
          const listed = carrier?.mods.has(bLow) ?? false;
          if (carrier?.iconParam ? !listed : (!listed && sameBulletNames(defaultBulletNames(blk), rootBullets))) continue;
          injectedBelts.add(bName);
          if (beltAnchor) wpcostOps.push({ op: 'addBlock', path: [vehId, 'modifications'], name: bName, before: beltAnchor });
          // Display fields only (icon badges, caliber, tracer flag), from the carrier or any stock vehicle that
          // lists this belt. Purchase counts are not copied: the belt stays free, needs no research and shows no
          // owned/max counter or low-ammo warning, like a native belt without maxCount.
          const fields = carrier?.mods.get(bLow)
            ?? (typeof inspector.findStockAmmoModification === 'function' ? inspector.findStockAmmoModification(bName) : undefined);
          wpcostOps.push(
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'tier', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'value', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'costGold', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'validIfBought', value: { type: 'bool', value: false }, createBlocks: true },
          );
          for (const [name, value] of Object.entries(fields ?? {})) {
            wpcostOps.push({ op: 'setParam', path: [vehId, 'modifications', bName], name, value: { type: value.type, value: value.value }, createBlocks: true });
          }
          if (primaryUnitHost) {
            pushOp(primaryUnitHost, {
              path: ['modifications', bName],
              name: 'tier',
              type: 'int',
              value: 0,
              createBlocks: true,
            });
          }
        }
      }
      for (const name of removedBelts) {
        if (injectedBelts.has(name)) continue;
        wpcostOps.push({ op: 'removeBlock', path: [vehId, 'modifications', name] });
      }
    }
  }

  const wpcostPatchPath = join(modDir, 'client', 'packs', 'char.vromfs.bin', 'config', 'wpcost.blk.patch.jsonc');
  // 3. Stock AI vehicle clones (Option A): for every vehicle with aces edits, clone its untouched
  // stock unit/FM/preset/sensor BLKs as `<vehId>__wto_ai` so AI spawns full-diversity stock units!
  const desiredAiCloneRelPaths = new Set<string>();
  const aiClonedVehicleIds: string[] = [];
  const enableAiStockClones = store.settings.excludeModifiedFromAi !== false;

  if (enableAiStockClones) {
    for (const vehId of sortedIds) {
      if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
      const entry = store.vehicles[vehId];
      const rawTextKeys = entry?.acesRawTexts ? Object.keys(entry.acesRawTexts) : [];
      const hasInfantryGunEdit = entry?.infantryGun !== undefined
        && (entry.infantryGun.gunOps.length > 0 || entry.infantryGun.bulletOps.length > 0);
      if (!entry || (entry.aces.length === 0 && rawTextKeys.length === 0 && !hasInfantryGunEdit)) continue;
      const stockUnitBlk = resolvePrimaryStockUnitBlk(vehId, inspector);
      if (!stockUnitBlk) continue;
      const unitTree = inspector.readStockAcesBlkTree(stockUnitBlk);
      if (!unitTree) continue;

      const aiId = toAiCloneId(vehId);
      const aiIdLow = aiId.toLowerCase();
      const patchedTargetsLow = new Set([
        ...entry.aces.map((p) => p.targetBlk.replaceAll('\\', '/').toLowerCase()),
        ...rawTextKeys.map((k) => k.replaceAll('\\', '/').toLowerCase()),
      ]);

      // For aircraft/helicopters, clone stock FM BLK and point fmFile to fm/<aiId>.blk
      if (stockUnitBlk.startsWith('gamedata/flightmodels/')) {
        const fmParam = unitTree.params.find((p) => p.name.toLowerCase() === 'fmfile' && p.value.type === 'string');
        const fmRelRaw = fmParam && typeof fmParam.value.value === 'string'
          ? fmParam.value.value.trim().replaceAll('\\', '/').replace(/^\/+/, '')
          : `fm/${vehId.toLowerCase()}.blk`;
        const stockFmPath = fmRelRaw.toLowerCase().startsWith('gamedata/')
          ? fmRelRaw.toLowerCase()
          : `gamedata/flightmodels/${fmRelRaw.toLowerCase()}`;
        const fmTree = inspector.readStockAcesBlkTree(stockFmPath);
        if (fmTree) {
          const aiFmRel = `gamedata/flightmodels/fm/${aiIdLow}.blk`;
          desiredAiCloneRelPaths.add(aiFmRel);
          plan.writes.set(join(acesRoot, ...aiFmRel.split('/')), encodeBlk(fmTree));
          setParam(unitTree, fmParam ? fmParam.name : 'fmFile', { type: 'string', value: `fm/${aiIdLow}.blk` });
        }
      }

      // Infantry: give the AI clone its own unit template so the clone never references the
      // player's private `<id>_ve_unit`. It inherits the untouched stock `<id>_unit`, i.e. the
      // stock gun template, so AI squads keep original weapon values.
      if (stockUnitBlk.startsWith('gamedata/units/humans/')) {
        const ecsParam = unitTree.params.find((p) => p.name === 'ecsTemplate' && p.value.type === 'string');
        const ecsValue = ecsParam && typeof ecsParam.value.value === 'string' ? ecsParam.value.value : '';
        const spawnerPrefix = 'squad_spawner+';
        const stockUnitTemplate = ecsValue.startsWith(spawnerPrefix) ? ecsValue.slice(spawnerPrefix.length).trim() : '';
        const aiUnitTemplate = aiIdLow + '_unit';
        if (SAFE_TEMPLATE_NAME_RE.test(stockUnitTemplate)
          && SAFE_TEMPLATE_NAME_RE.test(aiUnitTemplate)
          && inspector.findTemplateFile(stockUnitTemplate) !== undefined
          && inspector.findTemplateFile(aiUnitTemplate) === undefined) {
          const aiUnitBlock: BlkBlock = {
            name: '',
            params: [
              { name: '_use', value: { type: 'string', value: stockUnitTemplate } },
              { name: 'unit__className', value: { type: 'string', value: 'humans/' + aiIdLow } },
              { name: 'unit_crew__template', value: { type: 'string', value: aiUnitTemplate } },
            ],
            blocks: [],
          };
          pushExtraOp('templates/inf/human_units.blk', {
            op: 'addBlock',
            path: [],
            name: aiUnitTemplate,
            block: blkBlockToBlueprint(aiUnitBlock),
          });
          setParam(unitTree, 'ecsTemplate', { type: 'string', value: spawnerPrefix + aiUnitTemplate });
        }
      }
      // If player directly patched any weaponpreset or sensor BLK referenced by this unit, clone stock copy for AI
      const redirectRefBlock = (parentBlockName: string, childBlockName: string, prefixDir: string, outSubDir: string): void => {
        for (const containerBlk of unitTree.blocks) {
          if (containerBlk.name.toLowerCase() !== parentBlockName) continue;
          for (const child of containerBlk.blocks) {
            if (child.name.toLowerCase() !== childBlockName) continue;
            const blkP = child.params.find((p) => p.name.toLowerCase() === 'blk' && p.value.type === 'string');
            if (!blkP || typeof blkP.value.value !== 'string') continue;
            const refNorm = blkP.value.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
            if (!refNorm.startsWith(prefixDir) || !patchedTargetsLow.has(refNorm)) continue;
            const refTree = inspector.readStockAcesBlkTree(refNorm);
            if (!refTree) continue;
            const aiRefRel = `${outSubDir}/${aiIdLow}_${basename(refNorm)}`;
            desiredAiCloneRelPaths.add(aiRefRel);
            plan.writes.set(join(acesRoot, ...aiRefRel.split('/')), encodeBlk(refTree));
            blkP.value = { type: 'string', value: aiRefRel };
          }
        }
      };
      redirectRefBlock('weapon_presets', 'preset', 'gamedata/flightmodels/weaponpresets/', 'gamedata/flightmodels/weaponpresets/wto_ai');
      redirectRefBlock('sensors', 'sensor', 'gamedata/sensors/', 'gamedata/sensors/wto_ai');

      const unitDir = stockUnitBlk.slice(0, stockUnitBlk.lastIndexOf('/'));
      const aiUnitRel = `${unitDir}/${aiIdLow}.blk`;
      desiredAiCloneRelPaths.add(aiUnitRel);
      plan.writes.set(join(acesRoot, ...aiUnitRel.split('/')), encodeBlk(unitTree));
      aiClonedVehicleIds.push(vehId);
    }
  }

  // 2e. Per-unit infantry weapon isolation (player side).
  // The unit BLK keeps pointing at `squad_spawner+<id>_ve_unit`, a `_use` child of the stock unit
  // template that swaps only `human_weap__weapTemplates.primary` for a private gun template; that
  // private gun is itself a `_use` child of the stock gun template carrying just the edited fields.
  // Nothing global changes, so every other unit and every AI squad keeps the stock values.
  const infantryGunUnits: string[] = [];
  for (const vehId of sortedIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    const edit = entry?.infantryGun;
    if (!edit) continue;
    const hasGunOps = edit.gunOps.length > 0;
    const hasBulletOps = edit.bulletOps.length > 0 && typeof edit.bulletBlk === 'string' && edit.bulletBlk.length > 0;
    if (!hasGunOps && !hasBulletOps) continue;

    const resolved = inspector.resolveInfantryWeapon(vehId);
    if (!resolved.ok || !resolved.unitTemplate || !resolved.gunTemplate) {
      skippedTargets.add('infantry-gun:' + vehId + ':' + (resolved.error || 'UNRESOLVED'));
      continue;
    }
    // Stored names are only a hint: the stock chain is authoritative. If a game update (or another
    // mod) moved the unit to another gun template, the saved ops must not be applied to the wrong gun.
    if (resolved.unitTemplate !== edit.unitTemplate || resolved.gunTemplate !== edit.gunTemplate) {
      skippedTargets.add('infantry-gun:' + vehId + ':OUTDATED');
      continue;
    }
    const unitTargetLow = resolved.unitBlkPath.toLowerCase();
    const manualEcsEdit = entry?.aces.some((patch) => patch.targetBlk.toLowerCase() === unitTargetLow
      && patch.ops.some((op) => op.name.toLowerCase() === 'ecstemplate'));
    if (manualEcsEdit) {
      // The player already owns `ecsTemplate` for this unit; silently overriding it would discard that.
      skippedTargets.add('infantry-gun:' + vehId + ':ECS_TEMPLATE_EDITED');
      continue;
    }

    const safeInfantryId = vehId.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const stockGunBase = resolved.gunBaseTemplate
      ?? (resolved.gunTemplate.endsWith('_gun') ? resolved.gunTemplate.slice(0, -'_gun'.length) : '');
    const privateGunBase = (stockGunBase || resolved.gunTemplate) + '__ve_' + safeInfantryId;
    const privateGunTemplate = privateGunBase + '_gun';
    const privateUnitTemplate = safeInfantryId + '_ve_unit';
    if (!SAFE_TEMPLATE_NAME_RE.test(privateGunBase)
      || !SAFE_TEMPLATE_NAME_RE.test(privateGunTemplate)
      || !SAFE_TEMPLATE_NAME_RE.test(privateGunTemplate + '_item')
      || !SAFE_TEMPLATE_NAME_RE.test(privateUnitTemplate)) {
      skippedTargets.add('infantry-gun:' + vehId + ':BAD_NAME');
      continue;
    }

    // Both layers carry the same overrides: the gun the game equips and the base template the info
    // card reads. Stock does the same (`sig_xm5_gun` inherits `sig_xm5`, and the card reads `sig_xm5`).
    const buildPrivateGunBlock = (useTarget: string): BlkBlock => {
      const block: BlkBlock = {
        name: '',
        params: [{ name: '_use', value: { type: 'string', value: useTarget } }],
        blocks: [],
      };
      for (const op of edit.gunOps) applyGenericOpToBlkTree(block, op);
      return block;
    };
    const gunBlock = buildPrivateGunBlock(resolved.gunTemplate);
    const gunBaseBlock = buildPrivateGunBlock(
      stockGunBase && inspector.findTemplateFile(stockGunBase) ? stockGunBase : resolved.gunTemplate,
    );

    if (hasBulletOps) {
      const stockBullet = edit.bulletBlk!;
      const bulletTree = usePrivateWeapons ? inspector.readStockAcesBlkTree(stockBullet) : undefined;
      if (!bulletTree) {
        // Without the private-weapon switch (or without the stock bullet) a damage/velocity edit would
        // have to be written to the shared bullet file, which is exactly what this feature must not do.
        skippedTargets.add('infantry-bullet:' + vehId + ':' + stockBullet + (usePrivateWeapons ? ':BULLET_NOT_FOUND' : ':PRIVATE_WEAPONS_OFF'));
        if (!hasGunOps) continue;
      } else {
        for (const op of edit.bulletOps) applyGenericOpToBlkTree(bulletTree, op);
        const canonBullet = canonicalizeWeaponBlkPath(stockBullet, weaponLangMap);
        const relAfterWeapons = canonBullet.toLowerCase().startsWith('gamedata/weapons/')
          ? canonBullet.slice('gamedata/weapons/'.length)
          : basename(canonBullet);
        const privateBulletRel = 'gamedata/weapons/wto_private/' + safeInfantryId + '/' + relAfterWeapons;
        desiredPrivateRelPaths.add((safeInfantryId + '/' + relAfterWeapons).toLowerCase());
        plan.writes.set(join(acesRoot, ...privateBulletRel.toLowerCase().split('/')), encodeBlk(bulletTree));
        // The gun's own shell list is the only place the bullet is selected for infantry firearms.
        const stockBulletLow = stockBullet.toLowerCase();
        // Both layers need the redirect: the equipped gun fires the private bullet, and the info
        // card reads the shell path off the base template to print caliber / velocity / energy.
        const shellBlock = (): BlkBlock => ({
          name: 'gun__shells:array',
          params: resolved.shells.map((shell) => ({
            name: 'shells',
            value: { type: 'string', value: shell.toLowerCase() === stockBulletLow ? privateBulletRel : shell },
          })),
          blocks: [],
        });
        gunBlock.blocks.push(shellBlock());
        gunBaseBlock.blocks.push(shellBlock());
      }
    }

    // The engine derives a gun template's hangar / in-world item variant by appending `_item`
    // (the client log shows it building `<gun>_item+hangar_weapon_placer+gun_camo_paintable`), and
    // every stock infantry gun carries that sibling in templates/inf (modern_items.blk / guns.blk).
    // A private gun without one makes the hangar fail to create the display entity, so mirror the
    // stock item and repoint the field that names the gun.
    //
    // All 47 stock items reach the gun through a shared base template (`sig_xm5_gun_item` -> `sig_xm5`,
    // which `sig_xm5_gun` also builds on) and name the gun only in `item__weapTemplate`, which is what
    // a pickup reads, so that is the field to repoint rather than a `_use`.
    const stockItemTemplate = resolved.gunTemplate + '_item';
    const privateItemTemplate = privateGunTemplate + '_item';
    const stockItem = SAFE_TEMPLATE_NAME_RE.test(privateItemTemplate)
      ? inspector.findTemplateBlock(stockItemTemplate)
      : undefined;
    if (stockItem) {
      const itemBlock: BlkBlock = {
        name: '',
        params: stockItem.block.params.map((param) => ({ name: param.name, value: param.value })),
        blocks: stockItem.block.blocks.map((child) => ({ name: child.name, params: [...child.params], blocks: [...child.blocks] })),
      };
      // Picking a dropped gun up hands back `item__weapTemplate`; without this the private gun would
      // come back as the stock one.
      setParam(itemBlock, 'item__weapTemplate', { type: 'string', value: privateGunTemplate });
      // A few stock items name themselves so that dropping the item keeps the same item.
      const selfItem = itemBlock.params.find((param) => param.name === 'item__template'
        && param.value.type === 'string' && String(param.value.value).trim() === stockItemTemplate);
      if (selfItem) setParam(itemBlock, 'item__template', { type: 'string', value: privateItemTemplate });
      pushExtraOp('templates/inf/weapons.blk', {
        op: 'addBlock',
        path: [],
        name: privateItemTemplate,
        block: blkBlockToBlueprint(itemBlock),
      });
      // Dropping the gun spawns `item__template`; point it at the private item so the whole chain
      // (drop -> pick up) stays on the edited gun.
      setParam(gunBlock, 'item__template', { type: 'string', value: privateItemTemplate });
      setParam(gunBaseBlock, 'item__template', { type: 'string', value: privateItemTemplate });
    } else if (SAFE_TEMPLATE_NAME_RE.test(privateItemTemplate)) {
      // No stock item means the stock gun is just as unusable in the hangar; inventing one without
      // its `collres__res` would spawn an item with no collision, so say so instead.
      warnings.push(`infantry gun "${resolved.gunTemplate}" has no stock "${stockItemTemplate}", so "${privateItemTemplate}" was not generated for ${vehId}`);
    }

    pushExtraOp('templates/inf/weapons.blk', {
      op: 'addBlock',
      path: [],
      name: privateGunTemplate,
      block: blkBlockToBlueprint(gunBlock),
    });
    // The base template the client info card cuts the private gun name down to. It repeats the same
    // overrides so the card shows the edited numbers instead of the stock ones.
    pushExtraOp('templates/inf/weapons.blk', {
      op: 'addBlock',
      path: [],
      name: privateGunBase,
      block: blkBlockToBlueprint(gunBaseBlock),
    });

    // Every weapon slot is restated: an `:object` component of a `_use` child replaces the inherited
    // one as a whole, so listing only `primary` would blank secondary/melee/grenade.
    const slotParams: Array<{ name: string; value: { type: 'string'; value: string } }> = [];
    for (const [slot, stockValue] of Object.entries(resolved.weaponSlots)) {
      slotParams.push({
        name: slot,
        value: { type: 'string', value: slot === 'primary' ? privateGunTemplate : stockValue },
      });
    }
    if (!slotParams.some((param) => param.name === 'primary')) {
      slotParams.unshift({ name: 'primary', value: { type: 'string', value: privateGunTemplate } });
    }
    const privateUnitBlock: BlkBlock = {
      name: '',
      params: [
        { name: '_use', value: { type: 'string', value: resolved.unitTemplate } },
        { name: 'unit_crew__template', value: { type: 'string', value: privateUnitTemplate } },
      ],
      blocks: [{ name: 'human_weap__weapTemplates:object', params: slotParams, blocks: [] }],
    };
    pushExtraOp('templates/inf/human_units.blk', {
      op: 'addBlock',
      path: [],
      name: privateUnitTemplate,
      block: blkBlockToBlueprint(privateUnitBlock),
    });

    pushOp(resolved.unitBlkPath, {
      path: [],
      name: 'ecsTemplate',
      type: 'string',
      value: 'squad_spawner+' + privateUnitTemplate,
    });
    infantryGunUnits.push(vehId);
  }
  // Prepend stock wpcost cloneBlock ops BEFORE player wpcost edits so AI clones inherit untouched stock wpcost!
  const aiWpcostCloneOps: SerializedBlkOp[] = aiClonedVehicleIds
    .filter((vehId) => {
      // cloneBlock from a missing source block throws in pack-overlay: no block, no clone op.
      if (inspector.hasWpcostBlock(vehId) === true) return true;
      skippedTargets.add(`config/wpcost.blk:${vehId}`);
      return false;
    })
    .map((vehId) => ({
      op: 'cloneBlock',
      from: [vehId],
      toParent: [],
      newName: toAiCloneId(vehId),
      replaceExisting: true,
    }));
  const finalWpcostOps: SerializedBlkOp[] = [...aiWpcostCloneOps, ...wpcostOps];
  plan.writes.set(wpcostPatchPath, `${JSON.stringify({ ops: finalWpcostOps }, null, 2)}\n`);

  // Write unittags.blk.patch.jsonc for AI stock clones (never touch shop.blk!)
  const aiUnittagsCloneOps: SerializedBlkOp[] = aiClonedVehicleIds
    .filter((vehId) => {
      if (inspector.hasUnittagsBlock(vehId) === true) return true;
      skippedTargets.add(`config/unittags.blk:${vehId}`);
      return false;
    })
    .map((vehId) => ({
      op: 'cloneBlock',
      from: [vehId],
      toParent: [],
      newName: toAiCloneId(vehId),
      replaceExisting: true,
    }));
  // Info-card statistics derived exactly from a unit BLK field follow the player's edit. AI clones are
  // cloned first, so they copy the stock entry before the player's values are written.
  const cardShopOps = deriveCardShopOps(store, sortedIds, validVehicleIds, {
    getUnittagsShopValue: (vehId, name) => (typeof inspector.getUnittagsShopValue === 'function' ? inspector.getUnittagsShopValue(vehId, name) : undefined),
    resolveUnitBlk: (vehId) => resolvePrimaryStockUnitBlk(vehId, inspector),
  });
  const unittagsOps: SerializedBlkOp[] = [...aiUnittagsCloneOps, ...cardShopOps];
  const unittagsPatchPath = join(modDir, 'client', 'packs', 'char.vromfs.bin', 'config', 'unittags.blk.patch.jsonc');
  if (unittagsOps.length > 0) {
    plan.writes.set(unittagsPatchPath, `${JSON.stringify({ ops: unittagsOps }, null, 2)}\n`);
  } else if (existsSync(unittagsPatchPath)) {
    plan.deletes.add(unittagsPatchPath);
  }

  // Write lang/units.csv.patch.csv so AI clones display the original unit's localized name in the
  // tech tree, crew slots, killfeed and target markers. The name rows are copied from whichever stock
  // table actually holds them (`lang/units.csv` for vehicles, `lang/inf.csv` for infantry), with every
  // language column carried over; keys are new, so merging them into units.csv shadows nothing.
  const unitsCsvPatchPath = join(modDir, 'client', 'packs', 'lang.vromfs.bin', 'lang', 'units.csv.patch.csv');
  const cloneLangCsv = buildAiCloneLangCsv(
    aiClonedVehicleIds.map((vehId) => ({ unitId: vehId, cloneId: toAiCloneId(vehId) })),
    unitNames,
  );
  if (cloneLangCsv !== undefined) {
    plan.writes.set(unitsCsvPatchPath, cloneLangCsv);
  } else if (existsSync(unitsCsvPatchPath)) {
    plan.deletes.add(unitsCsvPatchPath);
  }

  // Collect verbatim raw BLK overrides (written as unformatted .blk files; takes precedence over .patch.jsonc for same target)
  for (const vehId of sortedIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    if (!entry?.acesRawTexts) continue;
    for (const [rawPath, rawText] of Object.entries(entry.acesRawTexts)) {
      if (typeof rawText !== 'string' || rawText.length === 0) continue;
      const key = rawPath.replaceAll('\\', '/').toLowerCase();
      if (privatelyHandledRawWeapons.has(`${vehId}::${key}`)) continue;
      if (inspector.hasAcesBlk(key) === false) {
        skippedTargets.add(key);
        continue;
      }
      rawBlkTextsByTarget.set(key, rawText);
    }
  }
  // Merge global aces.vromfs.bin overrides (rawText verbatim + structured ops overlay)
  for (const gEntry of Object.values(store.globals ?? {})) {
    if (gEntry.pack !== 'aces.vromfs.bin') continue;
    const key = gEntry.path.toLowerCase();
    if (inspector.hasPackBlk('aces.vromfs.bin', key) === false) {
      skippedTargets.add(key);
      continue;
    }
    if (typeof gEntry.rawText === 'string' && gEntry.rawText.length > 0) {
      rawBlkTextsByTarget.set(key, gEntry.rawText);
    }
    for (const op of gEntry.ops) {
      pushOp(key, op);
    }
  }
  for (const [targetBlk, rawText] of rawBlkTextsByTarget) {
    desiredRawBlkRelPaths.add(targetBlk);
    const absPath = join(acesRoot, ...targetBlk.split('/'));
    plan.writes.set(absPath, rawText);
  }

  const desiredRelPaths = new Set<string>();
  const patchTargets = new Set<string>([...genericOpsByTarget.keys(), ...extraOpsByTarget.keys()]);
  for (const targetBlk of patchTargets) {
    // Guard against missing target BLKs in aces.vromfs.bin so launcher pack build never throws
    if (inspector.hasAcesBlk(targetBlk) === false) {
      skippedTargets.add(targetBlk);
      continue;
    }
    const rawOverrideText = rawBlkTextsByTarget.get(targetBlk.toLowerCase());
    let baseTree = inspector.readStockAcesBlkTree(targetBlk);
    if (rawOverrideText) {
      try {
        baseTree = parseBlkText(rawOverrideText);
      } catch {
        // Keep stockTree fallback
      }
    }
    const ops: SerializedBlkOp[] = [
      ...preparePatchOpsForBlkTree(baseTree, genericOpsByTarget.get(targetBlk)?.values() ?? []),
      ...(extraOpsByTarget.get(targetBlk) ?? []),
    ];
    if (ops.length === 0) continue;
    const relPatchPath = `${targetBlk}.patch.jsonc`;
    desiredRelPaths.add(relPatchPath.toLowerCase());
    const absPath = join(acesRoot, ...relPatchPath.split('/'));
    plan.writes.set(absPath, `${JSON.stringify({ ops }, null, 2)}\n`);
  }

  // Clean up orphan .patch.jsonc files (case-insensitive for Windows NTFS)
  const existingAcesPatches = collectPatchFilesRecursive(acesRoot);
  for (const relPath of existingAcesPatches) {
    if (!desiredRelPaths.has(relPath.toLowerCase())) {
      plan.deletes.add(join(acesRoot, ...relPath.split('/')));
    }
  }

  // Clean up orphan private weapon .blk files & empty directories (case-insensitive for Windows NTFS)
  const existingPrivateBlks = collectFilesWithSuffixRecursive(privateWeaponsRoot, '.blk');
  for (const relPath of existingPrivateBlks) {
    if (!desiredPrivateRelPaths.has(relPath.toLowerCase())) {
      plan.deletes.add(join(privateWeaponsRoot, ...relPath.split('/')));
    }
  }
  // Clean up orphan AI stock clone & raw-edited .blk files outside wto_private/
  const allAcesBlks = collectFilesWithSuffixRecursive(acesRoot, '.blk');
  for (const relPath of allAcesBlks) {
    const low = relPath.toLowerCase();
    if (low.startsWith('gamedata/weapons/wto_private/')) continue;
    if (desiredAiCloneRelPaths.has(low) || desiredRawBlkRelPaths.has(low)) continue;
    plan.deletes.add(join(acesRoot, ...relPath.split('/')));
  }
  // 4. Global char.vromfs.bin overrides (verbatim .blk and/or .patch.jsonc, strictly preserving wpcost/unittags)
  const charRoot = join(modDir, 'client', 'packs', 'char.vromfs.bin');
  const desiredCharPatches = new Set<string>(['config/wpcost.blk.patch.jsonc']);
  if (unittagsOps.length > 0) desiredCharPatches.add('config/unittags.blk.patch.jsonc');
  const desiredCharRawBlks = new Set<string>();
  let globalCharFiles = 0;

  for (const gEntry of Object.values(store.globals ?? {})) {
    if (gEntry.pack !== 'char.vromfs.bin') continue;
    const key = gEntry.path.toLowerCase();
    if (inspector.hasPackBlk('char.vromfs.bin', key) === false) {
      skippedTargets.add(`char.vromfs.bin:${key}`);
      continue;
    }
    let touched = false;
    if (typeof gEntry.rawText === 'string' && gEntry.rawText.length > 0) {
      desiredCharRawBlks.add(key);
      plan.writes.set(join(charRoot, ...key.split('/')), gEntry.rawText);
      touched = true;
    }
    if (gEntry.ops.length > 0) {
      let baseTree = inspector.readStockPackBlkTree('char.vromfs.bin', key);
      if (gEntry.rawText) {
        try { baseTree = parseBlkText(gEntry.rawText); } catch { /* fallback stock */ }
      }
      const ops = preparePatchOpsForBlkTree(baseTree, gEntry.ops);
      if (ops.length > 0) {
        const relPatch = `${key}.patch.jsonc`;
        desiredCharPatches.add(relPatch);
        plan.writes.set(join(charRoot, ...relPatch.split('/')), `${JSON.stringify({ ops }, null, 2)}\n`);
        touched = true;
      }
    }
    if (touched) globalCharFiles++;
  }
  for (const relPath of collectPatchFilesRecursive(charRoot)) {
    if (!desiredCharPatches.has(relPath.toLowerCase())) {
      plan.deletes.add(join(charRoot, ...relPath.split('/')));
    }
  }
  for (const relPath of collectFilesWithSuffixRecursive(charRoot, '.blk')) {
    if (!desiredCharRawBlks.has(relPath.toLowerCase())) {
      plan.deletes.add(join(charRoot, ...relPath.split('/')));
    }
  }

  // Nothing has touched the disk until here: one bad op can no longer leave a half-synced pack.
  commitPatchWritePlan(plan);
  pruneEmptyDirs(charRoot, charRoot);
  pruneEmptyDirs(privateWeaponsRoot, acesRoot);
  pruneEmptyDirs(acesRoot, acesRoot);

  if (skippedTargets.size > 0) {
    const listed = [...skippedTargets];
    warnings.push(
      `${listed.length} edited target(s) do not exist in the stock packs and were skipped: ${listed.slice(0, 6).join(', ')}${listed.length > 6 ? ', ...' : ''}`,
    );
  }

  return {
    wpcostOps: finalWpcostOps.length,
    acesFiles: desiredRelPaths.size + desiredRawBlkRelPaths.size + globalCharFiles,
    privateWeapons: desiredPrivateRelPaths.size,
    aiClones: aiClonedVehicleIds.length,
    infantryGuns: infantryGunUnits.length,
    ...(warnings.length > 0 ? { warnings } : {}),
  };
}

export function suggestAcesTargetBlk(id: string, unitClass: string): string {
  const cls = unitClass.toLowerCase();
  if (cls.includes('tank') || cls.includes('spaa') || cls.includes('wheeled') || cls.includes('heavy_tank') || cls.includes('light_tank')) {
    return `gamedata/units/tankmodels/${id.toLowerCase()}.blk`;
  }
  if (cls.includes('ship') || cls.includes('boat') || cls.includes('destroyer') || cls.includes('cruiser') || cls.includes('frigate') || cls.includes('gunboat') || cls.includes('torpedo')) {
    return `gamedata/units/ships/${id.toLowerCase()}.blk`;
  }
  // Infantry (`exp_human`) is a unit BLK under units/humans, not a flight model.
  if (cls.includes('human') || cls.includes('soldier') || cls.includes('infantry')) {
    return `gamedata/units/humans/${id.toLowerCase()}.blk`;
  }
  return `gamedata/flightmodels/fm/${id.toLowerCase()}.blk`;
}

function extractCurrentValues(
  vehicle: CatalogueVehicleView,
  economy: VehicleEconomyView | undefined,
  repair: VehicleRepairView | undefined,
): Record<string, number> {
  const vals: Record<string, number> = {
    rank: vehicle.rank,
    economicRank: vehicle.economicRank,
    economicRankArcade: vehicle.economicRankArcade,
    economicRankHistorical: vehicle.economicRankHistorical,
    economicRankSimulation: vehicle.economicRankSimulation,
    reqExp: vehicle.researchPoints,
    value: vehicle.silverLions,
    costGold: vehicle.goldenEagles,
    openCostGold: vehicle.openCostGold,
    expMul: economy?.expMul ?? 1,
    rewardMulArcade: economy?.rewardMul.arcade ?? 1,
    rewardMulHistorical: economy?.rewardMul.historical ?? 1,
    rewardMulSimulation: economy?.rewardMul.simulation ?? 1,
    battleTimeAwardArcade: economy?.battleTimeAward.arcade ?? 0,
    battleTimeAwardHistorical: economy?.battleTimeAward.historical ?? 0,
    battleTimeAwardSimulation: economy?.battleTimeAward.simulation ?? 0,
    repairCostArcade: repair?.cost.Arcade ?? 0,
    repairCostHistorical: repair?.cost.Historical ?? 0,
    repairCostSimulation: repair?.cost.Simulation ?? 0,
    freeRepairs: repair?.freeRepairs ?? 0,
  };
  if (vehicle.economicRankTankHistorical !== undefined) {
    vals.economicRankTankHistorical = vehicle.economicRankTankHistorical;
  }
  if (vehicle.economicRankTankSimulation !== undefined) {
    vals.economicRankTankSimulation = vehicle.economicRankTankSimulation;
  }
  return vals;
}

function applyOverridesToLiveEconomy(
  economyMap: Record<string, VehicleEconomyView> | undefined,
  vehId: string,
  values: Record<string, number>,
): void {
  if (!economyMap) return;
  const entry = economyMap[vehId];
  if (!entry) return;
  if (values.expMul !== undefined) entry.expMul = values.expMul;
  if (values.rewardMulArcade !== undefined) entry.rewardMul.arcade = values.rewardMulArcade;
  if (values.rewardMulHistorical !== undefined) entry.rewardMul.historical = values.rewardMulHistorical;
  if (values.rewardMulSimulation !== undefined) entry.rewardMul.simulation = values.rewardMulSimulation;
  if (values.battleTimeAwardArcade !== undefined) entry.battleTimeAward.arcade = values.battleTimeAwardArcade;
  if (values.battleTimeAwardHistorical !== undefined) entry.battleTimeAward.historical = values.battleTimeAwardHistorical;
  if (values.battleTimeAwardSimulation !== undefined) entry.battleTimeAward.simulation = values.battleTimeAwardSimulation;
}

function applyOverridesToCatalogueEntry(
  vehicle: CatalogueVehicleView,
  overrides: Record<string, number>,
): void {
  if (overrides.rank !== undefined) vehicle.rank = overrides.rank;
  if (overrides.economicRank !== undefined) vehicle.economicRank = overrides.economicRank;
  if (overrides.economicRankArcade !== undefined) vehicle.economicRankArcade = overrides.economicRankArcade;
  if (overrides.economicRankHistorical !== undefined) vehicle.economicRankHistorical = overrides.economicRankHistorical;
  if (overrides.economicRankSimulation !== undefined) vehicle.economicRankSimulation = overrides.economicRankSimulation;
  if (overrides.economicRankTankHistorical !== undefined) vehicle.economicRankTankHistorical = overrides.economicRankTankHistorical;
  if (overrides.economicRankTankSimulation !== undefined) vehicle.economicRankTankSimulation = overrides.economicRankTankSimulation;
  if (overrides.reqExp !== undefined) vehicle.researchPoints = overrides.reqExp;
  if (overrides.value !== undefined) vehicle.silverLions = overrides.value;
  if (overrides.costGold !== undefined) vehicle.goldenEagles = overrides.costGold;
  if (overrides.openCostGold !== undefined) vehicle.openCostGold = overrides.openCostGold;
}

function jsonResponse(body: unknown, status = 200): ModHttpResponseView {
  return {
    status,
    contentType: 'application/json; charset=utf-8',
    headers: { 'cache-control': 'no-store' },
    body: JSON.stringify(body),
  };
}

const MAX_JSON_BODY_BYTES = 16 * 1024 * 1024;

function parseJsonBody(body: Buffer): Record<string, unknown> | undefined {
  if (!body || body.length === 0 || body.length > MAX_JSON_BODY_BYTES) return undefined;
  try {
    const parsed: unknown = JSON.parse(body.toString('utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export interface ArmorClassSummary {
  readonly armorQuality?: number;
  readonly armorThickness?: number;
  readonly armorThrough?: number;
  readonly ricochetAngle?: number;
  readonly kineticProtectionEquivalent?: number;
  readonly cumulativeProtectionEquivalent?: number;
}

export interface ArmorGroupSchema {
  readonly groupName: string;
  readonly path: readonly string[];
  readonly stockParams: Record<string, unknown>;
  readonly currentParams: Record<string, unknown>;
  readonly modifiedKeys: readonly string[];
  readonly partNames: readonly string[];
}

export interface ArmorPartSchema {
  readonly name: string;
  readonly groupName: string;
  readonly path: readonly string[];
  readonly pathStr: string;
  readonly ownStockParams: Record<string, unknown>;
  readonly ownCurrentParams: Record<string, unknown>;
  readonly effectiveParams: Record<string, unknown>;
  readonly inheritedKeys: readonly string[];
  readonly ownModifiedKeys: readonly string[];
  readonly modified: boolean;
  readonly isVolumetric: boolean;
  readonly hidableExternal: boolean;
  readonly category: 'armor' | 'era' | 'composite' | 'external' | 'internal';
}

function classifyArmorPart(groupName: string, partName: string, eff: Record<string, unknown>): ArmorPartSchema['category'] {
  const gl = groupName.toLowerCase();
  const pl = partName.toLowerCase();
  const cls = String(eff.armorClass ?? '').toLowerCase();
  if (/era/.test(gl) || /era/.test(pl) || cls.includes('era')) return 'era';
  if (/composite/.test(gl) || /composite|ner[a]?/.test(pl) || cls.includes('composite') || cls.includes('nera') || cls.includes('textolite')) return 'composite';
  if (/(?:^|_)(?:ammo|engine|fuel|radiator|transmission|driver|gunner|commander|loader|machine_gunner|pilot|crew|breech|cannon_breech|autoloader|drive_turret|fire_control|optic|radar|track|wheel|battery|oil|water_tank|elevator|aileron|wing|spar|gear)/.test(pl)
    || /^(?:crew|ammo|engine|optics|chassis|tracks|wheels|fuel|internal)/.test(gl)) {
    return 'internal';
  }
  if (eff.hidableInViewer === true || eff.hidableInXrayViewer === true || /screen|shield|skirt|decor|fender|mudguard/.test(gl + '_' + pl)) {
    return 'external';
  }
  return 'armor';
}

function extractSimpleBlkParams(block: BlkBlock): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const p of block.params) {
    out[p.name] = p.value.value;
  }
  return out;
}

export function buildArmorSchemaFromTree(
  unitTree: BlkBlock,
  savedOps: readonly GenericBlkOp[],
): {
  readonly model: string;
  readonly groups: readonly ArmorGroupSchema[];
  readonly parts: readonly ArmorPartSchema[];
} {
  const modelParam = unitTree.params.find((p) => p.name.toLowerCase() === 'model' && p.value.type === 'string');
  const model = modelParam && typeof modelParam.value.value === 'string' ? modelParam.value.value : '';

  const opsByPath = new Map<string, Map<string, GenericBlkOp>>();
  for (const op of savedOps) {
    const pKey = op.path.map((s) => s.toLowerCase()).join('/');
    let m = opsByPath.get(pKey);
    if (!m) {
      m = new Map();
      opsByPath.set(pKey, m);
    }
    m.set(op.name, op);
  }

  const dpBlock = unitTree.blocks.find((b) => b.name.toLowerCase() === 'damageparts');
  const groups: ArmorGroupSchema[] = [];
  const parts: ArmorPartSchema[] = [];

  if (!dpBlock) {
    return { model, groups, parts };
  }

  for (const g of dpBlock.blocks) {
    const gPath = ['DamageParts', g.name];
    const gPathLow = gPath.map((s) => s.toLowerCase()).join('/');
    const gStock = extractSimpleBlkParams(g);
    const gCur: Record<string, unknown> = { ...gStock };
    const gModKeys: string[] = [];
    const gOps = opsByPath.get(gPathLow);
    if (gOps) {
      for (const [k, op] of gOps.entries()) {
        gCur[k] = op.value;
        gModKeys.push(k);
      }
    }

    const partNames: string[] = [];
    for (const p of g.blocks) {
      partNames.push(p.name);
      const pPath = ['DamageParts', g.name, p.name];
      const pPathStr = pPath.join('/');
      const pPathLow = pPath.map((s) => s.toLowerCase()).join('/');
      const ownStock = extractSimpleBlkParams(p);
      const ownCur: Record<string, unknown> = { ...ownStock };
      const ownModKeys: string[] = [];
      const pOps = opsByPath.get(pPathLow);
      if (pOps) {
        for (const [k, op] of pOps.entries()) {
          ownCur[k] = op.value;
          ownModKeys.push(k);
        }
      }

      const effectiveParams: Record<string, unknown> = { ...gCur, ...ownCur };
      const inheritedKeys: string[] = [];
      for (const k of Object.keys(gCur)) {
        if (!Object.hasOwn(ownCur, k)) inheritedKeys.push(k);
      }
      const isVolumetric = effectiveParams.variableThickness === true;
      const category = classifyArmorPart(g.name, p.name, effectiveParams);
      const hidableExternal = category === 'era' || category === 'external'
        || effectiveParams.hidableInViewer === true || effectiveParams.hidableInXrayViewer === true;

      parts.push({
        name: p.name,
        groupName: g.name,
        path: pPath,
        pathStr: pPathStr,
        ownStockParams: ownStock,
        ownCurrentParams: ownCur,
        effectiveParams,
        inheritedKeys,
        ownModifiedKeys: ownModKeys,
        modified: ownModKeys.length > 0 || gModKeys.length > 0,
        isVolumetric,
        hidableExternal,
        category,
      });
    }

    groups.push({
      groupName: g.name,
      path: gPath,
      stockParams: gStock,
      currentParams: gCur,
      modifiedKeys: gModKeys,
      partNames,
    });
  }

  return { model, groups, parts };
}

export function isAllowedWriteRequest(
  headers: Readonly<Record<string, string | undefined>>,
  port: number,
): boolean {
  const origin = (headers.origin ?? headers.Origin ?? '').trim().toLowerCase();
  if (origin) {
    const allowed1 = `http://127.0.0.1:${port}`;
    const allowed2 = `http://localhost:${port}`;
    if (origin !== allowed1 && origin !== allowed2) return false;
  }
  const fetchSite = (headers['sec-fetch-site'] ?? headers['Sec-Fetch-Site'] ?? '').trim().toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }
  const contentType = (headers['content-type'] ?? headers['Content-Type'] ?? '').trim().toLowerCase();
  if (!contentType.startsWith('application/json')) {
    return false;
  }
  return true;
}

interface BotPoolEntryView {
  readonly name: string;
  readonly country: string;
  readonly [key: string]: unknown;
}

interface CustomBotsPoolView {
  /**
   * Infantry squads (`allowedHumans`, read by the mission loader when `useHumanBots` is set).
   * Optional: a pool built by a server that predates the field, or filled by another mod, may
   * carry it — and may in the future carry fields this view still does not know about.
   */
  readonly humans?: readonly BotPoolEntryView[];
  readonly tanks: readonly BotPoolEntryView[];
  readonly aircrafts: readonly BotPoolEntryView[];
  readonly ships: readonly BotPoolEntryView[];
}

/**
 * Redirect AI bot pool entries for player-modified vehicles to their stock cloned
 * `<vehId>__wto_ai` counterparts, preserving 100% of AI lineup diversity with stock performance.
 */
export function redirectCustomBotsToStockAiClones(
  pool: CustomBotsPoolView,
  readyCloneVehicleIds: ReadonlySet<string>,
): { readonly pool: CustomBotsPoolView; readonly redirectedCount: number } {
  if (readyCloneVehicleIds.size === 0) return { pool, redirectedCount: 0 };
  const readyLower = new Set<string>();
  for (const id of readyCloneVehicleIds) readyLower.add(id.toLowerCase());
  let redirectedCount = 0;

  const mapList = (entries: readonly BotPoolEntryView[]): readonly BotPoolEntryView[] => {
    if (!Array.isArray(entries) || entries.length === 0) return entries;
    return entries.map((e) => {
      if (readyLower.has(e.name.toLowerCase())) {
        redirectedCount++;
        return { ...e, name: toAiCloneId(e.name) };
      }
      return e;
    });
  };

  return {
    pool: {
      // Spread the incoming pool first so fields this view does not list (`humans` today, whatever
      // a newer server adds tomorrow) survive: rebuilding from the three stock categories alone
      // silently dropped them and, with them, every infantry squad of the battle.
      ...pool,
      tanks: mapList(pool.tanks),
      aircrafts: mapList(pool.aircrafts),
      ships: mapList(pool.ships),
      // Infantry entries have the same shape ({ name, country, weight }), so the same rule applies;
      // a missing array stays missing instead of being rewritten to [].
      ...(Array.isArray(pool.humans) ? { humans: mapList(pool.humans) } : {}),
    },
    redirectedCount,
  };
}

/**
 * Exclude player-modified vehicles from AI bot pools per country, falling back safely
 * to keeping entries if excluding them would empty a country's pool.
 */
export function filterCustomBotsForAiIsolation(
  pool: CustomBotsPoolView,
  modifiedVehicleIds: ReadonlySet<string>,
): { readonly pool: CustomBotsPoolView; readonly excludedCount: number } {
  if (modifiedVehicleIds.size === 0) return { pool, excludedCount: 0 };
  const modifiedLower = new Set<string>();
  for (const id of modifiedVehicleIds) modifiedLower.add(id.toLowerCase());
  let excludedCount = 0;

  const filterList = (entries: readonly BotPoolEntryView[]): readonly BotPoolEntryView[] => {
    if (!Array.isArray(entries) || entries.length === 0) return entries;
    const byCountry = new Map<string, BotPoolEntryView[]>();
    for (const e of entries) {
      const c = String(e.country ?? '');
      let list = byCountry.get(c);
      if (!list) { list = []; byCountry.set(c, list); }
      list.push(e);
    }
    const out: BotPoolEntryView[] = [];
    for (const list of byCountry.values()) {
      const kept = list.filter((e) => !modifiedLower.has(e.name.toLowerCase()));
      if (kept.length > 0) {
        excludedCount += list.length - kept.length;
        out.push(...kept);
      } else {
        // Fallback: keep original list if every candidate for this country was modified
        out.push(...list);
      }
    }
    return out;
  };

  return {
    pool: {
      ...pool,
      tanks: filterList(pool.tanks),
      aircrafts: filterList(pool.aircrafts),
      ships: filterList(pool.ships),
      // Same country-aware fallback as tanks: an all-modified country keeps its squad list.
      ...(Array.isArray(pool.humans) ? { humans: filterList(pool.humans) } : {}),
    },
    excludedCount,
  };
}

function isRepairRules(value: unknown): value is RepairRulesView {
  return typeof value === 'object' && value !== null && typeof (value as Record<string, unknown>).vehicle === 'function';
}

/**
 * Every BLK the panel may open for one vehicle: the discovered stock files plus any weapon BLK the
 * player swapped in that is not reachable from the stock unit (so a swapped gun/missile stays editable).
 */
function collectVehicleAcesBlks(
  inspector: VehicleBlkInspector,
  id: string,
  saved: StoredVehicleOverrides | undefined,
): string[] {
  const blks = [...inspector.findVehicleAcesBlks(id)];
  if (!saved) return blks;
  const seen = new Set(blks.map((b) => b.toLowerCase()));
  for (const patch of saved.aces) {
    for (const op of patch.ops) {
      if (op.name.toLowerCase() !== 'blk' || op.type !== 'string' || typeof op.value !== 'string') continue;
      const norm = op.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
      if (!norm.startsWith('gamedata/weapons/') || !norm.endsWith('.blk') || seen.has(norm)) continue;
      seen.add(norm);
      blks.push(norm);
    }
  }
  return blks;
}

// ---------------------------------------------------------------------------
// Mod entry point
// ---------------------------------------------------------------------------

/** Lifecycle-hook failures of this mod, so the panel can report the degraded mode instead of hiding it. */
export interface HookRuntimeState {
  readonly failures: Array<{ readonly hook: string; readonly message: string }>;
}

export function createHookRuntimeState(): HookRuntimeState {
  return { failures: [] };
}

/**
 * Run one lifecycle hook body so that a failure inside this mod can never abort server startup:
 * `server-mod-runtime.ts` rethrows `onDatasetsLoaded`/`onCataloguesReady` errors and the server
 * stops listening. The failure is recorded and logged at error level — never turned into a silent
 * success — while the client pack artifacts of the last successful sync stay in place.
 */
export function runHookSafely(
  state: HookRuntimeState,
  hook: string,
  logger: { error(message: string): void },
  fn: () => void,
): boolean {
  try {
    fn();
    return true;
  } catch (error) {
    const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
    state.failures.push({ hook, message });
    if (state.failures.length > 20) state.failures.shift();
    logger.error(
      `[vehicle-editor] ${hook} failed; the mod runs in degraded mode (server startup continues, previous client pack artifacts kept): ${message}`,
    );
    return false;
  }
}

export default {
  setup(ctx: ServerModContextView) {
    const inspector = new VehicleBlkInspector(ctx.gameFolder);
    let store: VehicleEditorStore = readStore(ctx.storage);
    let economyVehicles: Record<string, VehicleEconomyView> | undefined;
    let indexedList: IndexedVehicle[] = [];
    const indexedById = new Map<string, IndexedVehicle>();
    let countries: string[] = [];
    let unitClasses: string[] = [];
    let maxRank = 9;
    let lastPatchStats: PatchSyncStats = { wpcostOps: 0, acesFiles: 0, privateWeapons: 0, aiClones: 0 };
    const hookState = createHookRuntimeState();
    // Record AI stock clones that already existed on disk at startup (i.e. already packed by launcher)
    // and which vehicles had aces edits packed into the running client so reverting/switching profiles
    // mid-session never exposes already-packed modified client BLKs to AI before restart.
    const bootReadyAiClones = scanBootReadyAiClones(ctx.modDir);
    const bootModifiedAcesIds = new Set<string>();
    for (const [vehId, ov] of Object.entries(store.vehicles)) {
      const hasAcesEdits = ov.aces.length > 0
        || (ov.acesRawTexts !== undefined && Object.keys(ov.acesRawTexts).length > 0)
        || (ov.infantryGun !== undefined && (ov.infantryGun.gunOps.length > 0 || ov.infantryGun.bulletOps.length > 0));
      if (hasAcesEdits && bootReadyAiClones.has(vehId.toLowerCase())) {
        bootModifiedAcesIds.add(vehId);
      }
    }
    let gameParamDefaults: Record<string, number> | undefined;
    let combinedLangCache: CombinedLangData | undefined;

    const getCombinedLang = (): CombinedLangData => {
      if (!combinedLangCache) combinedLangCache = loadLocalizationFromLang(ctx.gameFolder);
      return combinedLangCache;
    };
    const getWeaponLangMap = (): Map<string, WeaponLangEntry> => getCombinedLang().weapons;

    const rebuildCatalogIndex = (
      rawVehicles: readonly CatalogueVehicleView[],
      rawEconomy: BattleEconomyDatasetView,
      rawNames: Readonly<Record<string, LocalizedName>>,
      repairRules?: RepairRulesView,
    ): void => {
      economyVehicles = rawEconomy.vehicles;
      indexedById.clear();
      indexedList = [];
      const countrySet = new Set<string>();
      const classSet = new Set<string>();

      const langMap = getCombinedLang().units;

      for (const veh of rawVehicles) {
        if (!veh || typeof veh.name !== 'string' || !veh.name) continue;
        const localized = rawNames[veh.name];
        const langEntry = langMap.get(veh.name);
        const nameEn = cleanLocalizedName(localized?.en) || langEntry?.shopEn || veh.name;
        const rawZhClean = cleanLocalizedName(localized?.zh);
        const nameZh = (rawZhClean && rawZhClean !== veh.name) ? rawZhClean : (langEntry?.shopZh || nameEn);
        const econ = economyVehicles?.[veh.name];
        const rep = repairRules?.vehicle(veh.name);
        const currentValues = extractCurrentValues(veh, econ, rep);

        const searchParts = new Set<string>([veh.name, nameEn, nameZh]);
        if (langEntry) {
          for (const alias of langEntry.aliases) searchParts.add(alias);
        }
        const combined = [...searchParts].join(' ');
        const searchText = cleanLocalizedName(combined).toLowerCase();
        const searchCompact = [...searchParts].map((s) => compactSearchKey(s)).join('|');

        const item: IndexedVehicle = {
          id: veh.name,
          nameEn,
          nameZh,
          searchText,
          searchCompact,
          country: veh.country || 'unknown',
          unitClass: veh.unitClass || 'unknown',
          inTechTree: veh.inTechTree,
          premiumPack: veh.premiumPack,
          gift: veh.gift,
          event: veh.event,
          ...(veh.requires ? { requires: veh.requires } : {}),
          catalogueRef: veh,
          currentValues,
        };
        indexedById.set(veh.name, item);
        indexedList.push(item);
        if (item.country) countrySet.add(item.country);
        if (item.unitClass) classSet.add(item.unitClass);
      }

      indexedList.sort((a, b) => a.country.localeCompare(b.country) || a.currentValues.rank - b.currentValues.rank || a.nameEn.localeCompare(b.nameEn));
      countries = [...countrySet].sort();
      unitClasses = [...classSet].sort();
      let detectedMaxRank = 9;
      for (const item of indexedList) {
        if (item.currentValues.rank > detectedMaxRank) detectedMaxRank = item.currentValues.rank;
      }
      maxRank = detectedMaxRank;
    };

    const getBaselineValues = (item: IndexedVehicle): Record<string, number> => {
      const stockWpcost = inspector.readStockWpcostSummary(item.id, WPCOST_FIELD_NAME_SET);
      const savedBase = store.baselines[item.id];
      if (stockWpcost) {
        return { ...item.currentValues, ...(savedBase ?? {}), ...stockWpcost };
      }
      return savedBase ? { ...item.currentValues, ...savedBase } : { ...item.currentValues };
    };

    const getEffectiveValues = (item: IndexedVehicle): Record<string, number> => {
      const base = getBaselineValues(item);
      const entry = store.vehicles[item.id];
      if (!entry) return base;
      const fromRawText = entry.wpcostRawText ? extractWpcostFieldsFromRawText(entry.wpcostRawText) : undefined;
      const fromRawOps = extractWpcostFieldsFromRawOps(entry.wpcostRaw);
      return { ...base, ...(fromRawText ?? {}), ...entry.wpcost, ...fromRawOps };
    };

    const syncAndReport = (): PatchSyncStats => {
      const stats = syncClientBlkPatches(ctx.modDir, store, new Set(indexedById.keys()), inspector, getWeaponLangMap(), getCombinedLang());
      lastPatchStats = stats;
      for (const warning of stats.warnings ?? []) ctx.logger.warn(`[vehicle-editor] ${warning}`);
      return stats;
    };

    const persistAndSync = (): PatchSyncStats => {
      if (!Object.hasOwn(store.profiles, store.activeProfile)) {
        store.profiles[store.activeProfile] = { name: store.activeProfile, updatedAt: new Date().toISOString(), vehicles: {}, globals: {} };
      }
      store.profiles[store.activeProfile]!.vehicles = cloneVehiclesRecord(store.vehicles);
      store.profiles[store.activeProfile]!.globals = cloneGlobalsRecord(store.globals);
      store.profiles[store.activeProfile]!.updatedAt = new Date().toISOString();
      const stats = syncAndReport();
      ctx.storage.shared().write(store);
      return stats;
    };

    const reapplyAllLiveOverrides = (): void => {
      for (const item of indexedList) {
        const eff = getEffectiveValues(item);
        applyOverridesToCatalogueEntry(item.catalogueRef, eff);
        applyOverridesToLiveEconomy(economyVehicles, item.id, eff);
      }
    };

    const handleDatasetsLoaded = (datasets: {
      readonly vehicles: unknown[];
      readonly battleEconomy: Record<string, unknown>;
      readonly unitNames: Record<string, unknown>;
    }): void => {
      const rawVehicles = (Array.isArray(datasets.vehicles) ? datasets.vehicles : []) as CatalogueVehicleView[];
      const rawEconomy = (datasets.battleEconomy ?? {}) as BattleEconomyDatasetView;
      const rawNames = (datasets.unitNames ?? {}) as Readonly<Record<string, LocalizedName>>;

      for (const veh of rawVehicles) {
        const entry = store.vehicles[veh.name];
        if (!entry) continue;
        const merged = {
          ...(entry.wpcostRawText ? extractWpcostFieldsFromRawText(entry.wpcostRawText) : {}),
          ...entry.wpcost,
          ...extractWpcostFieldsFromRawOps(entry.wpcostRaw),
        };
        if (Object.keys(merged).length === 0) continue;
        applyOverridesToCatalogueEntry(veh, merged);
        applyOverridesToLiveEconomy(rawEconomy.vehicles, veh.name, merged);
      }

      rebuildCatalogIndex(rawVehicles, rawEconomy, rawNames);
      ctx.logger.info(`indexed ${indexedList.length} vehicles (${Object.keys(store.vehicles).length} customized)`);
    };

    ctx.hooks.onDatasetsLoaded((datasets) => {
      runHookSafely(hookState, 'onDatasetsLoaded', ctx.logger, () => handleDatasetsLoaded(datasets));
    });

    const handleCataloguesReady = (catalogues: { readonly repair: unknown; readonly battleMatchmaker?: unknown }): void => {
      if (isRepairRules(catalogues.repair)) {
        for (const item of indexedList) {
          const rep = catalogues.repair.vehicle(item.id);
          if (!rep) continue;
          item.currentValues.repairCostArcade = rep.cost.Arcade;
          item.currentValues.repairCostHistorical = rep.cost.Historical;
          item.currentValues.repairCostSimulation = rep.cost.Simulation;
          item.currentValues.freeRepairs = rep.freeRepairs;
        }
      }

      // Wrap BattleMatchmaker.enqueue to isolate AI bots from both BR edits and aces physics/weapon edits
      const mm = catalogues.battleMatchmaker as { enqueue?: (...args: unknown[]) => unknown; __wtoVeWrapped?: boolean } | undefined;
      if (mm && typeof mm.enqueue === 'function' && !mm.__wtoVeWrapped) {
        const origEnqueue = mm.enqueue.bind(mm);
        mm.enqueue = (...args: unknown[]) => {
          const outcome = origEnqueue(...args) as {
            ok?: boolean;
            launch?: {
              difficulty?: string;
              minMrank?: number;
              maxMrank?: number;
              useTankBots?: boolean;
              customBots?: CustomBotsPoolView;
            };
          } | undefined;
          if (
            store.settings.excludeModifiedFromAi !== false
            && outcome?.ok
            && outcome.launch?.customBots
          ) {
            let nextPool: CustomBotsPoolView = outcome.launch.customBots;
            let changed = false;

            // Step A (BR isolation): exclude vehicles pulled into this match's BR window ONLY because the player changed their BR
            const minM = outcome.launch.minMrank;
            const maxM = outcome.launch.maxMrank;
            if (typeof minM === 'number' && typeof maxM === 'number') {
              const diff = String(outcome.launch.difficulty ?? 'realistic').toLowerCase();
              const isTankMode = Boolean(outcome.launch.useTankBots);
              const brOutOfWindowIds = new Set<string>();
              for (const [vehId, ov] of Object.entries(store.vehicles)) {
                const wp = {
                  ...(ov.wpcostRawText ? extractWpcostFieldsFromRawText(ov.wpcostRawText) : {}),
                  ...ov.wpcost,
                  ...extractWpcostFieldsFromRawOps(ov.wpcostRaw),
                };
                const hasBrEdit = wp.economicRank !== undefined
                  || wp.economicRankArcade !== undefined
                  || wp.economicRankHistorical !== undefined
                  || wp.economicRankSimulation !== undefined
                  || wp.economicRankTankHistorical !== undefined
                  || wp.economicRankTankSimulation !== undefined;
                if (!hasBrEdit) continue;
                const item = indexedById.get(vehId);
                if (!item) continue;
                const base = getBaselineValues(item);
                let stockMrank: number | undefined;
                if (diff === 'arcade') {
                  stockMrank = base.economicRankArcade ?? base.economicRank;
                } else if (diff === 'simulator' || diff === 'hardcore') {
                  stockMrank = (isTankMode && base.economicRankTankSimulation !== undefined)
                    ? base.economicRankTankSimulation
                    : (base.economicRankSimulation ?? base.economicRank);
                } else {
                  stockMrank = (isTankMode && base.economicRankTankHistorical !== undefined)
                    ? base.economicRankTankHistorical
                    : (base.economicRankHistorical ?? base.economicRank);
                }
                if (typeof stockMrank === 'number' && (stockMrank < minM || stockMrank > maxM)) {
                  brOutOfWindowIds.add(vehId);
                }
              }
              if (brOutOfWindowIds.size > 0) {
                const filtered = filterCustomBotsForAiIsolation(nextPool, brOutOfWindowIds);
                if (filtered.excludedCount > 0) {
                  nextPool = filtered.pool;
                  changed = true;
                  ctx.logger.info(`AI BR isolation: excluded ${filtered.excludedCount} bot entries whose stock BR is outside [${minM}, ${maxM}]`);
                }
              }
            }

            // Step B (Physics/weapon isolation): redirect aces-modified vehicles (table, raw BLK, or
            // packed at boot before a mid-session reset/profile switch) to stock __wto_ai clones
            const activeReadyClones = new Set<string>(bootModifiedAcesIds);
            for (const [vehId, ov] of Object.entries(store.vehicles)) {
              const hasAcesEdits = ov.aces.length > 0
                || (ov.acesRawTexts !== undefined && Object.keys(ov.acesRawTexts).length > 0)
                || (ov.infantryGun !== undefined && (ov.infantryGun.gunOps.length > 0 || ov.infantryGun.bulletOps.length > 0));
              if (hasAcesEdits && bootReadyAiClones.has(vehId.toLowerCase())) activeReadyClones.add(vehId);
            }
            if (activeReadyClones.size > 0) {
              const redirected = redirectCustomBotsToStockAiClones(nextPool, activeReadyClones);
              if (redirected.redirectedCount > 0) {
                nextPool = redirected.pool;
                changed = true;
                ctx.logger.info(`AI stock-clone isolation: redirected ${redirected.redirectedCount} bot entries to stock __wto_ai clones`);
              }
            }

            if (changed) {
              outcome.launch = { ...outcome.launch, customBots: nextPool };
            }
          }
          return outcome;
        };
        mm.__wtoVeWrapped = true;
      }

      const stats = syncAndReport();
      ctx.logger.info(`synced client BLK patches: ${stats.wpcostOps} wpcost ops, ${stats.acesFiles} aces files, ${stats.privateWeapons} private weapons, ${stats.aiClones} AI stock clones, ${stats.infantryGuns ?? 0} infantry gun templates${stats.skipped ? ' (skipped: stock packs unreadable)' : ''}`);
    };

    ctx.hooks.onCataloguesReady((catalogues) => {
      runHookSafely(hookState, 'onCataloguesReady', ctx.logger, () => handleCataloguesReady(catalogues));
    });

    ctx.hooks.onServerListening(({ port }) => {
      ctx.logger.info(`Vehicle Parameter Editor panel ready at http://127.0.0.1:${port}/mods/jiabailisan.vehicle-editor/panel`);
    });

    ctx.routes.matching.register('wto_mod.vehicle_editor.status', () => ({
      ok: true,
      panelUrl: `http://127.0.0.1:${ctx.port}/mods/jiabailisan.vehicle-editor/panel`,
      totalVehicles: indexedList.length,
      modifiedVehicles: Object.keys(store.vehicles).length,
      wpcostOps: lastPatchStats.wpcostOps,
      acesFiles: lastPatchStats.acesFiles,
      privateWeapons: lastPatchStats.privateWeapons,
      infantryGuns: lastPatchStats.infantryGuns ?? 0,
      privateWeaponsEnabled: store.settings.privateWeapons,
      excludeModifiedFromAi: store.settings.excludeModifiedFromAi,
      packPatchSkipped: lastPatchStats.skipped === true,
      patchWarnings: lastPatchStats.warnings ?? [],
      degradedHooks: hookState.failures.map((failure) => failure.hook),
    }));

    let cachedAssets: Record<string, { contentType: string; body: string; version: string }> | null = null;
    let cachedAssetVersions: Record<string, string> | null = null;
    const getAssets = () => {
      if (!cachedAssets) {
        // Read every asset once: the `?v=` hash is computed from the very bytes that are served,
        // so a frontend change invalidates itself instead of relying on a hand-bumped version.
        const bodies = renderPanelAssets();
        const versions = panelAssetVersions(bodies);
        cachedAssetVersions = versions;
        cachedAssets = {
          '/panel.css': { contentType: 'text/css; charset=utf-8', body: bodies['panel.css'], version: versions.CSS },
          '/i18n.js': { contentType: 'application/javascript; charset=utf-8', body: bodies['i18n.js'], version: versions.I18N },
          '/tuning.js': { contentType: 'application/javascript; charset=utf-8', body: bodies['tuning.js'], version: versions.TUNING },
          '/app.js': { contentType: 'application/javascript; charset=utf-8', body: bodies['app.js'], version: versions.APP },
        };
      }
      return cachedAssets;
    };

    const getAssetVersions = (): Record<string, string> => {
      getAssets();
      return cachedAssetVersions ?? panelAssetVersions();
    };

    const PANEL_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'";

    ctx.routes.http.register('/panel', () => ({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      headers: {
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'content-security-policy': PANEL_CSP,
      },
      body: renderPanelHtml(getAssetVersions()),
    }));

    ctx.routes.http.register('/assets/*', (req) => {
      const assetPath = req.path.replace(/^\/mods\/[^/]+\/assets/, '');
      const assets = getAssets();
      const asset = Object.hasOwn(assets, assetPath) ? assets[assetPath] : undefined;
      if (!asset) {
        return {
          status: 404,
          contentType: 'text/plain; charset=utf-8',
          headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
          body: 'Not Found',
        };
      }
      const versionMatched = Boolean(asset.version && req.query.v === asset.version);
      return {
        status: 200,
        contentType: asset.contentType,
        // Only emit immutable long-term caching when the request carries the exact current content hash.
        headers: {
          'cache-control': versionMatched ? 'public, max-age=31536000, immutable' : 'no-cache',
          'x-content-type-options': 'nosniff',
        },
        body: asset.body,
      };
    });

    // Serialize all mutating POST handlers so async /api/batch yields cannot race with
    // concurrent saves, resets, profile switches, or disk patch cleanup. Also snapshot `store`
    // before mutating so a failed disk sync rolls back in-memory state and live catalogue overrides.
    let writeLockChain: Promise<void> = Promise.resolve();
    const withWriteLock = async <T>(fn: () => T | Promise<T>): Promise<T> => {
      const prev = writeLockChain;
      let release!: () => void;
      writeLockChain = new Promise<void>((resolve) => { release = resolve; });
      await prev;
      const storeSnapshot = JSON.stringify(store);
      try {
        return await fn();
      } catch (err) {
        try {
          store = JSON.parse(storeSnapshot) as VehicleEditorStore;
          reapplyAllLiveOverrides();
        } catch {
          // Best-effort rollback
        }
        throw err;
      } finally {
        release();
      }
    };

    const VALID_BATCH_ACTIONS = new Set([
      'resetFiltered',
      'freeRepair',
      'cheapBuy',
      'rewardMul',
      'turretSpeedMul',
      'fireRateMul',
      'bulletsMul',
      'powerMul',
    ]);

    const handleApiRequest = async (req: ModHttpRequestView, apiPath: string): Promise<ModHttpResponseView> => {

      // GET /api/vehicles
      if (req.method === 'GET' && apiPath === '/vehicles') {
        const q = (req.query.q ?? '').trim().toLowerCase();
        const country = (req.query.country ?? '').trim();
        const unitClass = (req.query.unitClass ?? '').trim();
        const rankFilter = req.query.rank ? Number(req.query.rank) : 0;
        const minBr = req.query.minBr ? Number(req.query.minBr) : 0;
        const maxBr = req.query.maxBr ? Number(req.query.maxBr) : 0;
        const sortBy = (req.query.sort ?? 'default').trim();
        const onlyModified = req.query.onlyModified === '1' || req.query.onlyModified === 'true';
        const limit = Math.min(200, Math.max(10, Number(req.query.limit) || 80));
        const offset = Math.max(0, Number(req.query.offset) || 0);

        const matched: Array<Record<string, unknown>> = [];
        for (const item of indexedList) {
          const entry = store.vehicles[item.id];
          const isModified = Boolean(entry);
          if (onlyModified && !isModified) continue;
          if (country && item.country !== country) continue;
          if (unitClass && item.unitClass !== unitClass) continue;
          const eff = getEffectiveValues(item);
          if (rankFilter > 0 && eff.rank !== rankFilter) continue;
          const brRb = mrankToBrNumber(eff.economicRankHistorical ?? 0);
          if (Number.isFinite(minBr) && minBr > 0 && brRb + 1e-6 < minBr) continue;
          if (Number.isFinite(maxBr) && maxBr > 0 && brRb - 1e-6 > maxBr) continue;
          if (q) {
            const tokens = cleanLocalizedName(q).toLowerCase().split(/\s+/).filter(Boolean);
            let hit = true;
            for (const tk of tokens) {
              const tkCompact = compactSearchKey(tk);
              const matchedTk = item.searchText.includes(tk)
                || (tkCompact.length > 0 && item.searchCompact.includes(tkCompact));
              if (!matchedTk) {
                hit = false;
                break;
              }
            }
            if (!hit) continue;
          }
          matched.push({
            id: item.id,
            nameEn: item.nameEn,
            nameZh: item.nameZh,
            country: item.country,
            unitClass: item.unitClass,
            rank: eff.rank,
            economicRankArcade: eff.economicRankArcade,
            economicRankHistorical: eff.economicRankHistorical,
            economicRankSimulation: eff.economicRankSimulation,
            reqExp: eff.reqExp,
            value: eff.value,
            costGold: eff.costGold,
            modified: isModified,
            overrideCount: entry
              ? Object.keys(entry.wpcost).length
                + entry.wpcostRaw.length
                + (entry.wpcostRawText ? 1 : 0)
                + entry.aces.reduce((acc, p) => acc + p.ops.length, 0)
                + (entry.acesRawTexts ? Object.keys(entry.acesRawTexts).length : 0)
                // Per-unit gun/bullet edits are stored outside the aces patches but are still edits.
                + (entry.infantryGun ? entry.infantryGun.gunOps.length + entry.infantryGun.bulletOps.length : 0)
              : 0,
          });
        }

        if (sortBy === 'brAsc') {
          matched.sort((a, b) => Number(a.economicRankHistorical ?? 0) - Number(b.economicRankHistorical ?? 0) || String(a.nameEn).localeCompare(String(b.nameEn)));
        } else if (sortBy === 'brDesc') {
          matched.sort((a, b) => Number(b.economicRankHistorical ?? 0) - Number(a.economicRankHistorical ?? 0) || String(a.nameEn).localeCompare(String(b.nameEn)));
        } else if (sortBy === 'modFirst') {
          matched.sort((a, b) => Number(b.overrideCount ?? 0) - Number(a.overrideCount ?? 0) || String(a.nameEn).localeCompare(String(b.nameEn)));
        }

        const activeProf = Object.hasOwn(store.profiles, store.activeProfile) ? store.profiles[store.activeProfile] : undefined;
        return jsonResponse({
          ok: true,
          total: matched.length,
          totalVehicles: indexedList.length,
          modifiedVehicles: Object.keys(store.vehicles).length,
          modifiedGlobals: Object.keys(store.globals ?? {}).length,
          activeProfile: store.activeProfile,
          activeProfileName: activeProf?.name ?? store.activeProfile,
          patchStats: lastPatchStats,
          degraded: hookState.failures.length > 0,
          settings: store.settings,
          countries,
          unitClasses,
          maxRank,
          items: matched.slice(offset, offset + limit),
        });
      }

      // GET /api/vehicle?id=<vehicleId>
      if (req.method === 'GET' && apiPath === '/vehicle') {
        const id = (req.query.id ?? '').trim();
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);
        const saved = store.vehicles[id];
        const discoveredBlks = collectVehicleAcesBlks(inspector, id, saved);
        const defaultAcesTarget = discoveredBlks[0] ?? suggestAcesTargetBlk(item.id, item.unitClass);
        return jsonResponse({
          ok: true,
          vehicle: {
            id: item.id,
            nameEn: item.nameEn,
            nameZh: item.nameZh,
            country: item.country,
            unitClass: item.unitClass,
            inTechTree: item.inTechTree,
            premiumPack: item.premiumPack,
            gift: item.gift,
            event: item.event,
            requires: item.requires ?? '',
            defaultAcesTarget,
            availableAcesBlks: discoveredBlks,
            base: getBaselineValues(item),
            effective: getEffectiveValues(item),
            overrides: saved?.wpcost ?? {},
            wpcostRawOps: saved?.wpcostRaw ?? [],
            wpcostRawText: saved?.wpcostRawText ?? null,
            acesPatches: saved?.aces ?? [],
            acesRawTexts: saved?.acesRawTexts ?? {},
            infantryGun: saved?.infantryGun ?? null,
          },
        });
      }

      // GET /api/blk/aces?id=<vehicleId>&path=<optionalBlkPath>
      if (req.method === 'GET' && apiPath === '/blk/aces') {
        const id = (req.query.id ?? '').trim();
        const requestedPath = (req.query.path ?? '').trim();
        const saved = id ? store.vehicles[id] : undefined;
        const availableBlks = id ? collectVehicleAcesBlks(inspector, id, saved) : [];
        const targetPath = requestedPath
          ? sanitizeTargetBlkPath(requestedPath)
          : availableBlks[0];
        if (!targetPath) {
          return jsonResponse({
            ok: false,
            availableBlks,
            error: 'NO_ACES_BLK_FOUND',
          });
        }
        const inspected = inspector.inspectAcesBlk(targetPath);
        return jsonResponse({
          ...inspected,
          availableBlks,
        });
      }

      // GET /api/blk/infantry-gun?id=<vehicleId>
      // Per-unit infantry weapon isolation: resolves unit BLK -> unit template -> gun template ->
      // bullet BLK from real stock data and returns only the fields the unit page may edit.
      if (req.method === 'GET' && apiPath === '/blk/infantry-gun') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        const resolution = inspector.resolveInfantryWeapon(id);
        if (!resolution.ok) {
          return jsonResponse({ ok: false, error: resolution.error || 'INFANTRY_NOT_RESOLVED', resolution });
        }
        const gunInspect = inspector.inspectTemplateBlock(
          resolution.gunTemplateFile ?? 'templates/inf/weapons.blk',
          resolution.gunTemplate ?? '',
        );
        const bulletInspect = resolution.bulletBlk ? inspector.inspectAcesBlk(resolution.bulletBlk) : null;
        const gun = gunInspect.ok
          ? { ...gunInspect, params: filterInfantryGunParams(gunInspect.params) }
          : gunInspect;
        const bullet = bulletInspect && bulletInspect.ok
          ? { ...bulletInspect, params: filterInfantryBulletParams(bulletInspect.params) }
          : bulletInspect;
        return jsonResponse({
          ok: true,
          id,
          resolution,
          gun,
          bullet,
          saved: store.vehicles[id]?.infantryGun ?? null,
          privateWeaponsEnabled: store.settings.privateWeapons,
          excludeModifiedFromAi: store.settings.excludeModifiedFromAi,
        });
      }
      // GET /api/blk/common?id=<vehicleId>
      if (req.method === 'GET' && apiPath === '/blk/common') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        gameParamDefaults ??= inspector.readGameParams(['defaultHullWaterCoeff']);
        return jsonResponse({ ...inspector.inspectVehicleBundle(id), gameDefaults: gameParamDefaults });
      }

      // GET /api/blk/wpcost?id=<vehicleId>
      if (req.method === 'GET' && apiPath === '/blk/wpcost') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        return jsonResponse(inspector.inspectWpcostVehicle(id));
      }

      // GET /api/blk/aces-raw?id=<vehicleId>&path=<blkPath>
      if (req.method === 'GET' && apiPath === '/blk/aces-raw') {
        const id = (req.query.id ?? '').trim();
        const requestedPath = sanitizeTargetBlkPath(req.query.path ?? '');
        if (!requestedPath) return jsonResponse({ ok: false, error: 'MISSING_PATH' }, 400);
        const savedRaw = id ? store.vehicles[id]?.acesRawTexts?.[requestedPath] : undefined;
        if (typeof savedRaw === 'string' && savedRaw.length > 0) {
          return jsonResponse({
            ok: true,
            blkPath: requestedPath,
            source: 'saved-raw',
            hasSavedRaw: true,
            isOriginalText: true,
            text: savedRaw,
          });
        }
        const stockRes = inspector.readStockAcesBlkRawText(requestedPath);
        if (!stockRes.ok) return jsonResponse(stockRes, 404);
        return jsonResponse({
          ok: true,
          blkPath: stockRes.blkPath,
          source: stockRes.source,
          hasSavedRaw: false,
          isOriginalText: stockRes.isOriginalText,
          text: stockRes.text,
        });
      }

      // GET /api/blk/wpcost-raw?id=<vehicleId>
      if (req.method === 'GET' && apiPath === '/blk/wpcost-raw') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        const savedRaw = store.vehicles[id]?.wpcostRawText;
        if (typeof savedRaw === 'string' && savedRaw.length > 0) {
          return jsonResponse({
            ok: true,
            vehicleId: id,
            source: 'saved-raw',
            hasSavedRaw: true,
            text: savedRaw,
          });
        }
        const stockRes = inspector.readStockWpcostVehicleRawText(id);
        if (!stockRes.ok) return jsonResponse(stockRes, 404);
        return jsonResponse({
          ok: true,
          vehicleId: id,
          source: stockRes.source,
          hasSavedRaw: false,
          text: stockRes.text,
        });
      }

      // POST /api/blk/validate
      if (req.method === 'POST' && apiPath === '/blk/validate') {
        const payload = parseJsonBody(req.body);
        if (!payload || typeof payload.text !== 'string') {
          return jsonResponse({ ok: false, error: 'MISSING_TEXT' }, 400);
        }
        try {
          const parsed = parseBlkText(payload.text);
          return jsonResponse({
            ok: true,
            paramsCount: parsed.params.length,
            blocksCount: parsed.blocks.length,
          });
        } catch (err) {
          return jsonResponse({
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }

      // POST /api/blk/parse-preview (parse raw BLK text into table-compatible params/blockPaths for live table preview)
      if (req.method === 'POST' && apiPath === '/blk/parse-preview') {
        const payload = parseJsonBody(req.body);
        if (!payload || typeof payload.text !== 'string') {
          return jsonResponse({ ok: false, error: 'MISSING_TEXT' }, 400);
        }
        try {
          const parsed = parseBlkText(payload.text);
          const { params, blockPaths } = flattenBlkBlock(parsed);
          return jsonResponse({
            ok: true,
            blockPaths,
            params,
          });
        } catch (err) {
          return jsonResponse({
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }

      // POST /api/vehicle
      if (req.method === 'POST' && apiPath === '/vehicle') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        const id = typeof payload.id === 'string' ? payload.id.trim() : '';
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);

        const baseline = getBaselineValues(item);
        if (!store.baselines[id]) {
          store.baselines[id] = { ...baseline };
        }

        const rawOverrides = sanitizeWpcostOverrides(payload.overrides);
        const cleanedWpcost: Record<string, number> = {};
        for (const [key, val] of Object.entries(rawOverrides)) {
          if (baseline[key] === undefined || Math.abs(baseline[key]! - val) > 1e-6) {
            cleanedWpcost[key] = val;
          }
        }
        const cleanedWpcostRaw = sanitizeGenericBlkOps(payload.wpcostRawOps);
        const cleanedAces = sanitizeAcesPatches(payload.acesPatches);
        for (const patch of cleanedAces) {
          if (inspector.hasAcesBlk(patch.targetBlk) === false) {
            return jsonResponse({ ok: false, error: 'TARGET_BLK_NOT_FOUND', targetBlk: patch.targetBlk }, 400);
          }
        }
        const rawWpcostText = typeof payload.wpcostRawText === 'string' && payload.wpcostRawText.length > 0
          ? payload.wpcostRawText
          : undefined;
        if (rawWpcostText !== undefined) {
          try {
            parseBlkText(rawWpcostText);
          } catch (err) {
            return jsonResponse({
              ok: false,
              error: `WPCOST_RAW_SYNTAX_ERROR: ${err instanceof Error ? err.message : String(err)}`,
            }, 400);
          }
        }
        const cleanedAcesRawTexts = sanitizeAcesRawTexts(payload.acesRawTexts);
        if (cleanedAcesRawTexts) {
          for (const [targetBlk, rawText] of Object.entries(cleanedAcesRawTexts)) {
            if (inspector.hasAcesBlk(targetBlk) === false) {
              return jsonResponse({ ok: false, error: 'TARGET_BLK_NOT_FOUND', targetBlk }, 400);
            }
            try {
              parseBlkText(rawText);
            } catch (err) {
              return jsonResponse({
                ok: false,
                error: `ACES_RAW_SYNTAX_ERROR (${targetBlk}): ${err instanceof Error ? err.message : String(err)}`,
              }, 400);
            }
          }
        }

        // infantryGun: undefined keeps the saved edit (a panel tab that never opened it must not
        // wipe it), null clears it, an object replaces it after validation against the stock chain.
        const previousInfantryGun = store.vehicles[id]?.infantryGun;
        let nextInfantryGun: StoredInfantryGunEdit | undefined;
        if (payload.infantryGun === undefined) {
          nextInfantryGun = previousInfantryGun;
        } else if (payload.infantryGun === null) {
          nextInfantryGun = undefined;
        } else {
          const cleanedInfantryGun = sanitizeInfantryGunEdit(payload.infantryGun);
          if (!cleanedInfantryGun) {
            return jsonResponse({ ok: false, error: 'INVALID_INFANTRY_GUN' }, 400);
          }
          const resolved = inspector.resolveInfantryWeapon(id);
          if (!resolved.ok || resolved.unitTemplate !== cleanedInfantryGun.unitTemplate
            || resolved.gunTemplate !== cleanedInfantryGun.gunTemplate) {
            return jsonResponse({ ok: false, error: 'INFANTRY_GUN_TEMPLATE_MISMATCH', resolved }, 400);
          }
          if (cleanedInfantryGun.bulletBlk !== undefined && resolved.bulletBlk !== undefined
            && cleanedInfantryGun.bulletBlk.toLowerCase() !== resolved.bulletBlk.toLowerCase()) {
            return jsonResponse({ ok: false, error: 'INFANTRY_BULLET_MISMATCH', resolved }, 400);
          }
          nextInfantryGun = cleanedInfantryGun;
        }

        const nextEntry: StoredVehicleOverrides = {
          wpcost: cleanedWpcost,
          wpcostRaw: cleanedWpcostRaw,
          aces: cleanedAces,
          ...(rawWpcostText !== undefined ? { wpcostRawText: rawWpcostText } : {}),
          ...(cleanedAcesRawTexts !== undefined ? { acesRawTexts: cleanedAcesRawTexts } : {}),
          ...(nextInfantryGun !== undefined ? { infantryGun: nextInfantryGun } : {}),
        };
        if (!hasAnyVehicleOverride(nextEntry)) {
          delete store.vehicles[id];
        } else {
          store.vehicles[id] = nextEntry;
        }

        const effective = getEffectiveValues(item);
        applyOverridesToCatalogueEntry(item.catalogueRef, effective);
        applyOverridesToLiveEconomy(economyVehicles, id, effective);

        const stats = persistAndSync();
        ctx.logger.info(
          `saved overrides for ${id}: ${Object.keys(cleanedWpcost).length} wpcost, ${cleanedWpcostRaw.length} wpcostRaw, ${cleanedAces.length} aces files${rawWpcostText ? ', wpcostRawText' : ''}${cleanedAcesRawTexts ? `, ${Object.keys(cleanedAcesRawTexts).length} raw BLK files` : ''}`,
        );

        return jsonResponse({
          ok: true,
          id,
          base: baseline,
          effective,
          overrides: cleanedWpcost,
          wpcostRawOps: cleanedWpcostRaw,
          wpcostRawText: rawWpcostText ?? null,
          acesPatches: cleanedAces,
          acesRawTexts: cleanedAcesRawTexts ?? {},
          infantryGun: nextInfantryGun ?? null,
          patchStats: stats,
        });
      }

      // POST /api/vehicle/reset
      if (req.method === 'POST' && apiPath === '/vehicle/reset') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);

        if (payload.all === true) {
          for (const vehId of Object.keys(store.vehicles)) {
            const item = indexedById.get(vehId);
            if (!item) continue;
            const baseline = getBaselineValues(item);
            applyOverridesToCatalogueEntry(item.catalogueRef, baseline);
            applyOverridesToLiveEconomy(economyVehicles, vehId, baseline);
          }
          // Reset ONLY the active profile's vehicle overrides; preserve saved profiles, global overrides, baselines, and settings.
          store.vehicles = {};
          const stats = persistAndSync();
          ctx.logger.info(`reset all vehicle parameter overrides for active profile "${store.activeProfile}" to default`);
          return jsonResponse({ ok: true, resetAll: true, patchStats: stats });
        }

        const id = typeof payload.id === 'string' ? payload.id.trim() : '';
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);

        const baseline = getBaselineValues(item);
        delete store.vehicles[id];
        applyOverridesToCatalogueEntry(item.catalogueRef, baseline);
        applyOverridesToLiveEconomy(economyVehicles, id, baseline);

        const stats = persistAndSync();
        ctx.logger.info(`reset overrides for ${id}`);
        return jsonResponse({
          ok: true,
          id,
          base: baseline,
          effective: baseline,
          overrides: {},
          wpcostRawOps: [],
          wpcostRawText: null,
          acesPatches: [],
          acesRawTexts: {},
          infantryGun: null,
          patchStats: stats,
        });
      }

      // GET /api/vehicle/export?id=<vehicleId> (single-vehicle shareable config)
      if (req.method === 'GET' && apiPath === '/vehicle/export') {
        const id = (req.query.id ?? '').trim();
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);
        const saved = store.vehicles[id] ?? { wpcost: {}, wpcostRaw: [], aces: [] };
        return jsonResponse({
          ok: true,
          scope: 'single-vehicle',
          exportedAt: new Date().toISOString(),
          modId: 'jiabailisan.vehicle-editor',
          version: 1,
          vehicleId: item.id,
          vehicleNameEn: item.nameEn,
          vehicleNameZh: item.nameZh,
          data: saved,
        });
      }

      // POST /api/vehicle/export/save (write single-vehicle share JSON to backups dir)
      if (req.method === 'POST' && apiPath === '/vehicle/export/save') {
        const payload = parseJsonBody(req.body);
        const id = typeof payload?.id === 'string' ? payload.id.trim() : '';
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);
        const saved = store.vehicles[id] ?? { wpcost: {}, wpcostRaw: [], aces: [] };
        const exportObj = {
          scope: 'single-vehicle',
          exportedAt: new Date().toISOString(),
          modId: 'jiabailisan.vehicle-editor',
          version: 1,
          vehicleId: item.id,
          vehicleNameEn: item.nameEn,
          vehicleNameZh: item.nameZh,
          data: saved,
        };
        const jsonText = `${JSON.stringify(exportObj, null, 2)}\n`;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const backupsDir = ctx.dataFolder
          ? join(ctx.dataFolder, 'mods-data', 'jiabailisan.vehicle-editor-backups')
          : join(ctx.modDir, 'backups');
        const safeId = item.id.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
        const fileName = `wto-vehicle-${safeId}-${stamp}.json`;
        const absPath = join(backupsDir, fileName);
        writeFileAtomicIfChanged(absPath, jsonText);
        ctx.logger.info(`exported single vehicle ${id} to ${absPath}`);
        return jsonResponse({ ok: true, filePath: absPath, fileName, vehicleId: item.id });
      }

      // POST /api/vehicle/copy (copy overrides from one vehicle to another with smart unit/FM BLK remapping)
      if (req.method === 'POST' && apiPath === '/vehicle/copy') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        const fromId = typeof payload.fromId === 'string' ? payload.fromId.trim() : '';
        const toId = typeof payload.toId === 'string' ? payload.toId.trim() : '';
        const includeWpcost = payload.includeWpcost !== false;
        const includeAces = payload.includeAces !== false;
        const fromItem = indexedById.get(fromId);
        const toItem = indexedById.get(toId);
        if (!fromItem || !toItem) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);
        if (fromId === toId) return jsonResponse({ ok: false, error: 'SAME_VEHICLE' }, 400);
        const src = store.vehicles[fromId];
        if (!src) return jsonResponse({ ok: false, error: 'NO_OVERRIDES_TO_COPY' }, 400);

        const existingDest = store.vehicles[toId] ?? { wpcost: {}, wpcostRaw: [], aces: [] };
        const srcWpcostFromRawText = includeWpcost && src.wpcostRawText
          ? extractWpcostFieldsFromRawText(src.wpcostRawText)
          : {};
        const nextWpcost = includeWpcost
          ? { ...existingDest.wpcost, ...srcWpcostFromRawText, ...src.wpcost }
          : { ...existingDest.wpcost };
        const nextWpcostRaw = includeWpcost
          ? sanitizeGenericBlkOps([...existingDest.wpcostRaw, ...src.wpcostRaw])
          : existingDest.wpcostRaw;

        let nextAces = [...existingDest.aces];
        let remappedFiles = 0;
        const toBlks = inspector.findVehicleAcesBlks(toId);
        const toBlkSet = new Set(toBlks.map((b) => b.toLowerCase()));
        // Also collect weapon BLKs already swapped onto destination (or newly mapped below)
        const registerSwappedBlks = (patches: readonly AcesPatchEntry[]): void => {
          for (const patch of patches) {
            for (const op of patch.ops) {
              if (op.name.toLowerCase() === 'blk' && op.type === 'string' && typeof op.value === 'string') {
                const norm = op.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
                if ((norm.startsWith('gamedata/weapons/') || norm.startsWith('gamedata/sensors/')) && norm.endsWith('.blk')) {
                  toBlkSet.add(norm);
                }
              }
            }
          }
        };
        registerSwappedBlks(existingDest.aces);
        if (includeAces && src.aces.length > 0) {
          const fromBlks = inspector.findVehicleAcesBlks(fromId);
          const findPrimary = (list: string[]) => findPrimaryUnitBlk(list)?.toLowerCase();
          const findFm = (list: string[]) => list.find((b) => b.toLowerCase().includes('/flightmodels/fm/'))?.toLowerCase();
          const fromPrimary = findPrimary(fromBlks);
          const toPrimary = findPrimary(toBlks);
          const fromFm = findFm(fromBlks);
          const toFm = findFm(toBlks);

          // First map primary unit & FM patches so any swapped weapons carried over become known on destination.
          const mappedUnitAndFm: AcesPatchEntry[] = [];
          const sharedCandidates: AcesPatchEntry[] = [];
          for (const patch of src.aces) {
            const tl = patch.targetBlk.toLowerCase();
            if (fromPrimary && tl === fromPrimary) {
              if (toPrimary && inspector.hasAcesBlk(toPrimary) !== false) {
                mappedUnitAndFm.push({ targetBlk: toPrimary, ops: JSON.parse(JSON.stringify(patch.ops)) as GenericBlkOpSpec[] });
                remappedFiles++;
              }
            } else if (fromFm && tl === fromFm) {
              if (toFm && inspector.hasAcesBlk(toFm) !== false) {
                mappedUnitAndFm.push({ targetBlk: toFm, ops: JSON.parse(JSON.stringify(patch.ops)) as GenericBlkOpSpec[] });
                remappedFiles++;
              }
            } else if (tl.startsWith('gamedata/weapons/') || tl.startsWith('gamedata/sensors/')) {
              sharedCandidates.push(patch);
            }
          }
          registerSwappedBlks(mappedUnitAndFm);
          const mappedPatches: AcesPatchEntry[] = [...mappedUnitAndFm];
          // Only carry weapon/sensor patches that destination actually mounts so private-weapon cloning
          // never falls back to patching an unmounted shared weapon globally.
          for (const patch of sharedCandidates) {
            const tl = patch.targetBlk.toLowerCase();
            if (toBlkSet.has(tl) && inspector.hasAcesBlk(tl) !== false) {
              mappedPatches.push({ targetBlk: tl, ops: JSON.parse(JSON.stringify(patch.ops)) as GenericBlkOpSpec[] });
              remappedFiles++;
            }
          }
          nextAces = sanitizeAcesPatches([...nextAces, ...mappedPatches]);
        }

        const toBase = getBaselineValues(toItem);
        if (!store.baselines[toId]) store.baselines[toId] = { ...toBase };
        const cleanedWpcost: Record<string, number> = {};
        for (const [k, v] of Object.entries(sanitizeWpcostOverrides(nextWpcost))) {
          if (toBase[k] === undefined || Math.abs(toBase[k]! - v) > 1e-6) cleanedWpcost[k] = v;
        }
        // Never overwrite destination vehicle's whole wpcostRawText with another vehicle's block
        // (its portable numeric summary fields were already merged into nextWpcost above);
        // aces raw files are only carried for weapon/sensor BLKs actually mounted on destination.
        const nextWpcostRawText = existingDest.wpcostRawText;
        let nextAcesRawTexts: Record<string, string> | undefined = existingDest.acesRawTexts ? { ...existingDest.acesRawTexts } : undefined;
        if (includeAces && src.acesRawTexts) {
          for (const [k, v] of Object.entries(src.acesRawTexts)) {
            const kl = k.toLowerCase();
            if (!kl.startsWith('gamedata/weapons/') && !kl.startsWith('gamedata/sensors/')) continue;
            if (!toBlkSet.has(kl) || inspector.hasAcesBlk(kl) === false) continue;
            nextAcesRawTexts = { ...(nextAcesRawTexts ?? {}), [kl]: v };
            remappedFiles++;
          }
        }
        // Carry per-unit infantryGun overrides when both soldiers share the same stock gun template.
        let nextInfantryGun = existingDest.infantryGun;
        if (includeAces && src.infantryGun) {
          const toInf = inspector.resolveInfantryWeapon(toId);
          if (toInf.ok && toInf.unitTemplate && toInf.gunTemplate && toInf.gunTemplate === src.infantryGun.gunTemplate) {
            const bulletMatches = !src.infantryGun.bulletBlk
              || (toInf.bulletBlk !== undefined && toInf.bulletBlk.toLowerCase() === src.infantryGun.bulletBlk.toLowerCase());
            const copiedGunOps = JSON.parse(JSON.stringify(src.infantryGun.gunOps)) as GenericBlkOpSpec[];
            const copiedBulletOps = bulletMatches ? (JSON.parse(JSON.stringify(src.infantryGun.bulletOps)) as GenericBlkOpSpec[]) : [];
            if (copiedGunOps.length > 0 || (bulletMatches && copiedBulletOps.length > 0 && toInf.bulletBlk)) {
              nextInfantryGun = {
                unitTemplate: toInf.unitTemplate,
                gunTemplate: toInf.gunTemplate,
                gunOps: copiedGunOps,
                ...(bulletMatches && toInf.bulletBlk ? { bulletBlk: toInf.bulletBlk.toLowerCase() } : {}),
                bulletOps: copiedBulletOps,
              };
              remappedFiles++;
            }
          }
        }
        const copiedEntry: StoredVehicleOverrides = {
          wpcost: cleanedWpcost,
          wpcostRaw: nextWpcostRaw,
          aces: nextAces,
          ...(nextWpcostRawText ? { wpcostRawText: nextWpcostRawText } : {}),
          ...(nextAcesRawTexts && Object.keys(nextAcesRawTexts).length > 0 ? { acesRawTexts: nextAcesRawTexts } : {}),
          ...(nextInfantryGun !== undefined ? { infantryGun: nextInfantryGun } : {}),
        };
        if (hasAnyVehicleOverride(copiedEntry)) {
          store.vehicles[toId] = copiedEntry;
        }
        const effective = getEffectiveValues(toItem);
        applyOverridesToCatalogueEntry(toItem.catalogueRef, effective);
        applyOverridesToLiveEconomy(economyVehicles, toId, effective);
        const stats = persistAndSync();
        ctx.logger.info(`copied overrides from ${fromId} to ${toId} (remapped ${remappedFiles} aces files)`);
        return jsonResponse({ ok: true, fromId, toId, remappedFiles, patchStats: stats });
      }

      // GET /api/profiles
      if (req.method === 'GET' && apiPath === '/profiles') {
        const list = Object.entries(store.profiles).map(([id, prof]) => ({
          id,
          name: prof.name,
          updatedAt: prof.updatedAt,
          vehicleCount: id === store.activeProfile ? Object.keys(store.vehicles).length : Object.keys(prof.vehicles).length,
          active: id === store.activeProfile,
        }));
        return jsonResponse({ ok: true, activeProfile: store.activeProfile, profiles: list });
      }

      // POST /api/profiles/create
      if (req.method === 'POST' && apiPath === '/profiles/create') {
        const payload = parseJsonBody(req.body);
        const rawName = typeof payload?.name === 'string' ? payload.name.trim() : '';
        if (!rawName) return jsonResponse({ ok: false, error: 'MISSING_PROFILE_NAME' }, 400);
        const cloneCurrent = payload?.cloneCurrent === true;
        if (Object.hasOwn(store.profiles, store.activeProfile)) {
          store.profiles[store.activeProfile]!.vehicles = cloneVehiclesRecord(store.vehicles);
          store.profiles[store.activeProfile]!.globals = cloneGlobalsRecord(store.globals);
          store.profiles[store.activeProfile]!.updatedAt = new Date().toISOString();
        }
        const newId = `p_${Date.now().toString(36)}_${randomBytes(2).toString('hex')}`;
        const nextVehicles = cloneCurrent ? cloneVehiclesRecord(store.vehicles) : {};
        const nextGlobals = cloneCurrent ? cloneGlobalsRecord(store.globals) : {};
        store.profiles[newId] = { name: rawName.slice(0, 60), updatedAt: new Date().toISOString(), vehicles: nextVehicles, globals: nextGlobals };
        store.activeProfile = newId;
        store.vehicles = cloneVehiclesRecord(nextVehicles);
        store.globals = cloneGlobalsRecord(nextGlobals);
        reapplyAllLiveOverrides();
        const stats = persistAndSync();
        ctx.logger.info(`created and switched to profile "${rawName}" (${newId}, cloneCurrent=${cloneCurrent})`);
        return jsonResponse({ ok: true, profileId: newId, name: store.profiles[newId]!.name, patchStats: stats });
      }

      // POST /api/profiles/switch
      if (req.method === 'POST' && apiPath === '/profiles/switch') {
        const payload = parseJsonBody(req.body);
        const targetId = typeof payload?.profileId === 'string' ? payload.profileId.trim() : '';
        if (!targetId || !Object.hasOwn(store.profiles, targetId)) return jsonResponse({ ok: false, error: 'PROFILE_NOT_FOUND' }, 404);
        if (Object.hasOwn(store.profiles, store.activeProfile)) {
          store.profiles[store.activeProfile]!.vehicles = cloneVehiclesRecord(store.vehicles);
          store.profiles[store.activeProfile]!.globals = cloneGlobalsRecord(store.globals);
          store.profiles[store.activeProfile]!.updatedAt = new Date().toISOString();
        }
        store.activeProfile = targetId;
        store.vehicles = cloneVehiclesRecord(store.profiles[targetId]!.vehicles);
        store.globals = cloneGlobalsRecord(store.profiles[targetId]!.globals);
        reapplyAllLiveOverrides();
        const stats = persistAndSync();
        ctx.logger.info(`switched active profile to "${store.profiles[targetId]!.name}" (${targetId})`);
        return jsonResponse({ ok: true, activeProfile: targetId, name: store.profiles[targetId]!.name, patchStats: stats });
      }

      // POST /api/profiles/rename
      if (req.method === 'POST' && apiPath === '/profiles/rename') {
        const payload = parseJsonBody(req.body);
        const targetId = typeof payload?.profileId === 'string' ? payload.profileId.trim() : '';
        const rawName = typeof payload?.name === 'string' ? payload.name.trim() : '';
        if (!targetId || !Object.hasOwn(store.profiles, targetId)) return jsonResponse({ ok: false, error: 'PROFILE_NOT_FOUND' }, 404);
        if (!rawName) return jsonResponse({ ok: false, error: 'MISSING_PROFILE_NAME' }, 400);
        store.profiles[targetId]!.name = rawName.slice(0, 60);
        store.profiles[targetId]!.updatedAt = new Date().toISOString();
        ctx.storage.shared().write(store);
        return jsonResponse({ ok: true, profileId: targetId, name: store.profiles[targetId]!.name });
      }

      // POST /api/profiles/delete
      if (req.method === 'POST' && apiPath === '/profiles/delete') {
        const payload = parseJsonBody(req.body);
        const targetId = typeof payload?.profileId === 'string' ? payload.profileId.trim() : '';
        if (!targetId || !Object.hasOwn(store.profiles, targetId)) return jsonResponse({ ok: false, error: 'PROFILE_NOT_FOUND' }, 404);
        if (Object.keys(store.profiles).length <= 1) return jsonResponse({ ok: false, error: 'CANNOT_DELETE_LAST_PROFILE' }, 400);
        if (targetId === store.activeProfile) return jsonResponse({ ok: false, error: 'CANNOT_DELETE_ACTIVE_PROFILE' }, 400);
        delete store.profiles[targetId];
        ctx.storage.shared().write(store);
        return jsonResponse({ ok: true, deletedId: targetId });
      }

      // GET /api/export
      if (req.method === 'GET' && apiPath === '/export') {
        return jsonResponse({
          ok: true,
          exportedAt: new Date().toISOString(),
          modId: 'jiabailisan.vehicle-editor',
          version: 1,
          settings: store.settings,
          vehicles: store.vehicles,
          globals: store.globals,
        });
      }

      // POST /api/export/save (write backup JSON directly to <modDir>/backups/ for embedded CEF compatibility)
      if (req.method === 'POST' && apiPath === '/export/save') {
        const exportObj = {
          exportedAt: new Date().toISOString(),
          modId: 'jiabailisan.vehicle-editor',
          version: 1,
          settings: store.settings,
          vehicles: store.vehicles,
          globals: store.globals,
        };
        const jsonText = `${JSON.stringify(exportObj, null, 2)}\n`;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const backupsDir = ctx.dataFolder
          ? join(ctx.dataFolder, 'mods-data', 'jiabailisan.vehicle-editor-backups')
          : join(ctx.modDir, 'backups');
        const fileName = `wto-vehicle-editor-backup-${stamp}.json`;
        const absPath = join(backupsDir, fileName);
        writeFileAtomicIfChanged(absPath, jsonText);
        ctx.logger.info(`exported backup to ${absPath}`);
        return jsonResponse({ ok: true, filePath: absPath, fileName, vehicleCount: Object.keys(store.vehicles).length });
      }

      // POST /api/share-code/encode — generate a compact WTO1:... share code + chat-friendly summary card
      if (req.method === 'POST' && apiPath === '/share-code/encode') {
        const reqBody = parseJsonBody(req.body);
        const scope = reqBody?.scope === 'single' ? 'single' : 'all';
        const note = typeof reqBody?.note === 'string' ? reqBody.note.trim().slice(0, 120) : '';
        let payload: Record<string, unknown>;
        let labelZh = '';
        let labelEn = '';
        let statsZh = '';
        let statsEn = '';

        if (scope === 'single') {
          const id = typeof reqBody?.vehicleId === 'string' ? reqBody.vehicleId.trim() : '';
          const item = indexedById.get(id);
          if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);
          const saved = store.vehicles[id] ?? { wpcost: {}, wpcostRaw: [], aces: [] };
          const wpCnt = Object.keys(saved.wpcost ?? {}).length + (saved.wpcostRaw?.length ?? 0) + (saved.wpcostRawText ? 1 : 0);
          const acesCnt = (saved.aces ?? []).reduce((a, p) => a + p.ops.length, 0)
            + Object.keys(saved.acesRawTexts ?? {}).length
            + (saved.infantryGun ? saved.infantryGun.gunOps.length + saved.infantryGun.bulletOps.length : 0);
          payload = {
            v: 1,
            scope: 'single-vehicle',
            vehicleId: id,
            nameZh: item.nameZh,
            nameEn: item.nameEn,
            ...(note ? { note } : {}),
            exportedAt: new Date().toISOString(),
            data: saved,
          };
          labelZh = `${item.nameZh || item.nameEn} (${id})`;
          labelEn = `${item.nameEn} (${id})`;
          statsZh = `经济 ${wpCnt} 项 · 物理/装甲/武器 ${acesCnt} 项`;
          statsEn = `${wpCnt} economy · ${acesCnt} physics/armor/weapon ops`;
        } else {
          const vehCount = Object.keys(store.vehicles).length;
          const globCount = Object.keys(store.globals ?? {}).length;
          payload = {
            v: 1,
            scope: 'full-backup',
            modId: 'jiabailisan.vehicle-editor',
            ...(note ? { note } : {}),
            exportedAt: new Date().toISOString(),
            settings: store.settings,
            vehicles: store.vehicles,
            globals: store.globals,
          };
          labelZh = `全量方案 (${store.activeProfile})`;
          labelEn = `Full Backup (${store.activeProfile})`;
          statsZh = `${vehCount} 辆载具` + (globCount > 0 ? ` · ${globCount} 个全局文件` : '');
          statsEn = `${vehCount} vehicles` + (globCount > 0 ? ` · ${globCount} global files` : '');
        }

        const encoded = encodeShareCode(payload);
        const noteTag = note ? `「${note}」 ` : '';
        const shareCardZh = `【WTO改装码 · ${labelZh}】${noteTag}${statsZh}\n${encoded.code}`;
        const shareCardEn = `[WTO Tune Code · ${labelEn}] ${note ? `(${note}) ` : ''}${statsEn}\n${encoded.code}`;
        return jsonResponse({
          ok: true,
          code: encoded.code,
          rawBytes: encoded.rawBytes,
          codeLength: encoded.codeLength,
          shareCardZh,
          shareCardEn,
          summaryZh: `${labelZh} · ${statsZh}`,
          summaryEn: `${labelEn} · ${statsEn}`,
          payload,
        });
      }

      // POST /api/share-code/decode — inspect a WTO1:... share code, chat message, or JSON without modifying store
      if (req.method === 'POST' && apiPath === '/share-code/decode') {
        const reqBody = parseJsonBody(req.body);
        const rawText = typeof reqBody?.text === 'string' ? reqBody.text : '';
        if (!rawText.trim()) return jsonResponse({ ok: false, error: 'EMPTY_INPUT' }, 400);
        let decoded: { format: 'code' | 'json'; payload: Record<string, unknown> };
        try {
          decoded = decodeShareCodeOrJson(rawText);
        } catch (err) {
          return jsonResponse({ ok: false, error: err instanceof Error ? err.message : 'DECODE_FAILED' }, 400);
        }
        const p = decoded.payload;
        let scope: 'single-vehicle' | 'full-backup';
        let vehiclesMap: Record<string, unknown>;
        if (p.scope === 'single-vehicle' && typeof p.vehicleId === 'string' && p.data && typeof p.data === 'object' && !Array.isArray(p.data)) {
          scope = 'single-vehicle';
          vehiclesMap = Object.create(null) as Record<string, unknown>;
          vehiclesMap[p.vehicleId.trim()] = p.data;
        } else if (p.vehicles && typeof p.vehicles === 'object' && !Array.isArray(p.vehicles)) {
          scope = 'full-backup';
          vehiclesMap = p.vehicles as Record<string, unknown>;
        } else {
          return jsonResponse({ ok: false, error: 'UNRECOGNIZED_CONFIG_FORMAT' }, 400);
        }

        const vehicles: Array<Record<string, unknown>> = [];
        for (const [vehId, entry] of Object.entries(vehiclesMap)) {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const rec = entry as Record<string, unknown>;
          const item = indexedById.get(vehId);
          const wpCnt = Object.keys(sanitizeWpcostOverrides(rec.wpcost)).length + sanitizeGenericBlkOps(rec.wpcostRaw).length;
          const acesPatches = sanitizeAcesPatches(rec.aces);
          const acesCnt = acesPatches.reduce((a, patch) => a + patch.ops.length, 0);
          const hasRawText = (typeof rec.wpcostRawText === 'string' && rec.wpcostRawText.length > 0)
            || Boolean(sanitizeAcesRawTexts(rec.acesRawTexts));
          const hasInfantryGun = Boolean(sanitizeInfantryGunEdit(rec.infantryGun));
          vehicles.push({
            id: vehId,
            nameZh: item?.nameZh || (typeof p.nameZh === 'string' ? p.nameZh : vehId),
            nameEn: item?.nameEn || (typeof p.nameEn === 'string' ? p.nameEn : vehId),
            exists: Boolean(item),
            willOverwrite: Object.hasOwn(store.vehicles, vehId),
            wpcostCount: wpCnt,
            acesCount: acesCnt,
            hasRawText,
            hasInfantryGun,
          });
        }
        const globalCount = p.globals && typeof p.globals === 'object' && !Array.isArray(p.globals)
          ? Object.keys(sanitizeGlobalsRecord(p.globals)).length
          : 0;

        return jsonResponse({
          ok: true,
          format: decoded.format,
          scope,
          note: typeof p.note === 'string' ? p.note : '',
          exportedAt: typeof p.exportedAt === 'string' ? p.exportedAt : '',
          vehicles,
          globalCount,
        });
      }

      // POST /api/import (supports full backup JSON, single-vehicle JSON, AND WTO1:... share codes + merge/replace mode)
      if (req.method === 'POST' && apiPath === '/import') {
        const rawPayload = parseJsonBody(req.body);
        if (!rawPayload) {
          return jsonResponse({ ok: false, error: 'INVALID_IMPORT_PAYLOAD' }, 400);
        }

        const importMode = rawPayload.mode === 'replace' ? 'replace' : 'merge';
        let payload: Record<string, unknown> = rawPayload;
        const textField = typeof rawPayload.code === 'string'
          ? rawPayload.code
          : (typeof rawPayload.text === 'string' ? rawPayload.text : '');
        if (textField.trim()) {
          try {
            payload = decodeShareCodeOrJson(textField).payload;
          } catch (err) {
            return jsonResponse({ ok: false, error: err instanceof Error ? err.message : 'INVALID_SHARE_CODE' }, 400);
          }
        }

        // Normalize single-vehicle share payload into a vehicles map
        let vehiclesMap: Record<string, unknown> | undefined;
        let singleVehicleId: string | undefined;
        if (payload.scope === 'single-vehicle' && typeof payload.vehicleId === 'string' && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
          singleVehicleId = payload.vehicleId.trim();
          const mapObj = Object.create(null) as Record<string, unknown>;
          mapObj[singleVehicleId] = payload.data;
          vehiclesMap = mapObj;
        } else if (payload.vehicles && typeof payload.vehicles === 'object' && !Array.isArray(payload.vehicles)) {
          vehiclesMap = payload.vehicles as Record<string, unknown>;
        }
        if (!vehiclesMap) {
          return jsonResponse({ ok: false, error: 'INVALID_IMPORT_PAYLOAD' }, 400);
        }

        // In replace mode (full backups only), restore existing overrides to stock before applying imported records
        if (importMode === 'replace' && !singleVehicleId) {
          for (const prevId of Object.keys(store.vehicles)) {
            const prevItem = indexedById.get(prevId);
            const prevBase = store.baselines[prevId];
            if (prevItem && prevBase) {
              applyOverridesToCatalogueEntry(prevItem.catalogueRef, prevBase);
              applyOverridesToLiveEconomy(economyVehicles, prevId, prevBase);
            }
          }
          store.vehicles = {};
          store.globals = {};
        }

        if (payload.settings && typeof payload.settings === 'object' && !Array.isArray(payload.settings)) {
          const s = payload.settings as Record<string, unknown>;
          if (typeof s.privateWeapons === 'boolean') {
            store.settings.privateWeapons = s.privateWeapons;
          }
          if (typeof s.excludeModifiedFromAi === 'boolean') {
            store.settings.excludeModifiedFromAi = s.excludeModifiedFromAi;
          }
        }
        let importedCount = 0;
        const importedIds: string[] = [];
        for (const [vehId, entry] of Object.entries(vehiclesMap)) {
          const item = indexedById.get(vehId);
          if (!item || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const rec = entry as Record<string, unknown>;
          const wpcost = sanitizeWpcostOverrides(rec.wpcost);
          const wpcostRaw = sanitizeGenericBlkOps(rec.wpcostRaw);
          let wpcostRawText = typeof rec.wpcostRawText === 'string' && rec.wpcostRawText.length > 0 ? rec.wpcostRawText : undefined;
          if (wpcostRawText !== undefined) {
            try { parseBlkText(wpcostRawText); } catch { wpcostRawText = undefined; }
          }
          const aces = sanitizeAcesPatches(rec.aces).filter((p) => inspector.hasAcesBlk(p.targetBlk) !== false);
          const rawAcesTexts = sanitizeAcesRawTexts(rec.acesRawTexts);
          let acesRawTexts: Record<string, string> | undefined;
          if (rawAcesTexts) {
            const filtered: Record<string, string> = {};
            for (const [k, v] of Object.entries(rawAcesTexts)) {
              if (inspector.hasAcesBlk(k) === false) continue;
              try { parseBlkText(v); filtered[k] = v; } catch { /* skip invalid raw BLK */ }
            }
            if (Object.keys(filtered).length > 0) acesRawTexts = filtered;
          }
          // A per-unit gun edit is only valid against this unit's own stock template chain; if the
          // imported data was produced on a different game version it is dropped rather than applied
          // to the wrong gun.
          let importedInfantryGun = sanitizeInfantryGunEdit(rec.infantryGun);
          if (importedInfantryGun) {
            const resolved = inspector.resolveInfantryWeapon(vehId);
            if (!resolved.ok
              || resolved.unitTemplate !== importedInfantryGun.unitTemplate
              || resolved.gunTemplate !== importedInfantryGun.gunTemplate
              || (importedInfantryGun.bulletBlk && (!resolved.bulletBlk || resolved.bulletBlk.toLowerCase() !== importedInfantryGun.bulletBlk.toLowerCase()))) {
              importedInfantryGun = undefined;
            }
          }
          const importedEntry: StoredVehicleOverrides = {
            wpcost,
            wpcostRaw,
            aces,
            ...(wpcostRawText !== undefined ? { wpcostRawText } : {}),
            ...(acesRawTexts !== undefined ? { acesRawTexts } : {}),
            ...(importedInfantryGun !== undefined ? { infantryGun: importedInfantryGun } : {}),
          };
          if (!hasAnyVehicleOverride(importedEntry)) continue;
          if (!store.baselines[vehId]) {
            store.baselines[vehId] = { ...getBaselineValues(item) };
          }
          store.vehicles[vehId] = importedEntry;
          const effective = getEffectiveValues(item);
          applyOverridesToCatalogueEntry(item.catalogueRef, effective);
          applyOverridesToLiveEconomy(economyVehicles, vehId, effective);
          importedCount += 1;
          importedIds.push(vehId);
        }
        if (singleVehicleId && importedCount === 0) {
          return jsonResponse({
            ok: false,
            error: indexedById.has(singleVehicleId) ? 'EMPTY_SINGLE_VEHICLE_IMPORT' : 'VEHICLE_NOT_FOUND',
            vehicleId: singleVehicleId,
          }, 400);
        }
        if (payload.globals && typeof payload.globals === 'object' && !Array.isArray(payload.globals)) {
          const importedGlobals = sanitizeGlobalsRecord(payload.globals);
          for (const [gKey, gVal] of Object.entries(importedGlobals)) {
            if (inspector.hasPackBlk(gVal.pack, gVal.path) === false) continue;
            if (gVal.rawText) {
              try { parseBlkText(gVal.rawText); } catch { delete gVal.rawText; }
            }
            if (gVal.ops.length > 0 || gVal.rawText) store.globals[gKey] = gVal;
          }
        }
        const stats = persistAndSync();
        ctx.logger.info(`imported overrides for ${importedCount} vehicles${singleVehicleId ? ` (single-vehicle: ${singleVehicleId})` : ''}`);
        return jsonResponse({ ok: true, importedCount, importedIds, singleVehicleId, patchStats: stats });
      }

      // POST /api/batch (apply bulk economy preset or reset to currently filtered vehicles)
      if (req.method === 'POST' && apiPath === '/batch') {
        const payload = parseJsonBody(req.body);
        if (!payload || typeof payload.action !== 'string') {
          return jsonResponse({ ok: false, error: 'INVALID_BATCH_PAYLOAD' }, 400);
        }
        const action = payload.action;
        if (!VALID_BATCH_ACTIONS.has(action)) {
          return jsonResponse({ ok: false, error: 'UNKNOWN_BATCH_ACTION' }, 400);
        }
        const filterObj = (payload.filter && typeof payload.filter === 'object' && !Array.isArray(payload.filter))
          ? (payload.filter as Record<string, unknown>)
          : {};
        const q = typeof filterObj.q === 'string' ? filterObj.q.trim().toLowerCase() : '';
        const country = typeof filterObj.country === 'string' ? filterObj.country.trim() : '';
        const unitClass = typeof filterObj.unitClass === 'string' ? filterObj.unitClass.trim() : '';
        const rankFilter = filterObj.rank ? Number(filterObj.rank) : 0;
        const minBr = filterObj.minBr ? Number(filterObj.minBr) : 0;
        const maxBr = filterObj.maxBr ? Number(filterObj.maxBr) : 0;
        const onlyModified = filterObj.onlyModified === true || filterObj.onlyModified === '1' || filterObj.onlyModified === 'true';
        const rawFactor = Number(payload.rewardFactor);
        const rewardFactor = Number.isFinite(rawFactor) ? Math.min(100, Math.max(0.1, rawFactor)) : 2;
        const rawCombatFactor = Number(payload.combatFactor);
        const combatFactor = Number.isFinite(rawCombatFactor) ? Math.min(20, Math.max(0.1, rawCombatFactor)) : 2;
        const isCombatAction = action === 'turretSpeedMul' || action === 'fireRateMul' || action === 'bulletsMul' || action === 'powerMul';

        const upsertBlkOp = (
          patches: AcesPatchEntry[],
          targetBlk: string,
          op: GenericBlkOpSpec,
        ): AcesPatchEntry[] => {
          const low = targetBlk.replaceAll('\\', '/').toLowerCase();
          const next = patches.map((p) => ({ targetBlk: p.targetBlk.replaceAll('\\', '/').toLowerCase(), ops: [...p.ops] }));
          let entry = next.find((p) => p.targetBlk === low);
          if (!entry) {
            entry = { targetBlk: low, ops: [] };
            next.push(entry);
          }
          const opKey = `${op.path.join('/')}/${op.name}`.toLowerCase();
          const idx = entry.ops.findIndex((o) => `${o.path.join('/')}/${o.name}`.toLowerCase() === opKey);
          if (idx >= 0) entry.ops[idx] = op;
          else entry.ops.push(op);
          return next;
        };

        const removeBlkOp = (
          patches: AcesPatchEntry[],
          targetBlk: string,
          pathArr: readonly string[],
          name: string,
        ): { readonly patches: AcesPatchEntry[]; readonly removed: boolean } => {
          const low = targetBlk.replaceAll('\\', '/').toLowerCase();
          const opKey = `${pathArr.join('/')}/${name}`.toLowerCase();
          let removed = false;
          const next = patches
            .map((p) => {
              if (p.targetBlk.replaceAll('\\', '/').toLowerCase() !== low) return p;
              const filtered = p.ops.filter((o) => {
                const match = `${o.path.join('/')}/${o.name}`.toLowerCase() === opKey;
                if (match) removed = true;
                return !match;
              });
              return { targetBlk: low, ops: filtered };
            })
            .filter((p) => p.ops.length > 0);
          return { patches: removed ? next : patches, removed };
        };

        const targets: IndexedVehicle[] = [];
        for (const item of indexedList) {
          const isModified = Boolean(store.vehicles[item.id]);
          if (onlyModified && !isModified) continue;
          if (country && item.country !== country) continue;
          if (unitClass && item.unitClass !== unitClass) continue;
          const eff = getEffectiveValues(item);
          if (rankFilter > 0 && eff.rank !== rankFilter) continue;
          const brRb = mrankToBrNumber(eff.economicRankHistorical ?? 0);
          if (Number.isFinite(minBr) && minBr > 0 && brRb + 1e-6 < minBr) continue;
          if (Number.isFinite(maxBr) && maxBr > 0 && brRb - 1e-6 > maxBr) continue;
          if (q) {
            const tokens = cleanLocalizedName(q).toLowerCase().split(/\s+/).filter(Boolean);
            let hit = true;
            for (const tk of tokens) {
              const tkCompact = compactSearchKey(tk);
              const matchedTk = item.searchText.includes(tk)
                || (tkCompact.length > 0 && item.searchCompact.includes(tkCompact));
              if (!matchedTk) { hit = false; break; }
            }
            if (!hit) continue;
          }
          targets.push(item);
        }

        let affectedCount = 0;
        let processedCount = 0;
        for (const item of targets) {
          if (isCombatAction && processedCount > 0 && processedCount % 25 === 0) {
            await new Promise<void>((resolve) => setImmediate(resolve));
          }
          processedCount += 1;

          if (action === 'resetFiltered') {
            if (!store.vehicles[item.id]) continue;
            const baseline = getBaselineValues(item);
            delete store.vehicles[item.id];
            applyOverridesToCatalogueEntry(item.catalogueRef, baseline);
            applyOverridesToLiveEconomy(economyVehicles, item.id, baseline);
            affectedCount += 1;
            continue;
          }

          const base = getBaselineValues(item);
          if (!store.baselines[item.id]) {
            store.baselines[item.id] = { ...base };
          }
          const existing = store.vehicles[item.id] ?? { wpcost: {}, wpcostRaw: [], aces: [] };
          const nextWpcost: Record<string, number> = { ...existing.wpcost };
          let nextAces: AcesPatchEntry[] = existing.aces;

          if (isCombatAction) {
            const blks = inspector.findVehicleAcesBlks(item.id).filter((b) => {
              const low = b.toLowerCase();
              return !low.includes('/weapons/') && !low.includes('/sensors/');
            });
            let vehChanged = false;
            for (const blkPath of blks) {
              const insp = inspector.inspectAcesBlk(blkPath);
              if (!insp.ok) continue;
              for (const p of insp.params) {
                if (typeof p.value !== 'number' || !Number.isFinite(p.value) || p.value <= 0) continue;
                const nl = p.name.toLowerCase();
                let newVal: number | null = null;
                if (action === 'turretSpeedMul' && (nl === 'speedyaw' || nl === 'speedpitch')) {
                  newVal = Math.round(p.value * combatFactor * 100) / 100;
                } else if (action === 'fireRateMul' && nl === 'shotfreq') {
                  newVal = Math.round(p.value * combatFactor * 10000) / 10000;
                } else if (action === 'fireRateMul' && nl === 'reloadtime') {
                  newVal = Math.max(0.05, Math.round((p.value / combatFactor) * 1000) / 1000);
                } else if (action === 'bulletsMul' && nl === 'bullets') {
                  newVal = Math.max(1, Math.round(p.value * combatFactor));
                } else if (
                  action === 'powerMul'
                  && (nl === 'horsepowers' || nl === 'thrustmax0' || (nl === 'power' && p.path.some((seg) => /^Engine/i.test(seg))))
                ) {
                  newVal = Math.round(p.value * combatFactor * 10) / 10;
                }
                if (newVal !== null) {
                  if (Math.abs(newVal - p.value) <= 1e-6) {
                    const res = removeBlkOp(nextAces, blkPath, p.path, p.name);
                    nextAces = res.patches;
                    if (res.removed) vehChanged = true;
                  } else {
                    nextAces = upsertBlkOp(nextAces, blkPath, {
                      path: [...p.path],
                      name: p.name,
                      type: p.type === 'int' ? 'int' : 'real',
                      value: p.type === 'int' ? Math.round(newVal) : newVal,
                    });
                    vehChanged = true;
                  }
                }
              }
            }
            if (!vehChanged) continue;
            const cleanedWpcost = sanitizeWpcostOverrides(nextWpcost);
            const combatEntry: StoredVehicleOverrides = {
              ...existing,
              wpcost: cleanedWpcost,
              wpcostRaw: existing.wpcostRaw,
              aces: nextAces,
            };
            if (!hasAnyVehicleOverride(combatEntry)) {
              delete store.vehicles[item.id];
            } else {
              store.vehicles[item.id] = combatEntry;
            }
            affectedCount += 1;
            continue;
          }

          if (action === 'freeRepair') {
            nextWpcost.repairCostArcade = 0;
            nextWpcost.repairCostHistorical = 0;
            nextWpcost.repairCostSimulation = 0;
          } else if (action === 'cheapBuy') {
            nextWpcost.reqExp = 0;
            nextWpcost.value = 1;
          } else if (action === 'rewardMul') {
            nextWpcost.expMul = Math.round((base.expMul ?? 1) * rewardFactor * 100) / 100;
            nextWpcost.rewardMulArcade = Math.round((base.rewardMulArcade ?? 1) * rewardFactor * 100) / 100;
            nextWpcost.rewardMulHistorical = Math.round((base.rewardMulHistorical ?? 1) * rewardFactor * 100) / 100;
            nextWpcost.rewardMulSimulation = Math.round((base.rewardMulSimulation ?? 1) * rewardFactor * 100) / 100;
          } else {
            return jsonResponse({ ok: false, error: 'UNKNOWN_BATCH_ACTION' }, 400);
          }

          const sanitizedWpcost = sanitizeWpcostOverrides(nextWpcost);
          const cleanedWpcost: Record<string, number> = {};
          for (const [k, v] of Object.entries(sanitizedWpcost)) {
            if (base[k] === undefined || Math.abs(base[k]! - v) > 1e-6) {
              cleanedWpcost[k] = v;
            }
          }
          const ecoEntry: StoredVehicleOverrides = { ...existing, wpcost: cleanedWpcost };
          if (!hasAnyVehicleOverride(ecoEntry)) {
            delete store.vehicles[item.id];
          } else {
            store.vehicles[item.id] = ecoEntry;
          }
          const effective = getEffectiveValues(item);
          applyOverridesToCatalogueEntry(item.catalogueRef, effective);
          applyOverridesToLiveEconomy(economyVehicles, item.id, effective);
          affectedCount += 1;
        }

        const stats = affectedCount > 0 ? persistAndSync() : lastPatchStats;
        ctx.logger.info(`batch action "${action}" applied to ${affectedCount} vehicles`);
        return jsonResponse({ ok: true, action, affectedCount, patchStats: stats });
      }

      // GET /api/weapons/catalog (universal weapon/missile/bomb/cannon picker with ZH/EN localization)
      if (req.method === 'GET' && apiPath === '/weapons/catalog') {
        const q = (req.query.q ?? '').trim().toLowerCase();
        const category = (req.query.category ?? '').trim().toLowerCase();
        const limit = Math.min(300, Math.max(20, Number(req.query.limit) || 150));
        const all = inspector.listAllWeaponBlks();
        const wLang = getWeaponLangMap();
        const counts: Record<string, number> = { all: all.length, missile: 0, bomb: 0, air_gun: 0, ground: 0, naval: 0, pod: 0 };
        for (const w of all) counts[w.category] = (counts[w.category] ?? 0) + 1;
        const matched: Array<{ readonly path: string; readonly name: string; readonly nameZh: string; readonly nameEn: string; readonly category: string }> = [];
        const tokens = q ? cleanLocalizedName(q).toLowerCase().split(/\s+/).filter(Boolean) : [];
        for (const w of all) {
          if (category && category !== 'all' && w.category !== category) continue;
          const loc = wLang.get(w.name.toLowerCase());
          const nameZh = loc?.nameZh || '';
          const nameEn = loc?.nameEn || '';
          if (tokens.length > 0) {
            const hay = `${w.name} ${w.path} ${nameZh} ${nameEn}`.toLowerCase();
            const hayCompact = `${compactSearchKey(w.name)}|${loc?.searchCompact || ''}`;
            const ok = tokens.every((tk) => {
              const tkC = compactSearchKey(tk);
              return hay.includes(tk) || (tkC.length > 0 && hayCompact.includes(tkC));
            });
            if (!ok) continue;
          }
          matched.push({
            path: canonicalizeWeaponBlkPath(w.path, wLang),
            name: loc?.canonicalName || w.name,
            nameZh,
            nameEn,
            category: w.category,
          });
        }
        return jsonResponse({
          ok: true,
          total: matched.length,
          counts,
          items: matched.slice(0, limit),
        });
      }

      // GET /api/sensors/catalog?q=...&category=...&limit=...
      if (req.method === 'GET' && apiPath === '/sensors/catalog') {
        const q = (req.query.q ?? '').trim().toLowerCase();
        const category = (req.query.category ?? '').trim().toLowerCase();
        const limit = Math.max(10, Math.min(300, Number(req.query.limit ?? 150) || 150));
        const all = inspector.listAllSensorBlks();
        const counts: Record<string, number> = { all: all.length, radar: 0, rwr: 0, mlws: 0, irst: 0, naval: 0 };
        for (const s of all) {
          counts[s.category] = (counts[s.category] ?? 0) + 1;
        }
        const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
        const matched: Array<{ path: string; name: string; category: string }> = [];
        for (const s of all) {
          if (category && category !== 'all' && s.category !== category) continue;
          if (tokens.length > 0) {
            const hay = `${s.name} ${s.path}`.toLowerCase();
            if (!tokens.every((tk) => hay.includes(tk))) continue;
          }
          matched.push({ path: s.path, name: s.name, category: s.category });
        }
        return jsonResponse({
          ok: true,
          total: matched.length,
          counts,
          items: matched.slice(0, limit),
        });
      }

      // GET /api/globals/catalog (all categorized global game-wide BLK files)
      if (req.method === 'GET' && apiPath === '/globals/catalog') {
        const items = GLOBAL_BLK_CATALOG
          .filter((it) => inspector.hasPackBlk(it.pack, it.path) !== false)
          .map((it) => {
            const k = globalOverrideKey(it.pack, it.path);
            const saved = store.globals?.[k];
            return {
              ...it,
              key: k,
              modified: Boolean(saved),
              opCount: saved ? saved.ops.length : 0,
              hasRawText: Boolean(saved?.rawText),
            };
          });
        // Dynamically include all 179 global projectile_types/*.blk presets
        const knownKeys = new Set(items.map((it) => it.key));
        for (const pPath of inspector.listProjectileTypeBlks()) {
          const pLow = pPath.toLowerCase();
          const k = globalOverrideKey('aces.vromfs.bin', pLow);
          if (knownKeys.has(k)) continue;
          knownKeys.add(k);
          const baseName = (pLow.split('/').pop() ?? pLow).replace(/\.blk$/i, '');
          const saved = store.globals?.[k];
          items.push({
            pack: 'aces.vromfs.bin',
            path: pLow,
            category: 'projectile_types',
            titleZh: `弹种预设 · ${baseName}`,
            titleEn: `Projectile · ${baseName}`,
            descZh: `全游该类弹种通用弹道、引信与毁伤模板 (${pLow})`,
            descEn: `Global ballistic/damage preset for ${baseName}`,
            key: k,
            modified: Boolean(saved),
            opCount: saved ? saved.ops.length : 0,
            hasRawText: Boolean(saved?.rawText),
          });
        }
        // Also surface any custom global files saved outside the curated catalog
        for (const [k, saved] of Object.entries(store.globals ?? {})) {
          if (knownKeys.has(k)) continue;
          items.push({
            pack: saved.pack,
            path: saved.path,
            category: saved.pack === 'char.vromfs.bin' ? 'global_economy' : 'world_physics',
            titleZh: saved.path.split('/').pop() ?? saved.path,
            titleEn: saved.path.split('/').pop() ?? saved.path,
            descZh: `自定义全局文件 (${saved.pack})`,
            descEn: `Custom global file (${saved.pack})`,
            key: k,
            modified: true,
            opCount: saved.ops.length,
            hasRawText: Boolean(saved.rawText),
          });
        }
        return jsonResponse({ ok: true, items, modifiedCount: Object.keys(store.globals ?? {}).length });
      }

      // GET /api/globals/inspect?pack=...&path=...
      if (req.method === 'GET' && apiPath === '/globals/inspect') {
        const pack = sanitizeGlobalPack(req.query.pack);
        const path = sanitizeGlobalBlkPath(req.query.path);
        if (!pack || !path) return jsonResponse({ ok: false, error: 'INVALID_GLOBAL_TARGET' }, 400);
        const inspected = inspector.inspectPackBlk(pack, path);
        const saved = store.globals?.[globalOverrideKey(pack, path)];
        return jsonResponse({
          ...inspected,
          ops: saved?.ops ?? [],
          rawText: saved?.rawText ?? null,
        });
      }

      // GET /api/globals/raw?pack=...&path=...
      if (req.method === 'GET' && apiPath === '/globals/raw') {
        const pack = sanitizeGlobalPack(req.query.pack);
        const path = sanitizeGlobalBlkPath(req.query.path);
        if (!pack || !path) return jsonResponse({ ok: false, error: 'INVALID_GLOBAL_TARGET' }, 400);
        const saved = store.globals?.[globalOverrideKey(pack, path)]?.rawText;
        if (typeof saved === 'string' && saved.length > 0) {
          return jsonResponse({ ok: true, pack, blkPath: path, source: 'saved-raw', hasSavedRaw: true, isOriginalText: true, text: saved });
        }
        const stockRes = inspector.readStockPackBlkRawText(pack, path);
        if (!stockRes.ok) return jsonResponse(stockRes, 404);
        return jsonResponse({ ok: true, pack, blkPath: stockRes.blkPath, source: stockRes.source, hasSavedRaw: false, isOriginalText: stockRes.isOriginalText, text: stockRes.text });
      }

      // POST /api/globals/save
      if (req.method === 'POST' && apiPath === '/globals/save') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        const pack = sanitizeGlobalPack(payload.pack);
        const path = sanitizeGlobalBlkPath(payload.path);
        if (!pack || !path) return jsonResponse({ ok: false, error: 'INVALID_GLOBAL_TARGET' }, 400);
        const hasBlk = inspector.hasPackBlk(pack, path);
        if (hasBlk === false) {
          return jsonResponse({ ok: false, error: 'TARGET_BLK_NOT_FOUND', targetBlk: path }, 400);
        }
        if (hasBlk === undefined) {
          return jsonResponse({ ok: false, error: 'PACK_UNREADABLE', pack }, 503);
        }
        const cleanedOps = sanitizeGenericBlkOps(payload.ops);
        const rawText = typeof payload.rawText === 'string' && payload.rawText.length > 0 ? payload.rawText : undefined;
        if (rawText !== undefined) {
          try {
            parseBlkText(rawText);
          } catch (err) {
            return jsonResponse({ ok: false, error: `GLOBAL_RAW_SYNTAX_ERROR (${path}): ${err instanceof Error ? err.message : String(err)}` }, 400);
          }
        }
        const k = globalOverrideKey(pack, path);
        if (cleanedOps.length === 0 && !rawText) {
          delete store.globals[k];
        } else {
          store.globals[k] = { pack, path, ops: cleanedOps, ...(rawText !== undefined ? { rawText } : {}) };
        }
        const stats = persistAndSync();
        ctx.logger.info(`saved global override for ${pack}/${path}: ${cleanedOps.length} ops${rawText ? ' + rawText' : ''}`);
        return jsonResponse({
          ok: true,
          pack,
          path,
          ops: cleanedOps,
          rawText: rawText ?? null,
          modifiedGlobals: Object.keys(store.globals).length,
          patchStats: stats,
        });
      }

      // POST /api/globals/reset
      if (req.method === 'POST' && apiPath === '/globals/reset') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        if (payload.all === true) {
          store.globals = {};
        } else {
          const pack = sanitizeGlobalPack(payload.pack);
          const path = sanitizeGlobalBlkPath(payload.path);
          if (!pack || !path) return jsonResponse({ ok: false, error: 'INVALID_GLOBAL_TARGET' }, 400);
          delete store.globals[globalOverrideKey(pack, path)];
        }
        const stats = persistAndSync();
        return jsonResponse({ ok: true, modifiedGlobals: Object.keys(store.globals).length, patchStats: stats });
      }

      // GET /api/armor/attacker-shells?id=<vehId> — extract real cannon shells for Protection Analysis
      if (req.method === 'GET' && apiPath === '/armor/attacker-shells') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        const blks = inspector.findVehicleAcesBlks(id);
        const gunBlks = blks.filter((b) => {
          const l = b.toLowerCase();
          return l.includes('/weapons/') && (l.includes('cannon') || l.includes('gun') || l.includes('launcher') || l.includes('atgm'));
        });
        const shells: Array<Record<string, unknown>> = [];
        const seen = new Set<string>();
        for (const gBlk of gunBlks.slice(0, 6)) {
          const tree = inspector.readStockAcesBlkTree(gBlk);
          if (!tree) continue;
          const collectFromBullet = (shellName: string, bul: BlkBlock) => {
            if (!shellName || seen.has(shellName.toLowerCase())) return;
            const getNum = (k: string) => {
              const p = bul.params.find((x) => x.name === k);
              return (p && (p.value.type === 'real' || p.value.type === 'int') && typeof p.value.value === 'number') ? p.value.value : undefined;
            };
            const getStr = (k: string) => {
              const p = bul.params.find((x) => x.name === k);
              return (p && p.value.type === 'string' && typeof p.value.value === 'string') ? p.value.value : '';
            };
            const bType = getStr('bulletType');
            if (!bType || /smoke|flare|chaff/.test(bType)) return;
            const caliberM = getNum('caliber') ?? 0.075;
            const speed = getNum('speed') ?? 800;
            const mass = getNum('mass') ?? 4;
            const isChemical = /heat|atgm|hesh|he_/.test(bType);
            const isTandem = /tandem/.test(bType);
            const isApfsds = /apds_fs/.test(bType);
            const apBlk = bul.blocks.find((b) => b.name.toLowerCase() === 'armorpower');
            const cumBlk = bul.blocks.find((b) => b.name.toLowerCase() === 'cumulativedamage');
            const penTable: Array<[number, number]> = [];
            if (apBlk) {
              for (const p of apBlk.params) {
                if (p.value.type === 'point2' && Array.isArray(p.value.value) && p.value.value.length === 2) {
                  penTable.push([Number(p.value.value[1]), Number(p.value.value[0])]);
                }
              }
              penTable.sort((a, b) => a[0] - b[0]);
            }
            let pen0 = 0;
            let pen500 = 0;
            let pen1000 = 0;
            let pen2000 = 0;
            if (isChemical && cumBlk) {
              const cp = cumBlk.params.find((p) => p.name === 'armorPower');
              const val = (cp && (cp.value.type === 'real' || cp.value.type === 'int')) ? Number(cp.value.value) : 0;
              pen0 = pen500 = pen1000 = pen2000 = val;
            } else if (penTable.length > 0) {
              const interp = (d: number) => {
                if (d <= penTable[0]![0]) return penTable[0]![1];
                for (let i = 0; i < penTable.length - 1; i++) {
                  const [d0, p0] = penTable[i]!;
                  const [d1, p1] = penTable[i + 1]!;
                  if (d <= d1 && d1 > d0) return p0 + (p1 - p0) * ((d - d0) / (d1 - d0));
                }
                return penTable[penTable.length - 1]![1];
              };
              pen0 = Math.round(interp(10));
              pen500 = Math.round(interp(500));
              pen1000 = Math.round(interp(1000));
              pen2000 = Math.round(interp(2000));
            } else if (isApfsds) {
              // Lanz-Odermatt style estimate for WT APFSDS when armorpower block is omitted (computed by engine from dart params)
              const rodCal = getNum('damageCaliber') ?? (caliberM * 0.21);
              const lOverD = /l30/.test(bType) ? 26 : 20;
              const rawPen = Math.round(Math.min(720, Math.max(220, (rodCal * 1000) * lOverD * (speed / 1650) * 0.92)));
              pen0 = rawPen;
              pen500 = Math.round(rawPen * 0.96);
              pen1000 = Math.round(rawPen * 0.92);
              pen2000 = Math.round(rawPen * 0.84);
            } else {
              // De Marre estimate fallback
              const est = Math.round(Math.min(450, Math.max(20, 0.00045 * Math.pow(speed, 1.4) * Math.pow(mass, 0.65) / Math.pow(Math.max(0.02, caliberM), 1.07))));
              pen0 = est;
              pen500 = Math.round(est * 0.88);
              pen1000 = Math.round(est * 0.76);
              pen2000 = Math.round(est * 0.56);
            }
            if (pen0 <= 5) return;
            seen.add(shellName.toLowerCase());
            shells.push({
              id: shellName,
              name: shellName,
              gunBlk: gBlk.split('/').pop() ?? gBlk,
              bulletType: bType,
              kind: isChemical ? (isTandem ? 'ATGM_TANDEM' : 'CE') : (isApfsds ? 'APFSDS' : 'KE'),
              caliberMm: Math.round(caliberM * 1000 * 10) / 10,
              speed: Math.round(speed),
              pen0,
              pen500,
              pen1000,
              pen2000,
              ricochet0: isApfsds ? 78 : (isChemical ? 73 : 60),
              ricochet100: isApfsds ? 81 : (isChemical ? 77 : 65),
            });
          };
          const rootBul = tree.blocks.find((b) => b.name === 'bullet');
          if (rootBul) collectFromBullet(gBlk.split('/').pop()?.replace(/\.blk$/i, '') ?? 'default', rootBul);
          for (const sub of tree.blocks) {
            const bul = sub.blocks.find((b) => b.name === 'bullet');
            if (bul) collectFromBullet(sub.name, bul);
          }
        }
        return jsonResponse({ ok: true, id, shells });
      }

      // POST /api/armor/launch — auto-start local wto-armor-editor if not running, then open OS external browser
      if (req.method === 'POST' && apiPath === '/armor/launch') {
        const payload = parseJsonBody(req.body);
        const vehicleId = typeof payload?.vehicleId === 'string' ? payload.vehicleId.trim() : '';
        const rawPort = Number(payload?.port ?? 27088);
        const armorPort = Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? rawPort : 27088;
        const pingUrl = `http://127.0.0.1:${armorPort}/api/ping`;
        const statusUrl = `http://127.0.0.1:${armorPort}/api/status`;
        const targetUrl = `http://127.0.0.1:${armorPort}/?modPort=${encodeURIComponent(String(ctx.port))}`
          + (vehicleId ? `&vehicle=${encodeURIComponent(vehicleId)}` : '');

        const checkAlive = async (timeoutMs = 500): Promise<boolean> => {
          for (const probeUrl of [pingUrl, statusUrl]) {
            try {
              const ctrl = new AbortController();
              const timer = setTimeout(() => ctrl.abort(), timeoutMs);
              const r = await fetch(probeUrl, { signal: ctrl.signal });
              clearTimeout(timer);
              if (r.ok) return true;
            } catch {
              // Try next probe
            }
          }
          return false;
        };

        let alive = await checkAlive(450);
        let launchedServer = false;
        let binPathUsed = '';

        if (!alive) {
          const exeName = process.platform === 'win32' ? 'wto-armor-editor.exe' : 'wto-armor-editor';
          const candidates = [
            process.env.WTO_ARMOR_EDITOR_BIN || '',
            join(ctx.modDir, 'tools', exeName),
            join(ctx.modDir, exeName),
            join(ctx.modDir, 'armor-editor', 'target', 'release', exeName),
            join(dirname(ctx.modDir), 'wto-armor-editor', 'target', 'release', exeName),
          ].filter(Boolean);
          const foundBin = candidates.find((p) => existsSync(p));
          if (foundBin) {
            binPathUsed = foundBin;
            try {
              const child = spawn(
                foundBin,
                ['--game', ctx.gameFolder, '--port', String(armorPort), '--mod-url', `http://127.0.0.1:${ctx.port}`],
                { cwd: dirname(foundBin), detached: true, stdio: 'ignore', windowsHide: true },
              );
              child.on('error', (err) => ctx.logger.warn(`failed to start wto-armor-editor: ${err.message}`));
              child.unref();
              launchedServer = true;
              for (let attempt = 0; attempt < 30; attempt++) {
                await new Promise((r) => setTimeout(r, 140));
                if (await checkAlive(350)) {
                  alive = true;
                  break;
                }
              }
            } catch (err) {
              ctx.logger.warn(`auto-launch wto-armor-editor failed: ${err instanceof Error ? err.message : String(err)}`);
            }
          }
        }

        // Open system browser
        let openedBrowser = false;
        try {
          let bChild;
          if (process.platform === 'win32') {
            bChild = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', targetUrl], { detached: true, stdio: 'ignore', windowsHide: true });
          } else if (process.platform === 'darwin') {
            bChild = spawn('open', [targetUrl], { detached: true, stdio: 'ignore' });
          } else {
            bChild = spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' });
          }
          bChild.on('error', () => {});
          bChild.unref();
          openedBrowser = true;
        } catch {
          openedBrowser = false;
        }

        return jsonResponse({
          ok: true,
          url: targetUrl,
          serverAlive: alive,
          launchedServer,
          openedBrowser,
          ...(binPathUsed ? { binPath: binPathUsed } : {}),
        });
      }

      // GET /api/armor/vehicles — lightweight full vehicle index for External 3D Armor Editor
      if (req.method === 'GET' && apiPath === '/armor/vehicles') {
        const vehicles = indexedList.map((item) => ({
          id: item.id,
          name: item.nameZh || item.nameEn || item.id,
          nameZh: item.nameZh,
          nameEn: item.nameEn,
          country: item.country,
          unitClass: item.unitClass,
          modified: Object.hasOwn(store.vehicles, item.id),
        }));
        return jsonResponse({ ok: true, vehicles });
      }

      // GET /api/armor/schema?id=<vehId> — External 3D Armor Editor schema endpoint
      if (req.method === 'GET' && apiPath === '/armor/schema') {
        const id = (req.query.id ?? '').trim();
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        const blks = inspector.findVehicleAcesBlks(id);
        const unitBlkPath = blks.find((b) => {
          const l = b.toLowerCase();
          return !l.includes('/weapons/') && !l.includes('/flightmodels/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
        }) ?? blks[0];
        if (!unitBlkPath) return jsonResponse({ ok: false, error: 'UNIT_BLK_NOT_FOUND', id }, 404);
        const unitTree = inspector.readStockAcesBlkTree(unitBlkPath);
        if (!unitTree) return jsonResponse({ ok: false, error: 'UNIT_BLK_UNREADABLE', id, unitBlkPath }, 503);

        const savedVeh = Object.hasOwn(store.vehicles, id) ? store.vehicles[id] : undefined;
        const savedPatch = savedVeh?.aces?.find((p) => p.targetBlk.toLowerCase() === unitBlkPath.toLowerCase());
        const schema = buildArmorSchemaFromTree(unitTree, savedPatch?.ops ?? []);

        const armorClasses: Record<string, ArmorClassSummary> = {};
        const acTree = inspector.readStockAcesBlkTree('gamedata/damage_model/armor_classes.blk');
        if (acTree) {
          for (const b of acTree.blocks) {
            const entry: Record<string, number> = {};
            for (const p of b.params) {
              if ((p.value.type === 'real' || p.value.type === 'int') && typeof p.value.value === 'number') {
                if (
                  p.name === 'armorQuality' || p.name === 'armorThickness' || p.name === 'armorThrough'
                  || p.name === 'ricochetAngle' || p.name === 'kineticProtectionEquivalent' || p.name === 'cumulativeProtectionEquivalent'
                ) {
                  entry[p.name] = p.value.value;
                }
              }
            }
            armorClasses[b.name] = entry as ArmorClassSummary;
          }
        }

        const item = indexedById.get(id);
        return jsonResponse({
          ok: true,
          id,
          name: item?.nameZh || item?.nameEn || id,
          unitClass: item?.unitClass ?? '',
          model: schema.model || id,
          unitBlkPath,
          gameFolder: ctx.gameFolder,
          activeProfile: store.activeProfile,
          armorClasses,
          groups: schema.groups,
          parts: schema.parts,
        });
      }

      // POST /api/armor/apply — External 3D Armor Editor write endpoint (DamageParts-scoped)
      if (req.method === 'POST' && apiPath === '/armor/apply') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        const id = typeof payload.id === 'string' ? payload.id.trim() : '';
        if (!id) return jsonResponse({ ok: false, error: 'MISSING_ID' }, 400);
        const blks = inspector.findVehicleAcesBlks(id);
        const unitBlkPath = blks.find((b) => {
          const l = b.toLowerCase();
          return !l.includes('/weapons/') && !l.includes('/flightmodels/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
        }) ?? blks[0];
        if (!unitBlkPath) return jsonResponse({ ok: false, error: 'UNIT_BLK_NOT_FOUND', id }, 404);
        const unitTree = inspector.readStockAcesBlkTree(unitBlkPath);
        if (!unitTree) return jsonResponse({ ok: false, error: 'UNIT_BLK_UNREADABLE', id, unitBlkPath }, 503);

        const rawOps = sanitizeGenericBlkOps(payload.ops);
        const armorOps = rawOps.filter((op) => op.path.length >= 2 && op.path[0]!.toLowerCase() === 'damageparts');
        if (rawOps.length !== armorOps.length) {
          return jsonResponse({ ok: false, error: 'NON_DAMAGEPARTS_OP_NOT_ALLOWED' }, 400);
        }
        const rawUnsets = Array.isArray(payload.unsetKeys)
          ? payload.unsetKeys.filter((u): u is { path: string[]; name: string } =>
            Boolean(u && typeof u === 'object' && Array.isArray((u as Record<string, unknown>).path) && typeof (u as Record<string, unknown>).name === 'string'))
          : [];
        const unsetKeys = rawUnsets.filter((u) => u.path.length >= 2 && String(u.path[0]).toLowerCase() === 'damageparts');
        if (rawUnsets.length !== unsetKeys.length) {
          return jsonResponse({ ok: false, error: 'NON_DAMAGEPARTS_UNSET_NOT_ALLOWED' }, 400);
        }

        const existingVeh: VehicleEditRecord = Object.hasOwn(store.vehicles, id)
          ? {
            wpcost: { ...store.vehicles[id]!.wpcost },
            wpcostRaw: [...(store.vehicles[id]!.wpcostRaw ?? [])],
            ...(store.vehicles[id]!.wpcostRawText ? { wpcostRawText: store.vehicles[id]!.wpcostRawText } : {}),
            aces: (store.vehicles[id]!.aces ?? []).map((p) => ({ targetBlk: p.targetBlk, ops: [...p.ops] })),
            ...(store.vehicles[id]!.acesRawTexts ? { acesRawTexts: { ...store.vehicles[id]!.acesRawTexts } } : {}),
            ...(store.vehicles[id]!.infantryGun ? { infantryGun: store.vehicles[id]!.infantryGun } : {}),
          }
          : { wpcost: {}, wpcostRaw: [], aces: [] };

        const unitKey = unitBlkPath.toLowerCase();
        const otherAces = (existingVeh.aces ?? []).filter((p) => p.targetBlk.toLowerCase() !== unitKey);
        const curUnitPatch = (existingVeh.aces ?? []).find((p) => p.targetBlk.toLowerCase() === unitKey);
        const opMap = new Map<string, GenericBlkOp>();
        const keyOf = (path: readonly string[], name: string) => path.map((s) => s.toLowerCase()).join('/') + '::' + name.toLowerCase();
        for (const op of curUnitPatch?.ops ?? []) {
          opMap.set(keyOf(op.path, op.name), op);
        }
        for (const u of unsetKeys) {
          opMap.delete(keyOf(u.path, u.name));
        }
        for (const op of armorOps) {
          opMap.set(keyOf(op.path, op.name), op);
        }
        const mergedUnitOps = [...opMap.values()];
        const nextAces = mergedUnitOps.length > 0
          ? [{ targetBlk: unitBlkPath, ops: mergedUnitOps }, ...otherAces]
          : otherAces;

        const nextRecord: VehicleEditRecord = { ...existingVeh, aces: nextAces };
        const hasAnyEdit = Object.keys(nextRecord.wpcost).length > 0
          || (nextRecord.wpcostRaw?.length ?? 0) > 0
          || Boolean(nextRecord.wpcostRawText)
          || nextAces.length > 0
          || Object.keys(nextRecord.acesRawTexts ?? {}).length > 0
          || Boolean(nextRecord.infantryGun);
        if (hasAnyEdit) {
          store.vehicles[id] = nextRecord;
        } else {
          delete store.vehicles[id];
        }
        reapplyAllLiveOverrides();
        const stats = persistAndSync();
        const updatedSchema = buildArmorSchemaFromTree(unitTree, mergedUnitOps);
        ctx.logger.info(`applied 3D armor edit for ${id}: +${armorOps.length} ops, -${unsetKeys.length} reverted`);
        return jsonResponse({
          ok: true,
          id,
          unitBlkPath,
          appliedOps: armorOps.length,
          revertedOps: unsetKeys.length,
          patchStats: stats,
          groups: updatedSchema.groups,
          parts: updatedSchema.parts,
        });
      }

      // POST /api/open-external — launch a strictly validated localhost URL in the OS default browser
      if (req.method === 'POST' && apiPath === '/open-external') {
        const payload = parseJsonBody(req.body);
        const rawUrl = typeof payload?.url === 'string' ? payload.url.trim() : '';
        if (!rawUrl) return jsonResponse({ ok: false, error: 'MISSING_URL' }, 400);
        let parsed: URL;
        try {
          parsed = new URL(rawUrl);
        } catch {
          return jsonResponse({ ok: false, error: 'INVALID_URL' }, 400);
        }
        const hostLow = parsed.hostname.toLowerCase();
        if (parsed.protocol !== 'http:' || (hostLow !== '127.0.0.1' && hostLow !== 'localhost')) {
          return jsonResponse({ ok: false, error: 'ONLY_LOCALHOST_HTTP_ALLOWED' }, 400);
        }
        const safeUrl = parsed.toString();
        try {
          let child;
          if (process.platform === 'win32') {
            child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', safeUrl], { detached: true, stdio: 'ignore' });
          } else if (process.platform === 'darwin') {
            child = spawn('open', [safeUrl], { detached: true, stdio: 'ignore' });
          } else {
            child = spawn('xdg-open', [safeUrl], { detached: true, stdio: 'ignore' });
          }
          child.on('error', (err) => {
            ctx.logger.warn(`open-external failed for ${safeUrl}: ${err.message}`);
          });
          child.unref();
          return jsonResponse({ ok: true, url: safeUrl });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          return jsonResponse({ ok: false, error: msg }, 500);
        }
      }

      // GET /api/settings
      if (req.method === 'GET' && apiPath === '/settings') {
        return jsonResponse({ ok: true, settings: store.settings, patchStats: lastPatchStats });
      }

      // POST /api/settings
      if (req.method === 'POST' && apiPath === '/settings') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_SETTINGS_PAYLOAD' }, 400);
        if (typeof payload.privateWeapons === 'boolean') {
          store.settings.privateWeapons = payload.privateWeapons;
        }
        if (typeof payload.excludeModifiedFromAi === 'boolean') {
          store.settings.excludeModifiedFromAi = payload.excludeModifiedFromAi;
        }
        const stats = persistAndSync();
        ctx.logger.info(`updated settings: privateWeapons=${store.settings.privateWeapons}, excludeModifiedFromAi=${store.settings.excludeModifiedFromAi}`);
        return jsonResponse({ ok: true, settings: store.settings, patchStats: stats });
      }

      return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
    };

    const READ_ONLY_POST_PATHS = new Set(['/blk/validate', '/blk/parse-preview', '/open-external', '/armor/launch', '/share-code/encode', '/share-code/decode']);
    ctx.routes.http.register('/api/*', async (req) => {
      try {
        const apiPath = req.path.replace(/^\/mods\/[^/]+\/api/, '');
        if (req.method === 'POST' && !isAllowedWriteRequest(req.headers, ctx.port)) {
          return jsonResponse({ ok: false, error: 'FORBIDDEN_CROSS_ORIGIN' }, 403);
        }
        if (req.method === 'POST' && !READ_ONLY_POST_PATHS.has(apiPath)) {
          return await withWriteLock(() => handleApiRequest(req, apiPath));
        }
        return await handleApiRequest(req, apiPath);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        ctx.logger.error(`API error on ${req.method} ${req.path}: ${msg}`);
        return jsonResponse({ ok: false, error: msg }, 500);
      }
    });
  },
};
