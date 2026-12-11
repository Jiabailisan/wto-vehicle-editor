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
      label: "Close-range armour penetration (engine values, units unconfirmed)",
      effect: "Close-range penetration pair of the round (stock shape [penetration, distance]); no client-side consumer was found, so the units stay unconfirmed.",
    },
  },
  wpcost: {
    repairCostPerMinArcade: { label: "Arcade repair cost per minute (SL/min)", effect: "Repair cost per minute in arcade; pairs with repairCostFullUpgradedArcade." },
    repairCostPerMinHistorical: { label: "Historical repair cost per minute (SL/min)", effect: "Repair cost per minute in historical battles." },
    repairCostPerMinSimulation: { label: "Simulator repair cost per minute (SL/min)", effect: "Repair cost per minute in simulator battles." },
    repairCostFullUpgradedArcade: { label: "Arcade fully-upgraded repair cost (SL)", effect: "Repair cost cap with all modifications installed." },
    repairCostFullUpgradedHistorical: { label: "Historical fully-upgraded repair cost (SL)", effect: "Repair cost cap with all modifications installed." },
    repairCostFullUpgradedSimulation: { label: "Simulator fully-upgraded repair cost (SL)", effect: "Repair cost cap with all modifications installed." },
    avgAwardArcade: { label: "Arcade average award (SL)", effect: "Average battle reward used by the economy and the stat card." },
    avgAwardHistorical: { label: "Historical average award (SL)", effect: "Average battle reward used by the economy." },
    avgAwardSimulation: { label: "Simulator average award (SL)", effect: "Average battle reward used by the economy." },
    battleTimeAwardArcade: { label: "Arcade battle-time award coefficient", effect: "Reward coefficient for battle time; the formula is engine-side." },
    battleTimeAwardHistorical: { label: "Historical battle-time award coefficient", effect: "Reward coefficient for battle time." },
    battleTimeAwardSimulation: { label: "Simulator battle-time award coefficient", effect: "Reward coefficient for battle time." },
    battleTimeArcade: { label: "Arcade average battle time (engine value, unit unconfirmed)", effect: "Average battle time used by the economy; stock 72-81, no client-side consumer." },
    battleTimeHistorical: { label: "Historical average battle time (engine value, unit unconfirmed)", effect: "Average battle time used by the economy; unit unconfirmed." },
    battleTimeSimulation: { label: "Simulator average battle time (engine value, unit unconfirmed)", effect: "Average battle time used by the economy; unit unconfirmed." },
    repairTimeHrsArcade: { label: "Arcade repair time (h)", effect: "Repair hours after the vehicle is destroyed; the Hrs suffix means hours." },
    repairTimeHrsHistorical: { label: "Historical repair time (h)", effect: "Repair hours after the vehicle is destroyed." },
    repairTimeHrsSimulation: { label: "Simulator repair time (h)", effect: "Repair hours after the vehicle is destroyed." },
    repairTimeHrsNoCrewArcade: { label: "Arcade repair time without crew (h)", effect: "Repair hours with an untrained crew." },
    repairTimeHrsNoCrewHistorical: { label: "Historical repair time without crew (h)", effect: "Repair hours with an untrained crew." },
    repairTimeHrsNoCrewSimulation: { label: "Simulator repair time without crew (h)", effect: "Repair hours with an untrained crew." },
    weaponmask: { label: "Weapon mount bitmask", effect: "Bitmask of mount slots this weapon accepts; combine bits, it is not a count." },
    weaponDamage: { label: "Weapon damage (engine value, meaning unconfirmed)", effect: "Damage-related value; stock 44346, no client-side consumer." },
    totalBombCount: { label: "Total bombs carried", effect: "Number of bombs in this loadout." },
    totalBombRocketMass: { label: "Total bomb/rocket mass (engine value, unit unconfirmed)", effect: "Total mass of bombs and rockets in this loadout; stock 4335." },
    totalGuidedBombMass: { label: "Total guided-bomb mass (engine value, unit unconfirmed)", effect: "Total mass of guided bombs in this loadout; stock 4082." },
    mass_per_sec: { label: "Mass delivered per second (engine value, unit unconfirmed)", effect: "Loadout mass per second; stock about 10." },
    hasCountermeasures: { label: "Carries countermeasures", effect: "Whether this loadout includes flares/chaff." },
    isWeaponForCustomSlot: { label: "Usable in custom loadout slots", effect: "Whether this weapon may be placed in a custom loadout." },
    allowed: { label: "Allowed in this mode", effect: "Under GameModeRestrictions, marks whether the weapon is allowed in that mode." },
    index: { label: "Slot index", effect: "Slot index inside a custom loadout." },
    maxCount: { label: "Maximum count", effect: "Maximum number carried or stacked for this modification/item." },
    ammoCount: { label: "Ammo count", effect: "Ammunition provided by this modification." },
    validIfBought: { label: "Applies after purchase", effect: "The entry only applies once the modification is bought." },
    atgmMaxDistance: { label: "ATGM maximum range (engine value, unit unconfirmed)", effect: "Stock 11000; no client-side consumer, unit unconfirmed." },
    crewTotalCount: { label: "Total crew (people)", effect: "Crew size used by the stat card and crew skills." },
    needBuyToOpenNextInTier1: { label: "Purchases to unlock next tier (Tier 1)", effect: "How many vehicles in this tier must be bought to unlock the next tier." },
    needBuyToOpenNextInTier2: { label: "Purchases to unlock next tier (Tier 2)", effect: "How many vehicles in this tier must be bought to unlock the next tier." },
    needBuyToOpenNextInTier3: { label: "Purchases to unlock next tier (Tier 3)", effect: "How many vehicles in this tier must be bought to unlock the next tier." },
    needBuyToOpenNextInTier4: { label: "Purchases to unlock next tier (Tier 4)", effect: "How many vehicles in this tier must be bought to unlock the next tier." },
    speed: { label: "Stat-card top speed (engine value, unit unconfirmed)", effect: "Stock 50; stat-card value, not the physics top speed." },
    turretSpeed: { label: "Stat-card turret speed pair (engine value, unit unconfirmed)", effect: "Stock shape [30, 10], shown on the stat card." },
    bulletsIconParam: { label: "Ammo icon parameter index (UI)", effect: "Icon display parameter, UI only." },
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
  },
  sensor: {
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
  },
  global: {
    engineExtinguishFireSpeed: {
      label: "Airstream fire-extinguish speed (engine value, unit unconfirmed)",
      effect: "Airspeed that can blow out an engine fire. Stock presets use 100-400 and 0-55; with no comment or client-side consumer, km/h or m/s cannot be asserted.",
    },
    fireDamagePower: {
      label: "Fire damage rate (engine value, time basis unconfirmed)",
      effect: "Damage rate while burning; fireDamagePowerRel is the relative variant. No client-side consumer was found, so whether it is per second needs in-game verification.",
    },
  },
};
