import type { SectionRule } from "../types.ts";

/** Ground section rules: engine & powerplant. */
export const ENGINE_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_engine",
    "titleZh": "动力与发动机",
    "titleEn": "Engine & Powerplant",
    "order": 10,
    "topBlocks": [
      "auxiliarypowerunit"
    ],
    "pathKeywords": [
      "vehiclephys/engine"
    ],
    "nameKeywords": [
      "horsepower",
      "maxrpm",
      "minrpm",
      "torque",
      "arcadepowermult"
    ]
  }
];
