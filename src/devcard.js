/*
 * Sweet Home — device cards: which Home Assistant devices are appliances (a fridge, a dishwasher, a kettle…) and what each
 * of their entities is for: the state, the program, the time left, temperatures, start / stop, options, what needs care.
 * Pure (unit-tested); panels/device.js draws it.
 *
 * Every integration names its entities its own way, but Home Assistant keeps a key for each (`translation_key`) that stays
 * the same in every language; those of Samsung SmartThings, Home Connect (Bosch, Siemens, Neff, Gaggenau…), LG ThinQ, Miele,
 * Electrolux / AEG, Whirlpool, VeSync (Cosori), Liebherr, La Marzocco, Midea, Tuya and Matter are known here. Integrations
 * without keys (Xiaomi, Haier hOn, GE Home…) are read from the entity's own id and what it measures.
 */
import { stageOf, stateWord } from './appliances.js';
import { fireState, isFireplace } from './fireplace.js';
import { GADGETS, bedState, gadgetState } from './gadgets.js';
import { inChannel, caughtUp } from './relay.js';

// kind: [name, icon]
export const DEV_KINDS = {
  fridge: ['Refrigerator', 'mdi:fridge-outline'], freezer: ['Freezer', 'mdi:snowflake'], wine: ['Wine cooler', 'mdi:glass-wine'],
  dishwasher: ['Dishwasher', 'mdi:dishwasher'], washer: ['Washing machine', 'mdi:washing-machine'], dryer: ['Dryer', 'mdi:tumble-dryer'], washdry: ['Washer dryer', 'mdi:washing-machine'],
  oven: ['Oven / range', 'mdi:stove'], microwave: ['Microwave', 'mdi:microwave'], cooktop: ['Cooktop', 'mdi:gas-burner'], hood: ['Extractor hood', 'mdi:fan-chevron-up'],
  airfryer: ['Air fryer', 'mdi:toaster-oven'], cooker: ['Multicooker', 'mdi:pot-steam-outline'], coffee: ['Coffee machine', 'mdi:coffee-maker-outline'], kettle: ['Kettle', 'mdi:kettle-outline'],
  vacuum: ['Robot vacuum', 'mdi:robot-vacuum'], purifier: ['Air purifier', 'mdi:air-purifier'], humidifier: ['Humidifier', 'mdi:air-humidifier'], dehumidifier: ['Dehumidifier', 'mdi:air-humidifier-off'],
  fireplace: ['Fireplace', 'mdi:fireplace'],
  radiator: ['Radiator', 'mdi:radiator'], thermostat: ['Thermostat', 'mdi:thermostat'], speaker: ['Speaker', 'mdi:speaker'], extractor: ['Extractor fan', 'mdi:fan-chevron-up'], ventilation: ['Ventilation unit', 'mdi:hvac'],
  pedestal: ['Pedestal fan', 'mdi:fan'], wallfan: ['Wall fan', 'mdi:fan'], desk: ['Standing desk', 'mdi:desk'], pc: ['PC', 'mdi:desktop-tower-monitor'], minipc: ['Mini PC', 'mdi:server'], printer: ['3D printer', 'mdi:printer-3d'], aquarium: ['Aquarium', 'mdi:fishbowl'],
  bed: ['Bed', 'mdi:bed'],
};
// the kinds only a piece on the plan makes (gadgets.js): no device is taken for one by itself
export const ONLY_PIECE = [...GADGETS.filter(k => !['purifier', 'humidifier', 'dehumidifier'].includes(k)), 'bed'];
export const COLD = ['fridge', 'freezer', 'wine'];
export const HOT = ['oven', 'microwave', 'cooktop', 'airfryer', 'cooker'];
// their own temperature, humidity and fan say nothing about the room's air (a purifier's or a humidifier's do)
export const CLOSED = Object.keys(DEV_KINDS).filter(k => !['vacuum', 'purifier', 'humidifier', 'dehumidifier', ...ONLY_PIECE].includes(k));
// a tap on the row's button turns these on and off; the others open their card for that
export const QUICK = ['vacuum', 'purifier', 'humidifier', 'dehumidifier'];
// the kinds a 3D piece can stand for (its type first)
export const PIECE_KINDS = { fridge: ['fridge'], freezer: ['freezer'], dishwasher: ['dishwasher'], washer: ['washer', 'washdry'], dryer: ['dryer'], oven: ['oven'], cooktop: ['cooktop'], hood: ['hood'], airfryer: ['airfryer'], coffee: ['coffee'], kettle: ['kettle'], vacuum: ['vacuum'], fireplace: ['fireplace'],
  purifier: ['purifier'], humidifier: ['humidifier'], dehumidifier: ['dehumidifier'], ...Object.fromEntries(ONLY_PIECE.map(k => [k, [k]])) };

const BADV = ['unavailable', 'unknown', 'none', 'None', '', null, undefined];
const dom = id => String(id).split('.')[0];
const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '');
export const devName = d => d?.name_by_user || d?.name || '';
const isNum = v => v !== '' && v != null && !isNaN(Number(v));
const unitOf = st => String(st?.attributes?.unit_of_measurement || '').trim();
const isTemp = st => /^°?[CF]$/.test(unitOf(st)) || st?.attributes?.device_class === 'temperature';

/* ---------------- which entities belong to a device ---------------- */
// a child device (Home Assistant's `parent_device_id`: one compartment, one channel) is a part of its parent
export function rootOf(devs, d) { const seen = new Set(); while (d && devs?.[d]?.parent_device_id && devs[devs[d].parent_device_id] && !seen.has(d)) { seen.add(d); d = devs[d].parent_device_id; } return d; }
// device id → its entities (its parts' too), without the hidden ones
export function deviceIndex(H) {
  const out = new Map();
  for (const [id, e] of Object.entries(H.entities || {})) {
    if (!e?.device_id || e.hidden) continue;
    const r = rootOf(H.devices, e.device_id); (out.get(r) || out.set(r, []).get(r)).push(id);
  }
  return out;
}
// the start all of a device's entity ids share (sensor.xiaomi_cn_123_maf65_status, …_left_time → xiaomi_cn_123_maf65)
const SHARED = new WeakMap();
function prefixOf(H, dev) {
  if (!H.entities || !dev) return '';
  let m = SHARED.get(H.entities);
  if (!m) {
    SHARED.set(H.entities, m = new Map());
    const by = new Map(); for (const [id, e] of Object.entries(H.entities)) if (e?.device_id) (by.get(e.device_id) || by.set(e.device_id, []).get(e.device_id)).push(id.split('.')[1].split('_'));
    for (const [d, l] of by) { let n = l.length > 1 ? Math.min(...l.map(w => w.length)) : 0, i = 0; while (i < n && l.every(w => w[i] === l[0][i])) i++; m.set(d, l[0].slice(0, i).join('_')); }
  }
  return m.get(dev) || '';
}
// what an entity is called inside its device: the integration's key for it, else its id without the device's name
export function keyOf(H, id) {
  const e = H.entities?.[id]; if (e?.translation_key) return e.translation_key;
  const o = String(id).split('.')[1] || '', d = H.devices?.[e?.device_id];
  for (const n of [d?.name, d?.name_by_user].map(slug)) { const i = n ? `_${o}_`.indexOf(`_${n}_`) : -1; if (i >= 0) return o.slice(i + n.length + 1); }
  const p = prefixOf(H, e?.device_id); return p ? o.slice(p.length + 1) : o;
}

