// The online demo's pretend Home Assistant: a tap changes the made-up home's states, and history and energy are made up too.
// Loaded after the test page (window.card, window.hassObj). Nothing leaves this page. The home: house.js; what its tabs show: tabs.js.
import { browse, CAM_PICS, chargedKwh, CHARGER, OFFLINE, respond, SERIES, tvHistory } from './tabs.js';
import { frigate } from './frigate.js';
while (!window.card?._built) await new Promise(r => setTimeout(r, 50));
const card = window.card, base = window.hassObj, HOUR = 36e5, states = { ...base.states };
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), wave = (t, k) => Math.sin(t / 864e5 * 2 * Math.PI - 2.1 + (k % 7) / 5);
states['vacuum.robo'] = { ...states['vacuum.robo'], attributes: { ...states['vacuum.robo'].attributes, supported_features: 16384 | 8192 | 16, current_room: 'Living Room' } };
// smoke, gas, carbon monoxide and water leak sensors, all quiet: the banner's button sets the leak off (Safety alerts)
const SAFE = { 'binary_sensor.kitchen_smoke': ['Kitchen Smoke', 'smoke', 'kitchen'], 'binary_sensor.kitchen_gas': ['Kitchen Gas', 'gas', 'kitchen'], 'binary_sensor.kitchen_leak': ['Under the Sink', 'moisture', 'kitchen'], 'binary_sensor.bedroom_co': ['Bedroom CO', 'carbon_monoxide', 'bedroom'], 'binary_sensor.office_smoke': ['Office Smoke', 'smoke', 'office'] };
const entities = { ...base.entities }, PEOPLE = [{ id: 'guest', name: 'Guest' }, { id: 'alex', name: 'Alex' }, { id: 'sam', name: 'Sam' }];
for (const [id, [friendly_name, device_class, area_id]] of Object.entries(SAFE)) { entities[id] = { entity_id: id, area_id, platform: 'demo' }; states[id] = { entity_id: id, state: 'off', attributes: { friendly_name, device_class }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() }; }

// energy: kWh used in the hour that starts at t
const sun = t => Math.max(0, Math.sin((new Date(t).getHours() - 6) / 12 * Math.PI)), use = t => 0.5 + (hash(String(Math.floor(t / HOUR))) % 90) / 100 + (new Date(t).getHours() > 16 ? 0.8 : 0);
const KWH = { 'sensor.demo_solar': t => sun(t) * 2.4, 'sensor.demo_grid_in': t => Math.max(0, use(t) - sun(t) * 2.4), 'sensor.demo_grid_out': t => Math.max(0, sun(t) * 2.4 - use(t)),
  'sensor.demo_grid_cost': t => KWH['sensor.demo_grid_in'](t) * 0.28, 'sensor.demo_ac': t => use(t) * 0.36, 'sensor.demo_ev': () => 0, 'sensor.demo_fridge': () => 0.05, 'sensor.demo_washer': t => (new Date(t).getHours() === 18 ? 0.6 : 0) };
