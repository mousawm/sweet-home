/*
 * Sweet Home — fireplaces: what each entity of one is for (the flame's switch, height, speed, colour, the ember bed, the light,
 * the fan, the front burner, the pilot, the thermostat, the timer), and from their states how the fire looks now.
 * Pure (unit-tested); fireart.js draws it (3D and the card's picture), panels/fireplace.js is its card.
 *
 * Gas (IntelliFire, Proflame 2, Escea…), electric (Flame Connect, Modern Flames and others through Tuya…), bioethanol (Planika),
 * pellet and wood stoves (Palazzetti, Fumis, Ecoforest, Hase), a smart plug or a colour light put in one. Entities are told apart
 * by the integration's key (`translation_key`), else by their own id.
 *
 * A list here is [{ id, d (its domain), k (its key), st (its state object), plat (its integration) }]: `fireList` in devcard.js.
 */
import { inChannel, caughtUp } from './relay.js';
const BAD = ['unavailable', 'unknown', 'none', 'None', '', null, undefined];
const word = v => String(v ?? '').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '');
const isNum = v => v !== '' && v != null && !isNaN(Number(v));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TOG = ['switch', 'input_boolean'], SET = ['number', 'input_number', 'select', 'input_select'];

/* ---------------- what each entity is for ---------------- */
const EMBER = /ember|fuel_?bed|crystal|(^|_)coals?(_|$)|(^|_)logs?(_|$)|bed_(light|colou?r|bright)|(^|_)media(_(light|bed|colou?r|brightness|theme))?$/;
const LAMP = /(overhead|down|top|accent|mood|ambient|cavity|interior|back)_?lights?|(^|_)lights?$|^lamp$|(^|_)light_(level|brightness|colou?r|control)$/;
const unit = st => String(st?.attributes?.unit_of_measurement || '').trim();
const isTime = st => st?.attributes?.device_class === 'timestamp';
// [role, domains, test(key, state)]: the first that fits an entity
const RULES = [
  ['front', TOG, k => /(^|_)front(_|$)|split_flow/.test(k)],
  ['pilot', TOG, k => /pilot|(^|_)cpi(_|$)/.test(k)],
  ['pilotS', ['binary_sensor'], k => /pilot/.test(k) && !/error|fault|alarm/.test(k)],
  ['emberColor', ['select', 'input_select'], k => EMBER.test(k) && /colou?r|theme/.test(k)],
  ['emberLight', ['light'], k => EMBER.test(k)], ['emberLevel', SET, k => EMBER.test(k)], ['emberSwitch', TOG, k => EMBER.test(k)],
  ['fan', ['fan'], () => true], ['fan', SET, k => /(^|_)(fan|blower)(_|$)/.test(k)], ['fanSwitch', TOG, k => /(^|_)(fan|blower)(_|$)/.test(k)],
  ['color', ['select', 'input_select'], k => /flame.*(colou?r|theme)|^colou?rs?$/.test(k)],
  ['speed', SET, k => /flame.*speed|speed.*flame|^(effect_)?speed$/.test(k)],
  ['brightness', SET, k => /flame.*(bright|dim)|^bright(ness)?$|^dimmer$/.test(k)],
  ['flame', ['light'], k => /flame|(^|_)fire(_|$)/.test(k)],
  ['lightColor', ['select', 'input_select'], k => LAMP.test(k) && /colou?r/.test(k)],
  ['light', ['light'], k => LAMP.test(k)], ['lightLevel', SET, k => LAMP.test(k)],
  ['height', SET, k => /flame/.test(k) || /^(power_level|combustion_power|heat_level|burner_level|fire_level|intensity|level)$/.test(k)],
  ['heightS', ['sensor'], (k, st) => /flame_?(height|level|size)/.test(k) && isNum(st.state)],
  ['lit', ['binary_sensor'], (k, st) => st.attributes?.device_class !== 'problem' && /^(main_)?(flames?|fire|fireplace|burning|burner|power|is_on|on)?(_(on|state|status|active|detected|lit))?$/.test(k)],
  ['power', TOG, k => /^(|power|flames?|fire|fireplace|on|on_off|main|(main_)?burner|flame_(power|light|effect|on)|fire_on|switch|relay|outlet|socket|start)$|(^|_)(main|fireplace|flame|burner)_power$/.test(k)],
  ['lightSwitch', TOG, k => LAMP.test(k)],
  ['status', ['sensor'], (k, st) => !isNum(st.state) && !isTime(st) && /^((detailed_)?stove|fire(place)?|burner|device|operating|operation|combustion)?_?(status|state|phase)$/.test(k)],
  ['climate', ['climate'], () => true],
  ['timer', ['sensor'], (k, st) => isTime(st) && /timer|(^|_)(end|off)(_|$)|shut_?off/.test(k)],
  ['remain', ['sensor'], (k, st) => !isTime(st) && isNum(st.state) && /timer|remain|time_left|shut_?off/.test(k) && /^(s|sec|min|h)$/.test(unit(st))],
  ['watts', ['sensor'], (k, st) => st.attributes?.device_class === 'power'],
];
const ROLES = [...new Set(RULES.map(r => r[0]))];
const NOT_MAIN = /lock|sound|beep|buzz|child|timer|heat|eco|led|display|aux|sync|notif|auto|schedule|thermostat/;
// role → its entity (from the list), or null
export function fireRoles(list) {
  const R = Object.fromEntries(ROLES.map(r => [r, null])), left = [];
  for (const e of list) {
    if (!e.st) continue;
    const k = word(e.k), hit = RULES.find(([role, ds, ok]) => ds.includes(e.d) && ok(k, e.st) && !R[role]); // a second one of a kind stays with the options
    if (hit) R[hit[0]] = e; else left.push({ ...e, k });
  }
  if (R.status && /^stove_status$/.test(word(list.find(e => word(e.k) === 'stove_status')?.k))) R.status = list.find(e => word(e.k) === 'stove_status'); // Fumis: the plain one, not the detailed one
  // nothing here says whether it burns: a lone light is the fire (a colour light put in one), a lone switch lights it, a lone contact reports it
  const says = () => R.power || R.lit || R.status || R.flame || R.climate || R.height;
  if (!says() && R.light) { R.flame = R.light; R.light = null; }
  for (const [role, ds] of [['power', TOG], ['flame', ['light']], ['lit', ['binary_sensor']]]) if (!says()) R[role] = left.find(e => ds.includes(e.d) && !NOT_MAIN.test(e.k) && e.st.attributes?.device_class !== 'problem') || null;
  if (!R.light) R.light = left.find(e => e.d === 'light' && e !== R.flame) || null;
  return R;
}

