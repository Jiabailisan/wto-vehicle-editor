import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_weapons" (split from naval.ts, content unchanged). */
export const N_WEAPONS_SECTION: SectionRule = {
  "id": "n_weapons",
  "titleZh": "主炮、副炮与防空炮",
  "titleEn": "Main, Auxiliary & AA Guns",
  "order": 40,
  "topBlocks": [
    "commonweapons",
    "weapon_presets",
    "weapons",
    "supportplane"
  ],
  "pathKeywords": [
    "commonweapons",
    "weapon_presets"
  ],
  "nameKeywords": [
    "reload",
    "shotfreq",
    "speedyaw",
    "speedpitch",
    "bullet",
    "yaw",
    "pitch"
  ]
};