/* ---------------- what each entity is for ---------------- */
// a part of a bigger appliance (the second cavity, an upper washer, one basket): shown with the rest, never as the main reading
const PART = /_(cavity_0?1|for_location|basket(_\d+)?|lower|upper|zone_\d)$|^(bottomoven|upperoven|extracavity|washer_sub|hobzone\d*|icemaker|sub(?!_cycle))_/;
// which part, and the key without it: some ovens, ranges and air fryers have nothing but parts
const SIDES = [[/^(upperoven|upper_oven|oven_upper)_(?=.)/, 'upper'], [/^(bottomoven|lower_oven|oven_lower)_(?=.)/, 'lower'], [/_upper$/, 'upper'], [/_lower$/, 'lower'], [/_for_location$/, '#'], [/_basket$/, '#']];
const sideOf = k => { const s = SIDES.find(([re]) => re.test(k)); return s ? [s[1], k.replace(s[0], '')] : null; };
// which of the parts that share a key an entity is (1, 2…): its place among them in the registry, whatever some of them say now
const NTH = new WeakMap();
function nthOf(H, id) {
  let m = H.entities && NTH.get(H.entities);
  if (!m) { m = new Map(); const n = {}; for (const [i, e] of Object.entries(H.entities || {})) if (SIDES.some(([re, s]) => s === '#' && re.test(e?.translation_key || ''))) { const k = `${e.device_id} ${dom(i)}.${e.translation_key}`; m.set(i, n[k] = (n[k] || 0) + 1); } if (H.entities) NTH.set(H.entities, m); }
  return m.get(id) || 0;
}
// GE Home puts the appliance before every key (laundry_machine_state, dishwasher_time_remaining, microwave_state_status)
const plain = (H, id) => { const k = keyOf(H, id); return H.entities?.[id]?.platform === 'ge_home' ? k.replace(/^(laundry|dishwasher|microwave_state|microwave)_(?=.)/, '') : k; };
// Haier hOn says what an appliance does as a number: sensor key → number → stage
const HON = { wash_mode: 'off idle run pause wait wait error done run run', dishwasher_mode: 'off idle run wait wait idle error done', tumbledryer_mode: 'off idle run pause wait wait error done' };
const honStage = (H, id) => { const w = HON[H.entities?.[id]?.translation_key], v = H.states?.[id]?.state; return w && isNum(v) ? w.split(' ')[Number(v)] || null : null; };
const stageAt = (H, id) => honStage(H, id) || stageOf(H.states[id].state);
// [role, domains, test(key, state, device class)] : the first that fits
const time = st => st?.attributes?.device_class === 'timestamp';
const RULES = [
  ['doors', ['binary_sensor'], (k, st, dc) => (['door', 'opening'].includes(dc) || /(^|_)door(_state|_status|_open)?$/.test(k)) && !/alarm|lock|warn|overtime|assist/.test(k)],
  ['doors', ['sensor'], k => /(^|_)door(_state|_status)?$/.test(k)],
  ['remoteOn', ['binary_sensor'], k => /^(sub_)?(remote_control|remote_start|mobile_start|remote_control_enabled|remote_enabled|remote_start_enable|remote_status)(_for_location)?$/.test(k)],
  ['status', ['sensor'], k => k in HON],
  ['status', ['sensor'], (k, st) => !isNum(st?.state) && /^(operation_state|operating_mode|operational_state|appliance_state|current_state|status|state|run_state|machine_status|machine_state|cycle_state|running_state|device_status|work_status|working_status|cook_status|cooking_status|washer_state|dryer_state|oven_state|cooktop_operating_state|(dishwasher|washer|dryer|oven)_machine_state)$/.test(k)],
  ['phase', ['sensor'], k => /^(wash|tumbledryer)_program_phase$/.test(k)], // (Haier hOn: numbers, worded by Home Assistant)
  ['phase', ['sensor'], (k, st) => !isNum(st?.state) && /^(.*_job_state|program_phase|cycle_phase|current_phase|wash_progress|sub_cycle|phase|(dishwasher_)?sub_cycle)$/.test(k)],
  ['finish', ['sensor'], (k, st) => time(st) && /time_remaining$|remaining_time$|finish|completion|complete|(^|_)end(_time|_at)?$|cook_end|estimated_end|ready_time|countdown_end|end_time/.test(k)],
  ['progress', ['sensor'], (k, st) => unitOf(st) === '%' && /(^|_)progress$/.test(k)],
  ['remain', ['sensor'], (k, st) => !time(st) && /^(.*_)?(remain|remaining|remain_time|remaining_time|time_remaining|time_left|left_time|remaining_program_time|cook_time_remaining)$/.test(k) && !/delay|filter|battery|days|life|brush|mop|sensor|descal|clean|maintenance|warranty/.test(k) && !/^(%|d|kWh|L|l)$/.test(unitOf(st))],
  ['elapsed', ['sensor'], (k, st) => !time(st) && /^(elapsed_time|time_elapsed|running|running_time|run_time)$/.test(k)],
  ['total', ['sensor'], (k, st) => !time(st) && /^(total|total_time|initial_time|cook_set_time|program_duration)$/.test(k)],
  ['op', ['select'], (k, st) => /^(operating_state|operation_mode|operation)$/.test(k) && (st?.attributes?.options || []).some(o => /^(run|start)$/i.test(o))],
  ['programs', ['select', 'input_select'], k => /(^|_)(selected_program|program|programs|washing_course|course|cycle|recipe|cook_mode|cooking_mode|cooktop_mode)$|^mode$/.test(k) && k !== 'active_program'],
  ['program', ['sensor', 'select'], (k, st) => !isNum(st?.state) && /^(programs_(dw|wm|wd|td|ov|ih)|active_program|program_id|program|program_name|current_dish_washing_course|current_course|course|cycle_name|cycle|cooking_mode|oven_mode|cook_mode|oven_cook_mode|wash_program|dry_program|washer_mode|dryer_mode|recipe|recipe_name)$/.test(k)],
  ['start', ['button'], k => /^(start|start_program|start_cooking|start_cycle|appliance_start|oven_start|begin)$/.test(k)],
  ['pause', ['button'], k => /^(pause|pause_program|pause_cooking|pause_cycle)$/.test(k)],
  ['resume', ['button'], k => /^(resume|resume_program|resume_cooking|resume_cycle)$/.test(k)],
  ['stop', ['button'], k => /^(stop|stop_program|stop_cooking|oven_stop|cancel|abort|stop_cycle|cancel_and_drain)$/.test(k)],
  ['main', ['vacuum', 'humidifier', 'water_heater', 'fan'], () => true],
  ['climate', ['climate'], () => true],
  ['lights', ['light'], () => true],
  ['temps', ['sensor'], (k, st) => isTemp(st) && !/calibration|offset|compensat|cpu|chip|board|coil|condenser|evaporator|compressor|discharge/.test(k)],
  ['targets', ['number', 'input_number'], (k, st) => isTemp(st) && !/calibration|offset|compensat|alarm|hyster|max|min/.test(k)],
  ['targets', ['select'], k => /^(refrigerator_temperature_level|temperature_level|cooktop_temperature_level)$/.test(k)],
  ['power', ['switch', 'input_boolean'], k => /^(|power|switch|main|start|on|on_off|operation_power|power_switch|outlet|relay|socket)$/.test(k)],
];
const ORDER = { status: ['operating_mode', 'operation_state', 'operational_state', 'appliance_state', 'current_state', 'status'], programs: ['selected_program'], program: ['active_program', 'program_id'] };
const roleOfKey = (H, id, k, may = () => true) => { const st = H.states[id], d = dom(id), hit = RULES.find(([role, ds, ok]) => ds.includes(d) && ok(k, st, st.attributes?.device_class) && may(role)); return hit ? hit[0] : 'rest'; };
// An appliance that says what it does only part by part (two ovens, two baskets): the part that is busy speaks for it, with its own program,
// time left and buttons; the other one's stay with the rest. Parts that share one key (`…_basket` twice) are told apart by their order (`nthOf`).
function leadPart(H, ids, R) {
  const parts = new Map();
  for (const id of ids) {
    const s = H.states?.[id] && sideOf(plain(H, id)); if (!s) continue;
    const p = s[0] === '#' ? '#' + nthOf(H, id) : s[0]; (parts.get(p) || parts.set(p, []).get(p)).push([id, s[1]]);
  }
  const rank = ['error', 'action', 'run', 'pause', 'wait', 'done'], best = [...parts].sort((a, b) => (b[0] === 'upper') - (a[0] === 'upper')).map(([, l]) => { const s = l.find(([id, k]) => roleOfKey(H, id, k) === 'status'); return s && { l, r: rank.indexOf(stageAt(H, s[0])) }; }).filter(Boolean)
    .sort((a, b) => (a.r < 0 ? 9 : a.r) - (b.r < 0 ? 9 : b.r))[0];
  for (const [id, k] of best?.l.reverse() || []) { for (const l of Object.values(R)) if (l.includes(id)) l.splice(l.indexOf(id), 1); R[roleOfKey(H, id, k)].unshift(id); }
}
export function rolesOf(H, ids) {
  const R = { doors: [], remoteOn: [], status: [], phase: [], finish: [], progress: [], remain: [], elapsed: [], total: [], programs: [], program: [], start: [], pause: [], resume: [], stop: [], op: [], main: [], climate: [], lights: [], temps: [], targets: [], power: [], rest: [] };
  for (const id of ids) {
    const st = H.states?.[id]; if (!st) continue;
    const k = plain(H, id), part = PART.test(k);
    R[roleOfKey(H, id, k, r => !part || ['doors', 'temps', 'targets', 'lights'].includes(r))].push(id);
  }
  if (!R.status.length && !R.phase.length && !R.main.length) leadPart(H, ids, R);
  // the food's own thermometer, and a second cavity's, come after the appliance's temperature
  const late = id => { const k = keyOf(H, id); return /(^|_)(core|probe|food|meat)(_|$)/.test(k) ? 2 : /_cavity_0?1$/.test(k) ? 1 : 0; };
  R.temps.sort((a, b) => late(a) - late(b));
  for (const [role, keys] of Object.entries(ORDER)) R[role].sort((a, b) => { const i = x => { const n = keys.indexOf(keyOf(H, x)); return n < 0 ? 99 : n; }; return i(a) - i(b); });
  return R;
}

