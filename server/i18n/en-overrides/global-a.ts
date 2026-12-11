import type { ParamMetaEn } from "../types.ts";

/**
 * English entries for global-domain fields whose names start with a-l (segment A of the
 * parallel split; merged with segments B and the shared global file in en-overrides.ts).
 * Each entry is a faithful translation of the reviewed Chinese meaning in server/i18n/global.ts;
 * units marked unconfirmed in Chinese stay unconfirmed here. Fields whose Chinese side was
 * still a name-based fallback are owned by the zh pass and omitted here.
 */
export const EN_OVERRIDES_GLOBAL_A: Readonly<Record<string, ParamMetaEn>> = {
  "ArcadePropellerTangVelMin": {
    label: "Difficulty rule (ArcadePropellerTangVelMin)",
    effect: "Difficulty sub-rule ArcadePropellerTangVelMin: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "AutopilotRestrictions": {
    label: "Difficulty rule (AutopilotRestrictions)",
    effect: "Difficulty sub-rule AutopilotRestrictions: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "Blackouts_N_Redouts": {
    label: "Difficulty rule (Blackouts_N_Redouts)",
    effect: "Difficulty sub-rule Blackouts_N_Redouts: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "ComplexEManagement": {
    label: "Difficulty rule (ComplexEManagement)",
    effect: "Difficulty sub-rule ComplexEManagement: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "a0": {
    label: "Pacejka coefficient (a0)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a0).",
  },
  "a1": {
    label: "Pacejka coefficient (a1)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a1).",
  },
  "a10": {
    label: "Pacejka coefficient (a10)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a10).",
  },
  "a111": {
    label: "Pacejka coefficient (a111)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a111).",
  },
  "a112": {
    label: "Pacejka coefficient (a112)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a112).",
  },
  "a12": {
    label: "Pacejka coefficient (a12)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a12).",
  },
  "a13": {
    label: "Pacejka coefficient (a13)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a13).",
  },
  "a2": {
    label: "Pacejka coefficient (a2)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a2).",
  },
  "a3": {
    label: "Pacejka coefficient (a3)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a3).",
  },
  "a4": {
    label: "Pacejka coefficient (a4)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a4).",
  },
  "a5": {
    label: "Pacejka coefficient (a5)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a5).",
  },
  "a6": {
    label: "Pacejka coefficient (a6)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a6).",
  },
  "a7": {
    label: "Pacejka coefficient (a7)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a7).",
  },
  "a8": {
    label: "Pacejka coefficient (a8)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a8).",
  },
  "a9": {
    label: "Pacejka coefficient (a9)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (a9).",
  },
  "aKill": {
    label: "Base kill reward",
    effect: "Base silver-lion settlement for destroying a target in battle.",
  },
  "accelTangent": {
    label: "Tangential acceleration",
    effect: "Tangential acceleration used in torpedo course correction.",
  },
  "accelVisc": {
    label: "Seat spring (accelVisc)",
    effect: "Seat IK spring damping parameter (accelVisc) of the crew seat suspension.",
  },
  "accumulationHeight": {
    label: "Motion blur (accumulationHeight)",
    effect: "Visual parameter (accumulationHeight) for high-speed motion blur strength and sampling quality.",
  },
  "accumulationWidth": {
    label: "Motion blur (accumulationWidth)",
    effect: "Visual parameter (accumulationWidth) for high-speed motion blur strength and sampling quality.",
  },
  "accuracy": {
    label: "Crew skill curve (accuracy)",
    effect: "Level-boundary value or interpolation curve of this crew skill (accuracy).",
  },
  "accuracyMultiplier": {
    label: "Accuracy multiplier",
    effect: "Gun or AI gunnery accuracy multiplier for the matching level or mode.",
  },
  "ackermanAng": {
    label: "Ackerman steering angle (deg)",
    effect: "Ackerman correction angle that gives inner and outer wheels different steering angles while turning.",
  },
  "action": {
    label: "Promo banner action",
    effect: "UI jump or action executed when the garage promo slot is clicked.",
  },
  "actionBarCooldown": {
    label: "Scout success cooldown (s)",
    effect: "Cooldown before the next scout skill after a light tank successfully spots a target.",
  },
  "actionBarCooldownWithUav": {
    label: "UAV scout cooldown (s)",
    effect: "Scout skill cooldown when scouting-drone assist is enabled.",
  },
  "actionBarFailCooldown": {
    label: "Scout fail penalty cooldown (s)",
    effect: "Longer penalty cooldown triggered when scouting hits no enemy target.",
  },
  "actionFadeOutEnd": {
    label: "Action fade-out end",
    effect: "Fade-out end of the action noise effect.",
  },
  "actionFadeOutStart": {
    label: "Action fade-out start",
    effect: "Fade-out start of the action noise effect.",
  },
  "activateAfterCreate": {
    label: "Activate on create",
    effect: "When true, enables this attachment component at entity spawn.",
  },
  "activeHmapStep": {
    label: "Destructible deform (activeHmapStep)",
    effect: "Physics parameter (activeHmapStep) for scene obstacles deforming under impact or explosions.",
  },
  "adaptationK": {
    label: "Crew skill curve (adaptationK)",
    effect: "Level-boundary value or interpolation curve of this crew skill (adaptationK).",
  },
  "addCount": {
    label: "Added killstreak points",
    effect: "Killstreak points refunded or added on meeting the condition or a safe return.",
  },
  "addModification": {
    label: "Extra modification",
    effect: "Name of the modification attached automatically to this entry.",
  },
  "addWeapon": {
    label: "Extra weapon entry",
    effect: "Weapon identifier mounted additionally for this mode or event rule.",
  },
  "additionalLength": {
    label: "Bullet hole (additionalLength)",
    effect: "Visual parameter (additionalLength) for bullet-hole size rendered on armor by caliber.",
  },
  "afkLoseTimeShowSec": {
    label: "AFK loss warning countdown (s)",
    effect: "Warning seconds shown before an automatic loss with nobody entering the battle.",
  },
  "afterHitModelName": {
    label: "Post-hit projectile model",
    effect: "3D model shown after the projectile deforms or penetrates on hitting armor.",
  },
  "aggregateDamage": {
    label: "Cumulative damage judgement",
    effect: "Whether hits from this fragment group are combined and settled as cumulative damage.",
  },
  "aiKillK": {
    label: "AI-kill reward factor",
    effect: "Silver-lion/research-point conversion of AI kills relative to human-player kills.",
  },
  "aileron1_l1_dm": {
    label: "Air part damage weight (aileron1_l1_dm)",
    effect: "Contribution weight of this internal air-vehicle part (aileron1_l1_dm) in the kill/assist reward settlement.",
  },
  "aileron1_r1_dm": {
    label: "Air part damage weight (aileron1_r1_dm)",
    effect: "Contribution weight of this internal air-vehicle part (aileron1_r1_dm) in the kill/assist reward settlement.",
  },
  "aileronBooster": {
    label: "Aileron booster",
    effect: "Extra aileron response while this modification is installed.",
  },
  "aileron_l_dm": {
    label: "Air part damage weight (aileron_l_dm)",
    effect: "Contribution weight of this internal air-vehicle part (aileron_l_dm) in the kill/assist reward settlement.",
  },
  "aileron_r_dm": {
    label: "Air part damage weight (aileron_r_dm)",
    effect: "Contribution weight of this internal air-vehicle part (aileron_r_dm) in the kill/assist reward settlement.",
  },
  "airAiKillsMult": {
    label: "AI air-kill point multiplier",
    effect: "Multiplier converting kills of AI aircraft into event points.",
  },
  "airDragQuality": {
    label: "Air drag quality factor",
    effect: "Scales aerodynamic drag of the wheeled vehicle at high speed.",
  },
  "airKillsMult": {
    label: "Player air-kill point multiplier",
    effect: "Multiplier converting kills of player aircraft into event points.",
  },
  "airToAirMissileDetection": {
    label: "Air-to-air missile warning",
    effect: "Shows a missile diamond and incoming warning in the HUD when an enemy fires an AAM.",
  },
  "air_hit_statistics": {
    label: "Air hit statistics",
    effect: "When true, collects air-battle hit statistics.",
  },
  "air_pos_statistics": {
    label: "Air position statistics",
    effect: "When true, collects aircraft position statistics.",
  },
  "aircraftExplMat": {
    label: "Aircraft impact explosion material",
    effect: "Explosion FX category when a crashing aircraft strikes this material.",
  },
  "aircraftFuselageFrictionFxId": {
    label: "Fuselage scrape FX ID",
    effect: "FX identifier used when the fuselage scrapes the ground in a belly landing.",
  },
  "aircraftHelpers": {
    label: "Air combat helper prompts",
    effect: "Enables assist guidance for air-combat views and controls.",
  },
  "aircraftPropellerGroundDustFx": {
    label: "Propeller ground dust FX",
    effect: "FX of ground dust lifted by the propeller downwash.",
  },
  "aircraftProximityExplMat": {
    label: "Aircraft proximity-fuse material",
    effect: "Proximity-fuse feedback category when an aircraft hits or nears this material.",
  },
  "aircraftShrapnelMat": {
    label: "Aircraft shrapnel hit material",
    effect: "Feedback category when aircraft fragments strike this surface material.",
  },
  "aircraftWheelsDustFx": {
    label: "Wheel dust FX",
    effect: "Dust kicked up by the wheels while the aircraft taxis on takeoff or landing.",
  },
  "aircraftWheelsFrictionFx": {
    label: "Wheel friction FX",
    effect: "Spark or smoke FX from tire contact friction when wheels touch the ground.",
  },
  "aircraftWingsFrictionFxId": {
    label: "Wing scrape FX ID",
    effect: "FX identifier used when the wings touch the ground.",
  },
  "airframeInfraRedBrightnessSourcesMask": {
    label: "Airframe IR brightness constant",
    effect: "Global airframe infrared brightness constant (airframeInfraRedBrightnessSourcesMask) used by seekers and optics for target radiation/lock-range computation.",
  },
  "airframeInfraRedTemperatureMachBase": {
    label: "IR signature constant (airframeInfraRedTemperatureMachBase)",
    effect: "Global IR signature constant (airframeInfraRedTemperatureMachBase) used by seekers and optics for target radiation/lock-range computation.",
  },
  "airframeRadarCrossSectionSourcesMask": {
    label: "Airframe radar cross-section mask",
    effect: "Sensor physics global constant (airframeRadarCrossSectionSourcesMask) used by missile seekers and optics to compute target emission/lock range.",
  },
  "airplane": {
    label: "Aircraft micro-detail multiplier",
    effect: "Multiplier applied to aircraft micro-detail rendering.",
  },
  "alliesMul": {
    label: "Ally unit weight multiplier",
    effect: "Factor of friendly units in AI threat/support evaluation.",
  },
  "allowAttachableEditorInHangar": {
    label: "Attachable editor in hangar",
    effect: "When true, allows opening the attachment editor in the hangar.",
  },
  "allowAutoCrewHealing": {
    label: "Difficulty rule (allowAutoCrewHealing)",
    effect: "Difficulty sub-rule allowAutoCrewHealing: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "allowControlHelpers": {
    label: "Allow control helpers",
    effect: "Allows mouse-aiming and other flight-control assist stabilization features.",
  },
  "allowCrewHealing": {
    label: "Difficulty rule (allowCrewHealing)",
    effect: "Difficulty sub-rule allowCrewHealing: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "allowFpsViews": {
    label: "Allow first-person cockpit views",
    effect: "Controls whether this difficulty allows the true first-person cockpit view.",
  },
  "allowInfantryScouting": {
    label: "Scout preset (allowInfantryScouting)",
    effect: "Rule parameter (allowInfantryScouting) for light-tank scout lighting range, cooldown and assist bonus.",
  },
  "allowMovingAtCrewHealing": {
    label: "Difficulty rule (allowMovingAtCrewHealing)",
    effect: "Difficulty sub-rule allowMovingAtCrewHealing: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "allowMultipleFx": {
    label: "Allow stacked FX",
    effect: "Whether multiple visual effects may trigger at the same point at once.",
  },
  "allowOnlyListedUnits": {
    label: "Scout preset (allowOnlyListedUnits)",
    effect: "Rule parameter (allowOnlyListedUnits) for light-tank scout lighting range, cooldown and assist bonus.",
  },
  "allowRicochet": {
    label: "Allow steep-angle ricochet",
    effect: "When true, allows forced ricochets when the incidence angle is too steep.",
  },
  "allowSalvoForSecondaryWeaponSeries": {
    label: "Secondary weapon salvo",
    effect: "When true, allows salvo fire for the secondary weapon series.",
  },
  "allowSimpleJoy": {
    label: "Difficulty rule (allowSimpleJoy)",
    effect: "Difficulty sub-rule allowSimpleJoy: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "allowStrongControlsRestrictions": {
    label: "Strong control restrictions",
    effect: "When false, removes part of the forced control-lock protection at high-speed dives.",
  },
  "allowSupportPlane": {
    label: "Allow support plane",
    effect: "When true, allows a support plane for this vehicle.",
  },
  "allowTargeting": {
    label: "Difficulty rule (allowTargeting)",
    effect: "Difficulty sub-rule allowTargeting: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "allowTpsViews": {
    label: "Allow third-person views",
    effect: "Controls whether this difficulty allows switching to the external third-person view.",
  },
  "allowVirtualViews": {
    label: "Allow virtual cockpit views",
    effect: "Controls whether this difficulty allows the unobstructed virtual cockpit view.",
  },
  "allowWebUi": {
    label: "Allow local web dashboard",
    effect: "Whether battle telemetry may be read through localhost:8111.",
  },
  "ally_height": {
    label: "Ally spawn height (m)",
    effect: "Initial spawn altitude of allied aircraft in the event.",
  },
  "alpha": {
    label: "Smoothing filter alpha",
    effect: "Alpha weight of the target position/velocity tracking filter.",
  },
  "alphaAileronMin": {
    label: "Aileron high-alpha limit (deg)",
    effect: "Angle of attack where aileron roll efficiency starts to drop at high alpha.",
  },
  "alphaElevatorMin": {
    label: "Elevator high-alpha limit (deg)",
    effect: "Angle of attack where elevator pull-up efficiency starts to drop at high alpha.",
  },
  "alphaFadeSpeed": {
    label: "Far dot fade speed",
    effect: "Alpha change rate of far-away target dots fading in and out.",
  },
  "alphaRudderMin": {
    label: "Rudder high-alpha limit (deg)",
    effect: "Angle of attack where rudder efficiency starts to drop at high alpha.",
  },
  "altDeadZone": {
    label: "Autopilot param (altDeadZone)",
    effect: "Global parameter (altDeadZone) of the AI / auto level, altitude-hold and orbit flight-control loop.",
  },
  "altHoldClimbTreshold": {
    label: "Autopilot param (altHoldClimbTreshold)",
    effect: "Global parameter (altHoldClimbTreshold) of the AI / auto level, altitude-hold and orbit flight-control loop.",
  },
  "altitude": {
    label: "Bombing altitude range (m)",
    effect: "Minimum and maximum altitude bounds for dropping this ordnance.",
  },
  "alwaysBlink": {
    label: "Always blink",
    effect: "When true, keeps this kind of map event marker blinking.",
  },
  "ammoCookOffFinsNormalizedGainAmplitude": {
    label: "Ammo cook-off fin gain amplitude",
    effect: "Normalized gain amplitude of the fin factor in ammo cook-off.",
  },
  "ammoStowageDetonatePortion": {
    label: "Ammo stowage detonation portion",
    effect: "Fraction of the ammo stowage that detonates.",
  },
  "ammo_body_01_dm": {
    label: "Ground part damage weight (ammo_body_01_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_01_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_02_dm": {
    label: "Ground part damage weight (ammo_body_02_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_02_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_03_dm": {
    label: "Ground part damage weight (ammo_body_03_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_03_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_04_dm": {
    label: "Ground part damage weight (ammo_body_04_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_04_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_05_dm": {
    label: "Ground part damage weight (ammo_body_05_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_05_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_06_dm": {
    label: "Ground part damage weight (ammo_body_06_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_06_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_07_dm": {
    label: "Ground part damage weight (ammo_body_07_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_07_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_08_dm": {
    label: "Ground part damage weight (ammo_body_08_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_08_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_09_dm": {
    label: "Ground part damage weight (ammo_body_09_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_09_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_dm": {
    label: "Ground part damage weight (ammo_body_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_l_01_dm": {
    label: "Ground part damage weight (ammo_body_l_01_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_l_01_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_l_02_dm": {
    label: "Ground part damage weight (ammo_body_l_02_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_l_02_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_l_03_dm": {
    label: "Ground part damage weight (ammo_body_l_03_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_l_03_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_l_04_dm": {
    label: "Ground part damage weight (ammo_body_l_04_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_l_04_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_l_05_dm": {
    label: "Ground part damage weight (ammo_body_l_05_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_l_05_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_r_01_dm": {
    label: "Ground part damage weight (ammo_body_r_01_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_r_01_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_r_02_dm": {
    label: "Ground part damage weight (ammo_body_r_02_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_r_02_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_r_03_dm": {
    label: "Ground part damage weight (ammo_body_r_03_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_r_03_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_r_04_dm": {
    label: "Ground part damage weight (ammo_body_r_04_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_r_04_dm) in the kill/assist reward settlement.",
  },
  "ammo_body_r_05_dm": {
    label: "Ground part damage weight (ammo_body_r_05_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (ammo_body_r_05_dm) in the kill/assist reward settlement.",
  },
  "ammo_percent": {
    label: "Ammo resupply percent (%)",
    effect: "Ammo reserve fraction restored by an ammo supply pickup.",
  },
  "ammunition_storage_01_dm": {
    label: "Ship part damage weight (ammunition_storage_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_01_dm) in the kill/assist reward settlement.",
  },
  "ammunition_storage_02_dm": {
    label: "Ship part damage weight (ammunition_storage_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_02_dm) in the kill/assist reward settlement.",
  },
  "ammunition_storage_03_dm": {
    label: "Ship part damage weight (ammunition_storage_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_03_dm) in the kill/assist reward settlement.",
  },
  "ammunition_storage_04_dm": {
    label: "Ship part damage weight (ammunition_storage_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_04_dm) in the kill/assist reward settlement.",
  },
  "ammunition_storage_05_dm": {
    label: "Ship part damage weight (ammunition_storage_05_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_05_dm) in the kill/assist reward settlement.",
  },
  "ammunition_storage_06_dm": {
    label: "Ship part damage weight (ammunition_storage_06_dm)",
    effect: "Contribution weight of this internal naval-vessel part (ammunition_storage_06_dm) in the kill/assist reward settlement.",
  },
  "amount": {
    label: "Particle/entry amount",
    effect: "Controls how many FX particles are generated or the base count of config entries.",
  },
  "amp": {
    label: "Leaf wind sway (amp)",
    effect: "Visual parameter (amp) for leaf wind animation frequency and amplitude.",
  },
  "amplitude": {
    label: "Wave amplitude (m)",
    effect: "Vertical height of the sea or water surface waves.",
  },
  "anchorLength": {
    label: "FM constant (anchorLength)",
    effect: "Shared aero/flight-model constant (anchorLength) of all aircraft.",
  },
  "angVel": {
    label: "G-view camera sway (angVel)",
    effect: "Camera inertial sway parameter (angVel) during high-G maneuvers and turret rotation.",
  },
  "angleFinderZoneToMainBeamWidth": {
    label: "Angle-finder/main-beam width ratio",
    effect: "Ratio of the radar angle-finder zone to the main-lobe beam width.",
  },
  "angleLim": {
    label: "Attitude protection limit (deg)",
    effect: "Keeps flight control from passing the extreme bank or pitch angle.",
  },
  "angleLimit": {
    label: "Angle limit (deg)",
    effect: "Maximum angle bound of this rule or physics check.",
  },
  "angleMult": {
    label: "Side/rear detection factor",
    effect: "Scaling of detection distance toward the view edges relative to dead ahead.",
  },
  "angles": {
    label: "Fragment sector angle range (deg)",
    effect: "Elevation/azimuth range covered by that fragment group.",
  },
  "antibotMissionCount": {
    label: "Antibot mission count threshold",
    effect: "Consecutive mission battles before anti-idle earnings start decaying.",
  },
  "aoCut": {
    label: "Cover material field (aoCut)",
    effect: "Texture and blending parameter (aoCut) for ground dust, mud and snow cover layers.",
  },
  "applyCollisionAircraftToPlayerVehicle": {
    label: "Aircraft collisions on player vehicle",
    effect: "Whether a crashing aircraft applies collision physics to player vehicles on the ground/sea.",
  },
  "arcade": {
    label: "Arcade respawn-time value",
    effect: "Arcade-mode value of this respawn-time setting.",
  },
  "arcadeBoost": {
    label: "Difficulty rule (arcadeBoost)",
    effect: "Difficulty sub-rule arcadeBoost: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "arcadeBoostMult": {
    label: "Arcade terrain grip/boost factor",
    effect: "Extra mobility compensation for this ground material in arcade mode.",
  },
  "arcadeMul": {
    label: "Crew skill curve (arcadeMul)",
    effect: "Level-boundary value or interpolation curve of this crew skill (arcadeMul).",
  },
  "arcadePowerMult": {
    label: "Arcade power multiplier",
    effect: "Raises the extra engine output multiplier in arcade mode.",
  },
  "arcadeSphereFadeOut": {
    label: "Difficulty rule (arcadeSphereFadeOut)",
    effect: "Difficulty sub-rule arcadeSphereFadeOut: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "arh": {
    label: "Active-radar guidance respawn factor",
    effect: "Respawn point cost factor for carrying active-radar-guided missiles.",
  },
  "arm": {
    label: "Aero focus arm (x, y, z)",
    effect: "Lift-center arm position relative to the center of gravity; affects static stability.",
  },
  "armWideRange": {
    label: "Wide-band ARM respawn factor",
    effect: "Respawn point cost factor for carrying wide-band anti-radiation missiles.",
  },
  "armorBreachK": {
    label: "Armor breach factor",
    effect: "Judgement factor when an armor plate is penetrated and breaches.",
  },
  "armorEffectiveThicknessMax": {
    label: "Armor plate max effective thickness (mm)",
    effect: "Limits the plate's maximum effective thickness at steep incidence; raising it improves ricochet/resistance.",
  },
  "armorFragmentsPierceThreshold": {
    label: "Armor spall penetration threshold",
    effect: "Minimum penetration margin required to trigger armor spall fragments.",
  },
  "armorFragmentsThicknessThreshold": {
    label: "Armor spall thickness threshold (mm)",
    effect: "Armor must reach this thickness to produce spall fragments when penetrated.",
  },
  "armorMassToShatterCount": {
    label: "Armor spall mass-to-shatter curve",
    effect: "Curve mapping the mass of spalled armor to the fragment count.",
  },
  "armorQuality": {
    label: "Armor quality factor",
    effect: "Penetration-resistance equivalence relative to rolled homogeneous armor (RHA = 1.0); higher means stronger protection.",
  },
  "armorResistance": {
    label: "Armor resistance",
    effect: "Speed and energy loss parameter while a projectile penetrates armor.",
  },
  "artStreakBonus": {
    label: "Scout assist artillery bonus",
    effect: "Bonus fraction shortening artillery support cooldown when a lit target is destroyed.",
  },
  "artillery": {
    label: "Artillery support charges",
    effect: "Artillery barrage charges granted by picking up the item.",
  },
  "artilleryCooldown": {
    label: "Artillery support cooldown (s)",
    effect: "Base cooldown after calling one artillery barrage in ground battles.",
  },
  "atgmHasProximityFuseMul": {
    label: "Proximity-fuse ATGM respawn multiplier",
    effect: "Respawn point multiplier for carrying ATGMs with a proximity fuse.",
  },
  "autoAirBrake": {
    label: "Difficulty rule (autoAirBrake)",
    effect: "Difficulty sub-rule autoAirBrake: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoClutchRPM": {
    label: "Auto-clutch engage RPM",
    effect: "Engine speed at which the clutch begins to engage when pulling away in an automatic transmission.",
  },
  "autoCopyCollResMatrixToVehiclePhysForHuman": {
    label: "Auto-copy collision matrix (player)",
    effect: "Automatically copies the collision-resource matrix into vehicle physics for player units.",
  },
  "autoIgnition": {
    label: "Difficulty rule (autoIgnition)",
    effect: "Difficulty sub-rule autoIgnition: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoIgnitionHelicopter": {
    label: "Difficulty rule (autoIgnitionHelicopter)",
    effect: "Difficulty sub-rule autoIgnitionHelicopter: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoMod": {
    label: "Auto-apply modifications",
    effect: "When true, applies the related modifications automatically.",
  },
  "autoRearmHydra": {
    label: "Difficulty rule (autoRearmHydra)",
    effect: "Difficulty sub-rule autoRearmHydra: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoRearmStinger": {
    label: "Difficulty rule (autoRearmStinger)",
    effect: "Difficulty sub-rule autoRearmStinger: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoSightDistanceCorrection": {
    label: "Auto sight-distance correction",
    effect: "When true, ranging completion auto-corrects gun elevation and sight mils; false requires manual elevation.",
  },
  "autoSwitchTarget": {
    label: "Targeting rule (autoSwitchTarget)",
    effect: "Parameter (autoSwitchTarget) controlling lock-on max distance, angle and auto-switch logic.",
  },
  "autoThrottle": {
    label: "Difficulty rule (autoThrottle)",
    effect: "Difficulty sub-rule autoThrottle: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autoThrottleHeight": {
    label: "Common combat param (autoThrottleHeight)",
    effect: "Shared basic view, FX, boundary and combat parameter (autoThrottleHeight) of the game.",
  },
  "autoThrottleIdle": {
    label: "Common combat param (autoThrottleIdle)",
    effect: "Shared basic view, FX, boundary and combat parameter (autoThrottleIdle) of the game.",
  },
  "autoThrottleValue": {
    label: "Common combat param (autoThrottleValue)",
    effect: "Shared basic view, FX, boundary and combat parameter (autoThrottleValue) of the game.",
  },
  "automaticBayDoor": {
    label: "Difficulty rule (automaticBayDoor)",
    effect: "Difficulty sub-rule automaticBayDoor: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "autotrim": {
    label: "Difficulty rule (autotrim)",
    effect: "Difficulty sub-rule autotrim: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "avgRepairMul": {
    label: "Average repair cost factor",
    effect: "Global scale on all vehicle repair costs; lowering it reduces repair spend.",
  },
  "axesTreshold": {
    label: "Autopilot param (axesTreshold)",
    effect: "Global parameter (axesTreshold) of the AI / auto level, altitude-hold and orbit flight-control loop.",
  },
  "b0": {
    label: "Pacejka coefficient (b0)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b0).",
  },
  "b1": {
    label: "Pacejka coefficient (b1)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b1).",
  },
  "b10": {
    label: "Pacejka coefficient (b10)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b10).",
  },
  "b2": {
    label: "Pacejka coefficient (b2)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b2).",
  },
  "b3": {
    label: "Pacejka coefficient (b3)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b3).",
  },
  "b4": {
    label: "Pacejka coefficient (b4)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b4).",
  },
  "b5": {
    label: "Pacejka coefficient (b5)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b5).",
  },
  "b6": {
    label: "Pacejka coefficient (b6)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b6).",
  },
  "b7": {
    label: "Pacejka coefficient (b7)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b7).",
  },
  "b8": {
    label: "Pacejka coefficient (b8)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b8).",
  },
  "b9": {
    label: "Pacejka coefficient (b9)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (b9).",
  },
  "backScattering0": {
    label: "Sensor global constant (backScattering0)",
    effect: "Global constant (backScattering0) used by missile seekers and optics to compute target emission/lock range.",
  },
  "backScattering1": {
    label: "Sensor global constant (backScattering1)",
    effect: "Global constant (backScattering1) used by missile seekers and optics to compute target emission/lock range.",
  },
  "backScattering2": {
    label: "Sensor global constant (backScattering2)",
    effect: "Global constant (backScattering2) used by missile seekers and optics to compute target emission/lock range.",
  },
  "backScattering3": {
    label: "Sensor global constant (backScattering3)",
    effect: "Global constant (backScattering3) used by missile seekers and optics to compute target emission/lock range.",
  },
  "backScattering4": {
    label: "Sensor global constant (backScattering4)",
    effect: "Global constant (backScattering4) used by missile seekers and optics to compute target emission/lock range.",
  },
  "backScattering5": {
    label: "Sensor global constant (backScattering5)",
    effect: "Global constant (backScattering5) used by missile seekers and optics to compute target emission/lock range.",
  },
  "bailoutEnabled": {
    label: "Bailout enabled",
    effect: "When true, enables pilot bailout.",
  },
  "band0": {
    label: "Sensor global constant (band0)",
    effect: "Global constant (band0) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band1": {
    label: "Sensor global constant (band1)",
    effect: "Global constant (band1) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band10": {
    label: "Sensor global constant (band10)",
    effect: "Global constant (band10) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band11": {
    label: "Sensor global constant (band11)",
    effect: "Global constant (band11) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band12": {
    label: "Sensor global constant (band12)",
    effect: "Global constant (band12) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band2": {
    label: "Sensor global constant (band2)",
    effect: "Global constant (band2) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band3": {
    label: "Sensor global constant (band3)",
    effect: "Global constant (band3) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band4": {
    label: "Sensor global constant (band4)",
    effect: "Global constant (band4) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band5": {
    label: "Sensor global constant (band5)",
    effect: "Global constant (band5) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band6": {
    label: "Sensor global constant (band6)",
    effect: "Global constant (band6) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band7": {
    label: "Sensor global constant (band7)",
    effect: "Global constant (band7) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band8": {
    label: "Sensor global constant (band8)",
    effect: "Global constant (band8) used by missile seekers and optics to compute target emission/lock range.",
  },
  "band9": {
    label: "Sensor global constant (band9)",
    effect: "Global constant (band9) used by missile seekers and optics to compute target emission/lock range.",
  },
  "baseDifficulty": {
    label: "Base difficulty preset",
    effect: "Base difficulty template (easy / medium / hard) this custom difficulty inherits.",
  },
  "base_respawn_points_coef": {
    label: "Base respawn-point coefficient",
    effect: "Global scaling base for computing the respawn points each vehicle type needs.",
  },
  "battalionCostGoldPrimaryInfo": {
    label: "Battalion primary info edit (gold)",
    effect: "Golden-eagle cost of changing the training battalion's main info.",
  },
  "battalionCostGoldSecondaryInfo": {
    label: "Battalion secondary info edit (gold)",
    effect: "Golden-eagle cost of changing the training battalion's secondary info.",
  },
  "battalionCostWPPrimaryInfo": {
    label: "Battalion primary info edit (WP)",
    effect: "Silver-lion cost of changing the training battalion's main info.",
  },
  "battalionCostWPSecondaryInfo": {
    label: "Battalion secondary info edit (WP)",
    effect: "Silver-lion cost of changing the training battalion's secondary info.",
  },
  "battalionCreateGoldCost": {
    label: "Battalion creation cost (gold)",
    effect: "Golden eagles needed to create a training battalion.",
  },
  "battalionCreateWPCost": {
    label: "Battalion creation cost (WP)",
    effect: "Silver lions needed to create a training battalion.",
  },
  "battalionMembersUpgradeCost": {
    label: "Battalion expansion cost",
    effect: "Upgrade cost to raise the training battalion's member cap.",
  },
  "battalionMembersUpgradeLimit": {
    label: "Battalion member cap",
    effect: "Highest member count the training battalion can expand to.",
  },
  "battalionMembersUpgradeStep": {
    label: "Battalion expansion step",
    effect: "Member slots added per expansion purchase.",
  },
  "battleGroup": {
    label: "Battle group max size",
    effect: "Max members allowed in a squad or world-war battle group.",
  },
  "battleTimePremMul": {
    label: "Premium battle-time factor",
    effect: "Extra battle-time settlement multiplier for premium accounts.",
  },
  "battle_mod": {
    label: "Rookie battle mod exp factor",
    effect: "Research point settlement factor for modifications in rookie protection battles.",
  },
  "battle_unit": {
    label: "Rookie battle vehicle exp factor",
    effect: "Research point settlement factor for vehicles in rookie protection battles.",
  },
  "beam": {
    label: "Tracer beam field",
    effect: "Visual parameter (beam) controlling tracer glow color and far-range scaling per caliber.",
  },
  "bendAngDamping": {
    label: "Tree physics (bendAngDamping)",
    effect: "Tree physics parameter (bendAngDamping) for knocking down and damping when trees are run over or exploded.",
  },
  "bendLinDamping": {
    label: "Tree physics (bendLinDamping)",
    effect: "Tree physics parameter (bendLinDamping) for knocking down and damping when trees are run over or exploded.",
  },
  "bendSpringStiffness": {
    label: "Tree physics (bendSpringStiffness)",
    effect: "Tree physics parameter (bendSpringStiffness) for knocking down and damping when trees are run over or exploded.",
  },
  "bendStrength": {
    label: "Tree physics (bendStrength)",
    effect: "Tree physics parameter (bendStrength) for knocking down and damping when trees are run over or exploded.",
  },
  "betta": {
    label: "Smoothing filter beta",
    effect: "Beta weight of the target velocity-change tracking filter.",
  },
  "bf_class": {
    label: "Battlefield class tag",
    effect: "Specifies the unit class or battlefield type this rule applies to.",
  },
  "bgd": {
    label: "Loading layout (bgd)",
    effect: "Parameter (bgd) for loading-screen tip text, progress bar position and fade.",
  },
  "bias": {
    label: "Crater decal (bias)",
    effect: "Parameter (bias) for explosion crater decal count and offset on ground and vehicle surfaces.",
  },
  "blackout": {
    label: "Crew skill curve (blackout)",
    effect: "Level-boundary value or interpolation curve of this crew skill (blackout).",
  },
  "blendSharpness": {
    label: "Ground blend (blendSharpness)",
    effect: "Rendering parameter (blendSharpness) for blending rock/building bases into the ground texture.",
  },
  "blindnessPow": {
    label: "Searchlight blinding power",
    effect: "Blinding intensity of the searchlight beam.",
  },
  "blinkBlackOutTime": {
    label: "Icon blink dark time (s)",
    effect: "Dark duration of warning or call-for-help icons blinking on the tactical map.",
  },
  "blinkDawnTime": {
    label: "Icon blink fade time (s)",
    effect: "Fade-out time of the map icon blink transition.",
  },
  "blinkPauseTime": {
    label: "Icon blink pause time (s)",
    effect: "Steady-on time between two blink cycles.",
  },
  "blockCooldownAfterEarlyAttemptToAirstreak": {
    label: "Difficulty rule (blockCooldownAfterEarlyAttemptToAirstreak)",
    effect: "Difficulty sub-rule blockCooldownAfterEarlyAttemptToAirstreak: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "bombAssaultFuseTimeOverride": {
    label: "Forced minimum bomb fuse (s)",
    effect: "Shortest bomb explosion delay forced in arcade or the given mode.",
  },
  "bombDropDownOnRendInstCollision": {
    label: "Vertical drop after clip",
    effect: "Physics rule turning a bomb that clips trees or roofs into a vertical fall before detonating.",
  },
  "bombFuseTimeForKillStreak": {
    label: "Killstreak bomb fuse delay (s)",
    effect: "Fixed fuse delay for bombs dropped by arcade ground-battle killstreak bombers.",
  },
  "bombReloadCooldownTime": {
    label: "Arcade bomb rearm time (s)",
    effect: "Base air-rearm time after bombs are expended in arcade air battles.",
  },
  "bombingRewardModifier": {
    label: "Bombing reward modifier",
    effect: "Scales bombing-zone silver-lion/research reward by the per-trip bomb load.",
  },
  "bombingZoneArmorClass": {
    label: "Bombing zone armor class",
    effect: "Armor material category name used by air-battle bombing zone targets.",
  },
  "bombingZoneHpToTntEquivalentTons": {
    label: "Bombing zone TNT equivalent (tons)",
    effect: "Equivalent TNT tonnage to destroy one air-battle bombing zone.",
  },
  "bombs": {
    label: "Crew skill curve (bombs)",
    effect: "Level-boundary value or interpolation curve of this crew skill (bombs).",
  },
  "bonusPercent": {
    label: "Bonus percent (%)",
    effect: "Extra reward percent granted when the condition or killstreak/event bonus is earned.",
  },
  "boost": {
    label: "Boost multiplier",
    effect: "Multiplier applied when an acceleration or buff state is triggered.",
  },
  "boostersFuel": {
    label: "Booster fuel multiplier",
    effect: "Propellant burn duration multiplier of the takeoff booster rockets (RATO/JATO).",
  },
  "boostersFuelArcade": {
    label: "Arcade booster fuel multiplier",
    effect: "Propellant burn duration multiplier of the takeoff booster rockets in arcade mode.",
  },
  "boostersFuelRealistic": {
    label: "Historical booster fuel multiplier",
    effect: "Propellant burn duration multiplier of the takeoff booster rockets in historical battles.",
  },
  "botExplodeWhenDie": {
    label: "Bot explosion on death",
    effect: "Whether AI units force the explosion breakup effect at zero HP.",
  },
  "bounce": {
    label: "Bounce restitution",
    effect: "Restitution (bounciness) used in collisions between these objects.",
  },
  "bow_top_dm": {
    label: "Ship part damage weight (bow_top_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bow_top_dm) in the kill/assist reward settlement.",
  },
  "br_diff_mul_Air": {
    label: "Air BR-difference respawn factor",
    effect: "Reduction factor on air respawn point cost when the matched BR is higher than this vehicle's.",
  },
  "br_diff_mul_Tank": {
    label: "Ground BR-difference respawn factor",
    effect: "Reduction factor on ground respawn point cost when the matched BR is higher than this vehicle's.",
  },
  "brakeForceAdjustK": {
    label: "Brake force adjust factor",
    effect: "Proportional factor auto-adjusting brake force with speed or slip ratio.",
  },
  "brakes": {
    label: "Brake preset reference",
    effect: "Name of the brake system preset used by this vehicle chassis.",
  },
  "brakesTau": {
    label: "Crew skill curve (brakesTau)",
    effect: "Level-boundary value or interpolation curve of this crew skill (brakesTau).",
  },
  "brakingCoeff": {
    label: "Braking coefficient",
    effect: "Base braking-force multiplier applied when the vehicle brakes.",
  },
  "breach": {
    label: "Breach parameter",
    effect: "Size and presentation settings of the crater or armor breach.",
  },
  "breachMat": {
    label: "Breach material tag",
    effect: "Name of the breach material shown after armor or a wall is penetrated.",
  },
  "bridge_dm": {
    label: "Ship part damage weight (bridge_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bridge_dm) in the kill/assist reward settlement.",
  },
  "brisanceEquivalent": {
    label: "Brisance vs TNT",
    effect: "Fragment and local-damage brisance multiplier relative to standard TNT, affecting fragment velocity and penetration.",
  },
  "builderTemplate": {
    label: "Deployable (builderTemplate)",
    effect: "Build/cooldown rule parameter (builderTemplate) for ground-battle deployable ammo boxes and field works.",
  },
  "bulkhead_01_dm": {
    label: "Ship part damage weight (bulkhead_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_01_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_02_dm": {
    label: "Ship part damage weight (bulkhead_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_02_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_03_dm": {
    label: "Ship part damage weight (bulkhead_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_03_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_04_dm": {
    label: "Ship part damage weight (bulkhead_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_04_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_05_dm": {
    label: "Ship part damage weight (bulkhead_05_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_05_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_06_dm": {
    label: "Ship part damage weight (bulkhead_06_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_06_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_07_dm": {
    label: "Ship part damage weight (bulkhead_07_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_07_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_08_dm": {
    label: "Ship part damage weight (bulkhead_08_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_08_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_09_dm": {
    label: "Ship part damage weight (bulkhead_09_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_09_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_10_dm": {
    label: "Ship part damage weight (bulkhead_10_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_10_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_11_dm": {
    label: "Ship part damage weight (bulkhead_11_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_11_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_12_dm": {
    label: "Ship part damage weight (bulkhead_12_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_12_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_13_dm": {
    label: "Ship part damage weight (bulkhead_13_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_13_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_14_dm": {
    label: "Ship part damage weight (bulkhead_14_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_14_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_15_dm": {
    label: "Ship part damage weight (bulkhead_15_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_15_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_16_dm": {
    label: "Ship part damage weight (bulkhead_16_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_16_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_17_dm": {
    label: "Ship part damage weight (bulkhead_17_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_17_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_18_dm": {
    label: "Ship part damage weight (bulkhead_18_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_18_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_19_dm": {
    label: "Ship part damage weight (bulkhead_19_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_19_dm) in the kill/assist reward settlement.",
  },
  "bulkhead_20_dm": {
    label: "Ship part damage weight (bulkhead_20_dm)",
    effect: "Contribution weight of this internal naval-vessel part (bulkhead_20_dm) in the kill/assist reward settlement.",
  },
  "bumpTex": {
    label: "Water wake (bumpTex)",
    effect: "Rendering parameter (bumpTex) for ship or seaplane wake and spray trail.",
  },
  "burn": {
    label: "Burn scorch decal preset",
    effect: "Scorch decal preset left by fire or incendiary rounds on the surface.",
  },
  "bushDensity": {
    label: "Tree physics (bushDensity)",
    effect: "Tree physics parameter (bushDensity) for knocking down and damping when trees are run over or exploded.",
  },
  "byNormal": {
    label: "Scatter along armor normal",
    effect: "When true, the secondary fragment cone is centered on the armor surface normal instead of the incident trajectory.",
  },
  "c": {
    label: "Country/entry code",
    effect: "Country code or entry name associated with the config item.",
  },
  "c0": {
    label: "Pacejka coefficient (c0)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c0).",
  },
  "c1": {
    label: "Pacejka coefficient (c1)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c1).",
  },
  "c10": {
    label: "Pacejka coefficient (c10)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c10).",
  },
  "c11": {
    label: "Pacejka coefficient (c11)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c11).",
  },
  "c12": {
    label: "Pacejka coefficient (c12)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c12).",
  },
  "c13": {
    label: "Pacejka coefficient (c13)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c13).",
  },
  "c14": {
    label: "Pacejka coefficient (c14)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c14).",
  },
  "c15": {
    label: "Pacejka coefficient (c15)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c15).",
  },
  "c16": {
    label: "Pacejka coefficient (c16)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c16).",
  },
  "c17": {
    label: "Pacejka coefficient (c17)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c17).",
  },
  "c2": {
    label: "Pacejka coefficient (c2)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c2).",
  },
  "c3": {
    label: "Pacejka coefficient (c3)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c3).",
  },
  "c4": {
    label: "Pacejka coefficient (c4)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c4).",
  },
  "c5": {
    label: "Pacejka coefficient (c5)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c5).",
  },
  "c6": {
    label: "Pacejka coefficient (c6)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c6).",
  },
  "c7": {
    label: "Pacejka coefficient (c7)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c7).",
  },
  "c8": {
    label: "Pacejka coefficient (c8)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c8).",
  },
  "c9": {
    label: "Pacejka coefficient (c9)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (c9).",
  },
  "caliberThicknessRatio1": {
    label: "Ricochet curve point 1",
    effect: "First point of the caliber-to-armor ratio ricochet probability correction curve.",
  },
  "caliberThicknessRatio2": {
    label: "Ricochet curve point 2",
    effect: "Second point of the caliber-to-armor ratio ricochet probability correction curve.",
  },
  "caliberThicknessRatio3": {
    label: "Ricochet curve point 3",
    effect: "Third point of the caliber-to-armor ratio ricochet probability correction curve.",
  },
  "caliberThicknessRatio4": {
    label: "Ricochet curve point 4",
    effect: "Fourth point of the caliber-to-armor ratio ricochet probability correction curve.",
  },
  "caliberToArmor": {
    label: "Overmatch caliber/armor threshold",
    effect: "Caliber-to-armor-thickness ratio that, when exceeded, forces overmatch and slope damping.",
  },
  "caliberToArmorToShatterCountMult": {
    label: "Caliber/armor-to-shatter-count multiplier",
    effect: "Scales fragment count by the ratio of projectile caliber to armor thickness.",
  },
  "caliberToShatterCountMult": {
    label: "Caliber non-penetrating shatter count mult",
    effect: "Scales interior spall fragment count by caliber for large rounds that do not penetrate.",
  },
  "caliberToShatterDamageMult": {
    label: "Caliber non-penetrating shatter damage mult",
    effect: "Scales interior spall fragment damage by caliber for large rounds that do not penetrate.",
  },
  "caliberToShatterPenetrationMult": {
    label: "Caliber non-penetrating shatter pen mult",
    effect: "Scales interior spall fragment penetration by caliber for large rounds that do not penetrate.",
  },
  "cameraInsideHullHideDelay": {
    label: "Hull camera hide delay (s)",
    effect: "Delay before hiding the hull mesh when the external camera clips inside the hull.",
  },
  "cameraInsideHullHideDelayUnderwater": {
    label: "Underwater hull camera hide delay (s)",
    effect: "Delay before hiding the hull mesh when the underwater camera clips inside it.",
  },
  "campaignDefeatK": {
    label: "Campaign defeat factor",
    effect: "Reward conversion factor on failure of a historical campaign mission.",
  },
  "campaignPoints": {
    label: "Campaign points base",
    effect: "Base points for completing a historical campaign mission.",
  },
  "canEveryoneRepairAnyAlly": {
    label: "Repair any ally",
    effect: "When true, every crew member can repair any allied vehicle.",
  },
  "canJoinAsExtra": {
    label: "Join as extra support",
    effect: "Lets players join an escort or interception on top of an existing air support.",
  },
  "canJoinEvent": {
    label: "Can join event",
    effect: "Whether players may join an in-battle event started by others.",
  },
  "canLoseControlsByStamina": {
    label: "Difficulty rule (canLoseControlsByStamina)",
    effect: "Difficulty sub-rule canLoseControlsByStamina: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "canReloadMines": {
    label: "Mine reload allowed",
    effect: "When true, allows reloading of mines.",
  },
  "canStartEvent": {
    label: "Can start event",
    effect: "Whether the current vehicle type may trigger this in-battle event.",
  },
  "cannon": {
    label: "Cannon classification flag",
    effect: "Weapon judgement and sound effects distinguishing cannons from light machine guns.",
  },
  "cannonDirMaxShootRange": {
    label: "Cannon CCIP max range (m)",
    effect: "Maximum effective range at which the cannon CCIP computer draws the ground impact reticle.",
  },
  "cannonReloadCooldownTime": {
    label: "Arcade cannon rearm time (s)",
    effect: "Base air-rearm time after cannon ammo is expended in arcade air battles.",
  },
  "canopyAngularDamping": {
    label: "Tree physics (canopyAngularDamping)",
    effect: "Tree physics parameter (canopyAngularDamping) for knocking down and damping when trees are run over or exploded.",
  },
  "canopyDensity": {
    label: "Tree physics (canopyDensity)",
    effect: "Tree physics parameter (canopyDensity) for knocking down and damping when trees are run over or exploded.",
  },
  "canopyJointDamping": {
    label: "Tree physics (canopyJointDamping)",
    effect: "Tree physics parameter (canopyJointDamping) for knocking down and damping when trees are run over or exploded.",
  },
  "canopyLinearDamping": {
    label: "Tree physics (canopyLinearDamping)",
    effect: "Tree physics parameter (canopyLinearDamping) for knocking down and damping when trees are run over or exploded.",
  },
  "canopyMaxRaduis": {
    label: "Tree physics (canopyMaxRaduis)",
    effect: "Tree physics parameter (canopyMaxRaduis) for knocking down and damping when trees are run over or exploded.",
  },
  "canopyRestitution": {
    label: "Tree physics (canopyRestitution)",
    effect: "Tree physics parameter (canopyRestitution) for knocking down and damping when trees are run over or exploded.",
  },
  "carVel": {
    label: "Steering speed interpolation base",
    effect: "Reference vehicle speed separating low-speed and high-speed steering behavior.",
  },
  "castOnKillAfterTankPartDead": {
    label: "Cast events after part dead",
    effect: "Whether later hit-triggered events still settle after a ground part reaches zero HP.",
  },
  "ccrpIndicationBottom": {
    label: "CCRP line below reticle",
    effect: "Controls whether the CCRP vertical guide line extends below the reticle.",
  },
  "centerWidth": {
    label: "Water wake (centerWidth)",
    effect: "Rendering parameter (centerWidth) for ship or seaplane wake and spray trail.",
  },
  "checkActivityByPlayerDamage": {
    label: "Activity by player damage",
    effect: "Counts damage dealt to player units into the settlement activity statistics.",
  },
  "checkAdditionalWater": {
    label: "Check additional water depth",
    effect: "Enables the extra flooding-depth check.",
  },
  "checkFuseRelDamageThreshold": {
    label: "Fuse relative damage threshold",
    effect: "Fuse triggers when a hit removes more than this fraction of the part's relative HP.",
  },
  "checkPlace": {
    label: "Building collapse (checkPlace)",
    effect: "Parameter (checkPlace) for destructible building collapse switching and debris lifecycle.",
  },
  "checkUnitAvailability": {
    label: "Check unit availability",
    effect: "Whether world-war/event modes verify the player owns the unit.",
  },
  "checkVisibility": {
    label: "Check visibility",
    effect: "When true, checks visibility for dead copy models.",
  },
  "chop_choppiness": {
    label: "Water physics/render (chop_choppiness)",
    effect: "Global water parameter (chop_choppiness) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_detail_last_cascade_nm": {
    label: "Water physics/render (chop_detail_last_cascade_nm)",
    effect: "Global water parameter (chop_detail_last_cascade_nm) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_detail_mask_strength": {
    label: "Water physics/render (chop_detail_mask_strength)",
    effect: "Global water parameter (chop_detail_mask_strength) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_foam_coverage": {
    label: "Water physics/render (chop_foam_coverage)",
    effect: "Global water parameter (chop_foam_coverage) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_foam_nm_strength": {
    label: "Water physics/render (chop_foam_nm_strength)",
    effect: "Global water parameter (chop_foam_nm_strength) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_foam_retention": {
    label: "Water physics/render (chop_foam_retention)",
    effect: "Global water parameter (chop_foam_retention) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_foam_sharpness": {
    label: "Water physics/render (chop_foam_sharpness)",
    effect: "Global water parameter (chop_foam_sharpness) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_foam_turbidity": {
    label: "Water physics/render (chop_foam_turbidity)",
    effect: "Global water parameter (chop_foam_turbidity) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_low_foam_coverage": {
    label: "Water physics/render (chop_low_foam_coverage)",
    effect: "Global water parameter (chop_low_foam_coverage) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_low_foam_sharpness": {
    label: "Water physics/render (chop_low_foam_sharpness)",
    effect: "Global water parameter (chop_low_foam_sharpness) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_low_foam_turbidity": {
    label: "Water physics/render (chop_low_foam_turbidity)",
    effect: "Global water parameter (chop_low_foam_turbidity) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_h0": {
    label: "Water physics/render (chop_micro_foam_h0)",
    effect: "Global water parameter (chop_micro_foam_h0) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_h1": {
    label: "Water physics/render (chop_micro_foam_h1)",
    effect: "Global water parameter (chop_micro_foam_h1) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_h2": {
    label: "Water physics/render (chop_micro_foam_h2)",
    effect: "Global water parameter (chop_micro_foam_h2) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_h3": {
    label: "Water physics/render (chop_micro_foam_h3)",
    effect: "Global water parameter (chop_micro_foam_h3) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_h4": {
    label: "Water physics/render (chop_micro_foam_h4)",
    effect: "Global water parameter (chop_micro_foam_h4) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_micro_foam_htex": {
    label: "Water physics/render (chop_micro_foam_htex)",
    effect: "Global water parameter (chop_micro_foam_htex) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "chop_opposing_damping": {
    label: "Water physics/render (chop_opposing_damping)",
    effect: "Global water parameter (chop_opposing_damping) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "choppiness": {
    label: "Water physics/render (choppiness)",
    effect: "Global water parameter (choppiness) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "circleCount": {
    label: "Sample ring count",
    effect: "Number of concentric rings in the damage or fragment ray distribution.",
  },
  "clanCreateGoldCost": {
    label: "Clan creation cost (gold)",
    effect: "Golden eagles needed to create a standard clan.",
  },
  "clanUpgradeCostGoldBattalionToNormal": {
    label: "Battalion-to-clan upgrade (gold)",
    effect: "Golden eagles needed to upgrade a training battalion to a full clan.",
  },
  "clanUpgradeCostWPBattalionToNormal": {
    label: "Battalion-to-clan upgrade (WP)",
    effect: "Silver lions needed to upgrade a training battalion to a full clan.",
  },
  "clipmap_colorMap": {
    label: "Crater ground color map",
    effect: "Ground color map blended when the explosion leaves a crater in this material.",
  },
  "clipmap_normalMap": {
    label: "Crater decal normal map",
    effect: "Normal map blended when the explosion leaves a crater in this material.",
  },
  "closeSphereRadius": {
    label: "Near render switch radius (m)",
    effect: "Close-range boundary where simplified far-away dots switch to solid models.",
  },
  "cloudsTex": {
    label: "Globe clouds texture field",
    effect: "Controls the cloud texture layer of the main-menu/briefing globe (globe) and the world-war strategic globe (se_globe).",
  },
  "clutchMaxTorque": {
    label: "Clutch max torque",
    effect: "Upper limit of peak torque the transmission clutch can transmit.",
  },
  "cn_m8_greyhound": {
    label: "Vehicle-specific respawn factor (cn_m8_greyhound)",
    effect: "Respawn cost multiplier set specifically for vehicle cn_m8_greyhound.",
  },
  "cn_t_26_1940": {
    label: "Vehicle-specific respawn factor (cn_t_26_1940)",
    effect: "Respawn cost multiplier set specifically for vehicle cn_t_26_1940.",
  },
  "coastRatio": {
    label: "Coast differential lock ratio",
    effect: "Limited-slip lock ratio of the rear differential while coasting with the throttle off.",
  },
  "collectiveDetection": {
    label: "Difficulty rule (collectiveDetection)",
    effect: "Difficulty rule field collectiveDetection: defined by the arcade/historical/realistic standard presets and inherited or overridden by custom difficulties.",
  },
  "collideWithDynGeom": {
    label: "Collide with dynamic geometry",
    effect: "When true, the entity collides with dynamic geometry.",
  },
  "collimatorSize": {
    label: "Collimator size",
    effect: "Render base size of the first-person holographic/reflex sight reticle.",
  },
  "collisionImpulseDamage": {
    label: "Head-on collision impulse damage",
    effect: "Factor converting normal collision impulse into component damage.",
  },
  "collisionImpulseScaleForTankBots": {
    label: "Tank bot collision impulse scale",
    effect: "Scales the physical push when AI tanks collide with the player.",
  },
  "colorMap": {
    label: "Albedo color map",
    effect: "Path of the surface base color texture.",
  },
  "commander_dm": {
    label: "Ground part damage weight (commander_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (commander_dm) in the kill/assist reward settlement.",
  },
  "compartment_01_dm": {
    label: "Ship part damage weight (compartment_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_01_dm) in the kill/assist reward settlement.",
  },
  "compartment_02_dm": {
    label: "Ship part damage weight (compartment_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_02_dm) in the kill/assist reward settlement.",
  },
  "compartment_03_dm": {
    label: "Ship part damage weight (compartment_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_03_dm) in the kill/assist reward settlement.",
  },
  "compartment_04_dm": {
    label: "Ship part damage weight (compartment_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_04_dm) in the kill/assist reward settlement.",
  },
  "compartment_05_dm": {
    label: "Ship part damage weight (compartment_05_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_05_dm) in the kill/assist reward settlement.",
  },
  "compartment_06_dm": {
    label: "Ship part damage weight (compartment_06_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_06_dm) in the kill/assist reward settlement.",
  },
  "compartment_07_dm": {
    label: "Ship part damage weight (compartment_07_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_07_dm) in the kill/assist reward settlement.",
  },
  "compartment_08_dm": {
    label: "Ship part damage weight (compartment_08_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_08_dm) in the kill/assist reward settlement.",
  },
  "compartment_09_dm": {
    label: "Ship part damage weight (compartment_09_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_09_dm) in the kill/assist reward settlement.",
  },
  "compartment_10_dm": {
    label: "Ship part damage weight (compartment_10_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_10_dm) in the kill/assist reward settlement.",
  },
  "compartment_11_dm": {
    label: "Ship part damage weight (compartment_11_dm)",
    effect: "Contribution weight of this internal naval-vessel part (compartment_11_dm) in the kill/assist reward settlement.",
  },
  "compensateErrorForTracking": {
    label: "Compensate tracking angle error",
    effect: "Auto-compensates sensor angle noise while the radar holds track.",
  },
  "completely": {
    label: "Fully repairable",
    effect: "When true, field repair can restore this part to a fully intact state.",
  },
  "completelyTransparent": {
    label: "Completely transparent",
    effect: "When true, the material renders fully transparent.",
  },
  "concrete": {
    label: "Terraform (concrete)",
    effect: "Dynamic terrain parameter (concrete) for shell craters and dozer digging heightmaps.",
  },
  "condition": {
    label: "Trigger condition",
    effect: "Prerequisite that must be met for this global rule or reward to take effect.",
  },
  "controlFlaps": {
    label: "Difficulty rule (controlFlaps)",
    effect: "Difficulty sub-rule controlFlaps: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "cooldownTime": {
    label: "Deploy cooldown (s)",
    effect: "Cooldown after deploying a supply box or field work.",
  },
  "coopDeathPenaltyK": {
    label: "Difficulty rule (coopDeathPenaltyK)",
    effect: "Difficulty sub-rule coopDeathPenaltyK: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "coopPenaltyDecay": {
    label: "Difficulty rule (coopPenaltyDecay)",
    effect: "Difficulty sub-rule coopPenaltyDecay: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "copyWeaponMod": {
    label: "Copy weapon mod",
    effect: "When true, copies the weapon modification.",
  },
  "cost": {
    label: "Base silver-lion cost",
    effect: "Base silver-lion cost of this global entry.",
  },
  "costGoldPrimaryInfo": {
    label: "Clan primary info edit cost",
    effect: "Golden-eagle cost of changing the clan name or tag.",
  },
  "costGoldSecondaryInfo": {
    label: "Clan secondary info edit cost",
    effect: "Golden-eagle cost of changing the clan description or motto.",
  },
  "countCombinedKillStreakEvents": {
    label: "Combine killstreak events",
    effect: "Merges consecutively triggered killstreak air-support events into one wave.",
  },
  "cover_01_dm": {
    label: "Ship part damage weight (cover_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_01_dm) in the kill/assist reward settlement.",
  },
  "cover_02_dm": {
    label: "Ship part damage weight (cover_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_02_dm) in the kill/assist reward settlement.",
  },
  "cover_03_dm": {
    label: "Ship part damage weight (cover_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_03_dm) in the kill/assist reward settlement.",
  },
  "cover_04_dm": {
    label: "Ship part damage weight (cover_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_04_dm) in the kill/assist reward settlement.",
  },
  "cover_05_dm": {
    label: "Ship part damage weight (cover_05_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_05_dm) in the kill/assist reward settlement.",
  },
  "cover_06_dm": {
    label: "Ship part damage weight (cover_06_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_06_dm) in the kill/assist reward settlement.",
  },
  "cover_07_dm": {
    label: "Ship part damage weight (cover_07_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_07_dm) in the kill/assist reward settlement.",
  },
  "cover_08_dm": {
    label: "Ship part damage weight (cover_08_dm)",
    effect: "Contribution weight of this internal naval-vessel part (cover_08_dm) in the kill/assist reward settlement.",
  },
  "crashDampingFactor": {
    label: "Crash damping factor",
    effect: "Kinetic-energy decay damping ratio on vehicle collisions.",
  },
  "crashDampingMinKmh": {
    label: "Crash damping min speed (km/h)",
    effect: "Collisions above this speed trigger the crash damping calculation.",
  },
  "crashDampingModifStatic": {
    label: "Static obstacle crash damping",
    effect: "Extra damping when hitting walls, buildings or other static objects.",
  },
  "crewExp": {
    label: "Crew exp conversion factor",
    effect: "Factor converting in-battle research points into crew skill experience.",
  },
  "crewHealingOnlyOnCaptureZone": {
    label: "Crew resupply only in zones",
    effect: "When true, reinforcements may only be called inside a friendly capture point.",
  },
  "crewSkillPointsCost_gold": {
    label: "Golden-eagle skill-point price",
    effect: "Price factor for buying crew experience points directly with golden eagles.",
  },
  "crew_exp_mul": {
    label: "Crew exp multiplier",
    effect: "General multiplier converting battle research points into crew skill experience.",
  },
  "crew_exp_mul_arcade": {
    label: "Arcade crew exp multiplier",
    effect: "Research-point-to-crew-exp multiplier in arcade mode.",
  },
  "crew_exp_mul_historical": {
    label: "Historical crew exp multiplier",
    effect: "Research-point-to-crew-exp multiplier in historical mode.",
  },
  "crew_exp_mul_simulation": {
    label: "Simulation crew exp multiplier",
    effect: "Research-point-to-crew-exp multiplier in simulation mode.",
  },
  "criticalBuoyancy": {
    label: "Critical buoyancy",
    effect: "Buoyancy threshold at which the vessel turns critical.",
  },
  "criticalHillAngle": {
    label: "Critical climb-slip slope (deg)",
    effect: "Slope at which track/tire grip drops sharply to prevent climbing steep walls.",
  },
  "criticalHillclimbResistAngle": {
    label: "Slope resistance start angle (deg)",
    effect: "Terrain slope where the climb resistance penalty starts to apply.",
  },
  "ctaCaptureMul": {
    label: "Difficulty rule (ctaCaptureMul)",
    effect: "Difficulty rule field ctaCaptureMul: defined by the arcade/historical/realistic standard presets and inherited or overridden by custom difficulties.",
  },
  "ctaCaptureZoneDominationPenalty": {
    label: "Zone domination drain rate",
    effect: "Continuous drain on the enemy's battle score when one side holds most zones.",
  },
  "ctaDeathTicketPenalty": {
    label: "Vehicle loss ticket penalty",
    effect: "Battle points deducted per vehicle lost in domination mode.",
  },
  "ctaMaxPlayerSupremacy": {
    label: "Player supremacy max ratio",
    effect: "Alive-player ratio at which the player-supremacy bonus caps.",
  },
  "ctaMinPlayerSupremacy": {
    label: "Player supremacy min ratio",
    effect: "Minimum alive-player ratio that triggers the player-supremacy bonus.",
  },
  "ctaNoAliveAirctaftDelay": {
    label: "No-aircraft detection delay (s)",
    effect: "Grace seconds before judging one side as having no living aircraft.",
  },
  "ctaNoAliveAirctaftPenalty": {
    label: "No-aircraft ticket drain rate",
    effect: "Battle-score decay rate after one side's aircraft are all destroyed.",
  },
  "ctaNoAliveAirctaftTimer": {
    label: "No-aircraft lose countdown (s)",
    effect: "Countdown that triggers automatic ticket drain when one side has no living aircraft.",
  },
  "ctaNoRespawnBasesNoPlayersPenaltyIncreaseTime": {
    label: "No-players ticket drain period (s)",
    effect: "Time parameter draining tickets fast when one side has no surviving vehicles.",
  },
  "ctaNoRespawnBasesPenalty": {
    label: "No-base ticket drain",
    effect: "Extra ticket penalty when one side loses all respawn bases.",
  },
  "ctaNoRespawnBasesPenaltyIncreaseTime": {
    label: "No-base drain period (s)",
    effect: "Interval by which the no-base ticket drain grows.",
  },
  "ctaNoRespawnBasesPenaltyMul": {
    label: "No-base drain growth factor",
    effect: "Multiplier by which the no-base ticket penalty grows per period.",
  },
  "ctaPlayerSupremacyMaxCoef": {
    label: "Player supremacy max drain mult",
    effect: "Maximum drain-acceleration multiplier when alive players are overwhelmingly dominant.",
  },
  "ctaWaitInRespawn": {
    label: "Respawn wait time (s)",
    effect: "Base wait in the deploy screen after a vehicle dies.",
  },
  "ctaZoneCaptureTime": {
    label: "Solo zone capture time (s)",
    effect: "Base seconds for one vehicle alone to capture a zone.",
  },
  "ctaZoneDominationDiff": {
    label: "Domination trigger zone diff",
    effect: "Triggers continuous ticket drain when holding this many more zones than the enemy.",
  },
  "cumulativeAirArmor": {
    label: "Cumulative-jet air armor",
    effect: "Equivalent steel thickness the metal jet loses per meter traveling through interior air.",
  },
  "cumulativeArmorQuality": {
    label: "Cumulative-jet resistance factor",
    effect: "Equivalence multiplier for this armor against the shaped-charge (HEAT) metal jet.",
  },
  "cumulativeDamageMult": {
    label: "Shaped-charge jet damage multiplier",
    effect: "Uniform scale on the internal damage of shaped-charge (HEAT) metal jets.",
  },
  "cumulativeEffectiveThicknessMax": {
    label: "HE max effective thickness (mm)",
    effect: "Raising it raises the cap on equivalent thickness counted against shaped-charge jets for this armor layer.",
  },
  "cut": {
    label: "Cut-off threshold",
    effect: "Value at which the calculation is truncated or switches to another branch.",
  },
  "cutProbabilityMult": {
    label: "Wing/tail cut probability multiplier",
    effect: "Multiplier on the chance that wings or tail are sheared off outright with this modification installed.",
  },
  "damageReceivedMult": {
    label: "Damage received multiplier",
    effect: "Scale on damage taken by the vehicle structure with this modification installed; lower reduces damage.",
  },
  "damageThreshold": {
    label: "Collision min damage threshold",
    effect: "Damage below this value is ignored in a single collision calculation.",
  },
  "damageToHpRicochetThreshold": {
    label: "Ricochet damage threshold",
    effect: "Threshold deciding whether a ricochet still drains residual component HP.",
  },
  "damageToImpulse": {
    label: "Damage-to-impulse factor",
    effect: "Factor converting hit damage into physical push on the detached part.",
  },
  "damageType": {
    label: "Damage model",
    effect: "Specifies whether the damage block uses the overpressure, HE or fragment damage model.",
  },
  "damage_k": {
    label: "Damage weight coefficient",
    effect: "Overall multiplier applied when this part or material takes damage.",
  },
  "damping": {
    label: "Suspension damping factor",
    effect: "Higher values suppress body sway after firing or hard braking faster.",
  },
  "dampingAngular": {
    label: "Tree physics (dampingAngular)",
    effect: "Tree physics parameter (dampingAngular) for knocking down and damping when trees are run over or exploded.",
  },
  "dampingLinear": {
    label: "Tree physics (dampingLinear)",
    effect: "Tree physics parameter (dampingLinear) for knocking down and damping when trees are run over or exploded.",
  },
  "dateDM": {
    label: "Holiday date [day, month]",
    effect: "Date setting that triggers the matching historical anniversary or holiday event.",
  },
  "dateDMY": {
    label: "Full holiday date [day, month, year]",
    effect: "Exact holiday or event trigger date including the year.",
  },
  "dawn": {
    label: "Time of day (dawn)",
    effect: "Lighting parameter (dawn) for sun elevation and color tone of a time-of-day preset.",
  },
  "day": {
    label: "Day/night field (per block)",
    effect: "Per containing block: star brightness and star-point density of the night sky (default_stars), or the sun elevation and color tone of a time-of-day preset (timesOfDay).",
  },
  "deactivationIsAllowed": {
    label: "Allow un-install / deactivate",
    effect: "Controls whether the player can uncheck this modification in the modification screen.",
  },
  "deadExplProb": {
    label: "Secondary detonation chance",
    effect: "Chance that the part (ammo rack, fuel tank, etc.) detonates outright when its HP reaches zero.",
  },
  "deathCamoAppearanceMul": {
    label: "Death camo appearance multiplier",
    effect: "Appearance multiplier of the camo effect at death.",
  },
  "deathCamoGammaMul": {
    label: "Death camo gamma multiplier",
    effect: "Gamma curve multiplier of the camo effect at death.",
  },
  "debriefingDelay": {
    label: "Nuke debriefing delay (s)",
    effect: "Wait seconds before the post-battle debriefing after a nuke detonates.",
  },
  "decor": {
    label: "Clan tag decoration symbols",
    effect: "Optional decoration symbol styles usable around the clan tag abbreviation.",
  },
  "decorCutDamage": {
    label: "Decor cut-off damage threshold",
    effect: "Minimum hit damage needed to knock off a surface decoration.",
  },
  "decorCutProbability": {
    label: "Decor cut-off probability",
    effect: "Chance of knocking the decoration off when its area is hit (0-1).",
  },
  "decorDamageToSpeed": {
    label: "Decor damage-to-speed factor",
    effect: "Factor converting excess damage into the decoration's launch speed.",
  },
  "decorMass": {
    label: "Detached decor mass (kg)",
    effect: "Physics-simulation mass of the part when it is knocked off and flies away.",
  },
  "decorRotate": {
    label: "Detached decor spin rate",
    effect: "Spin rate of the decoration tumbling in the air; purely visual.",
  },
  "decorSpeed": {
    label: "Detached decor launch speed (m/s)",
    effect: "Initial launch speed of the detached decoration.",
  },
  "decreaseMul": {
    label: "G-view camera sway (decreaseMul)",
    effect: "Camera inertial sway parameter (decreaseMul) during high-G maneuvers and turret rotation.",
  },
  "default": {
    label: "Default fallback value",
    effect: "Default configuration value used when no specific sub-entry matches.",
  },
  "defaultCaliberToArmorForGuiPenetrationTable": {
    label: "Default caliber/armor ratio",
    effect: "Default caliber-to-armor ratio used by the garage ammo penetration card.",
  },
  "defaultHullWaterCoeff": {
    label: "Default hull water coefficient",
    effect: "Default water drag on a hull moving through water.",
  },
  "defaultRating": {
    label: "Default ELO rating",
    effect: "Default starting rating for new players in tournament or race mode.",
  },
  "defaultTrackWaterCoeff": {
    label: "Default track water coefficient",
    effect: "Default track propulsion coefficient while paddling through water.",
  },
  "defaultUnit": {
    label: "Default fallback unit",
    effect: "Default unit configuration used when no specific rule matches.",
  },
  "defeatK": {
    label: "Defeat silver-lion factor",
    effect: "Settlement multiplier on the battle's silver-lion earnings on defeat.",
  },
  "deformable_width": {
    label: "Deformable rut width (m)",
    effect: "Width of the rut pressed into soft material by tracks or wheels.",
  },
  "degToWater": {
    label: "Water ricochet critical angle (deg)",
    effect: "Incidence angle threshold at which a projectile or bomb ricochets off the water.",
  },
  "delayToAutoHealing": {
    label: "Auto-healing delay",
    effect: "Delay before crew auto-healing starts.",
  },
  "deltaTimeMultCCIP": {
    label: "CCIP step multiplier",
    effect: "Time-step multiplier of the CCIP ballistic computer predicting bomb/rocket impact.",
  },
  "denominateFreeExp": {
    label: "Free exp divisor",
    effect: "Divisor converting battle experience into shareable free research points.",
  },
  "density": {
    label: "Density parameter (per block)",
    effect: "Per containing block: surface grass density and fade-out (randomGrass), ambient-occlusion and indirect shadow strength (ambShadows), floating dust particle density (dustRain), underwater suspended-particle density (underwaterRainX7), or a crew-skill level-boundary curve value (crew_parameters).",
  },
  "densityMultiplier": {
    label: "Dispersion density multiplier",
    effect: "Burst or fragment distribution density coefficient for the matching level or mode.",
  },
  "density_add": {
    label: "Grass view density (per block)",
    effect: "Grass rendering distance and density in the driven-vehicle view: aircraft view (GrassSettingsPlanes) or ground-vehicle view (GrassSettingsTanks).",
  },
  "descr": {
    label: "FX/state description key",
    effect: "Description category key for ship steam-jet and similar FX types.",
  },
  "designationLagCompensationMax": {
    label: "Designation lag compensation max (s)",
    effect: "Maximum network lag compensation when a radar hands a target to the seeker.",
  },
  "destroyedFxTtl": {
    label: "Destroyed-FX lifetime (s)",
    effect: "Seconds the destruction effect remains visible on screen.",
  },
  "detailRTex": {
    label: "Terraform (detailRTex)",
    effect: "Dynamic terrain parameter (detailRTex) for shell craters and dozer digging heightmaps.",
  },
  "dev": {
    label: "G-view camera sway (dev)",
    effect: "Camera inertial sway parameter (dev) during high-G maneuvers and turret rotation.",
  },
  "deviation": {
    label: "Tracer trail deviation",
    effect: "Random jitter of tracer trail smoke; purely visual.",
  },
  "diffMarksTex": {
    label: "Cutting marks texture",
    effect: "Texture of the marks left by cutting.",
  },
  "diffMarksTexBump": {
    label: "Cutting marks bump texture",
    effect: "Bump texture of the marks left by cutting.",
  },
  "diffuseAboveTex": {
    label: "Terraform (diffuseAboveTex)",
    effect: "Dynamic terrain parameter (diffuseAboveTex) for shell craters and dozer digging heightmaps.",
  },
  "diffuseTex": {
    label: "Terraform (diffuseTex)",
    effect: "Dynamic terrain parameter (diffuseTex) for shell craters and dozer digging heightmaps.",
  },
  "digDirtFx": {
    label: "Dozer dirt FX",
    effect: "Dirt-splash FX played while the dozer blade digs.",
  },
  "digDustFx": {
    label: "Dozer dust FX",
    effect: "Dust particle FX played while the dozer blade digs.",
  },
  "digRoughness": {
    label: "Terraform (digRoughness)",
    effect: "Dynamic terrain parameter (digRoughness) for shell craters and dozer digging heightmaps.",
  },
  "diggingAvailable": {
    label: "Digging available",
    effect: "Whether dozer digging is available with this modification.",
  },
  "diggingLevel": {
    label: "Dozer digging level",
    effect: "Digging level of the dozer granted by this modification.",
  },
  "directWindMul": {
    label: "Grass render (directWindMul)",
    effect: "Pure visual parameter (directWindMul) for surface vegetation density, view distance and fade-out.",
  },
  "direction": {
    label: "Nozzle initial direction (deg)",
    effect: "Elevation/azimuth base orientation of the engine thrust vector.",
  },
  "directionWithinMainLobe": {
    label: "Main-lobe direction check",
    effect: "Restricts target angle measurement to the main-lobe beam range.",
  },
  "dirt": {
    label: "Terraform (dirt)",
    effect: "Dynamic terrain parameter (dirt) for shell craters and dozer digging heightmaps.",
  },
  "dirtMaxAmount": {
    label: "Hull dirt FX (dirtMaxAmount)",
    effect: "Visual parameter (dirtMaxAmount) for hull mud and dust soiling on mud or sand terrain.",
  },
  "dirtParams": {
    label: "Hull dirt FX (dirtParams)",
    effect: "Visual parameter (dirtParams) for hull mud and dust soiling on mud or sand terrain.",
  },
  "disableCut": {
    label: "Disable part cut-off",
    effect: "When true, blocks this damage type from snapping wings or structural parts.",
  },
  "disableDamageInfo": {
    label: "Hide damage info",
    effect: "When true, this damage type is not printed in the UI detail box.",
  },
  "disableEffective": {
    label: "Excluded from effective hits",
    effect: "When true, this damage type does not trigger the effective-hit bonus prompt.",
  },
  "disableEffects": {
    label: "Disable hit FX",
    effect: "When true, closes the visual FX triggered by this damage type.",
  },
  "disableHud": {
    label: "Hide HUD for nuke cinematic",
    effect: "Hides the battle UI automatically while the tactical nuke cinematic plays.",
  },
  "disableMissionStatistics": {
    label: "Excluded from mission stats",
    effect: "When true, this damage type is not written into mission kill/damage statistics.",
  },
  "disableSolvingForDeadElevator": {
    label: "Mouse-aim solver (disableSolvingForDeadElevator)",
    effect: "Global parameter (disableSolvingForDeadElevator) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "disableSolvingForDeadRudder": {
    label: "Mouse-aim solver (disableSolvingForDeadRudder)",
    effect: "Global parameter (disableSolvingForDeadRudder) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "disableSpawnShotMarkers": {
    label: "Suppress shot direction markers",
    effect: "When true, no direction red-arc indicator is shown to the hit side.",
  },
  "disabled": {
    label: "Disabled flag",
    effect: "When true, disables the current bullet-hole decal or damage branch rule.",
  },
  "discount": {
    label: "Ace crew discount",
    effect: "Golden-eagle discount on ace crew purchase at the matching progress stage.",
  },
  "dist": {
    label: "Judgement distance (m)",
    effect: "Distance threshold that triggers falloff or a switch of judgement branch.",
  },
  "distance": {
    label: "Effective range (m)",
    effect: "Maximum travel distance over which the fragments or damage effect still deal damage.",
  },
  "distanceBetweenPerimeterUnit": {
    label: "Perimeter unit spacing (m)",
    effect: "Spacing of marker units placed along the area perimeter.",
  },
  "distanceError": {
    label: "Arcade ranging error curve",
    effect: "Ranging error by distance in arcade mode; smaller values improve ranging accuracy.",
  },
  "distanceErrorRealistic": {
    label: "Historical/realistic ranging error curve",
    effect: "Ranging error by distance in historical and realistic modes; smaller values improve accuracy.",
  },
  "distanceMultForMovingUnit": {
    label: "Moving-target detection factor",
    effect: "Enlarge of the discovery distance while the enemy vehicle moves.",
  },
  "distanceThresholdMax": {
    label: "Arcade ranging error max node",
    effect: "Far-range node of the arcade ranging-error interpolation table.",
  },
  "distanceThresholdMaxRealistic": {
    label: "Historical/realistic ranging max node",
    effect: "Far-range node of the historical/realistic ranging-error interpolation table.",
  },
  "distanceThresholdMin": {
    label: "Arcade ranging error min node",
    effect: "Near-range node of the arcade ranging-error interpolation table.",
  },
  "distanceThresholdMinRealistic": {
    label: "Historical/realistic ranging min node",
    effect: "Near-range node of the historical/realistic ranging-error interpolation table.",
  },
  "dk": {
    label: "Leaf wind sway (dk)",
    effect: "Visual parameter (dk) for leaf wind animation frequency and amplitude.",
  },
  "dmPart": {
    label: "Sensor linked damage node (DM)",
    effect: "Internal damage node bound to the sensor this modification grants; the sensor fails when the node is damaged.",
  },
  "dmgBailOutNotAirport": {
    label: "Common combat param (dmgBailOutNotAirport)",
    effect: "Shared basic view, FX, boundary and combat parameter (dmgBailOutNotAirport) of the game.",
  },
  "dmgThreshold": {
    label: "Part damage display threshold",
    effect: "Part shows a warning color in the damage indicator when durability drops below this fraction.",
  },
  "doNotMakeHoleInWreckedPart": {
    label: "Bullet hole (doNotMakeHoleInWreckedPart)",
    effect: "Visual parameter (doNotMakeHoleInWreckedPart) for bullet-hole size rendered on armor by caliber.",
  },
  "doNotRotateCamInEditMode": {
    label: "Static camera in edit mode",
    effect: "When true, keeps the camera still while editing in the hangar.",
  },
  "dominationScoreMult": {
    label: "Domination score multiplier",
    effect: "Score conversion multiplier of this killstreak event in domination mode.",
  },
  "dontDecreaseAirRCost": {
    label: "Keep air RC cost",
    effect: "When true, the air RC cost is not decreased by this modification.",
  },
  "dontShowInDMPanel": {
    label: "Armor part name rule (dontShowInDMPanel)",
    effect: "Rule (dontShowInDMPanel) mapping internal model node names to garage armor inspection groups.",
  },
  "dontUsePredictionVolumesForSensors": {
    label: "Sensor global constant (dontUsePredictionVolumesForSensors)",
    effect: "Global constant (dontUsePredictionVolumesForSensors) used by missile seekers and optics to compute target emission/lock range.",
  },
  "drawShipsInShipSensorView": {
    label: "Draw ships in sensor view",
    effect: "Whether surface ship outlines show in the naval sonar/sensor view.",
  },
  "drawSubsInShipSensorView": {
    label: "Draw subs in sensor view",
    effect: "Whether underwater submarine targets show in the naval sensor view.",
  },
  "driver_dm": {
    label: "Ground part damage weight (driver_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (driver_dm) in the kill/assist reward settlement.",
  },
  "drivingHeight": {
    label: "Ground proximity (drivingHeight)",
    effect: "Parameter (drivingHeight) for low-altitude warning height and ground-effect physics/visuals.",
  },
  "drownRotationK": {
    label: "Bomb skip (drownRotationK)",
    effect: "Physics parameter (drownRotationK) for bomb low-altitude water skip/ricochet thresholds.",
  },
  "drowningCheckHeightMultiplier": {
    label: "Fording check height multiplier",
    effect: "Water-depth fraction at which a wading vehicle floods and stalls.",
  },
  "duneSand": {
    label: "Terraform (duneSand)",
    effect: "Dynamic terrain parameter (duneSand) for shell craters and dozer digging heightmaps.",
  },
  "dusk": {
    label: "Time of day (dusk)",
    effect: "Lighting parameter (dusk) for sun elevation and color tone of a time-of-day preset.",
  },
  "dynPlanesMaxCost": {
    label: "Dynamic campaign plane max cost",
    effect: "Cap on the requisition cost of a single plane in dynamic campaigns.",
  },
  "dynamicMirrorTexHeight": {
    label: "Cockpit mirror (dynamicMirrorTexHeight)",
    effect: "Parameter (dynamicMirrorTexHeight) for cockpit mirror real-time reflection resolution and view distance.",
  },
  "dynamicMirrorTexWidth": {
    label: "Cockpit mirror (dynamicMirrorTexWidth)",
    effect: "Parameter (dynamicMirrorTexWidth) for cockpit mirror real-time reflection resolution and view distance.",
  },
  "dynamicTeleTexHeight": {
    label: "Cockpit mirror (dynamicTeleTexHeight)",
    effect: "Parameter (dynamicTeleTexHeight) for cockpit mirror real-time reflection resolution and view distance.",
  },
  "dynamicTeleTexWidth": {
    label: "Cockpit mirror (dynamicTeleTexWidth)",
    effect: "Parameter (dynamicTeleTexWidth) for cockpit mirror real-time reflection resolution and view distance.",
  },
  "dynamic_assault_cover": {
    label: "Dynamic assault cover",
    effect: "Dynamic-mode flag for assault cover.",
  },
  "dynamic_bombing": {
    label: "Dynamic bombing",
    effect: "Dynamic-mode flag for bombing.",
  },
  "dynamic_cover": {
    label: "Dynamic cover",
    effect: "Dynamic-mode flag for cover.",
  },
  "dynamic_dogfight": {
    label: "Dynamic dogfight",
    effect: "Dynamic-mode flag for dogfights.",
  },
  "dynamic_head_to_head": {
    label: "Dynamic head-to-head",
    effect: "Dynamic-mode flag for head-to-head duels.",
  },
  "dynamic_intercept_bombers": {
    label: "Dynamic bomber intercept",
    effect: "Dynamic-mode flag for intercepting bombers.",
  },
  "earlyExitLockTimeSec": {
    label: "Early-exit lock threshold (s)",
    effect: "Exiting within these opening seconds triggers the crew lock penalty.",
  },
  "ecmSourceMask": {
    label: "ECM source mask",
    effect: "Source mask of electronic countermeasures.",
  },
  "ecsEquipTemplate": {
    label: "ECS equipment template",
    effect: "Name of the ECS equipment template linked to this modification.",
  },
  "ecsEquipTemplateSlot": {
    label: "ECS equipment slot number",
    effect: "Slot number used by the ECS equipment template.",
  },
  "ecsItemTemplate": {
    label: "ECS item template",
    effect: "Name of the linked ECS entity item template.",
  },
  "ecsItemTemplateNum": {
    label: "ECS item count",
    effect: "Number of item entities spawned from the template.",
  },
  "ecsItemTemplateRemove": {
    label: "ECS item template removed",
    effect: "Name of the ECS item template removed by this modification.",
  },
  "effectiveHitEvenWithoutDamagingTank": {
    label: "Effective hits without penetration",
    effect: "When true, ricochets or non-penetrating hits still grant a small hit reward on ground vehicles.",
  },
  "elevRuddDiffTreshold": {
    label: "Mouse-aim solver (elevRuddDiffTreshold)",
    effect: "Global parameter (elevRuddDiffTreshold) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "elevRuddLinearSearchIterMax": {
    label: "Mouse-aim solver (elevRuddLinearSearchIterMax)",
    effect: "Global parameter (elevRuddLinearSearchIterMax) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "elevRuddPosCaching": {
    label: "Mouse-aim solver (elevRuddPosCaching)",
    effect: "Global parameter (elevRuddPosCaching) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "elevRuddPosCachingTolerance": {
    label: "Mouse-aim solver (elevRuddPosCachingTolerance)",
    effect: "Global parameter (elevRuddPosCachingTolerance) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "elevRuddTreshold": {
    label: "Mouse-aim solver (elevRuddTreshold)",
    effect: "Global parameter (elevRuddTreshold) for control-surface prediction and convergence response in the mouse-aim air-combat mode.",
  },
  "elevator0_dm": {
    label: "Air part damage weight (elevator0_dm)",
    effect: "Contribution weight of this internal air-vehicle part (elevator0_dm) in the kill/assist reward settlement.",
  },
  "elevator1_dm": {
    label: "Air part damage weight (elevator1_dm)",
    effect: "Contribution weight of this internal air-vehicle part (elevator1_dm) in the kill/assist reward settlement.",
  },
  "elevatorBooster": {
    label: "Elevator booster",
    effect: "Extra elevator response while this modification is installed.",
  },
  "elevator_01_dm": {
    label: "Ship part damage weight (elevator_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_01_dm) in the kill/assist reward settlement.",
  },
  "elevator_02_dm": {
    label: "Ship part damage weight (elevator_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_02_dm) in the kill/assist reward settlement.",
  },
  "elevator_03_dm": {
    label: "Ship part damage weight (elevator_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_03_dm) in the kill/assist reward settlement.",
  },
  "elevator_04_dm": {
    label: "Ship part damage weight (elevator_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_04_dm) in the kill/assist reward settlement.",
  },
  "elevator_05_dm": {
    label: "Ship part damage weight (elevator_05_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_05_dm) in the kill/assist reward settlement.",
  },
  "elevator_06_dm": {
    label: "Ship part damage weight (elevator_06_dm)",
    effect: "Contribution weight of this internal naval-vessel part (elevator_06_dm) in the kill/assist reward settlement.",
  },
  "elevator_dm": {
    label: "Air part damage weight (elevator_dm)",
    effect: "Contribution weight of this internal air-vehicle part (elevator_dm) in the kill/assist reward settlement.",
  },
  "eloPowerDivisor": {
    label: "ELO divisor",
    effect: "Score-difference divisor base for computing ELO rating changes.",
  },
  "en": {
    label: "English display name",
    effect: "Default English name of the AI bot or entry.",
  },
  "enable": {
    label: "Feature enable switch",
    effect: "When true, enables the current module or FX configuration.",
  },
  "enableAirToAirMissileEvasionOnly": {
    label: "AAM evasion only",
    effect: "Restricts missile evasion to air-to-air missiles only.",
  },
  "enableCrashKills": {
    label: "Crash kills count",
    effect: "Credits the kill to the attacker when a damaged enemy aircraft crashes.",
  },
  "enableDoubleDifferentialByDefault": {
    label: "Double differential by default",
    effect: "Whether ground chassis use double-differential steering logic when unspecified.",
  },
  "enableEventsConvert": {
    label: "Events conversion",
    effect: "When true, enables event conversion.",
  },
  "enableHeicopterTargetLock3dPerson": {
    label: "3rd-person heli target lock",
    effect: "When true, enables target lock in the third-person helicopter view.",
  },
  "enableLeaveKills": {
    label: "Bailed/abandoned kills count",
    effect: "When an enemy actively abandons the vehicle with J3, the kill is credited by the nearest damage dealer or closest enemy.",
  },
  "enableMissileEvasion": {
    label: "Missile evasion",
    effect: "When true, enables evasive maneuvers against missiles.",
  },
  "enableNegativeModifications": {
    label: "Difficulty rule (enableNegativeModifications)",
    effect: "Difficulty sub-rule enableNegativeModifications: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "enableNoFirstMoveCooldown": {
    label: "No first-move cooldown",
    effect: "When true, removes the first-move cooldown.",
  },
  "enableNoviceHelpers": {
    label: "Difficulty rule (enableNoviceHelpers)",
    effect: "Difficulty sub-rule enableNoviceHelpers: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "enableOverheatDecals": {
    label: "Overheat decals",
    effect: "When true, shows overheat decals on the affected parts.",
  },
  "enableRIDestroyByClient": {
    label: "Client-side scene destruction",
    effect: "Lets the client run the destruction animation first for small scene objects to reduce perceived latency.",
  },
  "enableRiExplosionDamage": {
    label: "Scene object explosion damage",
    effect: "Lets shells or bombs destroy nearby static scene objects such as buildings and walls.",
  },
  "enabled": {
    label: "Enabled switch",
    effect: "When true, enables this global rule or check mechanism.",
  },
  "end": {
    label: "Crew skill curve (end)",
    effect: "Level-boundary value or interpolation curve of this crew skill (end).",
  },
  "endDeltaTime": {
    label: "Post-event recording time (s)",
    effect: "Seconds still recorded after a highlight moment event ends.",
  },
  "endlessSupportPlane": {
    label: "Difficulty rule (endlessSupportPlane)",
    effect: "Difficulty sub-rule endlessSupportPlane: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "enemiesMul": {
    label: "Enemy unit weight multiplier",
    effect: "Factor of enemy units in AI threat evaluation.",
  },
  "enemy": {
    label: "Enemy target factor",
    effect: "Judgement or reward multiplier applied when the effect acts on enemy units.",
  },
  "enemyAmplifyScale": {
    label: "Enemy tracer amplify factor",
    effect: "Factor that individually enlarges the visibility of enemy tracer rounds.",
  },
  "enemyAmplifyScaleDistanceStart": {
    label: "Enemy tracer amplify start (m)",
    effect: "Distance beyond which enemy tracers start using the visibility amplify factor.",
  },
  "enemy_height": {
    label: "Enemy spawn height (m)",
    effect: "Initial spawn altitude of enemy aircraft in the event.",
  },
  "errorOnBodiesOverflow": {
    label: "Destructibles (errorOnBodiesOverflow)",
    effect: "Physics parameter (errorOnBodiesOverflow) for walls, trees, buildings and other destructible scene objects.",
  },
  "evening": {
    label: "Time of day (evening)",
    effect: "Lighting parameter (evening) for sun elevation and color tone of a time-of-day preset.",
  },
  "event": {
    label: "Rookie matchmaking event",
    effect: "Identifier of the dedicated bot/mixed event new players match into during the protection period.",
  },
  "eventFreqSec": {
    label: "Map event refresh period (s)",
    effect: "Minimum trigger period of tactical-map event prompts.",
  },
  "eventLengthSec": {
    label: "Map event display time (s)",
    effect: "Seconds a map marker or warning event stays displayed.",
  },
  "eventLogEnabled": {
    label: "Scene physics (eventLogEnabled)",
    effect: "Global performance/parameter (eventLogEnabled) of the building and scene debris physics simulation.",
  },
  "eventLogMaxCriticalFrames": {
    label: "Scene physics (eventLogMaxCriticalFrames)",
    effect: "Global performance/parameter (eventLogMaxCriticalFrames) of the building and scene debris physics simulation.",
  },
  "eventLogMaxSendsPerSession": {
    label: "Scene physics (eventLogMaxSendsPerSession)",
    effect: "Global performance/parameter (eventLogMaxSendsPerSession) of the building and scene debris physics simulation.",
  },
  "eventLogMaxmEvents": {
    label: "Scene physics (eventLogMaxmEvents)",
    effect: "Global performance/parameter (eventLogMaxmEvents) of the building and scene debris physics simulation.",
  },
  "eventName": {
    label: "Linked event name",
    effect: "Physics or FX event name triggered by this common attachment.",
  },
  "eventTimer": {
    label: "Event duration timer (s)",
    effect: "Maximum duration of this air support or in-battle event.",
  },
  "eventType": {
    label: "Killstreak event type",
    effect: "In-game event identifier assigned to this killstreak event.",
  },
  "excRE": {
    label: "Scene LOD optimization (excRE)",
    effect: "LOD optimization parameter (excRE) for static building and scene object rendering.",
  },
  "excludeOffendersFromHunters": {
    label: "Exclude engaged-target duplicates",
    effect: "Targets already in combat do not re-trigger scouting light-up counts.",
  },
  "excludeVisibilityFromHunters": {
    label: "Exclude visually-spotted duplicates",
    effect: "Avoids re-triggering extra scout sharing for units already spotting the target visually.",
  },
  "expBaseVersusPerSec": {
    label: "PVP per-second exp base",
    effect: "Per-second base value of activity-time research point settlement.",
  },
  "expBonusPercentForChildForMode0": {
    label: "Child-vehicle research bonus, mode 0",
    effect: "Research point percent bonus of mode 0 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode1": {
    label: "Child-vehicle research bonus, mode 1",
    effect: "Research point percent bonus of mode 1 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode2": {
    label: "Child-vehicle research bonus, mode 2",
    effect: "Research point percent bonus of mode 2 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode3": {
    label: "Child-vehicle research bonus, mode 3",
    effect: "Research point percent bonus of mode 3 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode4": {
    label: "Child-vehicle research bonus, mode 4",
    effect: "Research point percent bonus of mode 4 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode5": {
    label: "Child-vehicle research bonus, mode 5",
    effect: "Research point percent bonus of mode 5 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode6": {
    label: "Child-vehicle research bonus, mode 6",
    effect: "Research point percent bonus of mode 6 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode7": {
    label: "Child-vehicle research bonus, mode 7",
    effect: "Research point percent bonus of mode 7 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expBonusPercentForChildForMode8": {
    label: "Child-vehicle research bonus, mode 8",
    effect: "Research point percent bonus of mode 8 when researching the direct next vehicle in the tech tree from a predecessor.",
  },
  "expClass": {
    label: "Kill reward category",
    effect: "Affects the kill-feed icon and reward category factor in battle.",
  },
  "expForHitTimeout": {
    label: "Hit reward interval (s)",
    effect: "Minimum interval between hit research bonuses on the same target.",
  },
  "expForIneffectiveTankHitTimeout": {
    label: "Ineffective hit reward interval (s)",
    effect: "Cooldown between bonuses for hits dealing no effective damage.",
  },
  "expForLandingTimeout": {
    label: "Landing reward interval (s)",
    effect: "Minimum interval between repeated airfield landing research bonuses.",
  },
  "expForPlayingVersus": {
    label: "PVP participation exp factor",
    effect: "Base research point settlement factor for playing a versus-mode battle.",
  },
  "expForPlayingVersusPerSec": {
    label: "PVP participation exp per second",
    effect: "Base research point rate per effective battle second in versus battles.",
  },
  "expForShipHitTimeout": {
    label: "Naval hit reward interval (s)",
    effect: "Minimum interval between hit research bonuses on the same ship.",
  },
  "expForTakeoffTimeout": {
    label: "Takeoff reward interval (s)",
    effect: "Minimum interval between repeated airfield takeoff research bonuses.",
  },
  "expForVictoryVersus": {
    label: "PVP victory exp bonus",
    effect: "Research point bonus multiplier granted for winning a versus-mode battle.",
  },
  "expForVictoryVersusPerSec": {
    label: "PVP victory exp per second",
    effect: "Research point rate per effective battle second when winning a versus battle.",
  },
  "expNewNationBonusDailyBattleCount": {
    label: "New-nation bonus battles/day",
    effect: "Battles per day earning the extra bonus while researching another nation after owning a top vehicle.",
  },
  "expNewNationBonusSpentBattleInMin": {
    label: "New-nation bonus min battle (min)",
    effect: "Minimum battle minutes for a battle to count toward the new-nation bonus.",
  },
  "expPenaltyPercentForHigherRank0": {
    label: "Higher-rank research penalty +0",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 0 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank1": {
    label: "Higher-rank research penalty +1",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 1 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank2": {
    label: "Higher-rank research penalty +2",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 2 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank3": {
    label: "Higher-rank research penalty +3",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 3 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank4": {
    label: "Higher-rank research penalty +4",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 4 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank5": {
    label: "Higher-rank research penalty +5",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 5 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank6": {
    label: "Higher-rank research penalty +6",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 6 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank7": {
    label: "Higher-rank research penalty +7",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 7 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForHigherRank8": {
    label: "Higher-rank research penalty +8",
    effect: "Research efficiency penalty percent when using a lower-rank vehicle to research a vehicle 8 major ranks above; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank0": {
    label: "Lower-rank research penalty +0",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 0 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank1": {
    label: "Lower-rank research penalty +1",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 1 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank2": {
    label: "Lower-rank research penalty +2",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 2 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank3": {
    label: "Lower-rank research penalty +3",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 3 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank4": {
    label: "Lower-rank research penalty +4",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 4 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank5": {
    label: "Lower-rank research penalty +5",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 5 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank6": {
    label: "Lower-rank research penalty +6",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 6 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank7": {
    label: "Lower-rank research penalty +7",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 7 major ranks below; 0 removes the penalty.",
  },
  "expPenaltyPercentForLowerRank8": {
    label: "Lower-rank research penalty +8",
    effect: "Research efficiency penalty percent when using a higher-rank vehicle to research a vehicle 8 major ranks below; 0 removes the penalty.",
  },
  "exp_cruiser_0": {
    label: "Cruiser exp tier 0",
    effect: "Tier-0 exp value of the cruiser torpedo-reload multiplier.",
  },
  "exp_to_show_premium_reward": {
    label: "Premium exp prompt threshold",
    effect: "Shows the premium-earnings comparison when post-battle research points exceed this value.",
  },
  "expl": {
    label: "Explosion damage factor",
    effect: "Correction factor when this material or projectile takes or deals explosion damage.",
  },
  "explMat": {
    label: "Explosion material mapping",
    effect: "Explosion feedback material type used when hitting different ground or object materials.",
  },
  "explodedModelName": {
    label: "Exploded projectile model",
    effect: "3D model shown at the moment the projectile detonates.",
  },
  "explosionEffectiveThicknessMax": {
    label: "Explosion effective thickness max (mm)",
    effect: "Maximum equivalent armor counted in explosion penetration judgement.",
  },
  "explosionImpulseDistanceThreshold": {
    label: "Explosion impulse max range (m)",
    effect: "Beyond this distance an explosion no longer pushes vehicles.",
  },
  "explosionImpulseDuration": {
    label: "Explosion impulse duration (s)",
    effect: "Duration over which an explosion applies physical shove/push impulse to nearby vehicles.",
  },
  "explosionImpulseThreshold": {
    label: "Explosion impulse threshold",
    effect: "Faint explosions below this value do not physically push vehicles.",
  },
  "explosionPatchShader": {
    label: "Crater decal shader",
    effect: "Rendering shader used by the explosion crater ground decal.",
  },
  "explosionPatchTexcoord": {
    label: "Crater decal UV coordinates",
    effect: "Coordinate range of the explosion crater in the texture atlas.",
  },
  "explosionPatchTexture": {
    label: "Crater decal texture",
    effect: "Texture asset used by the explosion crater decal.",
  },
  "explosiveCoreRadius": {
    label: "Explosion core radius (m)",
    effect: "Radius of the high-energy damage sphere at the explosion centre.",
  },
  "explosiveFormedProjectileArmorQuality": {
    label: "EFP resistance factor",
    effect: "Equivalence multiplier for this armor against an EFP (explosively formed penetrator).",
  },
  "extendTreeRiExtraTreeBbox": {
    label: "Tree physics (extendTreeRiExtraTreeBbox)",
    effect: "Tree physics parameter (extendTreeRiExtraTreeBbox) for knocking down and damping when trees are run over or exploded.",
  },
  "externalArmor": {
    label: "External armor part",
    effect: "Marks the damage part as an armor plate exposed outside the vehicle body.",
  },
  "externalArmorForHitDecals": {
    label: "Exterior armor for hit decals",
    effect: "Marks whether this armor face receives exterior bullet-hole decals.",
  },
  "extinguishChance": {
    label: "Self-extinguish chance",
    effect: "Chance for the flames to die out on their own during a burning cycle.",
  },
  "extraSupplyTimer": {
    label: "Extra supply cooldown timer (s)",
    effect: "Interval between extra supplies from killstreak support or the battle.",
  },
  "faceNormalMinCosine": {
    label: "Face normal min cosine",
    effect: "Lower bound of the normal cosine for a valid ray-surface hit.",
  },
  "fade": {
    label: "Caustics (fade)",
    effect: "Visual parameter (fade) for underwater sun caustics below the waterline.",
  },
  "fadeSharpness": {
    label: "Fade sharpness",
    effect: "Sharpness of the fade edge in the camo fire effect.",
  },
  "fakeParam": {
    label: "Placeholder parameter",
    effect: "Placeholder field reserved internally by the client.",
  },
  "fastGrowthLimit": {
    label: "Fast-rating segment limit",
    effect: "Below this score the high-weight K value is used for fast rating.",
  },
  "favorKillerTimeWindowAndOffset": {
    label: "Killer attribution window",
    effect: "Time window deciding the final killer when several parties deal heavy damage.",
  },
  "fighterBombingRewardMul": {
    label: "Fighter bombing reward multiplier",
    effect: "Reward conversion multiplier for fighters flying bombing-zone missions.",
  },
  "fillingRatio": {
    label: "Filler/case mass ratio factor",
    effect: "Filler-to-case mass conversion factor in this ammunition type's fragment formula.",
  },
  "finalPoint": {
    label: "Nuke cam end position",
    effect: "Camera end position offset of the tactical nuke explosion cinematic.",
  },
  "finalTarget": {
    label: "Nuke cam final look-at",
    effect: "Target point the camera aims at when the nuke cinematic ends.",
  },
  "finalizeTime": {
    label: "Track mark finalize time (s)",
    effect: "Transition time from tire-track decal generation to fully set.",
  },
  "firstRewardDayUnixTime": {
    label: "First reward time (Unix)",
    effect: "Base Unix timestamp of the first clan-duel reward settlement.",
  },
  "fixedRatio": {
    label: "Fixed torque split ratio",
    effect: "Fixed front/rear drive torque split coefficient of the center differential.",
  },
  "fk": {
    label: "Friction/drag coefficient (fk)",
    effect: "Proportional coefficient used in the physics or damage-attenuation formula.",
  },
  "flag": {
    label: "Feature flag name",
    effect: "Internal state or feature flag string linked to the entry.",
  },
  "floatVolumesCd": {
    label: "Float physics field (floatVolumesCd)",
    effect: "Buoyancy volume parameter (floatVolumesCd) for surface floats, wrecks and other floaters.",
  },
  "floodCriticalWork": {
    label: "Crew skill curve (floodCriticalWork)",
    effect: "Level-boundary value or interpolation curve of this crew skill (floodCriticalWork).",
  },
  "flutter": {
    label: "High-speed aero flutter",
    effect: "Whether wing aerodynamic flutter and break-off trigger above the solve-table speed.",
  },
  "foamTex": {
    label: "Water wake (foamTex)",
    effect: "Rendering parameter (foamTex) for ship or seaplane wake and spray trail.",
  },
  "foamTexHeight": {
    label: "Water physics/render (foamTexHeight)",
    effect: "Global water parameter (foamTexHeight) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "foamTexWidth": {
    label: "Water physics/render (foamTexWidth)",
    effect: "Global water parameter (foamTexWidth) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "foam_hats_folding": {
    label: "Water physics/render (foam_hats_folding)",
    effect: "Global water parameter (foam_hats_folding) for sea-wave, foam, reflection and buoyancy rendering.",
  },
  "font": {
    label: "MFD/HUD font",
    effect: "Font style used by the cockpit multi-purpose display.",
  },
  "forbiddenClusters": {
    label: "Forbidden server clusters",
    effect: "List of regional servers where this mode is not matched.",
  },
  "forceInstructor": {
    label: "Force flight instructor",
    effect: "Forces stall protection and auto-trim intervention in mouse-aiming mode.",
  },
  "forcePartsCutOnAircraftExplosion": {
    label: "Force parts cut on explosion",
    effect: "Whether wing/tail breakup is forced when fuel or ammo sympathetically detonates.",
  },
  "fr_amd_35": {
    label: "Vehicle-specific respawn factor (fr_amd_35)",
    effect: "Respawn cost multiplier set specifically for vehicle fr_amd_35.",
  },
  "fr_hotchkiss_h39": {
    label: "Vehicle-specific respawn factor (fr_hotchkiss_h39)",
    effect: "Respawn cost multiplier set specifically for vehicle fr_hotchkiss_h39.",
  },
  "frames": {
    label: "Texture atlas frames",
    effect: "Number of sub-textures in a tire/track sequence texture atlas.",
  },
  "freeSessionsCount": {
    label: "Free full-reward battle cap",
    effect: "Max battles with full PVE rewards for a regular account per reset period.",
  },
  "freeSessionsCountForPremium": {
    label: "Premium free-reward battle cap",
    effect: "Max battles with full PVE rewards for a premium account per reset period.",
  },
  "frictionImpulseDamage": {
    label: "Scrape friction impulse damage",
    effect: "Factor converting tangential scrape friction impulse into component damage.",
  },
  "frictionMultiplier": {
    label: "Grip friction multiplier",
    effect: "Adhesion friction multiplier for tracks or tires on this surface; higher means less slipping.",
  },
  "frontBrakesTorque": {
    label: "Front brake torque (N·m)",
    effect: "Maximum braking torque of the front axle; raising it shortens braking distance.",
  },
  "fullPacejka": {
    label: "Full Pacejka tire model",
    effect: "When true, enables the high-accuracy Pacejka magic-formula grip and side-slip calculation.",
  },
  "full_crew_exp_cost_rub": {
    label: "Full-crew exp cost (rub)",
    effect: "Research cost of filling all crew slots.",
  },
  "full_crew_exp_disc": {
    label: "Full-crew exp discount",
    effect: "Discount applied to the full-crew experience cost.",
  },
  "funnel_01_dm": {
    label: "Ship part damage weight (funnel_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (funnel_01_dm) in the kill/assist reward settlement.",
  },
  "funnel_02_dm": {
    label: "Ship part damage weight (funnel_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (funnel_02_dm) in the kill/assist reward settlement.",
  },
  "funnel_03_dm": {
    label: "Ship part damage weight (funnel_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (funnel_03_dm) in the kill/assist reward settlement.",
  },
  "funnel_04_dm": {
    label: "Ship part damage weight (funnel_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (funnel_04_dm) in the kill/assist reward settlement.",
  },
  "fuse1_dm": {
    label: "Air part damage weight (fuse1_dm)",
    effect: "Contribution weight of this internal air-vehicle part (fuse1_dm) in the kill/assist reward settlement.",
  },
  "fuse2_dm": {
    label: "Air part damage weight (fuse2_dm)",
    effect: "Contribution weight of this internal air-vehicle part (fuse2_dm) in the kill/assist reward settlement.",
  },
  "fuse3_dm": {
    label: "Air part damage weight (fuse3_dm)",
    effect: "Contribution weight of this internal air-vehicle part (fuse3_dm) in the kill/assist reward settlement.",
  },
  "fuse4_dm": {
    label: "Air part damage weight (fuse4_dm)",
    effect: "Contribution weight of this internal air-vehicle part (fuse4_dm) in the kill/assist reward settlement.",
  },
  "fusePreset": {
    label: "Difficulty rule (fusePreset)",
    effect: "Difficulty sub-rule fusePreset: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "fuseTolerance": {
    label: "Penetration hole (fuseTolerance)",
    effect: "Visual parameter (fuseTolerance) for real-time penetration-hole mesh cutting when thin armor is pierced.",
  },
  "fuse_dm": {
    label: "Air part damage weight (fuse_dm)",
    effect: "Contribution weight of this internal air-vehicle part (fuse_dm) in the kill/assist reward settlement.",
  },
  "fxCount": {
    label: "Concurrent FX count",
    effect: "Number of particle FX instances spawned when the part is cut or detached.",
  },
  "fxName": {
    label: "Linked FX name",
    effect: "Name of the particle FX resource played when the event triggers; purely visual.",
  },
  "fxPresetName": {
    label: "FX preset name",
    effect: "Identifier of the referenced effects-combination preset.",
  },
  "fxScale": {
    label: "Pickup FX scale",
    effect: "Light-column FX size of battle-royale/event map supply pickups.",
  },
  "fxaaQuality": {
    label: "FXAA quality",
    effect: "FXAA anti-aliasing quality preset level.",
  },
  "fxaaQualitySubpix": {
    label: "FXAA subpixel quality",
    effect: "Subpixel quality setting of FXAA anti-aliasing.",
  },
  "gearbox": {
    label: "Gearbox preset reference",
    effect: "Name of the gearbox preset used by this vehicle chassis.",
  },
  "genName": {
    label: "Shared skill name tag",
    effect: "Base logic name of a crew skill reused across unit classes.",
  },
  "genericArmorQuality": {
    label: "Generic armor quality factor",
    effect: "Default armor equivalence multiplier used when no projectile-specific value is given.",
  },
  "genericCategory": {
    label: "Generic category",
    effect: "Category identifier used by the radar composite filter.",
  },
  "genericEffectiveThicknessMax": {
    label: "Generic max effective thickness (mm)",
    effect: "Cap on the effective thickness counted against conventional kinetic rounds for this armor material.",
  },
  "genericLongRodArmorQuality": {
    label: "Long-rod AP resistance factor",
    effect: "Equivalence multiplier of this armor against long-rod APFSDS.",
  },
  "germ_pzkpfw_35t": {
    label: "Vehicle-specific respawn factor (germ_pzkpfw_35t)",
    effect: "Respawn cost multiplier set specifically for vehicle germ_pzkpfw_35t.",
  },
  "germ_pzkpfw_III_ausf_B": {
    label: "Vehicle-specific respawn factor (germ_pzkpfw_III_ausf_B)",
    effect: "Respawn cost multiplier set specifically for vehicle germ_pzkpfw_III_ausf_B.",
  },
  "germ_pzkpfw_III_ausf_E": {
    label: "Vehicle-specific respawn factor (germ_pzkpfw_III_ausf_E)",
    effect: "Respawn cost multiplier set specifically for vehicle germ_pzkpfw_III_ausf_E.",
  },
  "ghosting": {
    label: "Screen ghosting factor",
    effect: "Set to 0 to remove night-vision/thermal trails when moving the view.",
  },
  "glassShadowK": {
    label: "Canopy shadow factor",
    effect: "Opacity fraction of the shadow cast by canopy glass; purely visual.",
  },
  "globeRotateClouds": {
    label: "Globe clouds/rotation field",
    effect: "Controls globe lighting, cloud layer and rotation for the main-menu/briefing globe (globe) and the world-war strategic globe (se_globe).",
  },
  "goldEarnedWinDiff0": {
    label: "Difficulty-0 win golden-eagle reward",
    effect: "One-time golden-eagle reward granted on first clear of this tutorial/mission.",
  },
  "goldPlaneExpMul": {
    label: "Premium vehicle exp multiplier",
    effect: "Extra research point multiplier on top of base earnings for premium/gold vehicles.",
  },
  "gravity": {
    label: "Scene physics (gravity)",
    effect: "Global performance/parameter (gravity) of the building and scene debris physics simulation.",
  },
  "groundAiKillsMult": {
    label: "AI ground-kill point multiplier",
    effect: "Multiplier converting kills of AI ground targets into event points.",
  },
  "groundArmorCaliberThreshold": {
    label: "Cover penetration min caliber (m)",
    effect: "Minimum caliber for a projectile to penetrate dirt/ground cover.",
  },
  "groundArmorThicknessEquivalent": {
    label: "Ground cover armor factor",
    effect: "Equivalent steel thickness per meter of ground cover a projectile passes through.",
  },
  "groundKillsMult": {
    label: "Player ground-kill point multiplier",
    effect: "Multiplier converting kills of player ground vehicles into event points.",
  },
  "groundRicochetAngle": {
    label: "Ground ricochet critical angle (deg)",
    effect: "Base angle at which a very shallow ground hit ricochets.",
  },
  "groundRicochetCosinePower": {
    label: "Ground ricochet cosine power",
    effect: "Curve exponent of ground ricochet probability versus incidence angle.",
  },
  "group": {
    label: "Modification group name",
    effect: "Puts same-type or mutually exclusive modifications into one logical group.",
  },
  "groupName": {
    label: "Attachment group name",
    effect: "Logical group name of the common attachment.",
  },
  "gun": {
    label: "Gun/cannon reload curve [stock, max]",
    effect: "Reload speed curve of the weaponsmith skill from stock to max level.",
  },
  "gunBarrelDownIfInactive": {
    label: "Barrel drop when destroyed",
    effect: "Whether the main gun barrel droops naturally after destruction; purely visual.",
  },
  "gunCooldownTime": {
    label: "Gun cooldown time (s)",
    effect: "Base time for the barrel to cool down completely after firing stops.",
  },
  "gunOverheatCooldownTime": {
    label: "Gun overheat cooldown (s)",
    effect: "Cooldown needed before a jammed, overheated cannon or MG can fire again.",
  },
  "gunOverheatTime": {
    label: "Gun sustained-fire overheat time (s)",
    effect: "Base duration of continuous fire that triggers overheat and dispersion growth.",
  },
  "gunReloadCooldownTime": {
    label: "Arcade MG rearm time (s)",
    effect: "Base air-rearm time after MG ammo is expended in arcade air battles.",
  },
  "gunTempAfterOverheat": {
    label: "Gun residual heat after overheat",
    effect: "Initial barrel-temperature fraction kept after overheating.",
  },
  "gunnerChangeTime": {
    label: "Gunner change time (s)",
    effect: "Seconds needed for another crew member to take over the gun after the gunner dies.",
  },
  "gunnersReloadCooldownTime": {
    label: "Arcade gunner rearm time (s)",
    effect: "Base air-rearm time for bomber self-defense gunners in arcade air battles.",
  },
  "halfIntensityAltitude": {
    label: "Vapor (halfIntensityAltitude)",
    effect: "Visual parameter (halfIntensityAltitude) for high-alpha LERX vortex condensation vapor density and thresholds.",
  },
  "handBrakesTorque": {
    label: "Handbrake torque (N·m)",
    effect: "Locking brake torque applied to the drive wheels by the handbrake.",
  },
  "hardcore": {
    label: "Hardcore respawn-time value",
    effect: "Hardcore-mode value of this respawn-time setting.",
  },
  "hasPointOfInterestMemory": {
    label: "Sensor global constant (hasPointOfInterestMemory)",
    effect: "Global constant (hasPointOfInterestMemory) used by missile seekers and optics to compute target emission/lock range.",
  },
  "hasSecondaryWeapon": {
    label: "Secondary-weapon aim weight",
    effect: "Aim-weight contribution of whether a target carries a secondary weapon.",
  },
  "hdrK": {
    label: "HDR glow brightness factor",
    effect: "Highlight multiplier that controls tracer brightness under HDR bloom rendering.",
  },
  "headArrowLen": {
    label: "Tracer render (headArrowLen)",
    effect: "Pure visual parameter (headArrowLen) for tracer head glow, noise and scaling.",
  },
  "headFadeLen": {
    label: "Tracer render (headFadeLen)",
    effect: "Pure visual parameter (headFadeLen) for tracer head glow, noise and scaling.",
  },
  "headTaper": {
    label: "Tracer head taper factor",
    effect: "Taper sharpness ratio of the tracer head beam.",
  },
  "healingCooldown": {
    label: "Healing cooldown",
    effect: "Cooldown of the healing effect applied by this modification.",
  },
  "heapAspect": {
    label: "Terraform (heapAspect)",
    effect: "Dynamic terrain parameter (heapAspect) for shell craters and dozer digging heightmaps.",
  },
  "height": {
    label: "Terraform (height)",
    effect: "Dynamic terrain parameter (height) for shell craters and dozer digging heightmaps.",
  },
  "helicopter": {
    label: "Designation limit (helicopter)",
    effect: "Parameter (helicopter) for optics/radar designator angle and distance bounds.",
  },
  "helicopterDefaultTpsOffset": {
    label: "Helicopter TPS camera offset",
    effect: "Default 3D offset of the external camera relative to the fuselage center when flying a helicopter.",
  },
  "helicopterFalloff": {
    label: "Grass render (helicopterFalloff)",
    effect: "Pure visual parameter (helicopterFalloff) for surface vegetation density, view distance and fade-out.",
  },
  "helicopterHorMul": {
    label: "Grass render (helicopterHorMul)",
    effect: "Pure visual parameter (helicopterHorMul) for surface vegetation density, view distance and fade-out.",
  },
  "helicopterRotorGroundDustFx": {
    label: "Rotor ground dust FX",
    effect: "Particle FX kicked up when a helicopter hovers low over this material.",
  },
  "helicopterToDirectWindMul": {
    label: "Grass render (helicopterToDirectWindMul)",
    effect: "Pure visual parameter (helicopterToDirectWindMul) for surface vegetation density, view distance and fade-out.",
  },
  "helicopterVerMul": {
    label: "Grass render (helicopterVerMul)",
    effect: "Pure visual parameter (helicopterVerMul) for surface vegetation density, view distance and fade-out.",
  },
  "helipadRearmTime": {
    label: "Helipad rearm time (s)",
    effect: "Base time for repair and reammo at a forward helipad.",
  },
  "hidableInXrayViewer": {
    label: "Hidable in x-ray viewer",
    effect: "Whether the part may be hidden in the garage internal-structure preview.",
  },
  "hideIfDead": {
    label: "Hide when destroyed",
    effect: "Hides the part in views or the model after its HP reaches zero.",
  },
  "hideOneTimeAwardIfUnlockIsOpen": {
    label: "Hide one-time award when unlocked",
    effect: "Hides the one-time reward in the mission UI once the player has completed the achievement.",
  },
  "hideWaterTrailWoutPeriscope": {
    label: "Hide wake without periscope",
    effect: "Turns off the surface wake when a submarine dives below periscope depth.",
  },
  "hillClimbingDeclineFricKoef": {
    label: "Over-critical slope friction factor",
    effect: "Grip friction falloff past the critical climbing angle.",
  },
  "hillclimbResistMaxSpeed": {
    label: "Slope climb max speed (m/s)",
    effect: "Forced speed cap when climbing very steep hills.",
  },
  "hillclimbResistPower": {
    label: "Slope resistance curve power",
    effect: "Nonlinear curve exponent of slope resistance growing with steepness.",
  },
  "holeOneEntryPointForHe": {
    label: "Bullet hole (holeOneEntryPointForHe)",
    effect: "Visual parameter (holeOneEntryPointForHe) for bullet-hole size rendered on armor by caliber.",
  },
  "horizontal": {
    label: "Tire visual critical angle (deg)",
    effect: "Horizontal critical angle for tire visual deformation or render switching.",
  },
  "host": {
    label: "News host",
    effect: "Host identifier serving the news feed.",
  },
  "hpMax": {
    label: "Maximum base HP",
    effect: "Upper bound of HP when a part or armor plate derives HP from its area.",
  },
  "hpMin": {
    label: "Minimum base HP",
    effect: "Lower bound of HP when a part or armor plate derives HP from its area.",
  },
  "hpPerSq": {
    label: "HP per unit area",
    effect: "HP density carried by each square meter of part or armor area.",
  },
  "hpThresholdForFuse": {
    label: "Fuse trigger HP threshold",
    effect: "Minimum component HP needed for a hit on an internal module to trigger the fuse.",
  },
  "hpmax": {
    label: "Maximum base HP",
    effect: "Upper bound of HP when a part or armor plate derives HP from its area.",
  },
  "hudAimPrediction": {
    label: "Aim prediction indicator",
    effect: "Enables the arcade-mode aim reticle impact point and the air-combat lead circle.",
  },
  "hudAircraftMarkersMaxDist": {
    label: "Aircraft marker max distance (m)",
    effect: "Maximum range at which airborne targets show red-name markers in view.",
  },
  "hudDamageModel": {
    label: "Bottom-left damage model",
    effect: "Shows the per-module damage state of this vehicle in the bottom-left corner in real time.",
  },
  "hudDetectAlly": {
    label: "Ally identification markers",
    effect: "Shows blue friendly markers on allied vehicles in view.",
  },
  "hudDetectAllyCooldown": {
    label: "Difficulty rule (hudDetectAllyCooldown)",
    effect: "Difficulty sub-rule hudDetectAllyCooldown: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudDrawBombingZoneThroughCloud": {
    label: "Difficulty rule (hudDrawBombingZoneThroughCloud)",
    effect: "Difficulty sub-rule hudDrawBombingZoneThroughCloud: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudLargeAwardMessages": {
    label: "Large award banners",
    effect: "Pops a large reward banner at the top of the screen on kills or achievements.",
  },
  "hudMapAircraftMarkers": {
    label: "Minimap aircraft markers",
    effect: "Marks detected airborne units on the minimap in real time.",
  },
  "hudMapGroundMarkers": {
    label: "Minimap ground markers",
    effect: "Marks detected ground units on the minimap in real time.",
  },
  "hudMapProjectileMarkers": {
    label: "Minimap projectile markers",
    effect: "Marks incoming torpedo or shell impact hints on the minimap.",
  },
  "hudMarkerArrows": {
    label: "Screen-edge target arrows",
    effect: "Shows direction arrows at the screen edge for targets outside the view.",
  },
  "hudMarkers": {
    label: "Show enemy/ally markers",
    effect: "Shows red-name markers for enemy vehicles in view in arcade/historical battles.",
  },
  "hudMarkersBlink": {
    label: "Hit marker blink",
    effect: "Blinks the marker when the target is attacked or lit by allies.",
  },
  "hudOutline": {
    label: "Difficulty rule (hudOutline)",
    effect: "Difficulty rule field hudOutline: defined by the arcade/historical/realistic standard presets and inherited or overridden by custom difficulties.",
  },
  "hudPip": {
    label: "Difficulty rule (hudPip)",
    effect: "Difficulty sub-rule hudPip: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudRadar": {
    label: "Minimap radar indicator",
    effect: "Shows radar/minimap blips for surrounding enemy and allied units in the HUD.",
  },
  "hudSendSquare": {
    label: "Difficulty rule (hudSendSquare)",
    effect: "Difficulty rule field hudSendSquare: defined by the arcade/historical/realistic standard presets and inherited or overridden by custom difficulties.",
  },
  "hudShowEnemyDamageLog": {
    label: "Hit replay and damage list",
    effect: "Shows the top-right x-ray hit replay and damage list when hitting an enemy.",
  },
  "hudShowOutline": {
    label: "Difficulty rule (hudShowOutline)",
    effect: "Difficulty sub-rule hudShowOutline: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudShowTankDistance": {
    label: "Marker range readout",
    effect: "Shows the live ranging distance under enemy ground-vehicle markers.",
  },
  "hudShowUpEnemyByHit": {
    label: "Difficulty rule (hudShowUpEnemyByHit)",
    effect: "Difficulty sub-rule hudShowUpEnemyByHit: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudShowUpVisibleEnemy": {
    label: "Difficulty rule (hudShowUpVisibleEnemy)",
    effect: "Difficulty sub-rule hudShowUpVisibleEnemy: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "hudWarnings": {
    label: "Warning messages",
    effect: "Shows warning text such as stall, overspeed, pull-up and missile incoming.",
  },
  "human": {
    label: "Human control update",
    effect: "When true, updates this vehicle's physics from human control input.",
  },
  "humanKillsMult": {
    label: "Human-kill point multiplier",
    effect: "Killstreak point conversion for kills of human players relative to AI units.",
  },
  "humidityCloudProximityAdd": {
    label: "Vapor (humidityCloudProximityAdd)",
    effect: "Visual parameter (humidityCloudProximityAdd) for high-alpha LERX vortex condensation vapor density and thresholds.",
  },
  "hydrofoil_01_dm": {
    label: "Ship part damage weight (hydrofoil_01_dm)",
    effect: "Contribution weight of this internal naval-vessel part (hydrofoil_01_dm) in the kill/assist reward settlement.",
  },
  "hydrofoil_02_dm": {
    label: "Ship part damage weight (hydrofoil_02_dm)",
    effect: "Contribution weight of this internal naval-vessel part (hydrofoil_02_dm) in the kill/assist reward settlement.",
  },
  "hydrofoil_03_dm": {
    label: "Ship part damage weight (hydrofoil_03_dm)",
    effect: "Contribution weight of this internal naval-vessel part (hydrofoil_03_dm) in the kill/assist reward settlement.",
  },
  "hydrofoil_04_dm": {
    label: "Ship part damage weight (hydrofoil_04_dm)",
    effect: "Contribution weight of this internal naval-vessel part (hydrofoil_04_dm) in the kill/assist reward settlement.",
  },
  "iak": {
    label: "Incident-angle falloff factor",
    effect: "Coefficient that adjusts effect strength with the angle of incidence.",
  },
  "ice": {
    label: "Terraform (ice)",
    effect: "Dynamic terrain parameter (ice) for shell craters and dozer digging heightmaps.",
  },
  "id": {
    label: "Entry ID",
    effect: "Unique string identifier of the current config item, highlight event or rule.",
  },
  "idleRPM": {
    label: "Idle RPM",
    effect: "Engine speed the engine holds while the vehicle is stationary and idling.",
  },
  "ignoreDeadWithSplash": {
    label: "Ignore dead parts in HE splash",
    effect: "Stops destroyed parts from re-absorbing or re-triggering HE splash judgement.",
  },
  "ignoreForDeadPart": {
    label: "Ignore dead parts",
    effect: "When true, this damage type passes through already blackened, destroyed parts.",
  },
  "ignoreReplenishment": {
    label: "Difficulty rule (ignoreReplenishment)",
    effect: "Difficulty rule field ignoreReplenishment: defined by the arcade/historical/realistic standard presets and inherited or overridden by custom difficulties.",
  },
  "ik": {
    label: "Leaf wind sway (ik)",
    effect: "Visual parameter (ik) for leaf wind animation frequency and amplitude.",
  },
  "imm_hud_quads": {
    label: "UI render limit (imm_hud_quads)",
    effect: "Limit parameter (imm_hud_quads) for the maximum on-screen count of HUD and UI elements.",
  },
  "immortal": {
    label: "Armor part name rule (immortal)",
    effect: "Rule (immortal) mapping internal model node names to garage armor inspection groups.",
  },
  "impulseMultForChildRendinst": {
    label: "Child object impulse multiplier",
    effect: "Physics knock-back impulse multiplier on destructible walls/attachments from explosions or shells.",
  },
  "impulseThreshold": {
    label: "Collision impulse threshold",
    effect: "Component HP is only drained when a collision impulse exceeds this threshold.",
  },
  "in_battle_show_alert_threshold": {
    label: "AFK alert threshold (s)",
    effect: "Seconds of inactivity before popping the AFK warning.",
  },
  "in_battle_show_timer_threshold": {
    label: "AFK kick timer threshold (s)",
    effect: "Seconds of inactivity before showing the kick countdown.",
  },
  "inactiveDefaultDeathStateForPlayer": {
    label: "Default disabled death state",
    effect: "Damage-state identifier used by default when a player vehicle core is disabled.",
  },
  "incRE": {
    label: "Scene LOD optimization (incRE)",
    effect: "LOD optimization parameter (incRE) for static building and scene object rendering.",
  },
  "inclink": {
    label: "Linked module reference",
    effect: "Internal link identifier referencing another config block or modification.",
  },
  "increaseMul": {
    label: "G-view camera sway (increaseMul)",
    effect: "Camera inertial sway parameter (increaseMul) during high-G maneuvers and turret rotation.",
  },
  "independentRestock": {
    label: "Independent ammo restock queues",
    effect: "Different weapons/ammunition types restock on independent timers at capture points.",
  },
  "indicationForCollapsedRadar": {
    label: "Collapsed radar indication",
    effect: "Shows an indication when the radar is collapsed or inactive.",
  },
  "ineffectiveHitMinCount": {
    label: "Ineffective hit count limit",
    effect: "Stops granting hit bonuses after this many consecutive ineffective hits.",
  },
  "ineffectiveHitMinPart": {
    label: "Ineffective hit min damage fraction",
    effect: "Minimum damage fraction for a hit to count toward effective-damage bonuses.",
  },
  "infantry_render_distance": {
    label: "Infantry render distance (m)",
    effect: "Maximum distance at which infantry models are visible on the client.",
  },
  "infraRed": {
    label: "IR-guidance respawn factor",
    effect: "Respawn point cost factor for carrying IR-guided missiles/bombs.",
  },
  "infraRedWithMITL": {
    label: "IR + datalink respawn factor",
    effect: "Respawn point factor for IR missiles with data-link image feed.",
  },
  "inherit": {
    label: "Inherited damage type",
    effect: "Name of the base damage template this damage type inherits from.",
  },
  "initialPoint": {
    label: "Nuke cam start position",
    effect: "Camera start position offset during the tactical nuke explosion cinematic.",
  },
  "initialTarget": {
    label: "Nuke cam initial look-at",
    effect: "Target point the camera aims at when the nuke cinematic starts.",
  },
  "initialThrottle": {
    label: "Common combat param (initialThrottle)",
    effect: "Shared basic view, FX, boundary and combat parameter (initialThrottle) of the game.",
  },
  "initiator": {
    label: "Event initiator config",
    effect: "Spawn and vehicle rules for the player who initiates the airstrike or killstreak event.",
  },
  "innerRadius": {
    label: "Blast core inner radius (m)",
    effect: "Within the inner radius the explosion deals full maximum damage and penetration.",
  },
  "instantDetectDistance": {
    label: "Forced spotting distance (m)",
    effect: "Within this close range a target is always spotted regardless of cover or concealment.",
  },
  "instantDetection": {
    label: "Difficulty rule (instantDetection)",
    effect: "Difficulty sub-rule instantDetection: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "instantWinOnShellExplosionEx": {
    label: "Instant win on special round",
    effect: "Whether the battle ends in an immediate win when special killstreak ordnance (e.g. nuke) detonates.",
  },
  "instructorSpeedRestrictionBelowBuoyancy": {
    label: "Instructor speed limit below buoyancy",
    effect: "Minimum airspeed at which the flight instructor intervenes for seaplanes or slow flight.",
  },
  "intense": {
    label: "Steam jet intensity",
    effect: "Emission intensity of the ship boiler/stack steam particle FX.",
  },
  "interactiveObjectTTL": {
    label: "Interactive object TTL",
    effect: "Lifetime of interactive wreckage objects before cleanup.",
  },
  "interpolationForSanityCheck": {
    label: "Sanity-check interpolation",
    effect: "Whether tracked target positions use linear interpolation prediction during the check.",
  },
  "invertEnableLogic": {
    label: "Inverted enable logic",
    effect: "Controls whether the modification works while installed or while removed; keep the default.",
  },
  "invisibleSupportUnits": {
    label: "Invisible support units",
    effect: "When true, marks support units as invisible.",
  },
  "invulnerableIndicationTime": {
    label: "Invulnerable indication time (s)",
    effect: "Display time of the spawn protection blinking indicator.",
  },
  "ircmRayLength": {
    label: "Sensor view color (ircmRayLength)",
    effect: "Color parameter (ircmRayLength) for targets in the sensor/radar debug and replay view.",
  },
  "ircmSourceMask": {
    label: "IRCM source mask",
    effect: "Source mask of infrared countermeasures.",
  },
  "isAbleToSelectAllCountries": {
    label: "All countries selectable",
    effect: "Whether world-war mode opens every country/faction for selection.",
  },
  "isAir": {
    label: "Air-vehicle entry",
    effect: "Marks the x-ray filter or damage rule as applying only to aircraft.",
  },
  "isAutotrimAllowed": {
    label: "Difficulty rule (isAutotrimAllowed)",
    effect: "Difficulty sub-rule isAutotrimAllowed: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "isDamageRelative": {
    label: "Relative HP loss",
    effect: "When true, damage is computed as a share of the target's max HP instead of an absolute value.",
  },
  "isDynamicWindActivated": {
    label: "Blast wind (isDynamicWindActivated)",
    effect: "Parameter (isDynamicWindActivated) for explosion and gunfire wind push on vegetation and smoke.",
  },
  "isFarAwayTanksEnabled": {
    label: "Far-away tank simplification",
    effect: "Controls whether ground targets draw a simplified outline at very long range.",
  },
  "isHidden": {
    label: "Hidden flag",
    effect: "When true, this entry is hidden from the interface.",
  },
  "isLaser": {
    label: "Laser rangefinder flag",
    effect: "When true, uses high-precision instantaneous laser ranging; false is ordinary optical ranging.",
  },
  "isReadyToDie": {
    label: "Ready-to-die aim weight",
    effect: "Aim-weight contribution of targets close to destruction.",
  },
  "isReserve": {
    label: "Starting-vehicle only",
    effect: "Marks whether this entry applies only to the free starting vehicle.",
  },
  "isRotationDampeningEnabled": {
    label: "Difficulty rule (isRotationDampeningEnabled)",
    effect: "Difficulty sub-rule isRotationDampeningEnabled: behaviour and physics switches defined per arcade/historical/realistic difficulty tier.",
  },
  "isShip": {
    label: "Naval vessel entry",
    effect: "Marks whether this entry applies to naval vessels.",
  },
  "isStaticWindActivated": {
    label: "Blast wind (isStaticWindActivated)",
    effect: "Parameter (isStaticWindActivated) for explosion and gunfire wind push on vegetation and smoke.",
  },
  "isTank": {
    label: "Ground-vehicle entry",
    effect: "Marks whether this entry applies to ground battle vehicles.",
  },
  "isTurretBelt": {
    label: "Self-defense turret belt",
    effect: "Marks the modification as a belt for the bomber or attack aircraft's self-defense gun turrets.",
  },
  "isUnit": {
    label: "Treated as a vehicle unit",
    effect: "Marks whether the target is handled as a vehicle unit.",
  },
  "it_ab_41": {
    label: "Vehicle-specific respawn factor (it_ab_41)",
    effect: "Respawn cost multiplier set specifically for vehicle it_ab_41.",
  },
  "it_l6": {
    label: "Vehicle-specific respawn factor (it_l6)",
    effect: "Respawn cost multiplier set specifically for vehicle it_l6.",
  },
  "joinBattleDelayTimeSec": {
    label: "Join battle delay (s)",
    effect: "Delay allowed before players may join a created world-war battle.",
  },
  "jp_type_89b_i_go_otsu": {
    label: "Vehicle-specific respawn factor (jp_type_89b_i_go_otsu)",
    effect: "Respawn cost multiplier set specifically for vehicle jp_type_89b_i_go_otsu.",
  },
  "jp_type_98_ke_ni": {
    label: "Vehicle-specific respawn factor (jp_type_98_ke_ni)",
    effect: "Respawn cost multiplier set specifically for vehicle jp_type_98_ke_ni.",
  },
  "keepDeadShipOnMap": {
    label: "Keep wrecked ships on map",
    effect: "Keeps sunk or destroyed ship wrecks in the battle.",
  },
  "keepDeadTankOnMap": {
    label: "Keep wrecked tanks on map",
    effect: "Wrecked ground vehicles stay on the map as cover after destruction.",
  },
  "keepMaxDimForMode2": {
    label: "Scene LOD optimization (keepMaxDimForMode2)",
    effect: "LOD optimization parameter (keepMaxDimForMode2) for static building and scene object rendering.",
  },
  "keyRepeaterRepeatKeyboard": {
    label: "UI display setting (keyRepeaterRepeatKeyboard)",
    effect: "Global UI parameter (keyRepeaterRepeatKeyboard) for battle UI scale, prompts and icon style.",
  },
  "killStreakBonus": {
    label: "Scout assist streak bonus",
    effect: "Killstreak/respawn point bonus when a lit target is destroyed by a teammate.",
  },
  "killStreakTagName": {
    label: "Killstreak tag name",
    effect: "Killstreak tag identifier linked to this support-aircraft preset.",
  },
  "killStreakType": {
    label: "Killstreak support type",
    effect: "Killstreak support category (fighter/attacker/bomber) of the exit reward.",
  },
  "killZoneVisibilityDistance": {
    label: "Kill zone visibility distance (m)",
    effect: "Visible distance of the map kill-boundary indicator line.",
  },
  "kills": {
    label: "Kill count threshold",
    effect: "Number of kills required to trigger this stage's reward or achievement.",
  },
  "kineticDamageCanCutPart": {
    label: "Kinetic cut-off parts",
    effect: "When true, fast kinetic rounds can snap wings, tail or barrel directly.",
  },
  "laCx": {
    label: "Pacejka coefficient (laCx)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laCx).",
  },
  "laCy": {
    label: "Pacejka coefficient (laCy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laCy).",
  },
  "laCz": {
    label: "Pacejka coefficient (laCz)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laCz).",
  },
  "laEx": {
    label: "Pacejka coefficient (laEx)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laEx).",
  },
  "laEy": {
    label: "Pacejka coefficient (laEy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laEy).",
  },
  "laFz0": {
    label: "Pacejka coefficient (laFz0)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laFz0).",
  },
  "laHx": {
    label: "Pacejka coefficient (laHx)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laHx).",
  },
  "laHy": {
    label: "Pacejka coefficient (laHy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laHy).",
  },
  "laKxk": {
    label: "Pacejka coefficient (laKxk)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laKxk).",
  },
  "laKya": {
    label: "Pacejka coefficient (laKya)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laKya).",
  },
  "laKyg": {
    label: "Pacejka coefficient (laKyg)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laKyg).",
  },
  "laKzg": {
    label: "Pacejka coefficient (laKzg)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laKzg).",
  },
  "laMr": {
    label: "Pacejka coefficient (laMr)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMr).",
  },
  "laMuV": {
    label: "Pacejka coefficient (laMuV)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMuV).",
  },
  "laMux": {
    label: "Pacejka coefficient (laMux)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMux).",
  },
  "laMuy": {
    label: "Pacejka coefficient (laMuy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMuy).",
  },
  "laMx": {
    label: "Pacejka coefficient (laMx)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMx).",
  },
  "laMy": {
    label: "Pacejka coefficient (laMy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laMy).",
  },
  "laVx": {
    label: "Pacejka coefficient (laVx)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laVx).",
  },
  "laVy": {
    label: "Pacejka coefficient (laVy)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laVy).",
  },
  "laVyk": {
    label: "Pacejka coefficient (laVyk)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laVyk).",
  },
  "landCrashDetonateProb": {
    label: "Crash detonation probability",
    effect: "Chance of ammo sympathetic detonation when a loaded aircraft crashes.",
  },
  "landVerticalBias": {
    label: "Crater decal (landVerticalBias)",
    effect: "Parameter (landVerticalBias) for explosion crater decal count and offset on ground and vehicle surfaces.",
  },
  "land_normalMap": {
    label: "Land normal map",
    effect: "Normal map for land explosion feedback in this material.",
  },
  "landedHeight": {
    label: "Ground proximity (landedHeight)",
    effect: "Parameter (landedHeight) for low-altitude warning height and ground-effect physics/visuals.",
  },
  "language": {
    label: "Holiday languages",
    effect: "Restricts the holiday banner or easter egg to the listed client languages.",
  },
  "largeRocketMul": {
    label: "Heavy rocket respawn multiplier",
    effect: "Extra respawn point multiplier for carrying large-charge rockets.",
  },
  "largeRocketTntMass": {
    label: "Heavy rocket TNT threshold (kg)",
    effect: "Rockets with a charge above this TNT-equivalent count as heavy rockets for respawn cost.",
  },
  "las": {
    label: "Pacejka coefficient (las)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (las).",
  },
  "laserGNSS": {
    label: "Laser/GNSS guidance respawn factor",
    effect: "Respawn point factor for carrying laser or satellite-guided bombs/missiles.",
  },
  "lat": {
    label: "Pacejka coefficient (lat)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (lat).",
  },
  "latitude": {
    label: "Night sky (latitude)",
    effect: "Visual parameter (latitude) for night-battle star brightness and star density.",
  },
  "laxa": {
    label: "Pacejka coefficient (laxa)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (laxa).",
  },
  "layer": {
    label: "Render layer",
    effect: "Controls the stacking order of decals or ground effects.",
  },
  "layk": {
    label: "Pacejka coefficient (layk)",
    effect: "Pacejka magic-formula calibration coefficient for tire grip, slide stiffness and aligning torque (layk).",
  },
  "leftTimeSec": {
    label: "Low-time warning trigger (s)",
    effect: "Triggers the map blink reminder when the battle countdown drops below this many seconds.",
  },
  "legacyControl": {
    label: "Legacy control",
    effect: "When true, uses the legacy control scheme.",
  },
  "legal": {
    label: "Loading layout (legal)",
    effect: "Parameter (legal) for loading-screen tip text, progress bar position and fade.",
  },
  "legalPos": {
    label: "Loading layout (legalPos)",
    effect: "Parameter (legalPos) for loading-screen tip text, progress bar position and fade.",
  },
  "length": {
    label: "Length / FX size (m)",
    effect: "Defines the length of the current global FX or physics object.",
  },
  "lenseDustTex": {
    label: "Lens dust texture",
    effect: "Dust texture overlaid on the lens in the flare effect.",
  },
  "lerxVaporCritAOS": {
    label: "Vapor (lerxVaporCritAOS)",
    effect: "Visual parameter (lerxVaporCritAOS) for high-alpha LERX vortex condensation vapor density and thresholds.",
  },
  "lerxVaporHumidityPlateaus": {
    label: "Vapor (lerxVaporHumidityPlateaus)",
    effect: "Visual parameter (lerxVaporHumidityPlateaus) for high-alpha LERX vortex condensation vapor density and thresholds.",
  },
  "level1": {
    label: "Skill level 1 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 1.",
  },
  "level10": {
    label: "Skill level 10 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 10.",
  },
  "level100": {
    label: "Skill level 100 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 100.",
  },
  "level11": {
    label: "Skill level 11 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 11.",
  },
  "level12": {
    label: "Skill level 12 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 12.",
  },
  "level13": {
    label: "Skill level 13 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 13.",
  },
  "level14": {
    label: "Skill level 14 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 14.",
  },
  "level15": {
    label: "Skill level 15 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 15.",
  },
  "level16": {
    label: "Skill level 16 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 16.",
  },
  "level17": {
    label: "Skill level 17 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 17.",
  },
  "level18": {
    label: "Skill level 18 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 18.",
  },
  "level19": {
    label: "Skill level 19 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 19.",
  },
  "level2": {
    label: "Skill level 2 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 2.",
  },
  "level20": {
    label: "Skill level 20 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 20.",
  },
  "level21": {
    label: "Skill level 21 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 21.",
  },
  "level22": {
    label: "Skill level 22 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 22.",
  },
  "level23": {
    label: "Skill level 23 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 23.",
  },
  "level24": {
    label: "Skill level 24 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 24.",
  },
  "level25": {
    label: "Skill level 25 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 25.",
  },
  "level26": {
    label: "Skill level 26 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 26.",
  },
  "level27": {
    label: "Skill level 27 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 27.",
  },
  "level28": {
    label: "Skill level 28 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 28.",
  },
  "level29": {
    label: "Skill level 29 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 29.",
  },
  "level3": {
    label: "Skill level 3 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 3.",
  },
  "level30": {
    label: "Skill level 30 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 30.",
  },
  "level31": {
    label: "Skill level 31 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 31.",
  },
  "level32": {
    label: "Skill level 32 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 32.",
  },
  "level33": {
    label: "Skill level 33 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 33.",
  },
  "level34": {
    label: "Skill level 34 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 34.",
  },
  "level35": {
    label: "Skill level 35 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 35.",
  },
  "level36": {
    label: "Skill level 36 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 36.",
  },
  "level37": {
    label: "Skill level 37 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 37.",
  },
  "level38": {
    label: "Skill level 38 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 38.",
  },
  "level39": {
    label: "Skill level 39 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 39.",
  },
  "level4": {
    label: "Skill level 4 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 4.",
  },
  "level40": {
    label: "Skill level 40 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 40.",
  },
  "level41": {
    label: "Skill level 41 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 41.",
  },
  "level42": {
    label: "Skill level 42 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 42.",
  },
  "level43": {
    label: "Skill level 43 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 43.",
  },
  "level44": {
    label: "Skill level 44 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 44.",
  },
  "level45": {
    label: "Skill level 45 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 45.",
  },
  "level46": {
    label: "Skill level 46 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 46.",
  },
  "level47": {
    label: "Skill level 47 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 47.",
  },
  "level48": {
    label: "Skill level 48 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 48.",
  },
  "level49": {
    label: "Skill level 49 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 49.",
  },
  "level5": {
    label: "Skill level 5 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 5.",
  },
  "level50": {
    label: "Skill level 50 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 50.",
  },
  "level51": {
    label: "Skill level 51 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 51.",
  },
  "level52": {
    label: "Skill level 52 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 52.",
  },
  "level53": {
    label: "Skill level 53 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 53.",
  },
  "level54": {
    label: "Skill level 54 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 54.",
  },
  "level55": {
    label: "Skill level 55 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 55.",
  },
  "level56": {
    label: "Skill level 56 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 56.",
  },
  "level57": {
    label: "Skill level 57 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 57.",
  },
  "level58": {
    label: "Skill level 58 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 58.",
  },
  "level59": {
    label: "Skill level 59 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 59.",
  },
  "level6": {
    label: "Skill level 6 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 6.",
  },
  "level60": {
    label: "Skill level 60 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 60.",
  },
  "level61": {
    label: "Skill level 61 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 61.",
  },
  "level62": {
    label: "Skill level 62 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 62.",
  },
  "level63": {
    label: "Skill level 63 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 63.",
  },
  "level64": {
    label: "Skill level 64 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 64.",
  },
  "level65": {
    label: "Skill level 65 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 65.",
  },
  "level66": {
    label: "Skill level 66 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 66.",
  },
  "level67": {
    label: "Skill level 67 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 67.",
  },
  "level68": {
    label: "Skill level 68 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 68.",
  },
  "level69": {
    label: "Skill level 69 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 69.",
  },
  "level7": {
    label: "Skill level 7 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 7.",
  },
  "level70": {
    label: "Skill level 70 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 70.",
  },
  "level71": {
    label: "Skill level 71 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 71.",
  },
  "level72": {
    label: "Skill level 72 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 72.",
  },
  "level73": {
    label: "Skill level 73 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 73.",
  },
  "level74": {
    label: "Skill level 74 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 74.",
  },
  "level75": {
    label: "Skill level 75 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 75.",
  },
  "level76": {
    label: "Skill level 76 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 76.",
  },
  "level77": {
    label: "Skill level 77 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 77.",
  },
  "level78": {
    label: "Skill level 78 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 78.",
  },
  "level79": {
    label: "Skill level 79 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 79.",
  },
  "level8": {
    label: "Skill level 8 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 8.",
  },
  "level80": {
    label: "Skill level 80 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 80.",
  },
  "level81": {
    label: "Skill level 81 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 81.",
  },
  "level82": {
    label: "Skill level 82 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 82.",
  },
  "level83": {
    label: "Skill level 83 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 83.",
  },
  "level84": {
    label: "Skill level 84 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 84.",
  },
  "level85": {
    label: "Skill level 85 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 85.",
  },
  "level86": {
    label: "Skill level 86 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 86.",
  },
  "level87": {
    label: "Skill level 87 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 87.",
  },
  "level88": {
    label: "Skill level 88 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 88.",
  },
  "level89": {
    label: "Skill level 89 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 89.",
  },
  "level9": {
    label: "Skill level 9 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 9.",
  },
  "level90": {
    label: "Skill level 90 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 90.",
  },
  "level91": {
    label: "Skill level 91 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 91.",
  },
  "level92": {
    label: "Skill level 92 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 92.",
  },
  "level93": {
    label: "Skill level 93 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 93.",
  },
  "level94": {
    label: "Skill level 94 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 94.",
  },
  "level95": {
    label: "Skill level 95 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 95.",
  },
  "level96": {
    label: "Skill level 96 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 96.",
  },
  "level97": {
    label: "Skill level 97 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 97.",
  },
  "level98": {
    label: "Skill level 98 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 98.",
  },
  "level99": {
    label: "Skill level 99 value",
    effect: "Bonus value or interpolation point for this crew skill when it reaches level 99.",
  },
  "lifeTime": {
    label: "Shot tracking time (s)",
    effect: "Seconds naval shot-impact/tracking marks stay on screen.",
  },
  "limitViews": {
    label: "View limit rule tier",
    effect: "Controls which external, virtual cockpit and first-person views this difficulty allows.",
  },
  "limitedBombsMissiles": {
    label: "Limited bombs and missiles",
    effect: "When true, disables infinite auto-reload in the air; return to the airfield to resupply.",
  },
  "lineWidth": {
    label: "MFD line width",
    effect: "Stroke width of cockpit display vector graphics; purely visual.",
  },
  "lineWidthThick": {
    label: "Garage outline render (lineWidthThick)",
    effect: "Pure visual parameter (lineWidthThick) for garage x-ray and armor-view highlight outlines.",
  },
  "loaderMaxPenalty": {
    label: "Loader death max penalty",
    effect: "Maximum reload-time extension when the loader is dead or unreplaced.",
  },
  "loaderWoundPenalty": {
    label: "Wounded loader penalty",
    effect: "Reload-time penalty factor while the loader is badly wounded (red).",
  },
  "loader_01_dm": {
    label: "Ground part damage weight (loader_01_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (loader_01_dm) in the kill/assist reward settlement.",
  },
  "loader_02_dm": {
    label: "Ground part damage weight (loader_02_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (loader_02_dm) in the kill/assist reward settlement.",
  },
  "loader_dm": {
    label: "Ground part damage weight (loader_dm)",
    effect: "Contribution weight of this internal ground-vehicle part (loader_dm) in the kill/assist reward settlement.",
  },
  "locId": {
    label: "Localization text key",
    effect: "Language-pack text ID used when the UI shows this entry.",
  },
  "lockTimeMaxLimitSec": {
    label: "Crew lock max time (s)",
    effect: "Max crew lock seconds on mid-battle exit; 0 removes the lock.",
  },
  "locking_coeff": {
    label: "Differential locking coefficient",
    effect: "LSD lock-up ratio as the left/right wheel speed difference grows.",
  },
  "lodRangeDeviation": {
    label: "LOD range deviation",
    effect: "Global scale factor on 3D model LOD switch distances.",
  },
  "long_flak_explosion_percent": {
    label: "Long flak smoke fraction",
    effect: "Fraction of near-proximity AA bursts producing long-lasting smoke clouds.",
  },
  "longerBreathHolding": {
    label: "Breath-holding measure key",
    effect: "Key selecting the longer breath-holding measure type.",
  },
  "longitude": {
    label: "Night sky (longitude)",
    effect: "Visual parameter (longitude) for night-battle star brightness and star density.",
  },
};
