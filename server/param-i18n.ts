/**
 * Barrel re-export for the modular 10-domain i18n dictionaries under `server/i18n/`.
 * Preserves existing import paths (`./param-i18n.ts`) while each top-level domain
 * (`wpcost`, `ground`, `aircraft`, `helicopter`, `naval`, `weapon`, `sensor`, `global`,
 * `infantry_weapon`, `infantry_unit`) lives in its own file.
 */
export * from './i18n/index.ts';
