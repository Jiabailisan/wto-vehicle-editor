import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_visual" (split from naval.ts, content unchanged). */
export const N_VISUAL_SECTION: SectionRule = {
  "id": "n_visual",
  "titleZh": "视觉特效、旗帜、音效与外观",
  "titleEn": "Visual FX, Flags, Audio & Cosmetics",
  "order": 90,
  "topBlocks": [
    "unitfx",
    "effects",
    "shipsinkingfx",
    "shipfuelleakfxparams",
    "boilerexplosionfx",
    "splashfirefx",
    "availableshipflags",
    "defaultshipflag",
    "ikgunner",
    "ikpilot",
    "wreckedparts",
    "sound",
    "soundemission",
    "skin",
    "user_skin",
    "default_skin",
    "attach",
    "xray_viewer_data"
  ],
  "pathKeywords": [
    "default_skin"
  ],
  "nameKeywords": []
};
