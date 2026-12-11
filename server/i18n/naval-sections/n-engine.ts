import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_engine" (split from naval.ts, content unchanged). */
export const N_ENGINE_SECTION: SectionRule = {
  "id": "n_engine",
  "titleZh": "主机动力、航速与推进",
  "titleEn": "Engines, Speed & Propulsion",
  "order": 10,
  "pathKeywords": [
    "shipphys/engines",
    "shipphys/propeller"
  ],
  "nameKeywords": [
    "maxfwdspeed",
    "maxrevspeed",
    "maxaccel",
    "power",
    "horsepower",
    "thrust",
    "rpm"
  ]
};
