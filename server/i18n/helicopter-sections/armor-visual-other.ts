import type { SectionRule } from "../types.ts";

/** Helicopter section rules: Mods, armor, visual & fallback section */
export const ARMOR_VISUAL_OTHER_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 65,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "h_armor",
    "titleZh": "机身装甲与损伤模型 (DM)",
    "titleEn": "Armor & Damage Model",
    "order": 70,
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
  },
  {
    "id": "h_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 90,
    "topBlocks": [
      "unitfx",
      "skin",
      "user_skin",
      "default_skin",
      "default_skin_tomoe",
      "attach",
      "sound",
      "ikpilot",
      "ikgunner",
      "cutting",
      "bailout",
      "turbulence",
      "wreckedparts"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  },
  {
    "id": "h_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];
