/*
 * Sweet Home — the devices of a home that are pieces of their own in 3D: radiator, thermostat, speakers, air purifier, humidifier,
 * dehumidifier, extractor fan, ventilation unit, pedestal and wall fans, a desk that goes up and down, PC, mini PC, 3D printer,
 * aquarium, and the two sides of a bed. Their sizes, where they stand, which of their entities is for what, and from the states
 * how they look now (`gadgetState`). Pure, unit-tested; gadgetart.js draws them, panels/gadget.js is their card.
 *
 * A list here is [{ id, d (its domain), k (its key), st (its state object), plat }]: `fireList` in devcard.js.
 */
import { stateWord, topUnder } from './appliances.js';
import { inChannel, caughtUp } from './relay.js';

const num = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const BADV = ['unavailable', 'unknown', 'none', 'None', '', null, undefined];
const isNum = v => v !== '' && v != null && !isNaN(Number(v));

/* ---------------- sizes and places ---------------- */
// type: [width along its front, depth, height]; a style of its own size has its own line (`type.style`)
const SIZE = {
  radiator: [1.2, 0.14, 0.56], thermostat: [0.24, 0.05, 0.24], speaker: [0.3, 0.32, 0.98], 'speaker.smart': [0.15, 0.15, 0.17],
  purifier: [0.32, 0.32, 0.68], humidifier: [0.26, 0.26, 0.38], dehumidifier: [0.38, 0.26, 0.65], extractor: [0.34, 0.08, 0.34], ventilation: [0.72, 0.32, 0.56],
  pedestal: [0.5, 0.4, 1.22], wallfan: [0.44, 0.36, 0.44], desk: [1.6, 0.75, 0.72], pc: [0.21, 0.44, 0.47], minipc: [0.17, 0.17, 0.06], printer: [0.44, 0.44, 0.48], aquarium: [1.1, 0.4, 0.98],
};
export const GADGETS = Object.keys(SIZE).filter(k => !k.includes('.'));
export const isGadget = f => GADGETS.includes(f?.type);
// what hangs on a wall (or, an extractor, in the ceiling), and what stands on a table, a desk, a shelf when there is one under it
export const ON_WALL = ['thermostat', 'extractor', 'ventilation', 'wallfan'];
export const ON_TABLE = f => ['humidifier', 'minipc', 'printer', 'aquarium'].includes(f.type) || (f.type === 'speaker' && f.style === 'smart');
// round ones have no front
export const NO_FRONT = f => ['purifier', 'humidifier'].includes(f.type) || (f.type === 'speaker' && f.style === 'smart');
export const GADGET_STYLE = { speaker: 'tower', extractor: 'wall' };
export const GADGET_COLOR = { radiator: 0xeef1f5, thermostat: 0x0c0f14, speaker: 0x2a2f3a, 'speaker.smart': 0x5b6478, purifier: 0xf4f6f9, humidifier: 0xf4f6f9, dehumidifier: 0xf4f6f9, extractor: 0xf4f6f9, ventilation: 0xf4f6f9, pedestal: 0xe2e8f0, wallfan: 0xf1f5f9, desk: 0x9a6b43, pc: 0x39414f, minipc: 0xcfd6df, printer: 0x465064, aquarium: 0x3a2c22 };
export const gadgetColor = f => GADGET_COLOR[`${f.type}.${f.style}`] ?? GADGET_COLOR[f.type];
export const gadgetSize = (type, style) => SIZE[`${type}.${style}`] || SIZE[type];
// its size on the plan: along x, along z (`w` and `d` when given)
export function gadgetBox(f) {
  const [a, d] = gadgetSize(f.type, f.style), ew = f.facing === 'e' || f.facing === 'w', c = f.type === 'extractor' && f.style === 'ceiling';
  return [num(f.w, ew && !c ? d : a), num(f.d, c ? a : ew ? a : d)];
}
// how high it is (low, cut-away walls make a tall one lower), and how high it stands or hangs
export function gadgetH(f, wallH = 1.35) {
  const h = gadgetSize(f.type, f.style)[2];
  return Math.max(0.03, num(f.h, f.type === 'speaker' || f.type === 'pedestal' ? Math.min(h, wallH - 0.05) : h));
}
export function gadgetY(f, wallH = 1.35) {
  const H = gadgetH(f, wallH), hang = { thermostat: 1.45, extractor: 2.1, ventilation: 1.3, wallfan: 1.75 }[f.type];
  if (f.type === 'extractor' && f.style === 'ceiling') return num(f.y, Math.max(0.3, wallH - 0.05));
  return num(f.y, hang != null ? Math.max(0.1, Math.min(hang, wallH - H - (f.type === 'ventilation' ? 0.24 : 0.12))) : 0);
}
// what stands on something else gets its height from it (`y`)
export function placeGadgets(pieces) {
  for (const f of pieces) if (isGadget(f) && f.x != null && f.y == null && ON_TABLE(f)) { const y = topUnder(f.x, f.z, pieces.filter(p => p.room === f.room), f); if (y > 0) f.y = y; }
}
// what stands on a desk (a mini PC, a lamp, a TV used as its screen) goes up and down with it: `onDesk`, that desk's number
export function onDesks(pieces) {
  const desks = pieces.filter(p => p.type === 'desk' && p.x != null); if (!desks.length) return;
  for (const f of pieces) {
    if (f.type === 'desk' || f.x == null || f.z == null || num(f.y, 0) <= 0.3) continue;
    const d = desks.find(p => { const [w, dp] = gadgetBox(p); return p.room === f.room && Math.abs(f.x - p.x) <= w / 2 + 0.01 && Math.abs(f.z - p.z) <= dp / 2 + 0.01 && num(f.y, 0) > deskH(p) - 0.12 && num(f.y, 0) < deskH(p) + 0.35; });
    if (d) f.onDesk = d.idx;
  }
}
// the wall a piece hangs on (behind its back), in walls [x1, z1, x2, z2, type, (level), (its own look)]; `room(x, z)`: the room there.
// `push`: how far it comes forward, so its back is on the wall's face and not inside it (an outer wall is thicker); `out`: when the
// other side of that wall is outside, how far that side is behind the piece (an extractor's vent goes there); null when it hangs on none
export function wallBehind(f, walls, room) {
  if (!ON_WALL.includes(f.type) || f.style === 'ceiling' || f.x == null || f.z == null) return null;
  const [ox, oz] = { n: [0, 1], e: [-1, 0], w: [1, 0] }[f.facing] || [0, -1]; let W = null; // (ox, oz): towards its back
  for (const [x1, z1, x2, z2, type, level, look] of walls || []) {
    if (['fence', 'rail', 'kerb'].includes(type) || (f.level != null && typeof level === 'number' && level !== f.level)) continue;
    const dx = x2 - x1, dz = z2 - z1, q = ox * dz - oz * dx; if (Math.abs(q) < 1e-6) continue; // it runs the way the piece faces
    const t = ((x1 - f.x) * dz - (z1 - f.z) * dx) / q, u = ((x1 - f.x) * oz - (z1 - f.z) * ox) / q; // how far to the wall, and where along it
    if (t < -0.12 || t > 0.5 || u < 0 || u > 1 || (W && W.t <= t)) continue;
    const L = Math.hypot(dx, dz), nx = -dz / L * 0.3, nz = dx / L * 0.3, mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    W = { t, half: type === 'glass' ? 0.035 : look && type !== 'win' ? 0.05 : room(mx + nx, mz + nz) && room(mx - nx, mz - nz) ? 0.06 : 0.11 }; // as thick as scene.js draws it
  }
  if (!W) return null;
  const [w, d] = gadgetBox(f), deep = f.facing === 'e' || f.facing === 'w' ? w : d, push = Math.max(0, W.half - (W.t - deep / 2)), there = room(f.x + ox * (W.t + 0.3), f.z + oz * (W.t + 0.3));
  return { push, out: there && !there.outdoor ? null : W.t + W.half + push };
}
export const deskH = f => num(f.h, SIZE.desk[2]);

