import type { SectionRule } from "../types.ts";

/** Ground section rules: mass, fuel & center of gravity. */
export const MASS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_mass",
    "titleZh": "质量、燃油与重心",
    "titleEn": "Mass, Fuel & Center of Gravity",
    "order": 30,
    "pathKeywords": [
      "vehiclephys/mass",
      "fueltanks"
    ],
    "nameKeywords": [
      "empty",
      "fuel",
      "centerofgravity",
      "momentofinertia",
      "mass"
    ]
  }
];
