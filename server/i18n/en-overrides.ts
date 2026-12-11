import type { ParamDomain, ParamMetaEn } from "./types.ts";
import { EN_OVERRIDES_WEAPON } from "./en-overrides/weapon.ts";
import { EN_OVERRIDES_WPCOST } from "./en-overrides/wpcost.ts";
import { EN_OVERRIDES_GROUND } from "./en-overrides/ground.ts";
import { EN_OVERRIDES_AIRCRAFT } from "./en-overrides/aircraft.ts";
import { EN_OVERRIDES_HELICOPTER } from "./en-overrides/helicopter.ts";
import { EN_OVERRIDES_NAVAL } from "./en-overrides/naval.ts";
import { EN_OVERRIDES_SENSOR } from "./en-overrides/sensor.ts";
import { EN_OVERRIDES_GLOBAL } from "./en-overrides/global.ts";
import { EN_OVERRIDES_GLOBAL_A } from "./en-overrides/global-a.ts";
import { EN_OVERRIDES_GLOBAL_B } from "./en-overrides/global-b.ts";
import { EN_OVERRIDES_GLOBAL_C } from "./en-overrides/global-c.ts";

/**
 * English overrides for the vehicle/sensor/global fields whose Chinese entry was reworded for
 * accuracy. Every touched field gets both languages, so the panel never shows a Chinese label
 * with a generic English fallback (or the other way round).
 */
export const EN_PARAM_META_OVERRIDES: Readonly<Partial<Record<ParamDomain, Readonly<Record<string, ParamMetaEn>>>>> = {
  weapon: EN_OVERRIDES_WEAPON,
  wpcost: EN_OVERRIDES_WPCOST,
  ground: EN_OVERRIDES_GROUND,
  aircraft: EN_OVERRIDES_AIRCRAFT,
  helicopter: EN_OVERRIDES_HELICOPTER,
  naval: EN_OVERRIDES_NAVAL,
  sensor: EN_OVERRIDES_SENSOR,
  global: { ...EN_OVERRIDES_GLOBAL_A, ...EN_OVERRIDES_GLOBAL_B, ...EN_OVERRIDES_GLOBAL_C, ...EN_OVERRIDES_GLOBAL },
};