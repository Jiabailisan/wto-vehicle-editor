import type { SectionRule } from "../types.ts";

/** Ground section rules: active protection system (APS). */
export const ACTIVE_PROTECTION_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_aps",
    "titleZh": "主动防护系统",
    "titleEn": "Active Protection System",
    "order": 85,
    "topBlocks": [
      "activeprotectionsystem"
    ]
  }
];
