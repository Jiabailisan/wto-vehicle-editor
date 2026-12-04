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
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { VehicleBlkInspector } from './blk-inspector.ts';
import { encodeBlk, type BlkBlock, type BlkValue } from './lib/blk/index.ts';
import { getFile, readArchive } from './lib/vromfs/index.ts';
import {
  renderPanelAppJs,
  renderPanelCss,
  renderPanelHtml,
  renderPanelI18nJs,
  renderPanelTuningJs,
} from './panel-html.ts';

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

interface StoredVehicleOverrides {
  wpcost: Record<string, number>;
  wpcostRaw: GenericBlkOpSpec[];
  aces: AcesPatchEntry[];
}

interface VehicleEditorSettings {
  privateWeapons: boolean;
}

interface VehicleEditorStore {
  version: 1;
  settings: VehicleEditorSettings;
  vehicles: Record<string, StoredVehicleOverrides>;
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

interface UnitLangEntry {
  shopEn?: string;
  shopZh?: string;
  readonly aliases: Set<string>;
}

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
 * Load all localized unit names (_shop, _0 full name, _1 short name) directly from
 * lang.vromfs.bin -> lang/units.csv so Chinese & English search covers 100% of vehicles.
 */
function loadUnitLocalizationFromLang(gameFolder: string): Map<string, UnitLangEntry> {
  const out = new Map<string, UnitLangEntry>();
  if (!gameFolder) return out;
  const stockPath = join(gameFolder, 'wtoffline', 'stock', 'lang.vromfs.bin');
  const activePath = join(gameFolder, 'lang.vromfs.bin');
  const chosenPath = existsSync(stockPath) ? stockPath : existsSync(activePath) ? activePath : undefined;
  if (!chosenPath) return out;

  try {
    const archive = readArchive(readFileSync(chosenPath));
    const unitsKey = [...archive.files.keys()].find((k) => k.toLowerCase() === 'lang/units.csv');
    if (!unitsKey) return out;
    const text = Buffer.from(getFile(archive, unitsKey)).toString('utf8');
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return out;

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
      const m = /^(.+)_(shop|0|1)$/.exec(rawId);
      if (!m) continue;
      const unitId = m[1]!;
      const suffix = m[2]!;

      let entry = out.get(unitId);
      if (!entry) {
        entry = { aliases: new Set<string>() };
        out.set(unitId, entry);
      }
      const enVal = enCol >= 0 ? cleanLocalizedName(cols[enCol]) : '';
      const zhVal = zhCol >= 0 ? cleanLocalizedName(cols[zhCol]) : '';
      const tzhVal = tzhCol >= 0 ? cleanLocalizedName(cols[tzhCol]) : '';

      if (enVal) entry.aliases.add(enVal);
      if (zhVal) entry.aliases.add(zhVal);
      if (tzhVal) entry.aliases.add(tzhVal);
      if (suffix === 'shop') {
        if (enVal) entry.shopEn = enVal;
        if (zhVal) entry.shopZh = zhVal;
      } else if (suffix === '0') {
        if (enVal && !entry.shopEn) entry.shopEn = enVal;
        if (zhVal && !entry.shopZh) entry.shopZh = zhVal;
      }
    }
  } catch {
    // Fallback gracefully to ctx.datasets.unitNames if lang.vromfs.bin is unavailable
  }
  return out;
}

