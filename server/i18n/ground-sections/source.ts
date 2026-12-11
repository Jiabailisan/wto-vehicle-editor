import type { SectionRule } from "../types.ts";

/** Ground section rules: modification (mods) overrides. */
export const SOURCE_SECTION_RULES: readonly SectionRule[] = [
  {
    "id": "g_mods",
    "titleZh": "改装件覆盖 (modifications)",
    "titleEn": "Modifications Overrides",
    "order": 85,
    "topBlocks": [
      "modifications"
    ],
    "pathKeywords": [],
    "nameKeywords": []
  }
];
