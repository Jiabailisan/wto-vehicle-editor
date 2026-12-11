import type { SectionRule } from "../types.ts";

/** Helicopter section rules: Turboshaft engine, temperature & overheat */
export const ENGINE_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_engine",
    "titleZh": "涡轴发动机与功率",
    "titleEn": "Turboshaft Engines & Power",
    "order": 20,
    "topBlocks": [
      "transmission0",
      "transmission1"
    ],
    "pathKeywords": [
      "enginetype",
      "engine0",
      "engine1",
      "thruster"
    ],
    "nameKeywords": [
      "power",
      "horsepower",
      "thrust",
      "torque",
      "rpm"
    ]
  },
  {
    "id": "h_temp",
    "titleZh": "发动机温度与过热冷却",
    "titleEn": "Engine Temperature & Overheat",
    "order": 25,
    "pathKeywords": [
      "/temperature"
    ],
    "nameKeywords": [
      "watertemperature",
      "oiltemperature",
      "boilingtemperature",
      "worktime",
      "recovertime"
    ]
  }
];