/* ---------------- is a device a fireplace ---------------- */
const PLATFORM = /flame|fireplace|intellifire|escea|planika|mertik|palazzetti|fumis|hase_iq|ecoforest|edilkamin|(^|_)rika(_|$)/;
const OWN_KEY = /^(flame_(control|height|level|speed|size|colou?r|brightness|preset|intensity)|front_burner|fuel_?bed(_\w+)?|flames?)$/;
// by its integration, by what can be set on it, or by its name when it can also heat or has a flame. A smart plug or a contact named
// "Fireplace", a boiler's flame sensor and a ventilation unit's "fireplace mode" are not one.
export function isFireplace(list, named = false) {
  const on = list.filter(e => e.st); if (!on.length) return false;
  if (on.some(e => PLATFORM.test(e.plat || '') && !['button', 'update', 'event'].includes(e.d))) return true;
  if (on.some(e => [...SET, ...TOG].includes(e.d) && OWN_KEY.test(word(e.k)))) return true;
  return named && (on.some(e => /flame|pilot|burner|ember|(^|_)heat(er|ing)?(_|$)/.test(word(e.k)) && e.d !== 'button')
    || on.some(e => e.d === 'climate' && !(e.st.attributes?.hvac_modes || []).some(m => /cool|dry/.test(m))));
}

/* ---------------- how the fire looks ---------------- */
export const FLAME = '#ff8a24', EMBERS = '#ff5a1a', LAMP_COLOR = '#ffd9a0';
const HUES = [[/amber|gold/, '#ffb020'], [/orange/, FLAME], [/yellow/, '#ffc933'], [/red/, '#ff2d16'], [/(light|sky|ice)_?blue|cyan|aqua|turquoise|teal/, '#2ee0e6'], [/blue/, '#2f74ff'], [/green/, '#34e36a'],
  [/purple|violet|lilac|indigo/, '#9b4dff'], [/pink|magenta|fuchsia|rose/, '#ff4fa3'], [/white/, '#fff1d6']];
