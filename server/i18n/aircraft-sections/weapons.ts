import type { SectionRule } from "../types.ts";

/** Aircraft section rules: Weapons, sensors & targeting */
export const WEAPONS_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "a_weapons",
    "titleZh": "航炮、挂载与机载武器",
    "titleEn": "Cannons, Ordnance & Weapons",
    "order": 60,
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
      "ammo",
      "salvo"
    ]
  },
  {
    "id": "a_sensors",
    "titleZh": "雷达、告警、热诱与座舱瞄具",
    "titleEn": "Radar, RWR, Countermeasures & Cockpit",
    "order": 70,
    "topBlocks": [
      "cockpit",
      "countermeasure",
      "sensors",
      "nightvision",
      "radar",
      "rwr",
      "ircmprojector",
      "gunneropticfps"
    ],
    "pathKeywords": [
      "cockpit",
      "countermeasure",
      "sensors",
      "radar",
      "rwr",
      "nightvision"
    ],
    "nameKeywords": [
      "radar",
      "rwr",
      "flare",
      "chaff",
      "zoom",
      "fov",
      "thermal"
    ]
  }
];
