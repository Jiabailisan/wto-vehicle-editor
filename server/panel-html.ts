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
  COMMON_PARAM_GROUPS,
  CONTEXT_PARAM_META,
  DOMAIN_PARAM_META,
  DOMAIN_PARAM_META_EN,
  DOMAIN_PATH_RULES,
  DOMAIN_SECTION_RULES,
  PARAM_META_EXACT,
  PRIORITY_PARAM_NAMES,
  SENSOR_PARAM_META,
  WEAPON_PARAM_META,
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

export const PANEL_ASSET_VERSION = '1.6.12';

const WEB_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');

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
  const tpl = readFileSync(join(WEB_DIR, 'panel.html'), 'utf8');
  const vars = versions ?? panelAssetVersions();
  let html = tpl.replaceAll('{{ASSET_VERSION}}', PANEL_ASSET_VERSION);
  for (const key of ['CSS', 'I18N', 'TUNING', 'APP']) {
    html = html.replaceAll('{{ASSET_VERSION_' + key + '}}', vars[key] ?? PANEL_ASSET_VERSION);
  }
  return html;
}

export function renderPanelI18nJs(): string {
  const paramMetaJson = JSON.stringify(PARAM_META_EXACT);
  const domainParamMetaJson = JSON.stringify(DOMAIN_PARAM_META);
  const domainParamMetaEnJson = JSON.stringify(DOMAIN_PARAM_META_EN);
  const domainPathRulesJson = JSON.stringify(DOMAIN_PATH_RULES);
  const sensorMetaJson = JSON.stringify(SENSOR_PARAM_META);
  const weaponMetaJson = JSON.stringify(WEAPON_PARAM_META);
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
const DOMAIN_PARAM_META = ${domainParamMetaJson};
const DOMAIN_PARAM_META_EN = ${domainParamMetaEnJson};
const DOMAIN_PATH_RULES = ${domainPathRulesJson};
const SENSOR_PARAM_META = ${sensorMetaJson};
const WEAPON_PARAM_META = ${weaponMetaJson};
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
