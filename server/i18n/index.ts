export type { CommonGroupRule, ContextParamRule, ParamDomain, ParamMeta, ParamMetaEn, PathLabelRule, SectionRule } from "./types.ts";
export { PARAM_META_EXACT, PRIORITY_PARAM_NAMES, SHARED_CONTEXT_RULES } from "./common.ts";
export { AIR_SHARED_PARAM_META } from "./air-shared.ts";
export { WPCOST_PARAM_META, WPCOST_SECTION_RULES } from "./wpcost.ts";
export { GROUND_COMMON_GROUPS, GROUND_CONTEXT_RULES, GROUND_PARAM_META, GROUND_SECTION_RULES } from "./ground.ts";
export { AIRCRAFT_COMMON_GROUPS, AIRCRAFT_CONTEXT_RULES, AIRCRAFT_PARAM_META, AIRCRAFT_SECTION_RULES } from "./aircraft.ts";
export { HELICOPTER_COMMON_GROUPS, HELICOPTER_CONTEXT_RULES, HELICOPTER_PARAM_META, HELI_SECTION_RULES } from "./helicopter.ts";
export { NAVAL,
  NAVAL_COMMON_GROUPS, NAVAL_CONTEXT_RULES, NAVAL_PARAM_META, NAVAL_SECTION_RULES } from "./naval.ts";
export { WEAPON_FAMILY_CD, WEAPON_FAMILY_G, WEAPON_FAMILY_TORP, WEAPON_FAMILY_WF,
  WEAPON_CONTEXT_RULES, WEAPON_PARAM_META, WEAPON_PARAM_META_EN, WEAPON_SECTION_RULES } from "./weapon.ts";
export { SENSOR_CONTEXT_RULES, SENSOR_PARAM_META, SENSOR_SECTION_RULES } from "./sensor.ts";
export { GLOBAL_BAL, GLOBAL_FAMILY_FAM, GLOBAL_FAMILY_KW,
  GLOBAL_CONTEXT_RULES, GLOBAL_PARAM_META, GLOBAL_PARAM_META_EN, GLOBAL_SECTION_RULES } from "./global.ts";
export { INFANTRY_WEAPON_COMMON_GROUPS, INFANTRY_WEAPON_CONTEXT_RULES, INFANTRY_WEAPON_EN_META, INFANTRY_WEAPON_PARAM_META, INFANTRY_WEAPON_PATH_RULES, INFANTRY_WEAPON_SECTION_RULES } from "./infantry-weapon.ts";
export { INFANTRY_UNIT_COMMON_GROUPS, INFANTRY_UNIT_CONTEXT_RULES, INFANTRY_UNIT_EN_META, INFANTRY_UNIT_PARAM_META, INFANTRY_UNIT_SECTION_RULES } from "./infantry-unit.ts";
export { EN_PARAM_META_OVERRIDES } from "./en-overrides.ts";
export type { EvidenceEntry } from "./evidence-ledger.ts";
export { EVIDENCE_LEDGER } from "./evidence-ledger.ts";

import type { CommonGroupRule, ContextParamRule, ParamDomain, ParamMeta, ParamMetaEn, PathLabelRule, SectionRule } from "./types.ts";
import { SHARED_CONTEXT_RULES } from "./common.ts";
import { WPCOST_PARAM_META } from "./wpcost.ts";
import { GROUND_COMMON_GROUPS, GROUND_CONTEXT_RULES, GROUND_PARAM_META, GROUND_SECTION_RULES } from "./ground.ts";
import { AIRCRAFT_COMMON_GROUPS, AIRCRAFT_CONTEXT_RULES, AIRCRAFT_PARAM_META, AIRCRAFT_SECTION_RULES } from "./aircraft.ts";
import { HELICOPTER_COMMON_GROUPS, HELICOPTER_CONTEXT_RULES, HELICOPTER_PARAM_META, HELI_SECTION_RULES } from "./helicopter.ts";
import { NAVAL_COMMON_GROUPS, NAVAL_CONTEXT_RULES, NAVAL_PARAM_META, NAVAL_SECTION_RULES } from "./naval.ts";
import { WEAPON_CONTEXT_RULES, WEAPON_PARAM_META, WEAPON_PARAM_META_EN, WEAPON_SECTION_RULES } from "./weapon.ts";
import { SENSOR_CONTEXT_RULES, SENSOR_PARAM_META, SENSOR_SECTION_RULES } from "./sensor.ts";
import { GLOBAL_CONTEXT_RULES, GLOBAL_PARAM_META, GLOBAL_PARAM_META_EN, GLOBAL_SECTION_RULES } from "./global.ts";
import { INFANTRY_WEAPON_COMMON_GROUPS, INFANTRY_WEAPON_CONTEXT_RULES, INFANTRY_WEAPON_EN_META, INFANTRY_WEAPON_PARAM_META, INFANTRY_WEAPON_PATH_RULES, INFANTRY_WEAPON_SECTION_RULES } from "./infantry-weapon.ts";
import { INFANTRY_UNIT_COMMON_GROUPS, INFANTRY_UNIT_CONTEXT_RULES, INFANTRY_UNIT_EN_META, INFANTRY_UNIT_PARAM_META, INFANTRY_UNIT_SECTION_RULES } from "./infantry-unit.ts";
import { EN_PARAM_META_OVERRIDES } from "./en-overrides.ts";