// a fireplace's entities as src/fireplace.js reads them, and the fire they describe
export const fireList = (H, ids) => ids.filter(id => H.states?.[id]).map(id => ({ id, d: dom(id), k: keyOf(H, id), st: H.states[id], plat: H.entities?.[id]?.platform, dev: H.entities?.[id]?.device_id }));
const item = (H, id) => ({ id, dev: H.entities?.[id]?.device_id, name: H.states?.[id]?.attributes?.friendly_name }); // for relay.js

/* ---------------- what kind of appliance a device is ---------------- */
// by its name or model (English, French, Arabic, German, Spanish, Italian, Dutch): the more exact word first
const NAMES = [
  ['fireplace', /fire ?place|gas fire\b|chemin[eé]e|\bkamin(ofen)?\b|chimenea|caminetto|(gas|elektrische )haard|open haard|\bhaard\b|lareira|[sş][oö]mine|(pellet|wood|log)[- ]?(stove|burner|ofen)|po[eê]le [aà] (bois|granul|pellet)|stufa a (pellet|legna)|estufa de (pellets?|leña)|شومينيه|مدفأة (حطب|غاز)|موقد (حطب|نار)/],
  ['dishwasher', /dish ?washer|lave[- ]?vaisselle|geschirrsp|sp[uü]lmaschine|lavavajillas|lavastoviglie|vaatwasser|غسالة (ال)?(صحون|أطباق|اطباق|مواعين)|جلاية/],
  ['washdry', /washer[- ]?dryer|wash ?dry|waschtrockner|lavante[- ]?s[eé]chante|lavasciuga|غسالة ونشافة/],
  ['dryer', /tumble|dryer|s[eè]che[- ]?linge|w[aä]schetrockner|secadora|asciugatrice|droger|نشافة|مجفف(ة)?/],
  ['washer', /washing machine|washer|lave[- ]?linge|waschmaschine|lavadora|lavatrice|wasmachine|غسالة/],
  ['microwave', /micro[- ]?wave|micro[- ]?ondes|mikrowelle|microondas|magnetron|ميكروويف|مايكرويف/],
  ['airfryer', /air ?fryer|airfryer|chef ?maker|friteuse|hei(ss|ß)luftfritteuse|freidora|friggitrice|قلاية/],
  ['hood', /(range|cooker|kitchen|extractor)[- ]?hood|\bhood\b|hotte|dunstabzug|campana extractora|\bcappa\b|afzuigkap|شفاط/],
  ['wine', /wine|cave [aà] vin|weinschrank|vinoteca|cantinetta/],
  ['fridge', /fridge|refrigerat|r[eé]frig[eé]rateur|frigo|k[uü]hl(schrank|[- ]?gefrier)|nevera|frigor[ií]fico|koelkast|ثلاجة|براد(?!ة| ?شاي)/],
  ['freezer', /freezer|cong[eé]lateur|gefrier(schrank|truhe)|congelador|congelatore|vriezer|فريزر|مجمد/],
  ['cooktop', /cook ?top|\bhob\b|plaque (de cuisson|[aà] induction)|table de cuisson|induction hob|kochfeld|placa de (inducci|cocina)|vitrocer|piano cottura|kookplaat/],
  ['oven', /\boven\b|\bstove\b|\b(gas|electric|induction|cooking) range\b|^ range $|\(range\)|backofen|\bhorno\b|\bforno\b|فرن|طباخ/],
  ['coffee', /coffee|espresso|\bcaf[eé](ti[eè]re)?\b|kaffee|cafetera|macchina (da|del) caff|koffie|قهوة|اسبريسو|إسبريسو/],
  ['kettle', /kettle|bouilloire|wasserkocher|hervidor|bollitore|waterkoker|غلاية/],
  ['cooker', /multi[- ]?cooker|cook ?processor|rice cooker|pressure cooker|slow cooker|cooking pot|cuiseur|multicuiseur|طنجرة/],
  ['dehumidifier', /dehumidif|d[eé]shumidif|entfeuchter|مزيل رطوبة/],
  ['humidifier', /humidif|luftbefeuchter|مرطب/],
  ['purifier', /purif|air ?cleaner|luftreiniger|منقي|تنقية/],
];
export const nameKind = s => { const t = ` ${String(s || '').toLowerCase().replace(/[_.]+/g, ' ')} `; return (NAMES.find(([, re]) => re.test(t)) || [null])[0]; };
// by its entities' keys: [kind, test]
const KEYS = [
  ['washdry', /^programs_wd$/], ['dishwasher', /dish_?wash|dishcare|(^|_)rinse_refill$|brilliance_dry/], ['coffee', /coffee|espresso|bean_(amount|container)|backflush|brew_active|milk_(counter|tank)/],
  ['kettle', /kettle|temperature_after_boiling|quick_heat_temperature/],
  ['washer', /^washer_(?!fluid)|laundry_care_washer|laundry_washer|spin_(level|speed)$|^wash_(program|mode)$|whirlpool_tank/], ['dryer', /^dryer_|laundry_care_dryer|laundry_dryer|^tumbledryer_|drying_target|^dry_program$/],
  ['airfryer', /cook_set_temp|air_?fryer|_basket$/],
  ['oven', /^oven_|oven_(program|temperature)|cooking_oven|current_cavity|cavity_light|bottomoven|upperoven/],
  ['cooktop', /^cooktop_|hobzone|^plate(_\d+)?$/],
  ['hood', /^hood_|venting_level|intensive_level|grease_filter|cooking_hood/],
  ['fridge', /fridge|refrigerat|^cooler_(temp|door)|power_cool|super_?cool|chiller/], ['freezer', /freezer|super_?freez|super_frost|rapid_freeze|power_freeze/],
];
// integrations whose status sensors are an appliance's, whatever it says now
const BRANDS = ['smartthings', 'home_connect', 'home_connect_alt', 'lg_thinq', 'smartthinq_sensors', 'miele', 'electrolux', 'electrolux_status', 'whirlpool', 'vesync', 'liebherr', 'lamarzocco', 'midea', 'midea_ac_lan', 'xiaomi_miot', 'hon', 'ge_home', 'smeg', 'candy', 'hoover', 'dreame_vacuum', 'cosori'];
const isBox = H => id => { const a = H.states[id].attributes || {}; return a.run_state !== undefined || a.remain_time !== undefined; };
const FAMILY = [['oven', 'microwave', 'airfryer', 'cooktop', 'hood', 'cooker'], ['fridge', 'freezer', 'wine'], ['washer', 'dryer', 'washdry']];
// The kind of one device, or null. A plug, a contact sensor or a thermometer named "Fridge" is not an appliance: a name counts
// only when the device also says what it does (a state, a program, the time left…) or can be set.
export function kindOf(H, dev, ids) {
  const D = H.devices?.[dev] || {}, seen = ids.filter(id => H.states?.[id]); if (!seen.length) return null;
  if (seen.some(id => dom(id) === 'vacuum')) return 'vacuum';
  const called = nameKind(devName(D)) || nameKind(D.name) || nameKind(D.model) || nameKind(prefixOf(H, dev));
  if (isFireplace(fireList(H, seen), called === 'fireplace')) return 'fireplace';
  const R = rolesOf(H, seen), keys = seen.map(id => keyOf(H, id)).filter(k => k !== 'fridge_freezer_mode'); // (Miele: on a lone freezer too)
  // Home Connect's programs carry the appliance in their name (dishcare_dishwasher_program_…)
  for (const id of R.programs.concat(seen.filter(i => keyOf(H, i) === 'active_program'))) keys.push(String((H.states[id].attributes?.options || [])[0] || ''));
  const has = k => KEYS.find(x => x[0] === k)[1], hit = k => keys.some(x => has(k).test(x));
  const brand = id => BRANDS.includes(H.entities[id]?.platform), known = R.status.some(id => stageAt(H, id) || (H.states[id].attributes?.options || []).some(stageOf) || brand(id) || /^(operation|appliance|machine|run_state|cook)|_state$/.test(H.entities[id]?.translation_key || '')) || seen.some(isBox(H));
  const says = known || (COLD.includes(called) && R.temps.some(brand)) || seen.some(id => /^kettle_|temperature_after_boiling|quick_heat_temperature/.test(H.entities[id]?.translation_key || '')) || [R.phase, R.finish, R.remain, R.progress, R.targets, R.op, R.programs.filter(id => keyOf(H, id) !== 'mode'), R.program].some(l => l.length);
  let sig = null;
  if (says || R.doors.length > 1 || R.main.length || R.climate.length || keys.some(k => /power_cool|power_freeze|super_?(cool|frost|freez)|express_fridge/.test(k))) {
    sig = (KEYS.find(([k]) => hit(k)) || [null])[0];
    if (sig === 'washer' && hit('dryer') && keys.some(k => /^dryer_(machine|job)_state$|washer_dryer/.test(k))) sig = 'washdry';
  }
  // a name: not for an air conditioner or a thermostat ("Wine room"); a fan may be a hood, a water heater a kettle
  const word = called === 'fireplace' ? null : called;
  const named = says && !R.climate.length ? word : R.main.some(id => (dom(id) === 'fan' && ['hood', 'purifier'].includes(word)) || (dom(id) === 'water_heater' && ['kettle', 'oven'].includes(word))) ? word : null;
  const hum = seen.find(id => dom(id) === 'humidifier'), airy = ['humidifier', 'dehumidifier', 'purifier'];
  if (named && !airy.includes(named) && (!sig || FAMILY.some(f => f.includes(sig) && f.includes(named)))) return named;
  if (sig) return sig;
  if (hum && !R.climate.length) return H.states[hum].attributes?.device_class === 'dehumidifier' || word === 'dehumidifier' ? 'dehumidifier' : 'humidifier';
  if (seen.some(id => dom(id) === 'fan') && (word === 'purifier' || keys.some(k => /filter_life|filter_lifetime|hepa|pm_?2_?5|purif/.test(k)))) return 'purifier';
  return airy.includes(word) && R.main.length && !R.climate.length ? word : null;
}
// every appliance: [{ device, kind, ids }]. `area` (a function: entity id → its area) keeps those of one area.
export function appliancesIn(H, idx = deviceIndex(H)) {
  const out = [];
  for (const [device, ids] of idx) {
    const kind = H.devices?.[device] && kindOf(H, device, ids); if (!kind) continue;
    const e = ids.map(id => H.entities[id]?.area_id).filter(Boolean);
    out.push({ device, kind, ids, area: H.devices[device].area_id || (e.length && e.every(a => a === e[0]) ? e[0] : null) });
  }
  return out;
}
// the entities a 3D piece follows when none was picked: what it is doing, and its doors
export function pieceLinks(H, a) {
  if (a.kind === 'fireplace') { const F = fireState(fireList(H, a.ids)).R, m = F.power || F.flame || F.climate || F.lit || F.status || F.height; if (m) return [m.id]; }
  const R = rolesOf(H, a.ids);
  const cold = COLD.includes(a.kind), lead = cold ? [] : [R.status, R.main, a.ids.filter(id => H.states?.[id] && isBox(H)(id)), R.phase, R.power].find(l => l.length) || [];
  const l = [...new Set([lead[0], ...R.doors, ...(a.kind === 'hood' ? R.lights.slice(0, 1) : [])].filter(Boolean))];
  return l.length ? l : [[...R.temps, ...R.climate, ...R.targets, ...a.ids.filter(id => H.states?.[id])][0]].filter(Boolean);
}
// a device's outlets: its switches, lights and covers that are not one of its settings
const SETTING = /led|indicator|child_?lock|lock|backlight/;
const outlets = (H, di) => di.filter(x => ['switch', 'light', 'cover'].includes(dom(x)) && !SETTING.test(keyOf(H, x))).length;