const NAMES = { 'sensor.demo_ac': 'Air conditioning', 'sensor.demo_ev': 'Car charger', 'sensor.demo_fridge': 'Fridge', 'sensor.demo_washer': 'Washing machine' };
for (const [id, name] of Object.entries(NAMES)) states[id] = { entity_id: id, state: '100', attributes: { friendly_name: name, unit_of_measurement: 'kWh', device_class: 'energy', state_class: 'total_increasing' }, last_changed: new Date().toISOString() };
const next = (t, p) => { const d = new Date(t); if (p === 'month') d.setMonth(d.getMonth() + 1); else if (p === 'week') d.setDate(d.getDate() + 7); else if (p === 'day') d.setDate(d.getDate() + 1); else return t + (p === '5minute' ? 3e5 : HOUR); return +d; };
// the car's charges on top of the hourly use: the charger's own meter, the grid and its cost
const EV = { 'sensor.demo_ev': 1, 'sensor.demo_grid_in': 1, 'sensor.demo_grid_cost': 0.28 };
const total = (f, a, b) => { if (b - a <= HOUR) return f(a) * (b - a) / HOUR; const day = Array.from({ length: 24 }, (_, h) => f(a + h * HOUR)).reduce((x, y) => x + y, 0); return b - a >= 864e5 - HOUR ? day * (b - a) / 864e5 : 0; };
// the power sensors behind today's chart: the average W of the energy meters' curves (grid: + in, − out)
const WATTS = { 'sensor.solar_power': (a, b) => total(KWH['sensor.demo_solar'], a, b) * HOUR / (b - a) * 1000, 'sensor.grid_power': (a, b) => (total(KWH['sensor.demo_grid_in'], a, b) + chargedKwh(a, b) - total(KWH['sensor.demo_grid_out'], a, b)) * HOUR / (b - a) * 1000 };
const meanOf = (id, t) => { const n = Number(states[id]?.state); return Number.isFinite(n) ? n + wave(t, hash(id)) * (/humid/.test(id) ? 5 : /temp/.test(id) ? 1.3 : n * 0.2) : null; };
function statistics(m) {
  const end = Math.min(Date.now(), Date.parse(m.end_time || new Date().toISOString())), out = {};
  for (const id of m.statistic_ids) {
    const f = KWH[id], rows = []; if (!f && !states[id]) continue;
    for (let t = Date.parse(m.start_time), i = 0; t < end && i < 9000; i++) { const e = next(t, m.period); if (e > end && ['hour', '5minute'].includes(m.period)) break; if (f) rows.push({ start: t, end: e, change: total(f, t, Math.min(e, end)) + (EV[id] ? EV[id] * chargedKwh(t, Math.min(e, end)) : 0) }); else rows.push({ start: t, end: e, mean: WATTS[id] && ['hour', '5minute'].includes(m.period) ? WATTS[id](t, Math.min(e, end)) : meanOf(id, t) }); t = e; }
    out[id] = rows;
  }
  return out;
}
// the power now follows the same curves
const solarNow = Math.round(sun(Date.now()) * 2400);
states['sensor.solar_power'] = { ...states['sensor.solar_power'], state: String(solarNow) }; states['sensor.grid_power'] = { ...states['sensor.grid_power'], state: String(1380 + CHARGER - solarNow) };
// each thing last changed some time in the last hours, not all of them now
for (const [id, s] of Object.entries(states)) if (Date.now() - Date.parse(s.last_changed) < 6e4) states[id] = { ...s, last_changed: new Date(id === 'switch.ev_charger' ? Date.now() - 80 * 6e4 : Date.now() - (4 + hash(id) % 230) * 6e4).toISOString() };
// history: things switch a few times a day, at the same times on every visit
function history(m) {
  const a = Date.parse(m.start_time), b = Date.parse(m.end_time || new Date().toISOString()), out = {};
  for (const id of m.entity_ids) {
    const st = states[id], d = id.split('.')[0]; if (!st) continue; const h = hash(id), rows = [], tv = tvHistory(id), down = OFFLINE[entities[id]?.device_id];
    if (tv) { out[id] = tv.filter(x => x.lu * 1000 < b); continue; }
    if (SERIES[id]) { for (let t = a, was; t < b; t += 9e5) { const s = SERIES[id](t); if (s !== was) rows.push({ s: was = s, lu: t / 1000 }); } if (rows.length && isNaN(st.state) && rows.at(-1).s !== st.state) rows.push({ s: st.state, lu: Date.parse(st.last_changed) / 1000 }); out[id] = rows; continue; }
    if (down) { // a device that dropped off the network now and then
      const up = st.state === 'unavailable' ? 'off' : st.state; rows.push({ s: up, lu: a / 1000 });
      for (const [ago, min] of down) { const t = b - ago * HOUR; if (t > a) { rows.push({ s: 'unavailable', lu: t / 1000 }); if (t + min * 6e4 < b) rows.push({ s: up, lu: t / 1000 + min * 60 }); } }
      out[id] = rows; continue;
    }
    if (Number.isFinite(Number(st.state))) for (let t = a; t < b; t += 18e5) rows.push({ s: String(Math.round(meanOf(id, t) * 10) / 10), lu: t / 1000 });
    else {
      const other = SAFE[id] ? null : { on: 'off', off: 'on', open: 'closed', closed: 'open', locked: 'unlocked', unlocked: 'locked', home: 'not_home', playing: 'idle', cool: 'off', heat: 'off', cleaning: 'docked' }[st.state], n = ['light', 'binary_sensor'].includes(d) ? 6 : 2;
      let on = false; rows.push({ s: st.state, lu: a / 1000 });
      const door = /door|gate/.test(id) && ['off', 'closed', 'locked'].includes(st.state);
      if (door) for (let k = 0, t = a + (h % 90) * 6e4; t < b - 12e5; k++, t += (1.5 + (h >>> k % 9) % 50 / 10) * HOUR) { const at = new Date(t).getHours(); if (at > 6 && at < 23) rows.push({ s: other, lu: t / 1000 }, { s: st.state, lu: t / 1000 + 120 + (h >>> k % 7) % 9 * 60 }); } // opened for a few minutes, by day
      else if (other) for (let k = 0; k < n * 2; k++) { const t = a + (b - a) * (k + 0.2 + ((h >>> k) % 50) / 100) / (n * 2); on = !on; if (t < b - 6e5) rows.push({ s: on ? other : st.state, lu: t / 1000 }); }
      rows.push({ s: st.state, lu: (b - 6e5) / 1000 });
    }
    out[id] = rows;
  }
  return out;
}
// the cameras' recordings (Frigate): somebody walks past the front door whenever it is opened, a car comes and goes, a cat at night
let FRIG; const frig = () => (FRIG ||= (() => {
  const now = Date.now(), id = 'binary_sensor.front_door', rows = history({ entity_ids: [id], start_time: new Date(now - 864e5).toISOString() })[id] || [], opens = rows.filter((r, i) => i && r.s === 'on').map(r => r.lu * 1000);
  return frigate({ cams: CAM_PICS, gaps: { garden: [2, 5] }, walks: [...opens.map((t, i) => ['front_door', t - 9000, 42, 'person', i % 2 ? 'Sam' : 'Alex']), ...[2.2, 7.4, 13.1, 19.6].map(h => ['driveway', now - h * HOUR, 55, 'car']), ...[1.1, 2.45, 9.2].map(h => ['driveway', now - h * HOUR, 90, 'person']), ...[1.75, 2.7, 5.2].map(h => ['driveway', now - h * HOUR, 140, 'car', null, 'street']), ['driveway', now - 2.33 * HOUR, 40, 'cat'], ...[4.3, 16.8].map(h => ['garden', now - h * HOUR, 48, 'cat']), ['garden', now - 6.5 * HOUR, 300, 'person']] });
})());
const hassNow = () => ({ ...base, entities, user: { ...base.user, id: 'guest' }, states: { ...states }, config: { ...base.config, latitude: 48.2, longitude: 16.4, currency: 'EUR' }, callWS: async m => {
  const rec = /^(frigate\/|auth\/sign_path)/.test(m.type) ? frig().answer(m) : undefined; if (rec !== undefined) return rec;
  if (m.type === 'energy/get_prefs') return { energy_sources: [{ type: 'grid', stat_rate: 'sensor.grid_power', flow_from: [{ stat_energy_from: 'sensor.demo_grid_in', number_energy_price: 0.28 }], flow_to: [{ stat_energy_to: 'sensor.demo_grid_out' }] }, { type: 'solar', stat_energy_from: 'sensor.demo_solar', stat_rate: 'sensor.solar_power' }], device_consumption: Object.keys(NAMES).map(stat_consumption => ({ stat_consumption, name: NAMES[stat_consumption] })) };
  if (m.type === 'energy/info') return { cost_sensors: { 'sensor.demo_grid_in': 'sensor.demo_grid_cost' }, solar_forecast_domains: [] };
  if (m.type === 'recorder/statistics_during_period') return statistics(m);
  if (m.type === 'history/history_during_period') return history(m);
  if (m.type === 'config/auth/list') return PEOPLE;
  if (m.type === 'config_entries/get' && ['sonarr', 'radarr'].includes(m.domain)) return [{ entry_id: m.domain, state: 'loaded' }];
  if (m.type === 'media_source/browse_media') return browse(m.media_content_id);
  return base.callWS(m); },
  callService: async (d, s, data, target, notify, answer) => { if (answer) return { response: respond(d, s, data) }; act(d, s, data); setTimeout(push, 150); } });
