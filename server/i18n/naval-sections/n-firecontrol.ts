import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_firecontrol" (split from naval.ts, content unchanged). */
export const N_FIRECONTROL_SECTION: SectionRule = {
  "id": "n_firecontrol",
  "titleZh": "火控、测距仪与雷达",
  "titleEn": "Fire Control, Rangefinder & Radar",
  "order": 60,
  "topBlocks": [
    "sensors",
    "cockpit",
    "radar",
    "optics"
  ],
  "pathKeywords": [
    "sensors",
    "radar",
    "rangefinder",
    "firecontrol"
  ],
  "nameKeywords": [
    "radar",
    "rangefinder",
    "zoom",
    "fov",
    "accuracy"
  ]
};
