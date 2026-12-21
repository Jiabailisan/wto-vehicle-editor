/**
 * Asset loader for the In-Game Vehicle Parameter Editor web panel.
 * Reads standalone static files from `web/` (panel.html, panel.css, tuning.css, tuning.js, app.js)
 * and serializes `param-i18n.ts` dictionaries into `/assets/i18n.js`.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AIR_SHARED_PARAM_META,
  COMMON_PARAM_GROUPS,
  CONTEXT_PARAM_META,
  DOMAIN_PARAM_META,
  DOMAIN_PARAM_META_EN,
  DOMAIN_PATH_RULES,
  DOMAIN_SECTION_RULES,
  PARAM_META_EXACT,
  PRIORITY_PARAM_NAMES,
  WPCOST_SECTION_RULES,
  GLOBAL_BAL,
  GLOBAL_FAMILY_FAM,
  GLOBAL_FAMILY_KW,
  NAVAL,
  WEAPON_FAMILY_CD,
  WEAPON_FAMILY_G,
  WEAPON_FAMILY_TORP,
  WEAPON_FAMILY_WF,
} from './param-i18n.ts';
import { TUNING_CSS, TUNING_SCRIPT } from './panel-tuning.ts';

const MOD_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB_DIR = join(MOD_ROOT, 'web');

function readManifestVersion(): string {
  try {
    const manifestText = readFileSync(join(MOD_ROOT, 'mod.jsonc'), 'utf8');
    const match = /"version"\s*:\s*"([^"]+)"/.exec(manifestText);
    if (match?.[1]) return match[1];
  } catch {
    // Fallback below
  }
  return '1.6.15';
}

export const PANEL_ASSET_VERSION = readManifestVersion();

let cachedPanelHtmlTemplate: string | undefined;

function getPanelHtmlTemplate(): string {
  if (cachedPanelHtmlTemplate === undefined) {
    cachedPanelHtmlTemplate = readFileSync(join(WEB_DIR, 'panel.html'), 'utf8');
  }
  return cachedPanelHtmlTemplate;
}

/**
 * Cache busting is derived from the asset bytes, never from a hand-bumped version string.
 * A stale `?v=` once kept a whole panel build in the browser cache (an asset changed but the
 * version did not), so every asset now carries the hash of exactly the bytes served with it.
 */
export type PanelAssetName = 'panel.css' | 'i18n.js' | 'tuning.js' | 'app.js';

export function panelAssetVersion(body: string): string {
  return createHash('sha256').update(body, 'utf8').digest('hex').slice(0, 12);
}

/** One read per asset, so the served bytes and their `?v=` can never disagree. */
export function renderPanelAssets(): Record<PanelAssetName, string> {
  return {
    'panel.css': renderPanelCss(),
    'i18n.js': renderPanelI18nJs(),
    'tuning.js': renderPanelTuningJs(),
    'app.js': renderPanelAppJs(),
  };
}

/** `?v=` values keyed by the placeholder suffix used in panel.html. */
export function panelAssetVersions(assets?: Record<PanelAssetName, string>): Record<string, string> {
  const bodies = assets ?? renderPanelAssets();
  return {
    CSS: panelAssetVersion(bodies['panel.css']),
    I18N: panelAssetVersion(bodies['i18n.js']),
    TUNING: panelAssetVersion(bodies['tuning.js']),
    APP: panelAssetVersion(bodies['app.js']),
  };
}

export function renderPanelCss(): string {
  const baseCss = readFileSync(join(WEB_DIR, 'panel.css'), 'utf8');
  return `${baseCss}\n${TUNING_CSS}`;
}

export function renderPanelHtml(versions?: Record<string, string>): string {
  const tpl = getPanelHtmlTemplate();
  const vars = versions ?? panelAssetVersions();
  let html = tpl.replaceAll('{{ASSET_VERSION}}', PANEL_ASSET_VERSION);
  for (const key of ['CSS', 'I18N', 'TUNING', 'APP']) {
    html = html.replaceAll('{{ASSET_VERSION_' + key + '}}', vars[key] ?? PANEL_ASSET_VERSION);
  }
  return html;
}

function diffRecord<T>(
  full: Readonly<Record<string, T>>,
  base: Readonly<Record<string, T>>,
): { readonly delta: Record<string, T>; readonly deleted: string[] } {
  const delta: Record<string, T> = {};
  const deleted: string[] = [];
  for (const [k, v] of Object.entries(full)) {
    if (!Object.hasOwn(base, k) || JSON.stringify(base[k]) !== JSON.stringify(v)) {
      delta[k] = v;
    }
  }
  for (const k of Object.keys(base)) {
    if (!Object.hasOwn(full, k)) deleted.push(k);
  }
  return { delta, deleted };
}

