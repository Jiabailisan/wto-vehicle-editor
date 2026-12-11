import type { ParamMetaEn } from "../types.ts";

/** English overrides for the sensor domain (split out of en-overrides.ts; one owner per file). */
export const EN_OVERRIDES_SENSOR: Readonly<Record<string, ParamMetaEn>> = {
  signalSfxName: { label: "Warning SFX event name", effect: "Sound event played for the threat warning; audio only." },
  weaponTargetsMax: { label: "Maximum simultaneous weapon targets", effect: "Upper bound on weapon targets this channel can engage/guide at once." },
  txAngle: { label: "Transmit antenna beam angle (unit unconfirmed)", effect: "Beam width of the transmit antenna; no client-side conversion." },
  txSidelobes: { label: "Transmit antenna sidelobe attenuation (dB, unconfirmed)", effect: "Sidelobe attenuation relative to the main lobe; unit unconfirmed." },
  rxAngle: { label: "Receive antenna beam angle (unit unconfirmed)", effect: "Beam width of the receive antenna; no client-side conversion." },
  launchedMissilesPredictedPositionsMax: { label: "Maximum predicted incoming missile positions", effect: "Upper bound on incoming missiles whose positions are predicted at once." },
  matchSector: { label: "Match by scan sector", effect: "Whether targets/signals are matched by scan sector." },
  trackedTargetsMax: { label: "Maximum simultaneous tracked targets", effect: "Upper bound on targets this channel can track at once." },
  targetRange: { label: "Target designation range band (unit unconfirmed)", effect: "Range band for target designation/acquisition; unit unconfirmed." },
  designationSourceType: { label: "Target designation source type (enum)", effect: "Enum of the designation source (cursor/HMD/optic)." },
  transmitter: { label: "Weapon RF transmitter channel", effect: "Weapon RF transmitter channel read by the RWR timeout check." },
  rangeTargetToSpot: { label: "Target-side spotting range (unit unconfirmed)", effect: "Spotting range computed from the target side." },
  rangeOwnerToSpot: { label: "Owner-side spotting range (unit unconfirmed)", effect: "Spotting range computed from the owner side." },
  targetUnderCueScanPattern: { label: "Cue-following scan pattern", effect: "True uses the scan pattern under the cursor/cue." },
  rcs: {
    label: "Reference target radar cross-section (engine value, unit unconfirmed)",
    effect: "Reference RCS used to calibrate detection range; no client-side consumer was found, and neither the unit nor the RCS-to-range conversion is proven, so do not infer the direction from the number.",
  },
  pulsePower: {
    label: "Pulse power (engine value, unit unconfirmed)",
    effect: "Transmitter pulse power; stock values (5000-70000) only show the magnitude, and no client-side consumer or unit comment exists.",
  },
  pulseWidth: {
    label: "Pulse width (engine value, unit unconfirmed)",
    effect: "Duration of one transmit pulse; stock values (4e-7 to 4e-6) have no client-side conversion or comment, so seconds/microseconds cannot be asserted.",
  },
  prf: {
    label: "Pulse repetition frequency (engine value, unit unconfirmed)",
    effect: "Pulses transmitted per second; stock values (600-7500) have no client-side consumer, so Hz cannot be asserted.",
  },
  azimuth: {
    label: "Antenna / receiver azimuth (engine value, unit unconfirmed)",
    effect: "Horizontal azimuth of this receiver or scan sector; the scan pattern block defines the covered range, but the unit is not confirmed in client code.",
  },
  elevation: {
    label: "Antenna / receiver elevation (engine value, unit unconfirmed)",
    effect: "Vertical elevation of this receiver or scan sector; the scan pattern block defines the covered range, but the unit is not confirmed in client code.",
  },
  elevationWidth: {
    label: "Elevation beam width (engine value, unit unconfirmed)",
    effect: "Vertical beam width of this receiver; the unit is not confirmed in client code.",
  },
  yawStabLimit: {
    label: "Horizontal stabiliser limit (engine value, unit unconfirmed)",
    effect: "Maximum compensation that keeps the antenna level while the carrier rolls or yaws; the unit is not confirmed in client code.",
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
};