/** Combined L1 context-sensitive rules: domain-specific context rules first, then shared context rules. */
export const CONTEXT_PARAM_META: readonly ContextParamRule[] = [
  ...GLOBAL_CONTEXT_RULES,
  ...GROUND_CONTEXT_RULES,
  ...AIRCRAFT_CONTEXT_RULES,
  ...HELICOPTER_CONTEXT_RULES,
  ...NAVAL_CONTEXT_RULES,
  ...WEAPON_CONTEXT_RULES,
  ...SENSOR_CONTEXT_RULES,
 ...INFANTRY_WEAPON_CONTEXT_RULES,
  ...INFANTRY_UNIT_CONTEXT_RULES,
 ...SHARED_CONTEXT_RULES,
];

/** Per-domain dedicated parameter dictionaries for all 10 top-level categories. */
export const DOMAIN_PARAM_META: Readonly<Record<ParamDomain, Readonly<Record<string, ParamMeta>>>> = {
  wpcost: WPCOST_PARAM_META,
  ground: GROUND_PARAM_META,
  aircraft: AIRCRAFT_PARAM_META,
  helicopter: HELICOPTER_PARAM_META,
  naval: NAVAL_PARAM_META,
  weapon: WEAPON_PARAM_META,
  sensor: SENSOR_PARAM_META,
  global: GLOBAL_PARAM_META,
  infantry_weapon: INFANTRY_WEAPON_PARAM_META,
  infantry_unit: INFANTRY_UNIT_PARAM_META,
};

/** English labels/effects per domain, where a domain needs more than the generic humanized text. */
export const DOMAIN_PARAM_META_EN: Readonly<Partial<Record<ParamDomain, Readonly<Record<string, ParamMetaEn>>>>> = {
  ...EN_PARAM_META_OVERRIDES,
  // Weapon: full EN dictionary (domain module) merged over the reworded-field overrides.
  weapon: { ...WEAPON_PARAM_META_EN, ...EN_PARAM_META_OVERRIDES.weapon },
  // Global: high-impact EN fields (domain module) merged over the reworded-field overrides.
  global: { ...GLOBAL_PARAM_META_EN, ...EN_PARAM_META_OVERRIDES.global },
  infantry_weapon: INFANTRY_WEAPON_EN_META,
  infantry_unit: INFANTRY_UNIT_EN_META,
};

/** Name-agnostic rules for keyed object blocks, per domain. */
export const DOMAIN_PATH_RULES: Readonly<Partial<Record<ParamDomain, readonly PathLabelRule[]>>> = {
  infantry_weapon: INFANTRY_WEAPON_PATH_RULES,
};

export const DOMAIN_SECTION_RULES: Readonly<Record<Exclude<ParamDomain, "wpcost">, readonly SectionRule[]>> = {
  ground: GROUND_SECTION_RULES,
  aircraft: AIRCRAFT_SECTION_RULES,
  helicopter: HELI_SECTION_RULES,
  naval: NAVAL_SECTION_RULES,
  weapon: WEAPON_SECTION_RULES,
  sensor: SENSOR_SECTION_RULES,
  global: GLOBAL_SECTION_RULES,
  infantry_weapon: INFANTRY_WEAPON_SECTION_RULES,
  infantry_unit: INFANTRY_UNIT_SECTION_RULES,
};

export const COMMON_PARAM_GROUPS: Readonly<Record<"ground" | "aircraft" | "helicopter" | "naval" | "infantry_weapon" | "infantry_unit", readonly CommonGroupRule[]>> = {
  ground: GROUND_COMMON_GROUPS,
  aircraft: AIRCRAFT_COMMON_GROUPS,
  helicopter: HELICOPTER_COMMON_GROUPS,
  naval: NAVAL_COMMON_GROUPS,
  infantry_weapon: INFANTRY_WEAPON_COMMON_GROUPS,
  infantry_unit: INFANTRY_UNIT_COMMON_GROUPS,
};
