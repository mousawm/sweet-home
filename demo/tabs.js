// The online demo's tabs: their settings and the made-up devices, calendars, videos and history behind them.
// demo/build.mjs puts demoTabs around the test page's config (after demo/house.js); demo/demo.js asks the rest.
const HOUR = 36e5, DAY = 864e5, NOW = Date.now(), pad = n => String(n).padStart(2, '0');
const day0 = new Date().setHours(0, 0, 0, 0), dayAt = n => { const d = new Date(day0); d.setDate(d.getDate() + n); return d; };
const ymd = n => { const d = dayAt(n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }, at = (n, h, m = 0) => { const d = dayAt(n); d.setHours(h, m); return d.toISOString(); };
const svg = (w, h, s) => `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`)}`;
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

/* ---------- cameras: drawn pictures ("#": the card adds ?t=… to an address) ---------- */
const SKY = `<defs>${grad('s', '#6f9fd0', '#d6e8f7')}${grad('g', '#5d8a4a', '#3d6433')}${grad('w', '#efe7da', '#d9cdbb')}</defs>`;
const CAMS = {
  driveway: SKY + R(0, 0, 640, 200, 'url(#s)') + R(0, 190, 640, 170, 'url(#g)') + P('M190 200H430L600 360H40Z', '#5b6068') + P('M306 200h8l4 160h-16z', '#d5d8dc', 'opacity=".35"') + R(30, 70, 200, 135, 'url(#w)') + P('M15 75L130 18L245 75Z', '#4b3a35') + R(58, 105, 144, 100, '#c9ced4') + [118, 131, 144, 157, 170, 183].map(y => R(58, y, 144, 2, '#a4abb3')).join('')
    + C(560, 120, 62, '#39693a') + C(520, 150, 40, '#457a43') + R(552, 170, 14, 50, '#5b4330') + P('M300 262Q306 226 332 222H398Q424 226 430 262L446 272V318H284V272Z', '#c81e2b') + P('M312 260Q318 234 334 232H396Q412 234 418 260Z', '#1d2733') + R(290, 280, 30, 11, '#fff3c4', 'rx="5"') + R(410, 280, 30, 11, '#fff3c4', 'rx="5"') + R(336, 296, 58, 12, '#e5e7eb', 'rx="2"') + R(292, 312, 30, 20, '#15181d', 'rx="6"') + R(408, 312, 30, 20, '#15181d', 'rx="6"'),
  front_door: SKY + R(0, 0, 640, 360, 'url(#w)') + R(0, 290, 640, 70, '#8d8478') + R(214, 40, 200, 254, '#f8f4ec') + R(228, 52, 172, 240, '#7c2d12') + R(252, 74, 124, 74, '#9fc0dc') + R(312, 74, 4, 74, '#7c2d12') + R(252, 168, 52, 100, '#69260f') + R(324, 168, 52, 100, '#69260f') + C(386, 178, 7, '#e9b949') + R(196, 290, 236, 14, '#6d655b') + R(238, 304, 152, 20, '#4a4038', 'rx="3"')
    + R(456, 84, 22, 44, '#2b2f36', 'rx="5"') + R(460, 92, 14, 26, '#ffe3a3', 'rx="4"') + P('M500 238h72l-10 66h-52z', '#b45f34') + C(536, 200, 44, '#3c7a45') + C(512, 218, 26, '#4b8c50') + C(562, 214, 28, '#32693b') + R(96, 96, 78, 130, '#9fc0dc') + R(90, 90, 90, 8, '#fff') + R(90, 222, 90, 10, '#fff') + R(131, 96, 5, 130, '#fff'),
  garden: SKY + R(0, 0, 640, 170, 'url(#s)') + R(0, 140, 640, 50, '#3f6b3b') + R(0, 184, 640, 176, 'url(#g)') + C(96, 104, 66, '#39693a') + C(140, 132, 40, '#4a8048') + R(92, 150, 16, 76, '#5b4330') + R(470, 96, 118, 96, '#7a5538') + P('M456 98L529 58L602 98Z', '#363a42') + R(508, 122, 42, 70, '#5a3c26')
    + P('M196 236H500L574 332H108Z', '#d9d2c4') + P('M214 244H484L548 322H138Z', '#3fb0cf') + P('M236 262h70M340 276h84M220 296h96M390 304h70', 'none', 'stroke="#bfeaf5" stroke-width="3" stroke-linecap="round"'),
};
const cam = k => svg(640, 360, CAMS[k]) + '#';
export const CAM_PICS = Object.fromEntries(Object.keys(CAMS).map(k => [k, cam(k)]));

/* ---------- films, shows and music: made-up titles with drawn covers ---------- */
const ART = [
  (a, b) => C(150, 120, 52, b) + P('M0 330Q80 250 160 310T300 280V450H0Z', a) + P('M0 380Q90 320 180 370T300 350V450H0Z', '#0b1020', 'opacity=".55"'),
  (a, b) => P('M150 70L250 300H50Z', b) + P('M150 70L200 300H50Z', a, 'opacity=".6"') + R(0, 300, 300, 150, '#0b1020', 'opacity=".5"'),
  (a, b) => [0, 1, 2, 3].map(i => `<circle cx="150" cy="190" r="${36 + i * 34}" fill="none" stroke="${b}" stroke-width="7" opacity="${1 - i * 0.22}"/>`).join('') + C(150, 190, 16, a),
  (a, b) => [30, 85, 140, 195, 250].map((x, i) => R(x - 16, 300 - 60 - (i * 67) % 140, 40, 160 + (i * 67) % 140, i % 2 ? a : b)).join('') + C(220, 80, 26, '#fff8dc'),
];
const poster = (t, a, b, k) => { const w = t.toUpperCase().split(' '), l = w.length < 3 ? w : [w.slice(0, -1).join(' '), w.at(-1)];
  return svg(300, 450, `<defs>${grad('p', b, a)}</defs>${R(0, 0, 300, 450, 'url(#p)')}${ART[k](a, b === '#111827' ? '#fff' : '#ffffffcc')}${l.map((x, i) => `<text x="150" y="${l.length > 1 ? 385 + i * 32 : 402}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${Math.min(28, 380 / x.length)}" letter-spacing="1" fill="#fff">${x}</text>`).join('')}`); };
const TITLES = { // title: [colors, drawing, year, what it is about]
  'The Quiet Orbit': ['#1e1b4b', '#7c3aed', 2, 2025, 'Alone on a small station, an engineer starts to answer letters that were never sent to her.'], 'Harbour Lights': ['#0f3b57', '#f59e0b', 0, 2024, 'A lighthouse keeper and a stranded crew wait out the longest storm of the year.'],
  'Paper Kingdoms': ['#7f1d1d', '#f472b6', 1, 2023, 'Two sisters fold a city out of paper, and one morning it folds back.'], 'North of Winter': ['#0c4a6e', '#bae6fd', 1, 2025, 'A postal pilot flies the last route over the ice.'],
  'City of Lanterns': ['#3b0764', '#fb923c', 3, 2024, 'For one night, every lamp in the city tells the truth.'], 'The Last Orchard': ['#14532d', '#facc15', 0, 2022, 'A family has one summer to save the trees their grandfather planted.'],
  'Slow Train East': ['#422006', '#f97316', 0, 2026, 'Nine days, eleven strangers, one dining car.'], 'Glass Mountain': ['#164e63', '#a5f3fc', 1, 2026, 'The first climb of a peak that was not there last year.'],
  'Copper Street': ['#7c2d12', '#fdba74', 3, 2023, 'The neighbours of a small street share one workshop and too many secrets.'], 'Tidewater': ['#134e4a', '#5eead4', 0, 2024, 'A marine lab finds a song that comes back with every tide.'],
  'Signal Fires': ['#450a0a', '#fb7185', 2, 2025, 'Radio amateurs piece together a message nobody claims.'], 'Little Planets': ['#312e81', '#fde047', 2, 2025, 'Six children, six tiny planets, and a lot of homework.'],
};
const MOVIES = ['The Quiet Orbit', 'Harbour Lights', 'Paper Kingdoms', 'North of Winter', 'City of Lanterns', 'The Last Orchard'], SHOWS = ['Copper Street', 'Tidewater', 'Signal Fires', 'Little Planets'], EPS = ['The First Key', 'Low Water', 'Borrowed Time', 'A Quiet Room', 'Open Windows', 'What the River Kept'];
const pic = t => poster(t, ...TITLES[t].slice(0, 3)), hex = (k, n) => (k + n.toString(16)).padEnd(32, '0'), node = (o, extra) => ({ media_class: 'directory', media_content_type: 'video', ...o, ...extra });
const JF = 'media-source://jellyfin/', movie = (t, i) => node({ title: t, media_class: 'movie', media_content_id: JF + hex('a', i), thumbnail: pic(t), can_play: true, can_expand: false });
const LIB = { 'media-source://jellyfin': node({ title: 'Jellyfin', can_expand: true, children: [node({ title: 'Movies', media_content_id: JF + hex('d', 1), can_expand: true }), node({ title: 'Shows', media_content_id: JF + hex('d', 2), can_expand: true })] }),
  [JF + hex('d', 1)]: { title: 'Movies', children: MOVIES.map(movie) }, [JF + hex('d', 2)]: { title: 'Shows', children: SHOWS.map((t, i) => node({ title: t, media_class: 'tv_show', media_content_id: JF + hex('b', i), thumbnail: pic(t), can_play: false, can_expand: true })) } };
SHOWS.forEach((t, i) => {
  LIB[JF + hex('b', i)] = { title: t, thumbnail: pic(t), children: [1, 2].map(n => node({ title: `Season ${n}`, media_class: 'season', media_content_id: JF + hex('c', i * 16 + n), thumbnail: pic(t), can_play: false, can_expand: true })) };
  for (const n of [1, 2]) LIB[JF + hex('c', i * 16 + n)] = { title: `Season ${n}`, children: EPS.slice(0, 7 - n - (i % 2)).map((e, k) => node({ title: e, media_class: 'episode', media_content_id: JF + hex('e', i * 256 + n * 16 + k), can_play: true, can_expand: false })) };
});
const images = t => ({ poster: pic(t), fanart: pic(t) }), film = (t, o) => ({ title: t, year: TITLES[t][3], overview: TITLES[t][4], images: images(t), monitored: true, status: 'released', has_file: true, ...o });
const episode = (show, s, e, title, o) => ({ series_title: show, episode_identifier: `S${pad(s)}E${pad(e)}`, season_number: s, episode_number: e, title, overview: TITLES[show][4], network: 'Demo TV', runtime: 48, series_year: TITLES[show][3], series_status: 'continuing', images: images(show), monitored: true, ...o });
const NEXT = [['Copper Street', 3, 4, 'Open Windows', 0, 21], ['Tidewater', 2, 7, 'Low Water', 1, 20], ['Signal Fires', 1, 8, 'What the River Kept', 3, 21], ['Little Planets', 2, 2, 'A Quiet Room', 5, 18]];
const TORRENTS = { 'Slow Train East 2026 1080p': { status: 'downloading', percent_done: '62.4', eta: '0:18:00', ratio: '0.21', added_date: at(0, 0) }, 'Copper Street S03E03': { status: 'downloading', percent_done: '88.0', eta: '0:04:00', ratio: '0.10', added_date: at(0, 0) }, 'Tidewater S02E06': { status: 'uploading', percent_done: '100', ratio: '1.42', added_date: at(-1, 20) }, 'Harbour Lights 2024': { status: 'stalledUP', percent_done: '100', ratio: '2.10', added_date: at(-6, 20) } };
// what an action answers (sonarr.get_upcoming…)
export function respond(domain, service, data) {
  if (domain === 'sonarr' && service === 'get_upcoming') return { episodes: Object.fromEntries(NEXT.map(([show, s, e, t]) => { const x = episode(show, s, e, t); return [`${show} ${x.episode_identifier}`, x]; })) };
  if (domain === 'sonarr' && service === 'get_wanted') return { episodes: { a: episode('Signal Fires', 1, 5, 'Open Windows', { air_date: ymd(-12) }), b: episode('Little Planets', 2, 1, 'The First Key', { air_date: ymd(-3) }) } };
  if (domain === 'sonarr' && service === 'get_queue') return { shows: { q1: episode('Copper Street', 3, 3, 'Borrowed Time', { episode_title: 'Borrowed Time', progress: 88, tracked_download_state: 'downloading', time_left: '00:04:00', size: 2.1e9 }) } };
  if (domain === 'radarr' && service === 'get_movies') return { movies: Object.fromEntries([...MOVIES.map(t => film(t)), film('Slow Train East', { has_file: false }), film('Glass Mountain', { has_file: false, status: 'announced' })].map(m => [m.title, m])) };
  if (domain === 'radarr' && service === 'get_queue') return { movies: { q2: film('Slow Train East', { progress: 62, tracked_download_state: 'downloading', time_left: '00:18:00', size: 7.4e9 }) } };
  if (domain === 'qbittorrent' && service === 'get_torrents') return { torrents: Object.fromEntries(Object.entries(TORRENTS).filter(([, x]) => data.torrent_filter !== 'active' || /ing$/.test(x.status))) };
  return {};
}
export const browse = id => LIB[id] || { children: [] };

/* ---------- history that must fit together ---------- */
// the car charges every three days at 4.6 kW, 56 % → 80 %; the charge going on now began 80 minutes ago
const BEGAN = NOW - 80 * 6e4, CYCLE = 3 * DAY, LOW = 56, KW = 4.6, PER_H = KW / 75 * 100, FULL = (80 - LOW) / PER_H * HOUR, phase = t => ((t - BEGAN) % CYCLE + CYCLE) % CYCLE;
const charges = t => phase(t) < FULL, level = t => (phase(t) < FULL ? LOW + phase(t) / HOUR * PER_H : 80 - (phase(t) - FULL) / (CYCLE - FULL) * (80 - LOW));
export const CHARGER = KW * 1000;
export const chargedKwh = (a, b) => { let k = 0; for (let s = BEGAN, e = Date.now(); e > a && s > a - DAY; s -= CYCLE, e = s + FULL) k += Math.max(0, Math.min(b, e) - Math.max(a, s)) / HOUR * KW; return k; };
const tank = t => { const h = ((NOW - t) / HOUR % 24 + 24) % 24; return h < 10 ? 68 + 1.1 * h : h < 14 ? 79 - (h - 10) * 5.5 : 57 + (h - 14) * 1.1; }; // filled every night, used by day
export const SERIES = { 'sensor.driveway_last_recognized_face': t => (t > NOW - 20 * 6e4 ? 'Alex' : 'None'), 'sensor.ev_battery': t => String(Math.round(level(t))), 'switch.ev_charger': t => (charges(t) ? 'on' : 'off'), 'sensor.model_y_odometer': t => String(Math.round(25175 - (NOW - t) / DAY * 38)), 'sensor.water_tank': t => tank(t).toFixed(1) };
// when a device was offline: [hours ago, minutes]
export const OFFLINE = { zb_garage: [[3.1, 1e4]], zb_garden: [[20.5, 26], [9.2, 14]], zb_bath: [[15.4, 41]], lr_speaker: [[12.7, 8], [5.6, 19]] };
// what the TVs played today, as parts of the day so far: [from, to, app]
const TV = { 'media_player.living_room_tv': [[0.34, 0.37, 'YouTube'], [0.5, 0.53, 'Spotify'], [0.7, 0.76, 'Netflix'], [0.96, 1, 'YouTube']], 'media_player.bedroom_tv': [[0.34, 0.36, 'YouTube Kids'], [0.66, 0.705, 'Disney+'], [0.72, 0.735, 'Vectorunit']] };
const span = NOW - day0, watched = id => String(Math.round(TV[id].reduce((a, [x, y]) => a + (y - x) * span / HOUR, 0) * 100) / 100);
export const tvHistory = id => TV[id] && [{ s: 'idle', a: {}, lu: day0 / 1000 }, ...TV[id].flatMap(([a, b, app_name]) => [{ s: 'playing', a: { app_name }, lu: (day0 + a * span) / 1000 }, ...(b < 1 ? [{ s: 'idle', a: {}, lu: (day0 + b * span) / 1000 }] : [])])];

/* ---------- Zigbee: [key, name, area, router, link quality, model, its entities, through] ---------- */
const ZIGBEE = [['zb_kitchen', 'Kitchen Plug', 'kitchen', 1, 196, 'TRETAKT', ['switch.coffee_machine']], ['zb_hall', 'Hallway Bulb', 'hallway', 1, 172, 'LED1924G9', ['light.hallway']], ['zb_land', 'Bathroom Towel Plug', 'ensuite', 1, 148, 'ZBMINIR2', ['switch.towel_warmer'], 'zb_hall'], ['zb_garage', 'Garage Relay', 'garage', 1, 0, 'ZBMINI-L2', ['light.garage'], 'zb_hall'],
  ['zb_motion', 'Hallway Motion', 'hallway', 0, 134, 'RTCGQ11LM', ['binary_sensor.hallway_motion'], 'zb_hall'], ['zb_office', 'Office Motion', 'office', 0, 118, 'RTCGQ11LM', ['binary_sensor.office_motion'], 'zb_land'], ['zb_bath', 'Bathroom Climate', 'ensuite', 0, 122, 'SNZB-02', ['sensor.ensuite_temperature', 'sensor.ensuite_humidity'], 'zb_land'], ['zb_kids', 'Kids Room Climate', 'kids_room', 0, 104, 'SNZB-02', ['sensor.kids_room_temperature', 'sensor.kids_room_humidity'], 'zb_land'],
  ['zb_kitchent', 'Kitchen Climate', 'kitchen', 0, 160, 'SNZB-02', ['sensor.kitchen_temperature'], 'zb_kitchen'], ['zb_leak', 'Kitchen Leak Sensor', 'kitchen', 0, 142, 'SJCGQ11LM', ['binary_sensor.kitchen_leak'], 'zb_kitchen'], ['zb_garden', 'Garden Valve', 'garden', 0, 41, 'SWV-BSP', ['valve.garden'], 'zb_kitchen'], ['zb_fridge', 'Fridge Sensor', 'kitchen', 0, 151, 'WSDCGQ11LM', ['sensor.fridge_temperature'], 'zb_kitchen']];
const COORD = '0x00124b0024c1aa01', ieee = k => `0x00158d0001a2b3${pad(ZIGBEE.findIndex(z => z[0] === k) + 10)}`;
const netmap = () => ({ status: 'ok', data: { type: 'raw', routes: false, value: { nodes: [{ ieeeAddr: COORD, type: 'Coordinator' }, ...ZIGBEE.map(z => ({ ieeeAddr: ieee(z[0]), type: z[3] ? 'Router' : 'EndDevice' }))],
  links: [...ZIGBEE.map(z => [z[0], z[7], z[4] || 60, 1]), ['zb_hall', 'zb_kitchen', 128, 2], ['zb_land', 'zb_kitchen', 86, 2]].map(([k, via, linkquality, relationship]) => ({ source: { ieeeAddr: ieee(k) }, target: { ieeeAddr: via ? ieee(via) : COORD }, linkquality, relationship })) } } });

const DIM = { supported_color_modes: ['brightness'], color_mode: 'brightness' }, WATT = { device_class: 'power', unit_of_measurement: 'W' }, BAT = { device_class: 'battery', unit_of_measurement: '%' };
const AC = (current_temperature, temperature) => ({ temperature, current_temperature, hvac_modes: ['off', 'heat', 'cool', 'auto'], fan_modes: ['auto', 'low', 'high'], fan_mode: 'auto', min_temp: 16, max_temp: 30 });

export function demoTabs(config, hass, st) {
  // [entity, state, name, attributes, what the registry says]
  const put = (id, state, friendly_name, attrs = {}, reg) => { hass.states[id] = st(id, state, { ...hass.states[id]?.attributes, friendly_name, ...attrs }); if (reg) hass.entities[id] = { platform: 'demo', ...hass.entities[id], entity_id: id, ...reg }; };
  // home and climate
  put('person.sam', 'not_home', 'Sam'); put('climate.living_room_ac', 'heat', 'Living Room AC', AC(23.4, 23), { area_id: 'living_room' }); put('climate.office_ac', 'off', 'Office AC', AC(22.1, 21), { area_id: 'office' });
  // security
  for (const [k, name] of [['driveway', 'Driveway'], ['front_door', 'Front Door'], ['garden', 'Garden']]) { put(`camera.${k}`, 'idle', name, { entity_picture: cam(k), client_id: 'frigate', camera_name: k }); put(`binary_sensor.${k}_person_occupancy`, 'off', `${name} Person`, { device_class: 'occupancy' }); }
  put('sensor.driveway_last_recognized_face', 'Alex', 'Driveway Last Recognized Face', {}); hass.states['sensor.driveway_last_recognized_face'].last_changed = new Date(NOW - 12 * 6e4).toISOString(); // face recognition
  // energy and the car
  put('sensor.ev_battery', String(Math.round(level(NOW))), 'Model Y Battery'); put('sensor.ev_range', '308', 'Model Y Range'); put('sensor.ev_power', String(CHARGER), 'EV Power', WATT); put('number.model_y_charge_current', '20', 'Model Y Charge current'); put('select.model_y_seat_heater_front_left', 'low', 'Model Y Seat heater front left');
  put('climate.model_y_climate', 'heat_cool', 'Model Y Climate', { current_temperature: 19 }); for (const c of ['front_left', 'front_right', 'rear_left', 'rear_right']) put(`sensor.model_y_tire_pressure_${c}`, c === 'rear_left' ? '2.2' : '2.9', `Model Y Tire pressure ${c.replace('_', ' ')}`); put('sensor.model_y_inside_temperature', '19', 'Model Y Inside temperature');
  // water and garden
  const min = { unit_of_measurement: 's', min: 0, max: 3600, step: 60 };
  put('sensor.water_tank', '68', 'Water Tank', { unit_of_measurement: '%', icon: 'mdi:water' }); put('sensor.water_temperature', '17.5', 'Water Temperature', { device_class: 'temperature', unit_of_measurement: '°C' }); put('switch.well_pump', 'off', 'Well Pump'); put('sensor.well_pump_power', '0', 'Well Pump Power');
  put('switch.garden_pump', 'on', 'Garden Pump', {}, { device_id: 'pump2' }); put('sensor.garden_pump_power', '380', 'Garden Pump Power', WATT, { device_id: 'pump2' }); hass.devices.pump2 = { id: 'pump2', name: 'Garden Pump' };
  put('valve.flower_beds', 'closed', 'Flower Beds'); put('valve.hedge', 'closed', 'Hedge'); for (const [k, v] of [['lawn', 900], ['beds', 600], ['hedge', 1200], ['drip', 1800]]) put(`number.${k}_duration`, String(v), `${k} duration`, min);
  put('input_boolean.water_tomorrow', 'on', 'Water tomorrow'); put('input_datetime.watering_time', '06:30:00', 'Watering time', { has_time: true, has_date: false }); put('sensor.next_irrigation', dayAt(1).toLocaleDateString(hass.language || 'en', { weekday: 'long' }), 'Next watering');
  // media
  const APPS = ['Netflix', 'YouTube', 'Jellyfin', 'Spotify'], tvOf = o => ({ device_class: 'tv', source_list: APPS, ...o });
  put('media_player.living_room_tv', 'playing', 'Living Room TV', tvOf({ app_name: 'YouTube', source: 'YouTube', media_title: 'Northern Lights in 4K', supported_features: 1 | 4 | 8 | 128 | 256 | 512 | 2048 | 4096 | 16384 })); put('media_player.bedroom_tv', 'idle', 'Bedroom TV', tvOf({ volume_level: 0.2, supported_features: 1 | 4 | 8 | 128 | 256 | 2048 | 16384 }), { area_id: 'bedroom' });
  put('sensor.living_room_tv_today', watched('media_player.living_room_tv'), 'Living Room TV today', { device_class: 'duration', unit_of_measurement: 'h' }); put('sensor.kids_tv_today', watched('media_player.bedroom_tv'), 'Kids TV today', { device_class: 'duration', unit_of_measurement: 'h' });
  const lim = { options: ['No limit', '1 hour', '2 hours', '3 hours', '4 hours', '6 hours'] }; put('input_select.tv_limit', '4 hours', 'TV daily limit', lim); put('input_select.kids_limit', '2 hours', 'Kids daily limit', lim);
  put('input_boolean.kids_block', 'off', 'Kids Block'); put('input_boolean.kids_force_unblock', 'off', 'Kids Force Unblock');
  put('media_player.soundbar', 'playing', 'Soundbar', { volume_level: 0.4, supported_features: 4 | 8 | 128 | 256 }, { device_id: 'lr_speaker' }); hass.devices.lr_speaker = { id: 'lr_speaker', name: 'Soundbar' };
  put('light.tv_backlight', 'on', 'TV Backlight', { brightness: 170, rgb_color: [120, 90, 255], supported_color_modes: ['rgb'], color_mode: 'rgb' }); put('select.tv_backlight_effect', 'Cinema', 'Effect', { options: ['Cinema', 'Music', 'Aurora', 'Solid'] });
  put('media_player.kitchen_speaker', 'playing', 'Kitchen', { entity_picture: svg(300, 300, `<defs>${grad('m', '#1e3a8a', '#0f172a')}</defs>${R(0, 0, 300, 300, 'url(#m)')}${C(205, 90, 42, '#fef9c3')}${[0, 1, 2, 3].map(i => R(40, 190 + i * 22, 220 - i * 30, 6, '#93c5fd', `opacity="${0.8 - i * 0.18}" rx="3"`)).join('')}`) });
  // media server
  const ms = (platform, dev, name) => { hass.devices[dev] = { id: dev, name }; return (id, state, fn, attrs) => put(id, state, fn, attrs, { platform, device_id: dev }); }, jf = ms('jellyfin', 'jf', 'Jellyfin'), so = ms('sonarr', 'sonarr', 'Sonarr'), ra = ms('radarr', 'radarr', 'Radarr'), qb = ms('qbittorrent', 'qbt', 'qBittorrent');
  jf('sensor.jellyfin_active_clients', '2', 'Active clients'); const seen = m => ({ media_duration: 6600, media_position: m * 60, media_position_updated_at: new Date(NOW).toISOString(), supported_features: 512 });
  const ses = (dev, model) => { hass.devices[dev] = { id: dev, name: model, model }; return (id, state, fn, attrs) => put(id, state, fn, attrs, { platform: 'jellyfin', device_id: dev }); };
  ses('jf_tablet', 'Jellyfin iPad')('media_player.jellyfin_tablet', 'playing', 'Family Tablet', { ...seen(41), media_title: 'Harbour Lights', media_content_type: 'movie', entity_picture: pic('Harbour Lights') }); ses('jf_tv', 'Jellyfin for Android TV')('media_player.jellyfin_living_room_tv', 'paused', 'Living Room TV', { ...seen(12), media_duration: 2880, media_title: 'Low Water', media_series_title: 'Tidewater', media_season: 2, media_episode: 6, media_content_type: 'tvshow', entity_picture: pic('Tidewater') });
  so('sensor.sonarr_upcoming', String(NEXT.length), 'Upcoming'); so('sensor.sonarr_wanted', '2', 'Wanted'); so('sensor.sonarr_queue', '1', 'Queue'); so('sensor.sonarr_shows', '46', 'Shows'); so('sensor.sonarr_disk_space', '3120', 'Disk space', { '/media': '3120.00/8000.00GB (39.00%)', unit_of_measurement: 'GB' }); so('calendar.sonarr', 'off', 'Sonarr');
  ra('sensor.radarr_movies', '212', 'Movies'); ra('sensor.radarr_queue', '1', 'Queue'); ra('calendar.radarr', 'off', 'Radarr');
  for (const [k, v, u] of [['download_speed', '11.4', 'MB/s'], ['upload_speed', '1.8', 'MB/s'], ['status', 'up_down'], ['connection_status', 'connected'], ['active_torrents', '3'], ['all_torrents', '4'], ['errored_torrents', '0'], ['global_ratio', '1.34']]) qb(`sensor.qbittorrent_${k}`, v, k.replace(/_/g, ' '), u ? { unit_of_measurement: u } : {});
  hass.services = { ...hass.services, qbittorrent: { get_torrents: {} } };
  // Zigbee2MQTT: the devices, and what it says over MQTT to a card that listens
  hass.devices.z2mb = { id: 'z2mb', name: 'Zigbee2MQTT Bridge', identifiers: [['mqtt', `zigbee2mqtt_bridge_${COORD}`]] }; put('binary_sensor.zigbee2mqtt_bridge_connection_state', 'on', 'Connection state', { device_class: 'connectivity' }, { platform: 'mqtt', device_id: 'z2mb' });
  for (const [k, name, area_id, router, lqi, model, ids] of ZIGBEE) {
    const off = !lqi, ago = new Date(NOW - (off ? 3.1 * HOUR : 4 * 6e4)).toISOString(), reg = { platform: 'mqtt', device_id: k };
    hass.devices[k] = { id: k, name, area_id, model, manufacturer: 'Made-up', identifiers: [['mqtt', `zigbee2mqtt_${ieee(k)}`]] };
    put(`sensor.${k}_linkquality`, off ? 'unavailable' : String(lqi), `${name} Linkquality`, { unit_of_measurement: 'lqi' }, reg); put(`sensor.${k}_last_seen`, ago, `${name} Last seen`, { device_class: 'timestamp' }, reg); if (!router) put(`sensor.${k}_battery`, String(40 + lqi % 60), `${name} Battery`, BAT, reg);
    for (const id of ids) { if (hass.states[id]) hass.states[id] = { ...hass.states[id], ...(off ? { state: 'unavailable' } : {}) }; hass.entities[id] = { area_id, ...hass.entities[id], entity_id: id, ...reg }; }
    if (off) for (const id of [`sensor.${k}_linkquality`, ...ids]) hass.states[id] = { ...hass.states[id], last_changed: ago, last_updated: ago };
  }
  const sub = hass.connection.subscribeMessage, say = (t, p, kept = true) => window.mqttSend(`zigbee2mqtt/${t}`, p, kept);
  hass.connection.subscribeMessage = async (cb, m) => {
    if (m?.type === 'weather/subscribe_forecast') { const SKY = ['partlycloudy', 'sunny', 'rainy', 'cloudy', 'sunny', 'partlycloudy', 'rainy'], hourly = m.forecast_type === 'hourly';
      cb({ type: m.forecast_type, forecast: Array.from({ length: hourly ? 24 : 7 }, (_, i) => { const t = hourly ? new Date(Math.ceil(NOW / HOUR) * HOUR + i * HOUR) : dayAt(i); return { datetime: t.toISOString(), condition: SKY[hourly ? i >> 2 & 3 : i], precipitation_probability: [10, 0, 70, 30, 0, 15, 60][i % 7], wind_speed: 8 + i % 5, humidity: 60, temperature: hourly ? Math.round(10 + 4 * Math.sin((t.getHours() - 8) / 12 * Math.PI)) : 13 + i % 4, ...(hourly ? {} : { templow: 5 + i % 3 }) }; }) }); return () => {}; }
    const un = await sub(cb, m), t = m?.topic || '';
    setTimeout(() => {
      if (t.endsWith('bridge/devices')) say('bridge/devices', [{ ieee_address: COORD, type: 'Coordinator' }, ...ZIGBEE.map(z => ({ ieee_address: ieee(z[0]), type: z[3] ? 'Router' : 'EndDevice', friendly_name: z[1], power_source: z[3] ? 'Mains (single phase)' : 'Battery' }))]);
      else if (t.endsWith('bridge/info')) say('bridge/info', { version: '2.6.3', coordinator: { type: 'EmberZNet' }, network: { channel: 25 }, config: { availability: { enabled: true }, advanced: { last_seen: 'ISO_8601' } } });
      else if (t.endsWith('bridge/state')) say('bridge/state', { state: 'online' });
      else if (t.endsWith('bridge/response/networkmap')) say('bridge/response/networkmap', netmap());
      else if (t === 'zigbee2mqtt/+/availability') for (const z of ZIGBEE) say(`${z[1]}/availability`, { state: z[4] ? 'online' : 'offline' });
    });
    return un;
  };
  window.demoScan = () => say('bridge/response/networkmap', netmap(), false);
  // calendars and lists (Calendar & To-do): around today, all through the month
  const ev = (n, h, summary, mins = 60, location) => ({ uid: `${summary}${n}`, summary, start: { dateTime: at(n, h) }, end: { dateTime: new Date(Date.parse(at(n, h)) + mins * 6e4).toISOString() }, ...(location ? { location } : {}) }), all = (n, summary, days = 1) => ({ uid: `${summary}${n}`, summary, start: { date: ymd(n) }, end: { date: ymd(n + days) } });
  const weeks = f => [-28, -21, -14, -7, 0, 7, 14, 21, 28].map(f);
  window.calEvents = { 'calendar.bins': weeks((n, i) => all(n + 1, i % 2 ? 'Paper' : 'Yellow bin')), 'calendar.family': [...weeks(n => ev(n, 17, 'Piano lesson', 45, 'Music School')), ...weeks(n => ev(n + 3, 18, 'Football', 90, 'Stadium')), ev(0, 19, 'Dinner with Sam', 120), ev(1, 9, 'Dentist', 30, 'City Dental'), ev(5, 20, 'Cinema', 150), all(9, 'Weekend by the lake', 3), all(-9, 'School trip'), ev(-4, 11, 'Car service', 60), all(16, 'Grandma’s birthday')],
    'calendar.sonarr': NEXT.map(([show, s, e, t, n, h]) => ({ summary: `${show} - S${pad(s)}E${pad(e)} - ${t}`, start: { dateTime: at(n, h) }, end: { dateTime: at(n, h + 1) } })), 'calendar.radarr': [{ summary: 'Glass Mountain', start: { date: ymd(2) }, end: { date: ymd(3) }, release_type: 'digitalRelease', description: TITLES['Glass Mountain'][4] }, { summary: 'North of Winter', start: { date: ymd(6) }, end: { date: ymd(7) }, release_type: 'physicalRelease', description: TITLES['North of Winter'][4] }] };
  const item = (uid, summary, due, status = 'needs_action') => ({ uid, summary, status, ...(due != null ? { due: ymd(due) } : {}) });
  window.todoItems = { 'todo.shopping': [item('s1', 'Milk', 0), item('s2', 'Bread'), item('s3', 'Tomatoes'), item('s4', 'Eggs', null, 'completed'), item('s5', 'Coffee', null, 'completed')], 'todo.chores': [item('c1', 'Vacuum the stairs', 0), item('c2', 'Water the plants', 1), item('c3', 'Change the filter', null, 'completed')] };
  put('todo.shopping', '3', 'Shopping'); put('todo.chores', '2', 'Chores');

  const p = config.panels;
  return { ...config, panels: { ...p,
    security: { ...p.security, alarm: 'alarm_control_panel.home', locks: ['lock.front_door', 'lock.garage_side', 'lock.home_safe', 'lock.shed'], doors: ['binary_sensor.front_door', 'binary_sensor.balcony_door', 'cover.garage_door'], cameras: ['camera.driveway', 'camera.front_door', 'camera.garden'] },
    calendar: { entities: [{ entity: 'calendar.bins', color: '#fbbf24' }, { entity: 'calendar.family', color: '#f472b6' }], todo: ['todo.shopping', 'todo.chores'] },
    car: { ...p.car, energy_per_charge: undefined, energy_month: undefined, model: 'tesla_model_y', capacity: 75, energy_meter: 'sensor.demo_ev' },
    water: { tank: 'sensor.water_tank', temperature: 'sensor.water_temperature', pumps: ['switch.well_pump', { entity: 'switch.garden_pump', show: 'both' }], entities: ['sensor.water_flow', 'valve.garden'] },
    irrigation: { zones: [['valve.garden', 'Front lawn', 'lawn'], ['valve.flower_beds', 'Flower beds', 'beds'], ['valve.hedge', 'Hedge', 'hedge'], ['switch.drip_zone', 'Drip line', 'drip']].map(([entity, name, k]) => ({ entity, name, duration: `number.${k}_duration` })), interval: 'input_select.irrigate_every', next: 'sensor.next_irrigation', tomorrow: 'input_boolean.water_tomorrow', time: 'input_datetime.watering_time' },
    media: { player: ['media_player.living_room_tv', 'media_player.bedroom_tv'], buttons: [{ entity: 'script.movie_night', name: 'Movie Night', icon: 'mdi:movie-open' }, { entity: 'light.tv_backlight', name: 'Backlight', icon: 'mdi:television-ambient-light' }],
      app_names: { Vectorunit: 'Buggy Racing' },
      screen_time: [{ name: 'Everyone', tv: 'media_player.living_room_tv', watch_timer: 'sensor.living_room_tv_today', limit_select: 'input_select.tv_limit' }, { name: 'Kids', icon: 'mdi:teddy-bear', tv: 'media_player.bedroom_tv', watch_timer: 'sensor.kids_tv_today', limit_select: 'input_select.kids_limit', block_switch: 'input_boolean.kids_block', unblock_switch: 'input_boolean.kids_force_unblock' }] },
    media_server: { integration: 'jellyfin', jellyfin_tv: { name: 'Living Room TV' } }, tv_light: { light: 'light.tv_backlight', selects: ['select.tv_backlight_effect'], speakers: ['media_player.soundbar', 'media_player.kitchen_speaker'] } } };
}
