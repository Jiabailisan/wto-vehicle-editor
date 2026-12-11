import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_armor" (split from naval.ts, content unchanged). */
export const N_ARMOR_SECTION: SectionRule = {
  "id": "n_armor",
  "titleZh": "装甲带、水密隔舱与损伤模型",
  "titleEn": "Armor Belt, Compartments & DM",
  "order": 70,
  "topBlocks": [
    "damageparts",
    "damageeffects",
    "metaparts",
    "tank_crew",
    "fireparams",
    "hidenodesindmg"
  ],
  "pathKeywords": [
    "damageparts",
    "damageeffects"
  ],
  "nameKeywords": [
    "armor",
    "hp",
    "damage",
    "shatter"
  ]
};
