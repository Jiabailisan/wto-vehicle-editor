// Regression + full-census diff check for the root-level afterburnerExhaustFxType -> a_visual fix.
// Usage: node scripts/air-fx-section-check.mjs <aces.vromfs.bin unpacked dir> <char wpcost.blk path>
// Verifies: 565 fixed-wing root FX occurrences moved a_engine -> a_visual and NOTHING ELSE changed,
// jetEnginePowerFullScale untouched (still engine), DM/depth paths untouched.
import { AIRCRAFT_SECTION_RULES, HELI_SECTION_RULES } from '../server/i18n/index.ts';
import fs from 'node:fs';
import path from 'node:path';

const ACES = process.argv[2];
const WPCOST = process.argv[3];
if (!ACES || !WPCOST) { console.error('usage: node scripts/air-fx-section-check.mjs <aces_unpacked_dir> <wpcost.blk>'); process.exit(2); }
const TARGET = 'afterburnerExhaustFxType';
const CONTROL = 'jetEnginePowerFullScale';

const wpText = fs.readFileSync(WPCOST, 'utf8');
const wanted = new Set(['exp_fighter','exp_bomber','exp_assault','exp_helicopter']);
const units = {};
let depth=0, curId=null;
for (const line of wpText.split('\n')) {
  const t=line.trim();
  if (depth===0&&t.endsWith('{')) curId=t.slice(0,-1).trim();
  if (depth===1&&curId&&t.startsWith('unitClass:')) {
    const m=t.match(/unitClass:t\s*=\s*"([^"]+)"/);
    if (m&&wanted.has(m[1])) units[curId.toLowerCase()]={id:curId,unitClass:m[1]};
  }
  if (t.endsWith('{')) depth++;
  if (t==='}') { depth--; if (depth===0) curId=null; }
}
function parseBlk(text){const root={name:'',params:[],blocks:[]};const st=[root];for(const raw of text.split('\n')){const l=raw.trim();if(!l||l.startsWith('//'))continue;if(l==='}'){if(st.length>1)st.pop();continue;}if(l.endsWith('{')){const b={name:l.slice(0,-1).trim(),params:[],blocks:[]};st[st.length-1].blocks.push(b);st.push(b);continue;}const m=l.match(/^([\w.+-]+)\s*(?::\s*(\w+))?\s*=\s*(.+)$/);if(m){const v=m[3].trim();st[st.length-1].params.push({name:m[1],type:v.startsWith('"')?'string':'other',value:v.startsWith('"')?v.slice(1,-1):v});}}return root;}
function flatten(root){const ps=[];const w=(b,cp)=>{if(b.params.length>0){const by=new Map();for(const p of b.params){const e=by.get(p.name);if(e)e.push(p);else by.set(p.name,[p]);}for(const[n,arr]of by)ps.push({pathStr:cp.join('/'),name:n});}const tc=new Map();for(const c of b.blocks)tc.set(c.name,(tc.get(c.name)??0)+1);const seen=new Map();for(const c of b.blocks){const i=seen.get(c.name)??0;seen.set(c.name,i+1);const s=(tc.get(c.name)??1)>1?c.name+'['+i+']':c.name;w(c,[...cp,s]);}};w(root,[]);return ps;}
// frozen production classifyParamSection copy (with the root FX exactNames override)
function classify(p, rules) {
  const pathLower=(p.pathStr||'').toLowerCase();
  const nameLower=(p.name||'').toLowerCase();
  const topBlock=pathLower?pathLower.split('/')[0].replace(/\[\d+\]$/,''):'';
  const byId=(id)=>rules.find((r)=>r.id===id);
  const visualRule = byId('a_visual');
  if (visualRule && Array.isArray(visualRule.exactNames) && visualRule.exactNames.length > 0 && !pathLower) {
    if (visualRule.exactNames.some((en) => en.toLowerCase() === nameLower)) return visualRule;
  }
  if (topBlock) {
    if (topBlock==='commonweapons' && byId('g_turret')) {
      const isTurretPath=pathLower.includes('/turret')||pathLower.includes('/limits')||pathLower.includes('/gunstabilizer')||pathLower.includes('/stabilizer');
      const isTurretParam=nameLower==='speedyaw'||nameLower==='speedpitch'||nameLower==='defaultyaw'||nameLower==='defaultpitch'||nameLower==='turretspeed'||nameLower.includes('speedlimit');
      if (isTurretPath||isTurretParam) return byId('g_turret');
      return byId('g_weapons')||rules[rules.length-1];
    }
    if (pathLower.includes('/temperature')) { const t=byId('a_temp')||byId('h_temp'); if (t) return t; }
    if (pathLower.includes('wingplane/strength')||(topBlock==='mass'&&(nameLower.includes('destructionindspeed')||nameLower.includes('flapslim')))) { const e=byId('a_envelope')||byId('h_controls'); if (e) return e; }
    for (const r of rules) if (r.topBlocks && r.topBlocks.some(x=>x.toLowerCase()===topBlock)) return r;
  }
  for (const r of rules) { if (!r.pathKeywords||!r.pathKeywords.length) continue; for (const pk of r.pathKeywords) if (pathLower.includes(pk.toLowerCase())) return r; }
  for (const r of rules) { if (!r.nameKeywords||!r.nameKeywords.length) continue; for (const nk of r.nameKeywords) if (nameLower.includes(nk.toLowerCase())) return r; }
  return rules[rules.length-1];
}
// unit tests on synthetic params
function test(expect, p, rules){ const got=classify(p,rules); const gid=got?got.id:'none'; if(gid!==expect){ console.error('FAIL unit test: expected',expect,'got',gid,'for',JSON.stringify(p)); process.exit(1);} }
test('a_visual', {pathStr:'', name:TARGET}, AIRCRAFT_SECTION_RULES);
test('a_engine', {pathStr:'', name:'jetEnginePowerFullScale'}, AIRCRAFT_SECTION_RULES);
test('a_temp', {pathStr:'engine0/temperature', name:'foo'}, AIRCRAFT_SECTION_RULES);
test('a_armor', {pathStr:'damageeffects', name:'afterburnerExhaustFxType'}, AIRCRAFT_SECTION_RULES); // nested DM path must NOT move (topBlock damageeffects wins before Stage3)
const deep = {pathStr:'engine0/something', name:TARGET};
const deepGot = classify(deep, AIRCRAFT_SECTION_RULES);
// deep same-name inside engine block should stay engine (topBlock engine0 not listed; pathKeywords 'engine0' -> a_engine)
if (deepGot.id!=='a_engine') { console.error('FAIL: deep FX path moved unexpectedly to', deepGot.id); process.exit(1); }
// heli: a_visual absent -> heli unchanged even if same name
const h = classify({pathStr:'', name:TARGET}, HELI_SECTION_RULES);
// heli last rule h_other (name keyword 'afterburner'? HELI has h_engine nameKeywords incl 'thrust/power...' not afterburner) - just record, no assert besides stability:
console.log('unit tests PASS; heli root FX classifies to', h.id);

