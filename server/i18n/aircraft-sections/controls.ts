import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Controls, mass & balance */
export const CONTROLS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_controls",
    "titleZh": "飞控、自动驾驶、襟翼与起落架",
    "titleEn": "Flight Controls, Autopilot, Flaps & Gear",
    "order": 40,
    "topBlocks": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "autotune",
      "balancedata",
      "gear",
      "parachutes"
    ],
    "pathKeywords": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "gear"
    ],
    "nameKeywords": [
      "aileron",
      "rudder",
      "elevator",
      "flaps",
      "airbrake",
      "gearactuator"
    ]
  },
  {
    "id": "a_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 50,
    "topBlocks": [
      "mass",
      "selfsealingtanks",
      "fueldumpingsettings",
      "hook"
    ],
    "pathKeywords": [
      "mass"
    ],
    "nameKeywords": [
      "emptymass",
      "maxfuelmass",
      "takeoff",
      "inertia",
      "centerofgravity"
    ]
  }
];
