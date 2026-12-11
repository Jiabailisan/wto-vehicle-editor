import type { SectionRule } from "../types.ts";

/** Ground section rules: optics, night vision, thermal & radar. */
export const OPTICS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_optics",
    "titleZh": "观瞄、夜视、热成像与雷达",
    "titleEn": "Optics, Night Vision, Thermal & Radar",
    "order": 80,
    "topBlocks": [
      "cockpit",
      "sensors",
      "nightvision",
      "commanderview",
      "gunconvergence",
      "activeprotectionsystem",
      "ircmprojector",
      "antiaircomplexmenu"
    ],
    "pathKeywords": [
      "nightvision",
      "sight",
      "cockpit",
      "rangefinder",
      "sensors",
      "radar"
    ],
    "nameKeywords": [
      "zoom",
      "fov",
      "sight",
      "thermal",
      "night",
      "laser",
      "rangefinder",
      "resolution",
      "radar"
    ]
  }
];
