import type { SectionRule } from "../types.ts";

/** Ground section rules: visual FX, audio & cosmetics. */
export const VISUAL_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_visual",
    "titleZh": "视觉特效、音效与外观",
    "titleEn": "Visual FX, Audio & Cosmetics",
    "order": 95,
    "topBlocks": [
      "unitfx",
      "backfirefx",
      "skin",
      "user_skin",
      "default_skin",
      "sound",
      "chainik",
      "ikgunner",
      "ikpilot",
      "wreckedparts",
      "attachables",
      "xray_viewer_data",
      "xrayoverride",
      "stopsignallights",
      "smokescreenexhaustemitters"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  }
];