/* ---------------- names given on this dashboard ---------------- */
const CONTROL = ['switch', 'input_boolean', 'light', 'fan', 'climate', 'media_player', 'humidifier', 'water_heater', 'vacuum', 'lawn_mower', 'cover', 'valve'];
// The entity that stands for a row, so that naming it names the row: what switches a plug or one channel of a relay (`linked`: the piece's
// entities); of a whole device, the entity Home Assistant names like the device, else the one that says what it is doing. null: none does
// (a fridge: its doors are parts of it; a bed with a sensor on each side). `S`: the states with Home Assistant's own names.
export function standsFor(H, a, linked = [], S = H.states) {
  const l = linked.filter(id => H.states?.[id]), mine = l.find(id => CONTROL.includes(dom(id))) || l[0] || null;
  if (a.kind === 'bed') return l.length === 1 ? l[0] : null;
  if (!a.device) return mine;
  const n = devName(H.devices?.[a.device]), same = n && a.ids.find(id => S?.[id]?.attributes?.friendly_name === n); if (same) return same;
  return COLD.includes(a.kind) ? null : (GADGETS.includes(a.kind) && mine) || pieceLinks(H, a)[0] || null;
}
// { device id: name }: the devices named here, on their own id (a room's rename sheet), on the entity that stands for them, or on their
// battery sensor (the Devices panel). A channel of a relay names itself, not the relay. `names`: names.js.
export function deviceNames(H, names, S = H.states) {
  const out = {}, rank = {}, put = (d, v, r) => { if (v && !(rank[d] >= r)) { out[d] = v; rank[d] = r; } }; let idx = null;
  for (const [id, v] of Object.entries(names || {})) {
    if (H.devices?.[id]) { put(id, v, 4); continue; }
    const own = H.entities?.[id]?.device_id, D = own && H.devices?.[own], at = S?.[id]?.attributes; if (!D || !at) continue;
    const dev = rootOf(H.devices, own), ids = (idx ||= deviceIndex(H)).get(dev) || [], kind = kindOf(H, dev, ids);
    if (at.device_class === 'battery') put(own, v.replace(/\s*battery( level)?$/i, '').trim(), 1);
    else if (at.friendly_name === devName(D) && (kind || own !== dev || !['switch', 'light', 'cover'].includes(dom(id)) || outlets(H, ids) < 2)) put(own, v, 3);
    if (kind && standsFor(H, { kind, device: dev, ids }, [], S) === id) put(dev, v, 2);
  }
  return out;
}
// What one piece's card shows. Its entities' own appliance (`device`) when one is recognised; else just the entities, with the
// power and energy of a plug (a kettle on a smart plug): of a relay with several channels, those of the linked one only (relay.js).
export function pieceDevice(H, type, ids, idx = deviceIndex(H)) {
  const own = ids.filter(id => H.states?.[id]), kinds = PIECE_KINDS[type] || [], found = [];
  let all = [...own]; if (type === 'bed') return { device: null, kind: 'bed', ids: all }; // (a presence sensor's other rooms are not the bed's)
  // a gadget (gadgets.js) takes the whole device of what it is linked to, unless that is one of several outlets, fans, zones of it
  const gadget = GADGETS.includes(type), only = (id, di) => ['climate', 'media_player', 'fan', 'switch', 'light', 'cover'].includes(dom(id)) && di.filter(x => dom(x) === dom(id) && !/led|indicator|child_?lock|lock|backlight/.test(keyOf(H, x))).length > 1;
  const reads = (di, dc) => di.filter(x => dom(x) === 'sensor' && H.states[x]?.attributes?.device_class === dc);
  for (const id of own) {
    const e = H.entities?.[id], dev = e?.device_id && rootOf(H.devices, e.device_id); if (!dev || found.some(f => f.device === dev)) continue;
    const di = idx.get(dev) || [], relay = dom(id) === 'switch' || e.platform === 'switch_as_x', W = reads(di, 'power'), J = reads(di, 'energy');
    const channels = relay && W.length > 1 && (J.length > 1 || outlets(H, di) > 1); // this switch is one of its channels
    const k = kindOf(H, dev, di) || (channels ? null : type === 'fireplace' && isFireplace(fireList(H, di), true) ? type : gadget && !only(id, di) ? type : null); found.push({ device: dev, kind: k });
    if (k) { all.push(...di); continue; }
    if (W.length < 2 && dom(id) === 'switch' && outlets(H, di) === 1) all.push(...W, ...J);
    else if (relay) for (const l of [W, J]) all.push(...inChannel(item(H, id), l.map(x => item(H, x))).map(x => x.id));
  }
  const best = found.find(f => kinds.includes(f.kind)) || found.find(f => f.kind) || null;
  return { device: best?.device || null, kind: kinds.length ? (best && kinds.includes(best.kind) ? best.kind : kinds[0]) : best?.kind || null, ids: [...new Set(all)] };
}

