import type { SectionRule } from "../types.ts";

/** NAVAL_SECTION_RULES entry "n_buoyancy" (split from naval.ts, content unchanged). */
export const N_BUOYANCY_SECTION: SectionRule = {
  "id": "n_buoyancy",
  "titleZh": "排水量、浮力与水密隔舱",
  "titleEn": "Displacement, Buoyancy & Compartments",
  "order": 20,
  "topBlocks": [
    "breaches",
    "shipcover"
  ],
  "pathKeywords": [
    "shipphys/mass",
    "shipphys/buoyancy",
    "compartment",
    "shipcover"
  ],
  "nameKeywords": [
    "empty",
    "buoyancy",
    "centerofgravity",
    "inertia",
    "pump",
    "breach",
    "critwaterlevel",
    "maxwateralive"
  ]
};
