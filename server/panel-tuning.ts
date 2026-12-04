/**
 * Thin loader for the Quick Tuning stylesheet and script stored as standalone static files
 * under `web/tuning.css` and `web/tuning.js`.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');

export const TUNING_CSS: string = readFileSync(join(WEB_DIR, 'tuning.css'), 'utf8');
export const TUNING_SCRIPT: string = readFileSync(join(WEB_DIR, 'tuning.js'), 'utf8');
