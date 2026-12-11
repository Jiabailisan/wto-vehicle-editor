import type { SectionRule } from "../types.ts";

/** Ground section rules: transmission, gears & steering. */
export const MECHANICS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_mechanics",
    "titleZh": "变速箱、齿比与传动",
    "titleEn": "Transmission, Gears & Steering",
    "order": 20,
    "pathKeywords": [
      "vehiclephys/mechanics",
      "gearratios"
    ],
    "nameKeywords": [
      "gearratio",
      "maingearratio",
      "sidegearratio",
      "neutralgearratio",
      "clutch",
      "brake",
      "steer",
      "drivegearradius"
    ]
  }
];