interface WeaponLangEntry {
  canonicalName?: string;
  nameEn?: string;
  nameZh?: string;
  searchCompact: string;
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
 * Load localized weapon names from lang.vromfs.bin -> lang/units_weaponry.csv
 * so the universal weapon replacement picker supports Chinese & English search.
 */
function loadWeaponLocalizationFromLang(gameFolder: string): Map<string, WeaponLangEntry> {
  const out = new Map<string, WeaponLangEntry>();
  if (!gameFolder) return out;
  const stockPath = join(gameFolder, 'wtoffline', 'stock', 'lang.vromfs.bin');
  const activePath = join(gameFolder, 'lang.vromfs.bin');
  const chosenPath = existsSync(stockPath) ? stockPath : existsSync(activePath) ? activePath : undefined;
  if (!chosenPath) return out;

  try {
    const archive = readArchive(readFileSync(chosenPath));
    const wepKey = [...archive.files.keys()].find((k) => k.toLowerCase() === 'lang/units_weaponry.csv');
    if (!wepKey) return out;
    const text = Buffer.from(getFile(archive, wepKey)).toString('utf8');
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return out;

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

      let entry = out.get(wepName);
      if (!entry) {
        entry = { searchCompact: '' };
        out.set(wepName, entry);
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
  } catch {
    // Fallback gracefully if lang.vromfs.bin is unavailable
  }
  return out;
}

// ---------------------------------------------------------------------------
// Helpers: validation, store I/O, BLK patch generation
// ---------------------------------------------------------------------------

function createEmptyStore(): VehicleEditorStore {
  return { version: 1, settings: { privateWeapons: true }, vehicles: {}, baselines: {} };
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

function coerceSingleBlkValue(type: AnyBlkType, rawVal: unknown): { ok: true; value: unknown } | { ok: false } {
  if (type === 'int') {
    const n = Number(rawVal);
    if (!Number.isFinite(n)) return { ok: false };
    return { ok: true, value: Math.trunc(n) };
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
    return { ok: true, value: s };
  }
  if (type === 'color') {
    if (Array.isArray(rawVal) && rawVal.length === 4) {
      const nums = rawVal.map((x) => Math.max(0, Math.min(255, Math.trunc(Number(x)))));
      if (nums.some((n) => !Number.isFinite(n))) return { ok: false };
      return { ok: true, value: nums };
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

function sanitizeGenericBlkOps(rawOps: unknown): GenericBlkOpSpec[] {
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
    const pathArr = Array.isArray(opRec.path)
      ? opRec.path.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim())
      : typeof opRec.path === 'string' && opRec.path.trim().length > 0
        ? opRec.path.split('/').map((s) => s.trim()).filter((s) => s.length > 0)
        : [];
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

    const spec: GenericBlkOpSpec = repeated
      ? { path: pathArr, name, type, value: coercedValue, repeated: true }
      : { path: pathArr, name, type, value: coercedValue };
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

function readStore(storage: ServerModContextView['storage']): VehicleEditorStore {
  const raw = storage.shared().read<unknown>();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createEmptyStore();
  const obj = raw as Record<string, unknown>;
  const store = createEmptyStore();

  if (obj.vehicles && typeof obj.vehicles === 'object' && !Array.isArray(obj.vehicles)) {
    for (const [vehId, entry] of Object.entries(obj.vehicles as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const rec = entry as Record<string, unknown>;
      const wpcost = sanitizeWpcostOverrides(rec.wpcost);
      const wpcostRaw = sanitizeGenericBlkOps(rec.wpcostRaw);
      const aces = sanitizeAcesPatches(rec.aces);
      if (Object.keys(wpcost).length > 0 || wpcostRaw.length > 0 || aces.length > 0) {
        store.vehicles[vehId] = { wpcost, wpcostRaw, aces };
      }
    }
  }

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
  }

  return store;
}

function writeFileAtomicIfChanged(filePath: string, content: string): void {
  if (existsSync(filePath)) {
    try {
      if (readFileSync(filePath, 'utf8') === content) return;
    } catch {
      // Fall through to rewrite
    }
  }
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, content, 'utf8');
  renameSync(tmpPath, filePath);
}

function writeFileAtomicIfChangedBinary(filePath: string, content: Uint8Array): void {
  if (existsSync(filePath)) {
    try {
      const existing = readFileSync(filePath);
      if (existing.length === content.length && Buffer.compare(existing, content) === 0) return;
    } catch {
      // Fall through to rewrite
    }
  }
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, content);
  renameSync(tmpPath, filePath);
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

function toRuntimeBlkValue(type: AnyBlkType, raw: unknown): BlkValue {
  if (type === 'int64') {
    const str = typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '0';
    return { type: 'int64', value: BigInt(str) };
  }
  if (type === 'color') {
    const arr = Array.isArray(raw) ? raw.map((n) => Math.max(0, Math.min(255, Math.trunc(Number(n) || 0)))) : [0, 0, 0, 255];
    return { type: 'color', value: [arr[0] ?? 0, arr[1] ?? 0, arr[2] ?? 0, arr[3] ?? 255] };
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
  const existingIdx = target.params.findIndex((p) => p.name === op.name);
  if (existingIdx >= 0) {
    target.params[existingIdx] = { name: op.name, value: nextVal };
  } else {
    target.params.push({ name: op.name, value: nextVal });
  }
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

type SerializedBlkOp =
  | { op: 'setParam'; path: string[]; name: string; value: { type: AnyBlkType; value: unknown }; createBlocks?: boolean }
  | { op: 'removeParam'; path: string[]; name: string }
  | { op: 'addParam'; path: string[]; name: string; value: { type: AnyBlkType; value: unknown }; createBlocks?: boolean };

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

function syncClientBlkPatches(
  modDir: string,
  store: VehicleEditorStore,
  validVehicleIds: ReadonlySet<string>,
  inspector: VehicleBlkInspector,
  weaponLangMap?: Map<string, WeaponLangEntry>,
): { readonly wpcostOps: number; readonly acesFiles: number; readonly privateWeapons: number } {
  // 1. char.vromfs.bin/config/wpcost.blk.patch.jsonc (written after aces scan so swapped gun belts can be injected)
  const wpcostOps: SerializedBlkOp[] = [];
  const sortedIds = Object.keys(store.vehicles).sort();

  for (const vehId of sortedIds) {
    if (validVehicleIds.size > 0 && !validVehicleIds.has(vehId)) continue;
    const entry = store.vehicles[vehId];
    if (!entry) continue;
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
    for (const rawOp of entry.wpcostRaw) {
      wpcostOps.push(...expandGenericOp(rawOp, [vehId]));
    }
  }

  // 2. aces.vromfs.bin/<targetBlk>.patch.jsonc + private weapon BLK clones (wto_private/)
  const acesRoot = join(modDir, 'client', 'packs', 'aces.vromfs.bin');
  const privateWeaponsRoot = join(acesRoot, 'gamedata', 'weapons', 'wto_private');
  const genericOpsByTarget = new Map<string, Map<string, GenericBlkOpSpec>>();
  const desiredPrivateRelPaths = new Set<string>();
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

  for (const vehId of sortedIds) {
    const entry = store.vehicles[vehId];
    if (!entry) continue;

    // Resolve this vehicle's host BLKs (primary unit model BLK + any legacy weaponPresets/*.blk)
    const weaponHostBlks: string[] = [];
    if (usePrivateWeapons && entry.aces.some((p) => p.targetBlk.startsWith('gamedata/weapons/'))) {
      const blks = inspector.findVehicleAcesBlks(vehId);
      const primaryUnitBlk = blks.find((b) => {
        const l = b.toLowerCase();
        return !l.includes('/weapons/') && !l.includes('/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
      });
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

    // Pass 2: clone weapon BLKs privately & redirect both stock refs and user-swapped refs across all host BLKs.
    // Also auto-sync `<weapon>.blk` <-> `<weapon>_default.blk` sibling pairs on the same vehicle so editing one
    // covers both stock wingtip (`_default`) and unlocked pylons in a single edit!
    if (usePrivateWeapons && weaponHostBlks.length > 0) {
      const explicitWeaponTargets = new Set(
        entry.aces
          .filter((p) => p.targetBlk.startsWith('gamedata/weapons/') && p.ops.length > 0)
          .map((p) => p.targetBlk.toLowerCase()),
      );
      const effectiveWeaponPatches: AcesPatchEntry[] = [];
      for (const patch of entry.aces) {
        if (!patch.targetBlk.startsWith('gamedata/weapons/') || patch.ops.length === 0) continue;
        effectiveWeaponPatches.push(patch);
        const low = patch.targetBlk.toLowerCase();
        const siblingLow = low.endsWith('_default.blk')
          ? `${low.slice(0, -'_default.blk'.length)}.blk`
          : `${low.slice(0, -'.blk'.length)}_default.blk`;
        if (!explicitWeaponTargets.has(siblingLow)) {
          effectiveWeaponPatches.push({ targetBlk: siblingLow, ops: patch.ops });
        }
      }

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
        const stockTree = totalRefCount > 0 ? inspector.readStockAcesBlkTree(patch.targetBlk) : undefined;
        if (totalRefCount > 0 && stockTree) {
          for (const op of patch.ops) {
            applyGenericOpToBlkTree(stockTree, op);
          }
          const safeVeh = vehId.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
          // Preserve original subdirectory & canonical CamelCase basename under wto_private/<safeVeh>/ so:
          // 1) different subfolders never collide, and
          // 2) War Thunder's case-sensitive lang/units_weaponry.csv lookup (`weapons/<basename>`) keeps the real localized name!
          const canonTarget = canonicalizeWeaponBlkPath(patch.targetBlk, weaponLangMap);
          const relAfterWeapons = canonTarget.toLowerCase().startsWith('gamedata/weapons/')
            ? canonTarget.slice('gamedata/weapons/'.length)
            : basename(canonTarget);
          const privateBlkRel = `gamedata/weapons/wto_private/${safeVeh}/${relAfterWeapons}`;
          desiredPrivateRelPaths.add(`${safeVeh}/${relAfterWeapons}`.toLowerCase());
          const absPrivatePath = join(acesRoot, ...privateBlkRel.split('/'));
          writeFileAtomicIfChangedBinary(absPrivatePath, encodeBlk(stockTree));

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
        } else if (!isAutoSibling) {
          for (const op of patch.ops) {
            pushOp(patch.targetBlk, op);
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
      }
    }
    if (swappedGunPaths.size > 0 && validVehicleIds.has(vehId)) {
      if (!primaryUnitHost) {
        const vehBlks = inspector.findVehicleAcesBlks(vehId);
        const foundUnit = vehBlks.find((b) => {
          const l = b.toLowerCase();
          return !l.includes('/weapons/') && !l.includes('/fm/') && !l.includes('/sensors/') && !l.includes('/weaponpresets/');
        });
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
      const injectedBelts = new Set<string>();
      for (const gunPath of swappedGunPaths) {
        const gunTree = inspector.readStockAcesBlkTree(gunPath);
        if (!gunTree) continue;
        for (const blk of gunTree.blocks) {
          const bName = blk.name;
          const bLow = bName.toLowerCase();
          if (
            bLow === 'bullet' || bLow === 'overheat' || bLow === 'deviation' || bLow === 'gunsound'
            || bLow === 'damage' || bLow === 'visual' || bLow.endsWith('_new_gun')
          ) continue;
          const hasBullet = blk.blocks.some((c) => c.name.toLowerCase() === 'bullet');
          if (!hasBullet || injectedBelts.has(bName) || existingWpMods.has(bLow)) continue;
          injectedBelts.add(bName);
          wpcostOps.push(
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'tier', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'value', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'costGold', value: { type: 'int', value: 0 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'maxCount', value: { type: 'int', value: 40 }, createBlocks: true },
            { op: 'setParam', path: [vehId, 'modifications', bName], name: 'validIfBought', value: { type: 'bool', value: false }, createBlocks: true },
          );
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
    }
  }

  const wpcostPatchPath = join(modDir, 'client', 'packs', 'char.vromfs.bin', 'config', 'wpcost.blk.patch.jsonc');
  writeFileAtomicIfChanged(wpcostPatchPath, `${JSON.stringify({ ops: wpcostOps }, null, 2)}\n`);

  const desiredRelPaths = new Set<string>();
  for (const [targetBlk, opMap] of genericOpsByTarget) {
    const ops: SerializedBlkOp[] = [];
    for (const op of opMap.values()) {
      ops.push(...expandGenericOp(op));
    }
    if (ops.length === 0) continue;
    const relPatchPath = `${targetBlk}.patch.jsonc`;
    desiredRelPaths.add(relPatchPath);
    const absPath = join(acesRoot, ...relPatchPath.split('/'));
    writeFileAtomicIfChanged(absPath, `${JSON.stringify({ ops }, null, 2)}\n`);
  }

  // Clean up orphan .patch.jsonc files
  const existingAcesPatches = collectPatchFilesRecursive(acesRoot);
  for (const relPath of existingAcesPatches) {
    if (!desiredRelPaths.has(relPath)) {
      const absPath = join(acesRoot, ...relPath.split('/'));
      try {
        rmSync(absPath, { force: true });
      } catch {
        // Ignore cleanup failure
      }
    }
  }

  // Clean up orphan private weapon .blk files & empty directories (case-insensitive for Windows NTFS)
  const existingPrivateBlks = collectFilesWithSuffixRecursive(privateWeaponsRoot, '.blk');
  for (const relPath of existingPrivateBlks) {
    if (!desiredPrivateRelPaths.has(relPath.toLowerCase())) {
      const absPath = join(privateWeaponsRoot, ...relPath.split('/'));
      try {
        rmSync(absPath, { force: true });
      } catch {
        // Ignore cleanup failure
      }
    }
  }
  pruneEmptyDirs(privateWeaponsRoot, acesRoot);

  return {
    wpcostOps: wpcostOps.length,
    acesFiles: desiredRelPaths.size,
    privateWeapons: desiredPrivateRelPaths.size,
  };
}

function suggestAcesTargetBlk(id: string, unitClass: string): string {
  const cls = unitClass.toLowerCase();
  if (cls.includes('tank') || cls.includes('spaa') || cls.includes('wheeled') || cls.includes('heavy_tank') || cls.includes('light_tank')) {
    return `gamedata/units/tankmodels/${id.toLowerCase()}.blk`;
  }
  if (cls.includes('ship') || cls.includes('boat') || cls.includes('destroyer') || cls.includes('cruiser') || cls.includes('frigate') || cls.includes('gunboat') || cls.includes('torpedo')) {
    return `gamedata/units/ships/${id.toLowerCase()}.blk`;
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

function parseJsonBody(body: Buffer): Record<string, unknown> | undefined {
  if (!body || body.length === 0) return undefined;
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

function isRepairRules(value: unknown): value is RepairRulesView {
  return typeof value === 'object' && value !== null && typeof (value as Record<string, unknown>).vehicle === 'function';
}

// ---------------------------------------------------------------------------
// Mod entry point
// ---------------------------------------------------------------------------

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
    let lastPatchStats = { wpcostOps: 0, acesFiles: 0, privateWeapons: 0 };
    let gameParamDefaults: Record<string, number> | undefined;
    let weaponLangMap: Map<string, WeaponLangEntry> | undefined;

    const getWeaponLangMap = (): Map<string, WeaponLangEntry> => {
      if (!weaponLangMap) weaponLangMap = loadWeaponLocalizationFromLang(ctx.gameFolder);
      return weaponLangMap;
    };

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

      const langMap = loadUnitLocalizationFromLang(ctx.gameFolder);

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

    const getEffectiveValues = (item: IndexedVehicle): Record<string, number> => {
      const saved = store.vehicles[item.id]?.wpcost;
      return saved ? { ...item.currentValues, ...saved } : { ...item.currentValues };
    };

    const getBaselineValues = (item: IndexedVehicle): Record<string, number> => {
      const savedBase = store.baselines[item.id];
      return savedBase ? { ...item.currentValues, ...savedBase } : { ...item.currentValues };
    };

    const persistAndSync = (): { readonly wpcostOps: number; readonly acesFiles: number; readonly privateWeapons: number } => {
      ctx.storage.shared().write(store);
      const validIds = new Set(indexedById.keys());
      lastPatchStats = syncClientBlkPatches(ctx.modDir, store, validIds, inspector, getWeaponLangMap());
      return lastPatchStats;
    };

    ctx.hooks.onDatasetsLoaded((datasets) => {
      const rawVehicles = (Array.isArray(datasets.vehicles) ? datasets.vehicles : []) as CatalogueVehicleView[];
      const rawEconomy = (datasets.battleEconomy ?? {}) as BattleEconomyDatasetView;
      const rawNames = (datasets.unitNames ?? {}) as Readonly<Record<string, LocalizedName>>;

      for (const veh of rawVehicles) {
        const saved = store.vehicles[veh.name]?.wpcost;
        if (!saved || Object.keys(saved).length === 0) continue;
        applyOverridesToCatalogueEntry(veh, saved);
        applyOverridesToLiveEconomy(rawEconomy.vehicles, veh.name, saved);
      }

      rebuildCatalogIndex(rawVehicles, rawEconomy, rawNames);
      ctx.logger.info(`indexed ${indexedList.length} vehicles (${Object.keys(store.vehicles).length} customized)`);
    });

    ctx.hooks.onCataloguesReady((catalogues) => {
      if (!isRepairRules(catalogues.repair)) return;
      for (const item of indexedList) {
        const rep = catalogues.repair.vehicle(item.id);
        if (!rep) continue;
        item.currentValues.repairCostArcade = rep.cost.Arcade;
        item.currentValues.repairCostHistorical = rep.cost.Historical;
        item.currentValues.repairCostSimulation = rep.cost.Simulation;
        item.currentValues.freeRepairs = rep.freeRepairs;
      }
      lastPatchStats = syncClientBlkPatches(ctx.modDir, store, new Set(indexedById.keys()), inspector, getWeaponLangMap());
      ctx.logger.info(`synced client BLK patches: ${lastPatchStats.wpcostOps} wpcost ops, ${lastPatchStats.acesFiles} aces files, ${lastPatchStats.privateWeapons} private weapons`);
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
      privateWeaponsEnabled: store.settings.privateWeapons,
    }));

    let cachedAssets: Record<string, { contentType: string; body: string }> | null = null;
    const getAssets = () => {
      if (!cachedAssets) {
        cachedAssets = {
          '/panel.css': { contentType: 'text/css; charset=utf-8', body: renderPanelCss() },
          '/i18n.js': { contentType: 'application/javascript; charset=utf-8', body: renderPanelI18nJs() },
          '/tuning.js': { contentType: 'application/javascript; charset=utf-8', body: renderPanelTuningJs() },
          '/app.js': { contentType: 'application/javascript; charset=utf-8', body: renderPanelAppJs() },
        };
      }
      return cachedAssets;
    };

    ctx.routes.http.register('/panel', () => ({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      headers: { 'cache-control': 'no-store' },
      body: renderPanelHtml(),
    }));

    ctx.routes.http.register('/assets/*', (req) => {
      const assetPath = req.path.replace(/^\/mods\/[^/]+\/assets/, '');
      const asset = getAssets()[assetPath];
      if (!asset) {
        return {
          status: 404,
          contentType: 'text/plain; charset=utf-8',
          headers: { 'cache-control': 'no-store' },
          body: 'Not Found',
        };
      }
      return {
        status: 200,
        contentType: asset.contentType,
        headers: { 'cache-control': 'public, max-age=3600' },
        body: asset.body,
      };
    });

    ctx.routes.http.register('/api/*', (req) => {
      const apiPath = req.path.replace(/^\/mods\/[^/]+\/api/, '');

      // GET /api/vehicles
      if (req.method === 'GET' && apiPath === '/vehicles') {
        const q = (req.query.q ?? '').trim().toLowerCase();
        const country = (req.query.country ?? '').trim();
        const unitClass = (req.query.unitClass ?? '').trim();
        const rankFilter = req.query.rank ? Number(req.query.rank) : 0;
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
                + entry.aces.reduce((acc, p) => acc + p.ops.length, 0)
              : 0,
          });
        }

        return jsonResponse({
          ok: true,
          total: matched.length,
          totalVehicles: indexedList.length,
          modifiedVehicles: Object.keys(store.vehicles).length,
          patchStats: lastPatchStats,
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
        const discoveredBlks = [...inspector.findVehicleAcesBlks(id)];
        const discoveredSet = new Set(discoveredBlks.map((b) => b.toLowerCase()));
        if (saved) {
          for (const patch of saved.aces) {
            for (const op of patch.ops) {
              if (op.name.toLowerCase() === 'blk' && op.type === 'string' && typeof op.value === 'string') {
                const norm = op.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
                if (norm.startsWith('gamedata/weapons/') && norm.endsWith('.blk') && !discoveredSet.has(norm)) {
                  discoveredSet.add(norm);
                  discoveredBlks.push(norm);
                }
              }
            }
          }
        }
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
            acesPatches: saved?.aces ?? [],
          },
        });
      }

      // GET /api/blk/aces?id=<vehicleId>&path=<optionalBlkPath>
      if (req.method === 'GET' && apiPath === '/blk/aces') {
        const id = (req.query.id ?? '').trim();
        const requestedPath = (req.query.path ?? '').trim();
        const availableBlks = id ? [...inspector.findVehicleAcesBlks(id)] : [];
        const saved = id ? store.vehicles[id] : undefined;
        if (saved) {
          const availSet = new Set(availableBlks.map((b) => b.toLowerCase()));
          for (const patch of saved.aces) {
            for (const op of patch.ops) {
              if (op.name.toLowerCase() === 'blk' && op.type === 'string' && typeof op.value === 'string') {
                const norm = op.value.trim().replaceAll('\\', '/').replace(/^\/+/, '').toLowerCase();
                if (norm.startsWith('gamedata/weapons/') && norm.endsWith('.blk') && !availSet.has(norm)) {
                  availSet.add(norm);
                  availableBlks.push(norm);
                }
              }
            }
          }
        }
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

      // POST /api/vehicle
      if (req.method === 'POST' && apiPath === '/vehicle') {
        const payload = parseJsonBody(req.body);
        if (!payload) return jsonResponse({ ok: false, error: 'INVALID_JSON' }, 400);
        const id = typeof payload.id === 'string' ? payload.id.trim() : '';
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);

        if (!store.baselines[id]) {
          store.baselines[id] = { ...item.currentValues };
        }
        const baseline = store.baselines[id]!;

        const rawOverrides = sanitizeWpcostOverrides(payload.overrides);
        const cleanedWpcost: Record<string, number> = {};
        for (const [key, val] of Object.entries(rawOverrides)) {
          if (baseline[key] === undefined || Math.abs(baseline[key]! - val) > 1e-6) {
            cleanedWpcost[key] = val;
          }
        }
        const cleanedWpcostRaw = sanitizeGenericBlkOps(payload.wpcostRawOps);
        const cleanedAces = sanitizeAcesPatches(payload.acesPatches);

        if (Object.keys(cleanedWpcost).length === 0 && cleanedWpcostRaw.length === 0 && cleanedAces.length === 0) {
          delete store.vehicles[id];
        } else {
          store.vehicles[id] = { wpcost: cleanedWpcost, wpcostRaw: cleanedWpcostRaw, aces: cleanedAces };
        }

        const effective = getEffectiveValues(item);
        applyOverridesToCatalogueEntry(item.catalogueRef, effective);
        applyOverridesToLiveEconomy(economyVehicles, id, effective);

        const stats = persistAndSync();
        ctx.logger.info(
          `saved overrides for ${id}: ${Object.keys(cleanedWpcost).length} wpcost, ${cleanedWpcostRaw.length} wpcostRaw, ${cleanedAces.length} aces files`,
        );

        return jsonResponse({
          ok: true,
          id,
          base: baseline,
          effective,
          overrides: cleanedWpcost,
          wpcostRawOps: cleanedWpcostRaw,
          acesPatches: cleanedAces,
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
            const baseline = store.baselines[vehId];
            if (item && baseline) {
              applyOverridesToCatalogueEntry(item.catalogueRef, baseline);
              applyOverridesToLiveEconomy(economyVehicles, vehId, baseline);
            }
          }
          const preservedSettings = { ...store.settings };
          store = createEmptyStore();
          store.settings = preservedSettings;
          const stats = persistAndSync();
          ctx.logger.info('reset all vehicle parameter overrides to default');
          return jsonResponse({ ok: true, resetAll: true, patchStats: stats });
        }

        const id = typeof payload.id === 'string' ? payload.id.trim() : '';
        const item = indexedById.get(id);
        if (!item) return jsonResponse({ ok: false, error: 'VEHICLE_NOT_FOUND' }, 404);

        const baseline = store.baselines[id] ?? item.currentValues;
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
          acesPatches: [],
          patchStats: stats,
        });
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
        };
        const jsonText = `${JSON.stringify(exportObj, null, 2)}\n`;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const backupsDir = join(ctx.modDir, 'backups');
        const fileName = `wto-vehicle-editor-backup-${stamp}.json`;
        const absPath = join(backupsDir, fileName);
        writeFileAtomicIfChanged(absPath, jsonText);
        ctx.logger.info(`exported backup to ${absPath}`);
        return jsonResponse({ ok: true, filePath: absPath, fileName, vehicleCount: Object.keys(store.vehicles).length });
      }

      // POST /api/import
      if (req.method === 'POST' && apiPath === '/import') {
        const payload = parseJsonBody(req.body);
        if (!payload || !payload.vehicles || typeof payload.vehicles !== 'object' || Array.isArray(payload.vehicles)) {
          return jsonResponse({ ok: false, error: 'INVALID_IMPORT_PAYLOAD' }, 400);
        }
        if (payload.settings && typeof payload.settings === 'object' && !Array.isArray(payload.settings)) {
          const s = payload.settings as Record<string, unknown>;
          if (typeof s.privateWeapons === 'boolean') {
            store.settings.privateWeapons = s.privateWeapons;
          }
        }
        let importedCount = 0;
        for (const [vehId, entry] of Object.entries(payload.vehicles as Record<string, unknown>)) {
          const item = indexedById.get(vehId);
          if (!item || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const rec = entry as Record<string, unknown>;
          const wpcost = sanitizeWpcostOverrides(rec.wpcost);
          const wpcostRaw = sanitizeGenericBlkOps(rec.wpcostRaw);
          const aces = sanitizeAcesPatches(rec.aces);
          if (Object.keys(wpcost).length === 0 && wpcostRaw.length === 0 && aces.length === 0) continue;
          if (!store.baselines[vehId]) {
            store.baselines[vehId] = { ...item.currentValues };
          }
          store.vehicles[vehId] = { wpcost, wpcostRaw, aces };
          const effective = getEffectiveValues(item);
          applyOverridesToCatalogueEntry(item.catalogueRef, effective);
          applyOverridesToLiveEconomy(economyVehicles, vehId, effective);
          importedCount += 1;
        }
        const stats = persistAndSync();
        ctx.logger.info(`imported overrides for ${importedCount} vehicles`);
        return jsonResponse({ ok: true, importedCount, patchStats: stats });
      }

      // POST /api/batch (apply bulk economy preset or reset to currently filtered vehicles)
      if (req.method === 'POST' && apiPath === '/batch') {
        const payload = parseJsonBody(req.body);
        if (!payload || typeof payload.action !== 'string') {
          return jsonResponse({ ok: false, error: 'INVALID_BATCH_PAYLOAD' }, 400);
        }
        const action = payload.action;
        const filterObj = (payload.filter && typeof payload.filter === 'object' && !Array.isArray(payload.filter))
          ? (payload.filter as Record<string, unknown>)
          : {};
        const q = typeof filterObj.q === 'string' ? filterObj.q.trim().toLowerCase() : '';
        const country = typeof filterObj.country === 'string' ? filterObj.country.trim() : '';
        const unitClass = typeof filterObj.unitClass === 'string' ? filterObj.unitClass.trim() : '';
        const rankFilter = filterObj.rank ? Number(filterObj.rank) : 0;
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
        ): AcesPatchEntry[] => {
          const low = targetBlk.replaceAll('\\', '/').toLowerCase();
          const opKey = `${pathArr.join('/')}/${name}`.toLowerCase();
          return patches
            .map((p) => {
              if (p.targetBlk.replaceAll('\\', '/').toLowerCase() !== low) return p;
              return { targetBlk: low, ops: p.ops.filter((o) => `${o.path.join('/')}/${o.name}`.toLowerCase() !== opKey) };
            })
            .filter((p) => p.ops.length > 0);
        };

        const targets: IndexedVehicle[] = [];
        for (const item of indexedList) {
          const isModified = Boolean(store.vehicles[item.id]);
          if (onlyModified && !isModified) continue;
          if (country && item.country !== country) continue;
          if (unitClass && item.unitClass !== unitClass) continue;
          const eff = getEffectiveValues(item);
          if (rankFilter > 0 && eff.rank !== rankFilter) continue;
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
        for (const item of targets) {
          if (action === 'resetFiltered') {
            if (!store.vehicles[item.id]) continue;
            const baseline = store.baselines[item.id] ?? item.currentValues;
            delete store.vehicles[item.id];
            applyOverridesToCatalogueEntry(item.catalogueRef, baseline);
            applyOverridesToLiveEconomy(economyVehicles, item.id, baseline);
            affectedCount += 1;
            continue;
          }

          if (!store.baselines[item.id]) {
            store.baselines[item.id] = { ...item.currentValues };
          }
          const base = store.baselines[item.id]!;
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
                    const before = nextAces;
                    nextAces = removeBlkOp(nextAces, blkPath, p.path, p.name);
                    if (nextAces !== before) vehChanged = true;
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
            store.vehicles[item.id] = {
              wpcost: sanitizeWpcostOverrides(nextWpcost),
              wpcostRaw: existing.wpcostRaw,
              aces: nextAces,
            };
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

          store.vehicles[item.id] = {
            wpcost: sanitizeWpcostOverrides(nextWpcost),
            wpcostRaw: existing.wpcostRaw,
            aces: existing.aces,
          };
          const effective = getEffectiveValues(item);
          applyOverridesToCatalogueEntry(item.catalogueRef, effective);
          applyOverridesToLiveEconomy(economyVehicles, item.id, effective);
          affectedCount += 1;
        }

        const stats = persistAndSync();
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
        const stats = persistAndSync();
        ctx.logger.info(`updated settings: privateWeapons=${store.settings.privateWeapons}`);
        return jsonResponse({ ok: true, settings: store.settings, patchStats: stats });
      }

      return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
    });
  },
};
