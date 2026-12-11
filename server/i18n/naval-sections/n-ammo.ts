import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_ammo" (split from naval.ts, content unchanged). */
export const N_AMMO_SECTION: SectionRule = {
  "id": "n_ammo",
  "titleZh": "弹药库、鱼雷与深弹",
  "titleEn": "Magazines, Torpedoes & Depth Charges",
  "order": 50,
  "topBlocks": [
    "ammostowages",
    "ammo"
  ],
  "pathKeywords": [
    "ammostowages",
    "torpedo",
    "depth_charge",
    "mine"
  ],
  "nameKeywords": [
    "torpedo",
    "mine",
    "depth",
    "replenishment"
  ]
};
