import type { SectionRule } from "../types.ts";

/** Ground section rules: armor & damage model. */
export const PROTECTION_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_armor",
    "titleZh": "装甲与损伤模型 (DM)",
    "titleEn": "Armor & Damage Model",
    "order": 90,
    "topBlocks": [
      "damageparts",
      "damageeffects",
      "metaparts",
      "tank_crew",
      "fireparams",
      "repairparts",
      "dmgangles",
      "unitdmpartfx",
      "dmgposoffset"
    ],
    "pathKeywords": [
      "damageparts",
      "damageeffects"
    ],
    "nameKeywords": [
      "armor",
      "hp",
      "shatter",
      "ricochet",
      "pressure",
      "damage"
    ]
  }
];
