import type { ParamMetaEn } from "../types.ts";

/** English overrides for the aircraft domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_AIRCRAFT: Readonly<Record<string, ParamMetaEn>> = {
  TurbineTimeConstant: { label: "Turbine response time constant (unit unconfirmed)", effect: "Time-scale parameter for turbine-engine response, not the full throttle-response duration. Its unit, exact model and numerical effects remain unverified." },
  gearSinkRangeC: { label: "Landing-gear C-group compression range", effect: "Compression range for the C landing-gear group, usually the nose or tail wheel depending on the layout. Unit and physical versus visual implementation remain unverified." },
  gearSinkRangeLR: { label: "Landing-gear L/R-group compression range", effect: "Compression range for the left/right main landing-gear groups. Unit and physical versus visual implementation remain unverified." },
  power: { label: "Engine power parameter (unit unconfirmed)", effect: "Engine power-type parameter; meaning and unit depend on the engine Type (piston / turboprop / jet). No client-side consumer proves an hp unit — verify in game." },
  chuteFlapVarName: { label: "Parachute deploy animation variable (not flaps)", effect: "FM animation variable for the drag-chute deploy, grouped with chuteAnimVarName/chuteTimeScaleParam; it is not a flap." },
  azimuth: { label: "RWR receiver azimuth (angle unit unconfirmed)", effect: "Centre azimuth of this warning-receiver sector; no client-side conversion." },
  elevation: { label: "RWR receiver elevation (angle unit unconfirmed)", effect: "Centre elevation of this warning-receiver sector; no client-side conversion." },
  elevationWidth: { label: "RWR receiver elevation width (angle unit unconfirmed)", effect: "Vertical width of this warning-receiver sector; no client-side conversion." },
  lamp: { label: "RWR threat-type lamp index", effect: "Cockpit warning-lamp index bound to this threat type." },
  priorityLamp: { label: "RWR highest-threat lamp index", effect: "Cockpit lamp index for the highest-priority threat." },
  receiver: { label: "Linked RWR receiver index", effect: "External receiver antenna index bound to this lamp." },
  helmetDesignatorZone0: { label: "Helmet designator zone 0 range", effect: "Angle range of helmet designator zone 0." },
  helmetDesignatorZone1: { label: "Helmet designator zone 1 range", effect: "Angle range of helmet designator zone 1." },
  helmetDesignatorZone2: { label: "Helmet designator zone 2 range", effect: "Angle range of helmet designator zone 2." },
  helmetDesignatorZone3: { label: "Helmet designator zone 3 range", effect: "Angle range of helmet designator zone 3." },
  helmetDesignatorZone4: { label: "Helmet designator zone 4 range", effect: "Angle range of helmet designator zone 4." },
  hmdScreenBlockRad: { label: "HMD screen blocking radius (engine value)", effect: "Radius of the HMD screen blocking area." },
  targetingPodFov: { label: "Targeting pod field of view (engine value)", effect: "Field-of-view parameter of the targeting pod." },
  trimmer_indicator: { label: "Trimmer indicator parameter", effect: "Display parameter of the cockpit trim indicator." },
  shadowSphereMultiplier: { label: "Shadow sphere multiplier", effect: "Scale of the cockpit/airframe shadow bounding sphere; visual only." },
  fullAutopilotManeuverabilityModeTransition: { label: "Full-autopilot manoeuvre mode threshold", effect: "Threshold for switching manoeuvre modes in full autopilot." },
  fullAutopilotIndSpeedTransition: { label: "Full-autopilot IAS mode threshold (engine value)", effect: "Indicated-airspeed threshold for full-autopilot mode switching." },
  fullAutopilotVtolTransition: { label: "Full-autopilot VTOL threshold", effect: "Threshold for switching the VTOL mode in full autopilot." },
  tier: {
    label: "Modification tier (1–4)",
    effect: "Tier row of this modification in the modifications screen, used for grouping and research order; it does not change performance.",
  },
  head: {
    label: "Turret / weapon head bone node",
    effect: "Bone that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
  },
};