export function renderPanelI18nJs(): string {
  const paramMetaJson = JSON.stringify(PARAM_META_EXACT);
  const airSharedJson = JSON.stringify(AIR_SHARED_PARAM_META);

  // Deduplicate shared dictionaries so AIR_SHARED_PARAM_META and global spreads are not serialized 3x.
  const airDiff = diffRecord(DOMAIN_PARAM_META.aircraft, AIR_SHARED_PARAM_META);
  const heliDiff = diffRecord(DOMAIN_PARAM_META.helicopter, AIR_SHARED_PARAM_META);
  const globalBase: Record<string, unknown> = {
    ...DOMAIN_PARAM_META.wpcost,
    ...DOMAIN_PARAM_META.ground,
    ...AIR_SHARED_PARAM_META,
    ...DOMAIN_PARAM_META.weapon,
  };
  const globalDiff = diffRecord(DOMAIN_PARAM_META.global, globalBase);

  const baseDomainMeta = {
    wpcost: DOMAIN_PARAM_META.wpcost,
    ground: DOMAIN_PARAM_META.ground,
    naval: DOMAIN_PARAM_META.naval,
    weapon: DOMAIN_PARAM_META.weapon,
    sensor: DOMAIN_PARAM_META.sensor,
    infantry_weapon: DOMAIN_PARAM_META.infantry_weapon,
    infantry_unit: DOMAIN_PARAM_META.infantry_unit,
  };

  const enGlobalBase: Record<string, unknown> = {
    ...(DOMAIN_PARAM_META_EN.wpcost ?? {}),
    ...(DOMAIN_PARAM_META_EN.ground ?? {}),
    ...(DOMAIN_PARAM_META_EN.aircraft ?? {}),
    ...(DOMAIN_PARAM_META_EN.weapon ?? {}),
  };
  const enGlobalDiff = diffRecord(DOMAIN_PARAM_META_EN.global ?? {}, enGlobalBase);
  const baseDomainMetaEn: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(DOMAIN_PARAM_META_EN)) {
    if (k !== 'global') baseDomainMetaEn[k] = v;
  }

  const domainPathRulesJson = JSON.stringify(DOMAIN_PATH_RULES);
  const contextMetaJson = JSON.stringify(CONTEXT_PARAM_META);
  const priorityJson = JSON.stringify(PRIORITY_PARAM_NAMES);
  const domainSectionsJson = JSON.stringify(DOMAIN_SECTION_RULES);
  const commonGroupsJson = JSON.stringify(COMMON_PARAM_GROUPS);
  const wpcostSectionsJson = JSON.stringify(WPCOST_SECTION_RULES);
  const globalBalJson = JSON.stringify(GLOBAL_BAL);
  const globalFamJson = JSON.stringify(GLOBAL_FAMILY_FAM);
  const globalKwJson = JSON.stringify(GLOBAL_FAMILY_KW);
  const navalJson = JSON.stringify(NAVAL);
  const weaponCdJson = JSON.stringify(WEAPON_FAMILY_CD);
  const weaponGJson = JSON.stringify(WEAPON_FAMILY_G);
  const weaponTorpJson = JSON.stringify(WEAPON_FAMILY_TORP);
  const weaponWfJson = JSON.stringify(WEAPON_FAMILY_WF);

  return `const PARAM_META_EXACT = ${paramMetaJson};
const __AIR_SHARED = ${airSharedJson};
function __mergeMeta(bases, delta, deleted) {
  const out = {};
  for (let i = 0; i < bases.length; i++) Object.assign(out, bases[i]);
  if (deleted && deleted.length) { for (let i = 0; i < deleted.length; i++) delete out[deleted[i]]; }
  return Object.assign(out, delta);
}
const DOMAIN_PARAM_META = (function() {
  const m = ${JSON.stringify(baseDomainMeta)};
  m.aircraft = __mergeMeta([__AIR_SHARED], ${JSON.stringify(airDiff.delta)}, ${JSON.stringify(airDiff.deleted)});
  m.helicopter = __mergeMeta([__AIR_SHARED], ${JSON.stringify(heliDiff.delta)}, ${JSON.stringify(heliDiff.deleted)});
  m.global = __mergeMeta([m.wpcost, m.ground, __AIR_SHARED, m.weapon], ${JSON.stringify(globalDiff.delta)}, ${JSON.stringify(globalDiff.deleted)});
  return m;
})();
const DOMAIN_PARAM_META_EN = (function() {
  const m = ${JSON.stringify(baseDomainMetaEn)};
  m.global = __mergeMeta([m.wpcost || {}, m.ground || {}, m.aircraft || {}, m.weapon || {}], ${JSON.stringify(enGlobalDiff.delta)}, ${JSON.stringify(enGlobalDiff.deleted)});
  return m;
})();
const DOMAIN_PATH_RULES = ${domainPathRulesJson};
const CONTEXT_PARAM_META = ${contextMetaJson};
const PRIORITY_SET = new Set(${priorityJson}.map((s) => s.toLowerCase()));
const DOMAIN_SECTION_RULES = ${domainSectionsJson};
const COMMON_PARAM_GROUPS = ${commonGroupsJson};
const WPCOST_SECTION_RULES = ${wpcostSectionsJson};
const GLOBAL_BAL = ${globalBalJson};
const GLOBAL_FAMILY_FAM = ${globalFamJson};
const GLOBAL_FAMILY_KW = ${globalKwJson};
const NAVAL = ${navalJson};
const WEAPON_FAMILY_CD = ${weaponCdJson};
const WEAPON_FAMILY_G = ${weaponGJson};
const WEAPON_FAMILY_TORP = ${weaponTorpJson};
const WEAPON_FAMILY_WF = ${weaponWfJson};
`;
}

export function renderPanelTuningJs(): string {
  return TUNING_SCRIPT;
}

export function renderPanelAppJs(): string {
  return readFileSync(join(WEB_DIR, 'app.js'), 'utf8');
}
