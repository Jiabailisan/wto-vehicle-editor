import type { ParamMetaEn } from "../types.ts";

/**
 * English for global fields whose reviewed Chinese already explains them (round-3 translation pass;
 * merged in en-overrides.ts). Segment C: the 133 fields of
 * output/option2-worklists-r3/en-global-translate.json. Each entry is a faithful translation of the
 * reviewed zhLabel/zhEffect; units marked unconfirmed in Chinese stay unconfirmed here.
 */
export const EN_OVERRIDES_GLOBAL_C: Readonly<Record<string, ParamMetaEn>> = {
  "engineExtinguishFireSpeedChance": {
    label: "Airstream fire-extinguish chance",
    effect: "Chance that a fire is successfully extinguished once the blow-out airspeed is reached.",
  },
  "fireDamagePowerRel": {
    label: "Relative fire damage per second",
    effect: "Share of the part's max health removed each second while the part is on fire.",
  },
  "hitTestType": {
    label: "Hit-test type",
    effect: "Selects the collision and ray hit-detection mode used for this part or material.",
  },
  "engine": { label: "Vehicle engine configuration name", effect: "Engine configuration referenced by a vehicle in car_params.blk, matching the RPM and torque settings in the engines block; exact role unconfirmed." },
  "fire": {
    label: "Fire damage coefficient",
    effect: "Correction coefficient applied when this material or projectile type triggers or receives fire damage.",
  },
  "bullets": {
    label: "Bullet-hole decal projectile list",
    effect: "Lists the projectile-type identifiers that use this bullet-hole decal effect.",
  },
  "engineControl": {
    label: "Simplified/manual engine control",
    effect: "Controls whether full manual engine management is enabled at this difficulty tier.",
  },
  "hudIndicators": {
    label: "Show HUD indicators",
    effect: "Master switch for the combat HUD assist icons shown on targets in view.",
  },
  "hudDamageIndicator": {
    label: "Show hit-direction indicator",
    effect: "Shows a red arc around the reticle marking the direction of incoming fire when the vehicle is hit.",
  },
  "checkTreesForIndicators": {
    label: "Trees block target markers",
    effect: "With true, dense woodland blocks the display of enemy red-name markers.",
  },
  "drawShipBulletFallIndicator": {
    label: "Show naval shell fall indicator",
    effect: "Draws a marker at the predicted splash point of shells while aiming in naval battles.",
  },
  "aircraftFriendlyFireForBanOnly": {
    label: "Air friendly fire counts toward ban only",
    effect: "Controls the friendly-fire penalty logic in air battles; team damage only counts toward the ban statistic.",
  },
  "engineOverheatCooldownTime": {
    label: "Engine overheat cooldown time (s)",
    effect: "Cooling time the engine needs to return to a safe temperature after overheating.",
  },
  "engineOverheatTime": {
    label: "Engine overheat time limit (s)",
    effect: "How long the engine may stay over-temperature before structural damage begins.",
  },
  "engineCooldownTime": {
    label: "Engine cooldown time (s)",
    effect: "Base time for the engine to cool from a high temperature back to normal after the throttle is released.",
  },
  "engineTempAfterOverheat": {
    label: "Post-overheat target temperature",
    effect: "Reference temperature ratio the engine falls back to after overheat protection triggers.",
  },
  "decal": {
    label: "Reward decal id",
    effect: "Vehicle decal ID granted as a reward after completing the task.",
  },
  "fireArmorQuality": {
    label: "Fire-protection equivalence coefficient",
    effect: "Protection-equivalence coefficient of this material against burning-flame penetration.",
  },
  "fuelExplosionHitPowerK": {
    label: "Fuel-tank explosion power factor",
    effect: "Power coefficient of the internal damage caused by a fuel-tank explosion.",
  },
  "fuelExplosionArmorPowerK": {
    label: "Fuel-tank explosion penetration factor",
    effect: "Scaling coefficient for the penetration depth of the fuel-tank explosion shockwave.",
  },
  "commonGroundModelFire": {
    label: "Uses common ground fire rules",
    effect: "Marks this damage type as resolved by the standard ground-vehicle fire logic.",
  },
  "disableCriticalIndicator": {
    label: "Disable critical-hit icon",
    effect: "With true, this damage type no longer pops up the critical-damage notice icon.",
  },
  "killDistFromBattleAreaForSuit": {
    label: "Suit forced-kill distance outside battle area (m)",
    effect: "An infantry suit farther than this distance outside the battle-area edge is destroyed outright.",
  },
  "isDmgIndicatorShowDamaged": {
    label: "Damage indicator shows damaged parts",
    effect: "Controls whether the damage diagram at the bottom-left of the battle HUD highlights damaged parts.",
  },
  "forceShowDmgIndicatorForArbiter": {
    label: "Force damage diagram for referee",
    effect: "Forces the damage-status panel of every vehicle on in the match-referee view.",
  },
  "detectionZoneVisibilityDistance": {
    label: "Detection-zone visibility distance (m)",
    effect: "Map display range of the detection zone watching the enemy spawn point.",
  },
  "guidedBombsCCRP": {
    label: "Guided bombs use CCRP release guidance",
    effect: "Lets guided bombs use continuous-compute release point (CCRP) auto-release cues.",
  },
  "decalScaleRange": {
    label: "Vehicle decal scale range",
    effect: "Minimum and maximum decal scale multipliers allowed when customizing the appearance in the garage.",
  },
  "decalScaleDefault": {
    label: "Vehicle decal default scale",
    effect: "Initial default size when a decal is applied to a ground or air vehicle surface.",
  },
  "decalScaleRangeShip": {
    label: "Ship decal scale range",
    effect: "Minimum and maximum decal scale multipliers allowed for ship decals in naval battles.",
  },
  "decalScaleDefaultShip": {
    label: "Ship decal default scale",
    effect: "Initial default size when a decal is applied to a ship hull.",
  },
  "detectDistance": {
    label: "Base visual detection distance (m)",
    effect: "Base maximum distance for spotting enemy vehicles under standard visibility conditions.",
  },
  "hitCameraShootUpdateCooldown": {
    label: "Hit replay refresh cooldown (s)",
    effect: "Minimum cooldown in seconds between refreshes of the top-right X-ray hit replay window.",
  },
  "hitCameraShotFreqThreshold": {
    label: "High-rate replay merge threshold",
    effect: "Hits from cannon or machine guns firing above this rate merge into one replay display to prevent screen spam.",
  },
  "hitCameraCaliberThreshold": {
    label: "Hit replay minimum caliber (m)",
    effect: "Hits from rounds below this caliber no longer pop up a separate X-ray replay.",
  },
  "hitCameraShatterThreshold": {
    label: "Hit replay shatter-count threshold",
    effect: "Fragment trails are rendered in the X-ray replay once the fragment count reaches this threshold.",
  },
  "commonAirplaneFire": {
    label: "Uses common aircraft fire rules",
    effect: "Marks this damage type as resolved by the standard aircraft fire logic.",
  },
  "allowFireProtection": {
    label: "Allow fire-protection armor",
    effect: "With true, the part's fire-protection health can resist ignition from this damage type.",
  },
  "genericFirearmDamageMult": {
    label: "Small-arms firearm damage multiplier",
    effect: "Scaling multiplier applied when taking damage from rifle and machine-gun small-arms rounds.",
  },
  "detectionExpCooldownBetweenDetections": {
    label: "Spotting exp cooldown between detections (s)",
    effect: "Minimum cooldown between repeat spotting rewards triggered on the same target.",
  },
  "detectionExpCooldownAfterTeleport": {
    label: "Spotting exp cooldown after teleport (s)",
    effect: "Delay in seconds before a unit starts earning spotting exp after respawning or teleporting.",
  },
  "detectionExpCooldownFromMissionStart": {
    label: "Spotting exp start delay from mission start (s)",
    effect: "Seconds after the battle starts before the spotting exp reward opens up.",
  },
  "indicatorScaleScreenHeight": {
    label: "Far-target indicator reference screen height",
    effect: "Reference screen height used to scale far-away dot and outline indicators by resolution.",
  },
  "climbAngleMax": {
    label: "Autopilot max climb-angle range (deg)",
    effect: "Caps the maximum pitch-up angle the autopilot pitch channel may pull.",
  },
  "climbMinLimByHorSpeed": {
    label: "Min descent-rate limit by horizontal speed",
    effect: "Limits the minimum descent rate by horizontal speed so low-speed flight does not over-nose into a dive.",
  },
  "climbMinLimByRAltitude": {
    label: "Min descent-rate limit by radar altitude",
    effect: "Radar-altitude terrain guard: the closer to the ground, the stricter the minimum-descent-rate limit.",
  },
  "aimFromCamera": {
    label: "Aim seeker from camera direction",
    effect: "Lets the seeker pre-point and search toward the player's camera direction.",
  },
  "aimFromServerErrorMax": {
    label: "Seeker aim server-error limit (deg)",
    effect: "Maximum allowed deviation between client and server seeker pointing in the aim check.",
  },
  "chaffLineOfSight": {
    label: "Chaff needs line of sight",
    effect: "Whether the chaff cloud must stay within the radar line of sight to take effect.",
  },
  "chaffAttenuationPower": {
    label: "Chaff signal attenuation power",
    effect: "Exponent by which the chaff cloud attenuates radar echoes over distance and diffusion time.",
  },
  "ex_armor_01_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_01_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_02_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_02_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_03_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_03_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_04_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_04_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_05_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_05_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_09_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_09_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_10_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_10_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_11_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_11_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_12_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_12_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_13_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_13_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_17_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_17_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_19_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_19_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_body_01_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_body_01_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_body_02_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_body_02_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_body_03_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_body_03_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "ex_armor_body_04_dm": {
    label: "Armor-plate attachable mount",
    effect: "Attachable-mount switch: listing inner node ex_armor_body_04_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "gun_mask_06_dm": {
    label: "Gun-mask attachable mount",
    effect: "Attachable-mount switch: listing inner node gun_mask_06_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "onHitChanceMultFire": {
    label: "On-hit fire chance multiplier",
    effect: "Adjusts the probability that this part or material catches fire when hit.",
  },
  "nonExtinguishFireTime": {
    label: "Non-extinguishable burn time (s)",
    effect: "Seconds at the start of a fire during which it cannot extinguish itself.",
  },
  "shakeMultiplier": {
    label: "Bump shake multiplier",
    effect: "Camera and suspension shake amplitude factor when a vehicle drives over terrain of this material.",
  },
  "numGears": {
    label: "Gearbox gear count",
    effect: "Number of forward gears in the common vehicle-chassis configuration.",
  },
  "maxFireTime": {
    label: "Max burn time (s)",
    effect: "Upper limit on how many seconds a part keeps burning after ignition.",
  },
  "rendinst_normalMap": {
    label: "Scene-object normal map",
    effect: "Normal map used when hitting destructible map objects.",
  },
  "rendinst_colorMap": {
    label: "Scene-object color map",
    effect: "Color map used when hitting destructible map objects.",
  },
  "rendinst_materialMap": {
    label: "Scene-object material map",
    effect: "Material-parameter map used when hitting destructible map objects.",
  },
  "shakePeriod": {
    label: "Bump shake period (s)",
    effect: "Period of the camera and suspension bump shake as the vehicle drives over this terrain.",
  },
  "shakePower": {
    label: "Bump shake power",
    effect: "Base bump amplitude when a vehicle drives over this terrain.",
  },
  "shakeMult": {
    label: "Bump speed multiplier",
    effect: "Amplification factor applied to terrain bump amplitude as vehicle speed rises.",
  },
  "playerTurretDeviation": {
    label: "Player turret / self-defense gun spread multiplier",
    effect: "Spread coefficient for shots from player-manned turrets or gunners.",
  },
  "spawn_pow": {
    label: "Spawn-point growth power",
    effect: "Curve exponent controlling how the spawn-point cost grows across consecutive respawns.",
  },
  "spawnScoreToShow": {
    label: "Score to show air support",
    effect: "Battle score at which the support-plane icon lights up in the quick bar.",
  },
  "spawnScoreToUse": {
    label: "Score cost to call air support",
    effect: "Killstreak points consumed to call in the support plane of this tier.",
  },
  "playerTurretDeviationK": {
    label: "Player turret spread base factor",
    effect: "Base multiplier for the spread of player-manned self-defense machine guns and turrets.",
  },
  "torpedoReloadCooldownTime": {
    label: "Arcade air-torpedo reload time (s)",
    effect: "Base time for the torpedo to reload in the air after release in arcade air battles.",
  },
  "tank": {
    label: "Category tag: tank",
    effect: "Category tag marking this vehicle as the tank class; a tags boolean used for vehicle classification and filtering.",
  },
  "shipboardDamageControlWeight": {
    label: "Ship damage-control task weight",
    effect: "Weight of one damage-control task class when computing the multi-thread damage-control penalty.",
  },
  "playerKills": {
    label: "Player kills weight",
    effect: "Weight of the player's kill events in the AI threat assessment.",
  },
  "playerHits": {
    label: "Player hits weight",
    effect: "Weight of the player's hit events in the AI threat assessment.",
  },
  "playerAlmostHitEnemy": {
    label: "Player near-miss weight",
    effect: "Weight counted into the AI threat level when the player's shells pass near the enemy.",
  },
  "playerAlmostHitEnemyOuter": {
    label: "Player outer near-miss weight",
    effect: "Threat weight when the player's shells pass through the enemy's outer perception ring.",
  },
  "playerDies": {
    label: "Player death weight",
    effect: "Weight of the player unit's death in the AI situation assessment.",
  },
  "playerHitByEnemy": {
    label: "Player hit-by-enemy weight",
    effect: "Weight of the player being hit by the enemy in the AI threat assessment.",
  },
  "playerAlmostHitByEnemy": {
    label: "Enemy near-miss on player weight",
    effect: "Event weight when enemy shells pass near the player.",
  },
  "playerAlmostHitByEnemyOuter": {
    label: "Enemy outer near-miss on player weight",
    effect: "Event weight when enemy shells pass through the player's outer ring.",
  },
  "tankInvulnerabilityResetByShoot": {
    label: "Spawn protection ends on fire",
    effect: "Whether firing during ground-battle spawn protection ends the protection early.",
  },
  "tankInvulnerabilityResetByUseSpecialAbility": {
    label: "Spawn protection ends on special ability",
    effect: "Whether releasing smoke or a special ability during spawn protection ends it early.",
  },
  "tankInvulnerabilityTime": {
    label: "Tank spawn protection time (s)",
    effect: "Seconds of damage immunity right after a ground vehicle respawns.",
  },
  "tankInvulnerabilityRadius": {
    label: "Tank spawn protection radius (m)",
    effect: "Distance from the spawn point beyond which the post-respawn immunity is released early.",
  },
  "shipInvulnerabilityRadius": {
    label: "Ship spawn protection radius (m)",
    effect: "Distance from the spawn point beyond which a ship's post-respawn immunity is released early.",
  },
  "tankSpawnCamperMarkByVictimLifeTime": {
    label: "Tank camper-mark trigger time (s)",
    effect: "If the enemy kills the vehicle within this time after spawning, the camper's position is exposed on the minimap.",
  },
  "tankSpawnCamperMarkByVictimLifeDistance": {
    label: "Tank camper-mark trigger radius (m)",
    effect: "An enemy entering this distance of the friendly spawn point triggers the red-dot camper alert on the minimap.",
  },
  "shipSpawnCamperMarkByVictimLifeTime": {
    label: "Ship camper-mark trigger time (s)",
    effect: "Time window in which an enemy ship attacking near a just-spawned ally triggers the camper mark in naval battles.",
  },
  "shipSpawnCamperMarkByVictimLifeDistanceSq": {
    label: "Ship camper-mark distance squared (m2)",
    effect: "Squared-distance threshold for judging that an enemy ship has pushed into the friendly spawn area in naval battles.",
  },
  "tracer_limit_enabled": {
    label: "Enable on-screen tracer limit",
    effect: "Limits the total number of tracers rendered on screen to protect the frame rate in dense firefights.",
  },
  "tankAlwaysDetectedDistance": {
    label: "Tank always-detected distance (m)",
    effect: "Ground vehicles closer than this distance always spot each other unconditionally.",
  },
  "shipFloatingDebrisCount": {
    label: "Ship floating debris count",
    effect: "Number of floating debris pieces spawned on the sea surface after a large ship is sunk.",
  },
  "rocketIndicatorColdRocketTimeOut": {
    label: "Cold-rocket indicator timeout (s)",
    effect: "Seconds the HUD warning diamond is kept after an AA missile's rocket motor burns out.",
  },
  "rocketIndicatorShowFriendly": {
    label: "Show friendly missile indicator",
    effect: "Whether missiles fired by allies get an indicator marker drawn while in view.",
  },
  "rocketIndicatorShowUnguided": {
    label: "Show unguided rocket warning",
    effect: "Whether unguided aviation rockets trigger the incoming warning.",
  },
  "rocketIndicatorLosCheck": {
    label: "Missile warning line-of-sight check",
    effect: "Whether the warning diamond pauses when the incoming missile is fully hidden by terrain or clouds.",
  },
  "timeBeforeEngineNoticeFire": {
    label: "Engine fire notice delay (s)",
    effect: "Delay in seconds before the fire notice and voice alert appear after an engine fire.",
  },
  "turretRotationResync": {
    label: "Turret rotation network resync",
    effect: "Smoothly resyncs turret orientation between client and server when their deviation grows too large.",
  },
  "playerTurretDeviationSpeed": {
    label: "Player turret spread recovery rate",
    effect: "Rate at which the player-manned turret spread converges back to base after moving or firing.",
  },
  "playerTurretDeviationArcade": {
    label: "Arcade player turret spread factor",
    effect: "Spread multiplier for player-manned self-defense turrets in arcade mode.",
  },
  "playerTurretDeviationRealistic": {
    label: "Historical player turret spread factor",
    effect: "Spread multiplier for player-manned self-defense turrets in historical mode.",
  },
  "playerTurretDeviationHardcore": {
    label: "Hardcore player turret spread factor",
    effect: "Spread multiplier for player-manned self-defense turrets in hardcore (full-real) mode.",
  },
  "yawOffsetMultMax": {
    label: "Orbit yaw-offset max multiplier",
    effect: "Maximum multiplier for yaw-angle correction in drone/AI orbit mode.",
  },
  "yawOffsetMultRelInitial": {
    label: "Orbit initial yaw-offset ratio",
    effect: "Initial yaw-offset coefficient when entering an orbit track.",
  },
  "yawOffsetMultRateMax": {
    label: "Orbit yaw-offset rate max",
    effect: "Maximum rate of change of the yaw correction angle on the orbit track.",
  },
  "pitchKi": {
    label: "Orbit pitch integral gain Ki",
    effect: "Integral-term coefficient of the PID controller on the orbit-autopilot pitch channel.",
  },
  "pitchKd": {
    label: "Orbit pitch derivative gain Kd",
    effect: "Derivative-term coefficient of the PID controller on the orbit-autopilot pitch channel.",
  },
  "pitchMax": {
    label: "Max pitch angle / blade pitch (deg)",
    effect: "Caps the flight-control maximum pitch angle or the max blade angle of a variable-pitch propeller.",
  },
  "numSteps": {
    label: "Supercharger step count",
    effect: "Defines the number of blower shift stages (e.g. a 2-stage boost); the only observed instance sits under the mouseAim block, so the exact role is unconfirmed.",
  },
  "rollTimeMult": {
    label: "Mouse-aim roll time-constant multiplier",
    effect: "Lower values make the aircraft bank in more quickly when mouse-pointing redirects the aim.",
  },
  "rollLim": {
    label: "Autopilot/instructor max roll (deg)",
    effect: "Caps the bank angle under auto-aim or stability-augmentation mode.",
  },
  "pitchLim": {
    label: "Autopilot/instructor max pitch (deg)",
    effect: "Caps the pitch-up/down angle under auto-aim or stability-augmentation mode.",
  },
  "rendinst": {
    label: "Use scene object as marker",
    effect: "Whether the marker preset uses static scene building or object models.",
  },
  "playerExpToCountryRate": {
    label: "Exp-to-country research conversion rate",
    effect: "Base conversion rate of free research points into tech-tree country research points.",
  },
  "playerExpToCountryFor1Gold": {
    label: "Research points per 1 golden eagle",
    effect: "Free research points converted per golden eagle spent.",
  },
  "spawnScoreMultiplier": {
    label: "Spawn-point gain multiplier",
    effect: "Global multiplier scaling spawn points earned from kills, assists and captures in battle.",
  },
  "numFreeSparesPerDay": {
    label: "Free spare vehicles per day",
    effect: "Daily cap on the number of free generic spare vehicles a player may use.",
  },
  "turret_02_front_dm": {
    label: "Turret attachable mount",
    effect: "Attachable-mount switch: listing inner node turret_02_front_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
  "turret_03_bottom_dm": {
    label: "Turret attachable mount",
    effect: "Attachable-mount switch: listing inner node turret_03_bottom_dm in the attachables block enables this mount for decorations such as skulls, signs and emblems; engine-internal value.",
  },
};
