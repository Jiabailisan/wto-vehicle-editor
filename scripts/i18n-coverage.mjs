#!/usr/bin/env node
/**
 * Deterministic i18n coverage measurement for the fixed sample set below.
 * Rows = every parameter occurrence; contexts = unique pathStr+name.
 * The sample list is frozen so a coverage number cannot be improved by swapping files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

export const COVERAGE_SAMPLES = {
  ground: { kind: 'aces', files: [
    'gamedata/units/tankmodels/jp_type_10.blk', 'gamedata/units/tankmodels/germ_leopard_2a8.blk',
    'gamedata/units/tankmodels/ussr_t_90m_2020.blk', 'gamedata/units/tankmodels/us_m1a2_abrams.blk',
    'gamedata/units/tankmodels/cn_ztz_99a.blk', 'gamedata/units/tankmodels/sw_strv_122b_plss.blk',
    'gamedata/units/tankmodels/fr_amx_30_b2.blk', 'gamedata/units/tankmodels/il_merkava_mk_4m.blk',
    'gamedata/units/tankmodels/jp_type_90.blk', 'gamedata/units/tankmodels/germ_pzkpfw_iv_ausf_g.blk',
    'gamedata/units/tankmodels/ussr_is_7.blk', 'gamedata/units/tankmodels/us_m18_hellcat.blk',
    'gamedata/units/tankmodels/cn_ztz_96a.blk', 'gamedata/units/tankmodels/jp_type_16_mod.blk',
    'gamedata/units/tankmodels/ussr_is_3.blk', 'gamedata/units/tankmodels/uk_centurion_mk_3.blk',
    'gamedata/units/tankmodels/us_hstv_l.blk', 'gamedata/units/tankmodels/it_palmaria.blk',
    'gamedata/units/tankmodels/sw_cv_9030_fin.blk', 'gamedata/units/tankmodels/ussr_object_292.blk',
  ] },
  aircraft: { kind: 'aces', files: [
    'gamedata/flightmodels/f_2a.blk', 'gamedata/flightmodels/su_30mkm.blk',
    'gamedata/flightmodels/f_15e.blk', 'gamedata/flightmodels/f_16a_block_10.blk',
    'gamedata/flightmodels/su_27sm.blk', 'gamedata/flightmodels/j_10a.blk',
    'gamedata/flightmodels/ef_2000_typhoon_aesa.blk', 'gamedata/flightmodels/saab_j35a.blk',
    'gamedata/flightmodels/f-4m_fgr2.blk', 'gamedata/flightmodels/swordfish_mk1.blk',
    'gamedata/flightmodels/fm/f_2a.blk', 'gamedata/flightmodels/fm/su_30mkm.blk',
    'gamedata/flightmodels/fm/f_15e.blk', 'gamedata/flightmodels/fm/f_16a_block_10.blk',
    'gamedata/flightmodels/fm/su_27sm.blk', 'gamedata/flightmodels/fm/j_10a.blk',
    'gamedata/flightmodels/fm/ef_2000_typhoon_aesa.blk', 'gamedata/flightmodels/fm/saab_j35a.blk',
    'gamedata/flightmodels/fm/f-4m_fgr2.blk', 'gamedata/flightmodels/fm/swordfish_mk1.blk',
  ] },
  helicopter: { kind: 'aces', files: [
    'gamedata/flightmodels/ah_64d.blk', 'gamedata/flightmodels/ah_1f.blk',
    'gamedata/flightmodels/ka_52.blk', 'gamedata/flightmodels/mi_28n.blk',
    'gamedata/flightmodels/mi_24v.blk', 'gamedata/flightmodels/a_129_a.blk',
    'gamedata/flightmodels/ah_64e_indonesia.blk', 'gamedata/flightmodels/ka_50.blk',
    'gamedata/flightmodels/z_10me.blk', 'gamedata/flightmodels/mi_35m.blk',
    'gamedata/flightmodels/fm/ah_64d.blk', 'gamedata/flightmodels/fm/ah_1f.blk',
    'gamedata/flightmodels/fm/ka_52.blk', 'gamedata/flightmodels/fm/mi_28n.blk',
    'gamedata/flightmodels/fm/mi_24v.blk', 'gamedata/flightmodels/fm/a_129_a.blk',
    'gamedata/flightmodels/fm/ah_64e.blk', 'gamedata/flightmodels/fm/ka_50.blk',
    'gamedata/flightmodels/fm/z_10me.blk', 'gamedata/flightmodels/fm/mi_35m.blk',
  ] },
  naval: { kind: 'aces', files: [
    'gamedata/units/ships/jp_battleship_yamato.blk', 'gamedata/units/ships/us_destroyer_fletcher.blk',
    'gamedata/units/ships/cn_destroyer_type052d.blk', 'gamedata/units/ships/germ_cruiser_admiral_hipper.blk',
    'gamedata/units/ships/ussr_battleship_marat.blk', 'gamedata/units/ships/jp_cruiser_mogami.blk',
    'gamedata/units/ships/us_battleship_arizona_1931.blk', 'gamedata/units/ships/germ_battleship_bismarck.blk',
    'gamedata/units/ships/cn_frigate_type054a.blk', 'gamedata/units/ships/it_cruiser_bolzano.blk',
    'gamedata/units/ships/fr_destroyer_le_fantasque_class_le_malin.blk', 'gamedata/units/ships/it_destroyer_soldati_serie1_camicianera.blk',
    'gamedata/units/ships/jp_destroyer_yugumo.blk', 'gamedata/units/ships/us_cruiser_brooklyn_class_brooklyn.blk',
    'gamedata/units/ships/ussr_cruiser_chapayev.blk', 'gamedata/units/ships/uk_battleship_lion_class.blk',
    'gamedata/units/ships/jp_battleship_hyuga.blk', 'gamedata/units/ships/us_battleship_north_carolina_class.blk',
    'gamedata/units/ships/fr_cruiser_emile_bertin.blk', 'gamedata/units/ships/it_battleship_conte_di_cavour.blk',
  ] },
  weapon: { kind: 'aces', files: [
    'gamedata/weapons/groundmodels_weapons/100mm_2a48_user_cannon.blk',
    'gamedata/weapons/groundmodels_weapons/100mm_2a70_bmd_user_cannon.blk',
    'gamedata/weapons/groundmodels_weapons/100mm_2a70_bmp_autoloader_user_cannon.blk',
    'gamedata/weapons/groundmodels_weapons/100mm_2a70_user_cannon.blk',
    'gamedata/weapons/rocketguns/130mm_9m120_rocket_launcher.blk',
    'gamedata/weapons/rocketguns/178mm_agm114f_rocket_launcher.blk',
    'gamedata/weapons/rocketguns/ar_aspid_1057.blk',
    'gamedata/weapons/rocketguns/ar_pampero.blk',
    'gamedata/weapons/bombguns/ar_bk_br_125kg.blk',
    'gamedata/weapons/bombguns/ar_bk_br_130kg.blk',
    'gamedata/weapons/bombguns/ar_bk_br_250kg.blk',
    'gamedata/weapons/bombguns/ar_bk_br_500kg.blk',
    'gamedata/weapons/torpedoes/de_450_torpedo_1a1.blk',
    'gamedata/weapons/torpedoes/de_450_torpedo_f5b.blk',
    'gamedata/weapons/torpedoes/de_450mm_c06d_torpedo.blk',
    'gamedata/weapons/human_weapons/ab_46.blk', 'gamedata/weapons/human_weapons/ak_12.blk',
    'gamedata/weapons/human_weapons/ak_15.blk', 'gamedata/weapons/cannon2a42.blk',
    'gamedata/weapons/cannon404_modele50.blk',
  ] },
  sensor: { kind: 'aces', files: [
    'gamedata/sensors/an_aps_54a.blk', 'gamedata/sensors/bl_carapace.blk',
    'gamedata/sensors/cn_antelope_ads_track.blk', 'gamedata/sensors/cn_clc_1_search.blk',
    'gamedata/sensors/cn_fk_2000_search.blk', 'gamedata/sensors/cn_fk_2000_track.blk',
    'gamedata/sensors/cn_helicopter_z_rwr.blk', 'gamedata/sensors/cn_helicopter_z_lws.blk',
    'gamedata/sensors/cn_hq_11_search.blk', 'gamedata/sensors/jp_j_apg_2.blk',
    'gamedata/sensors/naval/de_fumo_21.blk', 'gamedata/sensors/naval/de_fumo_22.blk',
    'gamedata/sensors/naval/de_fumo_24_25.blk', 'gamedata/sensors/naval/de_fumo_26.blk',
    'gamedata/sensors/naval/de_fumo_27.blk', 'gamedata/sensors/naval/de_fumo_33.blk',
    'gamedata/sensors/naval/de_fumo_61.blk', 'gamedata/sensors/naval/de_fumo_63.blk',
    'gamedata/sensors/naval/jp_type_22.blk', 'gamedata/sensors/naval/cn_hljp_345_ai.blk',
  ] },  global: { kind: 'pack', files: [
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/explosive.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/damage_system.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/armor_classes.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/secondary_shatter_presets.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet_of_ground.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/ricochet_of_water.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/slope_effect.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/bomb.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/damage_model/damage_types.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/gameparams.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/fireparams.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/damagemodel.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/damagemodelparts.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/car_common.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/car_params.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/tires.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/physmat.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/materials.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/overheat.blk' },
    { pack: 'aces.vromfs.bin', path: 'gamedata/flightmodels/dm/overheat_supersonic.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/gameplay.blk' },
    { pack: 'aces.vromfs.bin', path: 'config/explmat.blk' },
    { pack: 'char.vromfs.bin', path: 'config/crew_skills.blk' },
    { pack: 'char.vromfs.bin', path: 'config/warpoints.blk' },
    { pack: 'char.vromfs.bin', path: 'config/modifications.blk' },
    { pack: 'char.vromfs.bin', path: 'config/rank.blk' },
    { pack: 'char.vromfs.bin', path: 'config/pve_awards.blk' },
    { pack: 'char.vromfs.bin', path: 'config/bots.blk' },
    { pack: 'char.vromfs.bin', path: 'config/game_settings.blk' },
  ] },
  wpcost: { kind: 'wpcost', ids: [
    'us_m2a4', 'ussr_t_34_1942', 'germ_beutepanzer_mk_iv', 'jp_type_10', 'cn_ztz_99a',
    'sw_strv_122b_plss', 'fr_amx_30_b2', 'il_merkava_mk_4m', 'uk_centurion_mk_3', 'us_hstv_l',
    'f_2a', 'su_30mkm', 'f_15e', 'f_16a_block_10', 'j_10a',
    'ah_64d', 'ka_52', 'mi_28n', 'jp_battleship_yamato', 'us_destroyer_fletcher',
  ] },
  infantry_unit: { kind: 'aces', files: [
    'gamedata/units/humans/ab_46.blk', 'gamedata/units/humans/ak_74m.blk', 'gamedata/units/humans/asm_val.blk',
    'gamedata/units/humans/fn_scar.blk', 'gamedata/units/humans/m16a4.blk', 'gamedata/units/humans/m24.blk',
    'gamedata/units/humans/m249_para.blk', 'gamedata/units/humans/m4a1.blk', 'gamedata/units/humans/pp_19_bizon.blk',
    'gamedata/units/humans/rpk_74m.blk', 'gamedata/units/humans/sig_xm5.blk', 'gamedata/units/humans/svd_m.blk',
    'gamedata/units/humans/us_m16_ar.blk', 'gamedata/units/humans/us_m16a2_ar.blk', 'gamedata/units/humans/us_m16a4_standard.blk',
    'gamedata/units/humans/us_m1903a4_springfield.blk', 'gamedata/units/humans/us_m1918a2_browning_lmg.blk',
    'gamedata/units/humans/us_m1919a6_browning_mg.blk', 'gamedata/units/humans/us_m1_carbine.blk',
    'gamedata/units/humans/mosin_m44.blk',
  ] },
};

export const INFANTRY_WEAPON_SAMPLE = {
  templateFiles: ['templates/inf/weapons.blk'],
  units: [
    'ab_46', 'ak_74m', 'asm_val', 'fn_scar', 'm16a4',
    'm24', 'm249_para', 'm4a1', 'pp_19_bizon', 'rpk_74m',
    'sig_xm5', 'svd_m', 'us_m16_ar', 'us_m16a2_ar', 'us_m16a4_standard',
    'us_m1903a4_springfield', 'us_m1918a2_browning_lmg', 'us_m1919a6_browning_mg', 'us_m1_carbine', 'mosin_m44',
  ],
};
const GENERIC_ZH = /^(费用类参数|倍率\/系数类参数|性能类参数|防护\/耐久类参数|概率类参数|角度\/限位类参数|多值列表参数|多维向量\/区间参数|文本配置项|数值参数|布尔开关项)：/;
// Every remaining generic branch of the panel fallbacks (web/app.js describeParam / describeParamEn /
// describeGlobalFamily). They carry a path suffix ("... under <block>") or a name-keyword guess, so
// the anchored patterns above missed them and counted them as dedicated text. Tightening this only
// moves rows from "dedicated" to "fallback"; it never changes the sample or the denominators.
const GENERIC_ZH_MORE = /^(布尔开关|时间类参数|维修\/损管类参数)：|^绑定 3D 模型或内构毁伤节点名，通常保持默认|^引用游戏内置预设、路径或类型标识|^按字段名推断为|^全局配置块字段（/;
const GENERIC_EN_MORE = /^(3D model or damage-model node binding|Duration \/ timing parameter|Economy cost parameter|Field repair \/ damage-control parameter|Multiplier \/ scaling coefficient|Performance parameter|Protection \/ durability parameter|Probability \/ weight parameter|Angle \/ arc limit parameter|Multi-value list|Global config block field named by)\b|(boolean toggle|asset path, preset, or identifier|vector\/range parameter|numeric parameter)( under [^;]*?)?( \(true = enabled, false = disabled\))?\.?$/;
const GENERIC_EN = /(boolean toggle|asset path, preset, or identifier|Duration \/ timing parameter|Multiplier \/ scaling coefficient|Performance parameter|Protection \/ durability parameter|Probability \/ weight parameter|Angle \/ arc limit parameter|Multi-value list|vector\/range parameter|numeric parameter)\.?$/;
const UNCONFIRMED = /(待实机确认|待确认|待实机验证|实机验证|由游戏内核决定|由引擎决定|引擎内部值|由引擎解释|未见客户端调用点|未公开|engine-side|engine decides|engine value|engine interprets|verify in game|not visible in client|unverified|unconfirmed)/i;
// Automatic-purpose description rate (自动专用描述率) and needs-review rate (需复核率) — a TEXT
// heuristic, NOT an evidence audit. A bare-convention unit (m/s/kg/°/…) is not purpose-clear from
// the text alone, so it counts toward purpose coverage but NOT toward the automatic-purpose
// description rate; a concrete data anchor (an explicit example or a tied value) or a unit-free
// structural definition does. Everything else is 需复核 (needs review). Real per-field evidence
// (consumer/source file:line + purpose/unit bools) lives in the independent ledger:
// server/i18n/evidence-ledger.ts — a field is confirmed there, never merely by lacking a unit word.
const UNIT_RE = /[（(]\s*(?:m|s|sec|kg|mm|cm|km|G|N|dB|m²|m2|kg\/m³|kt|kts|rad|°|deg|°\/s|deg\/s|m\/s|km\/h|发\/秒|次\/秒|秒|米|度|弧度|倍|点|pt|pts|points?)\s*[)）]/;
const ANCHOR_RE = /(e\.g\.|例如|例如|\b如\b|typically|约|\s=\s|\b\d+(?:\.\d+)?\s*(?:mm|cm|m|kg|kt|G|N|dB)\b)/;

// Data identifiers (template names, resource paths, ids, dynamic keyed blocks) are not user
// parameters. They are counted separately and kept in the full denominator, never mixed into the
// parameter coverage that the 98% target applies to.
const DATA_ID_NAMES = new Set([
  'ecstemplate', 'unit__classname', 'unit_crew__template', 'inventoryitemecstemplate',
  'reqmodification', 'prevmodification', 'tutorialmission', 'tutorialmissionweapon',
  'image', 'icon', 'customclassico', 'customimage', 'customtooltipimage', 'supportunitclass',
  'supportunittag', 'offscheckrightnode', 'helmetprotectiontemplate', 'bodyprotectiontemplate',
  'commonskinpreset', 'armordefaultlangid', 'armordefaulticon', 'model', 'stat_name', 'selweaponvar',
  'commonweaponimage', 'weaponupgrade1', 'weaponupgrade2', 'weaponupgrade3', 'country',
  'blk', 'path', 'name',
]);
const DATA_ID_PATHS = /(sum_weapons|bannedweaponpreset|dependentweaponpreset|gun_mods__slots|inventory__itemcreatetemplates|human_equipment__weartemplates|weaponpresets?|custom_presets|weaponslot\[\d+\]\/weaponpreset)/i;

export const ENUM_PARAM_NAMES = new Set([
  'subclass', 'modclass', 'unitclass', 'unitmovetype', 'spawntype',
  'atgmvisibilitytype', 'aamguidancetype', 'guidedbombvisibilitytype', 'visibilitytype',
]);

export function isDataParam(p) {
  const n = String(p.name || '').toLowerCase();
  if (ENUM_PARAM_NAMES.has(n)) return false;
  if (n === 'weaponmask') return false;
  if (DATA_ID_NAMES.has(n)) return true;
  return DATA_ID_PATHS.test(String(p.pathStr || ''));
}
function bucket(label, effect, lang) {
  const generic = lang === 'zh' ? GENERIC_ZH : GENERIC_EN;
  const more = lang === 'zh' ? GENERIC_ZH_MORE : GENERIC_EN_MORE;
  // A name-keyword guess restated with the field name embedded is still a guess, not a dedicated description.
  const guess = lang === 'zh' ? null : /: global [^;]+ config item; the engine interprets the exact value\.?$|^Global config block field \(/;
  if (generic.test(effect) || generic.test(label) || more.test(effect) || (guess && guess.test(effect))) return 'fallback';
  // An effect that only repeats the label plus a generic parenthetical (e.g. "X（根配置参数；引擎内部值）。")
  // explains nothing, so it is not a dedicated description either.
  const core = String(effect || '').trim().replace(/[。.]$/, '').replace(/\s*[（(][^（()）]*[)）]$/, '').replace(/[。.]$/, '').trim();
  if (core && core === String(label || '').trim()) return 'fallback';
  const text = label + ' ' + effect;
  if (UNCONFIRMED.test(text)) return 'unconfirmed'; // engine-internal value / explicitly pending
  if (ANCHOR_RE.test(text)) return 'exact'; // concrete data anchor ties value+unit
  if (UNIT_RE.test(text)) return 'unconfirmed'; // bare-convention unit: purpose yes, strict no
  return 'exact'; // unit-free structural / physical definition
}

function makeAcc() {
  return { rows: 0, rowsExact: 0, rowsFallback: 0, rowsUnconfirmed: 0, rowsData: 0, rowsParam: 0, rowsParamExact: 0, rowsParamFallback: 0, rowsParamUnconfirmed: 0, contexts: new Map(), names: new Map(), namesParam: new Map(), files: 0 };
}

function addParams(acc, params, domain, describe) {
  if (!params || params.length === 0) return;
  acc.files++;
  for (const p of params) {
    acc.rows++;
    const d = describe(p, domain);
    const b = bucket(d.zh, d.effect, describe.lang);
    const isData = isDataParam(p);
    if (b === 'exact') acc.rowsExact++; else if (b === 'fallback') acc.rowsFallback++; else acc.rowsUnconfirmed++;
    if (isData) acc.rowsData++;
    else {
      acc.rowsParam++;
      if (b === 'exact') acc.rowsParamExact++; else if (b === 'fallback') acc.rowsParamFallback++; else acc.rowsParamUnconfirmed++;
    }
    const key = String(p.pathStr || '').toLowerCase() + '|' + String(p.name || '').toLowerCase();
    let c = acc.contexts.get(key);
    if (!c) { c = { name: p.name, path: p.pathStr || '', bucket: b, zh: d.zh, effect: d.effect, count: 0, data: isData }; acc.contexts.set(key, c); }
    c.count++;
    const nl = String(p.name || '').toLowerCase();
    let ns = acc.names.get(nl);
    if (!ns) { ns = { total: 0, exact: 0 }; acc.names.set(nl, ns); }
    ns.total++;
    if (b === 'exact') ns.exact++;
    if (!isData) {
      let ps = acc.namesParam.get(nl);
      if (!ps) { ps = { total: 0, exact: 0 }; acc.namesParam.set(nl, ps); }
      ps.total++;
      if (b === 'exact') ps.exact++;
      if (b === 'unconfirmed') ps.unconfirmed = (ps.unconfirmed || 0) + 1;
    }
  }
}

export async function measureCoverage(insp, describe, samples = COVERAGE_SAMPLES) {
  const out = {};
  for (const [domain, sample] of Object.entries(samples)) {
    const acc = makeAcc();
    if (sample.kind === 'aces') {
      for (const f of sample.files) {
        const res = insp.inspectAcesBlk(f);
        if (!res.ok) throw new Error('coverage sample missing: ' + f + ' (' + res.error + ')');
        addParams(acc, res.params, domain, describe);
      }
    } else if (sample.kind === 'pack') {
      for (const s of sample.files) {
        const res = insp.inspectPackBlk(s.pack, s.path);
        if (!res.ok) throw new Error('coverage sample missing: ' + s.pack + ':' + s.path + ' (' + res.error + ')');
        addParams(acc, res.params, domain, describe);
      }
    } else if (sample.kind === 'wpcost') {
      for (const id of sample.ids) {
        const res = insp.inspectWpcostVehicle(id);
        if (!res.ok) throw new Error('wpcost sample missing: ' + id);
        addParams(acc, res.params, domain, describe);
      }
    }
    out[domain] = finish(acc);
  }
  const iw = makeAcc();
  for (const f of INFANTRY_WEAPON_SAMPLE.templateFiles) {
    const res = insp.inspectAcesBlk(f);
    if (!res.ok) throw new Error('coverage sample missing: ' + f);
    addParams(iw, res.params, 'infantry_weapon', describe);
  }
  const indexMod = await import(path.join(rootDir, 'server/index.ts'));
  for (const id of INFANTRY_WEAPON_SAMPLE.units) {
    const res = insp.resolveInfantryWeapon(id);
    if (!res.ok) continue;
    const gun = insp.inspectTemplateBlock(res.gunTemplateFile, res.gunTemplate);
    addParams(iw, indexMod.filterInfantryGunParams(gun.params), 'infantry_weapon', describe);
    if (res.bulletBlk) {
      const bullet = insp.inspectAcesBlk(res.bulletBlk);
      if (bullet.ok) addParams(iw, indexMod.filterInfantryBulletParams(bullet.params), 'infantry_weapon', describe);
    }
  }
  out.infantry_weapon = finish(iw);
  return out;
}

function finish(acc) {
  const all = [...acc.contexts.values()];
  const data = all.filter((v) => v.data);
  const params = all.filter((v) => !v.data);
  const buckets = { exact: 0, fallback: 0, unconfirmed: 0 };
  for (const v of params) buckets[v.bucket]++;
  const total = params.length;
  const fullBuckets = { exact: 0, fallback: 0, unconfirmed: 0 };
  for (const v of all) fullBuckets[v.bucket]++;
  const nameTotal = acc.namesParam.size;
  const nameExact = [...acc.namesParam.values()].filter((n) => n.exact === n.total).length;
  const namePurpose = [...acc.namesParam.values()].filter((n) => n.exact + (n.unconfirmed || 0) === n.total).length;
  const pct = (n, t) => t > 0 ? +(n / t * 100).toFixed(2) : 0;
  return {
    files: acc.files,
    rows: acc.rows,
    rowsExact: acc.rowsExact,
    rowsFallback: acc.rowsFallback,
    rowsUnconfirmed: acc.rowsUnconfirmed,
    rowsData: acc.rowsData,
    rowsParam: acc.rowsParam,
    rowsParamExact: acc.rowsParamExact,
    rowsPct: pct(acc.rowsParamExact, acc.rowsParam),
    // Option-2 acceptance (user choice): a parameter row passes when it has a dedicated
    // description, i.e. it is not the generic fallback. Strict exact/unconfirmed stay reported.
    rowsParamFallback: acc.rowsParamFallback,
    rowsParamUnconfirmed: acc.rowsParamUnconfirmed,
    rowsPurposePct: pct(acc.rowsParam - acc.rowsParamFallback, acc.rowsParam),
    rowsFullPct: pct(acc.rowsExact, acc.rows),
    contexts: all.length,
    dataContexts: data.length,
    params: total,
    names: nameTotal,
    namesExact: nameExact,
    namesPct: pct(nameExact, nameTotal),
    exact: buckets.exact,
    fallback: buckets.fallback,
    unconfirmed: buckets.unconfirmed,
    exactPct: pct(buckets.exact, total),
    purpose: buckets.exact + buckets.unconfirmed,
    purposePct: pct(buckets.exact + buckets.unconfirmed, total),
    namesPurpose: namePurpose,
    namesPurposePct: pct(namePurpose, nameTotal),
    fallbackPct: pct(buckets.fallback, total),
    unconfirmedPct: pct(buckets.unconfirmed, total),
    fullExactPct: pct(fullBuckets.exact, all.length),
    fallbackContexts: params.filter((v) => v.bucket === 'fallback').sort((a, b) => b.count - a.count).map((v) => ({ name: v.name, path: v.path, zh: v.zh, effect: v.effect, count: v.count })),
    unconfirmedContexts: params.filter((v) => v.bucket === 'unconfirmed').sort((a, b) => b.count - a.count).map((v) => ({ name: v.name, path: v.path, zh: v.zh, count: v.count })),
    dataNames: [...new Set(data.map((v) => v.name))],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const gameFolder = process.argv[2];
  if (!gameFolder) {
    console.error('usage: node scripts/i18n-coverage.mjs <gameFolder> [--json out.json]');
    process.exit(2);
  }
  const htmlMod = await import(path.join(rootDir, 'server/panel-html.ts'));
  const inspMod = await import(path.join(rootDir, 'server/blk-inspector.ts'));
  const i18nJs = htmlMod.renderPanelI18nJs();
  const appJs = htmlMod.renderPanelAppJs();
  const describeEnd = appJs.indexOf('function detectVehicleDomain');
  const build = (lg) => {
    const fn = new Function(i18nJs + '\nlet lang = ' + JSON.stringify(lg) + ';\n' + appJs.slice(0, describeEnd) + '\nreturn { describeParam };')();
    fn.describeParam.lang = lg;
    return fn.describeParam;
  };
  const insp = new inspMod.VehicleBlkInspector(gameFolder);
  const result = { zh: await measureCoverage(insp, build('zh')), en: await measureCoverage(insp, build('en')) };
  const outIdx = process.argv.indexOf('--json');
  if (outIdx > 0 && process.argv[outIdx + 1]) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(result, null, 2));
  for (const lang of ['zh', 'en']) {
    console.log('== ' + lang + ' ==');
    for (const [d, r] of Object.entries(result[lang])) {
      console.log(d.padEnd(16) + ' rows ' + String(r.rowsPct).padStart(6) + '% (' + r.rowsParamExact + '/' + r.rowsParam + ')  names ' + String(r.namesPct).padStart(6) + '% (' + r.namesExact + '/' + r.names + ')  params ' + String(r.exactPct).padStart(6) + '% (' + r.exact + '/' + r.params + ')  data ' + String(r.dataContexts).padStart(4) + '  full ' + String(r.fullExactPct).padStart(6) + '%');
    }
  }
}
