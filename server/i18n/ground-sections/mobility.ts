import type { SectionRule } from "../types.ts";

/** Ground section rules: tracks, wheels & suspension. */
export const MOBILITY_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_mobility",
    "titleZh": "履带、车轮与悬挂",
    "titleEn": "Tracks, Wheels & Suspension",
    "order": 40,
    "topBlocks": [
      "physsys",
      "controldevices"
    ],
    "pathKeywords": [
      "vehiclephys/tracks",
      "vehiclephys/suspension",
      "vehiclephys/wheels",
      "vehiclephys"
    ],
    "nameKeywords": [
      "fric",
      "track",
      "wheel",
      "spring",
      "damp",
      "suspension",
      "maxfwdspeed",
      "maxrevspeed",
      "maxaccel",
      "maxdecel",
      "maxangspeed"
    ]
  }
];