export const RAINBOW = ['#ff2d16', FLAME, '#34e36a', '#2f74ff', '#9b4dff'];
// the colours a setting names, in its order ("yellow_red", "Orange & Blue", "blue"); [] when it names none ("1", "natural")
export function fireColors(v) {
  let s = word(v); if (/multi|rainbow|mixed|prism|spectrum|cycle|^all(_colou?rs)?$/.test(s)) return RAINBOW;
  const out = [];
  for (const [re, hex] of HUES) { const m = re.exec(s); if (m) { out.push([m.index, hex]); s = s.slice(0, m.index) + '_'.repeat(m[0].length) + s.slice(m.index + m[0].length); } }
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const hex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
// a light's own colour; null for a white one
const lampColor = e => { const a = e?.st.attributes || {}; return Array.isArray(a.rgb_color) && !['color_temp', 'white', 'brightness', 'onoff'].includes(a.color_mode) ? hex(a.rgb_color.slice(0, 3)) : null; };
const WORDS = { low: 0, min: 0, minimum: 0, lowest: 0, slow: 0, soft: 0.15, eco: 0.1, dim: 0, medium: 0.5, mid: 0.5, default: 0.5, normal: 0.5, standard: 0.5, high: 1, max: 1, maximum: 1, highest: 1, fast: 1, bright: 1, boost: 1, turbo: 1 };
const offWord = v => /^(off|none|0|no|out)$/.test(word(v));
// how far a setting is up: 0 its lowest step … 1 its highest; -1 when it is at nothing (off, 0); null when it says nothing
export function level(e) {
  const st = e?.st, a = st?.attributes || {}; if (!st || BAD.includes(st.state)) return null;
  if (e.d === 'light') return st.state !== 'on' ? -1 : a.brightness == null ? 1 : clamp(a.brightness / 255);
  if (e.d === 'fan') return st.state !== 'on' ? -1 : a.percentage == null ? 1 : clamp(a.percentage / 100);
  if (isNum(st.state) && !a.options) {
    const v = Number(st.state), pc = a.unit_of_measurement === '%', hi = Number(a.max ?? (pc ? 100 : Math.max(5, v))), lo = Number(a.min ?? 0), base = pc ? 0 : lo > 0 ? lo : Math.min(1, Number(a.step) || 1);
    return v <= 0 ? -1 : hi > base ? clamp((v - base) / (hi - base)) : 1;
  }
  if (offWord(st.state)) return -1;
  const w = word(st.state), o = (a.options || []).filter(x => !offWord(x)), i = o.indexOf(st.state);
  return WORDS[w] ?? (i >= 0 && o.length > 1 ? i / (o.length - 1) : null);
}
// a stove's status words: burning, lighting up, dying down, out
const phaseOf = v => { const w = word(v); return BAD.includes(v) ? null : /burning_out|fire_stop/.test(w) ? 'dying' : /(^|_)off(_|$)|cool|idle|stand_?by|shut|stop|extinguish|error|alarm|fail|finished|clean(ing|up)$/.test(w) ? 'out' : /heat_?(ing_)?up|heatup|ignit|start|pre_|fueling|light(ing|_up)/.test(w) ? 'lighting' : /burn|combust|heat|eco|nominal|wood|^on$|run|flame|active/.test(w) ? 'burning' : null; };

// The fire now: { on, offline, phase, h (flame height 0…1), speed, bright (0…1), colors (none: a natural flame), front, pilot,
// ember { on, level, color, own }, light { on, level, color, own }, fan (0…1), end (ms), R (its roles) }.
export function fireState(list, now = Date.now()) {
  const R = fireRoles(list), up = e => e && !BAD.includes(e.st.state), is = e => (up(e) ? e.st.state === 'on' : null), num = (e, d) => { const v = up(e) ? level(e) : null; return v == null ? d : v; };
  const main = ['power', 'lit', 'status', 'climate', 'flame', 'height'].map(k => R[k]).filter(Boolean), offline = main.length > 0 && main.every(e => e.st.state === 'unavailable');
  const phase = R.status ? phaseOf(R.status.st.state) : null, tall = num(R.height, num(R.heightS, null)), C = R.climate, act = C?.st.attributes?.hvac_action;
  const watts = up(R.watts) ? Number(R.watts.st.state) * (unit(R.watts.st) === 'kW' ? 1000 : 1) : null;
  let on = is(R.lit) ?? (phase ? phase !== 'out' : null) ?? is(R.power) ?? is(R.flame) ?? (up(C) ? (act ? /heat/.test(act) : C.st.state !== 'off') : null) ?? (tall != null ? tall >= 0 : null) ?? (watts != null ? watts > 2 : false);
  if (on && (is(R.flame) === false || tall === -1)) on = false; // switched on with no flame: only its lights, or the pilot
  if (on && R.power && watts != null && !R.lit && !R.height && !R.flame) { // a plug left on that draws nothing; on a relay with several channels, only its own reading counts (relay.js)
    const W = list.filter(e => e.st?.attributes?.device_class === 'power' && e.d === 'sensor'), item = e => ({ id: e.id, dev: e.dev, name: e.st.attributes.friendly_name }), m = W.length > 1 ? W.find(e => e.id === inChannel(item(R.power), W.map(item))[0]?.id) : R.watts;
    if (up(m) && caughtUp(R.power.st, m.st, now)) on = Number(m.st.state) * (unit(m.st) === 'kW' ? 1000 : 1) > 2;
  }
  const powered = R.power ? is(R.power) !== false : true, colors = [];
  if (up(R.color)) colors.push(...fireColors(R.color.st.state)); else { const c = lampColor(R.flame); if (c && is(R.flame)) colors.push(c); }
  // the ember bed: its own light, else it glows with the flames
  const eOwn = !!(R.emberLight || R.emberColor || R.emberLevel || R.emberSwitch), eLvl = num(R.emberLight, num(R.emberLevel, 1)), eCol = up(R.emberColor) ? (offWord(R.emberColor.st.state) ? null : fireColors(R.emberColor.st.state)) : [];
  const ember = eOwn ? { own: true, on: !offline && (R.emberLight || R.emberSwitch ? is(R.emberLight || R.emberSwitch) === true : powered && (on || !!R.emberLevel || !!R.emberColor)) && eLvl >= 0 && !!eCol, level: Math.max(0, eLvl), color: eCol?.[0] || lampColor(R.emberLight) || EMBERS } : { own: false, on, level: 1, color: colors[0] || EMBERS };
  const lOwn = !!(R.light || R.lightLevel || R.lightSwitch), lLvl = num(R.light, num(R.lightLevel, is(R.lightSwitch) === false ? -1 : 1));
  const light = { own: lOwn, on: lOwn && !offline && lLvl >= 0 && (R.lightSwitch ? is(R.lightSwitch) === true : !!(up(R.light) || up(R.lightLevel))), level: Math.max(0, lLvl), color: (up(R.lightColor) && fireColors(R.lightColor.st.state)[0]) || lampColor(R.light) || LAMP_COLOR };
  const end = up(R.timer) ? Date.parse(R.timer.st.state) : up(R.remain) ? now + Number(R.remain.st.state) * { s: 1e3, sec: 1e3, min: 6e4, h: 36e5 }[unit(R.remain.st)] : NaN;
  const k = on ? { lighting: 0.5, dying: 0.3 }[phase] ?? 1 : 1;
  return { R, on: !!on && !offline, offline, phase, h: (tall == null || tall < 0 ? 0.6 : tall) * k, tall: tall != null, speed: Math.max(0, num(R.speed, 0.5)), bright: clamp(Math.max(0, num(R.brightness, 1)) * 0.65 + 0.35) * (R.flame && on ? 0.3 + 0.7 * Math.max(0, num(R.flame, 1)) : 1), colors,
    front: R.front ? is(R.front) !== false : true, pilot: !offline && (is(R.pilotS) ?? is(R.pilot) ?? false), ember, light, fan: Math.max(0, num(R.fan, is(R.fanSwitch) ? 1 : 0)) * (is(R.fanSwitch) === false ? 0 : 1), end: end > now + 3e4 && end - now < 48 * 36e5 ? end : null };
}
// what a piece with nothing linked shows: out, or burning all the time (`lit`: a real fire with no sensor)
export const plainFire = lit => ({ ...fireState([]), on: !!lit, h: 0.6, ember: { own: false, on: !!lit, level: 1, color: EMBERS } });