/* ---------------- what it is doing ---------------- */
// minutes, from a duration sensor in any unit, or a text such as "1:05" (hours and minutes) or "0:42:00"
export function toMinutes(st) {
  const v = st?.state; if (BADV.includes(v)) return null;
  const m = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(String(v).trim());
  if (m) return Number(m[1]) * 60 + Number(m[2]) + (m[3] ? Number(m[3]) / 60 : 0);
  if (!isNum(v)) return null;
  const u = unitOf(st).toLowerCase(), k = /^(s|sec|secs|seconds?)$/.test(u) ? 1 / 60 : /^(h|hr|hrs|hours?)$/.test(u) ? 60 : /^(ms)$/.test(u) ? 1 / 60000 : 1;
  return Number(v) * k;
}
const zoneOf = k => (/freez|frost/.test(k) ? 'freezer' : /cooler|fridge|refrigerat/.test(k) ? 'fridge' : /cool_select|flex/.test(k) ? 'flex' : /chiller_left|left_chiller/.test(k) ? 'chiller_left' : /chiller_right|right_chiller/.test(k) ? 'chiller_right' : /chiller/.test(k) ? 'chiller' : /wine/.test(k) ? 'wine' : /_cavity_0?1$/.test(k) ? 'zone_2' : { upper: 'top_zone', lower: 'bottom_zone' }[sideOf(k)?.[0]] || (/(top|middle|bottom)_zone/.exec(k) || /zone_[123]/.exec(k) || [''])[0]);
// Compartments that share one key (Matter, LG, an air fryer's two baskets): told apart by the words of the entity's id, a fridge's by what
// is set to freeze, else by their order. → entity id: its compartment
function twinZones(H, ids, kind) {
  const out = {}, by = new Map();
  for (const id of ids) { const k = `${dom(id)}.${keyOf(H, id)}`; if (!zoneOf(keyOf(H, id))) (by.get(k) || by.set(k, []).get(k)).push(id); }
  for (const l of by.values()) {
    if (l.length < 2) continue;
    const words = l.map(id => { const o = id.split('.')[1], w = /(^|_)(top|upper)(_|$)/.test(o) ? 'top_zone' : /(^|_)(bottom|lower)(_|$)/.test(o) ? 'bottom_zone' : /(^|_)middle(_|$)/.test(o) ? 'middle_zone' : ''; return w || zoneOf(o.slice(prefixOf(H, H.entities[id]?.device_id).length)); });
    const ice = id => { const s = H.states[id], top = Number(s.attributes?.max ?? s.state); return isNum(s.state) && top <= (/F/.test(unitOf(s)) ? 20 : -5); };
    const cold = COLD.includes(kind) && l.filter(ice).length === 1 && l.length === 2;
    l.forEach((id, i) => { out[id] = new Set(words).size === l.length && words.every(Boolean) ? words[i] : cold ? (ice(id) ? 'freezer' : 'fridge') : `zone_${Math.min(3, nthOf(H, id) || i + 1)}`; });
  }
  return out;
}
const isTarget = k => /target|setpoint|set_temp|setting_temp/.test(k);
// entities that ask for something: [id, level] with 'bad' (stops it working) or 'warn'
const ALERT = /alarm|failure|fault|(^|_)error$|blockage|blocked|(^|_)full$|empty|lack|shortage|overdue|should_be|nearly|refill|water_lacks|reminder|overtime|door_warn|leak|(^|_)no_water$|descaling_in|calc_n_clean_in|salt_low|rinse_aid$|filter_status|dirty|water_tank$/;
const NOT_ALERT = /alarm_clock|child_lock|threshold|sensitivity|network|radio|config/;
function alertOf(H, id) {
  const st = H.states[id], d = dom(id), k = keyOf(H, id), v = stateWord(st.state), dc = st.attributes?.device_class;
  if (NOT_ALERT.test(k)) return null;
  const bad = /alarm|failure|fault|error|blockage|blocked|lack$|leak|overdue/.test(k) && !/nearly|reminder/.test(k);
  if (d === 'binary_sensor') return v === 'on' && (dc === 'problem' || ALERT.test(k)) ? (bad || (dc === 'problem' && !ALERT.test(k)) ? 'bad' : 'warn') : null;
  if (d !== 'sensor') return null;
  if (ALERT.test(k) && v === 'present') return bad ? 'bad' : 'warn'; // Home Connect's events: present until confirmed on the appliance
  if (/^(operational_error|error)$/.test(k) && !isNum(st.state) && !['no_error', 'none', 'ok', 'normal', 'no', 'unknown', 'unavailable', ''].includes(v)) return 'bad';
  if (/filter/.test(k) && /remain|life/.test(k) && unitOf(st) === '%' && isNum(st.state) && Number(st.state) <= 10) return 'warn';
  if (/^filter_state/.test(k) && ['buy', 'change', 'clean'].includes(v)) return 'warn';
  return null;
}
const isAlertKey = (H, id) => { const k = keyOf(H, id), d = dom(id); return ['binary_sensor', 'sensor'].includes(d) && !NOT_ALERT.test(k) && ALERT.test(k) && !isNum(H.states[id].state); };
const USAGE_DC = ['energy', 'power', 'water', 'volume', 'gas', 'weight'], USAGE = /counter|count$|_made$|_done$|consumption|usage|forecast|cycles?$|energy|water_(used|total)/;
const CARE = /filter|descal|clean|salt|rinse_aid|rinse_level|softening|detergent|dust|brush|mop|water_level|water_tank|tank|twin_dos|i_dos|battery/;
const SKIP = ['event', 'update', 'calendar', 'image', 'camera', 'notify', 'todo', 'conversation', 'scene', 'remote', 'device_tracker', 'media_player', 'tts', 'stt', 'assist_satellite'];

