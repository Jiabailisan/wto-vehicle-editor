import type { ParamMetaEn } from "../types.ts";

/** English overrides for the naval domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_NAVAL: Readonly<Record<string, ParamMetaEn>> = {
  velRange: { label: "Target speed band (filter range)", effect: "Filters AI engagement/weapon targets by speed [min, max]; unit unconfirmed, do not reuse the ground m/s." },
  altRange: { label: "Target altitude band (filter range)", effect: "Filters engagement targets by altitude [min, max]; unit unconfirmed." },
  distRange: { label: "Target line-of-sight distance band (filter range)", effect: "Filters targets by line-of-sight distance; unit unconfirmed." },
  groundRangeRange: { label: "Target horizontal distance band (filter range)", effect: "Filters targets by horizontal distance; unit unconfirmed." },
  massRange: { label: "Target mass/tonnage band (filter range)", effect: "Filters targets by mass; unit unconfirmed, do not reuse the ground tonne label." },
  priority: { label: "Priority weight", effect: "Priority of this entry in its queue or engagement system." },
  targetMsl: { label: "AI intercepts incoming missiles", effect: "True lets this CIWS/secondary gun lock and intercept incoming missiles." },
  shellGroundRangeMax: { label: "AI maximum ground/surface fire range (filter range)", effect: "Farthest range at which AI secondary guns fire at ground/surface targets; unit unconfirmed." },
  targetPriorityDefault: { label: "AI default target priority score", effect: "Default engagement weight when no special rule matches." },
  targetPriorityMin: { label: "AI minimum engagement priority", effect: "Targets below this threshold are ignored by the AI." },
  shellMassRange: { label: "AI interceptor shell mass band (filter range)", effect: "Mass band used by CIWS/AA to filter incoming rounds; unit unconfirmed." },
  shellSpeedRange: { label: "AI interceptor shell speed band (filter range)", effect: "Speed band used to filter incoming rounds; unit unconfirmed." },
  anchorPos: { label: "Anchor position [x,y,z]", effect: "Anchor position relative to the hull." },
  waterSplashFx: { label: "Sailing water-splash FX resource (not cooling water)", effect: "Resource name of the water-splash effect while sailing; visual only." },
  waterSplashFxBow: { label: "Bow water-splash FX resource (not cooling water)", effect: "Resource name of the bow wave/splash effect; visual only." },
  hangarFlagCam: { label: "Hangar flag camera parameters", effect: "Camera used to show the flag in the hangar." },
  maxFwdSpeed: {
    label: "Ship maximum forward speed (engine value, unit unconfirmed)",
    effect: "Consumed by the engine/AI only; neither client code nor config comments give a conversion. Stock Yamato is 80 while ShipPhys/engines/maxSpeed is 14.04 m/s, but the two units cannot be proven equal; verify in game.",
  },
  maxRevSpeed: {
    label: "Ship maximum reverse speed (engine value, unit unconfirmed)",
    effect: "Consumed by the engine/AI only; no client-side conversion was found, so verify in game.",
  },
  head: {
    label: "Turret / weapon head bone node",
    effect: "Bone (for example bone_turret) that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
  },
  salvoAmount: {
    label: "Salvo amount (engine value, meaning unconfirmed)",
    effect: "The name suggests rounds per salvo, but no client-side consumer was found; meaning and unit need in-game verification.",
  },
};
