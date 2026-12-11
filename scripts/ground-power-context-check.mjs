// Regression: ground-domain ircm power must answer with IRCM wording in zh+en (not engine hp).
// Usage: node scripts/ground-power-context-check.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderPanelI18nJs } from '../server/panel-html.ts';

const WT = join(dirname(fileURLToPath(import.meta.url)), '..');
const appJs = readFileSync(join(WT, 'web/app.js'), 'utf8');
const describeEnd = appJs.indexOf('function detectVehicleDomain');
if (describeEnd <= 0) { console.error('describeParam boundary not found'); process.exit(1); }
const snippet = renderPanelI18nJs() + '\nlet lang = "zh";\n' + appJs.slice(0, describeEnd) + '\nreturn { setLang: (l) => { lang = l; }, describeParam };';
const env = new Function(snippet)();

const ircmPaths = [
  'ircmProjector',
  'commanderView/ircmProjector',
  'counterMeasures/counterMeasure/ircmProjector',
  'counterMeasures/counterMeasure[0]/ircmProjector',
  'counterMeasures/counterMeasure[1]/ircmProjector',
];
let failed = 0;
for (const p of ircmPaths) {
  env.setLang('zh');
  const zh = env.describeParam({ name: 'power', pathStr: p, type: 'real' }, 'ground');
  env.setLang('en');
  const en = env.describeParam({ name: 'power', pathStr: p, type: 'real' }, 'ground');
  if (!(zh.zh || '').includes('红外') || (zh.effect || '').includes('马力')) { console.error('ZH FAIL', p, zh); failed++; }
  if (!(en.zh || '').includes('IRCM') || /(hp|horsepower)/i.test(en.effect)) { console.error('EN FAIL', p, en); failed++; }
}
// engine path keeps engine wording
env.setLang('zh');
const eng = env.describeParam({ name: 'power', pathStr: 'VehiclePhys/engine', type: 'real' }, 'ground');
env.setLang('en');
const engEn = env.describeParam({ name: 'power', pathStr: 'VehiclePhys/engine', type: 'real' }, 'ground');
if (!(eng.effect || '').includes('加速')) { console.error('ENGINE ZH FAIL', eng); failed++; }
if (!/Engine power/i.test(engEn.effect || '')) { console.error('ENGINE EN FAIL', engEn); failed++; }
if (failed) { console.error('FAILED:', failed); process.exit(1); }
console.log('ground-power-context-check: all', ircmPaths.length + 1, 'cases pass');
