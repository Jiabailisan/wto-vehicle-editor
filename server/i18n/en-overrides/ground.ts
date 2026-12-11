import type { ParamMetaEn } from "../types.ts";

/** English overrides for the ground domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_GROUND: Readonly<Record<string, ParamMetaEn>> = {
  steeringTau: { label: "Steering response time constant (engine value)", effect: "Filter time constant from steering input to hull deflection; lower steers more directly." },
  steeringSpd: { label: "Steering angular speed (engine value)", effect: "Maximum angular speed of the steering deflection." },
  steeringNeutralSpd: { label: "Steering return speed (engine value)", effect: "Speed at which steering returns to centre." },
  steeringSideGearRatio: { label: "Steering side gear ratio", effect: "Side gear ratio used while steering." },
  steeringToMaxGearRatio: { label: "Steering to max gear ratio", effect: "Gear ratio used when steering reaches the maximum." },
  steeringToEnableBrake: { label: "Steering-linked brake", effect: "Whether braking is applied at full steering lock." },
  steeringSensMult: { label: "Steering sensitivity multiplier", effect: "Multiplier on steering input sensitivity." },
  trackCntPeriod: { label: "Track contact-point period (engine value)", effect: "Update period of the track contact points." },
  planeStartSpeed: { label: "Support plane start speed (engine value)", effect: "Initial speed of the support aircraft when called in." },
  head: {
    label: "Turret / weapon head bone node",
    effect: "Bone (for example bone_turret) that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
  },
  tier: {
    label: "Modification tier (1–4)",
    effect: "Tier row of this modification in the modifications screen, used for grouping and research order; it does not change performance.",
  },
};
