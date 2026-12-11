import type { SectionRule } from "../types.ts";

/** Helicopter section rules: Main rotor, tail rotor & lift */
export const ROTOR_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_rotor",
    "titleZh": "主旋翼、尾桨与气动升力",
    "titleEn": "Main Rotor, Tail Rotor & Lift",
    "order": 10,
    "topBlocks": [
      "aerodynamics",
      "propellers",
      "focus",
      "areas"
    ],
    "pathKeywords": [
      "propeller",
      "rotor",
      "aerodynamics"
    ],
    "nameKeywords": [
      "rotor",
      "blade",
      "lift",
      "cl0",
      "cdmin"
    ]
  }
];
