// The online demo's pretend Home Assistant: a tap changes the made-up home's states, and history and energy are made up too.
// Loaded after the test page (window.card, window.hassObj). Nothing leaves this page.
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
  'sensor.demo_grid_cost': t => KWH['sensor.demo_grid_in'](t) * 0.28, 'sensor.demo_ac': t => use(t) * 0.36, 'sensor.demo_ev': t => (new Date(t).getHours() > 20 ? 0.45 : 0.02), 'sensor.demo_fridge': () => 0.05, 'sensor.demo_washer': t => (new Date(t).getHours() === 18 ? 0.6 : 0) };
const NAMES = { 'sensor.demo_ac': 'Air conditioning', 'sensor.demo_ev': 'Car charger', 'sensor.demo_fridge': 'Fridge', 'sensor.demo_washer': 'Washing machine' };
for (const [id, name] of Object.entries(NAMES)) states[id] = { entity_id: id, state: '100', attributes: { friendly_name: name, unit_of_measurement: 'kWh', device_class: 'energy' }, last_changed: new Date().toISOString() };
const next = (t, p) => { const d = new Date(t); if (p === 'month') d.setMonth(d.getMonth() + 1); else if (p === 'week') d.setDate(d.getDate() + 7); else if (p === 'day') d.setDate(d.getDate() + 1); else return t + (p === '5minute' ? 3e5 : HOUR); return +d; };
const total = (f, a, b) => { if (b - a <= HOUR) return f(a) * (b - a) / HOUR; const day = Array.from({ length: 24 }, (_, h) => f(a + h * HOUR)).reduce((x, y) => x + y, 0); return b - a >= 864e5 - HOUR ? day * (b - a) / 864e5 : 0; };
const meanOf = (id, t) => { const n = Number(states[id]?.state); return Number.isFinite(n) ? n + wave(t, hash(id)) * (/humid/.test(id) ? 5 : /temp/.test(id) ? 1.3 : n * 0.2) : null; };
function statistics(m) {
  const end = Math.min(Date.now(), Date.parse(m.end_time || new Date().toISOString())), out = {};
  for (const id of m.statistic_ids) {
    const f = KWH[id], rows = []; if (!f && !states[id]) continue;
    for (let t = Date.parse(m.start_time), i = 0; t < end && i < 9000; i++) { const e = next(t, m.period); if (f) rows.push({ start: t, end: e, change: total(f, t, Math.min(e, end)) }); else rows.push({ start: t, end: e, mean: meanOf(id, t) }); t = e; }
    out[id] = rows;
  }
  return out;
}
// history: things switch a few times a day, at the same times on every visit
function history(m) {
  const a = Date.parse(m.start_time), b = Date.parse(m.end_time || new Date().toISOString()), out = {};
  for (const id of m.entity_ids) {
    const st = states[id], d = id.split('.')[0]; if (!st) continue; const h = hash(id), rows = [];
    if (Number.isFinite(Number(st.state))) for (let t = a; t < b; t += 18e5) rows.push({ s: String(Math.round(meanOf(id, t) * 10) / 10), lu: t / 1000 });
    else {
      const other = SAFE[id] ? null : { on: 'off', off: 'on', open: 'closed', closed: 'open', locked: 'unlocked', unlocked: 'locked', home: 'not_home', playing: 'idle', cool: 'off', cleaning: 'docked' }[st.state], n = ['light', 'binary_sensor'].includes(d) ? 6 : 2;
      let on = false; rows.push({ s: st.state, lu: a / 1000 });
      if (other) for (let k = 0; k < n * 2; k++) { const t = a + (b - a) * (k + 0.2 + ((h >> k) % 50) / 100) / (n * 2); on = !on; if (t < b - 6e5) rows.push({ s: on ? other : st.state, lu: t / 1000 }); }
      rows.push({ s: st.state, lu: (b - 6e5) / 1000 });
    }
    out[id] = rows;
  }
  return out;
}
const hassNow = () => ({ ...base, entities, user: { ...base.user, id: 'guest' }, states: { ...states }, config: { ...base.config, latitude: 48.2, longitude: 16.4, currency: 'EUR' }, callWS: async m => {
  if (m.type === 'energy/get_prefs') return { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.demo_grid_in', stat_rate: 'sensor.grid_power', number_energy_price: 0.28 }], flow_to: [{ stat_energy_to: 'sensor.demo_grid_out' }] }, { type: 'solar', stat_energy_from: 'sensor.demo_solar', stat_rate: 'sensor.solar_power' }], device_consumption: Object.keys(NAMES).map(stat_consumption => ({ stat_consumption, name: NAMES[stat_consumption] })) };
  if (m.type === 'energy/info') return { cost_sensors: { 'sensor.demo_grid_in': 'sensor.demo_grid_cost' }, solar_forecast_domains: [] };
  if (m.type === 'recorder/statistics_during_period') return statistics(m);
  if (m.type === 'history/history_during_period') return history(m);
  if (m.type === 'config/auth/list') return PEOPLE;
  return base.callWS(m); } });
const push = () => { window.hassObj = hassNow(); card.hass = window.hassObj; if (window.editor) window.editor.hass = window.hassObj; };
const put = (id, state, attrs = {}) => { const s = states[id]; if (s) states[id] = { ...s, state: state ?? s.state, attributes: { ...s.attributes, ...attrs }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() }; };

// a control → what the device would do
const ON = { cover: ['open', 'closed'], valve: ['open', 'closed'], lock: ['unlocked', 'locked'], media_player: ['playing', 'idle'], climate: ['cool', 'off'], vacuum: ['cleaning', 'docked'] };
function act(domain, service, data = {}) {
  for (const id of [].concat(data.entity_id || [])) {
    const st = states[id]; if (!st) continue; const d = id.split('.')[0], [on, off] = ON[d] || ['on', 'off'], is = st.state !== off && !['off', 'idle', 'closed', 'docked'].includes(st.state);
    if (service === 'toggle' || service === 'media_play_pause') put(id, is ? off : on);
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
    else if (/^alarm_/.test(service)) put(id, service === 'alarm_disarm' ? 'disarmed' : service.replace('alarm_arm', 'armed'));
  }
}
card._callNow = async (...a) => { act(...a); setTimeout(push, 150); return true; };
// the banner: set off a water leak, and stop it
const leak = document.getElementById('leak'), LEAK = 'binary_sensor.kitchen_leak';
leak.onclick = () => { const on = states[LEAK].state !== 'on'; put(LEAK, on ? 'on' : 'off'); push(); leak.textContent = on ? 'Stop the leak alert' : 'Try a leak alert'; };
leak.disabled = false;
push(); await card._loadEPrefs?.(); card._loadHistory?.();
