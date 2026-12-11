export type ParamDomain = 'wpcost' | 'ground' | 'aircraft' | 'helicopter' | 'naval' | 'weapon' | 'sensor' | 'global' | 'infantry_weapon' | 'infantry_unit';

export interface ParamMeta {
  readonly zh: string;
  readonly effect: string;
}

/** English label + effect for a parameter key (used by the infantry weapon domain). */
export interface ParamMetaEn {
  readonly label: string;
  readonly effect: string;
}

/**
 * Name-agnostic rule for keyed object blocks: the parameter name is the payload (an attachment id,
 * an inventory item or a wear slot), so only the containing path can label it.
 * `{name}` is replaced with the parameter name, `{slot}` with the object block that holds it.
 */
export interface PathLabelRule {
  readonly id: string;
  readonly pathIncludes: readonly string[];
  readonly zhLabel: string;
  readonly zhEffect: string;
  readonly enLabel: string;
  readonly enEffect: string;
}

export interface ContextParamRule {
  readonly domains?: readonly ParamDomain[];
  readonly pathIncludes: string;
  readonly name: string;
  readonly zh: string;
  readonly effect: string;
  /** English label/effect for the same rule; omitted when the rule refines Chinese only. */
  readonly enZh?: string;
  readonly enEffect?: string;
}

export interface SectionRule {
  readonly id: string;
  readonly order: number;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly topBlocks?: readonly string[];
  readonly pathKeywords?: readonly string[];
  readonly nameKeywords?: readonly string[];
  /**
   * Exact parameter names matched only at the BLK root level (empty path), used
   * exclusively by the fixed-wing a_visual root exact-visual override in
   * classifyParamSection (web/app.js). Do not use for any other matching behavior.
   */
  readonly exactNames?: readonly string[];
}

export interface CommonGroupRule {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  /** 'infantry' restricts a group to the per-unit gun template / bullet BLK of an infantry unit. */
  readonly fileScope?: 'unit' | 'weapon' | 'any' | 'infantry';
  readonly pathIncludes?: readonly string[];
  /** Block paths a group never claims: a generic name such as `Power` also lives in the fire extinguisher, RWR or IRCM blocks. */
  readonly pathExcludes?: readonly string[];
  readonly names: readonly string[];
  readonly nameContains?: readonly string[];
}