const push = () => { window.hassObj = hassNow(); card.hass = window.hassObj; if (window.editor) window.editor.hass = window.hassObj; };
const put = (id, state, attrs = {}) => { const s = states[id]; if (s) states[id] = { ...s, state: state ?? s.state, attributes: { ...s.attributes, ...attrs }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() }; };

// a control → what the device would do
const ON = { cover: ['open', 'closed'], valve: ['open', 'closed'], lock: ['unlocked', 'locked'], media_player: ['playing', 'idle'], climate: ['heat', 'off'], vacuum: ['cleaning', 'docked'] };
function act(domain, service, data = {}) {
  if (domain === 'mqtt' && /request\/networkmap$/.test(data.topic)) return void setTimeout(() => window.demoScan?.(), 2500);
  if (domain === 'todo' || domain === 'calendar') return list(domain, service, data);
  for (const id of [].concat(data.entity_id || [])) {
    const st = states[id]; if (!st) continue; const d = id.split('.')[0], [on, off] = ON[d] || ['on', 'off'], is = st.state !== off && !['off', 'idle', 'closed', 'docked'].includes(st.state);
    if (service === 'toggle' || service === 'media_play_pause') put(id, is ? off : on);
    else if (service === 'press') press(id);
    else if (service === 'oscillate') put(id, null, { oscillating: data.oscillating }); else if (service === 'set_percentage') put(id, data.percentage ? 'on' : 'off', { percentage: data.percentage }); else if (service === 'set_humidity') put(id, null, { humidity: data.humidity });
    else if (service === 'set_preset_mode') put(id, null, { preset_mode: data.preset_mode }); else if (service === 'set_mode') put(id, null, { mode: data.mode }); else if (/media_(next|previous)_track/.test(service)) put(id, 'playing', { media_title: TRACKS[(TRACKS.indexOf(st.attributes.media_title) + (service === 'media_next_track' ? 1 : TRACKS.length - 1)) % TRACKS.length] });
    else if (service === 'turn_on') put(id, d === 'light' || !is ? on : null, data.brightness_pct != null ? { brightness: Math.round(data.brightness_pct * 2.55) } : data.rgb_color ? { rgb_color: data.rgb_color } : data.percentage != null ? { percentage: data.percentage } : {});
    else if (['turn_off', 'close_cover', 'close_valve', 'lock', 'return_to_base', 'media_stop', 'media_pause'].includes(service)) put(id, off, d === 'cover' ? { current_position: 0 } : {});
    else if (['open_cover', 'open_valve', 'unlock', 'start', 'clean_area', 'media_play'].includes(service)) put(id, on, d === 'cover' ? { current_position: 100 } : service === 'clean_area' ? { current_room: base.areas[[].concat(data.cleaning_area_id)[0]]?.name } : {}); // the vacuum drives to that room
    else if (service === 'set_cover_position') put(id, data.position ? 'open' : 'closed', { current_position: data.position });
    else if (service === 'set_temperature') put(id, null, { temperature: data.temperature });
    else if (service === 'set_hvac_mode') put(id, data.hvac_mode);
    else if (service === 'set_fan_mode') put(id, null, { fan_mode: data.fan_mode });
    else if (service === 'volume_set') put(id, null, { volume_level: data.volume_level });
    else if (service === 'set_value') put(id, String(data.value));
    else if (service === 'select_option') put(id, data.option);
    else if (service === 'select_source') { put(id, 'playing', { source: data.source, app_name: data.source, media_title: null }); if (data.source === 'Jellyfin') setTimeout(() => { put('media_player.jellyfin_living_room_tv', 'idle'); push(); }, 1500); } // the app opens on the TV
    else if (service === 'play_media') { const el = card.shadowRoot.querySelector(`[data-item="${data.media_content_id}"]`); put(id, 'playing', { media_title: el?.dataset.title || st.attributes.media_title, media_series_title: null, media_content_type: 'movie', media_position: 0, media_position_updated_at: new Date().toISOString(), entity_picture: el?.querySelector('img')?.src || null }); }
    else if (service === 'volume_mute') put(id, null, { is_volume_muted: data.is_volume_muted });
    else if (/^alarm_/.test(service)) put(id, service === 'alarm_disarm' ? 'disarmed' : service.replace('alarm_arm', 'armed'));
  }
}
const TRACKS = ['Evening Lights', 'Slow River', 'Paper Boats', 'Northern Window'];
// a button: the desk goes to a saved height, the 3D printer pauses, the fish are fed
function press(id) {
  put(id, new Date().toISOString());
  if (id === 'button.desk_sit' || id === 'button.desk_stand') put('number.desk_height', id.endsWith('sit') ? '73' : '112');
  if (id.startsWith('button.printer_')) put('sensor.printer_print_status', { pause: 'paused', resume: 'running', stop: 'idle' }[id.split('_')[1]]);
}
// what follows from it: the car draws from the grid only while it charges, a pump's power goes with its switch
function follow() {
  const on = states['switch.ev_charger'].state === 'on', car = Number(states['sensor.ev_power'].state) > 0;
  if (on !== car) { put('sensor.ev_power', on ? String(CHARGER) : '0'); put('switch.model_y_charge', on ? 'on' : 'off'); put('sensor.grid_power', String(Number(states['sensor.grid_power'].state) + (on ? CHARGER : -CHARGER))); }
  const pc = states['switch.gaming_pc'].state === 'on'; if (pc !== Number(states['sensor.gaming_pc_power'].state) > 50) { put('sensor.gaming_pc_power', pc ? '192' : '3'); put('sensor.gaming_pc_cpu_usage', pc ? '34' : '0'); }
  for (const [k, w] of [['well_pump', '420'], ['garden_pump', '380']]) { const w1 = states[`switch.${k}`].state === 'on' ? w : '0'; if (states[`sensor.${k}_power`].state !== w1) put(`sensor.${k}_power`, w1); }
}
// to-do items and calendar events: added, ticked off and deleted in this page only
function list(domain, service, d) {
  const id = [].concat(d.entity_id)[0];
  if (domain === 'calendar') {
    if (service === 'create_event') window.calEvents[id].push({ uid: `new${Date.now()}`, summary: d.summary, start: d.start_date ? { date: d.start_date } : { dateTime: new Date(d.start_date_time.replace(' ', 'T')).toISOString() }, end: d.end_date ? { date: d.end_date } : { dateTime: new Date(d.end_date_time.replace(' ', 'T')).toISOString() }, location: d.location, description: d.description });
    return;
  }
  const items = window.todoItems[id], one = [].concat(d.item || []), has = x => one.includes(x.uid) || one.includes(x.summary);
  if (service === 'add_item') items.push({ uid: `new${Date.now()}`, summary: d.item, status: 'needs_action', due: d.due_datetime || d.due_date });
  else if (service === 'update_item') items.filter(has).forEach(x => { if (d.status) x.status = d.status; if (d.rename) x.summary = d.rename; });
  else window.todoItems[id] = items.filter(x => (service === 'remove_completed_items' ? x.status !== 'completed' : !has(x)));
  put(id, String(window.todoItems[id].filter(x => x.status !== 'completed').length));
}
card._callNow = async (...a) => { act(...a); follow(); setTimeout(push, 150); return true; };
// the banner: set off a water leak, and stop it
const leak = document.getElementById('leak'), LEAK = 'binary_sensor.kitchen_leak';
leak.onclick = () => { const on = states[LEAK].state !== 'on'; put(LEAK, on ? 'on' : 'off'); push(); leak.textContent = on ? 'Stop the leak alert' : 'Try a leak alert'; };
leak.disabled = false;
// the banner, or ?show=playback (linked from the README): the Security tab with the cameras' recordings playing
const recs = document.getElementById('recs'), wait = ms => new Promise(r => setTimeout(r, ms));
recs.onclick = async () => {
  card._closeSheet?.(); card._setTab('security'); let b; for (let i = 0; i < 40 && !(b = card.shadowRoot.querySelector('#cams [data-act=pbmode][data-v=past]')); i++) await wait(50);
  if (b && !card._pb) b.click(); await wait(100); card._goCard('cams');
};
recs.disabled = false;
push(); await card._loadEPrefs?.(); card._loadHistory?.();
if (new URLSearchParams(location.search).get('show') === 'playback') recs.click();