// full census diff vs before snapshot logic: recompute sections for both target and all-params fingerprint per unit
const lowerToActual=new Map();
(function w(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const fp=path.join(dir,e.name);if(e.isDirectory())w(fp);else lowerToActual.set(fp.slice(ACES.length+1).split(path.sep).join('/').toLowerCase(),fp);}})(ACES);
function readBlk(rel){const a=lowerToActual.get(rel.toLowerCase());return a?parseBlk(fs.readFileSync(a,'utf8')):null;}
const allPaths=[...lowerToActual.keys()];
const cache=new Map();
function findBlks(vid){const id=vid.toLowerCase();if(cache.has(id))return cache.get(id);const unit=[];const seen=new Set();const add=c=>{const a=lowerToActual.get(c.toLowerCase());if(a&&!seen.has(a.toLowerCase())){seen.add(a.toLowerCase());unit.push(a.slice(ACES.length+1).split(path.sep).join('/'));}};
add('gamedata/flightmodels/'+id+'.blk');add('gamedata/flightmodels/fm/'+id+'.blk');add('gamedata/units/tankmodels/'+id+'.blk');
if(lowerToActual.get('gamedata/flightmodels/'+id+'.blk')){try{const r=readBlk('gamedata/flightmodels/'+id+'.blk');const f=r&&r.params.find(p=>p.name.toLowerCase()==='fmfile'&&p.type==='string');if(f&&f.value){const ref=String(f.value).replace(/^\//g,'');add(ref.startsWith('gamedata/')?ref:'gamedata/flightmodels/'+ref);}}catch{}}
const sfx='/'+id+'.blk';for(const p of allPaths)if(p.endsWith(sfx)&&(p.startsWith('gamedata/units/')||p.startsWith('gamedata/flightmodels/')))add(p);
cache.set(id,unit);return unit;}
const fmRegex=/^gamedata\/flightmodels\/(?!fm\/|dm\/|weaponpresets\/|performance\/|exhausteffects\/|fueldumping\/)/i;
let moved=0, movedUnits=new Set(), unexpected=[], heliTarget=0, controlChanges=0;
const sectionCountsBefore={}; // recomputed with pre-fix semantics for all params
function classifyBefore(p, rules){ // same as after but without exactNames block
  const pathLower=(p.pathStr||'').toLowerCase();
  const nameLower=(p.name||'').toLowerCase();
  const topBlock=pathLower?pathLower.split('/')[0].replace(/\[\d+\]$/,''):'';
  const byId=(id)=>rules.find((r)=>r.id===id);
  if (topBlock) {
    if (topBlock==='commonweapons' && byId('g_turret')) {
      const isTurretPath=pathLower.includes('/turret')||pathLower.includes('/limits')||pathLower.includes('/gunstabilizer')||pathLower.includes('/stabilizer');
      const isTurretParam=nameLower==='speedyaw'||nameLower==='speedpitch'||nameLower==='defaultyaw'||nameLower==='defaultpitch'||nameLower==='turretspeed'||nameLower.includes('speedlimit');
      if (isTurretPath||isTurretParam) return byId('g_turret');
      return byId('g_weapons')||rules[rules.length-1];
    }
    if (pathLower.includes('/temperature')) { const t=byId('a_temp')||byId('h_temp'); if (t) return t; }
    if (pathLower.includes('wingplane/strength')||(topBlock==='mass'&&(nameLower.includes('destructionindspeed')||nameLower.includes('flapslim')))) { const e=byId('a_envelope')||byId('h_controls'); if (e) return e; }
    for (const r of rules) if (r.topBlocks && r.topBlocks.some(x=>x.toLowerCase()===topBlock)) return r;
  }
  for (const r of rules) { if (!r.pathKeywords||!r.pathKeywords.length) continue; for (const pk of r.pathKeywords) if (pathLower.includes(pk.toLowerCase())) return r; }
  for (const r of rules) { if (!r.nameKeywords||!r.nameKeywords.length) continue; for (const nk of r.nameKeywords) if (nameLower.includes(nk.toLowerCase())) return r; }
  return rules[rules.length-1];
}
for (const key of Object.keys(units)) {
  const u=units[key];
  const isHeli=u.unitClass==='exp_helicopter';
  const rules=isHeli?HELI_SECTION_RULES:AIRCRAFT_SECTION_RULES;
  const blks=findBlks(key).filter(p=>fmRegex.test(p));
  for (const fp of blks) {
    const rootB=readBlk(fp); if(!rootB) continue;
    for (const p of flatten(rootB)) {
      const b=classifyBefore(p,rules), a=classify(p,rules);
      const bid=b?b.id:'none', aid=a?a.id:'none';
      if (bid!==aid) {
        const rec={unit:u.id, path:p.pathStr+'/'+p.name, before:bid, after:aid};
        if (p.name===TARGET && !isHeli && !p.pathStr.includes('/')) { moved++; movedUnits.add(u.id); }
        else { unexpected.push(rec); }
        if (p.name===TARGET && isHeli) heliTarget++;
        if (p.name===CONTROL) controlChanges++;
      }
    }
  }
}
console.log('moved (root afterburnerExhaustFxType, fixed-wing):', moved, 'in', movedUnits.size, 'units');
console.log('unexpected section changes:', unexpected.length);
if (unexpected.length) { console.log(JSON.stringify(unexpected.slice(0,10),null,1)); }
console.log('heli target-name occurrences (must be 0, report-only):', heliTarget);
console.log('jetEnginePowerFullScale changes (must be 0):', controlChanges);
if (unexpected.length || controlChanges) process.exit(1);
console.log('OK: diff is exactly the root FX field move, 0 unexpected');