const BOT = { cleaning: 'run', returning: 'run', paused: 'pause', error: 'error', docked: 'idle', idle: 'idle' }; // (a robot's status sensor has a word for every step; the vacuum itself says what they amount to)
const ZONES = ['fridge', 'chiller', 'flex', 'top_zone', 'middle_zone', 'bottom_zone', 'zone_1', 'zone_2', 'zone_3', 'freezer'];
// Everything a card needs, from its entities now. `now` in ms.
export function readDevice(H, { ids, kind = null, f = null }, now = Date.now()) {
  const own = ONLY_PIECE.includes(kind); if (own) return readGadget(H, { ids, kind, f }, now);
  const S = H.states || {}, live = ids.filter(id => S[id] && !SKIP.includes(dom(id))), up = live.filter(id => !BADV.includes(S[id].state) || (['button', 'input_button', 'select'].includes(dom(id)) && S[id].state === 'unknown')); // never pressed, or nothing picked: still usable
  const offline = live.length > 0 && !up.some(id => S[id].state !== 'unknown') || (() => { const c = live.filter(id => !['button', 'light', 'switch'].includes(dom(id))); return c.length > 1 && c.every(id => S[id].state === 'unavailable'); })();
  const R = rolesOf(H, up), first = l => l[0] || null, st = id => S[id];
  const out = { kind, offline, R, stage: null, word: null, phase: null, program: null, left: null, end: null, progress: null, temps: [], lead: null, alerts: [], options: [], buttons: [], usage: [], care: [], more: [], ctl: {}, F: null, G: GADGETS.includes(kind) ? gadgetState(kind, fireList(H, ids), f || {}, now) : null };
  // integrations that keep it all in one entity's attributes (LG through HACS): run_state, current_course, remain_time, door_open
  const box = up.find(id => S[id].attributes?.run_state !== undefined || S[id].attributes?.remain_time !== undefined), A = box ? S[box].attributes : {};

  /* the state: the status word, sharpened by the phase; else the thing itself (a plug, a kettle, a hood's fan) */
  if (['humidifier', 'dehumidifier'].includes(kind)) R.main.sort((a, b) => (dom(b) === 'humidifier') - (dom(a) === 'humidifier')); // (its fan is a setting of it)
  const bot = up.find(id => dom(id) === 'vacuum'), word = first(R.status), phase = R.phase.find(id => !['none', 'normal', 'no'].includes(stateWord(S[id].state))) || null;
  let stage = word ? (bot && BOT[stateWord(S[bot].state)]) || stageAt(H, word) || (stateWord(S[word].state) === 'on' ? 'on' : null) : null, src = word;
  const ph = phase && stageOf(S[phase].state);
  if ((!stage || stage === 'run') && ph && ['run', 'done', 'wait', 'pause'].includes(ph) && (!word || ph !== 'wait' || stage !== 'run')) { if (!word || ph !== 'run') stage = ph; }
  if (stage === 'idle' && ph === 'done') stage = 'done'; // stopped, its last phase says finished
  if (box && (!stage || !word)) { stage = stageOf(A.run_state) || (S[box].state === 'on' ? 'run' : S[box].state === 'off' ? 'off' : stage); src = null; out.word = A.run_state && !BADV.includes(A.run_state) && String(A.run_state) !== '-' ? { text: String(A.run_state) } : null; }
  if (!word && phase && stage) src = phase;
  if (!stage && !word) {
    const m = first(R.main) || first(R.power), W = up.filter(id => dom(id) === 'sensor' && S[id].attributes?.device_class === 'power' && isNum(S[id].state));
    const p = m && W.length > 1 ? inChannel(item(H, m), W.map(id => item(H, id)))[0]?.id : W[0]; // several channels: only the one of its own switch
    if (m) {
      const v = stateWord(S[m].state), d = dom(m); src = m;
      if (d === 'vacuum') stage = BOT[v] || null;
      else if (['off', 'idle'].includes(v)) stage = 'off';
      else {
        stage = 'on';
        if (p && d === 'switch') { const w = Number(S[p].state) * (unitOf(S[p]) === 'kW' ? 1000 : 1); stage = w > 5 ? 'run' : caughtUp(S[m], S[p], now) ? 'idle' : 'on'; } // a plug left on: is it really working?
      }
    } else if (p) { // on a plug: its power says whether it works, its switch whether it can (a reading left from before says nothing)
      const w = Number(S[p].state) * (unitOf(S[p]) === 'kW' ? 1000 : 1), sw = ['switch', 'input_boolean'].includes(dom(ids[0])) && !SETTING.test(keyOf(H, ids[0])) && ['on', 'off'].includes(S[ids[0]]?.state) ? ids[0] : null;
      stage = sw && S[sw].state === 'off' ? 'off' : w > 5 ? 'run' : sw && !caughtUp(S[sw], S[p], now) ? 'on' : 'idle';
    }
  }
  const act = (['on', 'idle'].includes(stage) || (!stage && !word)) && up.find(id => dom(id) === 'binary_sensor' && (S[id].attributes?.device_class === 'running' || /is_brewing$/.test(keyOf(H, id))) && S[id].state === 'on');
  if (act) { stage = 'run'; src = act; } // a coffee machine, brewing now
  // cold appliances are always on: a state of theirs is worth words only when something is wrong
  if (COLD.includes(kind) && !['error', 'action'].includes(stage)) { stage = null; src = null; out.word = null; }
  out.stage = stage; if (src && !out.word) out.word = { id: src };
  // a fireplace: what its flame, light, embers… are set to (fireplace.js); its own words for burning, lighting up
  const F = kind === 'fireplace' ? out.F = fireState(fireList(H, live), now) : null;
  if (F) {
    out.stage = stage = F.on ? 'run' : 'off'; src = null; out.word = F.on ? { text: F.phase === 'lighting' ? 'Lighting up' : F.phase === 'dying' ? 'Dying down' : 'Burning' } : null;
    R.programs.splice(0).forEach(id => out.options.push(id)); R.program = []; R.temps = R.temps.filter(id => /^(room_|current_|ambient_)?temperature$/.test(keyOf(H, id)));
  }
  const busy = ['run', 'pause', 'wait', 'action', 'error'].includes(stage);
  const step = phase || R.status.find(id => id !== word && plain(H, id) === 'cycle_state'); // (GE: the cycle's step has a sensor of its own)
  if (step && ['run', 'pause'].includes(stage) && step !== src) out.phase = step;

  /* the program, and how long is left */
  const dash = x => BADV.includes(x) || ['-', 'none', 'off', 'no_program'].includes(stateWord(x));
  const prog = R.program.find(id => !dash(S[id].state)) || R.programs.find(id => !dash(S[id].state)) || null;
  if (COLD.includes(kind)) R.programs.splice(0).forEach(id => out.options.push(id)); // a fridge's mode is a setting, not a program
  out.program = COLD.includes(kind) ? null : prog ? { id: prog } : !dash(A.current_course) ? { text: String(A.current_course) } : null;
  if (busy) {
    const mins = R.remain.map(id => toMinutes(S[id])).find(x => x != null) ?? toMinutes({ state: A.remain_time, attributes: {} });
    const end = R.finish.map(id => Date.parse(S[id].state)).find(x => !isNaN(x) && x > now && x - now < 48 * 36e5) ?? null;
    if (mins != null && mins > 0) { out.left = Math.max(1, Math.round(mins)); out.end = stage === 'pause' ? null : now + mins * 6e4; }
    else if (end) { out.left = Math.max(1, Math.round((end - now) / 6e4)); out.end = stage === 'pause' ? null : end; }
    if (stage !== 'wait') {
      const pc = R.progress.map(id => Number(S[id].state)).find(x => !isNaN(x)), el = R.elapsed.map(id => toMinutes(S[id])).find(x => x != null), tot = R.total.map(id => toMinutes(S[id])).find(x => x != null) ?? toMinutes({ state: A.initial_time, attributes: {} });
      if (pc != null) out.progress = pc; else if (out.left && tot > out.left) out.progress = (1 - out.left / tot) * 100; else if (mins > 0 && el > 0) out.progress = el / (el + mins) * 100;
      if (out.progress != null) out.progress = Math.max(0, Math.min(100, Math.round(out.progress)));
    }
  }
  if (stage === 'done') out.progress = 100;
  if (F?.on && F.end) { out.left = Math.max(1, Math.round((F.end - now) / 6e4)); out.end = F.end; }

  /* doors, the light, remote control */
  out.doors = R.doors.map(id => ({ id, open: doorIs(S[id]) }));
  if (!out.doors.length && ['on', 'off', true, false].includes(A.door_open)) out.doors.push({ id: box, open: A.door_open === 'on' || A.door_open === true });
  out.remoteOff = R.remoteOn.length > 0 && R.remoteOn.every(id => S[id].state === 'off');

  /* start, pause, stop: a button each, or one select that does it all (Samsung, LG) */
  const op = first(R.op), opts = op ? S[op].attributes?.options || [] : [], pick = (role, re) => { const o = opts.find(x => re.test(x)); return first(R[role]) ? { id: first(R[role]) } : o ? { id: op, opt: o } : null; };
  const go = pick('start', /^(start|run)$/i), pause = pick('pause', /^pause$/i), resume = pick('resume', /^(resume|start|run)$/i) || go, stop = pick('stop', /^(stop|cancel)$/i);
  if (!offline) {
    if (stage === 'run') out.ctl.pause = pause;
    if (stage === 'pause') out.ctl.resume = resume; else if (!['run', 'action', 'error'].includes(stage)) out.ctl.start = go;
    if (['run', 'pause', 'wait', 'action'].includes(stage)) out.ctl.stop = stop;
  }

  /* temperatures: one line a compartment, with its reading and what sets it */
  const twins = twinZones(H, [...R.temps, ...R.targets], kind), Z = new Map(), zone = (k, id) => { const z = twins[id] || zoneOf(k); return Z.get(z) || Z.set(z, { zone: z, cur: null, set: null, goal: null }).get(z); };
  // a fridge whose compartments are thermostats (Miele) reads each of them there: its plain "temperature", "temperature zone 2" say the same again
  const bare = COLD.includes(kind) ? R.temps.filter(id => !isTarget(keyOf(H, id)) && /^(|zone_\d)$/.test(zoneOf(keyOf(H, id)))) : [], same = bare.length && R.climate.length > 1 && R.climate.filter(id => S[id].attributes?.current_temperature != null).length >= bare.length ? bare : [];
  for (const id of R.temps) { const k = keyOf(H, id); if (same.includes(id)) continue; if (/_cavity_0?1$/.test(k) && !Number(S[id].state)) continue; const z = zone(k, id); if (isTarget(k)) z.goal ??= id; else z.cur ??= id; }
  for (const id of R.targets) zone(keyOf(H, id), id).set ??= id;
  for (const id of [...R.climate, ...R.main.filter(x => dom(x) === 'water_heater')]) { const z = zone(R.climate.length > 1 || /freez|refrig|fridge|wine|zone/.test(keyOf(H, id)) ? keyOf(H, id) : ''); z.set ??= id; if (S[id].attributes?.current_temperature != null) z.own = id; }
  const lead = [...Z.values()][0] || null; // (of two ovens, the one that is busy)
  // a reading with no compartment in its name belongs to the only compartment there is
  if (Z.size === 2 && Z.has('')) { const g = Z.get(''), o = [...Z.values()].find(z => z !== g); if ((!g.cur || !o.cur) && (!g.set || !o.set) && (!g.goal || !o.goal)) { for (const k of ['cur', 'set', 'goal', 'own']) o[k] ??= g[k]; Z.delete(''); } }
  if (Z.size === 1 && ['top_zone', 'bottom_zone'].some(z => Z.has(z)) && !COLD.includes(kind)) [...Z.values()][0].zone = ''; // one oven, whatever it is called
  out.temps = [...Z.values()].filter(z => z.cur || z.set || z.goal || z.own).sort((a, b) => ZONES.indexOf(a.zone) - ZONES.indexOf(b.zone));

  out.lead = out.temps.includes(lead) ? lead : out.temps[0] || null;

  const taken = new Set([...R.status, ...R.phase, ...R.finish, ...R.progress, ...R.remain, ...R.elapsed, ...R.total, ...R.doors, ...R.remoteOn, ...R.programs.slice(0, 1), ...R.program, ...R.start, ...R.pause, ...R.resume, ...R.stop, ...(opts.every(o => /^(start|run|stop|pause|resume|cancel)$/i.test(o)) ? R.op : []), ...R.main, ...R.power,
    ...out.temps.flatMap(z => [z.cur, z.set, z.goal]), ...(F ? Object.values(F.R).filter(e => e && !['watts', 'remain', 'timer'].some(k => F.R[k] === e)).map(e => e.id) : []), ...out.options].filter(Boolean));
  sortRest(H, out, up.filter(id => !taken.has(id) && id !== act), !!F);
  out.alerts.sort((a, b) => (a.level === 'warn') - (b.level === 'warn'));
  return out;
}
// what no line of the card shows by itself, by what it is for: alerts, options, buttons, usage, care, and the rest
function sortRest(H, out, ids, fire = false) {
  const S = H.states;
  const diag = id => H.entities?.[id]?.entity_category === 'diagnostic';
  for (const id of ids) {
    const d = dom(id), k = keyOf(H, id), a = alertOf(H, id) || (fire && d === 'sensor' && /^(alert|alarm)$/.test(k) && !isNum(S[id].state) && !['none', 'no', 'ok', 'off', 'unknown'].includes(stateWord(S[id].state)) ? 'bad' : null);
    if (a) { out.alerts.push({ id, level: a }); continue; }
    if (isAlertKey(H, id)) { out.more.push(id); continue; } // nothing to say now
    if (['switch', 'input_boolean', 'light', 'select', 'input_select', 'number', 'input_number', 'cover', 'fan', 'lock', 'valve', 'humidifier'].includes(d)) { out.options.push(id); continue; }
    if (d === 'button' || d === 'input_button') { out.buttons.push(id); continue; }
    if (d === 'sensor' && (USAGE_DC.includes(S[id].attributes?.device_class) || USAGE.test(k)) && !CARE.test(k)) out.usage.push(id);
    else if (d === 'sensor' && CARE.test(k)) out.care.push(id);
    else if (d === 'sensor' && !diag(id) && ['pm25', 'pm10', 'pm1', 'aqi', 'humidity', 'carbon_dioxide', 'volatile_organic_compounds'].includes(S[id].attributes?.device_class)) out.usage.push(id);
    else out.more.push(id);
  }
}
// A piece of gadgets.js: its state and its own settings are in `G` (a bed: `bed`), which its card draws; here is the rest of its device.
function readGadget(H, { ids, kind, f }, now) {
  const S = H.states || {}, seen = ids.filter(id => S[id]), bed = kind === 'bed' ? bedState(f || {}, id => S[id]) : null, G = bed ? null : gadgetState(kind, fireList(H, seen), f || {}, now), X = bed || G || {};
  const shown = ['pc', 'minipc', 'printer'].includes(kind) ? { ...G.R, meter: null } : { ...G?.R, watts: null, meter: null, speedR: null }; // (elsewhere these only say how it runs: their readings stay with the others)
  const used = new Set(bed ? [bed.left, bed.right, ...bed.all] : Object.values(shown).flat().filter(Boolean).map(e => e.id)), rest = seen.filter(id => !used.has(id) && !SKIP.includes(dom(id)) && (!BADV.includes(S[id].state) || (['button', 'input_button', 'select'].includes(dom(id)) && S[id].state === 'unknown')));
  const on = X.on, stage = kind === 'printer' ? G.stage : on ? 'run' : 'off';
  const out = { kind, offline: !!X.offline, R: rolesOf(H, []), stage, word: null, phase: null, program: null, left: kind === 'printer' ? G.left : null, end: null, progress: kind === 'printer' && ['run', 'pause'].includes(stage) && G.known ? Math.round(G.p) : null, temps: [], alerts: [], options: [], buttons: [], usage: [], care: [], more: [], ctl: {}, F: null, G, bed, doors: [], remoteOff: false };
  if (out.left && stage === 'run') out.end = now + out.left * 6e4;
  sortRest(H, out, rest); out.alerts.sort((a, b) => (a.level === 'warn') - (b.level === 'warn'));
  return out;
}
const doorIs = st => ['on', 'open', 'opened', 'ajar', 'true'].includes(stateWord(st?.state));
