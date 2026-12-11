import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Modifications, armor & damage model */
export const MODS_ARMOR_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 75,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "a_armor",
    "titleZh": "机体结构与损伤模型 (DM)",
    "titleEn": "Airframe Armor & Damage Model",
    "order": 80,
    "topBlocks": [
      "damageparts",
      "damageeffects",
      "damagepartstoavionicspartsmap",
      "damagepartsdependencymap",
      "metaparts",
      "fireparams"
    ],
    "pathKeywords": [
      "damageparts",
      "damageeffects"
    ],
    "nameKeywords": [
      "armor",
      "hp",
      "damage"
    ]
  }
];
