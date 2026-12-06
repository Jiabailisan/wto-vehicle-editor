export type ParamDomain = 'wpcost' | 'ground' | 'aircraft' | 'helicopter' | 'naval' | 'weapon' | 'sensor' | 'global';

export interface ParamMeta {
  readonly zh: string;
  readonly effect: string;
}

export interface ContextParamRule {
  readonly domains?: readonly ParamDomain[];
  readonly pathIncludes: string;
  readonly name: string;
  readonly zh: string;
  readonly effect: string;
}

export interface SectionRule {
  readonly id: string;
  readonly order: number;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly topBlocks?: readonly string[];
  readonly pathKeywords?: readonly string[];
  readonly nameKeywords?: readonly string[];
}

export interface CommonGroupRule {
  readonly id: string;
  readonly titleZh: string;
  readonly titleEn: string;
  readonly fileScope?: 'unit' | 'weapon' | 'any';
  readonly pathIncludes?: readonly string[];
  readonly names: readonly string[];
  readonly nameContains?: readonly string[];
}
