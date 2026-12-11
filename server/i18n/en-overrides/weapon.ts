import type { ParamMetaEn } from "../types.ts";

/** English overrides for the weapon domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_WEAPON: Readonly<Record<string, ParamMetaEn>> = {
  "gun__recoilControlMult": {
    label: "Aim recoil share",
    effect: "Fraction of each shot's recoil impulse applied to the aim offset; lower values push the crosshair less because the rest only kicks the view model.",
  },
  hitPower: {
    label: "Hit power (points)",
    effect: "Base damage power of the round (e.g. 260 for a 120 mm cannon), multiplied by the distance falloff curve. This is not electrical power.",
  },
  nearArmorPower: {
    label: "Close-range armour penetration (engine values, units unconfirmed)",
    effect: "Close-range penetration pair of the round (stock shape [penetration, distance]); no client-side consumer was found, so the units stay unconfirmed.",
  },
};