/* ---------------- what each entity is for ---------------- */
const TOG = ['switch', 'input_boolean'], SEL = ['select', 'input_select'], NUM = ['number', 'input_number'], BTN = ['button', 'input_button'];
const unit = st => String(st?.attributes?.unit_of_measurement || '').trim();
const dc = st => st?.attributes?.device_class;
const pct = st => unit(st) === '%' && (isNum(st.state) || BADV.includes(st.state));
const temp = st => /^°?[CF]$/.test(unit(st)) || dc(st) === 'temperature';
const hum = (k, st) => dc(st) === 'humidity' && !/target|setpoint/.test(k);
const PLUG = /^(|power|switch|main|on|on_off|outlet|relay|socket|state|power_switch|enabled?)$/;
const NOISE = /child_?lock|(^|_)lock($|_)|indicator|(^|_)led(_|$)|beep|buzz|sound|calib|offset|display|update|firmware|signal|rssi|lqi|identify|restart|reboot/;
const LEN = /^(mm|cm|m|in|ft|")$/;
const BATTERY = ['battery', ['sensor'], (k, st) => dc(st) === 'battery' && unit(st) === '%'];
const WATTS = ['watts', ['sensor'], (k, st) => dc(st) === 'power'];
const FILTER = ['filter', ['sensor'], (k, st) => /filter/.test(k) && pct(st)];
const TANK = [['tank', ['sensor'], (k, st) => /tank|water_?level|reservoir|bucket|(^|_)water$/.test(k) && pct(st)], ['tankBad', ['binary_sensor'], k => /tank|bucket|water_(empty|low|lack|shortage)|no_water|(^|_)full$|out_of_water/.test(k)]];
const FAN = [['fan', ['fan'], () => true], ['swing', TOG, k => /oscillat|swing|(^|_)rotat/.test(k)], ['speedN', NUM, k => /(^|_)(speed|fan)(_|$)/.test(k)], ['speedS', SEL, k => /speed|(^|_)(level|fan)(_|$)/.test(k) && !/light|bright/.test(k)], ['mode', SEL, k => /mode|preset|program/.test(k)], ['speedR', ['sensor'], (k, st) => /speed|(^|_)fan(_|$)/.test(k) && pct(st)], ['power', TOG, k => PLUG.test(k)], WATTS];
// (an on / off sensor that does not say whether the computer is on)
const NOT_ON = (k, st) => ['problem', 'safety', 'battery_charging', 'plug', 'update'].includes(dc(st)) || /process|ac_connected|charg|plus$/.test(k);
const COMPUTER = [
  ['net', ['device_tracker'], () => true], ['net', ['binary_sensor'], (k, st) => !NOT_ON(k, st) && !/backup/.test(k) && (dc(st) === 'connectivity' || dc(st) === 'running' || /status|online|state|connect|ping|alive|(^|_)on$/.test(k))],
  ['cpu', ['sensor'], (k, st) => pct(st) && /cpu|processor|(^|_)load/.test(k) && !/gpu|process(es)?_|pressure|(other|user|system|\d+_?m(in)?)_load|containers?_cpu_usage/.test(k)], ['gpu', ['sensor'], (k, st) => pct(st) && /gpu|graphics/.test(k) && !/mem/.test(k)],
  ['mem', ['sensor'], (k, st) => pct(st) && /mem|(^|_)ram(_|$)/.test(k) && !/gpu|graphics|pressure/.test(k)], ['disk', ['sensor'], (k, st) => pct(st) && /disk|storage|drive|(^|_)(root|ssd|nvme|volume)(_|$)/.test(k) && !/life/.test(k)],
  ['temp', ['sensor'], (k, st) => temp(st) && /cpu|processor|package|core|soc|temperature|thermal/.test(k)],
  WATTS, ['boot', ['sensor'], (k, st) => dc(st) === 'timestamp' && /boot|uptime|start|(^|_)up(_|$)/.test(k)], ['net', ['sensor'], (k, st) => !isNum(st.state) && /^(((node|vm|container|online|device)_)?(status|state)|power_?state|session_?state|satellite_state|online|system_state)$/.test(k)],
  ['wake', BTN, k => /wake|(^|_)wol(_|$)|power_on|turn_on/.test(k)], ['sleep', BTN, k => /sleep|suspend|hibernate/.test(k)], ['shut', BTN, k => /shut_?down|power_off|turn_off/.test(k)], ['again', BTN, k => /restart|reboot/.test(k)],
  ['power', TOG, k => PLUG.test(k) || (/power|computer|(^|_)pc(_|$)|wake/.test(k) && !/keep_awake|display/.test(k))],
];
// type → [role, domains, test(key, state)]: the first that fits an entity; the first entity of a role is the one used, in the
// order the piece links them
const RULES = {
  radiator: [['climate', ['climate'], () => true], ['valveN', NUM, (k, st) => /valve|position|opening/.test(k) && !/calib|min|max|offset/.test(k) && (pct(st) || unit(st) === '')], ['valve', ['valve'], () => true],
    ['valveS', ['sensor'], (k, st) => pct(st) && /valve|position|demand|opening|heating|pi_/.test(k)], ['water', ['water_heater'], () => true], ['heatB', ['binary_sensor'], (k, st) => dc(st) === 'heat' || /heat|demand|valve|running|boiler/.test(k)],
    BATTERY, WATTS, ['temp', ['sensor'], (k, st) => temp(st) && /surface|radiator|flow|pipe|supply/.test(k)], ['power', TOG, k => PLUG.test(k) || /heat|radiator/.test(k)]],
  thermostat: [['climate', ['climate'], () => true], ['hum', ['sensor'], hum], BATTERY],
  speaker: [['player', ['media_player'], () => true], ['power', TOG, k => PLUG.test(k)], WATTS],
  purifier: [['pm', ['sensor'], (k, st) => dc(st) === 'pm25' || /pm_?2_?5/.test(k)], ['pm10', ['sensor'], (k, st) => dc(st) === 'pm10'], ['quality', ['sensor'], (k, st) => dc(st) === 'aqi' || /air_quality|(^|_)aqi(_|$)|allergen/.test(k)], FILTER, ['humE', ['humidifier'], () => true], ...FAN],
  humidifier: [['humE', ['humidifier'], () => true], ['levelN', NUM, k => /mist|fog|level|speed|intensity|output/.test(k) && !/target|humid/.test(k)], ['levelS', SEL, k => /mist|fog|level|speed|intensity|output/.test(k) && !/light|bright/.test(k)], ...TANK, FILTER, ['hum', ['sensor'], hum], ['target', NUM, k => /humid|target/.test(k)], ...FAN],
  dehumidifier: [['humE', ['humidifier'], () => true], ['levelS', SEL, k => /speed|fan|level/.test(k) && !/light|bright/.test(k)], ...TANK, FILTER, ['hum', ['sensor'], hum], ['target', NUM, k => /humid|target/.test(k)], ...FAN],
  extractor: [['hum', ['sensor'], hum], ...FAN, ['light', ['light'], () => true]],
  ventilation: [['fan', ['fan'], () => true], ['climate', ['climate'], () => true], ['tIn', ['sensor'], (k, st) => temp(st) && /supply|fresh|incoming|inlet|(^|_)in(_|$)/.test(k) && !/room|indoor|^temperature_in$|compressor|condenser|evaporator|boiler|circuit|water|dhw|buffer/.test(k)], ['tOut', ['sensor'], (k, st) => temp(st) && /outdoor|outside|ambient|intake|(^|_)oda(_|$)/.test(k)],
    ['co2', ['sensor'], (k, st) => dc(st) === 'carbon_dioxide' || /co_?2/.test(k)], ['hum', ['sensor'], hum], ['effi', ['sensor'], (k, st) => /efficien|recovery/.test(k) && pct(st)], ['flow', ['sensor'], (k, st) => /m³\/h|m3\/h|l\/s|CFM/i.test(unit(st)) || dc(st) === 'volume_flow_rate'], FILTER, ['power', TOG, k => /^flow_(in|out)$/.test(k)], ...FAN],
  pedestal: FAN, wallfan: FAN,
  desk: [['heightN', NUM, (k, st) => /height|position|desk/.test(k) && !/min|max|preset|memory|stand|sit|offset|speed|keypad|calib/.test(k) && (LEN.test(unit(st)) || unit(st) === '')], ['height', ['sensor'], (k, st) => LEN.test(unit(st)) && (/height|position|desk/.test(k) || dc(st) === 'distance')], ['cover', ['cover'], () => true],
    ['move', ['binary_sensor'], (k, st) => dc(st) === 'moving' || /moving|motion/.test(k)], ['stand', BTN, k => /stand/.test(k)], ['sit', BTN, k => /(^|_)sit/.test(k)], ['preset', BTN, k => /preset|memory|position|favou?rite|m_?[1-4]$/.test(k) && !/save|store|set_|reset/.test(k)], ['up', BTN, k => /(^|_)(up|raise)(_|$)/.test(k)], ['stop', BTN, k => /stop/.test(k)], ['down', BTN, k => /(^|_)(down|lower)(_|$)/.test(k)]],
  pc: COMPUTER, minipc: COMPUTER,
  printer: [['progress', ['sensor'], (k, st) => pct(st) && /progress|percent|complet|(^|_)job/.test(k)], ['remain', ['sensor'], (k, st) => dc(st) !== 'timestamp' && isNum(st.state) && /remain|time_left|left/.test(k) && /^(s|min|h|ms)$/.test(unit(st))], ['finish', ['sensor'], (k, st) => dc(st) === 'timestamp' && /finish|end|eta|complet/.test(k)],
    ['status', ['sensor'], (k, st) => !isNum(st.state) && dc(st) !== 'timestamp' && /^(.*_)?(print_status|print_state|current_print_state|printer_state|current_state|status|state)$|^(printer|print|)$/.test(k) && !/stage|network|wifi|queue|timeout/.test(k)], ['printing', ['binary_sensor'], k => /printing|(^|_)active$/.test(k)],
    ['nozzle', ['sensor'], (k, st) => temp(st) && /nozzle|extruder|tool|hotend/.test(k) && !/target|max/.test(k)], ['bed', ['sensor'], (k, st) => temp(st) && /bed|platform/.test(k) && !/target|max/.test(k)], ['chamber', ['sensor'], (k, st) => temp(st) && /chamber|enclosure/.test(k) && !/target/.test(k)],
    ['layer', ['sensor'], (k, st) => isNum(st.state) && /current_layer|(^|_)layer$/.test(k)], ['layers', ['sensor'], (k, st) => isNum(st.state) && /total_layer|layer_count|layers_total/.test(k)], ['file', ['sensor'], (k, st) => !isNum(st.state) && /task_name|subtask|file_?name|gcode_file|job_name|(^|_)file$|print_?name|model_name/.test(k)],
    ['light', ['light'], () => true], ['lightT', TOG, k => /light|lamp/.test(k)], ['pause', BTN, k => /pause/.test(k)], ['resume', BTN, k => /resume/.test(k)], ['stop', BTN, k => /stop|cancel/.test(k) && !/emergency/.test(k)], WATTS, ['power', TOG, k => PLUG.test(k)]],
  aquarium: [['light', ['light'], () => true], ['lightT', TOG, k => /light|lamp|led/.test(k)], ['pump', [...TOG, 'fan'], k => /pump|filter|air|bubbl|skimmer|return|wave|flow|circulat/.test(k)], ['heater', TOG, k => /heat/.test(k)], ['temp', ['sensor'], (k, st) => temp(st)], ['ph', ['sensor'], (k, st) => dc(st) === 'ph' || /(^|_)ph(_|$)/.test(k)],
    ['feed', BTN, k => /feed|food|fish/.test(k)], ['feedS', TOG, k => /feed/.test(k)], ['level', ['sensor', 'binary_sensor'], k => /water_?level|(^|_)level$/.test(k)], ['power', TOG, k => PLUG.test(k)]],
};
const PRINTS = /(^|_)(print|job)_(status|state)$/;
// role → its entity (from the list), or null; `presets`: all the desk's preset buttons; `meter`: the power its switch draws, when that is sure
export function gadgetRoles(type, list) {
  const rules = RULES[type] || [], R = { presets: [] };
  for (const e of list) {
    if (!e.st) continue; const own = list.indexOf(e) === 0, k = type === 'printer' && /^(heater|named)_/.test(e.k) ? e.id.split('.')[1] : stateWord(e.k); // (Moonraker: one key for every heater, the entity says which)
    if (NOISE.test(k) && !own && !['printer', 'aquarium', 'pc', 'minipc'].includes(type)) continue;
    const hit = rules.find(([role, ds, ok]) => ds.includes(e.d) && (!R[role] || role === 'preset') && ok(k, e.st));
    if (!hit) continue; if (hit[0] === 'preset') R.presets.push(e); else R[hit[0]] = e;
  }
  if (R.tIn?.plat === 'vicare') R.tIn = null; // (the heating's flow, not fresh air)
  // a printer's own state (ready, whatever it prints) is less than its print's
  if (type === 'printer' && R.status && !PRINTS.test(R.status.k)) R.status = list.find(e => e.st && e.d === 'sensor' && PRINTS.test(e.k) && !isNum(e.st.state)) || R.status;
  // a lone switch, whatever it is called ("Coffee corner"), turns the thing on; a lone number or sensor of a length is the desk's height
  const first = list.find(e => e.st);
  if (first && TOG.includes(first.d) && !R.power && !Object.values(R).includes(first)) R.power = first;
  if (type === 'desk' && !R.height && !R.heightN) { const l = list.find(e => e.st && [...NUM, 'sensor'].includes(e.d) && LEN.test(unit(e.st))); if (l) R[l.d === 'sensor' ? 'height' : 'heightN'] = l; }
  if (type === 'radiator' && !R.valveS && !R.valveN && first && first.d === 'sensor' && pct(first.st)) R.valveS = first;
  if (['pc', 'minipc'].includes(type) && first && first.d === 'binary_sensor' && !NOT_ON(first.k, first.st)) R.net = first;
  // what its switch really draws (a plug that is on may feed nothing): with several power sensors, only the one of the switch's own channel
  const W = list.filter(e => e.st && e.d === 'sensor' && dc(e.st) === 'power'), item = e => ({ id: e.id, dev: e.dev, name: e.st.attributes?.friendly_name });
  const m = R.power && W.length > 1 ? W.find(e => e.id === inChannel(item(R.power), W.map(item))[0]?.id) : R.watts; if (m) R.meter = m;
  return R;
}

/* ---------------- how it looks now ---------------- */
const live = e => e && !BADV.includes(e.st.state);
const val = e => (live(e) && isNum(e.st.state) ? Number(e.st.state) : null);
const on = e => live(e) && ['on', 'home', 'open', 'opening', 'true', 'heat', 'playing'].includes(stateWord(e.st.state));
const watts = e => { const v = val(e); return v == null ? null : v * (unit(e.st) === 'kW' ? 1000 : 1); };
// switched on, and drawing less than `min` W: it does nothing (once the reading has caught up with the switch)
const idles = (sw, meter, min, now) => { const w = watts(meter); return w != null && w < min && caughtUp(sw.st, meter.st, now); };
// a number from 0 to 1 within its own limits
const part = e => { const v = val(e); if (v == null) return null; const a = e.st.attributes, lo = num(a.min, 0), hi = num(a.max, 100); return hi > lo ? clamp((v - lo) / (hi - lo)) : null; };
// "low", "level 2", "3": how much, from 0 to 1, from a word or where it is in its list
const LOW = /^(low|min(imum)?|quiet|silent|sleep|night|gentle|away|eco|auto_low)$/, MID = /^(mid|medium|middle|normal|home|standard|auto|balanced)$/, HIGH = /^(high|max(imum)?|strong|turbo|boost|intensive|party|full|powerful)$/;
export function wordLevel(v, list) {
  const w = stateWord(v); if (!w || BADV.includes(v)) return null;
  if (/^(off|none|stop)$/.test(w)) return 0; if (LOW.test(w)) return 0.33; if (MID.test(w)) return 0.6; if (HIGH.test(w)) return 1;
  const o = (list || []).filter(x => !/^(off|none|auto)$/i.test(x)), i = o.indexOf(v); return i >= 0 && o.length > 1 ? (i + 1) / o.length : null;
}
// how a fan runs: on, its speed (0–100), swinging. A switch or a plug that is on runs at a middle speed. Its switch alone says whether it
// runs: the power it draws is reported seconds later
function fanState(R) {
  const f = R.fan, a = f?.st.attributes || {}, main = f || R.power;
  const go = main ? on(main) : R.speedS ? live(R.speedS) && wordLevel(R.speedS.st.state, R.speedS.st.attributes.options) !== 0 : R.speedN ? (val(R.speedN) || 0) > 0 : (val(R.speedR) || 0) > 0;
  const s = f && a.percentage != null && !(go && Number(a.percentage) === 0) ? Number(a.percentage) / 100 : wordLevel(a.preset_mode, a.preset_modes) ?? part(R.speedN) ?? (R.speedS ? wordLevel(R.speedS.st.state, R.speedS.st.attributes.options) : null) ?? (val(R.speedR) != null ? val(R.speedR) / 100 : null);
  return { on: !!go, speed: Math.round(100 * clamp(s ?? 0.6, 0.05)), known: s != null, osc: a.oscillating != null ? a.oscillating === true : R.swing ? on(R.swing) : false };
}
// PM2.5 in words, as the air quality index has them: up to 12 good, up to 35 fair
export const airLevel = pm => (pm == null ? null : pm <= 12 ? 'good' : pm <= 35 ? 'fair' : 'poor');
export const AIR_COLOR = { good: '#34d399', fair: '#fbbf24', poor: '#fb7185' };
const airWord = v => { const w = stateWord(v); return /^(very_)?(good|great|excellent|clean|low)$/.test(w) ? 'good' : /^(fair|moderate|medium|normal|inferior|ok)$/.test(w) ? 'fair' : /poor|bad|unhealthy|high|severe|hazard/.test(w) ? 'poor' : null; };
// what a thermostat does: its own word for it, else worked out from its mode and the two temperatures
const ACTION = { heating: 'heating', preheating: 'heating', defrosting: 'heating', cooling: 'cooling', drying: 'drying', fan: 'fan', idle: 'idle', off: 'off' };
export function climateState(e) {
  const st = e?.st, a = st?.attributes || {}, n = v => (isNum(v) ? Number(v) : null), mode = live(e) ? stateWord(st.state) : null;
  const cur = n(a.current_temperature), low = n(a.target_temp_low), high = n(a.target_temp_high), set = n(a.temperature);
  let act = mode === 'off' || !mode ? 'off' : ACTION[stateWord(a.hvac_action)] || null;
  if (!act) {
    const lo = set ?? low, hi = set ?? high, may = m => mode === m || mode === 'heat_cool' || mode === 'auto';
    act = mode === 'dry' ? 'drying' : mode === 'fan_only' ? 'fan' : may('heat') && cur != null && lo != null && cur < lo - 0.2 ? 'heating' : may('cool') && cur != null && hi != null && cur > hi + 0.2 ? 'cooling' : 'idle';
  }
  const f = Number(cur ?? set ?? 0) > 45; // °F
  return { mode, action: act, set, cur, low: set == null ? low : null, high: set == null ? high : null, min: n(a.min_temp) ?? (f ? 45 : 7), max: n(a.max_temp) ?? (f ? 95 : 35), step: n(a.target_temp_step) || 0.5, hum: n(a.current_humidity), preset: a.preset_mode ?? null };
}
const PRINT = [['run', /^(running|printing\w*|building|starting\w*|finishing|transferring\w*|prepare|preparing|preheating|heating|slicing|init|busy|resuming|calibrat\w*|homing|cleaning|print|sending\w*)$/], ['pause', /paus/], ['done', /^(finish|finished|complete|completed|done|success|print_complete)$/], ['error', /fail|error|attention|jam|fault/]];
const metres = e => { const v = val(e); if (v == null) return null; return v * ({ mm: 0.001, cm: 0.01, m: 1, in: 0.0254, '"': 0.0254, ft: 0.3048 }[unit(e.st)] ?? (v > 300 ? 0.001 : v > 3 ? 0.01 : 1)); };
// the desk's height in metres, from its number, its sensor, or how far its cover is up (62 cm down, 127 cm up, as most are)
export function deskState(R, f = {}) {
  const c = R.cover, p = c && live(c) ? num(c.st.attributes.current_position, null) : null;
  const h = metres(R.height) ?? metres(R.heightN) ?? (p != null ? 0.62 + 0.0065 * p : null), a = R.heightN?.st.attributes || {}, m = v => metres({ st: { state: v, attributes: { unit_of_measurement: a.unit_of_measurement } } });
  const want = R.height && R.heightN ? metres(R.heightN) : null, way = c && ['opening', 'closing'].includes(c.st.state) ? (c.st.state === 'opening' ? 1 : -1) : 0;
  return { known: h != null, h: clamp(h ?? deskH(f), 0.45, 1.4), want, moving: way !== 0 || !!on(R.move) || !!(R.height && want != null && Math.abs(want - h) > 0.015 && Date.now() - Date.parse(R.height.st.last_changed || 0) < 4000), way, min: R.heightN && a.min != null ? m(a.min) : 0.6, max: R.heightN && a.max != null ? m(a.max) : 1.3 };
}
const mins = e => { const v = val(e); return v == null ? null : v * ({ s: 1 / 60, h: 60, ms: 1 / 60000 }[unit(e.st)] ?? 1); };

// Everything about one piece now. `follow`: the room's thermostat, for a radiator with nothing of its own.
export function gadgetState(type, list, f = {}, now = Date.now()) {
  const R = gadgetRoles(type, list), main = list.find(e => e.st) || null, S = { type, R, main, on: false, offline: list.length > 0 && !list.some(live) };
  if (type === 'thermostat') { const C = climateState(R.climate); return { ...S, ...C, hum: C.hum ?? val(R.hum), on: ['heating', 'cooling', 'drying', 'fan'].includes(C.action), offline: S.offline || (!!R.climate && !live(R.climate)) }; }
  if (type === 'radiator') {
    const C = R.climate && live(R.climate) ? climateState(R.climate) : null, a = R.climate?.st.attributes || {};
    let v = val(R.valveS) ?? (R.valveN ? (part(R.valveN) ?? 0) * 100 : null) ?? (R.valve && live(R.valve) ? num(R.valve.st.attributes.current_position, on(R.valve) ? 100 : 0) : null);
    for (const k of ['valve_position', 'pi_heating_demand', 'valve_open_degree']) if (v == null && isNum(a[k])) v = Number(a[k]);
    const sw = R.water || R.power || R.heatB, plug = sw && (R.water ? !['off', 'idle'].includes(stateWord(sw.st.state)) && live(sw) : on(sw) && !idles(sw, R.meter, 5, now)), t = val(R.temp);
    // the valve says how much; a thermostat only that it heats: more, the further there is to go
    const h = C?.mode === 'off' ? 0 : v != null ? v / 100 : C ? (C.action === 'heating' ? clamp(0.55 + 0.2 * ((C.set ?? C.low ?? 0) - (C.cur ?? C.set ?? 0)), 0.55, 1) : 0) : sw ? (plug ? 1 : 0) : t != null ? clamp((t - (t > 80 ? 95 : 28)) / (t > 80 ? 60 : 32)) : 0;
    return { ...S, C, valve: v == null ? null : Math.round(v), heat: clamp(h), on: h > 0.02 };
  }
  if (type === 'speaker') {
    const p = R.player, a = p?.st.attributes || {}, w = stateWord(p?.st.state), go = p ? ['playing', 'buffering'].includes(w) : on(R.power) && !idles(R.power, R.meter, 5, now);
    return { ...S, on: go, play: p && live(p) ? w : null, vol: a.is_volume_muted ? 0 : Math.round(100 * num(a.volume_level, 0.4)), title: a.media_title || '', who: a.media_artist || a.media_album_name || a.app_name || a.source || '', offline: S.offline || (!!p && !live(p)) };
  }
  if (['purifier', 'humidifier', 'dehumidifier', 'extractor', 'ventilation', 'pedestal', 'wallfan'].includes(type)) {
    const E = R.humE, a = E?.st.attributes || {}, F = fanState(R);
    if (E && type !== 'purifier') { F.on = on(E) && a.action !== 'idle'; if (!F.known) { const m = wordLevel(a.mode, a.available_modes); if (m) { F.speed = Math.round(m * 100); F.known = true; } } }
    else if (E && !R.fan) F.on = on(E);
    if (type === 'ventilation' && !R.fan && R.climate) { const ca = R.climate.st.attributes; F.on = live(R.climate) && R.climate.st.state !== 'off'; F.speed = Math.round(100 * (wordLevel(ca.fan_mode, ca.fan_modes) ?? wordLevel(ca.preset_mode, ca.preset_modes) ?? 0.6)); }
    const O = { ...S, ...F, power: E || R.fan || R.power || (type === 'ventilation' ? R.climate : null), set: E ? on(E) : F.on };
    if (type === 'purifier') { const pm = val(R.pm); return { ...O, pm, air: airLevel(pm) || (R.quality && live(R.quality) ? (isNum(R.quality.st.state) ? (Number(R.quality.st.state) <= 50 ? 'good' : Number(R.quality.st.state) <= 100 ? 'fair' : 'poor') : airWord(R.quality.st.state)) : null) }; }
    if (type === 'humidifier' || type === 'dehumidifier') {
      const lv = part(R.levelN) ?? (R.levelS ? wordLevel(R.levelS.st.state, R.levelS.st.attributes.options) : null), wet = type === 'humidifier';
      const t = val(R.tank), bad = on(R.tankBad); // no reading: drawn part full; a warning says empty (or, for a dehumidifier, full)
      return { ...O, level: clamp(lv ?? (F.known ? F.speed / 100 : 0.6), 0.1), target: num(a.humidity, val(R.target)), hum: num(a.current_humidity, val(R.hum)), tank: t != null ? clamp(t, 0, 100) : bad ? (wet ? 2 : 100) : wet ? 65 : 30, tankKnown: t != null, tankBad: bad };
    }
    if (type === 'ventilation') return { ...O, preset: R.fan?.st.attributes.preset_mode ?? null, tIn: val(R.tIn), tOut: val(R.tOut), co2: val(R.co2) };
    return { ...O, hum: val(R.hum) };
  }
  if (type === 'desk') { const D = deskState(R, f); return { ...S, ...D, on: D.moving }; }
  if (type === 'pc' || type === 'minipc') {
    const n = R.net, w = watts(R.meter), word = stateWord(n?.st.state), seen = [R.cpu, R.mem, R.disk, R.temp].filter(Boolean);
    // online: what says so, else a plug that is on and really draws power, else its own readings arriving
    const up = n ? (live(n) && !['off', 'not_home', 'offline', 'away', 'disconnected', 'down', 'sleep', 'suspended', 'shutdown', 'standby', 'stopped', 'exited', 'dead', 'false'].includes(word)) : R.power ? on(R.power) && !(w != null && w < 12) : seen.length ? seen.some(live) : w != null ? w > 12 : false;
    return { ...S, on: up, load: val(R.cpu), offline: false, stage: up ? 'on' : 'off' };
  }
  if (type === 'printer') {
    const word = stateWord(live(R.status) ? R.status.st.state : ''), p = val(R.progress); let stage = (PRINT.find(([, re]) => re.test(word)) || [null])[0];
    if (!stage && R.printing) stage = on(R.printing) ? 'run' : null;
    if (!stage && !R.status && p != null && p > 0 && p < 100 && (R.power ? on(R.power) : true) && !(watts(R.meter) != null && watts(R.meter) < 20)) stage = 'run';
    if (!stage && !R.status && !R.progress && !R.printing && R.power) stage = on(R.power) && (watts(R.meter) == null || watts(R.meter) > 20) ? 'run' : null;
    const end = live(R.finish) ? Date.parse(R.finish.st.state) : NaN, left = mins(R.remain) ?? (end > now ? (end - now) / 6e4 : null), L = R.light || R.lightT;
    return { ...S, stage: stage || 'idle', on: stage === 'run', p: stage === 'done' ? 100 : ['run', 'pause', 'error'].includes(stage) ? clamp(p ?? 40, 0, 100) : 0, known: p != null, left: stage === 'run' && left > 0 ? Math.max(1, Math.round(left)) : null, light: L ? on(L) : stage === 'run', file: live(R.file) ? R.file.st.state : '', offline: S.offline || (!!R.status && !live(R.status) && R.status.st.state === 'unavailable') };
  }
  if (type === 'aquarium') {
    const L = R.light || R.lightT || R.power, a = R.light?.st.attributes || {}, c = R.light && on(R.light) && Array.isArray(a.rgb_color) && a.rgb_color.length === 3 ? a.rgb_color : null, white = c && Math.max(...c) - Math.min(...c) < 60;
    const fed = Math.max(...[R.feed, R.feedS].map(e => (e ? (e.d.endsWith('button') ? Date.parse(e.st.state) : on(e) ? now : NaN) : NaN)).map(x => (isNaN(x) ? 0 : x)));
    return { ...S, on: L ? on(L) : true, bri: num(a.brightness, 230) / 2.55, color: c && !white ? '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('') : '#6cc4ff', pump: R.pump ? on(R.pump) : true, feed: fed > 0 && now - fed < 25e3, temp: val(R.temp) ?? num(list.find(e => e.d === 'climate' && live(e))?.st.attributes.current_temperature, null), lit: L };
  }
  return S;
}

/* ---------------- a bed's two sides ---------------- */
const BEDDING = ['occupancy', 'presence'];
// in it: an on / off sensor, or a number (a pressure mat) above the piece's `threshold`
export function inBed(st, limit) {
  if (!st || BADV.includes(st.state)) return false;
  return isNum(st.state) ? Number(st.state) > num(limit, 0) : ['on', 'home', 'occupied', 'detected', 'in_bed', 'true', 'left', 'right', 'both'].includes(stateWord(st.state));
}
const SIDE = { left: /(^|_)(left|links|gauche|izquierd[ao]|sinistr[ao]|esquerd[ao]|sol)(_|$)/, right: /(^|_)(right|rechts|droite?|derech[ao]|destr[ao]|direit[ao]|sag)(_|$)/ };
// A bed's sensors: its own `left` and `right` (as you look at the bed from its foot), else, among the linked ones, those that name a
// side; the rest are for the whole bed. Null when none says who is in it.
export function bedSensors(f, state) {
  const ok = id => { const s = id && state(id); return !!s; }, side = { left: ok(f.left) ? f.left : null, right: ok(f.right) ? f.right : null }, all = [];
  for (const id of f.entities || []) {
    if (id === f.left || id === f.right || !/^(binary_sensor|input_boolean|sensor)\./.test(id)) continue;
    const s = state(id); if (!s) continue; const bed = /(^|_)(bed|bett|lit|cama|letto|yatak)(_|$)/.test(id.split('.')[1]);
    if (id.startsWith('binary_sensor.') ? !(BEDDING.includes(dc(s)) || (bed && !dc(s))) : id.startsWith('sensor.') ? !['pressure', 'weight'].includes(dc(s)) : !bed) continue;
    const k = ['left', 'right'].find(x => !side[x] && SIDE[x].test(id.split('.')[1])); if (k) side[k] = id; else all.push(id);
  }
  return side.left || side.right || all.length ? { ...side, all } : null;
}
export function bedState(f, state) {
  const B = bedSensors(f, state); if (!B) return null;
  const is = id => !!id && inBed(state(id), f.threshold), both = B.all.some(is), one = B.left || B.right;
  const left = B.left ? is(B.left) : both && (!one || !is(B.right)), right = B.right ? is(B.right) : both && (!one || !is(B.left)), n = one ? (left ? 1 : 0) + (right ? 1 : 0) : both ? 1 : 0;
  const ids = [B.left, B.right, ...B.all].filter(Boolean), t = ids.map(id => Date.parse(state(id)?.last_changed || '')).filter(x => !isNaN(x));
  return { ...B, isLeft: left, isRight: right, whole: !one, n, on: n > 0, since: t.length ? Math.max(...t) : null, offline: ids.every(id => BADV.includes(state(id)?.state)) };
}

// what the 3D view shows of a state, as text: it draws again only when this changes
export const gadgetSig = S => (S ? Object.keys(S).filter(k => k !== 'since' && (S[k] == null || typeof S[k] !== 'object')).map(k => S[k]).join('|') : '');
