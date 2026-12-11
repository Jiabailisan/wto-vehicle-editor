import type { ParamDomain, ParamMetaEn } from "./types.ts";

/**
 * English overrides for the vehicle/sensor/global fields whose Chinese entry was reworded for
 * accuracy. Every touched field gets both languages, so the panel never shows a Chinese label
 * with a generic English fallback (or the other way round).
 */
export const EN_PARAM_META_OVERRIDES: Readonly<Partial<Record<ParamDomain, Readonly<Record<string, ParamMetaEn>>>>> = {
  weapon: {
    "gun__recoilControlMult": {
      label: "Aim recoil share",
      effect: "Fraction of each shot's recoil impulse applied to the aim offset; lower values push the crosshair less because the rest only kicks the view model.",
    },
    hitPower: {
      label: "Hit power (points)",
      effect: "Base damage power of the round (e.g. 260 for a 120 mm cannon), multiplied by the distance falloff curve. This is not electrical power.",
    },
    nearArmorPower: {
      label: "Close-range armour penetration [penetration, distance]",
      effect: "Penetration (mm) the round or its fragments can defeat at close range, paired with the distance. The damage system decides how it is applied.",
    },
  },
  ground: {
    head: {
      label: "Turret / weapon head bone node",
      effect: "Bone (for example bone_turret) that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
    },
    tier: {
      label: "Modification tier (1–4)",
      effect: "Tier row of this modification in the modifications screen, used for grouping and research order; it does not change performance.",
    },
  },
  aircraft: {
    tier: {
      label: "Modification tier (1–4)",
      effect: "Tier row of this modification in the modifications screen, used for grouping and research order; it does not change performance.",
    },
    head: {
      label: "Turret / weapon head bone node",
      effect: "Bone that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
    },
  },
  helicopter: {
    tier: {
      label: "Modification tier (1–4)",
      effect: "Tier row of this modification in the modifications screen, used for grouping and research order; it does not change performance.",
    },
    head: {
      label: "Turret / weapon head bone node",
      effect: "Bone that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
    },
  },
  naval: {
    maxFwdSpeed: {
      label: "Ship simplified / AI maximum forward speed (km/h)",
      effect: "Cap used by AI driving and simplified physics; the real ship top speed comes from ShipPhys/engines/maxSpeed (stock Yamato: 14.04 m/s).",
    },
    maxRevSpeed: {
      label: "Ship simplified / AI maximum reverse speed (km/h)",
      effect: "Cap used by AI driving and simplified physics; the real reverse speed comes from ShipPhys.",
    },
    head: {
      label: "Turret / weapon head bone node",
      effect: "Bone (for example bone_turret) that the turret or weapon head rotates around; keep the stock value unless the model is remapped.",
    },
    salvoAmount: {
      label: "Salvo size (rounds)",
      effect: "Rounds fired in one salvo; the weapon logic decides how the value is consumed, so verify a change in game.",
    },
  },
  sensor: {
    rcs: {
      label: "Reference target radar cross-section (m²)",
      effect: "Reference RCS used to calibrate detection range; the engine converts RCS into range, so do not infer the direction from the number alone.",
    },
    pulsePower: {
      label: "Pulse power (W)",
      effect: "Transmitter pulse power; one term of the radar range equation.",
    },
    pulseWidth: {
      label: "Pulse width (s)",
      effect: "Duration of one transmit pulse; shorter pulses improve range resolution.",
    },
    prf: {
      label: "Pulse repetition frequency (Hz)",
      effect: "Pulses transmitted per second; trades unambiguous range against velocity ambiguity.",
    },
    azimuth: {
      label: "Antenna / receiver azimuth (deg)",
      effect: "Horizontal azimuth of this receiver or scan sector; the scan pattern block defines the covered range.",
    },
    elevation: {
      label: "Antenna / receiver elevation (deg)",
      effect: "Vertical elevation of this receiver or scan sector; the scan pattern block defines the covered range.",
    },
    elevationWidth: {
      label: "Elevation beam width (deg)",
      effect: "Vertical beam width of this receiver, which sets height coverage and angular resolution.",
    },
    yawStabLimit: {
      label: "Horizontal stabiliser limit (deg)",
      effect: "Maximum compensation angle that keeps the antenna level while the carrier rolls or yaws; higher allows a wider stable range.",
    },
    sensorIndex: {
      label: "Linked sensor index",
      effect: "Sensor or radar channel index read by this action or mode.",
    },
    visibilityType: {
      label: "Visibility / detection type id",
      effect: "Visibility or detection type tag of this sensor entry; the engine interprets the value, so compare with similar entries before editing.",
    },
    maxUnambiguousValue: {
      label: "Maximum unambiguous value",
      effect: "Largest unambiguous range or Doppler measurement of this signal; the unit is defined by the containing block.",
    },
    mode: {
      label: "Mode name / id",
      effect: "Mode name or identifier of this sensor or UI entry, used to switch between modes.",
    },
  },
  global: {
    engineExtinguishFireSpeed: {
      label: "Airstream fire-extinguish speed (km/h)",
      effect: "Airspeed at which the airflow can blow out an engine fire; the stock presets use 100–400 km/h.",
    },
    fireDamagePower: {
      label: "Fire damage per second",
      effect: "Damage dealt per second while burning; the relative variant fireDamagePowerRel in the same preset overrides it when the preset marks the damage relative.",
    },
  },
};
