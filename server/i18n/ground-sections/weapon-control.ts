import type { SectionRule } from "../types.ts";

/** Ground section rules: turret, weapons & ammo. */
export const WEAPON_CONTROL_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_turret",
    "titleZh": "炮塔转速、射界与稳定器",
    "titleEn": "Turret Traverse, Limits & Stabilizer",
    "order": 50,
    "pathKeywords": [
      "gunstabilizer",
      "stabilizer",
      "limits",
      "limitstable",
      "/turret"
    ],
    "nameKeywords": [
      "speedyaw",
      "speedpitch",
      "defaultyaw",
      "defaultpitch",
      "hasvertical",
      "hashorizontal",
      "speedlimit",
      "yaw",
      "pitch",
      "turretspeed"
    ]
  },
  {
    "id": "g_weapons",
    "titleZh": "主炮与副武器",
    "titleEn": "Main Gun & Secondary Weapons",
    "order": 60,
    "topBlocks": [
      "weapon_presets",
      "weaponpilons",
      "weapons"
    ],
    "pathKeywords": [
      "commonweapons",
      "weaponslots"
    ],
    "nameKeywords": [
      "reloadtime",
      "shotfreq",
      "recoil",
      "bullet",
      "barrel",
      "breech",
      "weapontype"
    ]
  },
  {
    "id": "g_ammo",
    "titleZh": "弹药架、待发弹药与殉爆",
    "titleEn": "Ammo Stowages, Ready Rack & Detonation",
    "order": 70,
    "topBlocks": [
      "ammostowages",
      "ammo",
      "compartments"
    ],
    "pathKeywords": [
      "ammostowages"
    ],
    "nameKeywords": [
      "replenishment",
      "autoload",
      "backupmanualloading",
      "firststage",
      "fatalexplosion",
      "fatalfire"
    ]
  }
];
