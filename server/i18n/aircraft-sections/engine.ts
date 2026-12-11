import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Engine, thrust, temperature & overheat */
export const ENGINE_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_engine",
    "titleZh": "发动机、推力与加力",
    "titleEn": "Engines, Thrust & Afterburner",
    "order": 10,
    "topBlocks": [
      "transmission0",
      "transmission1",
      "transmission2",
      "transmission3"
    ],
    "pathKeywords": [
      "enginetype",
      "engine0",
      "engine1",
      "engine2",
      "engine3",
      "propeller",
      "thruster",
      "afterburner",
      "compressor"
    ],
    "nameKeywords": [
      "thrust",
      "afterburner",
      "power",
      "horsepower",
      "rpm",
      "wep",
      "throttle"
    ]
  },
  {
    "id": "a_temp",
    "titleZh": "发动机温度与过热冷却",
    "titleEn": "Engine Temperature & Overheat",
    "order": 15,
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
