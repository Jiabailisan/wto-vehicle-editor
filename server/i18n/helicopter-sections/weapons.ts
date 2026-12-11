import type { SectionRule } from "../types.ts";

/** Helicopter section rules: Weapons, optics & sensors */
export const WEAPONS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "h_weapons",
    "titleZh": "机炮、反坦克导弹与挂载",
    "titleEn": "Turret Gun, ATGMs & Ordnance",
    "order": 50,
    "topBlocks": [
      "commonweapons",
      "weaponslots",
      "weaponpilons",
      "weapon_presets",
      "weapons"
    ],
    "pathKeywords": [
      "commonweapons",
      "weaponslots",
      "weaponpilons",
      "weapon_presets"
    ],
    "nameKeywords": [
      "reload",
      "shotfreq",
      "bullet",
      "speedyaw",
      "speedpitch",
      "salvo"
    ]
  },
  {
    "id": "h_optics",
    "titleZh": "光电转塔、热成像、雷达与自卫干扰",
    "titleEn": "Optics, Thermal, Radar & IRCM/RWR",
    "order": 60,
    "topBlocks": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "ircmprojector",
      "activeprotectionsystem",
      "gunneropticfps",
      "gunnerfps"
    ],
    "pathKeywords": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "ircm",
      "radar",
      "rwr"
    ],
    "nameKeywords": [
      "zoom",
      "fov",
      "thermal",
      "laser",
      "resolution",
      "radar",
      "ircm"
    ]
  }
];
