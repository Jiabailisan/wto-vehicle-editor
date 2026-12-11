import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Visual FX and fallback section */
export const VISUAL_OTHER_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 90,
    "topBlocks": [
      "unitfx",
      "skin",
      "user_skin",
      "default_skin",
      "sound",
      "ikpilot",
      "ikgunner",
      "cutting",
      "bailout",
      "turbulence",
      "wreckedparts",
      "lerxvapors",
      "wingvapors"
    ],
    "pathKeywords": [],
    "exactNames": [
      "afterburnerExhaustFxType"
    ],
    "nameKeywords": []
  },
  {
    "id": "a_other",
    "titleZh": "基础属性与其他参数",
    "titleEn": "General & Other Parameters",
    "order": 99,
    "pathKeywords": [],
    "nameKeywords": []
  }
];
