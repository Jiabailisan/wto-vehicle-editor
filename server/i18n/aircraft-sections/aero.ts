import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Aerodynamics, envelope & restrictions */
export const AERO_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_aero",
    "titleZh": "气动布局、机翼与升阻力",
    "titleEn": "Aerodynamics, Wings & Lift/Drag",
    "order": 20,
    "topBlocks": [
      "aerodynamics",
      "focus",
      "areas",
      "flexwing"
    ],
    "pathKeywords": [
      "aerodynamics",
      "wingplane",
      "fuselage",
      "horstab",
      "verstab"
    ],
    "nameKeywords": [
      "wingspan",
      "wingarea",
      "cl0",
      "cdmin",
      "oswald"
    ]
  },
  {
    "id": "a_envelope",
    "titleZh": "速度、马赫与过载包线",
    "titleEn": "Speed, Mach & G-Load Envelope",
    "order": 30,
    "topBlocks": [
      "passport",
      "altspecs",
      "restrictions"
    ],
    "pathKeywords": [
      "wingplane/strength",
      "restrictions"
    ],
    "nameKeywords": [
      "vne",
      "mne",
      "critoverload",
      "critgload",
      "maxspeed",
      "criticalspeed",
      "destructionindspeed",
      "flapslimby"
    ]
  }
];
