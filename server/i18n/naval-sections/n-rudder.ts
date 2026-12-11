import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_rudder" (split from naval.ts, content unchanged). */
export const N_RUDDER_SECTION: SectionRule = {
  "id": "n_rudder",
  "titleZh": "船舵、转向与流体阻力",
  "titleEn": "Rudder, Turning & Hydrodynamics",
  "order": 30,
  "topBlocks": [
    "controldevices",
    "physsys"
  ],
  "pathKeywords": [
    "shipphys/hydrodynamics",
    "shipphys/rudder",
    "shipphys"
  ],
  "nameKeywords": [
    "rudder",
    "steer",
    "turn",
    "angspeed",
    "drag",
    "fric"
  ]
};
