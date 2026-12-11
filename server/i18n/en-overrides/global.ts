import type { ParamMetaEn } from "../types.ts";

/** English overrides for the global domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_GLOBAL: Readonly<Record<string, ParamMetaEn>> = {
  engineExtinguishFireSpeed: {
    label: "Airstream fire-extinguish speed (engine value, unit unconfirmed)",
    effect: "Airspeed that can blow out an engine fire. Stock presets use 100-400 and 0-55; with no comment or client-side consumer, km/h or m/s cannot be asserted.",
  },
  fireDamagePower: {
    label: "Fire damage rate (engine value, time basis unconfirmed)",
    effect: "Damage rate while burning; fireDamagePowerRel is the relative variant. No client-side consumer was found, so whether it is per second needs in-game verification.",
  },
};
