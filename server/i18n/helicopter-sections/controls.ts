import type { SectionRule } from "../types.ts";

/** Helicopter section rules: Controls, autopilot & mass */
export const CONTROLS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_controls",
    "titleZh": "飞控、自动驾驶、速度与过载",
    "titleEn": "Controls, Autopilot, Speed & G-Load",
    "order": 30,
    "topBlocks": [
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "autotune",
      "mouseaim",
      "gear",
      "passport"
    ],
    "pathKeywords": [
      "wingplane/strength",
      "availablecontrols",
      "flybywire",
      "instructor",
      "autopilot",
      "gear"
    ],
    "nameKeywords": [
      "vne",
      "mne",
      "critoverload",
      "critgload",
      "maxspeed",
      "aileron",
      "rudder",
      "elevator"
    ]
  },
  {
    "id": "h_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 40,
    "topBlocks": [
      "mass",
      "selfsealingtanks",
      "fueldumpingsettings"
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
