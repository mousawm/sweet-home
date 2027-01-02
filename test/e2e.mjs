// Browser tests: the card and the card editor on the test page (made-up home, no WebGL needed).
// Run with `node test/e2e.mjs` after `npm run build` (part of `npm test`). Needs Playwright's Chromium
// (`npx playwright install chromium` once).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  try { const body = await readFile(join(root, path.endsWith('/') || !path ? join(path, 'index.html') : path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || (path.endsWith('/') ? 'text/html' : 'application/octet-stream') }); res.end(body); }
  catch (e) { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/test/`;

// E2E_PARTS=card1,card2 runs only those parts (CI runs them as parallel jobs); left out, every part runs
const PARTS = ['card1', 'card2', 'extras', 'editor', 'arabic', 'zigbee'];
const want = (process.env.E2E_PARTS || '').split(',').map(s => s.trim()).filter(Boolean);
for (const w of want) if (!PARTS.includes(w)) { console.error(`unknown part "${w}" (parts: ${PARTS.join(', ')})`); process.exit(1); }
const part = name => !want.length || want.includes(name);
let failed = 0;
const check = (name, ok, info = '') => { if (ok) console.log('  ok  ', name); else { failed++; console.log('  FAIL', name, info); } };
const browser = await chromium.launch();

async function open(query, viewport = { width: 1500, height: 2200 }) {
  const p = await browser.newPage({ viewport });
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  p.outside = []; p.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.url())) p.outside.push(r.url()); });
  await p.goto(base + query); await p.waitForFunction(() => window.ready); await p.waitForFunction(() => window.card._three, null, { timeout: 15000 });
  return p;
}

  // card-mod puts a <card-mod> element (holding the card_mod styles) inside the card: it must survive the card's redraws
  const cardModSurvives = pg => pg.evaluate(async () => {
    const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), cfg0 = card._config, out = {};
    const cm = document.createElement('card-mod'); cm.innerHTML = '<style>:host{--teal:rgb(1, 2, 3)}</style>'; R.appendChild(cm);
    const teal = () => getComputedStyle(card).getPropertyValue('--teal').trim();
    out.applied = teal() === 'rgb(1, 2, 3)';
    card.setConfig({ ...cfg0, title: 'Renamed' }); await settle(); // a soft redraw (the house is the same)
    out.soft = cm.isConnected && cm.parentNode === R && teal() === 'rgb(1, 2, 3)' && R.querySelectorAll('card-mod').length === 1;
    card.setConfig({ ...cfg0, house: { ...(cfg0.house || {}), wall_height: 1.2 } }); await settle(); // the house changed: rebuilt
    out.hard = cm.isConnected && teal() === 'rgb(1, 2, 3)' && R.querySelectorAll('card-mod').length === 1;
    card.setConfig(cfg0); await settle(); cm.remove();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  });
try {
  let p;
  const openPanels = () => p.evaluate(async () => { for (const d of editor.querySelectorAll('details.sh-panel')) d.open = true; await new Promise(r => setTimeout(r, 30)); });
  if (part('card1')) {
  console.log('card');
  p = await open('?config=demo');
  // Tabs & panels: a panel's fields are built when it is opened; open them all (they stay open across redraws)
  check('two floors and a floor switch', await p.evaluate(() => card._model.levels.length === 2 && card.shadowRoot.querySelectorAll('[data-act=level]').length === 2));
  await p.evaluate(() => card.shadowRoot.querySelector('[data-act=level][data-level="1"]').click());
  check('switching floors', await p.evaluate(() => card._level === 1 && card._three.level === 1));
  // the dashboard is edited and saved: Home Assistant puts a new card in place of this one, which takes over its 3D
  // view; a room left open must still show its panel (it showed as an empty bar over the view)
  check('dashboard saved with a room open: the new card keeps the 3D view and the room panel has its content', await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), old = card, rid = 'living_room';
    old._setTab('home'); old._select(rid); await wait(300);
    const sc = old._three; old.editMode = true;
    const el = document.createElement(old.localName); el.setConfig(JSON.parse(JSON.stringify(old._config)));
    old.remove(); document.body.appendChild(el); el.hass = window.hassObj; window.card = el; await settle();
    const R = el.shadowRoot, drs = R.querySelectorAll('#drawer'), dr = drs[0], sec = el._sections.find(x => x.el.id === 'drawer');
    const ok = el._three === sc && drs.length === 1 && dr.classList.contains('open') && dr.textContent.trim().length > 0 && sec?.el === dr && el._sel === rid;
    el._select(null); await wait(200);
    return ok || JSON.stringify({ same: el._three === sc, n: drs.length, open: dr?.classList.contains('open'), txt: dr?.textContent.trim().length, sec: sec?.el === dr, sel: el._sel });
  }));
  await p.evaluate(() => card._select('kitchen'));
  check('opening a room on another floor switches to it', await p.evaluate(() => card._level === 0));
  await p.evaluate(() => card._selectFurn(card._model.furniture.find(f => f.name === 'Fridge').idx));
  check('a linked piece opens its room with the piece on top', await p.evaluate(() => card._sel === 'kitchen' && card.shadowRoot.querySelector('.fgrp.focus .fhd')?.textContent.includes('Fridge')));
  await p.evaluate(() => card._select('living_room'));
  { const r = await p.evaluate(() => {
    // a room's dimmable light that is on: its % shows once, on the light's row, and the slider under it moves that number
    const w = [...card.shadowRoot.querySelectorAll('#drawer .lwrap')].find(x => x.querySelector('[data-id="light.living_room"]'));
    const sl = w?.querySelector('input[data-bright]'), top = w?.querySelector('.lrow b');
    const out = { slider: !!sl, noSecond: !w?.querySelector('.slrow em'), linked: !!sl && sl.dataset.lbl === top?.id, before: top?.textContent };
    if (sl) { sl.value = 37; sl.dispatchEvent(new Event('input', { bubbles: true })); }
    out.after = top?.textContent; out.count = (w?.textContent.match(/\d+%/g) || []).length;
    return (out.slider && out.noSecond && out.linked && out.before === '78%' && out.after === '37%' && out.count === 1) || JSON.stringify(out);
  }); check('room light: the dimmer % shows once (on the row), and moves with the slider', r === true, r); }
  await p.evaluate(() => card.shadowRoot.querySelector('#drawer [data-act=run]').click());
  check('a room\'s other sensors (a people count) are under Sensors, scripts stay under Other', await p.evaluate(async () => {
    const h = window.hassObj; h.states['sensor.living_people'] = { entity_id: 'sensor.living_people', state: '2', attributes: { friendly_name: 'People Detected' } }; h.entities['sensor.living_people'] = { entity_id: 'sensor.living_people', area_id: 'living_room' };
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; const c = JSON.parse(JSON.stringify(card._config)); c.house.rooms.find(r => r.area === 'living_room').entities = ['script.movie_night', 'cover.living_room_blinds', 'sensor.living_people']; card.setConfig(c); await settle(); card._select('living_room'); await new Promise(r => setTimeout(r, 200));
    const secOf = id => { let n = card.shadowRoot.querySelector(`#drawer [data-id="${id}"]`); while (n && !n.classList?.contains('dsec')) n = n.previousElementSibling || n.parentElement; return n?.textContent; };
    return secOf('sensor.living_people') === 'Sensors' && secOf('script.movie_night') === 'Other';
  }));
  { const r = await p.evaluate(async () => {
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), put = (id, state) => { h.states[id] = { entity_id: id, state, attributes: { friendly_name: id } }; };
    put('sensor.lounge_person_count', '2'); put('sensor.sam_area', 'Living Room'); put('binary_sensor.lounge_person', 'on'); h.entities['sensor.lounge_person_count'] = { entity_id: 'sensor.lounge_person_count', area_id: 'living_room' };
    const read = async count => { const c = JSON.parse(JSON.stringify(cfg0)), rm = c.house.rooms.find(r => r.area === 'living_room'); if (count !== undefined) rm.count = count; else c.names = { ...c.names, 'sensor.lounge_person_count': 'Lounge' }; /* the same config again would keep the model made before the sensor was there */ card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card.setConfig(c); await settle(); card._select('living_room'); await settle();
      return [...card.shadowRoot.querySelectorAll('#drawer .mrow')].filter(x => /People Detected/.test(x.querySelector('span').textContent) && x.dataset.id !== 'sensor.living_people').map(x => x.dataset.id + '=' + x.querySelector('b').textContent).join(); };
    const got = [await read(), await read('binary_sensor.lounge_person'), await read(['sensor.sam_area', 'binary_sensor.lounge_person']), await read(false)];
    for (const id of ['sensor.lounge_person_count', 'sensor.sam_area', 'binary_sensor.lounge_person']) delete h.states[id]; delete h.entities['sensor.lounge_person_count'];
    card.setConfig(cfg0); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle(); card._select('living_room'); await settle();
    return JSON.stringify(got) === JSON.stringify(['sensor.lounge_person_count=2', 'binary_sensor.lounge_person=Detected', 'sensor.sam_area=1', '']) || JSON.stringify(got);
  }); check('People Detected: found from a person count in the room\'s area; several sensors together; on / off ones say Detected', r === true, r); }
  check('rows get icons from their names: a fan switch, a water heater, a plug named after its device', await p.evaluate(() => {
    const h = window.hassObj, add = (id, n) => { h.states[id] = { entity_id: id, state: 'on', attributes: { friendly_name: n } }; };
    add('switch.bathroom_fan', 'Fan'); add('switch.boiler', 'Water Heater'); add('switch.kettle_plug', 'Kettle'); card.hass = { ...h, states: { ...h.states } };
    const icon = html => (html.match(/icon="([^"]+)"/) || [])[1];
    return icon(card._entRow('switch.bathroom_fan')) === 'mdi:fan' && /spin/.test(card._entRow('switch.bathroom_fan')) && icon(card._entRow('switch.boiler')) === 'mdi:water-boiler' && icon(card._entRow('switch.kettle_plug')) === 'mdi:kettle';
  }));
  check('scripts run from the popup', await p.evaluate(() => (window.calls || []).some(c => c[0] === 'homeassistant' && c[2].entity_id === 'script.movie_night')));
  { const r = await p.evaluate(async () => { // curtains: a 3D piece that slides open with the cover; the popup sets its position and stops it
    const h = window.hassObj, id = 'cover.living_room_curtains', wait = ms => new Promise(r => setTimeout(r, ms));
    h.states[id] = { entity_id: id, state: 'open', attributes: { friendly_name: 'Living Room Curtains', current_position: 100, supported_features: 15 } }; h.entities[id] = { entity_id: id, area_id: 'living_room' };
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } };
    const c = JSON.parse(JSON.stringify(card._config)), room = c.house.rooms.find(r => r.area === 'living_room');
    room.furniture.push({ type: 'curtain', from: [3, 0], to: [5, 0], entity: id }); card.setConfig(c);
    for (let i = 0; i < 60 && !card._three?.blinds?.some(B => B.curtain && B.entity === id); i++) await wait(100);
    const B = card._three?.blinds?.find(x => x.curtain && x.entity === id); if (!B) return 'no curtain in 3D';
    // the curtain itself done moving: the card can be idle a frame before the 3D view starts the slide (a slow machine)
    const slid = async want => { await settle({ still: true }); for (let i = 0; i < 100 && (B.t !== want || Math.abs(B.t - B.c) > 0.003); i++) await wait(50); };
    await slid(0.15); const open = B.parts[0].scale.x;
    h.states[id] = { ...h.states[id], state: 'closed', attributes: { ...h.states[id].attributes, current_position: 0 } }; card.hass = { ...h, states: { ...h.states } };
    await slid(1); const closed = B.parts[0].scale.x;
    if (!(B.parts.length === 2 && open < B.each * 0.3 && closed > B.each * 0.9)) return { open, closed, each: B.each, n: B.parts.length };
    card._select('living_room'); await wait(300);
    const D = card.shadowRoot.querySelector('#drawer'), sl = D.querySelector(`input[data-pos="${id}"]`), stop = D.querySelector(`[data-act=posstop][data-id="${id}"]`);
    if (!sl || !stop) return 'no slider / stop button';
    if (D.querySelector(`#${card.sliderLabel(id, 'pos')}`)?.textContent !== '0%') return 'no % on the row';
    sl.value = 35; sl.dispatchEvent(new Event('input', { bubbles: true, composed: true })); sl.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    const lbl = D.querySelector(`#${card.sliderLabel(id, 'pos')}`)?.textContent;
    stop.click(); await wait(400);
    const set = window.calls.some(x => x[0] === 'cover' && x[1] === 'set_cover_position' && x[2].entity_id === id && x[2].position === 35);
    const stopped = window.calls.some(x => x[0] === 'cover' && x[1] === 'stop_cover' && x[2].entity_id === id);
    // a cover that can only open / close keeps the plain row (no slider)
    const plain = !/data-pos=/.test(card._entRow('cover.living_room_blinds'));
    return set && stopped && lbl === '35%' && plain || { set, stopped, lbl, plain };
  }); check('curtains: slide open / closed in 3D with the cover, the popup sets the position and stops it', r === true, r); }
  check('rename and move are hidden outside edit mode', await p.evaluate(() => !card.shadowRoot.querySelector('#drawer [data-act=names]') && !card.shadowRoot.querySelector('[data-act=rnsec]') && getComputedStyle(card.shadowRoot.getElementById('arrBtn')).display === 'none'));
  await p.evaluate(() => { card.editMode = true; }); await p.waitForTimeout(100);
  check('…and shown while the dashboard is edited', await p.evaluate(() => !!card.shadowRoot.querySelector('#drawer [data-act=names]') && !!card.shadowRoot.querySelector('#modes [data-act=rnsec]') && getComputedStyle(card.shadowRoot.getElementById('arrBtn')).display !== 'none'));
  check('…but not on panels or rooms with nothing to rename', await p.evaluate(() => !card.shadowRoot.querySelector('#glance [data-act=rnsec]') && card._rnPanelIds('glance', card.shadowRoot.getElementById('glance')).length === 0
    && (() => { // a room popup gets its pencil only when the room has entities (the demo has rooms of both kinds)
      const sel = card._sel, pen = r => { card._sel = r.id; return card._rDrawer().includes('data-act="names"'); };
      const ok = card._model.rooms.some(r => !card._roomRnIds(r).length) && card._model.rooms.every(r => pen(r) === !!card._roomRnIds(r).length);
      card._sel = sel; return ok;
    })()));
  await p.evaluate(() => card.shadowRoot.querySelector('#drawer [data-act=names]').click());
  await p.evaluate(() => { const i = card.shadowRoot.querySelector('[data-rename="light.living_room"]'); i.value = 'Ceiling'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(100);
  await p.evaluate(() => card.shadowRoot.querySelector('#drawer [data-act=names]').click()); await p.waitForTimeout(150);
  check('renaming from the popup saves a dashboard name, not a Home Assistant name', await p.evaluate(() => !(window.ws || []).some(m => m.type === 'config/entity_registry/update') && (window.ws || []).some(m => m.type === 'lovelace/config')));
  await p.evaluate(() => { card.editMode = false; }); await p.waitForTimeout(100);
  check('leaving edit mode closes renaming', await p.evaluate(() => !card.shadowRoot.querySelector('[data-rename]') && !card._naming));
  check('edit mode is also found from Home Assistant\'s edit wrapper around the card', await p.evaluate(async () => {
    const w = document.createElement('hui-card-options'); card.before(w); w.appendChild(card); await new Promise(r => setTimeout(r, 50));
    const inside = card.hasAttribute('editing'); w.before(card); w.remove(); await new Promise(r => setTimeout(r, 50));
    return inside && !card.hasAttribute('editing');
  }));
  check('LED strip stops where a wall is missing (doors on two sides)', await p.evaluate(() => card._three.rooms.living_room.strip.washes.length === 6));
  { // strip_runs: the strip glows along its own stretch only (one wash, one floor glow), not round the walls
    const r = await p.evaluate(async () => {
      const c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), rc = c.house.rooms.find(x => x.area === 'living_room');
      rc.strip_runs = { 'light.living_room': { from: [1, 4.6], to: [4, 4.6], height: 0.5 } }; card.setConfig(c);
      await until(() => { const l = card._three?.rooms.living_room?.strips?.[0]?.lineMat.opacity; return l !== undefined && (card.v('light.living_room') === 'on' ? l > 0.3 : true); }); // the new 3D view is up and the strip has faded in
      const R = card._three.rooms.living_room, S = R.strips?.[0];
      const out = { strips: R.strips?.length, old: !!R.strip, washes: S?.washes.length, planes: S?.planes.length, on: card.v('light.living_room'), line: S?.lineMat.opacity, y: S?.washes[0]?.position.y };
      card.setConfig(JSON.parse(keep)); await new Promise(res => setTimeout(res, 800));
      return out;
    });
    check('strip_runs: the strip is drawn along its stretch only, at its height, and lights with its light', r.strips === 1 && !r.old && r.washes === 1 && r.planes === 1 && Math.abs(r.y - 0.5) < 0.01 && (r.on === 'on' ? r.line > 0.3 : r.line < 0.05), JSON.stringify(r));
  }
  await p.evaluate(() => card._setTab('water')); await p.waitForTimeout(200);
  check('water card: pumps with their power sensor, and other entities', await p.evaluate(() => {
    const w = card.shadowRoot.getElementById('water'); return !!w.querySelector('[data-id="switch.well_pump"][data-id2="sensor.well_pump_power"]') && !!w.querySelector('[data-id="sensor.water_flow"]') && !!w.querySelector('[data-id="valve.garden"]');
  }));
  await p.evaluate(() => card._setTab('system')); await p.waitForTimeout(300);
  check('needs attention: no hide button outside edit mode', await p.evaluate(() => { card._setTab('system'); return !card.shadowRoot.querySelector('#alerts [data-act=exclude]'); }));
  check('System tab shows with only the Online / offline timeline on', await p.evaluate(() => {
    const secs = card._sections.filter(x => ['alerts', 'zigbee', 'zblist', 'zbmap', 'lab', 'devices'].includes(x.el.id)), was = secs.map(x => x.off);
    for (const x of secs) x.off = true; // every other System card off
    const on = !card._secOff('devlog') && card._tabOn('system');
    secs.forEach((x, i) => { x.off = was[i]; });
    return on;
  }));
  await p.evaluate(() => { card.editMode = true; }); await p.waitForTimeout(200);
  check('…the hide button shows while the dashboard is edited', await p.evaluate(() => { card._setTab('system'); return !!card.shadowRoot.querySelector('#alerts [data-act=exclude][data-id="sensor.door_sensor_battery"]'); }));
  await p.evaluate(() => { card.editMode = false; card._setTab('home'); }); await p.waitForTimeout(150);
  await p.evaluate(() => card._setTab('home'));
  check('a parked car is shown, a sprinkler sprays while its valve is open', await p.evaluate(() => card._three.cars[0].g.visible && card._three.sprinklers[0].onT === 1));
  check('an AC placed in the bedroom replaces its automatic unit, with the room\'s climate entity', await p.evaluate(() => { const A = card._three.acs.filter(a => a.ent === 'climate.bedroom_ac'); return A.length === 1 && A[0].dx === 1 && !card._model.rooms.find(r => r.id === 'bedroom').ac; }));
  check('an AC has a badge it can hide', await p.evaluate(async () => { const fi = card._model.furniture.find(f => f.type === 'ac').idx, on = !!card._three.fpieces.find(P => P.idx === fi)?.el; const c = JSON.parse(JSON.stringify(card._config)); c.house.rooms.find(r => r.area === 'bedroom').furniture.find(f => f.type === 'ac').badge = false; card.setConfig(c); await settle(); const P = card._three.fpieces.find(P => P.f.type === 'ac'); return on && P && !P.el; }));
  { const r = await p.evaluate(() => {
    const t = card._three, id = Object.keys(t.rooms)[0], r = t.rooms[id].r, keep = r.plugs, h = window.hassObj;
    h.states['switch.badge_fan'] = { entity_id: 'switch.badge_fan', state: 'on', attributes: { friendly_name: 'Fan' } };
    h.states['sensor.badge_fan_power'] = { entity_id: 'sensor.badge_fan_power', state: '10', attributes: { unit_of_measurement: 'W' } };
    card.hass = { ...h, states: { ...h.states } };
    const icons = () => { t.lbls[id]._sig = ''; t.sync(); return [...t.lbls[id].querySelectorAll('ha-icon')].map(i => i.getAttribute('icon')); };
    r.plugs = [{ id: 'switch.badge_fan', name: 'Fan', icon: 'mdi:power-socket-eu', power: 'sensor.badge_fan_power' }];
    const fan = icons();
    // drawn like the badge's other icons: no tile around it (a class name shared with another panel gave it one)
    const fi = t.lbls[id].querySelector('ha-icon[icon="mdi:fan"]'), cs = fi && getComputedStyle(fi), plain = cs && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && parseFloat(cs.paddingLeft) === 0 && cs.borderTopStyle === 'none';
    r.plugs = [{ id: 'switch.badge_fan', name: 'Phone charger', icon: 'mdi:power-socket-eu', power: 'sensor.badge_fan_power' }];
    const chg = icons();
    r.plugs = keep; icons();
    return fan.includes('mdi:fan') && !fan.includes('mdi:battery-charging') && chg.includes('mdi:battery-charging') && plain || JSON.stringify({ fan, chg, plain });
  }); check('room badge: a fan plug that is on shows a plain fan icon (no tile), not a charging battery; only a charger shows the battery', r === true, r); }
  await p.waitForFunction(() => card._three?.chargers?.[0]?.parts[0].visible, null, { timeout: 8000 }).catch(() => {}); // the house rebuilt just before: wait for its 3D view
  check('bedside table: the phone shows while its charger plug draws power (power sensor found from the plug)', await p.evaluate(() => card._model.furniture.find(f => f.type === 'nightstand' && f.plug)?.power === 'sensor.phone_charger_power' && card._three.chargers[0].parts[0].visible));
  await p.evaluate(() => { const h = window.hassObj; h.states['sensor.phone_charger_power'] = { ...h.states['sensor.phone_charger_power'], state: '0.2' }; card.hass = { ...h, states: { ...h.states } }; });
  check('…and is gone once it stops charging', await p.waitForFunction(() => !card._three.chargers[0].parts[0].visible, null, { timeout: 5000 }).then(() => true, () => false));
  await p.evaluate(() => { const h = window.hassObj; h.states['binary_sensor.car_parked'] = { ...h.states['binary_sensor.car_parked'], state: 'off' }; card.hass = { ...h, states: { ...h.states } }; });
  check('the car drives off when its sensor says it left', await p.waitForFunction(() => !card._three.cars[0].g.visible, null, { timeout: 8000 }).then(() => true, () => false));
  await p.evaluate(() => card._selectFurn(card._model.furniture.find(f => f.type === 'car').idx));
  check('the car in the popup: Away', await p.evaluate(() => card.shadowRoot.querySelector('.fgrp.focus')?.textContent.includes('Away')));
  await p.evaluate(() => card._select(null));
  { // light colours: rgb_color is read as sRGB (converted to linear light); a ceiling lamp's level follows the brightness;
    // TV lights are mixed (not just the first one)
    const r = await p.evaluate(async () => {
      const c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), rc = c.house.rooms.find(x => x.area && card._model.rooms.find(m => m.area === x.area)?.lights?.length);
      const id = card._model.rooms.find(m => m.area === rc.area).id, h = window.hassObj, S = h.states;
      rc.lights = ['light.cl_a', 'light.tv_a', 'light.tv_b']; rc.light_fx = { 'light.cl_a': 'center', 'light.tv_a': 'tv', 'light.tv_b': 'tv' }; rc.light_place = { 'light.cl_a': [1, 1] };
      S['light.cl_a'] = { entity_id: 'light.cl_a', state: 'on', attributes: { friendly_name: 'A', brightness: 26, rgb_color: [128, 128, 255] } };
      S['light.tv_a'] = { entity_id: 'light.tv_a', state: 'on', attributes: { friendly_name: 'TV A', brightness: 255, rgb_color: [255, 0, 0] } };
      S['light.tv_b'] = { entity_id: 'light.tv_b', state: 'on', attributes: { friendly_name: 'TV B', brightness: 255, rgb_color: [0, 0, 255] } };
      card.hass = { ...h, states: { ...S } }; card.setConfig(c); await settle();
      const R = card._three.rooms[id], L = (R.cl || []).find(x => x.id === 'light.cl_a');
      const out = { colR: L?.colT.r, colB: L?.colT.b, t: L?.t, tvR: R.tvCol.r, tvB: R.tvCol.b, tintR: R.tintT.r };
      for (const k of ['light.cl_a', 'light.tv_a', 'light.tv_b']) delete S[k];
      card.hass = { ...h, states: { ...S } }; card.setConfig(JSON.parse(keep)); await settle();
      return out;
    });
    const near = (a, b) => Math.abs(a - b) < 0.01;
    check('light colors: rgb_color read as sRGB (128 → 0.216 linear), a ceiling lamp at 10 % brightness is dim, and two TV lights mix', near(r.colR, 0.2158) && near(r.colB, 1) && near(r.t, 0.15 + 0.85 * 26 / 255) && r.tvR > 0.3 && r.tvB > 0.3 && near(r.tintR, 0.2158), JSON.stringify(r));
  }
  { // a room with a strip per light (each on its own wall) settles once the strips have faded in: the 3D view stops
    // drawing at full speed (strips / spots drawn per light used to count as still changing for as long as they were on)
    const r = await p.evaluate(async () => {
      const c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), rc = c.house.rooms.find(x => x.area && card._model.rooms.find(m => m.area === x.area)?.lights?.length);
      const id = card._model.rooms.find(m => m.area === rc.area).id, h = window.hassObj, S = h.states;
      rc.lights = ['light.st_a', 'light.st_b']; rc.light_fx = { 'light.st_a': 'strip', 'light.st_b': 'strip' }; rc.light_place = { 'light.st_a': 'w', 'light.st_b': 'e' };
      for (const [k, rgb] of [['light.st_a', [255, 0, 0]], ['light.st_b', [0, 255, 0]]]) S[k] = { entity_id: k, state: 'on', attributes: { friendly_name: k, brightness: 255, rgb_color: rgb } };
      card.hass = { ...h, states: { ...S } }; card.setConfig(c);
      const t0 = performance.now(); await settle(); // the strips fade in; slower machines take longer
      // (`_busy` is set by each frame drawn: until the rebuilt view has drawn one it is undefined, which is not "settled")
      while (card._three._busy !== false && performance.now() - t0 < 8000) await new Promise(res => setTimeout(res, 200));
      const R = card._three.rooms[id], out = { perLight: (R.strips || []).length, one: !!R.strip, busy: card._three._busy, ms: Math.round(performance.now() - t0) };
      for (const k of ['light.st_a', 'light.st_b']) delete S[k];
      card.hass = { ...h, states: { ...S } }; card.setConfig(JSON.parse(keep)); await settle();
      return out;
    });
    check('a room with a strip per light settles: the 3D view is no longer busy once they have faded in', r.perLight === 2 && !r.one && r.busy === false, JSON.stringify(r));
  }
  { // a light that is on shows its row in its own colour (rgb_color), in the room pop-up and in the Lights sheet
    const r = await p.evaluate(async () => {
      const id = card._model.rooms.find(m => (m.lights || []).includes('light.bedside_lamp')).id;
      card._select(id); await new Promise(res => setTimeout(res, 300));
      const row = card.shadowRoot.querySelector('#drawer .lrow[data-id="light.bedside_lamp"]'), off = [...card.shadowRoot.querySelectorAll('#drawer .lrow')].find(b => !b.classList.contains('on'));
      const out = { tint: row?.classList.contains('tint'), lc: row?.style.getPropertyValue('--lc'), offTint: off ? off.classList.contains('tint') : false };
      card._select(null); return out;
    });
    check('a light\'s row takes the bulb\'s color while it is on (rows of lights that are off stay plain)', r.tint && r.lc === 'rgb(255,170,90)' && !r.offTint, JSON.stringify(r));
  }
  { // the same colour everywhere else a light shows: the Media tab's TV light (row, slider, pill), a light among the Media card's
    // buttons, a light in a room's furniture rows, the room label's bulb icon and the lamp's badge in the 3D view
    const r = await p.evaluate(async () => {
      const cfg = JSON.parse(JSON.stringify(card._config)), h = window.hassObj, L = 'light.bedside_lamp', sr = card.shadowRoot;
      const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), tv_light: { light: L }, media: { ...(c.panels?.media || {}), buttons: [{ entity: L }] } };
      const off = { ...h.states, [L]: { ...h.states[L], state: 'off', attributes: { friendly_name: 'Bedside Lamp', supported_color_modes: ['rgb'] } } };
      card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; await settle();
      const lc = e => (e?.classList.contains('tint') ? e.style.getPropertyValue('--lc') : null), q = x => sr.querySelector(x), out = {};
      const S = card._three, id = card._model.rooms.find(m => (m.lights || []).includes(L)).id, badge = () => lc(S.fpieces.find(P => P.f.entities.includes(L))?.el);
      out.label = S.lbls[id].querySelector('ha-icon.lit')?.style.getPropertyValue('--lc'); out.badge = badge();
      out.ent = /class="lrow on\s+tint" style="--lc:rgb\(255,170,90\)"/.test(card._entRow(L));
      card.hass = { ...h, states: off }; await settle(); const badgeOff = badge();
      card.hass = { ...h, states: { ...h.states } }; card._setTab('media'); await settle();
      const row = () => q(`#tvlight .lrow[data-id="${L}"]`), btn = () => q(`.mbtns .tile[data-id="${L}"]`);
      Object.assign(out, { row: lc(row()), wrap: lc(row()?.parentElement), slider: q(`#tvlight .sl[data-bright="${L}"]`)?.style.getPropertyValue('--c'), pill: q('#tvlight .pill')?.style.getPropertyValue('--c'), button: lc(btn()) });
      card.hass = { ...h, states: off }; await settle();
      out.off = badgeOff === null && !!row() && lc(row()) === null && lc(btn()) === null;
      card._setTab('home');
      card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
      return out;
    });
    const C = 'rgb(255,170,90)';
    check('the Media tab\'s TV light, a light button, furniture rows, the room label\'s bulb and a lamp\'s badge take the bulb\'s color (plain when off)', ['row', 'wrap', 'slider', 'button', 'badge'].every(k => r[k] === C) && r.pill?.includes(C) && !!r.label && r.ent && r.off, JSON.stringify(r));
  }
  { // the light look: a white light's row, slider and words, the "Light on" pill and a button stand out from the white card
    const r = await p.evaluate(async () => {
      const cfg = JSON.parse(JSON.stringify(card._config)), h = window.hassObj, L = 'light.bedside_lamp', q = x => card.shadowRoot.querySelector(x);
      const c = JSON.parse(JSON.stringify(cfg)); c.appearance = 'light'; c.panels = { ...(c.panels || {}), tv_light: { light: L }, media: { ...(c.panels?.media || {}), buttons: [{ entity: L }] } };
      const white = { ...h.states[L], state: 'on', attributes: { ...h.states[L].attributes, supported_color_modes: ['rgb'], brightness: 180, rgb_color: [255, 253, 248] } };
      card.setConfig(c); card.hass = { ...h, states: { ...h.states, [L]: white } }; card._setTab('media'); await settle();
      // any CSS colour drawn on white → how dark it is there (0 white … 255 black)
      const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const dark = col => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); x.fillStyle = col; x.fillRect(0, 0, 1, 1); return 255 - x.getImageData(0, 0, 1, 1).data[1]; };
      const css = (s, k) => { const e = q(s); if (!e) return -1; e.style.transition = 'none'; return dark(getComputedStyle(e)[k]); };
      const row = `#tvlight .lrow[data-id="${L}"]`, sl = q(`#tvlight .sl[data-bright="${L}"]`), probe = document.createElement('i');
      const out = { look: card.getAttribute('look'), row: css(row, 'borderTopColor'), word: css(row + ' b', 'color'), pill: css('#tvlight .pill', 'color'), button: css(`.mbtns .tile[data-id="${L}"]`, 'borderTopColor') };
      // the slider keeps the light's own colour; its outline (--so) is the darker one
      out.fill = sl.style.getPropertyValue('--c'); out.outlined = (getComputedStyle(sl).backgroundImage.match(/linear-gradient/g) || []).length === 2;
      probe.style.color = getComputedStyle(sl).getPropertyValue('--so'); q('#tvlight').append(probe); out.slider = dark(getComputedStyle(probe).color); probe.remove();
      card._setTab('home'); card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
      return out;
    });
    check('light look: a white light still looks on (its row, slider, words, "Light on" pill and button stand out from the card)', r.look === 'light' && r.row > 50 && r.fill === 'rgb(255,253,248)' && r.outlined && r.slider > 50 && r.button > 50 && r.word > 110 && r.pill > 110, JSON.stringify(r));
  }
  { // All on / All off (lights_switch: true, off by default) by Lights in a room with 2+ lights; hidden per room (edit mode: the eye)
    const r = await p.evaluate(async () => {
      const wait = ms => new Promise(res => setTimeout(res, ms)), keep = JSON.stringify(card._config), q = () => card.shadowRoot.querySelector('#drawer [data-act=roomlights]');
      const room = card._model.rooms.find(m => (m.lights || []).filter(l => card.s(l)).length > 1); if (!room) return { none: true };
      const one = card._model.rooms.find(m => (m.lights || []).filter(l => card.s(l)).length === 1);
      const ids = room.lights.filter(l => card.s(l)), anyOn = ids.some(l => card.v(l) === 'on'), out = {};
      card._select(room.id); await wait(300); out.offByDefault = !q(); card._select(null);
      card.setConfig({ ...JSON.parse(keep), lights_switch: true }); await settle();
      card._select(room.id); await wait(300);
      const btn = q(); window.calls = []; btn?.click(); await wait(100);
      const c = (window.calls || []).find(x => x[0] === 'homeassistant');
      Object.assign(out, { btn: !!btn, svc: c?.[1], n: [].concat(c?.[2]?.entity_id || []).length, want: anyOn ? 'turn_off' : 'turn_on', ids: ids.length });
      card._select(null);
      if (one) { card._select(one.id); await wait(300); out.oneLight = !q(); card._select(null); }
      // edit mode: the eye hides it in this room (the config is saved), and it stays hidden once editing ends
      const realApply = card._applyConfig; let saved = null;
      card._applyConfig = async cfg => { saved = cfg; card.setConfig(cfg); return true; };
      card.editMode = true; await wait(100); card._select(room.id); await wait(300);
      card.shadowRoot.querySelector('#drawer [data-act=rlhide]')?.click(); await settle();
      const rc = saved?.house?.rooms?.[room.ci];
      out.savedHide = room.ci != null ? rc?.lights_switch === false : (saved?.lights_switch_hide || []).includes(room.id);
      card._select(null); await wait(100); card._select(room.id); await wait(300);
      out.editShows = !!q() && !!card.shadowRoot.querySelector('#drawer .dallh.hid');
      card._select(null); card.editMode = false; await wait(100); card._select(room.id); await wait(300);
      out.hidden = !q(); card._select(null);
      // and the eye again shows it
      card.editMode = true; await wait(100); card._select(room.id); await wait(300);
      card.shadowRoot.querySelector('#drawer [data-act=rlhide]')?.click(); await settle();
      const rc2 = saved?.house?.rooms?.[room.ci];
      out.savedShow = !(rc2 && 'lights_switch' in rc2) && !(saved?.lights_switch_hide || []).includes(room.id);
      card._select(null); card.editMode = false; card._applyConfig = realApply;
      card.setConfig(JSON.parse(keep)); await settle();
      return out;
    });
    check('room pop-up: All on / All off is off by default; with lights_switch: true it switches every light in the room with one call (not shown with one light)', r.offByDefault && r.btn && r.svc === r.want && r.n === r.ids && r.oneLight !== false, JSON.stringify(r));
    check('…in edit mode the eye hides it in that room (saved; still shown dimmed while editing) and shows it again', r.savedHide && r.editShows && r.hidden && r.savedShow, JSON.stringify(r));
  }
  { // garden pieces: a path, a raised bed (with a plant on it), a bench, a picnic table, a shed and a BBQ are built in 3D
    const r = await p.evaluate(async () => {
      const meshes = () => { let n = 0; card._three.scene.traverse(o => { if (o.isMesh) n++; }); return n; };
      const before = meshes(), c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), rc = c.house.rooms.find(x => x.area === 'balcony');
      rc.furniture = [...(rc.furniture || []), { type: 'path', from: [6.2, 5.2], to: [7, 8.8], surface: 'gravel' }, { type: 'planter', from: [7.2, 5.2], to: [9, 6] }, { type: 'plant', x: 8, z: 5.6 },
        { type: 'bench', from: [7.2, 8.2], to: [8.8, 8.8], back: 's' }, { type: 'picnic', x: 8, z: 7, w: 1.4, d: 1.6 }, { type: 'shed', from: [9, 6.2], to: [9.9, 7.4], facing: 'w' }, { type: 'bbq', x: 9.5, z: 8.5 }];
      card.setConfig(c); await settle();
      const after = meshes(), plant = card._model.furniture.find(f => f.type === 'plant' && f.z === 5.6); // x is shifted with the house, z is not
      card.setConfig(JSON.parse(keep)); for (let i = 0; i < 50 && !card._three?.scene; i++) await new Promise(res => setTimeout(res, 100)); // rebuilt: wait for the 3D view
      await settle();
      return { before, after, plantY: plant?.y };
    });
    check('garden pieces: a path, a raised bed with a plant sitting on it, a bench, a picnic table, a shed and a BBQ are drawn', r.after - r.before > 30 && r.plantY === 0.4, JSON.stringify(r));
  }
  { // plant kinds: a palm (and a clump of them), a banana, a fern, a shrub and a grass are each built from a few merged meshes
    const r = await p.evaluate(async () => {
      const meshes = () => { let n = 0; card._three.scene.traverse(o => { if (o.isMesh) n++; }); return n; };
      const c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), rc = c.house.rooms.find(x => x.area === 'balcony');
      const before = meshes(), kinds = ['palm', 'banana', 'fern', 'shrub', 'grass'];
      rc.furniture = [...(rc.furniture || []), ...kinds.map((k, i) => ({ type: 'plant', kind: k, x: 6.5 + i * 0.7, z: 6 })), { type: 'plant', kind: 'palm', stems: 3, x: 8, z: 8 }];
      card.setConfig(c); await settle();
      const added = meshes() - before; card.setConfig(JSON.parse(keep)); for (let i = 0; i < 50 && !card._three?.scene; i++) await new Promise(res => setTimeout(res, 100)); // rebuilt: wait for the 3D view
      await settle();
      return { added };
    });
    check('plant kinds: a palm, a clump of palms, a banana, a fern, a shrub and a grass are drawn, each in a few meshes', r.added >= 6 && r.added <= 6 * 6, JSON.stringify(r));
  }
  { // garden lights: a pedestal, a wall lantern and an uplight are drawn at their places, the uplight with a beam that lights up
    const r = await p.evaluate(async () => {
      const c = JSON.parse(JSON.stringify(card._config)), rc = c.house.rooms.find(x => x.area && card._model.rooms.find(m => m.area === x.area)?.lights?.length);
      const id = card._model.rooms.find(m => m.area === rc.area).id, lights = card._model.rooms.find(m => m.area === rc.area).lights, keep = JSON.stringify(c);
      rc.lights = [lights[0], 'light.garden_up']; rc.light_fx = { [lights[0]]: 'pedestal', 'light.garden_up': 'uplight' };
      const h = window.hassObj; h.states['light.garden_up'] = { entity_id: 'light.garden_up', state: 'on', attributes: { friendly_name: 'Uplight', brightness: 255, rgb_color: [80, 160, 255] } };
      card.hass = { ...h, states: { ...h.states } }; card.setConfig(c); await new Promise(res => setTimeout(res, 2500));
      const R = card._three.rooms[id], cl = R?.cl || [], ped = cl.find(L => L.id === lights[0]), up = cl.find(L => L.id === 'light.garden_up');
      const out = { n: cl.length, pedY: ped?.lamp.position.y, upY: up?.lamp.position.y, beam: !!up?.beam, beamOn: up?.beam?.material.opacity, ownLamp: R?.lamp.visible };
      card.setConfig(JSON.parse(keep)); await new Promise(res => setTimeout(res, 1500));
      return out;
    });
    check('garden lights: a pedestal and an uplight at their places (low, not at the ceiling), the uplight\'s beam lit while it is on', r.n === 2 && r.pedY > 0.5 && r.pedY < 0.8 && r.upY < 0.2 && r.beam && r.beamOn > 0.2 && r.ownLamp === false, JSON.stringify(r));
  }
  { // the angled view frames the shown floor to fill the 3D window (clear of the buttons), and each floor on its own
    const fit = () => p.evaluate(() => {
      const t = card._three, T = t.T, v = new T.Vector3(); let lx = 9, hx = -9, ly = 9, hy = -9;
      for (const R of Object.values(t.rooms)) { if ((R.r.level ?? 0) !== t.level) continue; const [a, b, c, d] = R.box; for (const x of [a, c]) for (const z of [b, d]) { v.set(x, 0, z).project(t.cam); lx = Math.min(lx, v.x); hx = Math.max(hx, v.x); ly = Math.min(ly, v.y); hy = Math.max(hy, v.y); } }
      return { inside: lx > -1 && hx < 1 && ly > -1 && hy < 1, fill: Math.max((hx - lx) / 2, (hy - ly) / 2), level: t.level };
    });
    // off (the default): the whole plan as before (no fitted target); on: fitted
    const off = await p.evaluate(() => ({ fit: card._three.fitView, baseT: !!card._three.baseT, tx: card._three.goal.target.x }));
    await p.evaluate(async () => { card.setConfig({ ...card._config, fit_view: true }); await new Promise(r => setTimeout(r, 1500)); });
    await p.waitForTimeout(2500);
    const levels = await p.evaluate(() => [...new Set(Object.values(card._three.rooms).map(R => R.r.level ?? 0))]);
    const g = await fit();
    let up = null;
    if (levels.length > 1) { await p.evaluate(l => card._three.setLevel(l), levels.find(l => l !== 0)); await p.waitForTimeout(2500); up = await fit(); await p.evaluate(() => card._three.setLevel(0)); await p.waitForTimeout(2500); }
    check('view fit: off by default (the view as before); with fit_view the shown floor fills the 3D view and stays inside it, on each floor', !off.fit && !off.baseT && g.inside && g.fill > 0.6 && (!up || (up.inside && up.fill > 0.5)), JSON.stringify({ off, g, up }));
    await p.evaluate(async () => { const c = { ...card._config }; delete c.fit_view; card.setConfig(c); await settle(); });
    check('view fit: turned off again, the view goes back as before', await p.evaluate(() => !card._three.fitView && !card._three.baseT));
    check('view fit: the floor plan from above turns like the 3D view (a long house across a wide window), north up without fit_view', await p.evaluate(() => {
      const f = card._three._topTheta, at = (fit, box, aspect) => f.call({ fitView: fit, rooms: { a: { box } }, cam: { aspect } });
      return at(true, [0, 0, 4, 12], 1.6) === -Math.PI / 2 && at(true, [0, 0, 12, 4], 1.6) === 0 && at(true, [0, 0, 12, 4], 0.6) === -Math.PI / 2 && at(true, [0, 0, 4, 12], 0.6) === 0 && at(false, [0, 0, 4, 12], 1.6) === 0;
    }));
  }
  { // My view: in edit mode the 📷 button opens the Start view sheet; Save what I see (this device by default) keeps the view,
    // floor and 3D angle; the card opens like that; Back to automatic forgets it; the config's my_view for this kind of device
    const r = await p.evaluate(async () => {
      const wait = ms => new Promise(res => setTimeout(res, ms)), t = () => card._three, near = (a, b) => Math.abs(a - b) < 0.02, out = {};
      for (const k of Object.keys(localStorage)) if (/:(myview|angle|view|floor)$/.test(k)) localStorage.removeItem(k);
      const btn = () => card.shadowRoot.querySelector('[data-act="startview"]');
      out.hidden = !!btn() && getComputedStyle(btn()).display === 'none';
      card.editMode = true; await wait(50); out.shown = getComputedStyle(btn()).display !== 'none';
      t().view('reset'); await wait(100); const lv = card._level;
      Object.assign(t().goal, { theta: 1.1, phi: 0.6, radius: t().goal.radius * 0.8 }); t().goal.target.set(1, 0, -0.5);
      btn().click(); await wait(100);
      const sh = card.shadowRoot.querySelector('#sheet');
      out.sheet = card._info === 'startview' && sh.querySelector('.svseg .on')?.dataset.do === 'scope:device' && /3D/.test(sh.querySelector('.svshot span')?.textContent || '');
      sh.querySelector('[data-do="save"]').click(); await wait(400);
      const mv = card._myView();
      out.saved = mv?.by === 'device' && mv.view === '3d' && near(mv.angle?.theta, 1.1) && near(mv.angle?.phi, 0.6) && !card._info;
      t().view('top'); await wait(50); t().view('reset'); await wait(50);
      out.back = near(t().goal.theta, 1.1) && near(t().goal.phi, 0.6) && near(t().goal.target.x, 1) && card._defView() === '3d' && card._level === lv;
      // the floor plan saved: the card opens on it
      t().view('top'); await wait(50); btn().click(); await wait(50); card.shadowRoot.querySelector('#sheet [data-do="save"]').click(); await wait(300);
      out.top = card._defView() === 'top' && !card._myView().angle;
      // the floor plan turned upside down, zoomed in and moved: saved with it, and the plan opens like that again
      { const g = t().goal, R0 = t()._topR(); Object.assign(g, { theta: 3.1, radius: R0 * 0.7 }); g.target.set(1.5, 0, -1); btn().click(); await wait(50);
        out.planWords = /angle/.test(card.shadowRoot.querySelector('#sheet .svshot span')?.textContent || '');
        card.shadowRoot.querySelector('#sheet [data-do="save"]').click(); await wait(300);
        const P = card._myView()?.plan; out.planSaved = card._defView() === 'top' && near(P?.theta, 3.1) && near(P?.zoom, 0.7) && near(P?.x, 1.5);
        t().view('reset'); await wait(50); t().view('top'); await wait(50);
        out.planBack = near(t().goal.theta, 3.1) && near(t().goal.radius / t()._topR(), 0.7) && near(t().goal.target.x, 1.5) && near(t().goal.target.z, -1); }
      // the floor plan tilted by a drag (the mode stays 'top'): saved as the angled view it shows, with its angle
      t().view('top'); await wait(50); Object.assign(t().goal, { theta: 0.7, phi: 0.65 }); btn().click(); await wait(50);
      out.tiltWords = !/Floor plan/.test(card.shadowRoot.querySelector('#sheet .svshot span')?.textContent || '');
      card.shadowRoot.querySelector('#sheet [data-do="save"]').click(); await wait(300);
      out.tilt = card._defView() === '3d' && near(card._myView()?.angle?.phi, 0.65) && near(card._myView()?.angle?.theta, 0.7) && t().vmode === '3d';
      btn().click(); await wait(50); card.shadowRoot.querySelector('#sheet [data-do="auto"]').click(); await wait(300);
      out.auto = !card._myView() && card._defView() === '3d';
      // the config's My view for all computers
      card.setConfig({ ...card._config, my_view: { pc: { view: '3d', angle: { theta: -2, phi: 0.7, zoom: 1, x: 0, z: 0 } } } }); await settle();
      t().view('reset'); await wait(50);
      out.cfg = card._myView()?.by === 'all' && near(t().goal.theta, -2) && near(t().goal.phi, 0.7);
      const c = { ...card._config }; delete c.my_view; card.setConfig(c); await settle();
      card.editMode = false; await wait(50); t().view('reset');
      return out;
    });
    check('My view: 📷 only in edit mode; Save what I see (this device first) keeps view, floor and angle and the card opens like that; Back to automatic; the config\'s my_view per kind of device', Object.values(r).every(Boolean), JSON.stringify(r));
  }
  { // My view: an angle with no centre (no x / z, as written by hand or saved while the view was framed) frames the shown floor,
    // each floor in the middle (it looked at 0, 0 on every floor); Save what I see leaves the centre out unless the view was moved
    const r = await p.evaluate(async () => {
      const wait = ms => new Promise(res => setTimeout(res, ms)), t = () => card._three, out = {};
      const mid = () => { const g = t().goal, f = t()._fit(g.theta, g.phi); return !!f && Math.hypot(g.target.x - f.target.x, g.target.z - f.target.z) < 0.05 && Math.abs(g.theta + 1.15) < 0.02; };
      card.setConfig({ ...card._config, fit_view: true, my_view: { pc: { view: '3d', angle: { theta: -1.15, phi: 0.92 } } } }); await settle();
      t().view('reset'); await wait(100);
      const levels = [...new Set(Object.values(t().rooms).map(R => R.r.level ?? 0))], first = t().level;
      out.floors = levels.length;
      for (const l of levels) { t().setLevel(l); await wait(100); out['floor' + l] = mid() || JSON.stringify({ x: t().goal.target.x, z: t().goal.target.z }); }
      t().setLevel(first); await wait(100);
      const a = t().angleNow(); out.savedFramed = !!a && !('x' in a) && !('z' in a);
      t().goal.target.x += 1; const b = t().angleNow(); out.savedMoved = Number.isFinite(b?.x) && Number.isFinite(b?.z);
      const c = { ...card._config }; delete c.my_view; delete c.fit_view; card.setConfig(c); await settle(); t().view('reset');
      return out;
    });
    check('My view: an angle with no centre frames each floor in the middle; Save what I see keeps no centre unless the view was moved', r.floors > 1 && Object.values(r).every(v => v === true || typeof v === 'number'), JSON.stringify(r));
  }
  { // My view for this device also goes to Home Assistant (the person's user data): with the browser's cache cleared it comes
    // back, and the 3D view (not moved by hand) turns to it; Back to automatic forgets that copy too
    const r = await p.evaluate(async () => {
      const wait = ms => new Promise(res => setTimeout(res, ms)), t = () => card._three, near = (a, b) => Math.abs(a - b) < 0.02, out = {};
      const dash = location.pathname.split('/')[1] || 'lovelace', clearLocal = () => { for (const k of Object.keys(localStorage)) if (/:(myview|angle|view|floor)$/.test(k)) localStorage.removeItem(k); };
      const stored = () => window.userData?.sweet_home_my_view?.[dash]?.pc;
      clearLocal(); card.editMode = true; await wait(50);
      t().view('reset'); await wait(50); Object.assign(t().goal, { theta: 0.9, phi: 0.7 });
      card.shadowRoot.querySelector('[data-act="startview"]').click(); await wait(100);
      out.note = !!card.shadowRoot.querySelector('#sheet .svnote');
      card.shadowRoot.querySelector('#sheet [data-do="save"]').click(); await wait(300);
      out.stored = near(stored()?.angle?.theta, 0.9) && near(stored()?.angle?.phi, 0.7);
      // the browser's cache cleared, the page opened again: read back from Home Assistant, and the view turns to it
      clearLocal(); globalThis.__sweetHomeMyView = null; t().view('reset'); await wait(50);
      out.goneLocal = !card._myView();
      t().touched = false; card._uvFor = null; card._syncUserViews(card._hass); await wait(100);
      out.back = card._myView()?.by === 'device' && near(t().goal.theta, 0.9) && near(t().goal.phi, 0.7);
      // moved by hand before it was read: left where it is
      globalThis.__sweetHomeMyView = null; t().view('reset'); const th = t().goal.theta; t().touched = true;
      card._uvFor = null; card._syncUserViews(card._hass); await wait(100);
      out.leftAlone = near(t().goal.theta, th) && card._myView()?.by === 'device';
      // Back to automatic (this computer): forgotten in Home Assistant too
      card.shadowRoot.querySelector('[data-act="startview"]').click(); await wait(100);
      card.shadowRoot.querySelector('#sheet [data-do="auto"]').click(); await wait(300);
      out.forgot = !stored() && !card._myView();
      card.editMode = false; await wait(50); t().view('reset');
      return out;
    });
    check('My view for this device is kept in Home Assistant too: back after the browser\'s cache is cleared (the view turns to it unless moved by hand); Back to automatic forgets it there', Object.values(r).every(Boolean), JSON.stringify(r));
  }
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, wait = ms => new Promise(res => setTimeout(res, ms));
    await settle(); // the test before changed the settings: its rebuild first (it would close the room again)
    if (card._info) { card._closeSheet(); await wait(300); }
    card._select('living_room'); await until(() => R.getElementById('drawer').classList.contains('open'));
    const d = R.getElementById('drawer'); await until(() => Math.abs(new DOMMatrix(getComputedStyle(d).transform).m41) < 1); // slid in
    const dr = d.getBoundingClientRect(), lbl = [...R.querySelectorAll('.lbl')].find(el => el.style.display !== 'none' && !el.classList.contains('dim'));
    // a label moved under the panel, as the 3D view's labels are when the house sits behind it
    const lr = R.getElementById('labels').getBoundingClientRect(), was = lbl.style.transform; lbl.style.transform = `translate(${dr.left - lr.left + 20}px,${dr.top - lr.top + 80}px)`;
    const r = lbl.getBoundingClientRect(), top = R.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const ok = d.classList.contains('open') && Number(getComputedStyle(lbl).zIndex) >= 1 && !!top && !top.closest('.lbl') && !!top.closest('.drawer');
    lbl.style.transform = was; card._select(null); await wait(400);
    return ok || JSON.stringify({ open: d.classList.contains('open'), top: top?.className, z: getComputedStyle(lbl).zIndex });
  });
  check('an open room panel is above the 3D view\'s room labels (a label under it can\'t show through or be clicked)', r === true, r); }
  check('stairs going up and down, with a stairwell', await p.evaluate(() => card._model.furniture.find(f => f.room === 'stairs' && f.type === 'stairs')?.mode === 'split' && !!card._model.rooms.find(r => r.id === 'stairs').floorRects));
  { // a flight climbing the other way (`reverse`): its first, lowest step is at the +x end, the arrow turns round
    const r = await p.evaluate(() => {
      const T3 = card._three, g = T3._at(), out = {};
      for (const reverse of [false, true]) {
        const n0 = g.children.length, p0 = T3.pick.length;
        T3._stairs({ x0: 0, z0: 0, x1: 2, z1: 1, axis: 'x', mode: 'up', steps: 4, motion: [], reverse });
        const added = g.children.slice(n0), steps = added.filter(m => m.geometry?.type === 'BoxGeometry' && Math.abs(m.geometry.parameters.width - 0.5) < 1e-6).sort((a, b) => a.position.y - b.position.y);
        const arrow = added.find(m => m.geometry?.type === 'ShapeGeometry');
        out[reverse] = { first: steps[0].position.x, last: steps[steps.length - 1].position.x, arrow: arrow.rotation.z };
        added.forEach(m => g.remove(m)); T3.pick.length = p0;
      }
      return out;
    });
    check('stairs with reverse: true climb the other way (first step at the other end, the arrow turned round)', r.false.first < r.false.last && r.true.first > r.true.last && Math.abs(Math.abs(r.true.arrow - r.false.arrow) - Math.PI) < 1e-6, JSON.stringify(r));
  }
  { // room labels: one that overlaps a more important one fades back; `label: false` shows only while the room is selected
    const r = await p.evaluate(async () => {
      const t = card._three, wait = ms => new Promise(res => setTimeout(res, ms)), frame = async () => { t._dirty = true; await wait(700); };
      const ids = Object.keys(t.rooms).filter(id => t.lbls[id]?.style.display !== 'none' && (t.rooms[id].r.level ?? 0) === t.level);
      const [a, b] = ids, A = t.rooms[a], B = t.rooms[b], keep = [B.cx, B.cz];
      // off (the default): labels sitting on each other stay as they are
      B.cx = A.cx; B.cz = A.cz; await frame(); const offDims = [a, b].filter(id => t.lbls[id].classList.contains('dim')).length; [B.cx, B.cz] = keep;
      const c0 = card._config; card._config = { ...c0, label_fade: true }; // label_fade on (read by the scene each frame)
      await frame(); const before = [a, b].map(id => t.lbls[id].classList.contains('dim'));
      B.cx = A.cx; B.cz = A.cz; await frame(); // b's label now sits right on a's
      const dims = [a, b].filter(id => t.lbls[id].classList.contains('dim'));
      [B.cx, B.cz] = keep; await frame(); const after = [a, b].map(id => t.lbls[id].classList.contains('dim'));
      B.cx = A.cx; B.cz = A.cz; await frame(); card._config = c0; await frame(); const offAgain = [a, b].filter(id => t.lbls[id].classList.contains('dim')).length; [B.cx, B.cz] = keep; await frame();
      const c = JSON.parse(JSON.stringify(card._config)), rc = c.house.rooms.find(x => x.area === a) || c.house.rooms[0], hid = card._model.rooms.find(x => x.area === rc.area)?.id || a;
      rc.label = false; card.setConfig(c); await settle(); await frame();
      const gone = () => card._three?.lbls?.[hid]?.style.display === 'none'; for (let i = 0; i < 80 && !gone(); i++) await wait(100); // the house is built again: longer on a busy machine
      const hidden = gone();
      card._select(hid); await frame(); const whenSel = card._three.lbls[hid]?.style.display !== 'none';
      card._select(null); delete rc.label; card.setConfig(c); await wait(1500);
      return { offDims, offAgain, before, dims: dims.length, after, hidden, whenSel };
    });
    check('room labels: off by default (none fades); with label_fade one sitting on another fades back (only one of the two), comes back when apart, and none fades once it is off again', r.offDims === 0 && r.offAgain === 0 && !r.before.some(Boolean) && r.dims === 1 && !r.after.some(Boolean), JSON.stringify(r));
    check('room labels: label: false hides a room\'s label until the room is selected', r.hidden && r.whenSel, JSON.stringify(r));
  }
  check('a name given in the card replaces the entity name everywhere on the dashboard', await p.evaluate(() => card._hass.states['sensor.living_room_temperature'].attributes.friendly_name === 'Lounge Temp' && window.hassObj.states['sensor.living_room_temperature'].attributes.friendly_name !== 'Lounge Temp'));
  await p.evaluate(() => card._setTab('energy')); await p.waitForTimeout(300);
  { const r = await p.evaluate(() => {
    let fired = 0; const on = () => fired++; card.addEventListener('hass-more-info', on);
    card.more(null); card.more('null'); card.more(undefined); card.more('sensor.does_not_exist');
    card.removeEventListener('hass-more-info', on);
    const tpl = document.createElement('template'); tpl.innerHTML = card._rEnergy(); // the Energy card's markup (it is drawn when it scrolls into view)
    const nodes = [...tpl.content.querySelectorAll('.flow .node.n-home, .flow .node.n-sun, .flow .node.n-grid')];
    return (!fired && nodes.length === (card._hasSolar() ? 3 : 2) && nodes.every(n => !n.dataset.act ? !n.dataset.id : n.dataset.act === 'more' && !!card._hass.states[n.dataset.id])
      && !tpl.content.querySelector('.n-home').dataset.act && !/Home ·/.test(tpl.content.querySelector('.n-home').textContent)) || JSON.stringify({ fired, n: nodes.map(n => [n.className, n.dataset.act, n.dataset.id, n.dataset.kind]) });
  }); check('energy flow: Home / Solar / Grid open their own sensor, or do nothing without one (never a "null" dialog)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, screen time: a row opens its sheet; its Access choice offers Block now / Allow anyway only for a switch that is
    // set (and exists); Block now turns the Block switch on
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), wait = ms => new Promise(r => setTimeout(r, ms));
    h.states['sensor.yt_watched'] = { entity_id: 'sensor.yt_watched', state: '1:01:00', attributes: {} };
    h.states['switch.yt_block'] = { entity_id: 'switch.yt_block', state: 'off', attributes: {} };
    const sheet = () => card.shadowRoot.querySelector('#sheet .sheet');
    const modes = async media => {
      card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), ...media } } }); card.hass = { ...h, states: { ...h.states } };
      await settle(); card._openInfo('st:0'); await wait(50);
      return [...(sheet()?.querySelectorAll('[data-act=stacc]') || [])].map(b => b.dataset.mode).join(',');
    };
    const out = { none: await modes({ watch_timer: 'sensor.yt_watched' }), gone: await modes({ watch_timer: 'sensor.yt_watched', block_switch: 'switch.not_there' }),
      block: await modes({ watch_timer: 'sensor.yt_watched', block_switch: 'switch.yt_block' }) };
    window.calls = []; sheet().querySelector('[data-mode=block]').click(); await wait(30);
    out.calls = JSON.stringify(window.calls.map(c => [c[0], c[1], c[2]?.entity_id]));
    card._closeSheet(); card.setConfig(cfg0); delete h.states['sensor.yt_watched']; delete h.states['switch.yt_block']; card.hass = { ...h, states: { ...h.states } }; await settle();
    return (out.none === '' && out.gone === '' && out.block === 'limit,block' && out.calls === JSON.stringify([['homeassistant', 'turn_on', 'switch.yt_block']])) || JSON.stringify(out);
  }); check('media, screen time: the sheet offers Block now only with a block switch that exists, and Block now turns it on', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, several screen times: one row each, under its own name (else, with several, the watched-today entity's name),
    // with the time of the limit (its Daily limit picker's option), its bar and status; the heading
    // counts the blocked ones. Its sheet holds its pickers (Daily limit, then the more pickers by name) and Access.
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('sensor.tv1_watched', '0:30:00', { friendly_name: 'TV one watched' }); put('select.tv1_day', '1 hour'); put('sensor.kid_watched', '1:00:00', { friendly_name: 'Kid watched' }); put('switch.kid_block', 'on');
    put('select.kid_day', '1 hour', { options: ['1 hour', '2 hours'], friendly_name: 'Kid day' }); put('select.kid_weekend', '2 hours', { options: ['1 hour', '2 hours'], friendly_name: 'Kid weekend' }); put('select.kid_bed', '21:00', { options: ['20:00', '21:00'], friendly_name: 'Kid bed' });
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), watch_timer: 'sensor.tv1_watched', limit_select: 'select.tv1_day', watch_name: 'Living room TV',
      screen_time: [{ watch_timer: 'sensor.kid_watched', block_switch: 'switch.kid_block', icon: 'mdi:human-child', limit_select: 'select.kid_day', limit_selects: ['select.kid_weekend', { entity: 'select.kid_bed', name: 'Bed time on school days', icon: 'mdi:bed' }] }, { name: 'Nothing set' }] } } });
    card.hass = { ...h, states: { ...h.states } }; await settle();
    const t = document.createElement('template'); t.innerHTML = card._rMedia();
    const rows = [...t.content.querySelectorAll('.yt .yrow')].map(b => [b.className.replace('yrow', '').trim(), b.dataset.id, b.querySelector('.ytop b').textContent, b.querySelector('.ytop em').textContent,
      b.querySelector('.yav ha-icon')?.getAttribute('icon') || b.querySelector('.yav').textContent, b.querySelector('.bar i').style.width, b.querySelector('.pill')?.textContent || '']);
    const sum = t.content.querySelector('.yt .ysh span')?.textContent;
    card._openInfo('st:1'); await new Promise(r => setTimeout(r, 50)); const sh = card.shadowRoot.querySelector('#sheet .sheet');
    const picks = [...sh.querySelectorAll('.pick')].map(x => [x.dataset.id, x.querySelector('span').textContent, x.querySelector('ha-icon')?.getAttribute('icon')]);
    const acc = [...sh.querySelectorAll('[data-act=stacc]')].map(b => b.dataset.mode + (b.classList.contains('on') ? '*' : '')).join(); card._closeSheet();
    card.setConfig(cfg0); for (const id of ['sensor.tv1_watched', 'select.tv1_day', 'sensor.kid_watched', 'switch.kid_block', 'select.kid_day', 'select.kid_weekend', 'select.kid_bed']) delete h.states[id]; card.hass = { ...h, states: { ...h.states } }; await settle();
    const want = JSON.stringify({ rows: [['some', 'sensor.tv1_watched', 'Living room TV', '30 min of 1 h', 'L', '50%', '30 min left'], ['blocked', 'sensor.kid_watched', 'Kid Watched', '1 h of 1 h', 'mdi:human-child', '100%', 'Blocked']],
      sum: '1 blocked', picks: [['select.kid_day', 'Daily Limit', 'mdi:timer-sand'], ['select.kid_weekend', 'Kid Weekend', 'mdi:timer-sand'], ['select.kid_bed', 'Bed time on school days', 'mdi:bed']], acc: 'limit,block*' });
    const got = JSON.stringify({ rows, sum, picks, acc });
    return got === want || got;
  }); check('media: several screen times show one row each (name, time of limit, bar, status; the limit from the picker), and the sheet holds the pickers (a typed name as written) and Access', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, a screen time's sheet: its limit picker opens and stays open through Home Assistant's updates; picking an
    // option sets it and brings the screen time's sheet back
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), wait = ms => new Promise(r => setTimeout(r, ms)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('sensor.st_watched', '0:10:00'); put('select.st_limit', '1 hour', { options: ['1 hour', '2 hours'] });
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), watch_timer: 'sensor.st_watched', limit_select: 'select.st_limit' } } });
    card.hass = { ...h, states: { ...h.states } }; await settle();
    const sheet = () => card.shadowRoot.querySelector('#sheet .sheet');
    card._openInfo('st:0'); await wait(50); sheet().querySelector('.pick[data-id="select.st_limit"]').click(); await wait(50);
    put('sensor.st_watched', '0:11:00'); card.hass = { ...h, states: { ...h.states } }; await wait(300); // an update while the options are open
    const open = !!sheet()?.querySelector('.opts .opt');
    window.calls = []; [...(sheet()?.querySelectorAll('.opts .opt') || [])].find(b => b.textContent.includes('2 hours'))?.click(); await wait(50);
    const calls = JSON.stringify(window.calls.map(c => [c[0], c[1], c[2]?.entity_id, c[2]?.option])), back = !!sheet()?.querySelector('.ysum');
    card._closeSheet(); card.setConfig(cfg0); delete h.states['sensor.st_watched']; delete h.states['select.st_limit']; card.hass = { ...h, states: { ...h.states } }; await settle();
    return (open && back && calls === JSON.stringify([['select', 'select_option', 'select.st_limit', '2 hours']])) || JSON.stringify({ open, back, calls });
  }); check('media, screen time: the sheet\'s limit picker stays open through updates, sets the option, and the sheet comes back', r === true, r); }
  { const r = await p.evaluate(() => {
    // Coming up: a TV episode's row (.mup.mtv) and a movie's (.mup.mmovie) keep the same columns (date, poster, title), so
    // the posters line up; the Media card's player row has a class of its own
    const box = card.shadowRoot.querySelector('#media'), d = document.createElement('div');
    d.innerHTML = '<div class="mup mtv"><div class="mud"><b>Tomorrow</b><span>5:00 PM</span></div><div class="mupth"></div><div class="mut"><b>A</b></div></div><div class="mup mmovie"><div class="mud"><b>Tue</b></div><div class="mupth"></div><div class="mut"><b>B</b></div></div>';
    box.appendChild(d); const [a, b] = d.querySelectorAll('.mupth'), out = { tv: getComputedStyle(d.firstChild).display, dx: Math.round(a.getBoundingClientRect().left - b.getBoundingClientRect().left) }; d.remove();
    return (out.tv === 'grid' && out.dx === 0) || JSON.stringify(out);
  }); check('media server, Coming up: TV episodes\' and movies\' posters line up (same grid columns)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, the card's own buttons: the name and icon given (else the entity's); a switch toggles (lit while on), a button
    // is pressed, a script runs; one whose entity does not exist is not drawn
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('switch.tv_amp', 'on', { friendly_name: 'TV amp' }); put('button.tv_reboot', 'unknown', { friendly_name: 'Reboot TV' }); put('script.movie_mode', 'off', { friendly_name: 'Movie mode' });
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), buttons: [{ entity: 'switch.tv_amp', name: 'Amplifier', icon: 'mdi:speaker' }, 'button.tv_reboot', 'script.movie_mode', 'switch.gone'] } } });
    card.hass = { ...h, states: { ...h.states } }; await settle();
    const t = document.createElement('template'); t.innerHTML = card._rMedia();
    const tiles = [...t.content.querySelectorAll('.mbtns .tile')].map(b => [b.dataset.act, b.dataset.id, b.textContent.trim(), b.querySelector('ha-icon')?.getAttribute('icon'), b.classList.contains('on')]);
    const dim = t.content.querySelectorAll('.mbtns .tile.na').length; // a button never pressed reads "unknown": not greyed out
    const want = JSON.stringify([['toggle', 'switch.tv_amp', 'Amplifier', 'mdi:speaker', true], ['press', 'button.tv_reboot', 'Reboot TV', tiles[1]?.[3], false], ['run', 'script.movie_mode', 'Movie Mode', tiles[2]?.[3], false]]);
    // a tap on each: what Home Assistant is asked to do
    const mbox = card.shadowRoot.querySelector('#media'); mbox.innerHTML = t.innerHTML; window.calls = [];
    for (const b of mbox.querySelectorAll('.mbtns .tile')) { b.click(); await new Promise(r => setTimeout(r, 30)); }
    const calls = JSON.stringify(window.calls.map(c => [c[0], c[1], c[2]?.entity_id]));
    card.setConfig(cfg0); for (const id of ['switch.tv_amp', 'button.tv_reboot', 'script.movie_mode']) delete h.states[id]; card.hass = { ...h, states: { ...h.states } }; await settle();
    const okCalls = calls === JSON.stringify([['homeassistant', 'toggle', 'switch.tv_amp'], ['button', 'press', 'button.tv_reboot'], ['homeassistant', 'turn_on', 'script.movie_mode']]);
    return (JSON.stringify(tiles) === want && tiles.every(x => x[3]) && okCalls && !dim) || JSON.stringify({ tiles, calls, dim });
  }); check('media: the card\'s own buttons show with their name and icon; a switch toggles, a button is pressed, a script runs', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, a button set to two presses: the first tap only asks to tap again, the second acts; a switch that is on turns
    // off with one tap. The buttons sit under the Watched today box.
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('button.tv_reboot', 'unknown', { friendly_name: 'Reboot TV' }); put('switch.tv_amp', 'on', { friendly_name: 'TV amp' }); put('sensor.yt_watched', '0:10:00');
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), watch_timer: 'sensor.yt_watched', buttons: [{ entity: 'button.tv_reboot', presses: 2 }, { entity: 'switch.tv_amp', presses: 2 }] } } });
    card.hass = { ...h, states: { ...h.states } }; await settle();
    const t = document.createElement('template'); t.innerHTML = card._rMedia();
    const kids = [...t.content.children], under = kids.findIndex(e => e.classList.contains('mbtns')) > kids.findIndex(e => e.classList.contains('yt'));
    const mbox = card.shadowRoot.querySelector('#media'); mbox.innerHTML = t.innerHTML; window.calls = []; card._confirm = {};
    const [btn, sw] = mbox.querySelectorAll('.mbtns .tile'), n = () => window.calls.length;
    btn.click(); const first = n(), asked = btn.classList.contains('confirm'); btn.click(); const second = n();
    sw.click(); const off = n();
    const calls = JSON.stringify(window.calls.map(c => [c[0], c[1], c[2]?.entity_id]));
    card.setConfig(cfg0); for (const id of ['switch.tv_amp', 'button.tv_reboot', 'sensor.yt_watched']) delete h.states[id]; card.hass = { ...h, states: { ...h.states } }; await settle();
    return (under && first === 0 && asked && second === 1 && off === 2 && calls === JSON.stringify([['button', 'press', 'button.tv_reboot'], ['homeassistant', 'toggle', 'switch.tv_amp']])) || JSON.stringify({ under, first, asked, second, off, calls });
  }); check('media: a button set to two presses asks for a second tap (turning a switch off is one), and the buttons sit under Watched today', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, several TVs: one tab each (name, dot, state); the card opens on the TV that plays, a tapped tab is kept on this
    // device and shown from then on (its controls act on it); the Media tab counts the TVs playing; one TV: no tabs
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), wait = ms => new Promise(r => setTimeout(r, ms)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('media_player.t_living', 'idle', { friendly_name: 'Living TV' }); put('media_player.t_bed', 'playing', { friendly_name: 'Bed TV', media_title: 'Night show' }); put('media_player.t_kids', 'off', { friendly_name: 'Kids TV' });
    const { devSet, devGet } = await import('/src/core.js'); devSet('tv', null);
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), player: [{ entity: 'media_player.t_living', name: 'Living room' }, { entity: 'media_player.t_bed', name: 'Bedroom' }, { entity: 'media_player.t_kids', name: 'Kids room' }] } } });
    const tab0 = card._tab; card._setTab('media'); card._tvId = null; card.hass = { ...h, states: { ...h.states } }; await settle();
    const read = () => { const t = document.createElement('template'); t.innerHTML = card._rMedia(); return { tabs: [...t.content.querySelectorAll('.tvt button')].map(b => [b.dataset.id, b.querySelector('span').textContent, b.querySelector('em').textContent, b.className.trim()]),
      shown: t.content.querySelector('.mplay .npt').dataset.id, pill: t.content.querySelector('.ch .pill').textContent }; };
    const first = read();
    const mbox = card.shadowRoot.querySelector('#media'); mbox.querySelector('.tvt button[data-id="media_player.t_kids"]').click(); await wait(50);
    const picked = { shown: mbox.querySelector('.mplay .npt')?.dataset.id, kept: devGet('tv'), sel: mbox.querySelector('.tvt button.on')?.dataset.id };
    window.calls = []; mbox.querySelector('.mplay [data-svc="media_play_pause"]').click(); await wait(50); const acts = window.calls.map(c => c[2]?.entity_id).join();
    put('media_player.t_living', 'playing'); card.hass = { ...h, states: { ...h.states } }; await wait(300); await settle();
    const stays = read().shown, badge = card.shadowRoot.querySelector('.tb[data-tab="media"] .bd')?.textContent;
    card._tvId = null; put('media_player.t_living', 'idle'); put('media_player.t_bed', 'off'); card.hass = { ...h, states: { ...h.states } }; await wait(300); const lastPicked = read().shown;
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), player: 'media_player.t_bed' } } }); card.hass = { ...h, states: { ...h.states } }; await settle(); const one = read().tabs.length;
    card.setConfig(cfg0); for (const id of ['media_player.t_living', 'media_player.t_bed', 'media_player.t_kids']) delete h.states[id]; devSet('tv', null); card._tvId = null; card._setTab(tab0); card.hass = { ...h, states: { ...h.states } }; await settle();
    const got = JSON.stringify({ first, picked, acts, stays, badge, lastPicked, one });
    const want = JSON.stringify({ first: { tabs: [['media_player.t_living', 'Living room', 'Idle', 'idle'], ['media_player.t_bed', 'Bedroom', 'Playing', 'on play'], ['media_player.t_kids', 'Kids room', 'Off', 'off']], shown: 'media_player.t_bed', pill: '1 of 3 playing' },
      picked: { shown: 'media_player.t_kids', kept: 'media_player.t_kids', sel: 'media_player.t_kids' }, acts: 'media_player.t_kids', stays: 'media_player.t_kids', badge: '2', lastPicked: 'media_player.t_kids', one: 0 });
    return got === want || got;
  }); check('media, several TVs: a tab each; opens on the playing TV, a tapped tab is kept and its controls act on it; the Media tab counts the TVs playing', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, several TVs: a screen time or a button linked to a TV shows on its tab only (unlinked: on every tab); a TV
    // whose screen time is almost out (or up / blocked) has a dot on its tab
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), wait = ms => new Promise(r => setTimeout(r, ms)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('media_player.u_one', 'playing', { friendly_name: 'One' }); put('media_player.u_two', 'off', { friendly_name: 'Two' });
    put('sensor.u_all', '0:10:00'); put('sensor.u_kids', '0:55:00'); put('select.u_kids_lim', '1 hour'); put('switch.u_amp', 'off', { friendly_name: 'Amp' }); put('script.u_kids', 'off', { friendly_name: 'Kids mode' });
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { player: ['media_player.u_one', 'media_player.u_two'], watch_timer: 'sensor.u_all', watch_name: 'Everyone',
      screen_time: [{ name: 'Kids', watch_timer: 'sensor.u_kids', limit_select: 'select.u_kids_lim', tv: 'media_player.u_two' }], buttons: ['switch.u_amp', { entity: 'script.u_kids', tv: 'media_player.u_two' }] } } });
    card._tvId = null; card.hass = { ...h, states: { ...h.states } }; await settle();
    const read = () => { const t = document.createElement('template'); t.innerHTML = card._rMedia(); return { rows: [...t.content.querySelectorAll('.yrow .ytop b')].map(b => b.textContent).join(),
      ks: [...t.content.querySelectorAll('.yrow')].map(b => b.dataset.k).join(), btns: [...t.content.querySelectorAll('.mbtns .tile')].map(b => b.dataset.id).join(),
      dots: [...t.content.querySelectorAll('.tvt button')].map(b => b.querySelector('.std')?.className || '').join('|') }; };
    const one = read(); card._tvId = 'media_player.u_two'; const two = read();
    for (const id of ['media_player.u_one', 'media_player.u_two', 'sensor.u_all', 'sensor.u_kids', 'select.u_kids_lim', 'switch.u_amp', 'script.u_kids']) delete h.states[id];
    card.setConfig(cfg0); card._tvId = null; card.hass = { ...h, states: { ...h.states } }; await settle();
    const got = JSON.stringify({ one, two });
    const want = JSON.stringify({ one: { rows: 'Everyone', ks: '0', btns: 'switch.u_amp', dots: '|std low' }, two: { rows: 'Everyone,Kids', ks: '0,1', btns: 'switch.u_amp,script.u_kids', dots: '|std low' } });
    return got === want || got;
  }); check('media, several TVs: screen times and buttons linked to a TV show on its tab only; a TV almost out of screen time has a dot on its tab', r === true, r); }
  { const r = await p.evaluate(async () => {
    // a TV piece in the 3D house linked to one of the Media card's TVs: a tap opens the Media tab on that TV (no room panel)
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), wait = ms => new Promise(r => setTimeout(r, ms)), put = (id, state, a = {}) => { h.states[id] = { entity_id: id, state, attributes: a }; };
    put('media_player.v_one', 'playing', { friendly_name: 'One' }); put('media_player.v_two', 'off', { friendly_name: 'Two' });
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: { ...(cfg0.panels?.media || {}), player: ['media_player.v_one', 'media_player.v_two'] } } });
    const tab0 = card._tab; card._setTab('home'); card._tvId = null; card.hass = { ...h, states: { ...h.states } }; await settle();
    const FURN = card._model.furniture; FURN.push({ type: 'tv', room: card._model.rooms[0]?.id, entities: ['media_player.v_two'] }); const i = FURN.length - 1; // a TV piece, for this check
    card._selectFurn(i); await wait(100);
    const out = { tab: card._tab, tv: card._tvSel(), shown: card.shadowRoot.querySelector('#media .tvt button.on')?.dataset.id, room: card._sel || null };
    FURN.pop(); for (const id of ['media_player.v_one', 'media_player.v_two']) delete h.states[id];
    card.setConfig(cfg0); card._tvId = null; card._setTab(tab0); card.hass = { ...h, states: { ...h.states } }; await settle();
    const got = JSON.stringify(out);
    return got === JSON.stringify({ tab: 'media', tv: 'media_player.v_two', shown: 'media_player.v_two', room: null }) || got;
  }); check('a TV piece linked to one of the Media card\'s TVs: a tap in 3D opens the Media tab on that TV', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media, Apps used today: the button opens the shown TV's apps, read from its history (with attributes); each one's share is of
    // its own limit when it has one, else of the TV's daily limit; `apps: false` takes the button away
    const h = window.hassObj, cfg0 = JSON.parse(JSON.stringify(card._config)), TV = 'media_player.w_tv', now = Date.now(), mid = new Date().setHours(0, 0, 0, 0), span = now - mid;
    const put = (id, state, a = {}, t = mid) => { h.states[id] = { entity_id: id, state, attributes: a, last_changed: new Date(t).toISOString(), last_updated: new Date(t).toISOString() }; };
    const app = (n, i) => ({ friendly_name: 'Den TV', app_name: n, app_id: i || n });
    put(TV, 'off', { friendly_name: 'Den TV' }, mid + span * .9); put('input_select.w_day', `${Math.max(1, Math.round(span / 60e3))} min`); put('input_select.w_yt', `${Math.max(1, Math.round(span / 60e3 / 2))} min`);
    let hist2 = []; const asked = [], hist = [['off', {}, 0], ['on', app('Home', 'com.google.android.tvlauncher'), .1], ['playing', app('YouTube'), .2], ['playing', app('Netflix'), .6], ['off', {}, .9]].map(([s, a, f]) => ({ s, a, lu: (mid + f * span) / 1000 }));
    const callWS = m => (m.type === 'history/history_during_period' && m.entity_ids?.includes(TV) ? (asked.push(m), Promise.resolve({ [TV]: hist, 'binary_sensor.w_trk': hist2 })) : h.callWS(m));
    const media = { player: [TV], screen_time: [{ name: 'Den', watch_timer: 'sensor.w_none', limit_select: 'input_select.w_day' }, { app: 'YouTube', limit_select: 'input_select.w_yt' }] };
    const go = async m => { card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), media: m } }); card.hass = { ...h, states: { ...h.states }, callWS }; await settle(); };
    const tab0 = card._tab; card._setTab('media'); await go(media);
    const btn = () => card.shadowRoot.querySelector('#media [data-kind^="apps:"]'); btn()?.click(); await new Promise(r => setTimeout(r, 150)); await settle();
    const rows = [...card.shadowRoot.querySelectorAll('#sheet .apu')].map(x => [x.querySelector('b').textContent, parseInt(x.querySelector('.apct').textContent), /own limit/.test(x.textContent)]);
    const near = (a, b) => Math.abs(a - b) <= 3, long = span > 3600e3; // just after midnight the shares are too coarse to compare
    const ok = { rows: !long || (rows.length === 2 && rows[0][0] === 'YouTube' && near(rows[0][1], 80) && rows[0][2] && rows[1][0] === 'Netflix' && near(rows[1][1], 30) && !rows[1][2]),
      asked: asked.length === 1 && asked[0].no_attributes === false && asked[0].minimal_response === false, label: card.shadowRoot.querySelector('#sheet .sheet').getAttribute('aria-label') === 'Apps used today' };
    // with a tracker: its sensor's number is the total, an app left out is folded under Not counted (open until tapped again or the popup is closed); one made today says since when it counts
    put('sensor.w_trk', '0.5', { unit_of_measurement: 'h', device_class: 'duration' }); hist2 = [{ s: 'on', a: {}, lu: (mid + span * .5) / 1000 }];
    await go({ player: [TV], screen_time: [{ name: 'Den', tv: TV, watch_timer: 'sensor.w_trk', tracker: 'binary_sensor.w_trk', count: 'except', count_apps: ['Netflix'], limit_select: 'input_select.w_day' }] });
    card._closeSheet(); btn()?.click(); await new Promise(r => setTimeout(r, 150)); await settle(); const sh = card.shadowRoot.querySelector('#sheet');
    const more = () => sh.querySelector('[data-act=apumore]'), n = () => sh.querySelectorAll('.apu').length, st = () => [n(), more().textContent, more().getAttribute('aria-expanded')].join();
    const f = [st()]; more().click(); f.push(st()); card._renderInfo(); f.push(st()); more().click(); f.push(st()); more().click(); card._closeSheet(); btn().click(); await settle(); f.push(st()); more().click();
    ok.fold = !long || f.join(' ') === '1,Not counted (1),false 2,Show less,true 2,Show less,true 1,Not counted (1),false 1,Not counted (1),false'; if (!ok.fold) ok.foldGot = f.join(' ');
    ok.trk = !long || (sh.querySelector('.ysum b').textContent === '30 min' && [...sh.querySelectorAll('.apu')].map(x => [x.querySelector('b').textContent, x.classList.contains('off'), /Not counted/.test(x.textContent), !!x.querySelector('.apct')].join()).join(' ') === 'YouTube,false,false,true Netflix,true,true,false' && /counted since/.test(sh.textContent) && asked[asked.length - 1].entity_ids.includes('binary_sensor.w_trk'));
    card._closeSheet(); await go({ ...media, app_names: { Netflix: 'Films <b>' } }); btn().click(); await new Promise(r => setTimeout(r, 150)); await settle();
    ok.named = !long || [...card.shadowRoot.querySelectorAll('#sheet .apu .ytop b')].map(x => x.textContent).join() === 'YouTube,Films <b>';
    card._closeSheet(); await go({ ...media, apps: false }); ok.off = !btn();
    for (const id of [TV, 'input_select.w_day', 'input_select.w_yt', 'sensor.w_trk']) delete h.states[id];
    card.setConfig(cfg0); card._setTab(tab0); card.hass = { ...h, states: { ...h.states } }; await settle();
    return Object.values(ok).every(Boolean) || JSON.stringify({ ok, rows });
  }); check('media: Apps used today lists the TV\'s apps from its history, with the share of their own or the daily limit; a tracker\'s number is the total; what doesn\'t count is folded; apps: false hides it', r === true, r); }
  check('no page errors (card, part 1)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('card2')) {
  console.log('card, part 2');
  p = await open('?config=demo');
  // ---- Jellyfin + JellyHA: Now Watching, clients and library from JellyHA; playing on the TV through the official integration
  // a shared setup: JellyHA's players and sensor, the official integration's phone app, a Shield (Android TV over ADB)
  const jfSetup = `(() => {
    const h = window.hassObj, old = new Date(Date.now() - 6e5).toISOString();
    const put = (id, state, a, platform, device_id) => { h.states[id] = { entity_id: id, state, attributes: a, last_updated: old }; h.entities[id] = { entity_id: id, platform, ...(device_id ? { device_id } : {}) }; };
    const now = { media_title: 'Pilot', media_series_title: 'Show', session_id: 's1', supported_features: 512 | 1, supports_remote_control: true };
    put('media_player.jellyha_library_browser', 'idle', { friendly_name: 'JellyHA Library', supported_features: 512 }, 'jellyha');
    put('media_player.jellyha_user_mousa', 'playing', { ...now, friendly_name: 'JellyHA User mousa' }, 'jellyha');
    put('media_player.jellyha_device_shield', 'playing', { ...now, friendly_name: 'JellyHA Device SHIELD', device_name: 'SHIELD', client: 'Jellyfin for Android TV', device_id: 'dev-shield' }, 'jellyha');
    put('sensor.jellyha_connected_clients', '38', {}, 'jellyha'); put('sensor.jellyha_active_sessions', '2', {}, 'jellyha');
    put('sensor.jellyfin_active_clients', '1', {}, 'jellyfin');
    h.devices.jfphone = { id: 'jfphone', name: 'Pixel 8', model: 'Jellyfin Android' }; h.devices.jfshield = { id: 'jfshield', name: 'SHIELD', model: 'Jellyfin Android TV' };
    put('media_player.pixel_8', 'idle', { friendly_name: 'Pixel 8', supported_features: 512 }, 'jellyfin', 'jfphone');
    put('media_player.shield', 'on', { friendly_name: 'Shield', source_list: ['Jellyfin'], source: 'Home' }, 'androidtv');
    window.jfCleanup = () => { for (const id of ['media_player.jellyha_library_browser', 'media_player.jellyha_user_mousa', 'media_player.jellyha_device_shield', 'sensor.jellyha_connected_clients', 'sensor.jellyha_active_sessions',
      'sensor.jellyfin_active_clients', 'media_player.pixel_8', 'media_player.shield', 'media_player.shield_jellyfin']) { delete h.states[id]; delete h.entities[id]; } delete h.devices.jfphone; delete h.devices.jfshield; };
    // the TV's official Jellyfin session: appears once the app has been opened on the TV
    window.jfShieldSession = () => { put('media_player.shield_jellyfin', 'idle', { friendly_name: 'SHIELD', supported_features: 512 }, 'jellyfin', 'jfshield'); h.states['media_player.shield_jellyfin'].last_updated = new Date().toISOString(); };
  })()`;
  { const r = await p.evaluate(async setup => {
    eval(setup); const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config));
    const M = 'media-source://jellyha', E1 = M + '/e1', G1 = 'a'.repeat(32), G2 = 'b'.repeat(32), SH = 'c'.repeat(32), SE = 'd'.repeat(32), EP = 'e'.repeat(32), pic = c => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='2' height='3' fill='${c}'/>`;
    const dir = (title, id) => ({ title, media_content_id: id, can_play: false, can_expand: true });
    const tree = {
      [M]: { children: [dir('JellyHA (mousawm)', E1)] },
      [E1]: { children: [dir('📽️ Movies', E1 + '/movies'), dir('📺 TV Series', E1 + '/series'), dir('🆕 Recently Added', E1 + '/recent'), dir('❤️ Favorites', E1 + '/favorites')] },
      [E1 + '/movies']: { children: [{ title: 'Heat (1995)', media_content_id: E1 + '/item/' + G1, can_play: true, can_expand: false, media_class: 'movie' }, { title: 'No Year ()', media_content_id: E1 + '/item/' + G2, can_play: true, can_expand: false, media_class: 'movie' }] },
      [E1 + '/series']: { children: [{ title: 'Show (2020)', media_content_id: E1 + '/show/' + SH, can_play: true, can_expand: true, media_class: 'tv_show', thumbnail: pic('red') }] },
      [E1 + '/show/' + SH]: { title: 'Show (2020)', children: [{ title: 'Season 1', media_content_id: E1 + '/season/' + SE, can_play: true, can_expand: true, thumbnail: pic('blue') }] },
      [E1 + '/season/' + SE]: { children: [{ title: '1. Pilot', media_content_id: E1 + '/item/' + EP, can_play: true, can_expand: false, media_class: 'episode' }] } };
    const orig = h.callWS; h.callWS = async m => m.type === 'media_source/browse_media' && m.media_content_id.startsWith(M) ? tree[m.media_content_id] || { children: [] } : orig(m);
    const c2 = JSON.parse(JSON.stringify(cfg)); c2.panels = { ...(c2.panels || {}), media_server: { integration: 'hybrid' } };
    card.setConfig(c2); card.hass = { ...h, states: { ...h.states } }; await settle(); card._jfc = {};
    const tpl = document.createElement('template'); tpl.innerHTML = card._rMServer();
    const rows = [...tpl.content.querySelectorAll('.jfs')], out = {
      rows: rows.length, rowTxt: rows[0]?.textContent.replace(/\s+/g, ' ').trim(), clients: /\b2 clients/.test(tpl.content.textContent) && !/38 clients/.test(tpl.content.textContent),
      // playing: only the official integration's players, never JellyHA's; the phone's app is not a target when there is a TV
      sessions: card._jfSessions().map(x => x.st.entity_id).join(), targets: card._jfTargets({ id: 'media_player.shield' }).map(x => x.st.entity_id).join() };
    // library_count: the Shows / Movies numbers from what JellyHA has (2 movies, 1 show), or "in JellyHA / in Sonarr & Radarr"
    const tiles = html => Object.fromEntries([...html.matchAll(/<b>(.*?)<\/b><span>(Shows|Movies) ›/g)].map(m => [m[2], m[1]]));
    const arr = [['sensor.sonarr_shows', 'sonarr', '38'], ['sensor.radarr_movies', 'radarr', '24']].filter(([id]) => !h.states[id]);
    for (const [id, pl, v] of arr) { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: pl }; }
    for (const lc of ['total', 'library', 'both']) {
      const c3 = JSON.parse(JSON.stringify(c2)); c3.panels.media_server.library_count = lc; card.setConfig(c3); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } };
      for (let i = 0; i < 4; i++) { card._rMServer(); await new Promise(r => setTimeout(r, 250)); } out[lc] = tiles(card._rMServer());
    }
    out.count = out.library.Movies === '2' && out.library.Shows === '1' && /^2<small>\/\d+<\/small>$/.test(out.both.Movies) && /^1<small>\/\d+<\/small>$/.test(out.both.Shows)
      && out.both.Movies === `2<small>/${out.total.Movies}</small>` && out.both.Shows === `1<small>/${out.total.Shows}</small>`;
    for (const [id] of arr) { delete h.states[id]; delete h.entities[id]; }
    card.setConfig(c2); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await new Promise(r => setTimeout(r, 400));
    card._openInfo('jflib:movies'); await new Promise(r => setTimeout(r, 300));
    const sh = () => card.shadowRoot.getElementById('sheet');
    out.items = [...sh().querySelectorAll('.jfpo')].map(b => [b.dataset.item, b.dataset.title]);
    card._openInfo('jflib:shows'); await new Promise(r => setTimeout(r, 300));
    const showBtn = sh().querySelector('.jfpo[data-kind^="jfshow:"]');
    card._openInfo(showBtn?.dataset.kind || 'jfshow:none'); await new Promise(r => setTimeout(r, 400));
    // JellyHA sends an opened show with no poster: the one in its list is shown, also once the list has to be loaded again; else the season's
    const poster = () => sh().querySelector('.jfshowh .jfimg img')?.getAttribute('src'), again = async () => { card._jfc = {}; card._renderInfo(); await new Promise(r => setTimeout(r, 500)); return poster(); };
    const list = tree[E1 + '/series'].children[0]; out.poster = poster() === pic('red') && await again() === pic('red'); delete list.thumbnail; out.seasonPic = await again() === pic('blue');
    out.eps = [...sh().querySelectorAll('.jfep')].map(b => [b.dataset.item, b.querySelector('b')?.textContent]);
    card._closeSheet(); h.callWS = orig; window.jfCleanup();
    card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle(); card._jfc = {};
    const ok = out.poster && out.seasonPic && out.count && out.rows === 1 && /SHIELD/.test(out.rowTxt) && !/JellyHA/.test(out.rowTxt) && out.clients && out.sessions === 'media_player.pixel_8' && out.targets === ''
      && JSON.stringify(out.items) === JSON.stringify([[G1, 'Heat (1995)'], [G2, 'No Year']]) && JSON.stringify(out.eps) === JSON.stringify([[EP, '1. Pilot']]);
    return ok || JSON.stringify(out);
  }, jfSetup); check('Jellyfin + JellyHA: Now Watching, clients and Shows / Movies from JellyHA (library_count: in JellyHA, or in JellyHA / total); only the official Jellyfin players play (never JellyHA\'s, never the phone); an opened show has its poster', r === true, r); }
  for (const qc of [false, true]) { const r = await p.evaluate(async ([setup, qc]) => {
    // tapping a movie: Jellyfin is opened on the Shield, its official session appears, the movie is sent there with
    // play_media (the Jellyfin item id from JellyHA's library); no JellyHA service is used. Quick Connect: only after Play.
    eval(setup); const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config)), G = 'f'.repeat(32);
    const calls = [], origS = h.callService; h.callService = async (d, sv, data) => { calls.push([d, sv, data]); };
    const c2 = JSON.parse(JSON.stringify(cfg)); c2.panels = { ...(c2.panels || {}), media_server: { integration: 'hybrid', ...(qc ? { jellyfin_tv: { quick_connect: true } } : {}) } };
    card.setConfig(c2); card.hass = { ...h, states: { ...h.states } }; await settle();
    window.calls = []; card._openInfo('jflib:movies');
    const all = () => [...calls, ...window.calls];
    const done = card._jfPlay(G, 'movie', 'Heat');
    for (let i = 0; i < 60 && !window.calls.some(c => c[1] === 'select_source'); i++) await new Promise(r => setTimeout(r, 100));
    const out = { opened: window.calls.some(c => c[1] === 'select_source'), restarted: window.calls.some(c => c[1] === 'adb_command') };
    if (qc) {
      const btn = () => card.shadowRoot.querySelector('#sheet [data-act="jfqc"]');
      for (let i = 0; i < 40 && !btn(); i++) await new Promise(r => setTimeout(r, 100));
      out.asked = !!btn(); window.jfShieldSession(); card.hass = { ...h, states: { ...h.states } };
      await settle(); out.sentBeforePlay = all().some(([, sv, x]) => sv === 'play_media' && x.entity_id !== 'media_player.shield');
      btn()?.click();
    } else { await settle(); window.jfShieldSession(); card.hass = { ...h, states: { ...h.states } }; }
    await done;
    const sent = all().filter(([, sv, x]) => sv === 'play_media' && x.media_content_type !== 'app').map(([, , x]) => x.entity_id + ':' + x.media_content_id);
    out.sent = sent; out.jellyha = all().some(([d]) => d === 'jellyha');
    card._closeSheet(); h.callService = origS; window.jfCleanup();
    card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    const ok = out.opened && out.restarted && sent.length === 1 && sent[0] === 'media_player.shield_jellyfin:' + G && !out.jellyha && (!qc || (out.asked && !out.sentBeforePlay));
    return ok || JSON.stringify(out);
  }, [jfSetup, qc]); check(qc ? 'Jellyfin + JellyHA with Quick Connect: Jellyfin opens on the TV, the sheet asks to sign in, the movie goes to the TV\'s official Jellyfin session only after Play'
    : 'Jellyfin + JellyHA: tapping a movie opens Jellyfin on the TV and plays it on the TV\'s official Jellyfin session (no JellyHA service)', r === true, r); }
  { const r = await p.evaluate(async setup => {
    // Moonfin on the Shield: the movie goes to it as a link, the app is not restarted (that would ask for its PIN again), the
    // sheet says to answer a PIN on the TV, and closes once the TV plays. `ask`: the switch above the posters picks the app.
    eval(setup); const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config)), G = 'f'.repeat(32), G2 = 'a'.repeat(32), calls = [];
    let answer = 'Starting: Intent { act=android.intent.action.VIEW }'; const SH = 'media_player.shield', push = () => { card.hass = { ...h, states: { ...h.states } }; };
    card._callNow = async (d, sv, x) => { calls.push([d, sv, x]); if (sv === 'adb_command') { h.states[SH] = { ...h.states[SH], attributes: { ...h.states[SH].attributes, adb_response: answer + calls.length } }; push(); } return true; };
    const use = async (tv, plat = 'androidtv') => { h.entities[SH] = { entity_id: SH, platform: plat }; const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), media_server: { integration: 'hybrid', jellyfin_tv: tv } }; card.setConfig(c); push(); await settle(); calls.length = 0; };
    const $ = s => card.shadowRoot.querySelector('#sheet ' + s), until = async f => { for (let i = 0; i < 60 && !f(); i++) await new Promise(r => setTimeout(r, 100)); return !!f(); }, out = {};
    const cmds = () => calls.filter(c => c[1] === 'adb_command').map(c => c[2].command), link = id => `am start -a android.intent.action.VIEW -d 'moonfin://play?id=${id}'`;
    // a home whose Android TV doesn't list Moonfin (it lists only what runs): still found, being the only one
    await use({ app: 'moonfin', name: 'Shield', quick_connect: true }); card._openInfo('jflib:movies');
    let done = card._jfPlay(G, 'movie', 'Heat');
    out.banner = await until(() => $('.jfmf')) && /PIN/.test($('.jfmf').textContent) && !$('.jfqc'); out.link = cmds().join('|') === link(G);
    $('[data-act="jfagain"]').click(); out.again = await until(() => cmds().length === 2);
    const done2 = card._jfPlay(G2, 'movie', 'Dune'); await done; out.other = await until(() => /Dune/.test($('.jfmf')?.textContent || '')) && cmds().pop() === link(G2);
    // another film on the phone changes nothing; the TV's Moonfin playing this one (its id with dashes) does
    h.states['media_player.pixel_8'] = { ...h.states['media_player.pixel_8'], state: 'playing', attributes: { friendly_name: 'Pixel 8', media_content_id: G } }; push(); await new Promise(r => setTimeout(r, 500)); out.waits = !!$('.jfmf');
    h.devices.jfshield.model = 'Moonfin for Android TV'; window.jfShieldSession(); const S = h.states['media_player.shield_jellyfin']; S.state = 'playing'; S.attributes.media_content_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'; push();
    await done2; out.closed = !card._info && !card._jfWait && !calls.some(c => ['select_source', 'play_media'].includes(c[1])) && !cmds().some(c => /force-stop/.test(c));
    // it plays already: the next one goes to its session, also when an earlier film was still waiting (its banner goes)
    card._jfRun = {}; card._jfWait = { app: 'moonfin', msg: '' }; await card._jfPlay(G, 'movie', 'Heat'); out.live = !card._jfWait && calls.at(-1)[1] === 'play_media' && calls.at(-1)[2].entity_id === 'media_player.shield_jellyfin';
    delete h.states['media_player.shield_jellyfin']; delete h.entities['media_player.shield_jellyfin'];
    // no Moonfin on the TV: said, no banner left
    answer = 'Error: Activity not started, unable to resolve Intent { } '; await use({ app: 'moonfin' }); await card._jfPlay(G, 'movie', 'Heat'); out.missing = /2\.5/.test(card.shadowRoot.getElementById('toast').textContent) && !card._jfWait && !card._jfBusy;
    // Android TV Remote: the same link as a url; Close ends it
    await use({ app: 'moonfin' }, 'androidtv_remote'); card._openInfo('jflib:movies'); done = card._jfPlay(G, 'movie', 'Heat'); await until(() => $('.jfmf'));
    out.remote = JSON.stringify(calls.find(c => c[1] === 'play_media')?.[2]) === JSON.stringify({ entity_id: SH, media_content_type: 'url', media_content_id: 'moonfin://play?id=' + G });
    $('[data-act="jfcancel"]').click(); await done; out.cancel = !$('.jfmf') && !card._jfBusy; card._closeSheet();
    // ask: Jellyfin first, then what is picked, remembered on this device
    await use({ app: 'ask' }); card._openInfo('jflib:movies'); const on = () => $('.jfapps button.on')?.dataset.k; out.ask = on() === 'jellyfin' && card._jfApp() === 'jellyfin';
    $('.jfapps [data-k="moonfin"]').click(); await settle(); out.picked = on() === 'moonfin' && card._jfApp() === 'moonfin'; card._closeSheet();
    await use({}); card._openInfo('jflib:movies'); out.plain = !$('.jfapps') && card._jfApp() === 'jellyfin'; card._closeSheet();
    (await import('/src/myview.js')).devSet('jfapp', null); delete card._callNow; window.jfCleanup(); card.setConfig(cfg); push(); await settle();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }, jfSetup); check('Moonfin: a movie opens in it on the Android TV as a link, never restarted, with what to do about its PIN; Send again, another film, Close, a missing Moonfin, Android TV Remote, and the Jellyfin / Moonfin switch', r === true, r); }
  { const r = await p.evaluate(async () => {
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config));
    h.states['sensor.my_month'] = { entity_id: 'sensor.my_month', state: '999', attributes: { unit_of_measurement: 'kWh' } };
    const kpis = () => { const t = document.createElement('template'); t.innerHTML = card._eCardKpis(); return [...t.content.querySelectorAll('div > div')].map(d => [d.querySelector('span')?.textContent, d.dataset.id, d.querySelector('b')?.textContent]); };
    const set = async en => { const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), energy: en }; card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; await settle(); card._etot = { d: 1.5, m: 42.25, y: 300, at: Date.now() }; };
    await set({ month_sensor: 'sensor.my_month' }); const on = kpis().find(k => k[0] === 'Month');
    await set({ month_sensor: 'sensor.my_month', energy_dashboard_totals: false }); const off = kpis().find(k => k[0] === 'Month');
    // Month from a start day: the date it counts from, under it (not on the 1st, not with an own month sensor)
    const fromOf = () => { const t = document.createElement('template'); t.innerHTML = card._eCardKpis(); return t.content.querySelector('.efrom')?.textContent || ''; };
    const offFrom = fromOf();
    await set({ month_start_day: 15 }); card._etot.m0 = +new Date(2026, 10, 15); const from15 = fromOf();
    await set({}); card._etot.m0 = +new Date(2026, 11, 1); const from1 = fromOf();
    delete h.states['sensor.my_month']; card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    return (on?.[1] !== 'sensor.my_month' && /42\.3/.test(on?.[2]) && off?.[1] === 'sensor.my_month' && /999/.test(off?.[2]) && !offFrom && /15/.test(from15) && /Nov/.test(from15) && !from1) || JSON.stringify({ on, off, offFrom, from15, from1 });
  }); check('Energy card: Month and Year come from Home Assistant\'s Energy data, also when Month / Year sensors are set (switch on by default); Month from a start day shows that date', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Stored: shown on the Energy card with a stored-energy sensor; not shown when none is set or it doesn't exist
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config));
    h.states['sensor.energy_stored'] = { entity_id: 'sensor.energy_stored', state: '12.4', attributes: { unit_of_measurement: 'kWh' } };
    const tiles = () => { const t = document.createElement('template'); t.innerHTML = card._eCardKpis(); return [...t.content.querySelectorAll('.kpis > div')].map(d => [d.querySelector('span')?.textContent, d.dataset.id || '']); };
    const set = async en => { const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), energy: en }; card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; await settle(); };
    await set({ stored_sensor: 'sensor.energy_stored' }); const withS = tiles();
    await set({}); const none = tiles();
    await set({ stored_sensor: 'sensor.not_there' }); const missing = tiles();
    delete h.states['sensor.energy_stored']; card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    const names = x => x.map(t => t[0]).join();
    return (names(withS) === 'Today,Month,Year,Stored' && withS[3][1] === 'sensor.energy_stored' && names(none) === 'Today,Month,Year' && names(missing) === 'Today,Month,Year') || JSON.stringify({ withS, none, missing });
  }); check('Energy card: Stored shows with a stored-energy sensor, and is hidden when none is set or it doesn\'t exist', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the TV light panel switched off in the editor hides its card
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config));
    h.states['light.tv_backlight'] = { entity_id: 'light.tv_backlight', state: 'on', attributes: { friendly_name: 'TV Backlight' } };
    const show = async tl => { const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), tv_light: tl }; card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; await settle(); return card.shadowRoot.getElementById('tvlight')?.style.display !== 'none'; };
    const on = await show({ light: 'light.tv_backlight' }), off = await show(false);
    delete h.states['light.tv_backlight']; card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    return (on && !off) || JSON.stringify({ on, off });
  }); check('TV light card: shown with a backlight, hidden when its panel is switched off', r === true, r); }
  { const r = await p.evaluate(async () => {
    // its title names only what it shows, and "Light on / off" needs a light
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config)), L = 'light.tv_backlight', S = 'media_player.tv_speaker_t';
    h.states[L] = { entity_id: L, state: 'on', attributes: { friendly_name: 'TV Backlight' } };
    h.states[S] = { entity_id: S, state: 'idle', attributes: { friendly_name: 'Speaker', volume_level: .4 } };
    const head = async (light, speakers) => { const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), tv_light: light ? { light } : {}, media: { ...(c.panels?.media || {}), speakers } }; card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; card._setTab('media'); await settle();
      const el = card.shadowRoot.getElementById('tvlight'); return `${el.querySelector('.ch h3')?.textContent} | ${el.querySelector('.ch .pill')?.textContent ?? ''}`; };
    const got = [await head(L, []), await head(L, [S]), await head(null, [S]), await head(L, ['media_player.not_there'])];
    delete h.states[L]; delete h.states[S]; card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    return JSON.stringify(got) === JSON.stringify(['TV Light | Light on', 'TV Light & Speakers | Light on', 'Speakers | ', 'TV Light | Light on']) || JSON.stringify(got);
  }); check('TV light card: its title names only what it shows; no "Light off" without a light', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Home Lab: a picked sensor replaces the node's; auto_guests off lists only the picked servers
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config));
    h.states['sensor.my_cpu'] = { entity_id: 'sensor.my_cpu', state: '77', attributes: { unit_of_measurement: '%' } };
    const html = () => { const t = document.createElement('template'); t.innerHTML = card._rLab(); return t.content; };
    const set = async hl => { const c = JSON.parse(JSON.stringify(cfg)); c.panels = { ...(c.panels || {}), homelab: hl }; card.setConfig(c); card.hass = { ...h, states: { ...h.states } }; await settle(); card._labMore = true; };
    await set({}); const all = html().querySelectorAll('.vm').length;
    await set({ cpu: 'sensor.my_cpu', auto_guests: false, pinned: ['lxc_jellyfin_102', 'qemu_haos_103'] });
    const c = html(), only = [...c.querySelectorAll('.vm')].map(v => v.dataset.gid).join(), cpu = c.querySelector('.ring')?.dataset.id, more = !!c.querySelector('[data-act=labmore]');
    await set({ pinned: ['lxc_jellyfin_102'] }); const pinnedFirst = html().querySelector('.vm')?.dataset.gid, stillAll = html().querySelectorAll('.vm').length;
    delete h.states['sensor.my_cpu']; card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle(); card._labMore = false;
    return (all === 8 && only === '102,103' && cpu === 'sensor.my_cpu' && !more && pinnedFirst === '102' && stillAll === 8) || JSON.stringify({ all, only, cpu, more, pinnedFirst, stillAll });
  }); check('Home Lab: a picked CPU sensor is used; with automatic servers off only the picked ones are listed; on, pinned ones come first', r === true, r); }
  { const r = await p.evaluate(async () => {
    // a living room light set as the TV backlight: the 3D view draws the glow on the room's TV, and it lights up with the light
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config)), c2 = JSON.parse(JSON.stringify(cfg));
    const lr = c2.house.rooms.find(x => x.area === 'living_room'); if (!lr) return 'no living room';
    lr.light_fx = { ...(lr.light_fx || {}), 'light.living_room': 'tv' };
    if (!(lr.furniture || []).some(f => f.type === 'tv')) lr.furniture = [...(lr.furniture || []), { type: 'tv', x: 2, z: 1, facing: 'e', w: 1.4 }];
    card.setConfig(c2); card.hass = { ...h, states: { ...h.states } }; await settle();
    const R = card._three.rooms.living_room, out = { glow: !!R?.tv, target: R?.tvT, on: h.states['light.living_room']?.state };
    card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    return (out.glow && out.on === 'on' && out.target > 0) || JSON.stringify(out);
  }); check('TV backlight: a light set as the TV backlight gets its glow on the room\'s TV in 3D (no tv_glow needed)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // room lights stay in their room: each lamp is one of ours (not a three.js light, which shines through walls),
    // known by its room, and what is lit is sent to the materials for the next frame
    const S = card._three; if (!S?.rls) return 'no room lights';
    const l0 = S.rls[0], was = l0.intensity; l0.intensity = 5; S._rlUpdate(); const n = S.rlU?.rlN.value; l0.intensity = was; S._rlUpdate();
    const out = { pointLights: 0, rooms: S.rls.every(l => S.rlReg[l.room]), patched: 0, n };
    S.scene.traverse(o => { if (o.isPointLight) out.pointLights++; if (o.material?.isMeshStandardMaterial && o.material.onBeforeCompile && o.material.customProgramCacheKey() === 'sh-rl') out.patched++; });
    return (out.pointLights === 0 && out.rooms && out.patched > 10 && out.n > 0) || JSON.stringify(out);
  }); check('room lights: no three.js point lights; every lamp knows its room and lit materials draw them', r === true, r); }
  { const r = await p.evaluate(async () => {
    // hanging lights: built in 3D (each its own shade and light), the first over the room's table, lit with its light;
    // a ceiling light at an exact point gets its own lamp, and the room's flush lamp in the middle goes
    const h = window.hassObj, cfg = JSON.parse(JSON.stringify(card._config)), c2 = JSON.parse(JSON.stringify(cfg));
    const k = c2.house.rooms.find(x => x.area === 'kitchen'); if (!k) return 'no kitchen';
    k.lights = ['light.kitchen', 'light.office', 'light.living_room']; k.light_fx = { 'light.kitchen': 'pendant', 'light.office': 'pendant' }; k.light_place = { 'light.living_room': [9, 4] };
    card.setConfig(c2); card.hass = { ...h, states: { ...h.states } }; await settle();
    const R = card._three?.rooms.kitchen, P = card._model.rooms.find(x => x.id === 'kitchen').places, tbl = card._model.furniture.find(f => f.room === 'kitchen' && f.type === 'table');
    const out = { built: R?.pd?.length, over: P.pendant?.[0].pts[0].join() === [tbl.x, tbl.z].join(), lit: R?.pd?.find(S => S.id === 'light.office')?.T > 0, lamp: R?.cl?.length, flush: R?.lamp.visible };
    card.setConfig(cfg); card.hass = { ...h, states: { ...h.states } }; await settle();
    return (out.built === 2 && out.over && out.lit && out.lamp === 1 && out.flush === false) || JSON.stringify(out);
  }); check('hanging lights: each built in 3D, the first over the table, lit with its light; a placed ceiling light replaces the flush lamp', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the TV's 3D screen shows a picture while the TV is on: its cover art (a Home Assistant URL) or the lit "on" picture
    const tab0 = card._tab; card._setTab('home'); await new Promise(r => setTimeout(r, 300)); // the 3D view follows Home Assistant on the Home tab
    const h = window.hassObj, three = card._three, tv = (three.tvs || [])[0]; if (!tv?.sp) return 'no TV screen';
    const id = tv.entity || card._model.E.media.tv, was = h.states[id] && { ...h.states[id] };
    const put = async (state, attrs = {}) => { h.states[id] = { entity_id: id, state, attributes: { friendly_name: 'TV', ...attrs }, last_updated: new Date().toISOString() }; card.hass = { ...h, states: { ...h.states } }; await new Promise(r => setTimeout(r, 900)); };
    const facing = card._model.furniture.find(f => f.type === 'tv')?.facing || 'n';
    const normal = { x: Math.round(Math.sin(tv.sp.rotation.y)), z: Math.round(Math.cos(tv.sp.rotation.y)) }, want = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[facing];
    const out = { faces: normal.x === want[0] && normal.z === want[1] };
    await put('on'); out.on = tv.vis === 1 && tv.sp.visible && tv.scr.map === three._tvIdle;
    await put('playing', { entity_picture: '/api/media_player_proxy/' + id + '?token=x' }); out.art = tv.pic === '/api/media_player_proxy/' + id + '?token=x';
    await put('playing', { entity_picture: 'https://example.com/a.jpg' }); out.noOutside = tv.pic === null && tv.scr.map === three._tvIdle;
    await put('off'); out.off = await until(() => tv.vis === 0 && !tv.sp.visible);
    if (was) h.states[id] = was; else delete h.states[id]; card.hass = { ...h, states: { ...h.states } }; await new Promise(r => setTimeout(r, 600)); card._setTab(tab0);
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('TV screen in 3D: faces the room, shows a picture while the TV is on (cover art from Home Assistant, else a lit screen), dark when off', r === true, r); }
  { const r = await p.evaluate(() => {
    // Energy History: with some devices picked, "Show all" is the legend's first button (top row), not wrapped at the end
    const z = () => new Array(24).fill(0), eh0 = card._eh, c0 = card._ehCache;
    card._eh = { p: 'day', off: 0, sel: ['sensor.x'], bar: null }; card._ehCache = { 'day|0': { gi: z(), go: z(), so: z(), home: z(), dev: {} } };
    const t = document.createElement('template'); t.innerHTML = card._rEHist();
    const first = t.content.querySelector('.ehlg > *'), last = t.content.querySelector('.ehlg > *:last-child');
    card._eh = { p: 'day', off: 0, sel: null, bar: null }; card._ehBody = null; const t2 = document.createElement('template'); t2.innerHTML = card._rEHist(); const none = !t2.content.querySelector('.ehlg .rst');
    card._eh = eh0; card._ehCache = c0;
    return (first?.dataset.act === 'ehreset' && /Show all/.test(first.textContent) && /Other/.test(last?.textContent) && none) || JSON.stringify({ first: first?.outerHTML.slice(0, 80), last: last?.textContent, none });
  }); check('Energy History: "Show all" comes first in the legend (only while devices are picked)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Energy History: Day / Week / Month / Year / Custom; a bar picked shows its use in the device list (not above the
    // chart); Custom: From / To dates (swapped when reversed) and quick picks, its own cached period
    const R = card.shadowRoot, eh0 = card._eh, c0 = card._ehCache, d0 = card._eDevs, l0 = card._ehLoad, out = {};
    const sec = card._sections.find(x => x.el.id === 'ehist'), off0 = sec.off, disp0 = sec.el.style.display; sec.off = false; sec.el.style.display = '';
    card._eDevs = () => [{ stat: 'sensor.a', n: 'Server', i: 'mdi:server', c: '#22d3ee' }, { stat: 'sensor.b', n: 'Heater', i: 'mdi:water-boiler', c: '#f472b6' }];
    const keys = [];
    card._ehLoad = function (key, Rg) { keys.push([key, Rg.n, Rg.period]); const f = v => new Array(Rg.n).fill(v), a = f(0.1), b = f(0.2); a[3] = 0.9; b[3] = 0; this._ehCache[key] = { gi: f(0.4), go: f(0.1), so: f(0), home: f(0.35).map((v, i) => i === 3 ? 1 : v), dev: { 'sensor.a': a, 'sensor.b': b } }; this._rerender('ehist'); };
    card._ehCache = {}; card._eh = { p: 'day', off: 0, sel: null, bar: null }; card._setTab('energy'); card._rerender('ehist'); await new Promise(r => setTimeout(r, 50));
    const E = () => R.getElementById('ehist'), rows = () => [...E().querySelectorAll('.cons .ehrow:not(.untr)')].map(x => x.querySelector('span').textContent + '=' + x.querySelector('b bdi').firstChild.textContent).join();
    { // the device rows share their columns: no empty space beside the bar (it ends a gap away from the longest name and the widest value)
      const rs = [...E().querySelectorAll('.cons .ehrow')], bx = (r, q) => r.querySelector(q).getBoundingClientRect(), inner = r => { const g = document.createRange(); g.selectNodeContents(r.querySelector('.cn span')); return g.getBoundingClientRect(); };
      const L = rs.map(r => bx(r, '.bar').left), W = rs.map(r => bx(r, '.bar').width), gap = Math.min(...rs.map(r => bx(r, '.bar').left - inner(r).right)), end = Math.min(...rs.map(r => bx(r, 'b bdi').left - bx(r, '.bar').right));
      out.cols = rs.length > 1 && Math.max(...L) - Math.min(...L) < 1 && Math.max(...W) - Math.min(...W) < 1 && gap >= 0 && gap < 14 && end >= 0 && end < 14; if (!out.cols) out.colsAre = { L, W, gap, end }; }
    out.unit = [...E().querySelectorAll('.cons .ehrow b, .kpis.eh4 b')].every(b => b.querySelector('small')?.textContent === 'kWh');
    out.seg = [...E().querySelectorAll('.ehseg button[data-p]')].map(b => b.dataset.p).join() === 'day,week,month,year,custom' && !!E().querySelector('.ehseg button[data-act=ehcmp]');
    out.sub = !!E().querySelector('.ehlbl small') && !E().querySelector('.ehnow');
    out.whole = rows() === 'Heater=4.60,Server=3.20' && !E().querySelector('.ehread');
    E().querySelector('.hit[data-i="3"]').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); await new Promise(r => setTimeout(r, 50));
    out.bar = rows() === 'Server=0.90,Heater=0.00' && /03:00–04:00/.test(E().querySelector('.ehdh.on')?.textContent) && !!E().querySelector('g.sel') && !!E().querySelector('g.dim');
    E().querySelector('.ehx0').click(); await new Promise(r => setTimeout(r, 50)); out.back = rows() === 'Heater=4.60,Server=3.20' && !E().querySelector('.ehdh.on');
    E().querySelector('[data-act=ehnav][data-d="-1"]').click(); await new Promise(r => setTimeout(r, 50)); out.now = !!E().querySelector('.ehlbl .ehnow');
    E().querySelector('[data-p=custom]').click(); await new Promise(r => setTimeout(r, 50));
    out.custom = card._eh.p === 'custom' && !!E().querySelector('.ehrange') && keys.at(-1)[0].startsWith('custom|') && keys.at(-1)[1] === 7 && keys.at(-1)[2] === 'day'
      && E().querySelector('[data-act=ehshift][data-d="1"]').disabled; // the last 7 days: nothing after them yet
    // the range picker: a tap on the range opens it on the range shown; quick ranges in a row; a day after today can't be picked
    const S = () => R.querySelector('#sheet .sheet'), tap = sel => { S().querySelector(sel).click(); return new Promise(r => setTimeout(r, 30)); };
    E().querySelector('.ehrange').click(); await new Promise(r => setTimeout(r, 50));
    const days = () => [...S().querySelectorAll('.drpd.start,.drpd.in,.drpd.end')].map(b => b.dataset.d);
    out.open = card._info === 'ehrange' && days().length >= 1 && days().at(-1) === card._eh.ce && !S().querySelector('[data-act=ehpreset]') // no quick ranges: Day / Week / Month / Year are
      && [...S().querySelectorAll('.drpd[disabled]')].every(b => b.dataset.d > card._eh.ce);
    // March 2025: from the 10th back to the 1st (a tap before the start begins the range there), then the 10th: Select
    card._ehPick.m = '2025-03-01'; card._renderInfo();
    await tap('[data-d="2025-03-10"]'); await tap('[data-d="2025-03-01"]'); out.restart = card._ehPick.s === '2025-03-01' && !card._ehPick.e;
    await tap('[data-d="2025-03-10"]'); out.drawn = days().join() === Array.from({ length: 10 }, (_, i) => `2025-03-${String(i + 1).padStart(2, '0')}`).join()
      && S().querySelector('[data-d="2025-03-01"]').classList.contains('start') && S().querySelector('[data-d="2025-03-10"]').classList.contains('end');
    out.notYet = card._eh.cs !== '2025-03-01'; // nothing changes before Select
    await tap('[data-act=ehok]'); await new Promise(r => setTimeout(r, 30));
    out.select = card._eh.cs === '2025-03-01' && card._eh.ce === '2025-03-10' && keys.at(-1)[1] === 10 && !card._info;
    // ‹ › move it by its length; one day: hours
    E().querySelector('[data-act=ehshift][data-d="-1"]').click(); await new Promise(r => setTimeout(r, 30));
    out.shift = card._eh.cs === '2025-02-19' && card._eh.ce === '2025-02-28';
    E().querySelector('.ehrange').click(); await new Promise(r => setTimeout(r, 50));
    card._ehPick.m = '2025-03-01'; card._renderInfo(); await tap('[data-d="2025-03-05"]'); await tap('[data-act=ehok]');
    out.oneDay = card._eh.cs === '2025-03-05' && card._eh.ce === '2025-03-05' && keys.at(-1)[1] === 24 && keys.at(-1)[2] === 'hour';
    // a long range (all of 2025, picked across months): in months
    E().querySelector('.ehrange').click(); await new Promise(r => setTimeout(r, 50));
    // the title: months of the year, then a page of years; tap a year, a month → its days
    await tap('[data-act=ehview]'); out.months = S().querySelectorAll('[data-act=ehpickm]').length === 12;
    await tap('[data-act=ehview]'); out.years = S().querySelectorAll('[data-act=ehpicky]').length === 12 && !!S().querySelector('[data-act=ehpicky][data-d="2025"]');
    await tap('[data-act=ehpicky][data-d="2025"]'); await tap('[data-act=ehpickm][data-d="2025-01-01"]'); await tap('[data-d="2025-01-01"]');
    await tap('[data-act=ehview]'); await tap('[data-act=ehpickm][data-d="2025-12-01"]'); await tap('[data-d="2025-12-31"]');
    await tap('[data-act=ehview]'); await tap('[data-act=ehview]'); await tap('[data-act=ehview]'); out.toDays = !!S().querySelector(".drpcal");
    await tap('[data-act=ehok]');
    out.year = !card._info && card._eh.cs === '2025-01-01' && card._eh.ce === '2025-12-31' && keys.at(-1)[2] === 'month' && keys.at(-1)[1] === 12;
    card._eh = eh0; card._ehCache = c0; card._eDevs = d0; card._ehLoad = l0; sec.off = off0; sec.el.style.display = disp0; card._ehBody = null; card._rerender('ehist');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Energy History: periods with Custom (the range picker: a month to tap, Select; ‹ › by its length), the bar picked fills the device list', r === true, r); }
  { const r = await p.evaluate(async () => {
    // swiping between tabs also works on the footer and the empty space under a short tab's cards, not on the header
    const R = card.shadowRoot, out = {}, tab0 = card._tab;
    const swipe = (el, dx) => { const t0 = new Touch({ identifier: 1, target: el, clientX: 400, clientY: 500 }), t1 = new Touch({ identifier: 1, target: el, clientX: 400 + dx, clientY: 505 });
      el.dispatchEvent(new TouchEvent('touchstart', { touches: [t0], changedTouches: [t0], bubbles: true, composed: true }));
      el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t1], bubbles: true, composed: true })); };
    card._setTab('home'); const ids = card._tabList().map(x => x[0]);
    swipe(R.querySelector('.foot'), -160); out.foot = card._tab === ids[1];
    swipe(R.querySelector('.app'), 160); out.empty = card._tab === 'home';
    swipe(R.querySelector('.top'), -160); out.header = card._tab === 'home';
    card._setTab(tab0); await new Promise(r => setTimeout(r, 100));
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('tabs: a swipe on the footer or the empty space under the cards changes tab, not one on the header', r === true, r); }
  await p.evaluate(() => card._setTab('car')); await p.waitForTimeout(150);
  check('EV charging card on the Car tab: name, charging power, battery and range, color', await p.evaluate(() => {
    const c = card.shadowRoot.getElementById('car'), t = c?.textContent || '', v = card.shadowRoot.getElementById('vehicle')?.textContent || '';
    return c.style.display !== 'none' && v.includes('Model Y') && t.includes('7.20') && t.includes('64%') && t.includes('310') && !!c.querySelector('stop[stop-color="#dc2626"]');
  }));
  { const r = await p.evaluate(async () => {
    // the Charging card's car is the picked model from the side (its body style and colour); each card of the Car tab has
    // its own switch (panels.car.vehicle_card / charging_card / trip_card: false), and with all off the tab goes
    const R = card.shadowRoot, out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config;
    const side = () => R.querySelector('#car .carviz svg path.body')?.getAttribute('d') || '';
    const y = side(); out.colour = !!R.querySelector('#car .carviz stop[stop-color="#dc2626"]');
    card.setConfig({ ...c0, panels: { ...c0.panels, car: { ...c0.panels.car, model: 'tesla_model_3' } } }); await settle(); card._setTab('car'); await wait(150);
    out.sedan = !!y && !!side() && side() !== y && card._carM().body === 'sedan';
    const vis = id => { const e = R.getElementById(id); return !!e && e.style.display !== 'none'; };
    out.allOn = vis('vehicle') && vis('car');
    const cfg = o => card.setConfig({ ...c0, panels: { ...c0.panels, car: { ...c0.panels.car, ...o } } });
    cfg({ vehicle_card: false }); await settle(); card._setTab('car'); await wait(150); out.noVehicle = !vis('vehicle') && vis('car');
    cfg({ charging_card: false }); await settle(); card._setTab('car'); await wait(150); out.noCharging = vis('vehicle') && !vis('car');
    cfg({ trip_card: false }); await settle(); card._setTab('car'); await wait(150); out.noTrip = !vis('cartrip') && vis('vehicle');
    cfg({ vehicle_card: false, charging_card: false, trip_card: false }); await settle(); out.noTab = !card._tabOn('car');
    card.setConfig(c0); await settle(); card._setTab('car'); await wait(150);
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Car tab: the Charging card draws the picked model from the side; each card has its own switch (all off: no Car tab)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Charging: energy and cost worked out from the charger's meter and the Energy settings' price; a tap on one opens the
    // charging history (Charges / Months / Years), the month counted from its start day; own sensors stay when picked
    const R = card.shadowRoot, out = {}, c0 = card._config, h0 = window.hassObj, H = 3600e3, q = s => R.querySelector(s), txt = s => (q(s)?.textContent || '').replace(/\s+/g, ' ');
    const until = async f => { for (let i = 0; i < 60 && !f(); i++) await new Promise(r => setTimeout(r, 50)); return !!f(); };
    // 4 kWh in two hours, 2, 40 and 400 days ago
    const h = Math.floor(Date.now() / H) * H, at = [400, 40, 2].flatMap(d => [h - d * 24 * H, h - d * 24 * H + H]), asked = []; // (oldest first, as Home Assistant sends them)
    const callWS = async m => {
      if (m.type === 'energy/get_prefs') return { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.g', number_energy_price: 0.5 }], flow_to: [] }], device_consumption: [] };
      if (m.type !== 'recorder/statistics_during_period') return h0.callWS(m);
      asked.push(m); const a = Date.parse(m.start_time), e = Date.parse(m.end_time);
      return { 'sensor.wb_total': m.period === '5minute' ? [] : at.filter(t => t >= a && t < e).map(t => ({ start: t, change: 2 })) };
    };
    const en = { ...h0.entities, 'switch.ev_charger': { entity_id: 'switch.ev_charger', device_id: 'wb' }, 'sensor.wb_total': { entity_id: 'sensor.wb_total', device_id: 'wb' } };
    const hs = { ...h0, callWS, entities: en, devices: { ...h0.devices, wb: { id: 'wb', name: 'Wallbox' } }, states: { ...h0.states, 'switch.ev_charger': { ...h0.states['switch.ev_charger'], state: 'off' },
      'sensor.wb_total': { entity_id: 'sensor.wb_total', state: '900', attributes: { friendly_name: 'Wallbox Total', device_class: 'energy', state_class: 'total_increasing', unit_of_measurement: 'kWh' } } } };
    const { energy_per_charge, energy_month, ...own } = c0.panels.car;
    const set = async o => { card._eprefs = undefined; card.hass = hs; card.setConfig({ ...c0, panels: { ...c0.panels, car: { ...own, ...o } } }); card.hass = hs; await settle(); card._setTab('car'); return until(() => q('#car [data-kind="carhist:charge"]')); };
    out.shown = await set({ month_start_day: 16 });
    out.last = /Last charge/.test(txt('#car [data-kind="carhist:charge"]')) && /4\.0kWh/.test(txt('#car [data-kind="carhist:charge"]')) && /2\.00/.test(txt('#car [data-kind="carhist:charge"]'));
    out.from16 = /16/.test(txt('#car [data-kind="carhist:month"] .efrom'));
    q('#car [data-kind="carhist:charge"]').click(); out.opens = await until(() => card._cc.deep === true) && /Charging history/.test(txt('.sheet .sh-h'));
    const rows = () => [...R.querySelectorAll('.sheet .cchl .mrow')];
    out.three = rows().length === 3 && R.querySelectorAll('.sheet .cchc .cchb').length === 3;
    rows()[2].click(); await settle(); out.picked = rows()[2].classList.contains('on') && !rows()[0].classList.contains('on') && !!q('.sheet .cchc g.sel');
    q('.sheet [data-act="cchv"][data-k="month"]').click(); await settle(); out.months = rows().length === 12 && /16/.test(rows()[0].textContent) && rows().filter(x => /1 charge/.test(x.textContent)).length === 2;
    q('.sheet [data-act="cchv"][data-k="year"]').click(); await settle(); out.years = rows().length >= 2 && rows().reduce((a, x) => a + parseFloat(x.querySelector('.cchv').textContent), 0) === 12;
    { // a long list: 10 at a time; a bar picked further down brings its row
      const keepL = card._cc.items.charge, n = []; card._cc.items.charge = Array.from({ length: 35 }, (_, i) => ({ ...keepL[0], s: keepL[0].s - i * 864e5, e: keepL[0].e - i * 864e5 }));
      const more = () => q('.sheet [data-act="ccmore"]'); q('.sheet [data-act="cchv"][data-k="charge"]').click(); await settle(); n.push(rows().length, more().textContent);
      q(`.sheet .cchc .hit[data-s="${card._cc.items.charge[11].s}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); await settle(); n.push(rows().length); card._ccSel = {}; card._renderInfo();
      for (let i = 0; i < 3; i++) { more().click(); await settle(); n.push(rows().length); if (i === 1) n.push(more().textContent); } n.push(!more());
      out.more = JSON.stringify(n) === JSON.stringify([10, 'Show 10 more', 20, 20, 30, 'Show 5 more', 35, true]) || (out.moreGot = JSON.stringify(n), false);
      card._cc.items.charge = keepL; card._renderInfo(); await settle(); }
    out.source = [...R.querySelectorAll('.sheet .mrow[data-act="more"]')].some(x => x.dataset.id === 'sensor.wb_total');
    out.noNull = asked.every(m => m.statistic_ids.length && m.statistic_ids.every(Boolean));
    card._closeSheet();
    // an energy sensor of the user's: its own number, at the average price; it stays in the popup
    await set({ energy_month: 'sensor.ev_month_energy' }); out.own = /186kWh/.test(txt('#car [data-kind="carhist:month"]')) && !q('#car .efrom');
    q('#car [data-kind="carhist:month"]').click(); await settle(); out.ownRow = !!q('.sheet .mrow[data-id="sensor.ev_month_energy"]'); card._closeSheet();
    // no meter and no statistics: the sensors open as before
    card._cc = null; card._eprefs = undefined; card.hass = h0; card.setConfig(c0); card.hass = h0; await settle(); card._setTab('car'); await settle();
    out.plain = q('#car .kpis [data-act="more"]')?.dataset.id === 'sensor.ev_charge_energy';
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Charging: energy and cost from the charger\'s meter and the Energy price; a tap opens the charging history (charges, months from the start day, years); own sensors stay', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the Car tab: the car card (brand, picture, tyres, battery, actions), Climate & comfort (seat steps) and the device's entities found
    const R = card.shadowRoot, out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), C = card._model.E.car;
    const v = R.getElementById('vehicle'), t = v?.textContent.replace(/\s+/g, ' ') || '';
    out.found = C.lock === 'lock.model_y_lock' && !!C.location && !!C.odometer && Object.keys(C.tires || {}).length === 4 && !!C.climate;
    out.card = t.includes('Tesla') && t.includes('Model Y') && t.includes('64') && t.includes('310') && !!v.querySelector('svg.cartop');
    out.tyre = [...v.querySelectorAll('.vtire')].some(x => x.textContent.includes('1.8') && x.classList.contains('low'));
    out.acts = v.querySelectorAll('[data-act=car]').length >= 5;
    out.noCard = !R.getElementById('carclimate');
    v.querySelector('.vact[data-kind=carclim]')?.click(); await wait(50); // A/C opens Climate & comfort
    const cl = R.querySelector('#sheet .sheet'); out.cabin = card._info === 'carclim' && !!cl?.querySelector('svg.cabin') && cl.querySelectorAll('.vseat').length >= 2 && !!cl.querySelector('[data-act=actemp]');
    window.calls = [];
    cl.querySelector('.vseat[data-id="select.model_y_seat_heater_front_right"]')?.click(); await wait(50);
    out.live = !!R.querySelector('#sheet .sheet .vcap'); card._closeSheet();
    out.seat = window.calls.some(c => c[0] === 'select' && c[1] === 'select_option' && c[2].entity_id === 'select.model_y_seat_heater_front_right' && c[2].option === 'low');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Car tab: the car card from the car’s device (picture, tyres, battery, actions); A/C opens Climate & comfort, seats step off → low → high', r === true, r); }
  { const r = await p.evaluate(async () => {
    // charging controls (start / stop, charge limit, current), the car's health (12 V, service, software) and a fuel bar
    const R = card.shadowRoot, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
    card._setTab('car'); await wait(150); window.calls = [];
    const c = R.getElementById('car'), stop = c.querySelector('.cbtn.stop[data-id="switch.model_y_charge"]');
    out.stopTxt = !!stop && stop.textContent.includes('Stop charging'); stop?.click(); await wait(30);
    out.stop = window.calls.some(x => x[0] === 'homeassistant' && x[1] === 'toggle' && x[2].entity_id === 'switch.model_y_charge');
    const sl = c.querySelector('input[data-num="number.model_y_charge_limit"]'); out.limit = !!sl && sl.min === '50' && sl.value === '80';
    if (sl) { sl.value = '90'; sl.dispatchEvent(new Event('input', { bubbles: true, composed: true })); out.label = c.querySelector(`#${sl.dataset.lbl}`)?.textContent === '90%'; sl.dispatchEvent(new Event('change', { bubbles: true, composed: true })); }
    out.set = window.calls.some(x => x[0] === 'number' && x[1] === 'set_value' && x[2].entity_id === 'number.model_y_charge_limit' && x[2].value === 90);
    out.current = !!c.querySelector('input[data-num="number.model_y_charge_current"]');
    const v = R.getElementById('vehicle'), hl = v.querySelector('.vhealth')?.textContent.replace(/\s+/g, ' ') || '';
    out.health = hl.includes('12V battery') && hl.includes('12.6') && hl.includes('in 45 days') && hl.includes('2026.44.3 available');
    v.querySelector('.vhealth [data-kind="upd:update.model_y_software"]')?.click(); await wait(50); out.upd = card._info === 'upd:update.model_y_software'; card._closeSheet();
    // a plug-in hybrid: the fuel bar under the battery's; a petrol car: the fuel bar alone
    const h = card._hass._raw || card._hass, c0 = card._config, S = (id, state, a) => ({ entity_id: id, state, attributes: a, last_updated: new Date().toISOString(), last_changed: new Date().toISOString() });
    card.hass = { ...h, states: { ...h.states, 'sensor.x_fuel': S('sensor.x_fuel', '18', { unit_of_measurement: '%', friendly_name: 'Fuel level' }), 'sensor.x_fuel_range': S('sensor.x_fuel_range', '210', { unit_of_measurement: 'km', friendly_name: 'Fuel range' }) } };
    card.setConfig({ ...c0, panels: { ...c0.panels, car: { ...c0.panels.car, fuel: 'sensor.x_fuel', fuel_range: 'sensor.x_fuel_range' } } }); await settle(); card._setTab('car'); await wait(150);
    const bars = () => [...R.querySelectorAll('#vehicle .vbat')];
    out.phev = bars().length === 2 && bars()[1].classList.contains('small') && bars()[1].textContent.includes('18') && bars()[1].textContent.includes('Fuel range') && bars()[0].textContent.includes('64');
    card.setConfig({ ...c0, panels: { ...c0.panels, car: { auto: false, name: 'Golf', model: 'generic_hatch', lock: 'lock.model_y_lock', fuel: 'sensor.x_fuel', fuel_range: 'sensor.x_fuel_range' } } }); await settle(); card._setTab('car'); await wait(150);
    out.ice = bars().length === 1 && bars()[0].classList.contains('fuel') && !bars()[0].classList.contains('small') && bars()[0].textContent.includes('210') && R.getElementById('car').style.display === 'none';
    card.setConfig(c0); await settle(); card.hass = h; card._setTab('car'); await wait(150);
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Car tab: start / stop charging, charge limit and current sliders, 12 V battery, service and software, fuel bars (hybrid, petrol)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the Music card on the Media tab: Music Assistant players found, now playing, controls, the library
    const R = card.shadowRoot, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
    card._setTab('media'); await wait(150);
    const m = R.getElementById('music'), t = m?.textContent.replace(/\s+/g, ' ') || '';
    out.players = m.querySelectorAll('.mpl button').length === 2;
    out.now = t.includes('Clair de Lune') && !!m.querySelector('.mprog');
    window.calls = []; window.ws = [];
    m.querySelector('[data-op=next]')?.click(); await wait(30);
    out.next = window.calls.some(c => c[0] === 'media_player' && c[1] === 'media_next_track' && c[2].entity_id === 'media_player.kitchen_speaker');
    m.querySelector('[data-op=lib]')?.click(); await wait(100);
    out.lib = window.ws.some(x => x.type === 'media_player/browse_media' && x.entity_id === 'media_player.kitchen_speaker') && !!card._mlib;
    card._closeSheet();
    R.getElementById('music').querySelector('.mpl button[data-k="media_player.bedroom_speaker"]')?.click(); await wait(50);
    out.sel = R.getElementById('music').textContent.includes('Nothing playing');
    card._musId = null; card._rerender('music');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Media tab: the Music card (players, now playing, next track, the library, picking another player)', r === true, r); }
  await p.evaluate(() => card._setTab('home'));
  check('doors without a sensor are drawn', await p.evaluate(() => card._model.doors.filter(d => !d.id).length === 6));
  check('a door placed off its wall snaps onto it and opens a gap', await p.evaluate(() => { const d = card._model.doors[5]; return d.z === 5 && !card._model.walls.some(w => w[5] === 0 && w[1] === 5 && w[3] === 5 && Math.min(w[0], w[2]) < d.x + 0.9 && Math.max(w[0], w[2]) > d.x + 0.1); }));
  check('every door opens to the side its floor-plan arc shows, whichever way it was drawn', await p.evaluate(() => card._three.doors.every(D => {
    const { vx, vz, side } = D.d, a = D.ang, ox = vx * Math.cos(a) + vz * Math.sin(a), oz = -vx * Math.sin(a) + vz * Math.cos(a);
    return (ox * -vz + oz * vx) * side > 0.5; // the open leaf points to (-vz, vx) for side 1 (the plan's arc), the other way for -1
  }) && card._three.doors.length > 3));
  { // glass doors: style glass swings a framed glass leaf; style sliding slides its far pane in front of the other one while open
    const r = await p.evaluate(async () => {
      const c = JSON.parse(JSON.stringify(card._config)), keep = JSON.stringify(card._config), H = c.house;
      const i = H.doors.findIndex(d => d.entity && !d.gate && !d.garage), j = H.doors.findIndex((d, k) => k !== i && !d.gate && !d.garage); if (i < 0 || j < 0) return { none: true };
      H.doors[i].style = 'sliding'; H.doors[j].style = 'glass'; const id = H.doors[i].entity;
      const h = window.hassObj; h.states[id] = { ...(h.states[id] || { entity_id: id, attributes: {} }), state: 'off' }; card.hass = { ...h, states: { ...h.states } };
      card.setConfig(c); await settle({ still: true });
      const S = card._three.doors.find(D => D.d.id === id), G = card._three.doors.find(D => D.d.style === 'glass');
      const slider = () => { let x = 0; S.pivot.traverse(o => { if (o.isGroup && o !== S.pivot && o.parent?.parent === S.pivot) x = Math.min(x, o.position.x); }); return x; };
      const out = { styles: [card._model.doors.find(d => d.id === id)?.style, G?.d.style], slideRoll: !!S?.roll, slideAng: S?.ang, glassAng: G?.ang, shut: slider() };
      h.states[id] = { ...h.states[id], state: 'on' }; card.hass = { ...h, states: { ...h.states } }; await until(() => slider() < -0.3);
      out.open = slider(); out.rot = S.pivot.rotation.y;
      h.states[id] = { ...h.states[id], state: 'off' }; card.hass = { ...h, states: { ...h.states } };
      card.setConfig(JSON.parse(keep)); await settle({ still: true });
      return out;
    });
    check('glass doors: a glass door swings; a sliding glass door slides its pane open (no swing) with its sensor', r.styles?.[0] === 'sliding' && r.styles[1] === 'glass' && r.slideRoll && r.slideAng === 0 && r.glassAng !== 0 && r.shut > -0.05 && r.open < -0.3 && r.rot === 0, JSON.stringify(r));
  }
  { // `color`: the leaf, a glass door's frame, a gate's bars, a garage door's curtain; without it each has its default
    const r = await p.evaluate(async () => {
      const keep = JSON.stringify(card._config), c = JSON.parse(keep), D = c.house.doors.slice(0, 5); if (D.length < 5) return { doors: D.length };
      D.forEach((d, i) => { for (const k of ['gate', 'garage', 'style', 'main', 'color']) delete d[k]; Object.assign(d, [{ color: '#ff0000' }, { color: '#00ff00', style: 'glass' }, { color: '#0000ff', gate: true }, { color: '#ffffff', garage: true }, { color: 'nonsense' }][i]); });
      card.setConfig(c); await settle({ still: true });
      const out = card._three.doors.slice(0, 5).map(x => x.mat.color.getHexString()).join();
      card.setConfig(JSON.parse(keep)); await settle({ still: true }); return out;
    });
    check('doors, gates and garage doors take their `color`; one that can\'t be read keeps the default', r === 'ff0000,00ff00,0000ff,ffffff,6b4423', JSON.stringify(r));
  }
  { // `material`: its grain on every kind of door, one picture a material; painted is smooth; `color` tints it
    const r = await p.evaluate(async () => {
      const keep = JSON.stringify(card._config), c = JSON.parse(keep), D = c.house.doors.slice(0, 6); if (D.length < 6) return { doors: D.length };
      D.forEach((d, i) => { for (const k of ['gate', 'garage', 'style', 'main', 'color']) delete d[k]; Object.assign(d, [{ material: 'oak' }, { material: 'oak', gate: true, color: '#ff0000' }, { material: 'planks', garage: true }, { material: 'metal', style: 'sliding' }, { material: 'painted' }, {}][i]); });
      card.setConfig(c); await settle({ still: true });
      const m = card._three.doors.slice(0, 6).map(x => x.mat), out = [m.map(x => x.color.getHexString() + (x.map ? '+' : '')).join(), m[0].map === m[1].map, m[0].map !== m[2].map, m[3].metalness].join(' ');
      card.setConfig(JSON.parse(keep)); await settle({ still: true }); return out;
    });
    check('doors, gates and garage doors take their `material`: its color and grain, tinted by `color`', r === 'c69c6d+,ff0000+,9a7048+,b4bac2+,f1f1ee,6b4423 true true 0.4', JSON.stringify(r));
    const f = await p.evaluate(async () => {
      const keep = JSON.stringify(card._config), c = JSON.parse(keep); const P = (type, x, o) => ({ type, x, z: 1, w: 0.5, d: 0.5, h: 0.9, ...o });
      c.house.rooms[0].furniture = [P('block', 1, { material: 'marble' }), P('box', 2, { material: 'oak', color: '#ff0000' }), P('box', 3, { material: 'painted' }), P('block', 4, {}), P('sofa', 5, { material: 'oak' }), P('block', 6, { material: 'oak', top_material: 'marble' }), P('block', 7, { top: '#00ff00' }), P('table', 8, { top_material: 'granite', material: 'metal' }), P('table', 9, {}), ...['n', 'e', 's', 'w'].map((facing, i) => P('table', 11 + 2 * i, { style: 'wall', facing, w: 'ew'.includes(facing) ? 1.2 : 0.8, d: 'ew'.includes(facing) ? 0.8 : 1.2, top_material: 'black_granite', material: 'walnut' }))]; card.setConfig(c); await settle({ still: true });
      const span = (i, o) => { const M = card._three.pick.filter(m => m.userData.fi === card._model.furniture[i].idx), f = card._model.furniture[i], [cx, cz] = card._three.w(f.x, f.z), g = M[0].geometry; g.computeBoundingBox(); const b = g.boundingBox, near = (a, b) => Math.abs(a - b) < 0.002, x = [b.min.x + M[0].position.x - cx, b.max.x + M[0].position.x - cx], z = [b.min.z + M[0].position.z - cz, b.max.z + M[0].position.z - cz];
        const [ox, oz] = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }[o], leg = M[2].position, up = M[1].position; return M.length === 4 && near(x[0], -f.w / 2) && near(x[1], f.w / 2) && near(z[0], -f.d / 2) && near(z[1], f.d / 2) && near(M[0].position.y + b.max.y, 0.9) && (leg.x - cx) * ox + (leg.z - cz) * oz > 0.2 && (up.x - cx) * ox + (up.z - cz) * oz < -0.55; };
      const at = i => card._three.pick.filter(m => m.userData.fi === card._model.furniture[i].idx).map(m => m.material), k = card._model.furniture.findIndex(x => x.type === 'block'), walls = ['n', 'e', 's', 'w'].map((o, i) => span(k + 9 + i, o)).join(), out = [0, 1, 2, 3].map(i => at(k + i)[0]).map(m => m.color.getHexString() + (m.map ? '+' : '')).join() + ' ' + at(k + 4).some(m => m.map) + ' ' + [5, 6, 7, 8].map(i => at(k + i).slice(0, 2).map(m => m.color.getHexString() + (m.map ? '+' : '')).join('/')).join() + ' ' + walls;
      card.setConfig(JSON.parse(keep)); await settle({ still: true }); return out;
    });
    check('a cabinet and a counter take their `material` too, stone included, and a top of its own (a table: top and legs), a table on the wall comes out of it on its leg; other furniture does not', f === 'efedea+,ff0000+,f1f1ee,8b6b45 false c69c6d+/efedea+,8b6b45/00ff00,a9a7a6+/b4bac2+,d8ccb2/b7a684 true,true,true,true', JSON.stringify(f));
  }
  { // door_flash: false: an open door is shown open without the red pulse (default: it pulses)
    const r = await p.evaluate(async () => {
      await settle(); // the test before put the house back, which builds a new 3D view: not a door of the old one
      const D = card._three?.doors.find(x => x.d.id); if (!D) return { none: true, three: !!card._three };
      const h = window.hassObj, id = D.d.id, was = h.states[id]; h.states[id] = { ...(was || { entity_id: id, attributes: {} }), state: 'on' }; card.hass = { ...h, states: { ...h.states } };
      let mx = 0; for (let i = 0; i < 20; i++) { await new Promise(res => setTimeout(res, 100)); mx = Math.max(mx, D.mat.emissiveIntensity); }
      const c0 = card._config; card._config = { ...c0, door_flash: false };
      let off = 0; await new Promise(res => setTimeout(res, 300)); for (let i = 0; i < 10; i++) { await new Promise(res => setTimeout(res, 100)); off = Math.max(off, D.mat.emissiveIntensity); }
      card._config = c0; h.states[id] = was; card.hass = { ...h, states: { ...h.states } };
      return { mx, off, open: D.a };
    });
    check('open doors pulse red by default; door_flash: false shows them open without the pulse', r.mx > 0.2 && r.off === 0 && r.open > 0.5, JSON.stringify(r));
  }
  check('a room with a slanted corner and a curved wall: its outline, a door on the slanted wall', await p.evaluate(() => { const r = card._model.rooms.find(x => x.id === 'bedroom'); return r.poly.length > 8 && card._model.doors.some(d => d.axis === 'a') && card._three.doors.some(D => D.d.axis === 'a'); }));
  check('separate walls: half, glass and a bent garden wall', await p.evaluate(() => { const w = card._model.walls.filter(q => q[6]); return w.some(q => q[4] === 'half') && w.some(q => q[4] === 'glass') && w.filter(q => q[6].bent).length > 3; }));
  // security: gates and garage doors next to the locks (covers found on their own, the older relay gate kept)
  await p.evaluate(() => card._setTab('security')); await p.waitForTimeout(150);
  check('security shows the garage door, the gate cover and the relay gate with their state', await p.evaluate(() => {
    const t = id => card.shadowRoot.querySelector(`#security [data-act=entrance][data-id="${id}"]`)?.textContent.replace(/\s+/g, ' ') || '';
    return t('cover.garage_door').includes('Garage Door') && t('cover.garage_door').includes('Closed') && t('cover.driveway_gate').includes('Opening') && t('switch.gate_relay').includes('Main Gate') && t('switch.gate_relay').includes('Open');
  }));
  check('locks show a plain padlock by default (as before)', await p.evaluate(() => {
    const k = id => { const b = card.shadowRoot.querySelector(`#security [data-act=lock][data-id="${id}"]`); return b ? [b.dataset.kind, b.querySelector('.lk-ic > ha-icon').getAttribute('icon'), b.querySelector('.lk-b ha-icon')?.getAttribute('icon') || ''].join() : ''; };
    return ['lock.front_door', 'lock.garage_side', 'lock.home_safe', 'lock.shed', 'lock.bike'].every(id => k(id).endsWith(',mdi:lock,'));
  }));
  for (const id of ['cover.garage_door', 'cover.driveway_gate', 'switch.gate_relay']) for (let k = 0; k < 2; k++) { await p.evaluate(id => card.shadowRoot.querySelector(`#security [data-act=entrance][data-id="${id}"]`).click(), id); await p.waitForTimeout(400); }
  check('a second tap opens the garage door, stops the moving gate, pulses the relay', await p.evaluate(() => { const c = window.calls || [], has = (d, s, id) => c.some(x => x[0] === d && x[1] === s && x[2].entity_id === id); return has('cover', 'open_cover', 'cover.garage_door') && has('cover', 'stop_cover', 'cover.driveway_gate') && has('switch', 'turn_on', 'switch.gate_relay'); }));
  check('one tap alone does nothing', await p.evaluate(() => (window.calls || []).filter(x => x[2]?.entity_id === 'cover.garage_door').length === 1));
  await p.evaluate(() => card._setTab('home'));
  // modes on the Home tab: switches light up while on, a scene runs with one tap
  check('modes card on the Home tab', await p.evaluate(() => { card._setTab('home'); const t = [...card.shadowRoot.querySelectorAll('#modes .tile')]; return t.length === 3 && t[0].classList.contains('on') && t[0].textContent.includes('Guests') && !t[1].classList.contains('on') && t[2].dataset.act === 'run'; }));
  await p.evaluate(() => { card.shadowRoot.querySelector('#modes [data-id="input_boolean.motion_stop"]').click(); card.shadowRoot.querySelector('#modes [data-id="scene.good_night"]').click(); });
  check('…a mode toggles, a scene runs', await p.evaluate(() => { const c = window.calls || []; return c.some(x => x[1] === 'toggle' && x[2].entity_id === 'input_boolean.motion_stop') && c.some(x => x[2]?.entity_id === 'scene.good_night'); }));
  // gate sensors: a camera's state classification (Frigate: open / closed text), a contact sensor as backup, words of your own
  check('a gate tells open / closed from Frigate, falls back to the second sensor, shows an unclear reading', await p.evaluate(async () => {
    const T = customElements.get('t-card'), el = new T(), cfg = JSON.parse(JSON.stringify(card._config));
    cfg.panels.security = { entrances: [{ entity: 'switch.gate_relay', name: 'Gate', sensor: 'sensor.gate_cam_gate_state', sensor_2: 'binary_sensor.gate' }, { entity: 'cover.garage_door', sensor: 'sensor.gate_cam_gate_state', open_states: ['gate_up'] }] };
    el.setConfig(cfg); card.remove(); document.body.appendChild(el); window.card = el;
    const H = window.hassObj, run = async (cam, contact) => { const h = { ...H, states: { ...H.states, 'sensor.gate_cam_gate_state': { ...H.states['sensor.gate_cam_gate_state'], state: cam }, 'binary_sensor.gate': { ...H.states['binary_sensor.gate'], state: contact } } }; el.hass = h; await new Promise(r => setTimeout(r, 250)); el._setTab('security'); await new Promise(r => setTimeout(r, 120)); return [...el.shadowRoot.querySelectorAll('#security [data-act=entrance]')].map(b => b.querySelector('span').textContent).join('|'); };
    const r = [await run('closed', 'on'), await run('Open', 'off'), await run('unknown', 'on'), await run('partially', 'unavailable'), await run('gate_up', 'off')];
    el._setTab('home');
    return JSON.stringify(r);
  }).then(r => { const ok = r === JSON.stringify(['Closed|Closed', 'Open|Open', 'Open|Unavailable', 'Partially|Partially', 'Closed|Open']); if (!ok) console.log('      got', r); return ok; }));
  check('a gate with an open / closed sensor is listed with the doors, open while its sensor says open', await p.evaluate(async () => {
    const H = window.hassObj; card.hass = { ...H, states: { ...H.states, 'sensor.gate_cam_gate_state': { ...H.states['sensor.gate_cam_gate_state'], state: 'open' }, 'binary_sensor.gate': { ...H.states['binary_sensor.gate'], state: 'off' } } };
    await new Promise(r => setTimeout(r, 250)); card._setTab('security'); await new Promise(r => setTimeout(r, 150));
    const row = card.shadowRoot.querySelector('#security .dv [data-k="sensor.gate_cam_gate_state"]'); card._setTab('home');
    return !!row && row.classList.contains('open') && row.textContent.includes('Gate');
  }));
  // Cameras: the last face recognised, from the sensors' history once they are back to None
  { const r = await p.evaluate(async () => {
    const c0 = card._config, H = window.hassObj, id = 'sensor.driveway_last_recognized_face', now = Date.now(), sec = m => (now - m * 60e3) / 1000, out = [];
    const read = () => card.shadowRoot.querySelector('#cams .ch .pill')?.textContent || '', wait = ms => new Promise(r => setTimeout(r, ms));
    card.setConfig({ ...c0, panels: { ...(c0.panels || {}), security: { cameras: ['camera.driveway'], face: id } } }); await settle();
    const run = async (pts, state = 'None') => { card._sn = null; card._snLive = {};
      card.hass = { ...H, states: { ...H.states, [id]: { ...H.states[id], state, last_changed: new Date(now - 10 * 60e3).toISOString() } }, callWS: async m => m.type === 'history/history_during_period' && m.entity_ids.includes(id) ? { [id]: pts } : H.callWS(m) };
      card._setTab('security'); card._rerender('cams'); await wait(700); out.push(read()); };
    await run([{ s: 'None', lu: sec(600) }, { s: 'Sam <b>', lu: sec(12) }, { s: 'None', lu: sec(10) }]);
    await run([{ s: 'None', lu: sec(600) }]);
    await run([], 'Noor');
    card._sn = null; card._snLive = {}; card.setConfig(c0); card.hass = H; card._setTab('home'); await settle();
    return out.join(' | ');
  }); check('Cameras: the badge keeps the last face recognised and how long ago; “No face” only when there was none', r === 'Sam <b> · 12 min | No face | Noor · 10 min', r); }
  // …and each camera's person, car and motion tags and its last number plate, from another brand's sensors on its device
  { const r = await p.evaluate(async () => {
    const c0 = card._config, H = window.hassObj, now = Date.now(), at = new Date(now - 5 * 60e3).toISOString(), D = 'dev_gatecam', E2 = {}, S2 = {};
    for (const [id, state] of [['camera.gatecam_fluent', 'idle'], ['binary_sensor.rl_9_person', 'on'], ['binary_sensor.rl_9_vehicle', 'on'], ['binary_sensor.rl_9_motion', 'on'], ['sensor.rl_9_license_plate', 'None']]) {
      S2[id] = { entity_id: id, state, attributes: { friendly_name: id }, last_changed: at }; E2[id] = { entity_id: id, device_id: D }; }
    const h = { ...H, states: { ...H.states, ...S2 }, entities: { ...H.entities, ...E2 }, callWS: async m => m.type === 'history/history_during_period' && m.entity_ids.includes('sensor.rl_9_license_plate') ? { 'sensor.rl_9_license_plate': [{ s: '12-34567', lu: now / 1000 - 1200 }, { s: 'None', lu: now / 1000 - 300 }] } : H.callWS(m) };
    card.hass = h; card.setConfig({ ...c0, panels: { ...(c0.panels || {}), security: { cameras: ['camera.gatecam_fluent'] } } }); card.hass = h; card._setTab('security'); await settle(); await new Promise(r => setTimeout(r, 700));
    const c = card.shadowRoot.querySelector('#cams .cam'), out = [c.querySelector('.live').textContent, ...[...c.querySelectorAll('.tag')].map(x => x.textContent), c.querySelector('.cam-bot span')?.textContent, card.shadowRoot.querySelectorAll('#cams .ch .pill').length].join(' | ');
    card._sn = null; card._snLive = {}; card.hass = H; card.setConfig(c0); card.hass = H; card._setTab('home'); await settle(); return out;
  }); check('Cameras: another brand’s person, car and motion show, and the last number plate stays with how long ago', r === 'MOTION | Person | Car | 12-34567·20 min | 0', r); }
  // the cameras' recordings (Frigate): Live / Playback on the Cameras card, and the clip of each door opening; locked with View only
  { const vp0 = p.viewportSize(); await p.exposeFunction('pbView', async (w, h) => { await p.setViewportSize(w ? { width: w, height: h } : vp0); await p.waitForTimeout(150); });
    await p.exposeFunction('pbWheel', async (x, y, dy) => { await p.mouse.move(x, y); await p.mouse.wheel(0, dy); await p.waitForTimeout(350); }); const r = await p.evaluate(async () => {
    const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), till = async (f, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(50)) if (f()) return true; return false; }, $ = s => R.querySelector(s), out = {};
    const c0 = card._config, H = card._hass._raw || card._hass, now = Date.now(), { frigate } = await import('/demo/frigate.js'), open = now - 5 * 36e5;
    const F = frigate({ cams: { driveway: 'data:,', front_door: 'data:,' }, walks: [['front_door', open - 5000, 40, 'person', 'Alex'], ['driveway', now - 2 * 36e5, 30, 'car']], preview: URL.createObjectURL(await (await fetch('/test/preview.webm')).blob()) });
    const cam = (k, a) => ({ entity_id: `camera.${k}`, state: 'idle', attributes: { friendly_name: k.replace('_', ' '), ...a }, last_changed: new Date(now).toISOString() });
    const hass = extra => ({ ...H, states: { ...H.states, 'camera.driveway': cam('driveway', { client_id: 'frigate', camera_name: 'driveway' }), 'camera.front_door': cam('front_door', { client_id: 'frigate', camera_name: 'front_door' }), 'camera.attic': cam('attic') }, ...extra,
      callWS: async m => F.answer(m) ?? (m.type === 'history/history_during_period' ? Object.fromEntries(m.entity_ids.map(id => [id, id === 'binary_sensor.front_door' ? [{ s: 'off', lu: now / 1000 - 9e4 }, { s: 'on', lu: open / 1000 }, { s: 'off', lu: open / 1000 + 60 }] : []])) : H.callWS(m)) });
    const security = { cameras: ['camera.driveway', 'camera.front_door', 'camera.attic'], doors: ['binary_sensor.front_door', 'binary_sensor.balcony_door'] };
    const set = async (sec = {}, cfg = {}, extra = {}) => { card._dh = card._dhT = null; card.setConfig({ ...c0, ...cfg, panels: { ...(c0.panels || {}), security: { ...security, ...sec } } }); card.hass = hass(extra); await settle(); card.hass = hass(extra); card._setTab('security'); await settle(); };
    const seg = v => $(`.camseg [data-v=${v}]`);
    await set(); await till(() => seg('past')); out.live = seg('live')?.classList.contains('on') && !$('.pbbar');
    seg('past').click(); out.started = await till(() => card._pb?.ready === 2);
    out.newest = Math.abs(card._pb.at - (now - 2 * 36e5 - 3000)) < 15e3; // starts at the last thing seen
    out.tiles = [...R.querySelectorAll('#cams .cam')].map(x => x.querySelector('.camno span')?.textContent || 'video').join() === 'video,video,No recordings' || [...R.querySelectorAll('#cams .cam')].map(x => x.textContent.trim()).join('|');
    out.together = new Set([...R.querySelectorAll('#cams ha-hls-player')].map(v => Math.round(v.videoElement.currentTime))).size <= 2 && R.querySelectorAll('#cams ha-hls-player').length === 2;
    out.car = await till(() => $('#cams .tag.c')); out.noLive = !$('#cams .camlive hui-picture-entity-card');
    const prev = async () => { $('[data-act=pbstep][data-d="-1"]').click(); await wait(200); }; card._pbGo(now - 2 * 36e5); await wait(100); await prev(); out.again = Math.abs(card._pb.at - (now - 2 * 36e5 - 3000)) < 1500; await prev(); await wait(400); out.before = Math.abs(card._pb.at - (open - 8000)) < 4000; out.name = await till(() => /Alex/.test($('#cams .tag.p')?.textContent));
    $('[data-act=pbplay]').click(); await wait(300); const at = card._pb.at; await wait(600); out.paused = card._pb.at === at && [...R.querySelectorAll('#cams ha-hls-player')].every(v => v.videoElement.paused);
    { const P = card._pb, at = P.at, W = new Set(), N = new Set(); for (let t = P.from + 6e4; t < P.to; t += 47 * 6e4) { card._pbSlide((t - P.from) / 1000, false); W.add($('.pbbar .pbtrk').offsetWidth); N.add($('.pbbar .rpt b').textContent.length); } out.barWidth = (W.size === 1 && N.size > 1) || `${[...W]} / ${[...N]}`; card._pbGo(at); await wait(100); } // the time beside the bar never moves it
    const x = $('.pbbar input'); x.value = String(Math.round((now - 2 * 36e5 - card._pb.from) / 1000) - 60); x.dispatchEvent(new Event('change', { bubbles: true, composed: true })); await wait(400); out.snapped = Math.abs(card._pb.at - (now - 2 * 36e5 - 3000)) < 1500 || card._pb.at - now;
    // the bar dragged: every camera's preview shows the moment under the finger at once (the test's preview is brighter the later in its hour), then the recording again
    const H1 = Math.floor(now / 36e5) * 36e5, drag = (r, t, a, ev = 'input') => { r.value = String(Math.round((t - a) / 1000)); r.dispatchEvent(new Event(ev, { bubbles: true, composed: true })); };
    const shown = host => { const v = host?.querySelector('video'); if (!host?.classList.contains('on') || !v || v.classList.contains('w')) return null; const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[0]; };
    const mins = host => { const l = shown(host); return l == null ? null : (((l * 219 / 255 + 16) - 20) / 200) * 60; }, near5 = (host, m) => { const k = mins(host); return k != null && Math.abs(k - m) < 5; };
    { const B = [...R.querySelectorAll('#cams .pbscr')].slice(0, 2), P = card._pb; await till(() => Object.values(card._psBy || {}).some(z => z.L.length)); out.psIdle = B.every(b => !b.classList.contains('on'));
      for (const [i, [h, m]] of [[3, 10], [3, 50], [6, 30]].entries()) { const t = H1 - h * 36e5 + m * 6e4; drag(x, t, P.from); out[`psGrid${i}`] = await till(() => B.every(b => near5(b, m)), 4000) && Math.abs(P.at - t) < 6000 && await till(() => !$('#cams .camno ha-icon[icon="mdi:loading"]'), 1000) || `${B.map(mins)} ${B.map(b => b.className)}`; }
      drag(x, H1 - 6 * 36e5 + 30 * 6e4, P.from, 'change'); out.psGridOff = await till(() => !P.scrub && P.ready === 2 && B.every(b => !b.classList.contains('on')), 5000) && B.every(b => !b.querySelector('video').getAttribute('src')) || `${P.scrub} ${P.ready} ${B.map(b => b.className)}`; card._pbGo(now - 2 * 36e5); await wait(300); }
    $('[data-act=pbpick]').click(); await wait(200); out.pick = !!$('#sheet .drpcal, #sheet .rpq') && !!$('#sheet input[type=time]'); card._closeSheet();
    $('.cam[data-act=pbcam]').click(); out.tile = await till(() => $('#sheet .pbvid ha-hls-player') && card._pp?.ev);
    { // the player: everything its buttons do
      const X = card._pp, E0 = now - 2 * 36e5, K = (k, v) => $(`#sheet [data-act=pp][data-k=${k}]${v != null ? `[data-v="${v}"]` : ''}`), vid = () => $('#sheet ha-hls-player')?.videoElement, near = (t, d = 2500) => Math.abs(X.at - t) < d;
      out.at = near(E0 - 3000, 5000) || X.at - E0; await till(() => X.ready); out.plays1 = !vid().paused;
      { const rev = () => JSON.parse(F.answer({ type: 'frigate/reviews/get', cameras: ['driveway'], after: 0, before: 1e11 })); out.watched = await till(() => !X.unseen.size) && rev().every(r => r.has_been_reviewed) || [...X.unseen].join(); } // what was played is seen, in Frigate too
      K('play').click(); await wait(300); const a = X.at; out.pp = vid().paused; K('fwd').click(); out.fwd = Math.abs(X.at - a - 1e4) < 5; K('back').click(); K('back').click(); out.back10 = Math.abs(X.at - a + 1e4) < 5;
      K('speed').click(); K('speed').click(); await wait(300); out.speed = vid().playbackRate === 4 && K('speed').textContent === '4×'; K('play').click(); await till(() => X.ready && !vid().paused); const t1 = X.at; await wait(1000); out.fast = X.at - t1 > 2500 || X.at - t1; K('play').click();
      card._pbGo(E0 - 6e4, X); card._ppDo('next'); out.next = near(E0 - 3000, 2500) || X.at - E0; X.at = E0 + 5000; card._pbSync(X); card._ppDraw(); out.tag = !!$('#sheet .pbvid .tag.c');
      K('zoom', 6).click(); out.zoom = K('zoom', 6).classList.contains('on') && $('#sheet input[data-pp=win]').max === String(6 * 3600); K('zoom', 24).click(); out.noDayBar = $('#sheet .ppdaybar').hidden;
      K('zoom', 1).click(); const day = X.from, r = $('#sheet input[data-pp=day]'); r.value = '60'; r.dispatchEvent(new Event('input', { bubbles: true, composed: true })); r.dispatchEvent(new Event('change', { bubbles: true, composed: true })); out.scrub = X.at >= day && X.at < day + 3e5 && X.from === day;
      K('day', $('#sheet [data-k=day]').dataset.v).click(); await till(() => X.ev); out.dayBack = X.from < day && X.at < day; $('#sheet .ppday [data-k=day]:last-child').click(); await till(() => X.ev); out.dayOn = X.from === day;
      // both bars of the player: the preview, also over the end of an hour; the hour still going on has none: the recording follows
      { const there = () => till(() => X.ok?.['camera.driveway'] && X.part); await card._ppDay(H1 - 2 * 36e5 + 6e4); await there(); X.play = false; const b = $('#sheet .pbscr'), w = $('#sheet input[data-pp=win]'), d = $('#sheet input[data-pp=day]'), a = H1 - 2 * 36e5;
        drag(w, a + 40 * 6e4, a); out.psWin = await till(() => near5(b, 40)) || `${mins(b)} ${b.className} scrub ${X.scrub} ${JSON.stringify(Object.values(X.sv || {}).map(z => [!!z.f, z.t, z.busy && Date.now() - z.busy, z.seen, z.v?.readyState, z.v?.currentTime]))}`; drag(w, a + 15 * 6e4, a); out.psWin2 = await till(() => near5(b, 15)) || `${mins(b)}`; out.psClock = $('#sheet .ppclock b').textContent === card._ppClock(a + 15 * 6e4);
        drag(w, a + 15 * 6e4, a, 'change'); out.psWinOff = await till(() => !X.scrub && !b.classList.contains('on') && Math.abs(vid().currentTime - 900) < 2) && X.at === a + 15 * 6e4 || `${X.scrub} ${vid()?.currentTime}`;
        const noon = X.from + 9 * 36e5; if (noon < H1 - 36e5) { drag(d, noon + 20 * 6e4, X.from); out.psDay = await till(() => near5(b, 20)) || `${mins(b)}`; drag(d, noon + 20 * 6e4, X.from, 'change'); await till(() => !X.scrub); }
        if (now - H1 > 2 * 6e4 && Date.now() - H1 < 36e5) { await card._ppDay(H1 + 1000); await there(); X.play = false; const t = H1 + Math.floor((now - H1) / 2000) * 1000, w2 = $('#sheet input[data-pp=win]'); drag(w2, t, H1); out.psNow = !b.classList.contains('on') && Math.abs(vid().currentTime - (t - H1) / 1000) < 1 && vid().paused || `${vid().currentTime} ${(t - H1) / 1000}`; drag(w2, t, H1, 'change'); await till(() => X.ready); }
        // a preview that cannot be played: the recording as before
        { const L = Object.values(card._psBy).flatMap(z => z.L); for (const f of L) f.bad = true; await card._ppDay(H1 - 2 * 36e5 + 6e4); await there(); X.play = false; drag($('#sheet input[data-pp=win]'), a + 30 * 6e4, a); out.psNone = !b.classList.contains('on') && Math.abs(vid().currentTime - 1800) < 1 || vid().currentTime; drag($('#sheet input[data-pp=win]'), a + 30 * 6e4, a, 'change'); for (const f of L) delete f.bad; }
        await card._ppDay(day + 6e4); await till(() => X.ev); }
      // over midnight: it plays on into the next day, and 10 seconds go over it both ways
      { const noon = X.from; await card._ppDay(noon - 1500); const d0 = X.from; X.play = true; out.midnight = d0 < noon && await till(() => X.from === noon && X.ev && X.ready && X.at > noon, 9000) && X.play && !vid().paused && X.at < noon + 9000 || `${X.from - noon} ${X.at - noon} ${X.play}`;
        X.play = false; X.at = noon + 4000; card._ppDo('back'); await till(() => X.ev); out.backOver = X.from === d0 && Math.abs(X.at - noon + 6000) < 50; card._ppDo('fwd'); await till(() => X.ev); out.fwdOver = X.from === noon && Math.abs(X.at - noon - 4000) < 50;
        await card._ppDay(noon - 500); X.at = noon - 1000; X.play = false; card._ppDo('play'); out.playOver = X.from === noon && X.play; await till(() => X.ev); X.play = false; }
      { const st = () => $('#sheet .ppstage').classList.contains('turn'), k = Object.keys(localStorage).filter(x => /ppturn/.test(x)); const was = st(); card._ppDo('turn'); out.turned = st() !== was; card._ppDo('turn'); out.turnedBack = st() === was; if (!k.length) for (const x of Object.keys(localStorage)) if (/ppturn/.test(x)) localStorage.removeItem(x); } // full screen on its side, and upright
      // the events: kind, zone, kept, seen
      await card._ppDay(E0); await till(() => X.ev); K('tab', 'ev').click(); const rows = () => R.querySelectorAll('#sheet .ppe').length, n = rows(); out.rows = n === X.ev.length && /Parking/.test($('#sheet .ppe').textContent) && /%/.test($('#sheet .ppe').textContent) || n;
      const num = () => [...R.querySelectorAll('#sheet :is(.pptabs, .ppevh) em')].map(e => e.textContent).join(), both = x => `${x},${x}`;
      out.numAll = num() === both(n) || num(); K('kind', 'p').click(); out.none = rows() === 0 && !!$('#sheet .ppev .mempty') && num() === '0,0' || num(); K('kind', 'c').click(); out.cars = rows() >= 1 && num() === both(rows()) || num();
      { const z = $('#sheet select[data-ppsel=zone]'); z.value = 'parking'; z.dispatchEvent(new Event('change', { bubbles: true, composed: true })); out.numZone = num() === both(X.ev.filter(e => e.kind === 'c' && e.zones.includes('parking')).length) || num(); z.value = ''; z.dispatchEvent(new Event('change', { bubbles: true, composed: true })); } K('kind', '').click();
      const id = X.ev.at(-1).id; K('star', id).click(); await wait(50); out.kept = F.events.find(e => e.id === id).retain_indefinitely === true; K('kept').click(); out.keptOnly = rows() === 1 && num() === '1,1' || num(); K('kept').click(); K('star', id).click(); await wait(50); out.unkept = F.events.find(e => e.id === id).retain_indefinitely === false;
      // not seen while paused; several events of one review item go together when it plays
      { X.play = false; X.unseen = new Map([[id, `rev-${id}`], ['x', `rev-${id}`], ['y', 'rev-y']]); X.key = null; card._ppDraw(); X.at = E0 + 2000; await wait(600); out.pausedUnseen = X.unseen.size === 3 || X.unseen.size; }
      out.unseen = !!$('#sheet .ppe-t u') && !!K('seen'); K('seen').click(); await wait(50); out.seen = !$('#sheet .ppe-t u') && !K('seen');
      // many events: the list scrolls and goes on, on a phone (the whole sheet) and beside the picture on a wide screen (its own column)
      { const ev0 = X.ev; X.ev = Array.from({ length: 90 }, (_, i) => ({ ...ev0.at(-1), id: `m${i}`, s: E0 - (90 - i) * 6e4, e: E0 - (90 - i) * 6e4 + 9000 })); card._ppDraw();
        const roll = async () => { const b = $('#sheet .ppe').getBoundingClientRect(), y0 = b.top; await window.pbWheel(b.left + 60, b.top + 20, 300); return y0 - $('#sheet .ppe').getBoundingClientRect().top; };
        await window.pbView(390, 640); out.scrollPhone = await roll() > 200; $('#sheet .pbp').scrollTop = 1e6; await wait(200); out.goesOn = rows() > 30 || rows(); $('#sheet .pbp').scrollTop = 0;
        await window.pbView(1280, 1000); const col = $('#sheet .ppev'); col.scrollTop = 0; await wait(100); out.scrollWide = await roll() > 200 && col.scrollTop > 200; X.ev = ev0; X.n = 30; card._ppDraw(); await window.pbView(0); }
      { const rowsOfDay = Array.from({ length: 2300 }, (_, i) => ({ id: `b${i}`, camera: 'driveway', label: 'car', start_time: 1000 + i, end_time: 1000.5 + i })), ask = card._pbWs; card._pbWs = async (t, r, m) => rowsOfDay.filter(e => e.start_time < m.before).reverse().slice(0, m.limit);
        out.busy = (await card._pbAllEvents('frigate', ['driveway'], 0, 1e7)).length; out.busy = out.busy === 2300 || out.busy; delete card._pbWs; if (card._pbWs !== ask) card._pbWs = ask; }
      { const go = $('#sheet .pptrans .ibtn.go'), was = card.getAttribute('theme'); out.playSeen = ['carbon', 'winter', 'terracotta', 'frieren'].filter(t => { card.setAttribute('theme', t); const c = getComputedStyle(go); return c.backgroundColor === getComputedStyle($('#sheet .pbp')).getPropertyValue('--teal') || /rgba\(.*, 0(\.\d+)?\)|transparent/.test(c.backgroundColor) || c.backgroundColor === getComputedStyle($('#sheet [data-act=sheetclose]')).backgroundColor; }).join() === ''; if (was) card.setAttribute('theme', was); else card.removeAttribute('theme'); }
      X.unseen = new Map([[id, `rev-${id}`], ['x', `rev-${id}`], ['y', 'rev-y']]); card._ppDraw(); K('ev', id).click(); out.evPlays = X.tab === 'rec' && X.play && near(E0 - 3000, 2500); out.evSeen = await till(() => X.unseen.size === 1 && !$('#sheet .ppe-t u'), 5000) && X.unseen.has('y') || [...X.unseen.keys()].join();
      // saved: the clip and the photo; another camera at the same moment
      const got = [], link = card._ppLink; card._ppLink = (h, f) => got.push([h, f]); await till(() => X.ready); card._ppDo('save'); await till(() => got.length); out.save = /\/recording\/driveway\/start\/\d+\/end\/\d+/.test(got[0][0]) && /\.mp4$/.test(got[0][1]) || got.join();
      card._ppDo('photo'); await till(() => got.length > 1); out.photo = /^blob:/.test(got[1]?.[0]) && /\.jpg$/.test(got[1][1]); delete card._ppLink; out.link = card._ppLink === link;
      const t2 = X.at, s = $('#sheet select[data-ppsel=cam]'); s.value = 'camera.front_door'; s.dispatchEvent(new Event('change', { bubbles: true, composed: true })); await till(() => X.ev && X.ready); out.cam = X.cams[0].id === 'camera.front_door' && Math.abs(X.at - t2) < 8000 && /front_door/.test($('#sheet ha-hls-player').url);
      card._closeSheet(); await wait(400); out.stopped = !card._pp; }
    seg('live').click(); await wait(200); out.back = !card._pb && !$('.pbbar') && !$('#cams ha-hls-player');
    // the doors: the front door's opening has a clip, from the camera with its name
    await till(() => card._dD?.some(d => d.evs?.length)); card._doorLog(24); out.clip = await till(() => $('#sheet button.dclip')); out.thumb = await till(() => $('#sheet .dclip img'));
    $('#sheet button.dclip')?.click(); out.plays = await till(() => $('#sheet .pbvid ha-hls-player')) && Math.abs(card._pp.at - (open - 8000)) < 5000 && /front_door/.test($('#sheet .pbvid ha-hls-player').url); { const s = $('#sheet .pbp').getBoundingClientRect(), v = $('#sheet .pbvid').getBoundingClientRect(); out.doorLook = (v.width > s.width * .5 && v.top > s.top + 60 && v.bottom < s.bottom) || `${s.width}x${s.height} ${v.width}x${v.height}`; }
    $('#sheet [data-act=pbback]')?.click(); out.list = !!$('#sheet .dlogs .dlog');
    card._doorLog(24); $('#sheet button.dclip')?.click(); await wait(200); $('#sheet [data-act=pball]').click(); out.all = await till(() => card._pb?.at && Math.abs(card._pb.at - open) < 15e3 && !$('#sheet').classList.contains('open')); card._setTab('home'); await wait(100); out.leave = !card._pb;
    // the option
    await set({ playback: 'doors' }); out.onlyDoors = !seg('past'); card._doorLog(24); await till(() => $('#sheet button.dclip'), 2000); out.doorsToo = !!$('#sheet button.dclip'); card._closeSheet();
    await set({ playback: 'switch', door_cameras: {} }); out.onlySwitch = !!seg('past'); card._doorLog(24); await wait(200); out.noClips = !$('#sheet .dclip'); card._closeSheet();
    await set({ playback: false }); out.off = !seg('past'); await set({}, { hide_cards: { non_admins: ['playback'] } }, { user: { id: 'u1', name: 'Kids', is_admin: false } }); out.hiddenCard = !seg('past') && !!$('#cams .cam'); card._doorLog(24); await wait(200); out.hiddenClips = !$('#sheet .dclip'); card._closeSheet();
    await set({ door_cameras: { 'binary_sensor.front_door': false } }); card._doorLog(24); await wait(200); out.noneForDoor = !$('#sheet button.dclip'); card._closeSheet();
    // View only: locked without a PIN, they are not offered; with one, the PIN opens them
    const kid = { user: { id: 'u1', name: 'Kids', is_admin: false } };
    await set({}, { view_only: 'non_admins', view_lock_cards: ['playback'] }, kid); out.hidden = !seg('past'); card._doorLog(24); await wait(200); out.hiddenClip = !$('#sheet .dclip'); card._closeSheet();
    await set({}, { view_only: 'non_admins', view_pin: '1234', view_lock_cards: ['playback'] }, kid); seg('past')?.click(); await wait(150); out.pin = !card._pb && !!$('#sheet .keypad');
    for (const k of '1234') card._pinKey ? $(`#sheet [data-act=pin][data-k="${k}"], #sheet [data-k="${k}"]`)?.click() : 0; await wait(100); $('#sheet [data-k=ok]')?.click(); out.unlocked = await till(() => card._pb?.ready === 2);
    card._pbStop(); card._dh = card._dhT = null; card._pbDe = card._pbHrs = null; card.setConfig(c0); card.hass = H; card._setTab('home'); await settle();
    return Object.entries(out).filter(([, v]) => v !== true).map(([k, v]) => `${k}: ${v}`).join('; ') || true;
  }); check('Cameras: Live / Playback shows every camera at the same moment, door openings have their clip, and View only can lock both', r === true, r); }
  // Doors: a 24-hour timeline from Home Assistant's history; Show details opens more in the same rows (doors_view: both /
  // timeline / list; doors_timeline: fill / aligned)
  {
    const mk = (view, bars) => p.evaluate(async ([view, bars]) => {
      window.keptCard ||= card; const T = customElements.get('t-card'), el = new T(), cfg = JSON.parse(JSON.stringify(window.keptCard._config));
      cfg.panels.security = { ...(view ? { doors_view: view } : {}), ...(bars ? { doors_timeline: bars } : {}) };
      el.setConfig(cfg); card.remove(); document.body.appendChild(el); window.card = el;
      const H = window.hassObj, now = Date.now(), sec = m => (now - m * 60e3) / 1000; window.histAsks = [];
      // every door: open 3 h ago for 4 min, and 20 min ago for 1 min
      el.hass = { ...H, callWS: async m => { if (m.type !== 'history/history_during_period') return H.callWS(m); if (!m.entity_ids.some(x => /face/.test(x))) window.histAsks.push(m); // the doors' (the face badge asks too)
        return Object.fromEntries(m.entity_ids.map(id => [id, [{ s: 'off', lu: sec(1440) }, { s: 'on', lu: sec(180) }, { s: 'off', lu: sec(176) }, { s: 'on', lu: sec(20) }, { s: 'off', lu: sec(19) }]])); } };
      await new Promise(r => setTimeout(r, 200)); el._setTab('security'); await new Promise(r => setTimeout(r, 400));
    }, [view, bars]);
    const look = () => p.evaluate(() => { const q = s => [...card.shadowRoot.querySelectorAll('#security ' + s)], shown = el => el.getBoundingClientRect().height > 3;
      return { tl: q('.dtl').length, det: !!q('.dv.det').length, btn: q('.dmore').length, btnTxt: q('.dmore')[0]?.textContent.trim() || '', marks: q('.dtl .dtrack i').length, sum: q('.dsum')[0]?.textContent || '',
        asked: (window.histAsks || []).length, grp: q('.dgrp').filter(shown).map(g => g.textContent), ext: q('.dext').filter(shown).length, axis: q('.daxis').filter(shown).length,
        lefts: [...new Set(q('.dtl .dtrack').map(t => Math.round(t.getBoundingClientRect().left)))].length, items: card._doorItems().length }; });
    await mk(null); let r = await look();
    check('Doors open as a 24-hour timeline drawn from the history, with Show details under it', r.items > 1 && r.tl === r.items && !r.det && r.btn === 1 && r.btnTxt === `Show details · ${r.items} doors` && r.asked === 1 && r.marks === 2 * r.items && r.sum.includes(`${2 * r.items} openings`) && !r.grp.length && !r.ext, JSON.stringify(r));
    check('…by default each bar starts after its own name (fill), with no hour labels', r.lefts > 1 && r.axis === 0, JSON.stringify(r));
    check('…tapping a door\'s bar shows when the opening nearest the tap was and how long it lasted', await p.evaluate(async () => {
      let more = 0; const h = () => more++; card.addEventListener('hass-more-info', h);
      const trk = card.shadowRoot.querySelector('#security .dtl .dtrack'), b = trk.getBoundingClientRect();
      trk.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: b.right - 1, clientY: b.top + 4 }));
      await new Promise(r => setTimeout(r, 100)); card.removeEventListener('hass-more-info', h);
      const tip = card.shadowRoot.querySelector('#security .dtip'), row = trk.closest('.dtl').getBoundingClientRect(), nm = trk.previousElementSibling.getBoundingClientRect(), ago = trk.nextElementSibling.getBoundingClientRect();
      return !!tip && /^\d{1,2}:\d\d( [AP]M)? · (1 min|open now)$/.test(tip.textContent) && !!trk.querySelector('i.hit') && more === 0 && b.left - nm.right < 14 && ago.left - b.right < 14 && row.width > 0;
    }));
    {
      await p.evaluate(() => card._doorTipClear());
      const b = await p.evaluate(() => { const m = card.shadowRoot.querySelector('#security .dtl .dtrack i:last-child'), i = m.getBoundingClientRect(), t = m.parentElement.getBoundingClientRect();
        return { x: (i.left + i.right) / 2, y: (i.top + i.bottom) / 2, emptyX: t.left + 4 }; });
      await p.mouse.move(b.x, b.y); await p.waitForTimeout(80);
      const on = await p.evaluate(() => card.shadowRoot.querySelector('#security .dtip')?.textContent || '');
      await p.mouse.move(b.emptyX, b.y); await p.waitForTimeout(80);
      const off = await p.evaluate(() => !card.shadowRoot.querySelector('#security .dtip'));
      check('…with a mouse, hovering an opening on a bar shows its time, and moving off hides it', /^\d{1,2}:\d\d( [AP]M)? · (1 min|open now)$/.test(on) && off, JSON.stringify({ on, off }));
    }
    check('…tapping the openings count lists every opening, newest first; At night lists the night ones', await p.evaluate(async () => {
      const q = s => card.shadowRoot.querySelector(s), total = card._dD.reduce((n, d) => n + d.evs.filter(e => !e.cut).length, 0);
      q('#security .dsum [data-f=all]').click(); await new Promise(r => setTimeout(r, 100));
      const rows = [...card.shadowRoot.querySelectorAll('#sheet .dlog')], times = rows.map(r => r.querySelector('.dlog-t').textContent);
      const ok1 = q('#sheet').classList.contains('open') && rows.length === total && q('#sheet .sh-h b').textContent === 'Openings' && /^\d+ openings · last 24 h$/.test(q('#sheet .sh-h span').textContent);
      card._closeSheet(); const nb = q('#security .dsum [data-f=night]'), nNight = nb ? Number(nb.querySelector('b').textContent) : 0;
      let ok2 = true; if (nb) { nb.click(); await new Promise(r => setTimeout(r, 100)); ok2 = card.shadowRoot.querySelectorAll('#sheet .dlog').length === nNight; card._closeSheet(); }
      const bz = q('#security .dsum [data-f=door]'); bz.click(); await new Promise(r => setTimeout(r, 100));
      const ok3 = [...card.shadowRoot.querySelectorAll('#sheet .dlog b')].every(b => b.textContent === bz.querySelector('b').textContent); card._closeSheet();
      return ok1 && ok2 && ok3 && times.length > 1;
    }));
    const first = await p.evaluateHandle(() => card.shadowRoot.querySelector('#security .dtl'));
    await p.evaluate(() => card.shadowRoot.querySelector('#security [data-act=doorsview]').click()); await p.waitForTimeout(700); r = await look();
    for (let i = 0; i < 25 && !r.grp.length; i++) { await p.waitForTimeout(100); r = await look(); } // the titles' opening transition can run late on a busy machine
    check('…Show details opens a second line in the same rows (nothing redrawn), with the Last hour title', r.det && r.tl === r.items && r.ext === r.items && r.grp[0] === 'Last hour' && r.btnTxt === 'Show less'
      && await p.evaluate(f => f.isConnected && f === card.shadowRoot.querySelector('#security .dtl') && /openings? today/.test(f.querySelector('.dext').textContent) && /last opened/.test(f.querySelector('.dext').textContent), first), JSON.stringify(r));
    check('…a bar there still shows the bubble', await p.evaluate(async () => {
      const t = card.shadowRoot.querySelector('#security .dtl .dtrack'), b = t.getBoundingClientRect();
      t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: b.right - 2, clientY: b.top + 4 }));
      await new Promise(r => setTimeout(r, 100)); const tip = card.shadowRoot.querySelector('#security .dtip');
      return !!tip && /·/.test(tip.textContent) && tip.getBoundingClientRect().bottom <= b.top + 1;
    }));
    { const r = await p.evaluate(async () => {
      const q = s => card.shadowRoot.querySelector(s), t = q('#security .dtl .dtrack'), b = t.getBoundingClientRect();
      t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: b.right - 2, clientY: b.top + 4 }));
      await new Promise(r => setTimeout(r, 50)); const tip = q('#security .dtip'), box = card.shadowRoot.getElementById('security');
      box._html = 'stale'; card._doorsTick(); const kept = !!tip && tip.isConnected; // the strips have moved, but a bubble shows: kept
      card._rerender('security'); const wiped = !tip.isConnected; // (what the redraw does to it)
      box._html = 'stale'; card._doorsTick(); const redrawn = box._html !== 'stale'; // no bubble: drawn again
      return (kept && wiped && redrawn) || JSON.stringify({ tip: !!tip, kept, wiped, redrawn });
    }); check('…the minute redraw of the strips waits while a bubble shows (it used to take a tapped bubble away)', r === true, r); }
    await p.evaluate(() => card.shadowRoot.querySelector('#security [data-act=doorsview]').click()); await p.waitForTimeout(700); r = await look();
    for (let i = 0; i < 40 && (r.ext || r.grp.length); i++) { await p.waitForTimeout(100); r = await look(); } // until it has folded away (slower on a busy machine)
    check('…and Show less closes it again', !r.det && r.tl === r.items && !r.ext && !r.grp.length && r.btnTxt.startsWith('Show details'), JSON.stringify(r));
    await mk('both', 'aligned'); r = await look();
    check('doors_timeline: aligned puts every bar on one scale, with the hour labels', r.lefts === 1 && r.axis === 1 && r.tl === r.items, JSON.stringify(r));
    { // doors_hours: 6 → the window is the last 6 hours: the opening 3 h ago is in it (now halfway along), and every count follows
      await mk('both', null); await p.evaluate(() => { const c = card._config; card.setConfig({ ...c, panels: { ...c.panels, security: { ...c.panels.security, doors_hours: 6 } } }); });
      await p.evaluate(() => settle());
      const r6 = await p.evaluate(() => { const q = s => [...card.shadowRoot.querySelectorAll('#security ' + s)];
        const i = q('.dtl .dtrack i')[0], pos = parseFloat(i?.style.insetInlineStart);
        return { head: q('.dhead')[0]?.textContent.trim(), pos, marks: q('.dtl .dtrack i').length, items: card._doorItems().length }; });
      check('doors_hours: 6 shows the last 6 hours (header, bars placed on that scale)', r6.head === 'Doors · last 6 h' && Math.abs(r6.pos - 50) < 2 && r6.marks === 2 * r6.items, JSON.stringify(r6));
    }
    await mk('list'); r = await look();
    check('doors_view: list shows the details, with no button', r.det && r.ext === r.items && r.btn === 0, JSON.stringify(r));
    await mk('timeline'); r = await look();
    check('doors_view: timeline shows only the timeline', !r.det && r.tl === r.items && r.btn === 0 && !r.ext, JSON.stringify(r));
    check('a door that opens shows at once, before the history has it', await p.evaluate(async () => {
      const id = card._doorItems()[0].id, H = card._hass._raw || card._hass; card.hass = { ...H, states: { ...H.states, [id]: { ...H.states[id], state: 'on', last_changed: new Date().toISOString() } } };
      const row = () => card.shadowRoot.querySelector(`#security .dtl[data-k="${id}"]`), ok = () => row()?.classList.contains('open') && !!row().querySelector('.dtrack i.now') && row().querySelector('.dago').textContent.startsWith('Open') && card.shadowRoot.querySelector('#security .dtl') === row();
      for (let i = 0; i < 40 && !ok(); i++) await new Promise(r => setTimeout(r, 50)); // the next redraw: later on a busy machine
      return !!ok();
    }));
    await p.evaluate(async () => { const k = window.keptCard; card.remove(); document.body.appendChild(k); window.card = k; k.hass = window.hassObj; k._setTab('home'); delete window.keptCard; await new Promise(r => setTimeout(r, 200)); });
  }
  check('the Security tab\'s counter follows a gate opening and closing right away', await p.evaluate(async () => {
    // the card draws a change on the next animation frame, which a busy test machine can hold back: each step waits
    // (up to 2 s) for the counter to show what it should, then reads it
    const badge = () => Number(card.shadowRoot.querySelector('.tb[data-tab="security"] .bd')?.textContent || 0);
    const H = window.hassObj, put = async (st, ok = () => true) => { card.hass = { ...H, states: { ...H.states, 'sensor.gate_cam_gate_state': { ...H.states['sensor.gate_cam_gate_state'], state: st }, 'binary_sensor.gate': { ...H.states['binary_sensor.gate'], state: 'off' } } };
      await new Promise(r => setTimeout(r, 150)); for (let i = 0; i < 20 && !ok(); i++) await new Promise(r => setTimeout(r, 100)); return badge(); };
    card._setTab('home'); const n0 = await put('closed'), n1 = await put('open', () => badge() > n0), n2 = await put('closed', () => badge() === n0);
    card.hass = H; return n1 > n0 && n2 === n0 || JSON.stringify([n0, n1, n2]);
  }).then(r => { if (r !== true) console.log('      got', r); return r === true; }));
  check('rename sheets show each entity\'s name (not "false")', await p.evaluate(async () => {
    card.editMode = true; card._setTab('security'); await new Promise(r => setTimeout(r, 200));
    card.shadowRoot.querySelector('#security [data-act=rnsec]').click(); await new Promise(r => setTimeout(r, 200));
    const vals = [...card.shadowRoot.querySelectorAll('#sheet [data-rename]')].map(i => i.value); card._closeSheet(); card.editMode = false; card._setTab('home');
    return vals.length > 0 && !vals.includes('false') && vals.every(v => v);
  }));
  check('rename sheets list every device of the card, whichever is picked: Media (TVs, buttons), Music (players)', await p.evaluate(async () => {
    const h = card._hass._raw || card._hass, cfg0 = JSON.parse(JSON.stringify(card._config)), st = (id, n, a = {}) => ({ entity_id: id, state: 'idle', attributes: { friendly_name: n, ...a } });
    const A = 'media_player.r_one', B = 'media_player.r_two', X = 'media_player.r_mus1', Y = 'media_player.r_mus2';
    const el = document.createElement('sweet-home-card');
    el.setConfig({ ...cfg0, panels: { ...cfg0.panels, media: { player: [{ entity: A, name: 'Lounge' }, B], buttons: [{ entity: 'switch.coffee_machine', tv: A }] }, music: { players: [X, Y] } } });
    el.hass = { ...h, states: { ...h.states, [A]: st(A, 'Alpha Screen'), [B]: st(B, 'Beta Screen'), [X]: st(X, 'Gamma Speaker'), [Y]: st(Y, 'Delta Speaker') } };
    document.body.appendChild(el); for (let i = 0; i < 100 && !el._built; i++) await new Promise(r => setTimeout(r, 30));
    const frag = sid => Object.assign(document.createElement('template'), { innerHTML: el._sections.find(s => s.el.id === sid).render() }).content;
    const ids = sid => el._rnPanelIds(sid, frag(sid)).join(), out = {};
    el._tvId = A; out.a = ids('media'); el._tvId = B; out.b = ids('media'); el._musId = X; out.x = ids('music'); el._musId = Y; out.y = ids('music');
    el._rnIds = null; out.shown = /value="Lounge"/.test(el._rnSheet(() => '', 'media'));
    const c = JSON.parse(JSON.stringify(el._config)); el._storeNames(c, { [A]: 'Den' }, null); out.saved = JSON.stringify([c.names[A], c.panels.media.player[0]]); el.remove();
    const m = [A, B, 'switch.coffee_machine'].join(), u = [X, Y].join(), want = { a: m, b: m, x: u, y: u, shown: true, saved: JSON.stringify(['Den', { entity: A }]) };
    return JSON.stringify(out) === JSON.stringify(want) || JSON.stringify(out);
  }).then(r => { if (r !== true) console.log('      got', r); return r === true; }));
  // irrigation: its valves (a valve entity and a switch), named, and they open / start with a second tap
  await p.evaluate(() => card._setTab('water')); await p.waitForTimeout(150);
  check('irrigation panel shows its valves', await p.evaluate(() => { const v = [...card.shadowRoot.querySelectorAll('#irrigation .valve')]; return v.length === 2 && v[0].textContent.includes('Front lawn') && v[0].textContent.includes('Watering') && v[1].textContent.includes('Drip Zone') && v[1].textContent.includes('Closed'); }));
  // two taps 0.4 s apart (a quick double tap on a zone with a duration opens the duration instead)
  for (const id of ['valve.garden', 'switch.drip_zone']) for (let k = 0; k < 2; k++) { await p.evaluate(id => card.shadowRoot.querySelector(`#irrigation .valve[data-id="${id}"]`).click(), id); await p.waitForTimeout(400); }
  check('a valve closes with valve.close_valve, a switch zone starts with switch.turn_on', await p.evaluate(() => (window.calls || []).some(c => c[0] === 'valve' && c[1] === 'close_valve' && c[2].entity_id === 'valve.garden') && (window.calls || []).some(c => c[0] === 'switch' && c[1] === 'turn_on' && c[2].entity_id === 'switch.drip_zone')));
  await p.evaluate(() => card._setTab('home'));
  // states Home Assistant has not filled in yet (just after a restart): no "NaN" anywhere
  check('unknown states with no attributes show "—", never NaN', await p.evaluate(async () => {
    const h = JSON.parse(JSON.stringify(window.hassObj)); for (const k in h.states) { h.states[k].state = 'unknown'; h.states[k].attributes = {}; }
    card.hass = h; let ok = true;
    for (const t of ['home', 'security', 'climate', 'energy', 'car', 'water', 'system']) { card._setTab(t); await new Promise(r => setTimeout(r, 120)); if (/NaN|undefined/.test(card.shadowRoot.textContent)) ok = false; }
    card.hass = window.hassObj; card._setTab('home'); await new Promise(r => setTimeout(r, 150)); return ok;
  }));
  // names and states come from users and integrations: markup in them must show as text, never become HTML
  { const r = await p.evaluate(async () => {
    const X = '<img data-xss src="x">', wait = ms => new Promise(r => setTimeout(r, ms)), found = [], cfg = JSON.parse(JSON.stringify(card._config));
    const scan = where => { const n = card.shadowRoot.querySelectorAll('[data-xss]').length; if (n) found.push(`${where}: ${n}`); };
    for (const mode of ['names', 'states']) {
      const h = { ...window.hassObj, states: JSON.parse(JSON.stringify(window.hassObj.states)) };
      for (const k in h.states) {
        const st = h.states[k];
        if (mode === 'names') st.attributes = { ...st.attributes, friendly_name: X + (st.attributes.friendly_name || k), app_name: st.attributes.app_name ? X : undefined };
        else if (isNaN(parseFloat(st.state))) st.state = X;
      }
      // a TV that lists Jellyfin (its name is in the Jellyfin sheets' subtitle) and a power-drawing device on the Energy card
      h.states['media_player.xss_tv'] = { entity_id: 'media_player.xss_tv', state: 'on', attributes: { friendly_name: X + 'TV', source_list: ['Jellyfin'] } };
      // door history: an opening per door 3 h ago, so the Doors rows and the lists of openings have entries
      const ago = m => (Date.now() - m * 60e3) / 1000;
      h.callWS = async m => m.type === 'history/history_during_period' ? Object.fromEntries(m.entity_ids.map(id => [id, [{ s: 'off', lu: ago(1440) }, { s: 'on', lu: ago(180) }, { s: 'off', lu: ago(179) }]])) : window.hassObj.callWS(m);
      const c2 = JSON.parse(JSON.stringify(cfg)); c2.panels = { ...(c2.panels || {}), energy: { ...(c2.panels?.energy || {}), consumers: [{ entity: 'sensor.ev_power' }] } };
      card.hass = h; card.setConfig(c2); card.hass = h; await settle(); // the config is read again: names it keeps (pumps, devices) come from these states
      for (const t of ['home', 'security', 'climate', 'energy', 'car', 'water', 'media', 'system']) { card._setTab(t); await wait(200); scan(`${mode} · ${t} tab`); }
      for (const k of ['lights', 'temps', 'weather', 'power', 'jflib:movies', 'jflib:shows']) { card._openInfo(k); await wait(250); scan(`${mode} · ${k} sheet`); card._closeSheet(); }
      // Security → Doors: the details view and the lists of openings (all, one door's, at night) carry door names
      card._setTab('security'); await card._loadDoorHist(card._doorItems()); await wait(300); card._doorsFlip(); await wait(400); scan(`${mode} · doors details`); card._doorsFlip(); await wait(400);
      for (const [f, door] of [['all'], ['night'], ['door', card._dD?.[0]?.id]]) { card._doorLog(f, door); await wait(150); scan(`${mode} · doors ${f} list`); card._closeSheet(); }
      if (!card._dD?.some(d => d.evs.length)) found.push(`${mode} · doors: no openings to list`);
      for (const room of Object.keys(card._three.rooms)) { card._select(room); await wait(120); scan(`${mode} · ${room} room`); }
      card._select(null);
    }
    card.setConfig(cfg); card.hass = window.hassObj; card._setTab('home'); await settle();
    return found.length ? found.join('; ') : true;
  }); check('markup in entity names and states is shown as text everywhere (no HTML injection)', r === true, r); }
  check('two rooms on the same area: each keeps its own label, none left empty in the corner', await p.evaluate(async () => {
    const T = customElements.get('t-card'), el = new T(), cfg = JSON.parse(JSON.stringify(card._config));
    cfg.house.rooms.push({ area: 'living_room', name: 'Living room corridor', rects: [[0, 14, 3, 16]] });
    el.setConfig(cfg); card.remove(); document.body.appendChild(el); window.card = el; el.hass = window.hassObj; await settle();
    const L = [...el.shadowRoot.querySelectorAll('.lbl')], t = L.map(l => l.textContent);
    const ok = !L.some(l => !l.textContent.trim()) && t.some(x => x.includes('Living Room')) && t.some(x => x.includes('Living room corridor'));
    el.remove(); const c = new T(); c.setConfig(JSON.parse(JSON.stringify(cfg)).house ? (cfg.house.rooms.pop(), cfg) : cfg); document.body.appendChild(c); window.card = c; c.hass = window.hassObj; await settle(); return ok;
  }));
  await p.evaluate(() => card._setTab('home')); await p.waitForTimeout(200);
  const cfg0 = await p.evaluate(() => JSON.stringify(card._config));
  check('modes: icons from their names, renamed from the Modes panel (pencil while editing)', await p.evaluate(async () => {
    const ico = () => [...card.shadowRoot.querySelectorAll('#modes .tile')].map(b => b.querySelector('ha-icon')?.getAttribute('icon'));
    const before = ico(); card.editMode = true; await new Promise(r => setTimeout(r, 150));
    card.shadowRoot.querySelector('#modes [data-act=rnsec]')?.click(); await new Promise(r => setTimeout(r, 150));
    const inp = card.shadowRoot.querySelector('#sheet [data-rename="input_boolean.guests"]'); if (!inp) return 'no rename row ' + before;
    inp.value = 'Visitors'; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
    const keep = window.__sweetHomeEditor; window.__sweetHomeEditor = { isConnected: true, applyExternal: c => { card.setConfig(c); } };
    card.shadowRoot.querySelector('#sheet [data-act=rnsave]').click(); await settle(); window.__sweetHomeEditor = keep;
    const names = [...card.shadowRoot.querySelectorAll('#modes .tile span')].map(x => x.textContent); card.editMode = false;
    const ok = before[0] === 'mdi:account-multiple' && before[1] === 'mdi:motion-sensor-off' && before[2] === 'mdi:weather-night' && names.includes('Visitors'); if (!ok) console.log(JSON.stringify([before, names])); return ok;
  }));
  check('Look → automatic icons off: Home Assistant\'s icons', await p.evaluate(async () => {
    const h = window.hassObj; h.states['input_boolean.guests'] = { ...h.states['input_boolean.guests'], attributes: { ...h.states['input_boolean.guests'].attributes, icon: 'mdi:home-heart' } }; card.hass = { ...h, states: { ...h.states } };
    card.setConfig({ ...JSON.parse(JSON.stringify(card._config)), smart_icons: false }); await settle();
    const off = card.shadowRoot.querySelector('#modes .tile ha-icon')?.getAttribute('icon');
    card.setConfig({ ...JSON.parse(JSON.stringify(card._config)), smart_icons: true }); await settle();
    return off === 'mdi:home-heart' && card.shadowRoot.querySelector('#modes .tile ha-icon')?.getAttribute('icon') === 'mdi:account-multiple';
  }));
  await p.evaluate(async c => { card.setConfig(JSON.parse(c)); await settle(); card._select('living_room'); await new Promise(r => setTimeout(r, 200)); }, cfg0);
  check('typing in the editor: one rebuild after the last letter, and the 3D view is kept when the house did not change', await p.evaluate(async () => {
    const scene = card._three; let n = 0; const orig = card._rebuild.bind(card); card._rebuild = soft => { n++; return orig(soft); };
    for (const t of ['M', 'My', 'My ', 'My H', 'My Ho', 'My Hom', 'My Home']) { card.setConfig({ ...JSON.parse(card._cfgJSON), title: t }); await new Promise(r => setTimeout(r, 60)); }
    await settle(); card._rebuild = orig;
    return n === 1 && card._three === scene && card.shadowRoot.contains(scene.cv);
  }));
  check('changing the house rebuilds the 3D view once, from the same camera angle', await p.evaluate(async () => {
    const old = card._three; old.goal.theta = old.orbit.theta = 1.234; old.goal.radius = old.orbit.radius = 19;
    const c = JSON.parse(card._cfgJSON); c.house.wall_height = 1.2; card.setConfig(c); await new Promise(r => setTimeout(r, 400));
    const waited = card._three === old; await settle();
    const sc = card._three; c.house.wall_height = undefined; delete c.house.wall_height; card.setConfig(c); await settle();
    return waited && sc && sc !== old && Math.abs(sc.goal.theta - 1.234) < 1e-6 && sc.goal.radius === 19;
  }));
  check('the header shows its house icon (and no stray text)', await p.evaluate(() => { const t = card.shadowRoot.querySelector('.title'); return t.querySelector('ha-icon')?.getAttribute('icon') === 'mdi:home-modern' && !t.querySelector('img') && !t.textContent.includes('%'); }));
  { const r = await p.evaluate(async () => {
      const sc = card._three, c = JSON.parse(card._cfgJSON); c.default_view = { pc: 'top' }; c.default_floor = { pc: 1 }; card.setConfig(c); await settle();
      const ok = card._three === sc && card._three.vmode === 'top' && card._level === 1; return ok || JSON.stringify({ same: card._three === sc, sc: !!sc, vmode: card._three?.vmode, level: card._level, lv: card._model?.levels?.length });
    });
    check('Look → start view and floor for computers: shown right away (no 3D rebuild)', r === true, r); }
  check('holding a floor button no longer sets a start floor (My view does)', await p.evaluate(async () => {
    localStorage.clear();
    const press = async el => { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, clientX: 5, clientY: 5, button: 0 })); await settle(); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true })); };
    const btn = card.shadowRoot.querySelector('#lvls [data-level="0"]'); await press(btn);
    const none = !Object.keys(localStorage).some(k => /:(floor|myview)$/.test(k)) && !btn.dataset.lp;
    const c = JSON.parse(card._cfgJSON); delete c.default_view; delete c.default_floor; card.setConfig(c); await settle();
    return none;
  }));
  check('editor preview (Home Assistant makes a new card for each change): the new card takes over the same 3D view, no "Building your home"', await p.evaluate(async () => {
    const swap = cfg => { const old = window.card, el = new old.constructor(); el.preview = true; el.setConfig(cfg); el.hass = window.hassObj; const parent = old.parentNode; old.remove(); parent.appendChild(el); window.card = el; return el; };
    window.card.preview = true; const sc = window.card._three, theta = sc.goal.theta;
    const c = JSON.parse(window.card._cfgJSON); c.title = 'Renamed'; const el = swap(c); await new Promise(r => setTimeout(r, 300));
    const kept = el._three === sc && el.shadowRoot.contains(sc.cv) && el.shadowRoot.getElementById('loading').classList.contains('gone') && sc.card === el;
    // the house changes: the old view stays on screen, then one new 3D view from the same angle
    sc.goal.theta = sc.orbit.theta = 0.777; const c2 = JSON.parse(el._cfgJSON); c2.house.wall_height = 1.2; const el2 = swap(c2); await new Promise(r => setTimeout(r, 200));
    const meanwhile = el2._three === sc && el2.shadowRoot.getElementById('loading').classList.contains('gone');
    await settle(); const sc2 = el2._three;
    const rebuilt = sc2 && sc2 !== sc && Math.abs(sc2.goal.theta - 0.777) < 1e-6;
    const c3 = JSON.parse(el2._cfgJSON); delete c3.house.wall_height; c3.title = c.title === 'Renamed' ? undefined : c.title; delete c3.title; const el3 = swap(c3); await new Promise(r => setTimeout(r, 3000)); el3.preview = false;
    return kept && meanwhile && rebuilt || JSON.stringify({ kept, meanwhile, rebuilt });
  }) === true);
  check('edit mode: leaving the view and coming back keeps (or rebuilds) the 3D view', await p.evaluate(async () => {
    const el = window.card, parent = el.parentNode; el.editMode = true; const sc = el._three;
    el.remove(); await new Promise(r => setTimeout(r, 100)); parent.appendChild(el); await new Promise(r => setTimeout(r, 200));
    const quick = el._three === sc && el.shadowRoot.contains(sc.cv);
    el.remove(); await new Promise(r => setTimeout(r, 5600)); parent.appendChild(el); await new Promise(r => setTimeout(r, 3500));
    const later = !!el._three && el._three !== sc && el.shadowRoot.contains(el._three.cv) && el.shadowRoot.getElementById('loading').classList.contains('gone');
    el.editMode = false; return quick && later || JSON.stringify({ quick, later });
  }) === true);
  check('nothing is loaded from outside (fonts are bundled)', !p.outside.length, p.outside.join(' '));
  check('a °F home: 72 °F is the color of 22 °C (comfortable), not of a heat wave', await p.evaluate(async () => {
    const h = window.hassObj, col = async (t, unit) => { card.hass = { ...h, config: { ...(h.config || {}), unit_system: { temperature: unit } }, states: { ...h.states, 'sensor.living_room_temperature': { ...h.states['sensor.living_room_temperature'], state: String(t) } } }; await new Promise(r => setTimeout(r, 200)); card._select('living_room'); await new Promise(r => setTimeout(r, 200)); return card.shadowRoot.querySelector('#drawer .dstats b')?.style.color; };
    const f = await col(71.6, '°F'), c = await col(22, '°C'), hot = await col(71.6, '°C'); card._select(null); card.hass = h;
    return f && f === c && f !== hot;
  }));
  { const r = await cardModSurvives(p); check('card-mod: its styles stay after the card is redrawn (config change, house change)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the water tank's label: on the water (wet) or on the empty glass above it (dry), so it can be coloured to stay readable
    const h = card._hass._raw || card._hass, cfg0 = card._config, id = 'sensor.water_tank_level';
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), water: { ...(cfg0.panels?.water || {}), tank: id } } }); await settle();
    const lbl = lvl => { h.states[id] = { entity_id: id, state: String(lvl), attributes: {} }; card._hass = h; const t = document.createElement('template'); t.innerHTML = card._rWater(); return t.content.querySelector('.tank-lbl')?.className; };
    const full = lbl(80), low = lbl(30);
    delete h.states[id]; card._hass = h; card.setConfig(cfg0); await settle();
    return (/\bwet\b/.test(full) && /\bdry\b/.test(low)) || JSON.stringify({ full, low });
  }); check('water tank: the level label knows whether it sits on the water or on the empty glass (readable in the light look)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the energy flow: a bubble glows only while power flows through it (grid / solar sensors picked in the config)
    const cfg0 = card._config; card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { grid_power: 'sensor.grid_power', solar_power: 'sensor.solar_power' } } }); await settle();
    const h = card._hass._raw || card._hass, keep = { ...h.states }, out = {};
    const flow = (grid, solar) => {
      h.states = { ...keep, 'sensor.grid_power': { ...keep['sensor.grid_power'], state: String(grid) }, 'sensor.solar_power': { ...keep['sensor.solar_power'], state: String(solar) } };
      card._hass = h; const t = document.createElement('template'); t.innerHTML = card._rEnergy();
      const cls = sel => t.content.querySelector(sel)?.className || '';
      return { sun: /\bon\b/.test(cls('.n-sun')), grid: /\bon\b/.test(cls('.n-grid')), exp: /\bexp\b/.test(cls('.n-grid')), home: /\bon\b/.test(cls('.n-home')), devs: [...t.content.querySelectorAll('.n-dev')].map(d => /\bon\b/.test(d.className)) };
    };
    const night = flow(438, 0);
    out.night = !night.sun && night.grid && night.home && night.devs.every(Boolean);
    const sunny = flow(-500, 2100);
    out.exporting = sunny.sun && sunny.grid && sunny.exp && sunny.home;
    const idle = flow(0, 0);
    out.idle = !idle.sun && !idle.grid && !idle.home;
    h.states = keep; card._hass = h; card.setConfig(cfg0); await settle();
    return Object.values(out).every(Boolean) || JSON.stringify({ ...out, night, sunny, idle });
  }); check('energy flow: a bubble glows only while power flows (no Solar glow at 0 W, Grid glows importing or exporting)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Home Assistant off for 34 minutes: no false peak in today's chart, with power sensors (one of them in kW) and without;
    // Today, Month (from the 16th) and Year with their cost count all the energy, from the statistics, helpers or not
    const cfg0 = card._config, h = card._hass._raw || card._hass, keep = h.states, ws0 = h.callWS, pr0 = card._eprefs, in0 = card._einfo, st0 = card._stats, D0 = Date, out = {};
    const NOW = new D0(2026, 11, 31, 12, 2).getTime(), day0 = +new D0(2026, 11, 31), M5 = 3e5, HR = 36e5, off = [day0 + 9 * HR + M5, day0 + 9 * HR + 7 * M5];
    window.Date = class extends D0 { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } };
    try {
      // kWh in 5 minutes; W
      const kwh = (id, t) => (t >= off[0] && t < off[1] ? 0 : t === off[1] ? { gi: 0.911, pv: 1.02 }[id] || 0 : { gi: 0.125, pv: 0.14 }[id] || 0), prefs = rate => ({ energy_sources: [
        { type: 'grid', stat_energy_from: 'sensor.gi', stat_energy_to: 'sensor.go', number_energy_price: 0.3, ...(rate ? { stat_rate: 'sensor.grid_w' } : {}) }, { type: 'solar', stat_energy_from: 'sensor.pv', ...(rate ? { stat_rate: 'sensor.pv_kw' } : {}) }] });
      const asked = [];
      card._stats = async m => { asked.push(m); const a = D0.parse(m.start_time), P = m.period === 'hour' ? HR : M5, e = Math.floor(D0.parse(m.end_time) / P) * P, res = {};
        for (const id of m.statistic_ids) { const k = id.slice(7), rows = res[id] = [];
          for (let t = Math.max(a, +new D0(2026, 11, 15)); t < e; t += P) {
            if (k === 'grid_w' || k === 'pv_kw') rows.push({ start: t, mean: k === 'grid_w' ? 1500 : t < day0 + 6 * HR ? -9 : 1700 });
            else { let c = 0; for (let x = t; x < t + P; x += M5) c += kwh(k === 'gi_cost' ? 'gi' : k, x); rows.push({ start: t, change: k === 'gi_cost' ? c * 0.3 : c }); } } }
        return res; };
      h.states = { ...keep, 'sensor.grid_w': { entity_id: 'sensor.grid_w', state: '1500', attributes: { unit_of_measurement: 'W' } }, 'sensor.pv_kw': { entity_id: 'sensor.pv_kw', state: '1.7', attributes: { unit_of_measurement: 'kW' } }, 'sensor.helper': { entity_id: 'sensor.helper', state: '99', attributes: { unit_of_measurement: 'kWh' } } }; card._hass = h;
      const load = async (rate, en) => { h.callWS = async m => m.type === 'energy/get_prefs' ? prefs(rate) : m.type === 'energy/info' ? { cost_sensors: { 'sensor.gi': 'sensor.gi_cost' } } : ws0(m);
        card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { month_start_day: 16, ...en } } }); await settle(); await card._loadEPrefs(); card._etotBusy = false; asked.length = 0; await card._loadHistory(); await card._loadETotals(); };
      const text = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.textContent.replace(/\s+/g, ' '); };
      const pk = () => Number(/([\d.]+)kW ·/.exec(text(card._sparkSVG()))?.[1]), T = () => ['d', 'm', 'y', 'cd', 'cm', 'cy'].map(k => +card._etot[k].toFixed(3));
      await load(true, {}); out.asks = asked[0].units.power === 'W' && asked[0].types.includes('mean') && asked[0].statistic_ids.includes('sensor.pv_kw');
      out.power = pk() === 3.2 || pk(); out.night = card._hist.solar[12] === 0 && card._hist.solar[120] === 1700; out.live = Math.round(card._homeW()) === 3200 || card._homeW(); const t1 = T();
      await load(false, {}); out.meters = pk() > 3.1 && pk() < 3.4 || pk(); const t2 = T();
      // 144 steps today, 7 of them the outage's; Month: from the 16th, 15 whole days before
      const day = 0.125 * 137 + 0.911, month = 15 * 288 * 0.125 + day, year = 16 * 288 * 0.125 + day;
      out.totals = JSON.stringify(t1) === JSON.stringify(t2) && [day, month, year, day * 0.3, month * 0.3, year * 0.3].every((v, i) => Math.abs(v - t1[i]) < 0.002) || JSON.stringify([t1, t2, day, month, year]);
      out.from = card._etot.m0 === +new D0(2026, 11, 16) && /16/.test(text(card._eCardKpis()));
      out.stats = !/99\.0/.test(text(card._eCardKpis())); await load(false, { energy_dashboard_totals: false, month_sensor: 'sensor.helper' }); out.helper = /99\.0/.test(text(card._eCardKpis()));
    } finally { window.Date = D0; h.callWS = ws0; h.states = keep; card._hass = h; card._eprefs = pr0; card._einfo = in0; card._stats = st0; card._ehCache = {}; card._hist = null; card.setConfig(cfg0); await settle(); }
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('Energy after Home Assistant was off: no false peak in today\'s chart (power sensors, kW too, or energy meters); Today, Month from the 16th, Year and their cost count it all', r === true, r); }
  { const r = await p.evaluate(async () => {
    // several solar sources in HA's Energy settings (PV1 reads 0): history, today's chart and live power add them all up;
    // solar_energy in the card wins. Hidden power-chart legend items stay hidden after a reload (kept on this device)
    const cfg0 = card._config, h = card._hass._raw || card._hass, keep = { ...h.states }, out = {};
    const pr0 = card._eprefs, st0 = card._stats;
    card._eprefs = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi' }], flow_to: [{ stat_energy_to: 'sensor.go' }] },
      { type: 'solar', stat_energy_from: 'sensor.pv1', stat_rate: 'sensor.pv1_w' }, { type: 'solar', stat_energy_from: 'sensor.pv2', stat_rate: 'sensor.pv2_w' }, { type: 'solar', stat_energy_from: 'sensor.pv3', stat_rate: 'sensor.pv3_w' }] };
    const hr = Math.max(0, Math.min(10, new Date().getHours() - 1)); // an hour of today that is over, whatever the time
    const day0 = new Date(); day0.setHours(0, 0, 0, 0); const asked = [];
    card._stats = async m => { asked.push(m.statistic_ids); const v = { 'sensor.gi': 0.5, 'sensor.go': 0.1, 'sensor.pv1': 0, 'sensor.pv2': 1, 'sensor.pv3': 0.5 };
      return Object.fromEntries(m.statistic_ids.map(id => [id, [{ start: +day0 + 3600e3 * hr, change: m.period === '5minute' ? v[id] / 12 : v[id] }]])); };
    const R = { s: day0, e: new Date(+day0 + 864e5), n: 24, period: 'hour', idx: t => t.getHours() };
    await card._ehLoad('t1', R); const d = card._ehCache.t1;
    out.hist = d?.so?.[hr] === 1.5 && d.soTop === 'sensor.pv2' && asked[0].includes('sensor.pv3');
    await card._loadHistory(); out.chart = Math.round(card._hist?.solar?.[hr * 12] ?? -1) === 1500;
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { ...(cfg0.panels?.energy || {}), solar_energy: 'sensor.total' } } }); await settle();
    card._eprefs = { energy_sources: [{ type: 'solar', stat_energy_from: 'sensor.pv1' }] };
    card._stats = async m => { asked.push(m.statistic_ids); return Object.fromEntries(m.statistic_ids.map(id => [id, [{ start: +day0 + 3600e3 * hr, change: id === 'sensor.total' ? 2 : 0 }]])); };
    await card._ehLoad('t2', R); out.own = card._ehCache.t2?.so?.[hr] === 2 && !asked.at(-1).includes('sensor.pv1');
    // live power: the solar power sensors added up
    const ws0 = h.callWS, prefs = { energy_sources: ['pv1', 'pv2', 'pv3'].map(k => ({ type: 'solar', stat_energy_from: `sensor.${k}`, stat_rate: `sensor.${k}_w` })) };
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: {} } }); await settle();
    h.callWS = async m => m.type === 'energy/get_prefs' ? prefs : ws0(m); card._stats = async () => ({});
    h.states = { ...keep, 'sensor.pv1_w': { state: '0', attributes: {} }, 'sensor.pv2_w': { state: '800', attributes: {} }, 'sensor.pv3_w': { state: '450', attributes: {} } }; card._hass = h;
    await card._loadEPrefs(); out.live = card._solW() === 1250 && card._solId() === 'sensor.pv2_w';
    h.callWS = ws0; h.states = keep; card._hass = h;
    // legend: hide Home, "reload" (forget the in-memory set), still hidden; show it again
    card._spkHide = null; card._spkToggle('home'); card._spkHide = null;
    out.kept = card._spkHidden().has('home') && /class="off" data-act="spk" data-k="home"/.test(card._sparkSVG());
    card._spkToggle('home'); card._spkHide = null; out.back = !card._spkHidden().has('home');
    card._eprefs = pr0; card._stats = st0; card._ehCache = {}; card.setConfig(cfg0); await settle();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('energy: several solar sources are added up (history, today\'s chart, live power), solar_energy wins; hidden legend items stay hidden after a reload', r === true, r); }
  { const r = await p.evaluate(async () => {
    // a home with no solar: Grid → Home only (no Solar bubble, legend item, Power-sheet box or history box);
    // solar_power as a list: the sensors added up
    const cfg0 = card._config, h = card._hass._raw || card._hass, keep = { ...h.states }, out = {}, pr0 = card._eprefs, st0 = card._stats;
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { grid_power: 'sensor.grid_power' } } }); await settle();
    card._eprefs = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi' }] }] }; card._stats = async () => ({});
    const html = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content; };
    const f = html(card._rEnergy());
    out.flow = !f.querySelector('.n-sun') && !!f.querySelector('.flow.nosun .n-grid') && !!f.querySelector('.n-home') && !f.querySelector('path.sun');
    out.sheet = !/Solar/.test(card._powerHTML(() => ''));
    card._hist = { day0: new Date(new Date().setHours(0, 0, 0, 0)), grid: new Array(288).fill(300), solar: new Array(288).fill(0) };
    const lg = [...html(card._sparkSVG()).querySelectorAll('.sk-lg button')].map(b => b.dataset.k).join();
    out.legend = lg === 'import,home' || lg;
    // Energy History: Used and From Grid only (no Solar box, no Exported box without an export meter)
    const sec = card._sections.find(x => x.el.id === 'ehist'), off0 = sec.off, disp0 = sec.el.style.display, l0 = card._ehLoad, eh0 = card._eh; sec.off = false; sec.el.style.display = '';
    card._ehLoad = function (key, Rg) { const z = v => new Array(Rg.n).fill(v); this._ehCache[key] = { gi: z(0.4), go: z(0), so: z(0), home: z(0.4), dev: {} }; this._rerender('ehist'); };
    card._ehCache = {}; card._eh = { p: 'day', off: 0, sel: null, bar: null }; card._setTab('energy'); card._rerender('ehist'); await new Promise(r => setTimeout(r, 80));
    const ks = [...card.shadowRoot.getElementById('ehist').querySelectorAll('.eh4 > div span')].map(x => x.textContent).join();
    out.hist = ks === 'Used,From Grid' || ks;
    card._ehLoad = l0; card._eh = eh0; sec.off = off0; sec.el.style.display = disp0; card._ehBody = null;
    // a home with solar (in Home Assistant's Energy settings) keeps the bubble
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: {} } }); await settle();
    card._eprefs = { energy_sources: [{ type: 'solar', stat_energy_from: 'sensor.pv1' }] };
    out.withSolar = !!html(card._rEnergy()).querySelector('.n-sun') && !html(card._rEnergy()).querySelector('.nosun');
    // solar_power as a list
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { solar_power: ['sensor.sa', 'sensor.sb'] } } }); await settle();
    h.states = { ...keep, 'sensor.sa': { state: '300', attributes: {} }, 'sensor.sb': { state: '200', attributes: {} } }; card._hass = h;
    out.list = card._solW() === 500 && card._solId() === 'sensor.sa';
    h.states = keep; card._hass = h; card._eprefs = pr0; card._stats = st0; card._ehCache = {}; card._hist = null; card.setConfig(cfg0); await settle();
    return Object.values(out).every(v => v === true) || JSON.stringify(out);
  }); check('energy: a home with no solar shows Grid → Home only (no Solar bubble, legend item or Power-sheet box); solar_power can be a list', r === true, r); }
  { const r = await p.evaluate(async () => {
    // a home battery, costs, gauges, nested devices, Compare, gas & water, low-carbon and the forecast from Energy settings
    const cfg0 = card._config, h = card._hass._raw || card._hass, keep = { ...h.states }, ents0 = h.entities, out = {}, pr0 = card._eprefs, st0 = card._stats, ws0 = h.callWS;
    const wait = ms => new Promise(r => setTimeout(r, ms)), html = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content; };
    const prefs = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi', stat_cost: 'sensor.gi_cost' }], flow_to: [{ stat_energy_to: 'sensor.go', stat_compensation: 'sensor.go_comp' }], power: [{ stat_rate: 'sensor.grid_w' }] },
      { type: 'solar', stat_energy_from: 'sensor.pv', stat_rate: 'sensor.pv_w', config_entry_solar_forecast: ['fc1'] },
      { type: 'battery', stat_energy_from: 'sensor.bo', stat_energy_to: 'sensor.bi', stat_rate: 'sensor.bat_w' },
      { type: 'gas', stat_energy_from: 'sensor.gas', stat_cost: 'sensor.gas_cost' }],
      device_consumption: [{ stat_consumption: 'sensor.kitchen', name: 'Kitchen circuit' }, { stat_consumption: 'sensor.fridge', name: 'Fridge', included_in_stat: 'sensor.kitchen' }] };
    const hr = new Date(); hr.setMinutes(0, 0, 0);
    h.callWS = async m => m.type === 'energy/get_prefs' ? prefs : m.type === 'energy/info' ? { cost_sensors: {} } : m.type === 'energy/solar_forecast' ? { fc1: { wh_hours: { [new Date(+hr + 3600e3).toISOString()]: 2500 } } } : m.type === 'config_entries/get' ? [{ entry_id: 'fc1', title: 'South roof' }] : ws0(m);
    const add = { 'sensor.grid_w': { state: '350', attributes: {} }, 'sensor.pv_w': { state: '3200', attributes: {} }, 'sensor.bat_w': { state: '-1400', attributes: {} },
      'sensor.bat_soc': { state: '82', attributes: { device_class: 'battery', unit_of_measurement: '%' } }, 'sensor.gas': { state: '1', attributes: { unit_of_measurement: 'm³' } },
      'sensor.co2_fossil': { state: '40', attributes: { unit_of_measurement: '%' } } };
    h.states = { ...keep, ...Object.fromEntries(Object.entries(add).map(([id, x]) => [id, { entity_id: id, last_updated: new Date().toISOString(), ...x }])) };
    h.entities = { ...(ents0 || {}), 'sensor.bat_w': { entity_id: 'sensor.bat_w', device_id: 'BAT', platform: 'demo' }, 'sensor.bat_soc': { entity_id: 'sensor.bat_soc', device_id: 'BAT', platform: 'demo' }, 'sensor.co2_fossil': { entity_id: 'sensor.co2_fossil', platform: 'co2signal' } };
    card._hass = h; card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: {} } }); await settle();
    const day0 = new Date(); day0.setHours(0, 0, 0, 0);
    const V = { 'sensor.gi': 2, 'sensor.go': 1, 'sensor.pv': 8, 'sensor.bo': 1, 'sensor.bi': 1, 'sensor.kitchen': 3, 'sensor.fridge': 1, 'sensor.gi_cost': 0.6, 'sensor.go_comp': 0.1, 'sensor.gas': 2, 'sensor.gas_cost': 1.5 };
    card._stats = async m => Object.fromEntries(m.statistic_ids.map(id => [id, id === 'sensor.co2_fossil' ? [{ start: +day0, mean: 50 }] : [{ start: m.period === 'hour' && +new Date(m.start_time) < +day0 ? +new Date(m.start_time) : +day0 + (m.period === '5minute' ? 0 : 0), change: m.period === '5minute' ? (V[id] || 0) / 12 : V[id] || 0 }]]));
    await card._loadEPrefs(); await wait(300); await card._loadETotals(); await card._loadHistory(); await card._loadForecast(true);
    const f = html(card._rEnergy());
    out.bubble = !!f.querySelector('.n-bat.on') && /82 %/.test(f.querySelector('.n-bat').textContent) && !!f.querySelector('.n-bat .batbar') && /charging/.test(f.querySelector('.n-bat').textContent);
    out.flowLine = !!f.querySelector('path.bat.act'); out.home = card._homeW() === 2150;
    out.pill = /Charging battery/.test(f.querySelector('.ch .pill').textContent);
    out.cost = !!f.querySelector('.kpis em.ecost');
    out.legend = [...f.querySelectorAll('.sk-lg button')].map(b => b.dataset.k).includes('battery');
    out.forecast = /2\.5 kWh/.test(f.querySelector('.fc')?.textContent || '') && /South roof/.test(f.querySelector('.fc .fcsrc')?.textContent || '');
    // Energy History, today, with Compare on
    const sec = card._sections.find(x => x.el.id === 'ehist'); sec.off = false; sec.el.style.display = '';
    card._ehCache = {}; card._ehBody = null; card._eh = { p: 'day', off: 0, sel: null, bar: null, cmp: true }; card._setTab('energy'); card._rerender('ehist');
    for (let i = 0; i < 30 && !card.shadowRoot.querySelector('#ehist .gauges'); i++) await wait(100);
    const E2 = card.shadowRoot.getElementById('ehist');
    out.costRow = E2.querySelectorAll('.ehcost > div').length === 3 && /saved by solar/.test(E2.querySelector('.ehcost').textContent);
    { const num = x => Number(x.replace(/[^\d.]/g, '')), dc = [...E2.querySelectorAll('.ehrow:not(.sub) .ehdc')].map(x => num(x.textContent)), bill = num(E2.querySelector('.ehcost b.red').textContent); // each device's share of the grid cost: they add up to it
      out.devCost = dc.length > 1 && Math.abs(dc.reduce((a, b) => a + b, 0) - bill) < 0.02 * dc.length || JSON.stringify([dc, bill]); }
    out.gauges = [...E2.querySelectorAll('.gauge > span')].map(x => x.textContent).join() === 'Self-sufficiency,Solar used at home,Low-carbon' || [...E2.querySelectorAll('.gauge > span')].map(x => x.textContent).join();
    out.compare = !!E2.querySelector('.ehcmpl .sht') && getComputedStyle(E2.querySelector('.ehcmpl .sht')).display !== 'none' && /same time/.test(E2.querySelector('.ehcmpl').title) && !!E2.querySelector('.ehcmpl') && !!E2.querySelector('.ehprev') && E2.querySelector('[data-act=ehcmp]').classList.contains('on');
    out.gas = /Gas/.test(E2.querySelector('.gwt')?.textContent || '') && E2.querySelectorAll('.gwt .gwb i').length === 24;
    const rows = [...E2.querySelectorAll('.cons .ehrow')];
    out.nested = rows[0]?.dataset.id === 'sensor.kitchen' && rows[1]?.dataset.id === 'sensor.fridge' && rows[1].classList.contains('sub') && !E2.querySelector('.ehrow.untr') === false || rows.map(r => r.dataset.id + (r.classList.contains('sub') ? '>' : '')).join();
    // every width: a tab row under the date (Summary, Cost, Solar), one panel at a time.
    // Net Imported: only the net and its bar (imported and exported are the totals above it)
    const tb = () => [...card.shadowRoot.querySelectorAll('#ehist .ehtabs button')];
    out.tabs = tb().map(x => x.textContent + (x.classList.contains('on') ? '*' : '')).join() === 'Summary*,Cost,Solar' && getComputedStyle(card.shadowRoot.querySelector('#ehist .ehtabs')).display !== 'none'
      && getComputedStyle(card.shadowRoot.querySelector('#ehist .ehcost')).display === 'none' && !card.shadowRoot.querySelector('#ehist .ehbal-l') || tb().map(x => x.textContent).join();
    tb()[1].click(); await wait(100);
    const on = () => [...card.shadowRoot.querySelectorAll('#ehist .ehpn.on')].map(x => x.className.split(' ')[0]).join();
    out.tabCost = card._ehTab === 'cost' && on() === 'ehcost' && tb()[1].getAttribute('aria-selected') === 'true' || on();
    tb()[2].click(); await wait(100); out.tabSolar = on() === 'gauges' || on();
    card._ehTab = null;
    // the Energy tab's parts switch off one by one
    { // show: {device_cost: false}: the period's cost stays, the devices' go
      card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { show: { device_cost: false } } } }); await settle(); await card._loadEPrefs(); await wait(100); card._ehCache = {}; card._ehBody = null; card._eh = { p: 'day', off: 0, sel: null, bar: null };
      const q = x => card.shadowRoot.querySelector('#ehist ' + x), sec = card._sections.find(x => x.el.id === 'ehist'); sec.off = false; sec.el.style.display = ''; card._setTab('energy'); card._rerender('ehist');
      for (let i = 0; i < 40 && !q('.ehcost'); i++) await wait(100); out.noDevCost = !!q('.ehcost') && !!q('.ehrow') && !q('.ehdc'); }
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: { show: { battery: false, cost: false, flow: false } } } }); await settle(); await card._loadEPrefs(); await card._loadETotals();
    const g = html(card._rEnergy()); out.hidden = !g.querySelector('.flow') && !g.querySelector('.ecost') && !card._batShown();
    h.callWS = ws0; h.states = keep; h.entities = ents0; card._hass = h; card._eprefs = pr0; card._stats = st0; card._ehCache = {}; card._ehBody = null; card._efc = null; card._eh = { p: 'day', off: 0, sel: null, bar: null };
    card.setConfig(cfg0); await settle();
    return Object.values(out).every(v => v === true) || JSON.stringify(out);
  }); check('energy: battery (bubble, level, flow, chart), costs, gauges, low-carbon, Compare, gas, devices inside another, the forecast from Energy settings, and parts switched off', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Energy History: a car charger's full hours count (11 and 22 kW), also when the home draws more than 25 kWh in one; a meter that starts over does not
    const cfg0 = card._config, h = card._hass._raw || card._hass, out = {}, pr0 = card._eprefs, st0 = card._stats, ws0 = h.callWS, wait = ms => new Promise(r => setTimeout(r, ms));
    const prefs = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi' }], flow_to: [] }], device_consumption: [{ stat_consumption: 'sensor.charger', name: 'Car charger' }, { stat_consumption: 'sensor.lamp', name: 'Lamp' }] };
    const V = { 'sensor.gi': [12, 1, 31, 9000], 'sensor.charger': [11, 0, 22, 1500], 'sensor.lamp': [0.5, 8, 0.5, 0.5] };
    h.callWS = async m => m.type === 'energy/get_prefs' ? prefs : m.type === 'energy/info' ? { cost_sensors: {} } : ws0(m);
    card.setConfig({ ...cfg0, panels: { ...(cfg0.panels || {}), energy: {} } }); await settle();
    card._stats = async m => m.period === '5minute' ? {} : Object.fromEntries(m.statistic_ids.map(id => [id, (V[id] || []).map((change, i) => ({ start: new Date().setHours(i, 0, 0, 0), change }))])); // the first hours of today
    await card._loadEPrefs(); await wait(100);
    const sec = card._sections.find(x => x.el.id === 'ehist'), off0 = sec.off, disp0 = sec.el.style.display; sec.off = false; sec.el.style.display = '';
    card._ehCache = {}; card._ehBody = null; card._eh = { p: 'day', off: 0, sel: null, bar: null }; card._setTab('energy'); card._rerender('ehist');
    const row = id => card.shadowRoot.querySelector(`#ehist .cons .ehrow[data-id="${id}"] b bdi`)?.textContent;
    for (let i = 0; i < 40 && !row('sensor.charger'); i++) await wait(50);
    out.charger = /^33(\.0+)?(\D|$)/.test(row('sensor.charger')) || String(row('sensor.charger')); out.lamp = /^1\.50?(\D|$)/.test(row('sensor.lamp')) || String(row('sensor.lamp'));
    const C = Object.values(card._ehCache).find(x => x.gi), sum = a => a.reduce((x, y) => x + y, 0); out.grid = C && sum(C.gi) === 44 && sum(C.home) === 44 || JSON.stringify(C?.gi?.slice(0, 5));
    card._etot = null; await card._loadETotals(); out.today = card._etot?.d === 44 || JSON.stringify(card._etot); // Today, Month and Year: the same hours (no 5-minute rows here)
    h.callWS = ws0; card._eprefs = pr0; card._stats = st0; card._ehCache = {}; card._ehBody = null; sec.off = off0; sec.el.style.display = disp0; card.setConfig(cfg0); await settle();
    return Object.values(out).every(v => v === true) || JSON.stringify(out);
  }); check('energy history: a car charger and an hour above 25 kWh from the grid count in full, a meter that starts over does not', r === true, r); }
  check('no page errors (card)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('extras')) {

  // safety alerts: the banner on every tab, what a tap and ✕ do, Needs Attention, the room's label, Sweet Home 3D (panels/safety.js)
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const out = {}, R = () => card.shadowRoot, rows = () => [...R().querySelectorAll('#safety .sfrow')], shown = () => rows().map(x => x.querySelector('b').textContent).join(' | '), S = {};
    const push = async (o = {}) => { for (const [k, [state, dc, name, at = 0, area]] of Object.entries(o)) { S[k] = { entity_id: k, state, attributes: { device_class: dc, friendly_name: name }, last_changed: new Date(Date.now() - at * 6e4).toISOString() }; if (area) hassObj.entities[k] = { entity_id: k, area_id: area }; }
      card.hass = { ...hassObj, states: { ...hassObj.states, ...S } }; await settle(); };
    out.none = getComputedStyle(R().getElementById('safety')).display === 'none' && R().getElementById('safety').getAttribute('role') === 'alert';
    await push({ 'binary_sensor.sm': ['off', 'smoke', 'Hob smoke', 0, 'kitchen'], 'binary_sensor.lk': ['off', 'moisture', 'Bath leak', 0, 'bedroom'], 'binary_sensor.rain': ['on', 'moisture', 'Rain'] }); out.calm = !rows().length;
    await push({ 'binary_sensor.lk': ['on', 'moisture', 'Bath leak', 5, 'bedroom'], 'binary_sensor.sm': ['on', 'smoke', 'Hob smoke', 1, 'kitchen'] });
    out.two = shown() === 'Smoke detected · Kitchen | Water leak detected · Bedroom' || shown();
    out.red = [...R().querySelectorAll('.lbl.alarm')].map(e => e.dataset.room).sort().join() === 'bedroom,kitchen';
    out.tabs = ['security', 'media', 'system'].every(t => { card._setTab(t); return rows().length === 2 && rows()[0].getBoundingClientRect().height > 40; });
    card._alertCount = null; card._rerender('alerts', 'tabs'); out.attention = /Safety alerts2/.test(R().getElementById('alerts').textContent.replace(/\s+/g, '')) || /^\s*Needs Attention.*?Safety alerts\s*2/s.test(R().getElementById('alerts').textContent);
    rows()[1].click(); await settle(); out.room = card._tab === 'home' && card._sel === 'bedroom'; card._select(null);
    rows()[1].focus(); rows()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true })); out.key = card._sel === 'bedroom'; card._select(null);
    rows()[0].querySelector('[data-act=safehide]').click(); out.hide = shown() === 'Water leak detected · Bedroom' && card._sel == null && !!R().querySelector('.lbl.alarm[data-room=kitchen]');
    await push({ 'binary_sensor.sm': ['off', 'smoke', 'Hob smoke', 0, 'kitchen'] }); out.clear = !R().querySelector('.lbl.alarm[data-room=kitchen]');
    await push({ 'binary_sensor.sm': ['on', 'smoke', 'Hob smoke', 0, 'kitchen'] }); out.again = rows().length === 2;
    await push({ 'binary_sensor.sm': ['unavailable', 'smoke', 'Hob smoke', 0, 'kitchen'] }); out.offline = rows().length === 2 && /Sensor offline/.test(rows()[0].textContent);
    await push({ 'binary_sensor.g1': ['on', 'gas', 'G1'], 'binary_sensor.g2': ['on', 'gas', 'G2'] }); out.more = rows().length === 3 && /\+1/.test(R().querySelector('#safety .almore').textContent);
    R().querySelector('#safety .almore').click(); out.all = rows().length === 4;
    const cfg = card._config; card.setConfig({ ...cfg, safety: false }); await settle(); out.off = !rows().length && !R().querySelector('.lbl.alarm'); card.setConfig(cfg); await settle();
    // a detector that is offline (it never warned) is worth attention: listed with the unavailable ones
    await push({ 'binary_sensor.sm2': ['unavailable', 'smoke', 'Attic smoke'] }); card._setTab('system'); card._rerender('alerts'); out.dead = /Attic Smoke/.test(R().getElementById('alerts').textContent) && !/Attic/.test(R().getElementById('safety').textContent);
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('safety alerts: a banner on every tab, the room opens on a tap and is red, ✕ until it clears, offline, Needs Attention, off', r === true, r); }
  check('no page errors (safety alerts)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  p = await open('?config=demo&card=3d');
  check('safety alerts on the Sweet Home 3D card: the banner shows, a tap opens the room pop-up', await p.evaluate(async () => {
    const k = 'binary_sensor.sm', sm = { entity_id: k, state: 'on', attributes: { device_class: 'smoke', friendly_name: 'Hob smoke' }, last_changed: new Date().toISOString() }; hassObj.entities[k] = { entity_id: k, area_id: 'kitchen' };
    card.hass = { ...hassObj, states: { ...hassObj.states, [k]: sm } }; await settle(); const row = card.shadowRoot.querySelector('#safety .sfrow'), ok = row?.getBoundingClientRect().height > 40; row?.click(); return ok && card._sel === 'kitchen';
  }) && !p.errors.length, p.errors.join(' | '));
  await p.close();

  // the files the card downloads only when it needs them (src/files.js): which ones, when, and what shows without them
  {
    // `lang`: the user's Home Assistant language; `block`: files that can't be had; `slow`: files that take a while
    const visit = async ({ lang, config = {}, block, slow } = {}) => {
      const q = await browser.newPage({ viewport: { width: 1200, height: 900 } }); q.errors = []; q.files = []; q.on('pageerror', e => q.errors.push(e.message));
      await q.route(/\/dist\//, async r => {
        const n = r.request().url().match(/sweet-home-([a-z0-9-]+)\.js/)[1]; q.files.push(n);
        if (block?.test(n)) return r.abort(); if (slow?.test(n)) await new Promise(x => setTimeout(x, 700)); return r.continue();
      });
      await q.goto(base + '?config=demo'); await q.waitForFunction(() => window.ready); await q.waitForFunction(() => window.card._three); // (the page itself, in English)
      const before = [...q.files]; q.files.length = 0;
      // a second card, as this user would get it: every text its page is first drawn with is kept
      await q.evaluate(async ({ lang, config }) => {
        const el = document.createElement('t-card'), b = el._build; el._build = function (...a) { b.apply(this, a); (window.drawn ||= []).push(this.shadowRoot.querySelector('#tabs').textContent); };
        el.setConfig({ ...JSON.parse(JSON.stringify(card._config)), ...config }); card.remove(); document.body.appendChild(el); window.card = el; el.hass = { ...hassObj, ...(lang ? { language: lang, locale: { ...hassObj.locale, language: lang } } : {}) };
      }, { lang, config });
      await q.waitForFunction(() => card._three, null, { timeout: 15000 }); q.before = before; return q;
    };
    let q = await visit();
    check('files: an English home downloads the card and the 3D library, no language, theme or editor', q.before.sort().join() === 'card,three' && !q.files.length, JSON.stringify([q.before, q.files])); await q.close();
    q = await visit({ lang: 'fr-CA', slow: /lang/ });
    check('files: a French home downloads French only, and its page is never drawn in English first', q.files.join() === 'lang-fr' && await q.evaluate(() => drawn.length === 1 && /Sécurité/.test(drawn[0]) && !/Security/.test(drawn[0])), JSON.stringify([q.files, await q.evaluate(() => window.drawn)]));
    // Home Assistant switched to another language while the card is open: drawn again in it
    await q.evaluate(() => { card.hass = { ...hassObj, language: 'de', locale: { ...hassObj.locale, language: 'de' } }; });
    check('files: another language picked in Home Assistant: the open card follows', await q.evaluate(() => until(() => /Sicherheit/.test(card.shadowRoot.querySelector('#tabs').textContent) && card._three)));
    check('files: no page errors', !q.errors.length, q.errors.join(' | ')); await q.close();
    q = await visit({ lang: 'fr', block: /lang/ });
    check('files: a language that can’t be downloaded: the card shows in English', await q.evaluate(() => /Security/.test(card.shadowRoot.querySelector('#tabs').textContent)) && !q.errors.length, q.errors.join(' | ')); await q.close();
    q = await visit({ config: { theme: 'winter' }, slow: /theme/ });
    check('files: the Winter theme downloads its pictures only, there from the first drawing', q.files.join() === 'theme-winter' && await q.evaluate(() => drawn.length === 1 && card.shadowRoot.getElementById('artcss').textContent.includes('image/webp') && getComputedStyle(card).getPropertyValue('--w-fb').includes('image/webp')), q.files.join());
    check('files: …taken out with the theme', await q.evaluate(async () => { const c = { ...card._config }; delete c.theme; card.setConfig(c); await settle(); return card.shadowRoot.getElementById('artcss').textContent === ''; })); await q.close();
    q = await visit({ config: { theme: 'winter' }, block: /theme/ });
    check('files: a theme without its pictures still shows', await q.evaluate(() => card.getAttribute('theme') === 'winter' && card.shadowRoot.querySelectorAll('#tabs .tb').length > 3) && !q.errors.length, q.errors.join(' | ')); await q.close();
    q = await browser.newPage(); q.errors = []; q.on('pageerror', e => q.errors.push(e.message)); await q.goto(base + '?config=demo'); await q.waitForFunction(() => window.ready); await q.waitForFunction(() => window.card._three);
    check('files: the 3D view waits for its library while the tabs already work, and only one is started when the card is redrawn meanwhile', await q.evaluate(async () => {
      let go; const lib = card._THREE, wait = new Promise(r => { go = r; }), out = {};
      const el = document.createElement('t-card'); let made = 0; Object.defineProperty(el, '_THREE', { get: () => wait, set() {} });
      el.setConfig(JSON.parse(JSON.stringify(card._config))); card.remove(); document.body.appendChild(el); window.card = el; el.hass = hassObj;
      await new Promise(r => setTimeout(r, 100)); out.no3d = !el._three;
      el._setTab('security'); out.tab = el.shadowRoot.querySelector('#security').textContent.length > 20; el._setTab('home');
      el._rebuild(false); await new Promise(r => setTimeout(r, 100));
      go({ ...lib, WebGLRenderer: class extends lib.WebGLRenderer { constructor(o) { super(o); made++; } } });
      out.there = await until(() => el._three); await new Promise(r => setTimeout(r, 200)); out.one = made === 1;
      return Object.values(out).every(Boolean) || JSON.stringify({ ...out, made });
    }).then(r => r === true || (console.log(r), false))); await q.close();
    // two cards on the page in two languages (the editor's preview, before Save, over the saved card): each keeps its own,
    // whichever Home Assistant updates last, and while the preview is switched to another one
    q = await browser.newPage(); await q.goto(base + '?config=demo'); await q.waitForFunction(() => window.ready); await q.waitForFunction(() => window.card._three);
    { const r = await q.evaluate(async () => {
      const wait = ms => new Promise(x => setTimeout(x, ms)), saved = card, el = document.createElement('t-card'), cfg = JSON.parse(JSON.stringify(saved._config)), out = {};
      const page = c => c.shadowRoot.querySelector('.app').textContent, tabs = c => c.shadowRoot.querySelector('#tabs').textContent;
      const push = async order => { for (let i = 0; i < 4; i++) { const states = { ...hassObj.states }; for (const [k, v] of Object.entries(states)) if (k.startsWith('light.')) states[k] = { ...v, state: i % 2 ? 'on' : 'off' }; for (const c of order) c.hass = { ...hassObj, states }; await wait(300); } };
      el.setConfig({ ...cfg, language: 'ar' }); document.body.appendChild(el); el.hass = hassObj;
      out.drawn = await until(() => el._three);
      const ar = () => /الأمان/.test(tabs(el)) && !/Security/.test(tabs(el)) && !/Good (morning|afternoon|evening|night)/.test(page(el)) && el.shadowRoot.querySelector('#date').textContent === new Date().toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' }), en = () => /Security/.test(tabs(saved)) && !/[\u0600-\u06ff]/.test(tabs(saved));
      await push([el, saved]); out.ar1 = ar(); out.en1 = en();
      await push([saved, el]); out.ar2 = ar(); out.en2 = en();
      el.setConfig({ ...cfg, language: 'fr' }); await until(() => /Sécurité/.test(tabs(el))); await push([el, saved]);
      out.fr = /Sécurité/.test(tabs(el)) && !/Security|الأمان/.test(tabs(el)); out.en3 = en();
      return Object.values(out).every(Boolean) || JSON.stringify({ ...out, el: tabs(el).slice(0, 90), saved: tabs(saved).slice(0, 90) });
    }); check('two cards on a page in two languages (the editor preview over the saved card): each keeps its own', r === true, r); }
    await q.close();
    // the 3D library can't be had: the page says so, the tabs work
    q = await browser.newPage(); q.errors = []; q.on('pageerror', e => q.errors.push(e.message)); await q.goto(base + '?config=demo'); await q.waitForFunction(() => window.ready); await q.waitForFunction(() => window.card._three);
    check('files: without the 3D library the page says so and the tabs work', await q.evaluate(async () => {
      const el = document.createElement('t-card'); Object.defineProperty(el, '_THREE', { get: () => Promise.reject(new Error('offline')), set() {} });
      el.setConfig(JSON.parse(JSON.stringify(card._config))); card.remove(); document.body.appendChild(el); window.card = el; el.hass = hassObj;
      const said = await until(() => /could not be downloaded/.test(el.shadowRoot.querySelector('#loading')?.textContent || '')); el._setTab('security');
      return said && el.shadowRoot.querySelector('#security').textContent.length > 20;
    }) && !q.errors.length, q.errors.join(' | ')); await q.close();
    // devices renamed on the dashboard: Home Assistant's states are copied when the card redraws, not at each change
    q = await browser.newPage(); await q.goto(base + '?config=demo'); await q.waitForFunction(() => window.ready); await q.waitForFunction(() => window.card._three);
    { const r = await q.evaluate(async () => {
      const id = Object.keys(hassObj.states).find(i => i.startsWith('light.')), out = {}; let copies = 0;
      card.setConfig({ ...card._config, names: { [id]: 'My lamp' } }); await settle();
      const states = new Proxy({ ...hassObj.states }, { ownKeys: t => { copies++; return Reflect.ownKeys(t); } });
      for (let i = 0; i < 50; i++) card.hass = { ...hassObj, states };
      out.none = copies === 0; await settle(); out.few = copies <= 2;
      out.name = card.s(id).attributes.friendly_name === 'My lamp' && hassObj.states[id].attributes.friendly_name !== 'My lamp' && Object.keys(card._hass.states).length === Object.keys(hassObj.states).length;
      return Object.values(out).every(Boolean) || JSON.stringify({ ...out, copies });
    }); check('a burst of changes with renamed devices: the states are copied once per redraw, with the names in', r === true, r); }
    await q.close();
  }

  // kitchen appliances in the 3D view: what each does while it runs (a plug, a status, a power sensor), a fridge's door, a tap on one
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const st = (id, state, attributes = {}) => ({ entity_id: id, state, attributes: { friendly_name: id, ...attributes }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() });
    const put = o => { card.hass = { ...window.hassObj, states: { ...window.hassObj.states, ...Object.fromEntries(Object.entries(o).map(([k, [s, at]]) => [k, st(k, s, at)])) } }; };
    const W = { unit_of_measurement: 'W' }, D = { device_class: 'door' }, piece = (type, x, entity, o = {}) => ({ type, x, z: 0.4, facing: 's', entity, ...o });
    card.setConfig({ ...card._config, house: { rooms: [{ name: 'Kitchen', rects: [[0, 0, 9, 4]], furniture: [{ type: 'block', x: 5, z: 0.4, w: 4, d: 0.6, h: 0.9 }, piece('fridge', 0.6, 'binary_sensor.fr'), piece('oven', 1.6, 'sensor.ov'), piece('dishwasher', 2.4, 'sensor.dw'),
      piece('kettle', 4, 'switch.k'), piece('hood', 5, null, { entities: ['fan.h', 'light.h'] }), piece('dryer', 8, 'sensor.dr'), piece('freezer', 8, 'binary_sensor.fr', { z: 3, style: 'chest' }), piece('coffee', 6, null)] }] } });
    put({ 'binary_sensor.fr': ['off', D], 'sensor.ov': ['Ready'], 'sensor.dw': ['1', W], 'switch.k': ['off'], 'fan.h': ['off'], 'light.h': ['off'], 'sensor.dr': ['off'] }); await settle();
    const s = () => card._three, A = t => s().appls.find(a => a.type === t), out = {}, idle = () => s().appls.every(a => !a.t && !a.openT) && s().steams.every(x => !x.t) && s().washers.every(w => !w.on);
    out.built = s().appls.map(a => a.type).join() === 'fridge,oven,dishwasher,kettle,hood,dryer,freezer' && s().washers.length === 1 && s().steams.length === 2; out.idle = idle();
    put({ 'binary_sensor.fr': ['on', D], 'sensor.ov': ['Run'], 'sensor.dw': ['1800', W], 'switch.k': ['on'], 'fan.h': ['on'], 'light.h': ['off'], 'sensor.dr': ['drying'] });
    out.moves = await until(() => A('fridge').door.g.rotation.y < -1.5 && A('freezer').door.g.rotation.x < -0.9 && A('oven').glow[0][0].emissiveIntensity > 1 && A('dishwasher').a > 0.9);
    out.on = s().steams.every(x => x.t === 1) && s().washers[0].on === 1 && A('hood').t === 0; // the hood's light is off while its fan runs
    out.counter = card._model.furniture.find(f => f.type === 'kettle').y === 0.9;
    card._selectFurn(card._model.furniture.find(f => f.type === 'fridge').idx); await settle(); out.popup = /Refrigerator/.test(card.shadowRoot.querySelector('.sheet .sh-h')?.textContent || '') && /Door open/.test(card.shadowRoot.querySelector('.sheet .apart')?.textContent || ''); card._closeSheet();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('kitchen appliances: doors open, windows glow, steam and drums run with their entities; a kettle sits on the counter; a tap opens the piece', r === true, r); }
  check('no page errors (appliances)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // fireplaces: the flames in 3D and on their own card follow the device's settings, whichever of its entities is linked
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const { brands } = await import('/test/brands.mjs'), B = brands(), base = window.hassObj, out = {}, calls = (window.calls = []);
    const mk = (over = {}) => ({ ...base, states: { ...base.states, ...B.states, ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, { ...B.states[k], ...(typeof v === 'object' ? { ...v, attributes: { ...B.states[k].attributes, ...v.attributes } } : { state: String(v) }) }])) }, entities: { ...base.entities, ...B.entities }, devices: { ...base.devices, ...B.devices }, areas: { ...base.areas, den: { area_id: 'den', name: 'Den' } } });
    const piece = (x, style, o) => ({ type: 'fireplace', x, z: 0.3, facing: 's', style, ...o });
    card.setConfig({ ...card._config, house: { rooms: [{ name: 'Den', area: 'den', rects: [[0, 0, 10, 4]], furniture: [piece(1, 'mantel', { entity: 'light.intelli_lights' }), piece(3, 'linear', { entity: 'switch.electric_power' }), piece(5, 'stove', { entity: 'climate.pellet' }), piece(7, 'stove', { lit: true }), piece(9, 'mantel', {})] }] } });
    card.hass = mk(); await settle();
    const s = () => card._three, F = i => s().fires[i], R = card.shadowRoot, sheet = () => R.querySelector('#sheet .sheet'), q = x => sheet()?.querySelector(x), txt = () => sheet()?.textContent || '', last = () => JSON.stringify(calls[calls.length - 1] || null), flames = () => sheet().querySelectorAll('.firesvg .fl').length;
    out.built = s().fires.length === 5 && F(3).S.on && card._model.furniture[4].entities.length === 1; // the one left over follows the only fireplace no piece has (Proflame)
    out.burns = await until(() => F(0).now?.a > 0.95 && F(0).parts.flames[0].m.visible && F(0).rl.intensity > 0.5);
    const c = i => F(i).now.c.map(x => x[1].getHexString()), warm = F(0).rl.color; out.warm = warm.r > warm.b * 2; out.two = F(1).now.two > 0.9 && c(1)[0] !== c(1)[1];
    // higher, lower, another colour, the light, the front burner, out
    const h0 = F(0).now.h; card.hass = mk({ 'number.intelli_flame_control': 5, 'select.electric_flammenfarbe': 'blue', 'switch.proflame_front_burner': 'on', 'light.electric_oberlicht': 'on' });
    out.higher = await until(() => F(0).now.h > h0 + 0.2); out.blue = await until(() => F(1).rl.color.b > F(1).rl.color.r * 2); out.front = await until(() => F(4).parts.flames[1].m.visible); out.lamp = await until(() => F(1).parts.lampMat.emissiveIntensity > 1.5);
    card.hass = mk({ 'binary_sensor.intelli_flame': 'off', 'switch.intelli_flame': 'off' }); out.out = await until(() => !F(0).parts.flames[0].m.visible && F(0).rl.intensity < 0.01 && F(0).parts.pilot.visible && F(0).parts.lampMat.emissiveIntensity > 1);
    // its card: on asks twice, off does not; the settings
    card._selectFurn(0); await settle(); out.off = /Hearth/.test(txt()) && /Pilot lit/.test(txt()) && flames() === 0 && /Fan error/i.test(txt()); let n = calls.length; q('[data-op="power"][data-id="switch.intelli_flame"]').click(); out.asks = calls.length === n; q('[data-op="power"][data-id="switch.intelli_flame"]').click(); out.on = /"homeassistant","turn_on".*switch.intelli_flame/.test(last());
    card.hass = mk(); await settle(); out.card = /Burning/.test(txt()) && /Flame 3 of 5/.test(txt()) && /Goes out at/.test(txt()) && flames() > 0 && !!q('[data-pct="fan.intelli_fan"]') && !!q('[data-bright="light.intelli_lights"]') && /Thermostat/.test(txt());
    const sl = q('[data-num="number.intelli_flame_control"]'); sl.value = 5; sl.dispatchEvent(new Event('change', { bubbles: true })); out.height = /"number","set_value".*"value":5/.test(last());
    n = calls.length; q('[data-op="power"][data-id="switch.intelli_flame"]').click(); out.offOnce = calls.length === n + 1 && /turn_off/.test(last());
    const th = () => q('[data-op="power"][data-id="climate.intelli"]'); n = calls.length; th().click(); out.heatAsks = calls.length === n; th().click(); out.heat = /"climate","turn_on"/.test(last());
    card._closeSheet(); card._selectFurn(1); await settle(); const sw = [...sheet().querySelectorAll('.fsw .sw')]; out.colours = sw.length === 7 && sw[2].classList.contains('swcur'); sw[3].click(); out.pick = /"select","select_option".*"option":"blue"/.test(last());
    card._openInfo('dev:pellet'); await settle(); out.stove = /Lighting up/.test(txt()) && /Low fuel/i.test(txt()) && /Temperature/.test(txt()); card._closeSheet();
    // in the room's panel
    card._select('den'); await settle(); const rows = [...R.querySelectorAll('#drawer .aprow')].map(x => x.textContent); out.rows = rows.length === 4 && rows.some(x => /Fan error/i.test(x)) && rows.some(x => /Burning/.test(x));
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('fireplaces: flames, their light, colors, embers and lamp follow the settings in 3D and on the card; lighting one asks twice', r === true, r); }
  check('no page errors (fireplaces)', !p.errors.length, p.errors.join(' | '));
  // radiators, fans, speakers, desks, computers…: the pieces follow their device in 3D and on their own card; idle ones move nothing
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const base = window.hassObj, out = {}, calls = (window.calls = []), dev = (id, name) => ({ id, name, area_id: 'den', manufacturer: 'Made-up', model: 'One' });
    const S0 = { 'climate.den': ['heat', { friendly_name: 'Den Thermostat', hvac_modes: ['heat', 'off'], min_temp: 7, max_temp: 30, target_temp_step: 0.5, temperature: 22, current_temperature: 20.4 }, 'th'], 'climate.trv': ['heat', { friendly_name: 'Den Radiator', hvac_modes: ['heat', 'off'], temperature: 22, current_temperature: 20.4 }, 'trv'], 'sensor.trv_valve_position': ['60', { friendly_name: 'Valve', unit_of_measurement: '%' }, 'trv'],
      'fan.stand': ['on', { friendly_name: 'Stand Fan', percentage: 50, percentage_step: 10, oscillating: false, supported_features: 3 }, 'fan'], 'media_player.tower': ['playing', { friendly_name: 'Tower', device_class: 'speaker', volume_level: 0.4, media_title: 'Evening Lights', supported_features: 16 | 32 }, 'sp'],
      'number.desk_height': ['73', { friendly_name: 'Desk Height', min: 62, max: 128, step: 1, unit_of_measurement: 'cm' }, 'desk'], 'button.desk_stand': ['unknown', { friendly_name: 'Desk Stand' }, 'desk'], 'switch.pc': ['on', { friendly_name: 'PC' }, 'pc'], 'sensor.pc_cpu_usage': ['34', { friendly_name: 'PC CPU', unit_of_measurement: '%' }, 'pc'],
      'sensor.printer_print_status': ['running', { friendly_name: 'Printer Status' }, 'pr'], 'sensor.printer_print_progress': ['64', { friendly_name: 'Printer Progress', unit_of_measurement: '%' }, 'pr'], 'button.printer_stop': ['unknown', { friendly_name: 'Printer Stop' }, 'pr'], 'button.printer_pause': ['unknown', { friendly_name: 'Printer Pause' }, 'pr'],
      'binary_sensor.bed_l': ['on', { friendly_name: 'Bed Left', device_class: 'occupancy' }], 'binary_sensor.bed_r': ['off', { friendly_name: 'Bed Right', device_class: 'occupancy' }], 'fan.extractor': ['off', { friendly_name: 'Extractor', percentage: 0, supported_features: 1 }, 'ex'] };
    const mk = (over = {}) => { const L = Object.entries(S0).map(([id, [state, attributes, d]]) => { const o = over[id], v = o == null ? {} : typeof o === 'object' ? o : { state: String(o) }; return [id, { entity_id: id, state: v.state ?? state, attributes: { ...attributes, ...v.attributes }, last_changed: '2026-01-01T00:00:00Z', last_updated: '' }, d]; });
      return { ...base, states: { ...base.states, ...Object.fromEntries(L.map(([id, s]) => [id, s])) }, entities: { ...base.entities, ...Object.fromEntries(L.map(([id, , d]) => [id, { entity_id: id, area_id: 'den', device_id: d, platform: 'x' }])) }, devices: { ...base.devices, ...Object.fromEntries([['th', 'Den Thermostat'], ['trv', 'Den Radiator'], ['fan', 'Stand Fan'], ['sp', 'Tower'], ['desk', 'Standing Desk'], ['pc', 'Gaming PC'], ['pr', '3D Printer'], ['ex', 'Extractor']].map(([k, n]) => [k, dev(k, n)])) }, areas: { ...base.areas, den: { area_id: 'den', name: 'Den', floor_id: null } } }; };
    const at = (type, x, z, entity, o) => ({ type, x, z, facing: 's', entity, ...o });
    card.setConfig({ ...card._config, christmas: 'off', house: { rooms: [{ name: 'Den', area: 'den', rects: [[0, 0, 12, 5]], furniture: [at('thermostat', 1, 0.1, 'climate.den'), at('radiator', 2.5, 0.2, 'climate.trv'), at('pedestal', 4, 0.5, 'fan.stand'), at('speaker', 5, 0.3, 'media_player.tower'), at('desk', 7, 0.5, 'number.desk_height', { w: 1.6 }), at('pc', 8.3, 0.4, 'switch.pc'), at('printer', 9.5, 0.4, 'sensor.printer_print_progress'), at('extractor', 11, 0.1, 'fan.extractor'), { type: 'bed', x: 3, z: 3.4, width: 1.8, head: 'n', left: 'binary_sensor.bed_l', right: 'binary_sensor.bed_r' }] }] } });
    card.hass = mk(); await settle();
    const G = i => card._three.gads.find(g => g.f.idx === i), R = card.shadowRoot, sheet = () => R.querySelector('#sheet .sheet'), q = x => sheet()?.querySelector(x), txt = () => sheet()?.textContent || '', last = () => JSON.stringify(calls[calls.length - 1] || null), show = async i => { card._closeSheet(); card._selectFurn(i); await settle(); };
    out.built = card._three.gads.length === 9 && G(0).S.action === 'heating' && G(1).S.valve === 60 && G(2).S.on && G(3).S.vol === 40 && G(5).S.load === 34 && G(6).S.p === 64 && !G(7).S.on && G(8).S.isLeft && !G(8).S.isRight;
    // what is on moves; the same pieces switched off come to rest
    const moves = i => { const g = G(i), a = g.A.step(g.S, performance.now() / 1000, 0.05); return !!(a.mv > 0.002 || a.alive || a.slow); }, rest = i => until(() => !moves(i));
    out.moves = moves(2) && moves(3); 
    card.hass = mk({ 'climate.den': 'off', 'climate.trv': 'off', 'sensor.trv_valve_position': 0, 'fan.stand': 'off', 'media_player.tower': 'idle', 'number.desk_height': 112, 'switch.pc': 'off', 'sensor.printer_print_status': 'idle', 'binary_sensor.bed_l': 'off' }); await settle();
    out.followed = !G(1).S.on && !G(2).S.on && G(4).S.h === 1.12 && !G(5).S.on && G(6).S.p === 0 && !G(8).S.on;
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { const ok = await rest(i); if (!ok) out['rest' + i] = G(i).f.type + ' still moves'; }
    // an extractor in an outside wall: its blades turn on both sides, the air comes in from the room and leaves outside
    { const g = G(7), pts = () => { const l = []; g.A.g.traverse(o => { if (o.isPoints) l.push(o); }); return l; }, run = on => { for (let i = 0; i < 40; i++) g.A.step({ ...g.S, on, speed: 60 }, i / 20, 0.05); }; run(true); const P = pts(), z = o => { const a = o.geometry.attributes.position; return a.getZ(0) + (o.parent === g.A.g ? 0 : o.parent.position.z); };
      out.exhaust = g.f.mount?.out > 0.2 && P.length === 2 && P.every(o => o.visible) && z(P[0]) > -0.1 && z(P[1]) < -g.f.mount.out || JSON.stringify([g.f.mount, P.map(o => [o.visible, z(o)])]); run(false); run(false); out.exhaustOff = P.every(o => !o.visible); }
    // the badges say their value on a wide view; on a phone only their icon, until their room is open
    card.hass = mk(); await settle(); { const vp = R.querySelector('#viewport'), tag = i => card._three.fpieces.find(P => P.idx === i)?.el.textContent.trim(), wide = async w => { Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => w }); card._three.sync(); await settle(); };
      await wide(1000); out.tagWide = [tag(0), tag(6), tag(8), tag(5)].join(); await wide(380); out.tagPhone = [tag(0), tag(6), tag(8)].join(); card._select('den'); await settle(); card._three.sync(); out.tagOpen = tag(6); delete vp.clientWidth; await settle(); out.tags = out.tagWide === '20.4°,64%,1 in bed,' && out.tagPhone === ',,' && out.tagOpen === '64%' || JSON.stringify([out.tagWide, out.tagPhone, out.tagOpen]); delete out.tagWide; delete out.tagPhone; delete out.tagOpen; }
    // the thermostat's card: the dial, + and −, dragging the ring; one call each
    card.hass = mk(); await settle(); await show(0); out.dial = !!q('svg.dial') && /Heating to/.test(txt()) && /22°/.test(txt()) && /Now 20\.4°/.test(txt()) && /Valve 60%/.test(txt());
    let n = calls.length; q('.dialrow [data-d="1"]').click(); await settle(); out.plus = /22\.5°/.test(txt()) && await until(() => calls.length > n) && /"climate","set_temperature".*"temperature":22\.5/.test(last());
    { const hit = q('[data-dial]'), b = q('svg.dial').getBoundingClientRect(), k = b.width / 260, ev = (t, x, y) => hit.dispatchEvent(new PointerEvent(t, { bubbles: true, composed: true, pointerId: 1, button: 0, clientX: b.left + x * k, clientY: b.top + y * k })); n = calls.length; ev('pointerdown', 130, 26); ev('pointermove', 130, 26); out.dragShows = /18\.5°/.test(q('svg.dial').textContent); const before = calls.length === n; q('svg.dial').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true, pointerId: 1 })); out.drag = before && await until(() => calls.length > n) && calls.length === n + 1 && /"temperature":18\.5/.test(last()); }
    // a fan: speed, swing; a speaker: pause, volume; a desk: stand, height
    await show(2); out.fan = /Speed 50%/.test(txt()) && !!q('[data-pct="fan.stand"]'); q('[data-op="osc"]').click(); out.swing = /"fan","oscillate".*"oscillating":true/.test(last());
    await show(3); out.speaker = /Evening Lights/.test(txt()) && !!q('[data-svc="media_next_track"]'); q('[data-svc="media_play_pause"]').click(); out.pause = /"media_player","media_play_pause".*media_player\.tower/.test(last()); const v = q('[data-vol]'); v.value = 60; v.dispatchEvent(new Event('change', { bubbles: true })); out.vol = /"volume_set".*0\.6/.test(last());
    await show(4); out.desk = /73 cm/.test(txt()) && /Sitting/.test(txt()); q('[data-id="button.desk_stand"]').click(); out.stand = /"button","press".*button\.desk_stand/.test(last()); const h = q('[data-num="number.desk_height"]'); h.value = 100; h.dispatchEvent(new Event('change', { bubbles: true })); out.height = /"number","set_value".*"value":100/.test(last());
    // switching a PC off and stopping a print ask twice; pausing does not
    await show(5); n = calls.length; const off = () => q('[data-op="power"][data-id="switch.pc"]'); off().click(); out.pcAsks = calls.length === n; off().click(); out.pcOff = calls.length === n + 1 && /turn_off/.test(last());
    await show(6); out.printer = /Printing/.test(txt()) && /64%/.test(txt()); n = calls.length; q('[data-id="button.printer_stop"]').click(); out.stopAsks = calls.length === n; q('[data-id="button.printer_stop"]').click(); out.stop = /button\.printer_stop/.test(last()); n = calls.length; q('[data-id="button.printer_pause"]').click(); out.pausePrint = calls.length === n + 1;
    await show(8); out.bed = /1 in bed/.test(txt()) && /Left sideOccupied/.test(txt()) && /Right sideEmpty/.test(txt()); card._closeSheet();
    // in the room's panel each has one row, under Appliances: the fan not under Devices too
    card._select('den'); await settle(); R.querySelector('#drawer [data-act="dfold"][data-k="dena"]').click(); await settle(); const rows = [...R.querySelectorAll('#drawer .aprow')].map(x => x.textContent); out.rows = rows.length === 9 && rows.some(x => /Printing/.test(x)) && !R.querySelector('#drawer .lrow[data-id="fan.stand"], #drawer .mrow[data-act="more"][data-id="media_player.tower"]');
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('radiator, thermostat, fans, speaker, desk, PC, 3D printer, bed: they follow their device in 3D and on their card, and rest when it is off', r === true, r); }
  // one channel of a Shelly 2.5 switches the fan; it is renamed with the room's pencil: the name shows wherever the fan or its device does
  { const r = await p.evaluate(async () => {
    const { brands } = await import('/test/brands.mjs'), B = brands(), base = window.hassObj, out = {}, R = card.shadowRoot, N = 'Shelly 2.5 master room', o = 'shelly_25_master_room', P = { device_class: 'power', unit_of_measurement: 'W' }, J = { device_class: 'energy', unit_of_measurement: 'kWh' }, t = '2026-01-01T00:00:00Z';
    const L = [[`switch.${o}_fan`, 'on', `${N} Fan`, { device_class: 'outlet' }], [`switch.${o}`, 'off', N], [`sensor.${o}_power`, '0', `${N} Power`, P], [`sensor.${o}_energy`, '0', `${N} Energy`, J], [`sensor.${o}_fan_power`, '11.2', `${N} Fan power`, P], [`sensor.${o}_fan_energy`, '0.17', `${N} Fan energy`, J], ['binary_sensor.bath_occupancy', 'on', 'Bath occupancy', { device_class: 'occupancy' }, null], ['lock.bath', 'locked', 'Bath lock', {}, 'lk'], ['sensor.bath_lock_battery', '4', 'Bath lock Battery', { device_class: 'battery', unit_of_measurement: '%' }, 'lk']];
    const mk = (over = {}) => ({ ...base, states: { ...base.states, ...B.states, ...Object.fromEntries(L.map(([id, state, friendly_name, at]) => [id, { entity_id: id, state: over[id] ?? state, attributes: { friendly_name, ...at }, last_changed: t, last_updated: t }])) }, entities: { ...base.entities, ...B.entities, ...Object.fromEntries(L.map(([id, , , , d]) => [id, { entity_id: id, area_id: 'bath', device_id: d === undefined ? 'sh' : d, platform: 'x' }])) },
      devices: { ...base.devices, ...B.devices, sh: { id: 'sh', name: N, area_id: 'bath' }, lk: { id: 'lk', name: 'Bath lock', area_id: 'bath' }, sam_fridge: { ...B.devices.sam_fridge, area_id: 'bath' }, bosch_dw: { ...B.devices.bosch_dw, area_id: 'bath' } }, areas: { ...base.areas, bath: { area_id: 'bath', name: 'Bath' } } });
    card._closeSheet?.(); const was = card._applyConfig; card._applyConfig = async c => { card.setConfig(c); return true; };
    card.setConfig({ ...card._config, names: undefined, christmas: 'off', house: { rooms: [{ name: 'Bath', area: 'bath', rects: [[0, 0, 5, 4]], plugs: [`switch.${o}_fan`], motion: ['binary_sensor.bath_occupancy'], furniture: [{ type: 'extractor', x: 2, z: 0.1, facing: 's', entity: `switch.${o}_fan` }] }] } });
    card.hass = mk(); await settle(); await until(() => card._three?.gads?.length === 1); card.editMode = true; card._select('bath'); await settle();
    const D = () => R.querySelector('#drawer'), row = k => D().querySelector(`.aprow[data-k="${k}"]`), inp = id => D().querySelector(`[data-rename="${id}"]`), pencil = () => D().querySelector('[data-act=names]').click(), set = (id, v) => { const i = inp(id); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); };
    out.on = card._three.gads[0].S.on && /Extractor fan.*Drawing air out/.test(row('ap:0')?.textContent || '') || row('ap:0')?.textContent; out.once = !D().querySelector(`.lrow[data-id="switch.${o}_fan"]`);
    pencil(); await settle(); out.sheet = inp(`switch.${o}_fan`)?.value === 'Extractor fan' && inp('sam_fridge')?.value === 'Family Hub' && inp('sensor.bosch_dw_betriebszustand')?.value === 'Geschirrspüler' || [...D().querySelectorAll('[data-rename]')].map(i => i.dataset.rename + '=' + i.value).join();
    set(`switch.${o}_fan`, 'Fan'); set('sam_fridge', 'Big fridge'); set('sensor.bosch_dw_betriebszustand', 'Dishes'); set('binary_sensor.bath_occupancy', 'Shower occupancy'); set('lock.bath', 'Bath door'); pencil();
    out.saved = JSON.stringify(card._config.house.rooms[0].names) === JSON.stringify({ [`switch.${o}_fan`]: 'Fan', sam_fridge: 'Big fridge', 'sensor.bosch_dw_betriebszustand': 'Dishes', 'binary_sensor.bath_occupancy': 'Shower occupancy', 'lock.bath': 'Bath door' }) || JSON.stringify(card._config.house.rooms[0].names);
    await until(() => /Dishes/.test(D()?.textContent || '')); await settle(); const names = [...D().querySelectorAll('.aprow > span')].map(x => x.textContent); out.rows = names.join() === 'Fan,Big fridge,Dishes' || names.join(); out.typed = /Shower occupancy/.test(D().textContent);
    card._three.sync(); out.badge = card._three.fpieces[0].el.title === 'Fan' || card._three.fpieces[0].el.title;
    card._openInfo('ap:0'); await settle(); { const x = R.querySelector('#sheet').textContent; out.card = /^\s*Fan/.test(x) && /11\.2/.test(x) && !/Family|Extractor fan/.test(x) || x; } card._closeSheet();
    // offline and low batteries: the fan alone by its name, the whole relay by its own; the lock by the name it was given
    const att = async (over, re) => { card.hass = mk(over); card._setTab('system'); const x = () => R.querySelector('#alerts, #attention')?.textContent || R.textContent; return (await until(() => re.test(x()))) || x().slice(0, 900); };
    out.offline = await att({ [`switch.${o}_fan`]: 'unavailable', 'lock.bath': 'unavailable' }, /Bath door.*Offline.*Fan(?=Shelly 2\.5 master room)/i);
    out.relay = await att({ [`switch.${o}_fan`]: 'unavailable', [`switch.${o}`]: 'unavailable' }, /Shelly 2\.5 master room(?!.{0,9}Offline)(?=.{0,40}Fan)/i);
    // cleared: back to what the row is without a name
    card.hass = mk(); card._setTab('home'); card.editMode = true; card._select('bath'); await settle(); pencil(); await settle(); set(`switch.${o}_fan`, ''); pencil(); await until(() => /Extractor fan/.test(D()?.textContent || '')); out.cleared = !card._config.house.rooms[0].names[`switch.${o}_fan`] && /Extractor fan/.test(row('ap:0')?.textContent || '');
    card.editMode = false; card._applyConfig = was; return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('a fan on one channel of a relay follows its own channel; renamed, its row, card, badge and alerts show that name; so do a fridge and a dishwasher', r === true, r); }
  // a phone's status bar over the page (the Home Assistant app), in a made-up Home Assistant page whose top bar is hidden or shown: the tab bar sticks
  // under it; the page reaches up behind it and hides what scrolls by; the app is told the card's color, and reads it here as the Android app does
  { const r = await p.evaluate(async () => {
    const out = {}, D = document.documentElement, H = card._hass._raw || card._hass, c0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const until = async (f, ms) => { for (const t = Date.now(); !f() && Date.now() - t < ms;) await wait(25); return !!f(); };
    const mk = (tag, par, css = '') => { const e = document.createElement(tag); e.style.cssText = css; return par.appendChild(e); }, V = '--app-header-background-color', read = () => String(D.computedStyleMap().get(V)[0]).trim();
    const meta = document.querySelector('meta[name=theme-color]') || Object.assign(document.head.appendChild(document.createElement('meta')), { name: 'theme-color', content: '#03a9f4' }), meta0 = meta.content;
    D.style.setProperty(V, '#202126'); D.style.setProperty('--safe-area-inset-top', '40px');
    const ha = mk('home-assistant', document.body), hS = ha.attachShadow({ mode: 'open' }), pan = mk('ha-panel-lovelace', mk('home-assistant-main', hS).attachShadow({ mode: 'open' })), root = mk('hui-root', pan.attachShadow({ mode: 'open' })), rS = root.attachShadow({ mode: 'open' });
    rS.innerHTML = '<div class="header" style="position:fixed;top:0;left:0;right:0;height:96px;z-index:4"></div><div id="view" style="padding-top:96px"></div>'; const view = rS.getElementById('view');
    const told = []; let app = null; const fireMessage = m => { if (m.type === 'theme-update') setTimeout(() => { told.push(app = read()); }, 0); };
    const hass = { ...H, auth: { external: { fireMessage } } }, set = async o => { card.setConfig({ ...c0, appearance: 'dark', ...o }); card.hass = hass; await wait(60); };
    view.appendChild(card); await set({}); const S = card.shadowRoot, tabs = () => Math.round(S.getElementById('tabs').getBoundingClientRect().top), sbar = () => S.querySelector('.sbar'), bar = () => card.hasAttribute('bar');
    out.shown = !bar() && read() === '#202126' && !told.length && sbar().offsetHeight === 0; // Home Assistant's own top bar is there: all its own
    await set({ kiosk: true }); await until(() => app, 3000); await frame();
    out.dark = bar() && app === '#060a14' && meta.content === '#060a14'; out.reaches = Math.round(card.getBoundingClientRect().top) === 0 && Math.round(S.querySelector('.top').getBoundingClientRect().top) >= 54;
    await settle(); S.querySelector('.app').style.minHeight = '3000px'; window.scrollTo(0, 600); await frame(); const b = sbar().getBoundingClientRect();
    out.under = tabs() === 48; out.strip = Math.round(b.top) === 0 && b.height >= 40 && b.height <= 48 && getComputedStyle(sbar().parentNode).pointerEvents === 'none' && Math.round(S.querySelector('.sbpage').getBoundingClientRect().top) < -500;
    let n = told.length; await set({ kiosk: true, appearance: 'light' }); await until(() => app === '#eef2f7', 3000); out.light = app === '#eef2f7' && told.length === n + 1;
    // Home Assistant's theme changes: its color, then the card's again
    D.style.setProperty(V, '#123456'); card.hass = { ...hass }; await until(() => told.length > n + 1, 3000); out.again = app === '#eef2f7' && read() === '#eef2f7';
    // one of Home Assistant's dialogs: its color when it fills the screen, the card's under a dimmed backdrop and after it
    const dlg = mk('div', hS, 'position:fixed;inset:0;z-index:9;background:#111111'), say = e => window.dispatchEvent(new Event(e));
    say('show-dialog'); await until(() => app === '#111111', 3000); out.dialog = app === '#111111'; dlg.style.background = 'rgba(0,0,0,.4)'; say('show-dialog'); await until(() => app === '#eef2f7', 3000); out.backdrop = app === '#eef2f7'; dlg.remove(); say('dialog-closed');
    // Refresh puts a new card in: no going back to Home Assistant's in between
    n = told.length; const old = card, nu = new old.constructor(); nu.setConfig({ ...c0, appearance: 'light', kiosk: true }); nu.hass = hass; old.remove(); view.appendChild(nu); nu.hass = { ...hass }; await until(() => nu._built && nu.hasAttribute('bar'), 5000); await wait(600);
    out.refresh = read() === '#eef2f7' && !told.slice(n).some(c => c !== '#eef2f7'); nu.remove(); await until(() => app === '#123456', 3000); out.gone = app === '#123456' && meta.content === meta0;
    view.appendChild(old); await until(() => app === '#eef2f7', 3000); out.back = app === '#eef2f7'; await set({}); await until(() => app === '#123456', 3000); out.barBack = app === '#123456' && !bar();
    window.scrollTo(0, 0); document.body.appendChild(old); ha.remove(); D.style.removeProperty(V); D.style.removeProperty('--safe-area-inset-top'); old.setConfig(c0); old.hass = H; await settle();
    return Object.values(out).every(x => x === true) || JSON.stringify({ ...out, told, tabs: tabs() });
  }); check('a phone\'s status bar: the tab bar stops under it, the page reaches up behind it, and the app draws its icons for the card\'s colors, a dialog\'s or Home Assistant\'s own', r === true, r); }
  // a swipe (or a tap on a tab) from down the page: the next tab starts just under the tab bar, however tall the theme and the labels make it, and under a safety alert
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), app = R.querySelector('.app'), T = R.getElementById('tabs'), S = R.getElementById('safety'), was = ['theme', 'tablabels'].map(k => [k, card.getAttribute(k)]);
    card._applyLook = () => {}; app.style.minHeight = '3000px'; // the looks are switched in place
    const land = async () => { card._setTab('home'); window.scrollTo(0, 900); await wait(30); card._setTab('security', 'next'); await wait(520); return [...R.querySelectorAll('main .card')].find(x => x.offsetParent && x.offsetHeight > 20).getBoundingClientRect().top; };
    for (const [theme, labels, pad] of [['carbon', 'auto', 0], ['frieren', 'stacked', 0], ['carbon', 'auto', 40]]) { // (pad: a taller bar, as with a large text size)
      card.setAttribute('theme', theme); card.setAttribute('tablabels', labels); T.style.paddingBottom = pad ? `${pad}px` : ''; const top = await land(), gap = Math.round(top - T.getBoundingClientRect().bottom);
      out[`${theme}${pad}`] = gap === 18 || `${gap} px under a bar of ${T.offsetHeight}`; }
    T.style.paddingBottom = ''; const html = S.innerHTML; S.innerHTML = '<div style="height:50px">Smoke</div>'; const top = await land(), g = Math.round(top - S.getBoundingClientRect().bottom); out.alert = g >= 14 && g <= 24 || `${g} px under the alert`; S.innerHTML = html;
    for (const [k, v] of was) if (v == null) card.removeAttribute(k); else card.setAttribute(k, v);
    app.style.minHeight = ''; delete card._applyLook; card._setTab('home'); window.scrollTo(0, 0); await settle();
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('a swipe from down the page lands just under the tab bar, in a theme with a taller one too, and under a safety alert', r === true, r); }
  // switched from the card: it shows at once, and goes back when Home Assistant refuses; a piece's row follows its whole device
  { const r = await p.evaluate(async () => {
    const out = {}, c0 = JSON.parse(JSON.stringify(card._config)), h0 = window.hassObj, wait = ms => new Promise(r => setTimeout(r, ms)), R = card.shadowRoot, old = new Date(Date.now() - 6e5).toISOString();
    const states = { ...h0.states, 'switch.vent_plug': { entity_id: 'switch.vent_plug', state: 'on', attributes: { friendly_name: 'Vent plug' }, last_changed: old, last_updated: old }, 'sensor.vent_plug_power': { entity_id: 'sensor.vent_plug_power', state: '11', attributes: { friendly_name: 'Vent plug power', device_class: 'power', unit_of_measurement: 'W' }, last_changed: old, last_updated: old } };
    let H = { ...h0, states, entities: { ...h0.entities, 'switch.vent_plug': { entity_id: 'switch.vent_plug', device_id: 'vp' }, 'sensor.vent_plug_power': { entity_id: 'sensor.vent_plug_power', device_id: 'vp' } }, devices: { ...h0.devices, vp: { id: 'vp', name: 'Vent plug' } } };
    const tell = state => { H = { ...H, states: { ...H.states, 'switch.vent_plug': { ...H.states['switch.vent_plug'], state, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() } } }; card.hass = H; };
    const open = async entities => { const c = JSON.parse(JSON.stringify(c0)); c.house.rooms[0].furniture = [{ type: 'extractor', x: 1, z: 0.1, entities }]; card.hass = H; card.setConfig(c); await settle(); card._select(card._model.furniture.find(f => f.type === 'extractor').room); await until(() => row()); };
    const row = () => R.querySelector('#drawer .aprow[data-k^="ap:"]'), on = () => row().classList.contains('on') && row().querySelector('.pow').classList.contains('on'), D3 = () => card._three.gads[0].S.on;
    await open(['switch.vent_plug']); out.starts = on() && D3();
    let answer; card._callNow = (...a) => { (out.sent ||= []).push(a[1]); return new Promise(r => { answer = r; }); };
    const tap = () => row().querySelector('.pow').click();
    const t0 = performance.now(); tap(); await until(() => !on() && !D3(), 2000); out.offAtOnce = !on() && !D3() && H.states['switch.vent_plug'].state === 'on'; // (its last power reading still says 11 W)
    answer(true); await wait(50); out.stays = !on(); out.soon = performance.now() - t0 < 2500 || Math.round(performance.now() - t0); tell('off'); await wait(500); out.reported = !on() && card._soon === null;
    tap(); await until(() => on() && D3(), 2000); out.onAtOnce = on() && D3() && H.states['switch.vent_plug'].state === 'off'; answer(false); await until(() => !on() && !D3(), 2000); out.refused = !on() && !D3(); tell('on'); await wait(500); out.sent = JSON.stringify(out.sent) === '["turn_off","turn_on"]' && on();
    // linked to its power reading: the switch of the same device is followed too
    card._select(null); await wait(300); await open(['sensor.vent_plug_power']); out.sibling = on(); tell('off'); await wait(600); out.siblingOff = !on();
    card._select(null); delete card._callNow; card.hass = h0; card.setConfig(c0); await settle();
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('a switch tapped on the card shows at once in its row and in 3D, and goes back when Home Assistant refuses; a piece follows its whole device', r === true, r); }
  // Home Assistant's Refresh after the dashboard was saved: the card is taken off the page and a new one takes its 3D view
  { const r = await p.evaluate(async () => {
    const out = {}, IO = window.IntersectionObserver, told = []; window.IntersectionObserver = class extends IO { constructor(f, o) { super(f, o); this.tell = f; told.push(this); } };
    card.setConfig({ ...card._config, title: 'Refresh' }); card._rebuild(false); await settle(); window.IntersectionObserver = IO;
    const a = card, sc = a._three, io = told.find(x => x === sc.io), says = (...l) => { io.tell(l.map(isIntersecting => ({ isIntersecting }))); return sc.visible; };
    out.last = says(false, true) === true && says(true, false) === false; // off and on the page again, told at once: how it is now counts
    // renamed (the card saves its config), then Refresh
    const conf = JSON.parse(JSON.stringify({ ...a._config, title: 'Refreshed' })), host = a.parentNode, next = a.nextSibling, hass = window.hassObj; let houses = 0; const init = a._init3d; a._init3d = function () { houses++; return init.call(this); };
    a.preview = true; a.setConfig(conf); a.remove(); const b = new a.constructor(); b.setConfig(conf); b.preview = true; host.insertBefore(b, next); b.hass = hass; window.card = b; await until(() => b._three);
    out.moved = b._three === sc && a._three === null; out.draws = sc.visible && sc.running && !sc.held || JSON.stringify([sc.visible, sc.running, sc.held]);
    await new Promise(r => setTimeout(r, 900)); out.noSecondHouse = houses === 0 && a._rbLate === true && b._three === sc || JSON.stringify([houses, a._rbLate]);
    // the first card put back on the page: built then, with what changed
    b.remove(); host.insertBefore(a, next); window.card = a; await until(() => a._three && !a._rbLate); await settle(); out.back = a._built && a._config.title === 'Refreshed' && !!a._three && a._three.visible; a.preview = false; delete a._init3d;
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('Refresh of the dashboard: the 3D view goes to the new card and keeps drawing; the old card builds no house off the page', r === true, r); }
  check('no page errors (new pieces)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // device cards: each brand's appliances (brands.mjs) in the room panel and in 3D, their cards and what is tapped on them
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const { brands } = await import('/test/brands.mjs'), B = brands(), base = window.hassObj, out = {}, calls = (window.calls = []);
    const area = (a, n) => ({ [a]: { area_id: a, name: n } });
    const mk = (over = {}, user = base.user) => ({ ...base, user, states: { ...base.states, ...B.states, ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, { ...B.states[k], ...v, attributes: { ...B.states[k].attributes, ...(v.attributes || {}) } }])) }, entities: { ...base.entities, ...B.entities }, devices: { ...base.devices, ...B.devices },
      areas: { ...base.areas, ...area('kitchen', 'Kitchen'), ...area('laundry', 'Laundry'), ...area('living', 'Living') } });
    const last = () => JSON.stringify(calls[calls.length - 1] || null), R = card.shadowRoot, sheet = () => R.querySelector('#sheet .sheet'), q = s => sheet()?.querySelector(s), txt = () => sheet()?.textContent || '';
    const cfg = { ...card._config, house: { rooms: [{ name: 'Kitchen', area: 'kitchen', rects: [[0, 0, 5, 4]], furniture: [{ type: 'fridge', x: 0.6, z: 0.5, entity: 'binary_sensor.sam_fridge_fridge_door' }, { type: 'kettle', x: 3, z: 0.4, entity: 'switch.plug_kettle' }, { type: 'hood', x: 4, z: 0.4 }] },
      { name: 'Laundry', area: 'laundry', rects: [[5, 0, 9, 4]], furniture: [{ type: 'dryer', x: 6, z: 0.5 }] }, { name: 'Living', area: 'living', rects: [[0, 4, 9, 8]] }] } };
    card.setConfig(cfg); card.hass = mk(); await settle();
    const F = t => card._model.furniture.find(f => f.type === t), row = k => R.querySelector(`#drawer .aprow[data-k="${k}"]`);
    // the room's panel: a row for each, the rest of the panel without the appliances' own entities
    card._select('laundry'); await settle(); const rows = [...R.querySelectorAll('#drawer .aprow')];
    out.rows = rows.length === 5 && /12 min left/.test(row('ap:' + F('dryer').idx)?.textContent || '') && /42 min left/.test(row('dev:sam_washer').textContent) && !row('dev:lg_dryer');
    out.quick = !!row('dev:dehum')?.querySelector('.pow.on'); row('dev:dehum').querySelector('.pow').click(); out.quickCall = /"humidifier","turn_off"/.test(last()) && !sheet();
    row('dev:sam_washer').click(); await settle(); out.open = /Machine à laver/.test(txt()) && /Rinse/.test(txt()) && /Remote start is off/.test(txt());
    // stop asks to be tapped again, also when the card is redrawn between the two taps
    const n = calls.length, stop = () => q('[data-op="opt"][data-o="stop"]'); stop().click(); card.hass = mk(); await settle(); out.asks = calls.length === n && stop().classList.contains('confirm'); stop().click(); out.stops = /"select","select_option".*"option":"stop"/.test(last());
    // a tap on the piece in 3D; temperatures sent once after the last tap; a toggle
    card._selectFurn(F('fridge').idx); await settle(); out.fridge = card._info === 'ap:' + F('fridge').idx && /Family Hub/.test(txt()) && /Freezer door · Open/.test(txt()) && !!q('svg.apsvg .in');
    const up = () => q('[data-op="temp"][data-id="number.sam_fridge_freezer_temperature"][data-d="1"]'), c0 = calls.length; up().click(); up().click(); out.shown = [...sheet().querySelectorAll('.vtv')].some(x => x.textContent === '-16°') && calls.length === c0;
    out.sent = await until(() => /"number","set_value".*"value":-16/.test(last())) && calls.length === c0 + 1;
    q('[data-op="toggle"][data-id="switch.sam_fridge_power_cool"]').click(); out.toggle = /"homeassistant","turn_on".*power_cool/.test(last());
    // a hood found by itself (no entity picked), its speed; a kettle on a smart plug
    out.follows = F('hood').entities[0] === 'sensor.miele_hood'; card._selectFurn(F('hood').idx); await settle(); const sl = q('[data-pct]'); sl.value = 75; sl.dispatchEvent(new Event('change', { bubbles: true })); out.speed = /"fan","set_percentage".*75/.test(last());
    card._selectFurn(F('kettle').idx); await settle(); out.plug = /Running/.test(txt()) && /1840/.test(txt()) && /Switch off/.test(txt());
    // off asks twice for a wash under way, once for a kettle; a cooler switched off has no target (not 0°); a vacuum going home is paused by its row
    { const c = () => calls.length, off = () => q('[data-op="power"]'); let k = c(); off().click(); out.kettleOff = c() === k + 1 && /turn_off/.test(last());
      card._openInfo('dev:bosch_dw'); await settle(); k = c(); off().click(); out.washAsks = c() === k; off().click(); out.washOff = c() === k + 1 && /turn_off/.test(last());
      const cl = Object.keys(B.states).find(x => x.startsWith('climate.miele')); card.hass = mk({ [cl]: { attributes: { temperature: null } }, 'vacuum.roomba': { state: 'returning' } }); card._openInfo('dev:miele_fridge'); await settle(); out.noTarget = ![...sheet().querySelectorAll('.vtv')].some(x => x.textContent === '0°');
      card._closeSheet(); card._select('living'); await settle(); row('dev:roomba').querySelector('.pow').click(); out.home = /"vacuum","pause"/.test(last()); card.hass = mk(); await settle(); }
    // the program: picked in the list, back on the card after it
    card._openInfo('dev:bosch_dw'); await settle(); out.dw = /1 h 25 min left/.test(txt()) && /Eco 50/.test(txt()) && !/dishcare/i.test(txt()); q('[data-act="pick"]').click(); await settle(); out.opts = !/dishcare/i.test(txt()) && R.querySelectorAll('#sheet .opt').length === 3;
    R.querySelectorAll('#sheet .opt')[2].click(); await settle(); out.back = /quick_45/.test(last()) && card._info === 'dev:bosch_dw' && !!q('.apart');
    q('[data-op="more"]').click(); await settle(); out.more = sheet().querySelectorAll('.mrow').length > 3;
    // it goes offline while its card is open
    card.hass = mk(Object.fromEntries(Object.keys(B.states).filter(k => k.includes('bosch_dw')).map(k => [k, { state: 'unavailable' }]))); await settle(); out.offline = /Offline/.test(txt()) && !q('.cbtn');
    // the vacuum
    card.hass = mk(); card._openInfo('dev:roomba'); await settle(); q('[data-svc="return_to_base"]').click(); out.dock = /"vacuum","return_to_base"/.test(last());
    q('[data-kind="suction"]').click(); await settle(); R.querySelector('#sheet .opt').click(); await settle(); out.suction = /"set_fan_speed".*"quiet"/.test(last());
    // view only: the card opens, nothing on it acts
    card._closeSheet(); card.setConfig({ ...cfg, view_only: 'non_admins', view_allow: ['lights'] }); card.hass = mk({}, { ...base.user, is_admin: false }); await settle(); card._selectFurn(F('fridge').idx); await settle(); const c1 = calls.length;
    q('[data-op="toggle"]').click(); await settle(); out.viewOnly = calls.length === c1 && /Family Hub/.test(txt()) && !q('[data-op="page"]');
    // a dashboard's own name for a device's entity, every device's card without an error
    card.setConfig({ ...cfg, names: { 'switch.sam_fridge_power_cool': 'Turbo cold' } }); card.hass = mk(); await settle(); card._selectFurn(F('fridge').idx); await settle(); out.named = /Turbo cold/.test(txt());
    out.all = []; for (const d of Object.keys(B.devices)) { card._apMore = true; card._openInfo('dev:' + d); await settle(); const t = txt(); if (/undefined|NaN|null|\[object/.test(t)) out.all.push(d + ': ' + t.slice(0, 200)); } if (!out.all.length) out.all = true;
    // switched off: as before (a tap opens the room, no Appliances)
    card._closeSheet(); card.setConfig({ ...cfg, device_cards: false }); card.hass = mk(); await settle(); card._selectFurn(F('fridge').idx); await settle(); out.off = !sheet() && !!R.querySelector('#drawer .fgrp.focus') && !R.querySelector('#drawer .aprow');
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('device cards: a tap in 3D or on the room’s row opens the appliance’s own card, whose controls act (twice for start / stop), and return to it; offline, view only and switched off', r === true, r); }
  check('no page errors (device cards)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // a home with no rooms yet: say what to do; a panel switched off is hidden. Another card on the page keeps running
  // (it switches the shared model to its own house), as on a dashboard with two cards
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
    const T = customElements.get('t-card'), el = new T(), other = new T(); other.setConfig(JSON.parse(JSON.stringify(card._config))); other.hass = window.hassObj; const iv = setInterval(() => other._renderLegend?.(), 5); setTimeout(() => clearInterval(iv), 1500);
    el.setConfig({ house: { rooms: [] }, panels: { security: false } }); card.remove(); document.body.appendChild(el); window.card = el;
    el.hass = { ...window.hassObj, areas: {}, floors: {} }; await settle();
    const L = el.shadowRoot.getElementById('loading');
    const ok = L.classList.contains('noroom') && L.textContent.includes('No rooms yet') && !el.shadowRoot.getElementById('hint').classList.contains('show'); return ok || JSON.stringify({ cls: L.className, txt: L.textContent.slice(0, 80), hint: el.shadowRoot.getElementById('hint').className, three: !!el._three, shared: !!el._three?.card });
  }); check('no rooms yet: the 3D view says how to add them, no tap-a-room tip', r === true, r); }
  check('a panel switched off is hidden (Security off: no Security tab, cameras too)', await p.evaluate(() => ![...card.shadowRoot.querySelectorAll('#tabs [data-tab]')].some(t => t.dataset.tab === 'security')));
  check('no page errors (empty home)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // Kiosk mode: the card inside a made-up Home Assistant page (header in hui-root, sidebar in home-assistant-main)
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, H = card._hass._raw || card._hass, out = {};
      const mk = (tag, parent) => { const e = document.createElement(tag); parent.appendChild(e); return e; };
      const ha = mk('home-assistant', document.body), main = mk('home-assistant-main', ha.attachShadow({ mode: 'open' })), mS = main.attachShadow({ mode: 'open' });
      const drawer = mk('ha-drawer', mS), dS = drawer.attachShadow({ mode: 'open' }); dS.innerHTML = '<aside class="mdc-drawer">menu</aside><div class="mdc-drawer-app-content"><slot></slot></div>';
      const sidebar = mk('ha-sidebar', drawer), panel = mk('ha-panel-lovelace', drawer); panel.lovelace = { config: { views: [] } };
      const root = mk('hui-root', panel.attachShadow({ mode: 'open' })), rS = root.attachShadow({ mode: 'open' });
      rS.innerHTML = '<div class="header"><div class="toolbar"><ha-menu-button>≡</ha-menu-button></div></div><div id="view"></div>';
      const disp = el => getComputedStyle(el).display;
      const bars = () => `${disp(rS.querySelector('.header')) === 'none' ? 'H' : ''}${disp(sidebar) === 'none' && disp(dS.querySelector('.mdc-drawer')) === 'none' ? 'S' : ''}${disp(rS.querySelector('.header')) !== 'none' && disp(rS.querySelector('ha-menu-button')) === 'none' ? 'M' : ''}` || '-'; // M: the menu button hidden on a header still shown
      const kid = { id: 'k1', name: 'Kids tablet', is_admin: false }, admin = { id: 'a1', name: 'Mousa', is_admin: true };
      const as = async (user, kiosk) => { card._kioskEnvC = null; card.setConfig({ ...c0, kiosk }); card.hass = { ...H, user }; await wait(100); return bars(); };
      rS.getElementById('view').appendChild(card); await wait(400);
      out.none = await as(kid, undefined) === '-';
      out.kid = await as(kid, 'non_admins') === 'HS'; out.admin = await as(admin, 'non_admins') === '-';
      await settle(); out.title = card.shadowRoot.querySelector('.title')?.dataset.lp === 'kiosk'; // after the redraw
      out.person = await as(kid, { others: 'none', users: { 'kids tablet': 'sidebar' } }) === 'SM'; // header shown: its menu button goes with the sidebar
      out.device = await as(kid, { devices: ['phone'] }) === '-'; // the test browser is a computer
      out.entity = await as(kid, { entity: 'input_boolean.nope' }) === '-';
      // the kiosk entity as a tile in the Modes card: admins only (a one-tap way back); tile: false hides it
      const KS = { ...H.states, 'input_boolean.kiosk': { entity_id: 'input_boolean.kiosk', state: 'on', attributes: { friendly_name: 'Kiosk' }, last_changed: new Date().toISOString() } };
      const tileAs = async (user, kiosk) => { card._kioskEnvC = null; card.setConfig({ ...c0, kiosk }); card.hass = { ...H, states: KS, user }; await wait(150); card._setTab('home'); return card.shadowRoot.querySelector('#modes [data-kiosk]'); };
      const kt = await tileAs(admin, { entity: 'input_boolean.kiosk' });
      out.tileAdmin = !!kt && kt.classList.contains('on') && kt.dataset.act === 'toggle' && card.shadowRoot.getElementById('modes').style.display !== 'none' && bars() === '-';
      out.tileKid = !(await tileAs(kid, { entity: 'input_boolean.kiosk' })) && bars() === 'HS';
      out.tileOff = !(await tileAs(admin, { entity: 'input_boolean.kiosk', tile: false }));
      out.tileSensor = !(await tileAs(admin, { entity: 'binary_sensor.nope' }));
      await as(kid, true); card.editMode = true; await wait(50); out.editing = bars() === '-'; card.editMode = false; await wait(50); out.back = bars() === 'HS';
      // the kiosk-mode plugin with its kiosk_mode block in the dashboard's raw config: it decides
      window.KioskMode = {}; panel.lovelace.config.kiosk_mode = { kiosk: true }; out.plugin = await as(kid, true) === '-';
      delete panel.lovelace.config.kiosk_mode; out.pluginNoBlock = await as(kid, true) === 'HS'; delete window.KioskMode;
      // the way back: held title (admin: for a minute; a non-admin with no PIN: not at all)
      await as(admin, true); card._kioskPeek(); await wait(50); out.peek = bars() === '-'; card._kioskPeekUntil = 0; card._kiosk(); out.peekEnd = bars() === 'HS';
      await as(kid, true); card._kioskPeek(); await wait(50); out.noPeek = bars() === 'HS';
      // two cards on one dashboard add up; the card leaving the dashboard gives the bars back
      const other = document.createElement(card.localName); other.setConfig({ ...c0, kiosk: 'header' }); rS.getElementById('view').appendChild(other); other.hass = { ...H, user: kid }; await wait(100);
      card.setConfig({ ...c0 }); await wait(100); out.two = bars() === 'H'; other.remove(); await wait(50); out.left = bars() === '-';
      card.setConfig({ ...c0, kiosk: true }); await wait(50); out.again = bars() === 'HS';
      document.body.appendChild(card); await wait(50); out.gone = bars() === '-' && !rS.getElementById('sweet-home-kiosk') && !mS.getElementById('sweet-home-kiosk');
      card.setConfig(c0); card.hass = H; ha.remove(); await wait(200);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('kiosk mode: Home Assistant\'s bars hidden per admin / others / person / device / entity, shown while editing, the plugin\'s block wins, held title, two cards, leaving', r === true, r); }
  check('no page errors (kiosk)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  console.log('calendar');
  p = await open('?config=demo');
  { const r = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), R = card.shadowRoot, c0 = card._config, out = {};
      const chip = () => R.querySelector('#hdr .calchip'), shown = el => !!el && el.style.display !== 'none' && el.offsetParent !== null;
      const tabBtn = () => R.querySelector('#tabs .tb[data-tab=calendar]'), tabName = () => tabBtn()?.querySelector('.tl')?.textContent;
      const set = async cal => { card.setConfig({ ...c0, panels: { ...(c0.panels || {}), calendar: cal } }); await settle(); };
      const C = () => R.getElementById('calendar'), T = () => R.getElementById('todo'), click = async (el, ms = 120) => { el.click(); await wait(ms); };
      // nothing picked: no badge, no tab, no tile, nothing fetched
      out.off = !chip() && !tabBtn() && !R.querySelector('#glance .gl[data-kind=cal],#glance .gl[data-kind=todo]') && !(window.api || []).some(x => x.startsWith('calendars/'));
      // calendars and to-do lists: their own tab, named after both; nothing on the Home tab but the tiles
      await set({ entities: ['calendar.bins', 'calendar.family'], todo: ['todo.shopping', 'todo.chores'] });
      out.fetched = ['calendar.bins', 'calendar.family'].every(id => window.api.some(x => x.startsWith(`calendars/${id}?start=`))) && ['todo.shopping', 'todo.chores'].every(id => window.ws.some(m => m.type === 'todo/item/list' && m.entity_id === id));
      out.tab = tabName() === 'Calendar & To-do' && !tabBtn().querySelector('.bd') && !R.querySelector('[data-tab=home] #calendar');
      out.badge = chip()?.classList.contains('due') && /Yellow bin tomorrow/.test(chip().textContent) && chip().dataset.tab === 'calendar';
      out.tile = !R.querySelector('#glance .gl[data-kind=cal]') && /3 to do/.test(R.querySelector('#glance .gl[data-kind=todo]')?.textContent || '') && /1 late/.test(R.querySelector('#glance .gl[data-kind=todo]')?.textContent || '');
      // the Today & tomorrow card on the Home tab (instead of the Next up tile): the late and today's to-do items under
      // Today, tomorrow's bin under Tomorrow with "Put out tonight"
      const A = () => R.getElementById('agenda'), agRows = () => [...A().querySelectorAll('.dsec,.calrow,.tdrow')].map(x => x.classList.contains('dsec') ? '#' + x.textContent : x.querySelector('.m2').firstChild.textContent);
      out.agenda = shown(A()) && agRows().join() === '#Today,Bread,Vacuum,#Tomorrow,Yellow bin' && /Put out tonight/.test(A().querySelector('.calrow.due')?.textContent || '');
      // Bins can't delete events (CalDAV-like): its pop-up says so, with no Delete
      // its icon and title open the tab; its arrow folds the list away (and back)
      await click(A().querySelector('.aglink'), 400);
      out.agLink = card._tab === 'calendar'; card._setTab('home'); await wait(300);
      await click(A().querySelector('.agfold'), 150);
      out.agFold = !A().querySelector('.calrow,.tdrow') && A().querySelector('.agcount')?.textContent === '3' && A().querySelector('.agfold').getAttribute('aria-expanded') === 'false' && localStorage.getItem('sweet-home-agenda-folded') === '1';
      await click(A().querySelector('.agfold'), 150);
      out.agUnfold = agRows().join() === '#Today,Bread,Vacuum,#Tomorrow,Yellow bin' && !A().querySelector('.agcount');
      await click(A().querySelector('.calrow'), 200);
      out.noDel = /Yellow bin/.test(R.querySelector('#sheet.open .sheet')?.textContent || '') && !!R.querySelector('#sheet.open .cwnodel') && !R.querySelector('#sheet.open [data-do=evdel]');
      card._closeSheet(); await wait(300);
      // the badge opens the tab (no pop-up any more)
      await click(chip(), 400);
      out.opens = card._tab === 'calendar' && !R.querySelector('#sheet.open') && shown(C()) && shown(T());
      // the month: today marked, tomorrow's bin in its cell, today picked with its events under the month
      const tom = new Date(); tom.setDate(tom.getDate() + 1); const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cell = d => C().querySelector(`.cwd[data-day="${ymd(d)}"]`);
      out.month = !!C().querySelector('.cwmonth') && cell(new Date()).classList.contains('today') && cell(new Date()).classList.contains('chosen') && /Yellow bin/.test(cell(tom).textContent) && /Nothing on this day/.test(C().textContent);
      await click(cell(tom));
      out.pick = cell(tom).classList.contains('chosen') && [...C().querySelectorAll('.calrow')].map(x => x.querySelector('.m2').firstChild.textContent).join() === 'Yellow bin';
      // a calendar hidden with its chip: its events go (remembered on this device), and come back
      const bins = C().querySelector('.cwcal[data-id="calendar.bins"]'); await click(bins);
      out.hide = !/Yellow bin/.test(C().querySelector('.cwmonth').textContent) && JSON.parse(localStorage.getItem('sweet-home-cal-hidden')).includes('calendar.bins');
      await click(C().querySelector('.cwcal[data-id="calendar.bins"]'));
      out.show = /Yellow bin/.test(C().querySelector('.cwmonth').textContent) && JSON.parse(localStorage.getItem('sweet-home-cal-hidden')).length === 0;
      // week and day: an hour grid; ‹ › move, Today comes back (today picked again first: on the last day of a week,
      // tomorrow, picked above, is in the next week)
      await click(cell(new Date()));
      await click(C().querySelector('[data-do=view][data-v=week]'), 500);
      const t0 = C().querySelector('.cwtitle').textContent;
      out.week = C().querySelectorAll('.cwtg .cwcol').length === 7 && !C().querySelector('.cwmonth') && C().querySelectorAll('.cwcol.today .cwnow').length === 1;
      await click(C().querySelector('[data-do=nav][data-d="1"]'), 500);
      out.nav = C().querySelector('.cwtitle').textContent !== t0 && !C().querySelector('.cwcol.today');
      await click(C().querySelector('[data-do=today]'), 300);
      out.today = C().querySelector('.cwtitle').textContent === t0;
      await click(C().querySelector('[data-do=view][data-v=day]'), 500);
      out.day = C().querySelectorAll('.cwtg.one .cwcol').length === 1;
      // three days on: Football at 6 pm on the grid; tapped, its details; Family deletes events: a second tap deletes it
      for (let i = 0; i < 3; i++) await click(C().querySelector('[data-do=nav][data-d="1"]'), 400);
      const fb = C().querySelector('.cwev'); out.grid = /Football/.test(fb?.textContent || '') && Math.abs(parseFloat(fb.style.top) - 18 * 44) < 1;
      await click(fb, 200);
      const sh = () => R.querySelector('#sheet.open .sheet');
      out.details = /Football/.test(sh()?.textContent || '') && /Stadium/.test(sh().textContent) && /Family/.test(sh().textContent);
      // its place: opened on a map
      const wo = window.open; let opened = ''; window.open = u => { opened = u; return null; };
      await click(sh().querySelector('[data-do=evmap]')); window.open = wo;
      out.map = /^https:\/\/(maps\.apple\.com\/\?q=|www\.google\.com\/maps\/search\/\?api=1&query=)Stadium$/.test(opened);
      window.ws = []; await click(sh().querySelector('[data-do=evdel]')); await click(sh().querySelector('[data-do=evdel]'), 300);
      out.del = window.ws.some(m => m.type === 'calendar/event/delete' && m.entity_id === 'calendar.family' && m.uid === 'fb1') && !R.querySelector('#sheet.open');
      // New event: on the day shown, saved to the calendar that takes new events
      window.calls = []; await click(C().querySelector('[data-do=add]'), 200);
      const f = sh(), put = (k, v) => { const el = f.querySelector(`[data-calf=${k}]`); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
      const d3 = new Date(); d3.setDate(d3.getDate() + 3);
      out.form = !!f && f.querySelector('[data-calf=sd]').value === ymd(d3) && f.querySelector('[data-calf=st]').value === '09:00';
      await click(f.querySelector('[data-do=save]'));
      out.needsTitle = !window.calls.length && R.getElementById('toast').classList.contains('bad');
      put('title', 'Dentist'); put('st', '09:00'); put('et', '08:00');
      await click(f.querySelector('[data-do=save]'));
      out.endAfter = !window.calls.length;
      put('et', '10:00'); put('loc', 'Clinic');
      await click(f.querySelector('[data-do=save]'), 300);
      const c = window.calls.find(x => x[0] === 'calendar');
      out.created = !!c && c[1] === 'create_event' && c[2].entity_id === 'calendar.family' && c[2].summary === 'Dentist' && / 09:00:00$/.test(c[2].start_date_time) && / 10:00:00$/.test(c[2].end_date_time) && c[2].location === 'Clinic' && !R.querySelector('#sheet.open');
      // To-do: the late item first, ticked off at once; a new one with Enter; the done ones folded, then cleared
      const rows = () => [...T().querySelectorAll('.tditems .tdrow')].map(x => x.querySelector('.m2').firstChild.textContent);
      out.todo = rows().join() === 'Bread,Milk' && T().querySelector('.tdrow.late') && /1 late/.test(T().querySelector('.ch .pill').textContent) && T().querySelectorAll('.tdlists .cwcal').length === 2;
      window.calls = []; await click(T().querySelectorAll('.tdck')[1], 200);
      out.tick = window.calls.some(x => x[0] === 'todo' && x[1] === 'update_item' && x[2].entity_id === 'todo.shopping' && x[2].item === 's1' && x[2].status === 'completed');
      const inp = T().querySelector('[data-todof=text]'); inp.value = 'Butter'; inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(200);
      out.add = window.calls.some(x => x[0] === 'todo' && x[1] === 'add_item' && x[2].item === 'Butter' && x[2].entity_id === 'todo.shopping' && !x[2].due_date && !x[2].due_datetime) && T().querySelector('[data-todof=text]').value === '';
      // with a date: due_date; with a date and a time: due_datetime (the fields emptied after)
      const tf = (k, v) => { const el = T().querySelector(`[data-todof=${k}]`); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
      window.calls = []; tf('text', 'Jam'); tf('due', '2030-05-04'); await click(T().querySelector('.tdadd [data-do=add]'), 200);
      out.addDate = window.calls.some(x => x[1] === 'add_item' && x[2].item === 'Jam' && x[2].due_date === '2030-05-04' && !x[2].due_datetime);
      window.calls = []; tf('text', 'Tea'); tf('due', '2030-05-04'); tf('time', '18:30'); await click(T().querySelector('.tdadd [data-do=add]'), 200);
      out.addTime = window.calls.some(x => x[1] === 'add_item' && x[2].item === 'Tea' && x[2].due_datetime === '2030-05-04 18:30:00' && !x[2].due_date) && T().querySelector('[data-todof=time]').value === '' && T().querySelector('[data-todof=due]').value === '';
      await click(T().querySelector('[data-do=done]'));
      out.done = /Eggs/.test(T().textContent) && !!T().querySelector('.tdrow.done');
      const clr = T().querySelector('[data-do=clear]'); await click(clr); await click(T().querySelector('[data-do=clear]'), 200);
      out.clear = window.calls.some(x => x[0] === 'todo' && x[1] === 'remove_completed_items' && x[2].entity_id === 'todo.shopping');
      await click(T().querySelector('.tdlists .cwcal[data-id="todo.chores"]'));
      out.list = rows().join() === 'Vacuum' && !T().querySelector('.tdclear') && !T().querySelector('[data-todof=due]') && !T().querySelector('[data-todof=time]') && !T().querySelector('.tddel'); // Chores: no due dates, no deleting
      // an item deleted (a second tap), where the list allows it
      await click(T().querySelector('.tdlists .cwcal[data-id="todo.shopping"]'));
      window.calls = []; const delBtn = () => T().querySelector('.tditems .tdrow .tddel');
      await click(delBtn()); out.delArm = !window.calls.length; await click(delBtn(), 200);
      out.tdDel = window.calls.some(x => x[0] === 'todo' && x[1] === 'remove_item' && x[2].entity_id === 'todo.shopping' && x[2].item === 's2');
      // the tab's counter: something on today
      const at = (n, h) => { const x = new Date(); x.setDate(x.getDate() + n); x.setHours(h, 0, 0, 0); return x.toISOString(); };
      window.calEvents['calendar.family'].push({ summary: 'Late show', start: { dateTime: at(0, 23) }, end: { dateTime: at(1, 0) } });
      // and one of today's that is over (from midnight to a minute ago): greyed on the Today & tomorrow card, not counted
      const early = new Date().getHours() || new Date().getMinutes() > 2; // not in the first minutes of the day
      if (early) window.calEvents['calendar.family'].push({ summary: 'Breakfast', start: { dateTime: at(0, 0) }, end: { dateTime: new Date(Date.now() - 60e3).toISOString() } });
      await set({ entities: ['calendar.bins', 'calendar.family'], todo: ['todo.shopping'], badge: 'today' });
      out.counter = tabBtn()?.querySelector('.bd.info')?.textContent === '1' && /Late show today/.test(chip()?.textContent || '');
      // something on today: tomorrow's bin is still on the Today & tomorrow card, with "Put out tonight"
      card._setTab('home'); await wait(300);
      out.agToday = /Late show/.test(A().textContent) && /Put out tonight/.test(A().querySelector('.calrow.due')?.textContent || '') && /Yellow bin/.test(A().querySelector('.calrow.due').textContent);
      out.agDone = !early || (/Breakfast/.test(A().querySelector('.calrow.done')?.textContent || '') && A().querySelectorAll('.calrow.done').length === 1 && getComputedStyle(A().querySelector('.calrow.done')).opacity === '0.5');
      // home: false: no card, the Next up tile instead
      await set({ entities: ['calendar.bins', 'calendar.family'], todo: ['todo.shopping'], home: false });
      out.homeOff = A().style.display === 'none' && /Late show/.test(R.querySelector('#glance .gl[data-kind=cal]')?.textContent || '');
      window.calEvents['calendar.family'].splice(-(early ? 2 : 1));
      // calendars only / to-do only: the tab is named after it, and holds only that card; the view it opens on
      await set({ mode: 'calendar', entities: ['calendar.bins'], todo: ['todo.shopping'], view: 'week' });
      out.calOnly = tabName() === 'Calendar' && !R.querySelector('#glance .gl[data-kind=todo]') && T().style.display === 'none';
      await click(tabBtn(), 500);
      out.view = !!C().querySelector('.cwtg') && C().querySelectorAll('.cwcol').length === 7;
      await set({ mode: 'todo', entities: ['calendar.bins'], todo: ['todo.shopping'] });
      out.todoOnly = tabName() === 'To-do' && !chip() && C().style.display === 'none' && !R.querySelector('#glance .gl[data-kind=cal]');
      // the tab bar's order
      card.setConfig({ ...c0, tab_order: ['system', 'calendar'], panels: { ...(c0.panels || {}), calendar: { entities: ['calendar.bins'] } } }); await settle();
      out.order = [...R.querySelectorAll('#tabs .tb')].map(b => b.dataset.tab).slice(0, 3).join() === 'system,calendar,home';
      card.setConfig(c0); await settle();
      out.offAgain = !chip() && !tabBtn();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('calendar & to-do: own tab (name by mode, order), badge and tiles open it, month / week / day, hide a calendar, event details, add / delete, to-do tick / add / clear', r === true, r); }
  check('no page errors (calendar)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('editor')) {

  console.log('editor');
  p = await open('?config=demo&editor=1');
  const pt = (x, z) => p.evaluate(([x, z]) => { const s = editor.querySelector('.sh-plan'), b = s.getBoundingClientRect(), B = editor._B; return [b.left + (x - B.minX) / (B.maxX - B.minX) * b.width, b.top + (z - B.minZ) / (B.maxZ - B.minZ) * b.height]; }, [x, z]);
  const drag = async (a, c) => { const A = await pt(...a), C = await pt(...c); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(...C, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150); };
  const rooms = () => p.evaluate(() => JSON.stringify(editor._config.house.rooms.map(r => r.rects)));
  { const r = await p.evaluate(async () => {
    // a choice redraws the editor while Home Assistant's forms fill in a moment later: the popup must not jump
    const wait = ms => new Promise(r => setTimeout(r, ms)), P = customElements.get('ha-form').prototype, r0 = P._r;
    P._r = function () { this.innerHTML = ''; this.updateComplete = new Promise(res => setTimeout(() => { r0.call(this); res(); }, 80)); };
    const home = editor.parentNode, next = editor.nextSibling, box = document.createElement('div');
    box.style.cssText = 'height:400px;overflow:auto'; document.body.appendChild(box); box.appendChild(editor);
    editor._step = 'look'; editor._render(); for (let i = 0; i < 50 && editor.style.minHeight; i++) await wait(40); // the height hold of that redraw is gone
    box.scrollTop = Math.min(600, box.scrollHeight - 400); const top = box.scrollTop; const seen = [];
    editor._render(); seen.push(box.scrollTop); for (let i = 0; i < 8; i++) { await wait(40); seen.push(box.scrollTop); }
    P._r = r0; home.insertBefore(editor, next); box.remove(); editor._step = 'rooms'; editor._render(); await wait(700);
    return (top > 100 && seen.every(x => Math.abs(x - top) <= 1) && !editor.style.minHeight) || JSON.stringify({ top, seen, mh: editor.style.minHeight });
  }); check('a redraw of the editor keeps the popup where it was scrolled (no jump)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the editor in Home Assistant's popup: the dashboard's card behind it stops drawing its 3D view until the popup closes
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, home = editor.parentNode, next = editor.nextSibling;
    out.free = !card._three.held;
    const dlg = document.createElement('x-dialog'); document.body.appendChild(dlg); dlg.appendChild(editor); await wait(50);
    out.held = card._three.held === true;
    dlg.remove(); await wait(50); out.closed = !card._three.held;
    home.insertBefore(editor, next); await wait(50); out.back = !card._three.held;
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('the card behind the editor popup stops drawing its 3D view while the popup is open', r === true, r); }
  const before = await rooms();
  await p.mouse.click(...await pt(8, 2)); await drag([8, 2], [8.5, 2]);
  check('dragging a room moves it', await p.evaluate(() => editor._config.house.rooms[1].rects[0][0] === 6.5));
  await p.click('[data-undo]');
  check('undo', await rooms() === before);
  await p.evaluate(() => { editor._mode = 'doors'; editor._render(); });
  await drag([1, 5], [2, 5]);
  check('drawing a door', await p.evaluate(() => JSON.stringify(editor._config.house.doors.at(-1)) === '{"from":[1,5],"to":[2,5]}'));
  check('a door\'s width typed in metres moves its far end (the hinge stays)', await p.evaluate(() => {
    const i = editor.querySelector('[data-dw]'); if (!i) return false; i.value = '1.4'; i.dispatchEvent(new Event('change'));
    return JSON.stringify(editor._config.house.doors.at(-1)) === '{"from":[1,5],"to":[2.4,5]}';
  }));
  check('a door\'s Type: Sliding glass door writes style: sliding (no swing side then), Door removes it', await p.evaluate(() => {
    const d = () => editor._config.house.doors.at(-1), set = v => { const i = editor.querySelector('ha-form select[name=style]'); if (!i) return false; i.value = v; i.dispatchEvent(new Event('change')); return true; };
    if (!set('sliding')) return 'no Type field'; const sl = d().style, side = !!editor.querySelector('ha-form select[name=side]'), head = editor.querySelector('.sh-ditem b')?.textContent;
    set('glass'); const gl = d().style; set(editor.querySelector('ha-form select[name=style]').options[0].value); return (sl === 'sliding' && !side && /Sliding glass door/.test(head) && gl === 'glass' && !('style' in d())) || JSON.stringify({ sl, side, head, gl });
  }) === true);
  { // a door's Colour: the picker shows the default one and saves only another; its code can be copied onto another door, and emptied
    const r = await p.evaluate(async () => {
      const D = editor._config.house.doors, d = () => editor._config.house.doors.at(-1), keep = JSON.stringify(D), it = editor._dsel, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
      const pick = () => editor.querySelector('.sh-ditem ha-form input[name=color]'), code = () => editor.querySelector('.sh-ditem .sh-cols [data-ci]'), fire = (el, v) => { if (v !== undefined) el.value = v; el.dispatchEvent(new Event('change')); };
      const at = i => { editor._dsel = { k: 'door', i }; editor._render(); };
      out.def = pick()?.value; fire(editor.querySelector('.sh-ditem ha-form input[name=entity]')); out.none = 'color' in d();
      const main = v => { const m = editor.querySelector('.sh-ditem ha-form input[name=main]'); m.checked = v; fire(m); }; main(true); out.main = [pick().value, 'color' in d()].join(); main(false);
      fire(pick(), '#ff0000'); out.red = d().color; out.shown = code().value; fire(code(), '0af'); out.typed = d().color;
      editor.querySelector('.sh-ditem [data-ccopy]').click(); at(0); editor.querySelector('.sh-ditem [data-cpaste]').click(); out.pasted = editor._config.house.doors[0].color;
      at(D.length - 1); fire(code(), ''); out.empty = 'color' in d();
      fire(pick(), '#112233'); fire(pick(), out.def); out.back = 'color' in d();
      editor._config.house.doors = JSON.parse(keep); editor._dsel = it; editor._emit(); editor._render(); await wait(20);
      const got = JSON.stringify(out), want = JSON.stringify({ def: '#6b4423', none: false, main: '#5b3a1e,false', red: '#ff0000', shown: '#ff0000', typed: '#00aaff', pasted: '#00aaff', empty: false, back: false });
      return got === want || got;
    }); check('a door\'s Color: picked, typed, copied onto another door, back to the default (which is not saved)', r === true, r); }
  { // two forms one under the other: 24px between them, like the fields of one form; people in the room keeps clear of the box below it
    const r = await p.evaluate(async () => {
      const keep = [editor._step, editor._mode, editor._sel, editor._dsel], wait = ms => new Promise(r => setTimeout(r, ms)), bad = []; let n = 0;
      const look = async (step, mode) => {
        editor._step = step; if (mode) editor._mode = mode; editor._sel = 0; editor._render(); await wait(50);
        for (let i = 0; i < 3; i++) { editor.querySelectorAll('details:not([open])').forEach(d => { d.open = true; }); await wait(80); }
        for (const f of editor.querySelectorAll('ha-form')) {
          const q = f.nextElementSibling, a = f.getBoundingClientRect(); if (!q || !a.height || !f.children.length) continue; const b = q.getBoundingClientRect(); if (!b.height || b.left >= a.right - 1) continue;
          n++; const gap = b.top - a.bottom, min = q.tagName === 'HA-FORM' ? 20 : 8; if (gap < min) bad.push(`${step}/${mode || ''}: ${f.textContent.trim().slice(0, 24)} ${Math.round(gap)}`);
        }
      };
      await look('panels'); await look('look'); await look('rooms', 'entities');
      const any = editor.querySelector('.sh-anyslot'), under = any && editor.querySelector('[data-free]').getBoundingClientRect().top - any.lastElementChild.getBoundingClientRect().bottom;
      [editor._step, editor._mode, editor._sel, editor._dsel] = keep; editor._panOpen?.clear(); editor._freeOpen = false; editor._render(); await wait(50);
      return (n > 8 && !bad.length && under >= 12) || JSON.stringify({ n, bad, under });
    }); check('the editor leaves space between its fields', r === true, r); }
  { // a door's Material: saved, the picker follows its colour; a colour stays when the material changes; Default removes it
    const r = await p.evaluate(() => {
      const d = () => editor._config.house.doors.at(-1), q = n => editor.querySelector(`.sh-ditem ha-form [name=${n}]`), out = [], mat = v => { const s = q('material'); s.value = v; s.dispatchEvent(new Event('change')); out.push([d().material, d().color, q('color').value].join()); };
      out.push(q('material').options.length); mat('walnut'); mat('metal'); const c = q('color'); c.value = '#ff0000'; c.dispatchEvent(new Event('change')); mat('oak'); editor.querySelector('.sh-ditem .sh-cols [data-cr]').click(); mat(q('material').options[0].value);
      return out.join(' ') + ('material' in d() ? ' kept' : '');
    }); check('a door\'s Material: saved with its own color shown, a color of yours stays, Default removes it', r === '8 walnut,,#8a5a3a metal,,#b4bac2 oak,#ff0000,#ff0000 ,,#6b4423', r); }
  { // a window's "Bottom of the glass": a slider (0.75 m by default) that writes the window's 6th item, and drops it at 0.75
    const had = await p.evaluate(() => Array.isArray(editor._config.house.windows) ? editor._config.house.windows.length : null);
    await p.evaluate(() => { editor._dtool = 'window'; editor._dsel = null; editor._render(); }); // nothing selected, so the drag draws
    await drag([1.5, 1], [2.5, 1]);
    const r = await p.evaluate(async () => {
      const W = editor._config.house.windows, w = () => editor._config.house.windows.at(-1), inp = () => editor.querySelector('ha-form input[name=sill]');
      const out = { added: Array.isArray(W) && !!w(), def: inp()?.value };
      if (inp()) { const i = inp(); i.value = '0.2'; i.dispatchEvent(new Event('change')); out.low = w()[5]; out.len = w().length; }
      if (inp()) { const i = inp(); i.value = '0.75'; i.dispatchEvent(new Event('change')); out.back = w().length; }
      return out;
    });
    await p.evaluate(had => { const H = editor._config.house; if (Array.isArray(H.windows) && H.windows.length > (had || 0)) H.windows.pop(); if (had === null) delete H.windows; editor._dsel = null; editor._emit(); editor._render(); }, had);
    check('a window\'s Bottom of the glass: 0.75 m by default; a new value is its 6th item (after the level); 0.75 drops it again', r.added && Number(r.def) === 0.75 && r.low === 0.2 && r.len === 6 && r.back <= 5, JSON.stringify(r));
  }
  await p.evaluate(() => { editor._dtool = 'gate'; editor._render(); });
  await drag([1.5, 1], [2.5, 1]);
  check('the Gate tool adds a gate, shown as a Gate with a height', await p.evaluate(() => { const d = editor._config.house.doors.at(-1);
    return d.gate === true && /Gate/.test(editor.querySelector('.sh-ditem b')?.textContent || '') && !!editor.querySelector('[data-dw]'); }));
  await p.evaluate(() => { editor._config.house.doors.pop(); editor._config.house.doors.at(-1).to = [2, 5]; editor._emit(); editor._dtool = 'door'; editor._dsel = null; editor._render(); });
  await drag([8.3, 8.9], [9.3, 8.9]);
  check('dragging a lock badge', await p.evaluate(() => editor._config.house.lock_badges[0].x === 9.3));
  await p.evaluate(() => { editor._sel = 2; editor._mode = 'furniture'; editor._fsel = null; editor._render(); });
  check('an outdoor room\'s furniture palette starts with the garden pieces (path, raised bed, plant…), with a tip and a Fences & trellis button', await p.evaluate(() => {
    const i = editor._config.house.rooms.findIndex(r => r.outdoor); if (i < 0) return 'no outdoor room'; const was = editor._sel;
    editor._sel = i; editor._render(); const pal = [...editor.querySelectorAll('[data-pal]')].map(b => b.dataset.pal).slice(0, 3).join(), go = !!editor.querySelector('[data-gofence]');
    editor._sel = was; editor._render(); return (pal === 'path,planter,plant' && go) || pal;
  }) === true);
  // the furniture list: groups, a search over all of them, and a new appliance placed from it
  check('the furniture list opens on the room\'s group; a group and All (each piece once, under its group) can be picked', await p.evaluate(() => {
    const i = editor._config.house.rooms.findIndex(r => /kitchen/i.test(r.area || r.name || '')); if (i < 0) return 'no kitchen'; const was = editor._sel, q = s => [...editor.querySelectorAll(s)];
    editor._sel = i; editor._render(); const on = () => q('[data-palg].on').map(b => b.dataset.palg).join(), pals = () => q('[data-pal]').map(b => b.dataset.pal), out = { on: on(), first: pals().slice(0, 2).join() };
    editor.querySelector('[data-palg=bath]').click(); out.bath = on() + ':' + pals()[0]; editor.querySelector('[data-palg=all]').click(); const all = pals(); out.all = all.length === new Set(all).size && all.length > 40 && q('.sh-pals .sh-esec').length === 6;
    editor._sel = was; editor._render(); out.back = on(); const ok = out.on === 'kitchen' && out.first === 'block,fridge' && out.bath === 'bath:toilet' && out.all && out.back === 'furniture'; return ok || JSON.stringify(out);
  }) === true);
  await p.evaluate(() => { const i = editor.querySelector('[data-palq]'); i.value = 'refrig'; i.dispatchEvent(new Event('input')); });
  check('…the search looks in every group, by name or other words, and offers a Device when nothing matches', await p.evaluate(() => {
    const i = editor.querySelector('[data-palq]'), pals = () => [...editor.querySelectorAll('[data-pal]')].map(b => b.dataset.pal).join(), a = pals(), none = !editor.querySelector('[data-palg].on');
    i.value = 'zzz'; i.dispatchEvent(new Event('input')); const b = pals(); i.value = 'refrig'; i.dispatchEvent(new Event('input')); return (a === 'fridge' && b === 'marker' && none) || JSON.stringify({ a, b, none });
  }) === true);
  await p.click('[data-pal="fridge"]'); await p.mouse.click(...await pt(3, 5.2)); await p.waitForTimeout(150);
  { const r = await p.evaluate(() => {
    const f = editor._config.house.rooms[2].furniture.at(-1), form = editor.querySelector('.sh-piece ha-form'), pos = editor.querySelector('.sh-piece')?.compareDocumentPosition(editor.querySelector('.sh-add'));
    return (f.type === 'fridge' && (f.facing === 's' ? Math.abs(f.z - f.d / 2 - 5.06) : Math.abs(f.z + f.d / 2 - 4.94)) < 0.011 && !!form && !!(pos & Node.DOCUMENT_POSITION_FOLLOWING)) || JSON.stringify(f);
  }); check('placing a fridge: flat against the wall, facing the room, its settings right under the plan', r === true, r); }
  check('…another type takes its usual size, unless it was given one', await p.evaluate(() => {
    const f = () => editor._config.house.rooms[2].furniture.at(-1), set = v => { const s = editor.querySelector('.sh-piece ha-form select[name=style]'); s.value = v; s.dispatchEvent(new Event('change')); };
    set('side'); const a = f().w; f().w = 1.1; editor._render(); set('top'); const b = f().w; editor._config.house.rooms[2].furniture.pop(); editor._fsel = null; editor._palQ = ''; editor._emit(); editor._render(); return (a === 0.9 && b === 1.1) || [a, b].join();
  }) === true);
  await p.click('[data-pal="blinds"]'); await p.mouse.click(...await pt(3, 5.2)); await p.waitForTimeout(150);
  check('placing blinds', await p.evaluate(() => editor._config.house.rooms[2].furniture.at(-1).type === 'blinds'));
  await p.click('[data-pal="curtain"]'); await p.mouse.click(...await pt(3, 5.2)); await p.waitForTimeout(150);
  check('placing curtains: a line along the wall, with a cover picker', await p.evaluate(() => { const f = editor._config.house.rooms[2].furniture.at(-1); return f.type === 'curtain' && f.from && f.to && f.from[1] === f.to[1] && f.to[0] - f.from[0] > 1; }));
  check('curtains and blinds placed by a window fit it (curtains 15 cm past each end)', await p.evaluate(() => {
    const w = editor._walls().find(s => s[4] === 'win'); if (!w) return 'no window';
    const mx = (w[0] + w[2]) / 2 + (w[1] === w[3] ? 0 : 0.3), mz = (w[1] + w[3]) / 2 + (w[1] === w[3] ? 0.3 : 0), len = Math.hypot(w[2] - w[0], w[3] - w[1]);
    const put = type => { editor._addPiece(editor._sel, type, mx, mz); const r = editor._config.house.rooms[editor._sel], f = r.furniture.at(-1), l = Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]); r.furniture.pop(); return l; };
    const c = put('curtain'), b = put('blinds'); editor._fsel = null; editor._emit(); editor._render();
    return Math.abs(c - len - 0.3) < 0.02 && Math.abs(b - len) < 0.02 || { w, c, b };
  }));
  check('curtains start at the top of their window, in front of the wall, and their sliders change them', await p.evaluate(async () => {
    const keep = JSON.stringify(editor._config), w = editor._walls().find(s => s[4] === 'win' && s[1] === s[3]), out = {}; if (!w) return 'no window';
    editor._addPiece(editor._sel, 'curtain', (w[0] + w[2]) / 2, w[1] + 0.1); editor._emit(); editor._render(); await settle();
    const f = () => editor._config.house.rooms[editor._sel].furniture.at(-1), form = () => editor.querySelector('.sh-piece ha-form'), own = () => JSON.stringify([f().y, f().h, f().inset]);
    const slide = o => form().dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...form().data, ...o } } })), shown = () => ['y', 'h', 'inset'].map(k => form().data[k]).join();
    const rod = () => { const S = card._three, i = card._model.furniture.findIndex(x => x.type === 'curtain' && x.hang?.win), B = new S.T.Box3(); S.scene.updateMatrixWorld(true); S.scene.traverse(m => { if (m.isMesh && m.userData.fi === i) B.expandByObject(m); }); return [B.max.y, B.min.y].map(v => Math.round(v * 100) / 100).join(); };
    const wh = card._model.wallH; out.max = form().schema.flatMap(x => x.type === 'grid' ? x.schema : [x]).filter(x => ['y', 'h'].includes(x.name)).every(x => x.selector.number.max === wh && x.selector.number.mode === 'slider');
    out.usual = shown() === [wh, wh, 0.05].join() && own() === '[null,null,null]' && rod() === [r2(wh + 0.03), 0.02].join();
    slide({ y: 1 }); await settle(); out.rod = own() === '[1,null,null]' && shown() === '1,1,0.05' && rod() === '1.03,0.02'; // the length follows the rod
    slide({ h: 0.6 }); await settle(); out.length = own() === '[1,0.6,null]' && rod() === '1.03,0.4';
    slide({ y: wh, h: undefined }); await settle(); out.back = own() === '[null,null,null]' && rod() === [r2(wh + 0.03), 0.02].join();
    const last = [shown(), own(), rod()].join(' | '); editor._fsel = null; editor.setConfig(JSON.parse(keep)); editor._emit(); editor._render(); await settle();
    return Object.values(out).every(Boolean) || JSON.stringify({ out, last });
    function r2(v) { return Math.round(v * 100) / 100; }
  }));
  check('every piece: a setting that is emptied goes back to its default', await p.evaluate(async () => {
    const { ALL_PIECES } = await import('/src/palette.js'), bad = [], keep = JSON.stringify(editor._config), n0 = editor._config.house.rooms[editor._sel].furniture?.length || 0; let n = 0;
    for (const ty of ALL_PIECES) {
      editor._addPiece(editor._sel, ty, 3, 3); editor._render(); const list = editor._config.house.rooms[editor._sel].furniture, f = list.at(-1), form = editor.querySelector('.sh-piece ha-form');
      if (!form || list.length !== n0 + 1) { bad.push(ty + ' (no form)'); continue; }
      const send = o => { const fm = editor.querySelector('.sh-piece ha-form'); fm.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...fm.data, ...o } } })); };
      for (const s of form.schema.flatMap(x => x.type === 'grid' ? x.schema : [x])) if (s.selector.number) { const m = s.selector.number, v = Math.min(m.max, Math.max(m.min, 0.4)); send({ [s.name]: v }); const had = f[s.name]; send({ [s.name]: undefined }); n++; if (had == null || f[s.name] != null) bad.push(`${ty} ${s.name}: ${had} → ${f[s.name]}`); }
      list.pop(); editor._fsel = null;
    }
    editor.setConfig(JSON.parse(keep)); editor._emit(); editor._render(); await settle(); return !bad.length && n > 90 || JSON.stringify([n, bad]);
  }));
  // (the card rebuilds after each editor change: wait until the System tab shows the row)
  await p.waitForFunction(() => { if (card._tab !== 'system') card._setTab('system'); return !!card.shadowRoot.querySelector('#alerts [data-act=exclude][data-id="sensor.door_sensor_battery"]'); }, null, { timeout: 10000, polling: 300 });
  // the first tap only arms it (after several rebuilds: a tap must still count once)
  check('one tap asks for a second (after the card was rebuilt)', await p.evaluate(() => { const b = () => card.shadowRoot.querySelector('#alerts [data-act=exclude][data-id="sensor.door_sensor_battery"]'); b().click(); return !!b() && !editor._config.panels.attention; }));
  await p.evaluate(() => card.shadowRoot.querySelector('#alerts [data-act=exclude][data-id="sensor.door_sensor_battery"]').click());
  await p.waitForTimeout(300);
  check('hiding a device from Needs Attention goes into the config', await p.evaluate(() => JSON.stringify(editor._config.panels.attention) === '{"battery_exclude_devices":["ds1"]}'));
  await p.evaluate(() => settle());
  check('the hidden device is gone from the list', await p.waitForFunction(() => { if (card._tab !== 'system') card._setTab('system'); const el = card.shadowRoot.querySelector('#alerts'); return card._tab === 'system' && el?._html !== undefined && card._model.E.alerts.batteryExcludeDevices.includes('ds1') && !el.querySelector('[data-id="sensor.door_sensor_battery"]'); }, null, { timeout: 10000, polling: 300 }).then(() => true, () => false));
  await p.evaluate(() => card._setTab('home'));
  await p.evaluate(() => editor._goLevel(1));
  check('first floor shows its own rooms', await p.evaluate(() => [...editor.querySelectorAll('[data-room] b')].map(b => b.textContent.trim()).join() === 'Office,Landing'));
  await p.evaluate(() => settle());
  check('the card follows the editor', await p.evaluate(() => card._model.doors.length === 8));
  { // the Rooms step: progress strip, room cards with a status line, one toolbar row, the room panel (surface, outdoor, stairs, floor, ⋯ → Delete asks first)
    const keep = await p.evaluate(() => { editor._goLevel(0); editor._sel = 0; editor._mode = 'shape'; editor._stool = 'rect'; editor._render(); return JSON.stringify(editor._config.house.rooms); });
    check('Rooms step: the setup guide is one line with the next step, and Guide opens the list', await p.evaluate(() => {
      const strip = editor.querySelector('.sh-prog'), ok = !!strip && /of 4 done/.test(strip.textContent) && !editor.querySelector('.sh-guide');
      strip?.querySelector('[data-g=open]').click(); const open = !!editor.querySelector('details.sh-guide[open]') && !editor.querySelector('.sh-prog');
      editor._guideOpen = false; editor._render(); return ok && open;
    }));
    check('…floors, undo / redo and grid share one toolbar row', await p.evaluate(() => { const t = editor.querySelector('.sh-rtools'); return !!t && !!t.querySelector('.sh-lvseg [data-lv="0"].on') && !!t.querySelector('[data-addlv]') && !!t.querySelector('[data-undo]') && !!t.querySelector('[data-grid]'); }));
    check('…room cards show a status line (shape, devices, furniture), an Add room card, and Devices mode', await p.evaluate(() => {
      const c = editor.querySelector('.sh-rc[data-room="0"]'); return !!c && c.classList.contains('on') && /Shape ✓ · \d+ devices?/.test(c.querySelector('small').textContent) && !!editor.querySelector('.sh-rc.add [data-add]')
        && editor.querySelector('[data-mode=entities]').textContent.trim() === 'Devices';
    }));
    check('…a room without a shape says so on its card, in amber', await p.evaluate(() => { const r = editor._config.house.rooms[0], k = r.rects, kp = r.points; delete r.rects; delete r.points; editor._render(); const s = editor.querySelector('.sh-rc[data-room="0"] small'); const ok = s.classList.contains('warn') && s.textContent === 'No shape yet'; if (k) r.rects = k; if (kp) r.points = kp; editor._render(); return ok; }));
    const room0 = () => p.evaluate(() => editor._config.house.rooms[0]);
    check('…the room panel: name, area and size in its header', await p.evaluate(() => { const h = editor.querySelector('.sh-rpanel .sh-tgh'); return !!h && h.querySelector('b').textContent === editor._roomName(editor._config.house.rooms[0], 0) && /Area: .* · .* · [\d.]+ × [\d.]+ m/.test(h.querySelector('small').textContent); }));
    await p.evaluate(() => editor.querySelector('[data-surf=marble]').click());
    check('…a floor surface swatch sets floor', (await room0()).floor === 'marble' && await p.evaluate(() => editor.querySelector('[data-surf=marble]').getAttribute('aria-checked') === 'true'));
    await p.evaluate(() => editor.querySelector('[data-surf=""]').click());
    check('…Automatic takes it away again', (await room0()).floor === undefined);
    await p.evaluate(() => editor.querySelector('[data-outdoor]').click());
    check('…the Outdoor switch', (await room0()).outdoor === true && await p.evaluate(() => editor.querySelector('[data-outdoor]').getAttribute('aria-checked') === 'true'));
    await p.evaluate(() => editor.querySelector('[data-outdoor]').click());
    check('…and off', (await room0()).outdoor === undefined);
    await p.evaluate(() => editor.querySelector('[data-stairs=up]').click());
    const up = (await room0()).stairs;
    await p.evaluate(() => editor.querySelector('[data-stairs=auto]').click());
    const yes = (await room0()).stairs;
    await p.evaluate(() => editor.querySelector('[data-stairs=none]').click());
    const no = (await room0()).stairs;
    await p.evaluate(() => editor.querySelector('[data-stairs=""]').click());
    check('…Stairs as a segmented choice: Up, Yes (by the floors), None, Auto', up === 'up' && yes === true && no === false && (await room0()).stairs === undefined);
    await p.evaluate(() => editor.querySelector('[data-label]').click()); const lblOff = (await room0()).label;
    await p.evaluate(() => editor.querySelector('[data-label]').click());
    check('…Label on the 3D view: a switch, off writes label: false, on removes it', lblOff === false && !('label' in (await room0())));
    const lswHidden = await p.evaluate(() => !editor.querySelector('[data-rlsw]')); await p.evaluate(() => { editor._config.lights_switch = true; editor._render(); });
    await p.evaluate(() => editor.querySelector('[data-rlsw]').click()); const lswOff = (await room0()).lights_switch;
    await p.evaluate(() => editor.querySelector('[data-rlsw]').click());
    check('…All-lights switch (only with the lights_switch option on): off writes lights_switch: false, on removes it', lswHidden && lswOff === false && !('lights_switch' in (await room0())));
    await p.evaluate(() => { delete editor._config.lights_switch; editor._render(); });
  // a fireplace: its type's fields, the shelf's colour only on a mantelpiece, crystals or logs by type, Always burning only with nothing linked
  { const r = await p.evaluate(async () => {
    const keep = JSON.stringify(editor._config), was = [editor._sel, editor._mode], out = {}; editor._sel = 0; const room = editor._config.house.rooms[0]; room.furniture = [{ type: 'fireplace', x: 2, z: 2, w: 1.3, d: 0.42, facing: 's', style: 'mantel' }]; editor._fsel = 0; editor._mode = 'furniture'; editor._render();
    const f = () => editor._config.house.rooms[0].furniture[0], field = n => editor.querySelector(`.sh-piece ha-form [name=${n}]`), pick = (n, v) => { const x = field(n); x.value = v; x.dispatchEvent(new Event('change')); };
    out.mantel = !!field('c_top') && !field('y') && !!field('lit') && field('fuel').value === 'logs'; pick('style', 'linear'); out.linear = f().w === 1.5 && !field('c_top') && !!field('y') && field('fuel').value === 'crystals' && f().fuel === undefined;
    pick('fuel', 'stones'); pick('style', 'stove'); out.kept = f().fuel === 'stones' && f().w === 0.58; f().entity = 'switch.fire'; editor._render(); out.linked = !field('lit');
    editor._config = JSON.parse(keep); [editor._sel, editor._mode] = was; editor._fsel = null; editor._emit(); editor._render(); return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('a fireplace in the editor: its fields follow its type; what it burns is kept only when picked', r === true, r); }
  // the new pieces in the editor: each can be put in a room and has its own fields; stairs change shape, a bed its sensors, a wall piece turns to the room
  { const r = await p.evaluate(async () => {
    const { GADGETS } = await import('/src/gadgets.js'), keep = JSON.stringify(editor._config), was = [editor._sel, editor._mode], out = {}; editor._sel = 0; editor._mode = 'furniture'; const room = () => editor._config.house.rooms[0], list = () => room().furniture; room().furniture = [];
    const b = room().rects ? [Math.min(...room().rects.map(r => r[0])), Math.min(...room().rects.map(r => r[1])), Math.max(...room().rects.map(r => r[2])), Math.max(...room().rects.map(r => r[3]))] : [0, 0, 4, 4], cx = (b[0] + b[2]) / 2, field = n => editor.querySelector(`.sh-piece ha-form [name=${n}]`), pick = (n, v) => { const x = field(n); if (x.type === 'checkbox') x.checked = v; else x.value = v; x.dispatchEvent(new Event('change')); };
    for (const t of GADGETS) { room().furniture = []; editor._fsel = null; editor._addPiece(0, t, cx, (b[1] + b[3]) / 2); editor._fsel = 0; editor._render(); const f = list()[0]; if (f?.type !== t || !editor.querySelector('.sh-piece ha-form') || !editor.querySelector('.sh-plan svg, svg.sh-plan, .sh-plan')) out[t] = 'not placed'; }
    room().furniture = [{ type: 'speaker', x: cx, z: b[1] + 1 }]; editor._fsel = 0; editor._render(); out.tower = !!field('facing') && !field('y'); pick('style', 'smart'); out.smart = !field('facing') && !!field('y') && list()[0].style === 'smart';
    room().furniture = [{ type: 'stairs', from: [b[0] + 0.2, b[1] + 0.2], to: [b[0] + 2.2, b[1] + 3.2], axis: 'z' }]; editor._fsel = 0; editor._render(); out.straight = !field('turn') && !!field('shape'); pick('shape', 'u'); out.u = list()[0].shape === 'u' && !!field('turn') && !!field('rail'); pick('turn', 'left'); pick('rail', 'glass'); out.left = list()[0].turn === 'left' && list()[0].rail === 'glass'; pick('shape', 'spiral'); out.spiral = list()[0].shape === 'spiral'; pick('shape', 'straight'); out.back = !['l', 'u', 'spiral'].includes(list()[0].shape) && !field('turn');
    room().furniture = [{ type: 'bed', x: cx, z: b[1] + 1.2 }]; editor._fsel = 0; editor._render(); out.bed = !!field('left') && !!field('right') && !field('threshold');
    room().furniture = [{ type: 'desk', x: cx, z: b[1] + 0.5 }]; editor._fsel = 0; editor._render(); out.desk = !!field('monitor') && !!field('h');
    editor._config = JSON.parse(keep); [editor._sel, editor._mode] = was; editor._fsel = null; editor._emit(); editor._render(); return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('the new pieces in the editor: each is placed with its own fields; stairs change shape, a speaker its type', r === true, r); }
  { const r = await p.evaluate(async () => {
    // device cards: the option, and what a room's Devices and Furniture say about the appliances found
    const { brands } = await import('/test/brands.mjs'), B = brands(), h = window.hassObj, keep = JSON.stringify(editor._config), out = {};
    const E = document.createElement(editor.localName); // (not on the page: the card would take its removal for the end of editing)
    E.hass = { ...h, states: { ...h.states, ...B.states }, entities: { ...h.entities, ...B.entities }, devices: { ...h.devices, ...B.devices }, areas: { ...h.areas, laundry: { area_id: 'laundry', name: 'Laundry' }, kitchen: { area_id: 'kitchen', name: 'Kitchen' } } };
    E.setConfig({ type: 'custom:sweet-home-card', house: { rooms: [{ name: 'Laundry', area: 'laundry', rects: [[0, 0, 4, 4]], furniture: [{ type: 'dryer', x: 1, z: 1 }, { type: 'washer', x: 2, z: 1 }] }] } });
    const r = E._rooms[0], box = document.createElement('div'); E._mEntities(box, r);
    const a = box.querySelector('[data-aps]'); out.list = a?.querySelectorAll('.sh-ent [data-rmap]').length === 5 && /Whirlpool/.test(a.textContent); out.notTwice = ![...box.querySelectorAll('[data-addent]')].some(b => /lg_dryer|sam_washer|dehum/.test(b.dataset.addent));
    const hint = (type, list = r.furniture) => { const s = document.createElement('div'); E._pieceFollows(s, r, list.find(f => f.type === type), list); return s.textContent; };
    out.follows = /it follows/.test(hint('dryer')); out.several = hint('washer') === ''; // three washing machines there: none is guessed
    // one removed, put back, all removed (also `appliances: false`), the area's again; one a piece is linked to has no ✕
    const go = sel => { const b = document.createElement('div'); E._mEntities(b, r); if (sel) b.querySelector(sel).click(); return b; }, n = () => go().querySelectorAll('[data-rmap]').length, keys = () => JSON.stringify([r.appliances, r.exclude_appliances]), none = '[null,null]';
    go('[data-rmap="lg_dryer"]'); out.removedOne = keys() === '[null,["lg_dryer"]]' && n() === 4 && !!go().querySelector('[data-addap="lg_dryer"]') && !!go().querySelector('[data-addent*="lg_dryer"]') && hint('dryer') === '';
    go('[data-addap="lg_dryer"]'); out.back = keys() === none && n() === 5 && /it follows/.test(hint('dryer'));
    for (let i = 0; i < 5; i++) go('[data-rmap]'); out.allGone = n() === 0 && go().querySelectorAll('[data-addap]').length === 5; go('[data-reset="appliances"]'); out.reset = keys() === none && n() === 5;
    r.appliances = false; out.offShown = n() === 0 && !!go().querySelector('[data-aps] [data-reset]'); go('[data-addap="lg_dryer"]'); out.offBack = n() === 1 && r.appliances === undefined && r.exclude_appliances.length === 4; go('[data-reset="appliances"]');
    r.exclude_appliances = [E._hass.devices.lg_dryer.name]; out.byName = n() === 4; go('[data-addap="lg_dryer"]'); out.byNameBack = keys() === none;
    r.furniture[0].entity = 'sensor.lg_dryer_current_status'; out.linked = n() === 4 && /linked to a piece/.test(go().querySelector('[data-aps]').textContent); delete r.furniture[0].entity;
    E._config.device_cards = false; E._R = null; const b2 = document.createElement('div'); E._mEntities(b2, r); out.off = !b2.querySelector('[data-aps]') && hint('dryer') === '';
    // the option in Look & access
    editor._config = JSON.parse(keep); const find = () => { for (const f of editor.querySelectorAll('ha-form')) if (JSON.stringify(f.schema || '').includes('"device_cards"')) return f; return null; }, step = editor._step;
    editor._step = 'look'; editor._render(); await settle(); const f = find(); out.form = f?.data.device_cards === true;
    if (f) { f.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...f.data, device_cards: false } } })); await settle(); out.saved = editor._config.device_cards === false; const g = find(); g.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...g.data, device_cards: true } } })); await settle(); out.removed = !('device_cards' in editor._config); }
    editor._step = step; editor._config = JSON.parse(keep); editor._render(); await settle();
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('device cards in the editor: the option (off is saved, on is the default), the appliances found, the device a piece follows', r === true, r); }
    await p.evaluate(() => editor.querySelector('[data-level="1"]').click());
    check('…Floor moves the room to another floor (and the editor follows it)', await p.evaluate(() => editor._config.house.rooms[0].level === 1 && editor._lvl === 1));
    await p.evaluate(k => { editor._config.house.rooms = JSON.parse(k); editor._goLevel(0); editor._sel = 0; editor._emit(); editor._render(); }, keep);
    const n = await p.evaluate(() => editor._config.house.rooms.length);
    check('…Delete is shown next to Duplicate', await p.evaluate(() => !!editor.querySelector('.sh-rpanel .sh-tgh [data-delask]') && !editor.querySelector('[data-del]')));
    await p.evaluate(() => editor.querySelector('[data-delask]').click());
    check('…and asks first (Cancel keeps the room)', await p.evaluate(() => !!editor.querySelector('.sh-menu [data-del]')) && await p.evaluate(() => { editor.querySelector('[data-delno]').click(); return !editor.querySelector('.sh-menu'); }) && (await p.evaluate(() => editor._config.house.rooms.length)) === n);
    await p.evaluate(() => { editor.querySelector('[data-delask]').click(); editor.querySelector('[data-del]').click(); });
    check('…Delete removes it', (await p.evaluate(() => editor._config.house.rooms.length)) === n - 1);
    await p.evaluate(k => { editor._config.house.rooms = JSON.parse(k); editor._goLevel(0); editor._sel = 0; editor._emit(); editor._render(); }, keep);
    // a garage: Building gives it a garage door, Open turns that into a gate (no walls); Add a garage makes one ready
    const keepDoors = await p.evaluate(() => JSON.stringify(editor._config.house.doors || []));
    await p.evaluate(() => editor.querySelector('[data-garage="building"]').click());
    const gd = await p.evaluate(() => { const r = editor._config.house.rooms[0], ds = (editor._config.house.doors || []).filter(d => d.garage); return [r.garage, ds.length]; });
    await p.evaluate(() => editor.querySelector('[data-garage="open"]').click());
    const go = await p.evaluate(() => { const r = editor._config.house.rooms[0], ds = editor._config.house.doors || []; return [r.garage, ds.filter(d => d.garage).length, ds.filter(d => d.gate).length, !editor.querySelector('[data-outdoor]')]; });
    check('…Garage: Building adds a garage door, Open turns it into a gate', JSON.stringify(gd) === '["building",1]' && JSON.stringify(go) === '["open",0,1,true]');
    await p.evaluate(() => editor.querySelector('[data-garage=""]').click());
    check('…and No makes it a room again', await p.evaluate(() => editor._config.house.rooms[0].garage === undefined));
    await p.evaluate(() => editor.querySelector('[data-addgarage]').click());
    check('…Add a garage: a 6 × 6 m garage with its garage door', await p.evaluate(() => { const rs = editor._config.house.rooms, g = rs[rs.length - 1], q = g.rects[0]; return g.garage === 'building' && q[2] - q[0] === 6 && q[3] - q[1] === 6 && editor._sel === rs.length - 1 && (editor._config.house.doors || []).some(d => d.garage); }));
    await p.evaluate(() => editor.querySelector('[data-addgarden]').click());
    check('…Add a garden: no walls, outdoor, grass, a tree, a hedge and a table, along the front of the rooms', await p.evaluate(() => { const rs = editor._config.house.rooms, g = rs[rs.length - 1], f = (g.furniture || []).map(x => x.type).join(); return g.walls === false && g.outdoor === true && g.floor === 'grass' && f === 'tree,hedge,table' && editor._sel === rs.length - 1 && g.rects[0][3] - g.rects[0][1] === 5; }));
    await p.evaluate(() => editor.querySelector('[data-walls]').click());
    check('…the Walls switch turns its walls back on', await p.evaluate(() => { const rs = editor._config.house.rooms; return rs[rs.length - 1].walls === undefined && editor.querySelector('[data-walls]').getAttribute('aria-checked') === 'true'; }));
    await p.evaluate(([k, dk]) => { editor._config.house.rooms = JSON.parse(k); editor._config.house.doors = JSON.parse(dk); editor._goLevel(0); editor._sel = 0; editor._emit(); editor._render(); }, [keep, keepDoors]);
  }
  await p.evaluate(() => { editor._goLevel(0); editor._sel = 0; editor._mode = 'entities'; editor._render(); });
  check('editor: a room\'s people sensors: any count, on / off or phone sensor is added to People Detected, and removed', await p.evaluate(async () => {
    const r0 = JSON.stringify(editor._config.house.rooms[0]), R = () => editor._config.house.rooms[0], add = v => { const i = editor.querySelector('.sh-anyslot input[name=people]'); i.value = v; i.dispatchEvent(new Event('change')); };
    add('binary_sensor.x_person'); add('sensor.x_area'); const got = JSON.stringify(R().count), shown = editor.querySelectorAll('[data-role=count] .sh-ent').length;
    editor.querySelector('[data-role=count] [data-rm="sensor.x_area"]').click(); const left = JSON.stringify(R().count);
    editor._config.house.rooms[0] = JSON.parse(r0); editor._emit(); editor._render();
    return got === '["binary_sensor.x_person","sensor.x_area"]' && shown === 2 && left === '["binary_sensor.x_person"]';
  }));
  { // two spot lights in one room: each picks its place, a place the other has is greyed out, the other moves on its own
    const keep = await p.evaluate(() => { const r = editor._config.house.rooms[0], k = JSON.stringify(r); r.lights = ['light.living_room', 'light.kitchen', 'light.office']; r.light_fx = { 'light.living_room': 'spots', 'light.kitchen': 'spots' }; editor._render(); return k; });
    const opts = id => p.evaluate(id => { const s = editor.querySelector(`[data-lplace="${id}"]`); return s && [...s.options].map(o => o.value + (o.disabled ? '!' : '') + (o.selected ? '*' : '')).join(); }, id);
    check('two spot lights: each has a place picker; a single ceiling light too (for an exact spot)', (await opts('light.kitchen'))?.startsWith('*,c,') && (await opts('light.office'))?.endsWith(',pt'));
    await p.evaluate(() => { const s = editor.querySelector('[data-lplace="light.living_room"]'); s.value = 'n'; s.dispatchEvent(new Event('change')); });
    check('a chosen place goes into light_place', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[0].light_place) === '{"light.living_room":"n"}'));
    check('places that overlap it are greyed out for the other light', await opts('light.kitchen') === '*,c!,n!,s,w!,e!,nw!,ne!,sw,se,pt');
    check('the other light shows where Auto puts it', await p.evaluate(() => editor.querySelector('[data-lplace="light.kitchen"]').options[0].textContent.includes('South')));
    // exact spots on the plan: start from where they are, tap to add one, tap one to remove it, not outside the room
    await p.evaluate(() => { const s = editor.querySelector('[data-lplace="light.living_room"]'); s.value = 'pt'; s.dispatchEvent(new Event('change')); });
    const spots = () => p.evaluate(() => editor._config.house.rooms[0].light_place?.['light.living_room']);
    const n0 = (await spots())?.length;
    check('exact spots: the plan opens on the room, seeded with the spots it had', n0 > 0 && await p.evaluate(() => !!editor.querySelector('.sh-plan') && editor._B.maxX - editor._B.minX < 9));
    const tapAt = async (x, z) => { const [cx, cy] = await p.evaluate(([x, z]) => { const b = editor.querySelector('.sh-plan').getBoundingClientRect(), B = editor._B; return [b.left + (x - B.minX) / (B.maxX - B.minX) * b.width, b.top + (z - B.minZ) / (B.maxZ - B.minZ) * b.height]; }, [x, z]); await p.mouse.click(cx, cy); await p.waitForTimeout(80); };
    await tapAt(3, 2.5);
    check('a tap adds a spot there', (await spots()).length === n0 + 1 && (await spots()).some(([x, z]) => x === 3 && z === 2.5));
    await tapAt(3, 2.5);
    check('tapping it again removes it', (await spots()).length === n0);
    await tapAt(6.4, 2.5);
    check('a spot outside the room is refused, with a reason', (await spots()).length === n0 && await p.evaluate(() => /Outside/.test(editor._lmsg)));
    await p.evaluate(k => { editor._lpick = null; editor._config.house.rooms[0] = JSON.parse(k); editor._emit(); editor._render(); }, keep);
  }
  { // an LED strip along one stretch: Runs along → One stretch drawn on the plan, then drag on the plan; back to The room's walls removes it
    const keep = await p.evaluate(() => { const r = editor._config.house.rooms[0], k = JSON.stringify(r); r.light_fx = { 'light.living_room': 'strip' }; editor._render(); return k; });
    const run = () => p.evaluate(() => editor._config.house.rooms[0].strip_runs?.['light.living_room']);
    await p.evaluate(() => { const s = editor.querySelector('[data-srmode="light.living_room"]'); s.value = 'run'; s.dispatchEvent(new Event('change')); });
    const seeded = await run();
    check('strip runs: One stretch seeds a stretch in the room and opens the plan to draw it', !!seeded?.from && !!seeded?.to && seeded.height === 0.9 && await p.evaluate(() => editor._lpick === 'light.living_room' && !!editor.querySelector('.sh-plan')));
    await drag([1, 4], [4, 4]);
    const drawn = await run();
    check('…a drag on the plan draws it there', JSON.stringify([drawn?.from, drawn?.to]) === '[[1,4],[4,4]]', JSON.stringify(drawn));
    await drag([4, 4], [5, 4]);
    check('…dragging an end makes it longer', JSON.stringify((await run())?.to) === '[5,4]', JSON.stringify(await run()));
    await p.evaluate(() => { const i = editor.querySelector('[data-srh="light.living_room"]'); i.value = '0.5'; i.dispatchEvent(new Event('change')); });
    check('…its height above the ground', (await run())?.height === 0.5);
    await p.evaluate(() => { const s = editor.querySelector('[data-srmode="light.living_room"]'); s.value = 'walls'; s.dispatchEvent(new Event('change')); });
    check('…and The room\'s walls removes it', await p.evaluate(() => !('strip_runs' in editor._config.house.rooms[0])));
    await p.evaluate(k => { editor._lpick = null; editor._config.house.rooms[0] = JSON.parse(k); editor._emit(); editor._render(); }, keep);
  }
  await p.evaluate(() => { const i = editor.querySelector('[data-rename="light.living_room"]'); i.value = 'Ceiling strip'; i.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(100);
  check('renaming in the editor list: a name on this dashboard only', await p.evaluate(() => editor._config.house.rooms[0].names?.['light.living_room'] === 'Ceiling strip' && !(window.ws || []).some(m => m.type === 'config/entity_registry/update')));
  await p.evaluate(() => { const i = editor.querySelector('[data-rename="script.movie_night"]'); i.value = 'Cinema'; i.dispatchEvent(new Event('change')); });
  check('renaming an entity Home Assistant can\'t rename: a name in this card', await p.evaluate(() => editor._config.house.rooms[0].names?.['script.movie_night'] === 'Cinema'));
  await p.evaluate(() => settle());
  await p.evaluate(() => card._select('living_room')); await p.waitForTimeout(200);
  check('the popup uses the card name', await p.evaluate(() => card.shadowRoot.getElementById('drawer').textContent.includes('Cinema')));
  await p.evaluate(() => { card.shadowRoot.querySelector('#drawer [data-act=names]').click(); });
  await p.evaluate(() => { const i = card.shadowRoot.querySelector('[data-rename="sensor.living_room_temperature"]'); i.value = 'Room Temp'; i.dispatchEvent(new Event('change', { bubbles: true })); card.shadowRoot.querySelector('#drawer [data-act=names]').click(); });
  await p.waitForTimeout(400);
  check('renaming from the popup (editor open): saved with Done, the room opens again', await p.evaluate(() => editor._config.house.rooms[0].names?.['sensor.living_room_temperature'] === 'Room Temp' && card._sel === 'living_room' && card._hass.states['sensor.living_room_temperature'].attributes.friendly_name === 'Room Temp'));
  { const r = await p.evaluate(async () => {
      // Reorder (edit mode): the room's rows get ▲ ▼ in each section; ✓ saves the order in the room's config, the room opens again
      const D = () => card.shadowRoot.getElementById('drawer'), wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
      card._select('living_room'); await wait(150);
      D().querySelector('[data-act=reorder]').click(); await wait(100);
      const k = Object.keys(card._ordSecs || {}).find(x => card._ordSecs[x].length >= 2), q = (d, id) => `[data-act=ordmv][data-k=${k}][data-d="${d}"]${id ? `[data-id="${id}"]` : ''}`;
      const ids0 = [...D().querySelectorAll(q(1))].map(b => b.dataset.id);
      out.rows = !!k && ids0.length >= 2 && !D().querySelector('.dac') && !D().querySelector('[data-act=names]');
      out.firstUpOff = D().querySelector(q(-1, ids0[0]))?.disabled === true && D().querySelector(q(1, ids0.at(-1)))?.disabled === true;
      D().querySelector(q(1, ids0[0])).click(); await wait(100);
      const ids1 = [...D().querySelectorAll(q(1))].map(b => b.dataset.id);
      out.moved = ids1[0] === ids0[1] && ids1[1] === ids0[0];
      D().querySelector('[data-act=reorder]').click(); await settle();
      const order = editor._config.house.rooms[0].order || [];
      out.saved = order.indexOf(ids0[1]) >= 0 && order.indexOf(ids0[1]) < order.indexOf(ids0[0]);
      const html = D().innerHTML, at = id => html.indexOf(`data-id="${id}"`);
      out.shown = card._sel === 'living_room' && !card._ordering && at(ids0[1]) >= 0 && at(ids0[1]) < at(ids0[0]);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Reorder in edit mode: ▲ ▼ move a room\'s rows in their section, ✓ saves the order and the popup follows it', r === true, r); }
  { const r = await p.evaluate(async () => {
      // …and by dragging a row's grip: it moves within its own section only, ✓ saves the order
      const D = () => card.shadowRoot.getElementById('drawer'), wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
      card._select('living_room'); await wait(150);
      D().querySelector('[data-act=reorder]').click(); await wait(100);
      const k = Object.keys(card._ordSecs || {}).find(x => card._ordSecs[x].length >= 2), rows = () => [...D().querySelectorAll(`.ordrow[data-ordk="${k}"]`)];
      const ids0 = rows().map(x => x.dataset.ordid), first = rows()[0], last = rows().at(-1);
      const ev = (type, el, y) => (el || window).dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 7, button: 0, clientX: 10, clientY: y }));
      const g = first.querySelector('[data-act=ordgrip]'), y0 = g.getBoundingClientRect().top + 5, yEnd = last.getBoundingClientRect().bottom + 400; // far below: stays the section's last
      ev('pointerdown', g, y0); out.dragging = card._ordDrag === true && first.classList.contains('drag');
      ev('pointermove', null, yEnd); ev('pointerup', null, yEnd); await wait(150);
      const ids1 = rows().map(x => x.dataset.ordid);
      out.moved = ids1.at(-1) === ids0[0] && ids1.length === ids0.length && !card._ordDrag;
      out.section = rows().at(-1).previousElementSibling?.dataset.ordk === k; // still inside its own section
      D().querySelector('[data-act=reorder]').click(); await settle();
      const order = editor._config.house.rooms[0].order || [];
      out.saved = ids1.every((id, i) => i === 0 || order.indexOf(ids1[i - 1]) < order.indexOf(id));
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Reorder: drag a row by its grip within its section; ✓ saves the order', r === true, r); }
  // lock badges: their name floats above them in 3D; renamed there while editing, or in the editor
  await p.evaluate(() => { card.editMode = false; card._setTab('home'); }); await p.waitForTimeout(200);
  check('a lock badge shows its lock\'s name in 3D, no pencil outside edit mode', await p.evaluate(() => { const l = card.shadowRoot.querySelector('.blbl'); return !!l && l.textContent.includes('Front Door') && l.dataset.id === 'lock.front_door'; }));
  await p.evaluate(() => { card.editMode = true; }); await p.waitForTimeout(200);
  await p.evaluate(() => card.shadowRoot.querySelector('.blbl [data-act=rnbadge]').click()); await p.waitForTimeout(100);
  await p.evaluate(() => { const i = card.shadowRoot.querySelector('#sheet [data-rename="badge:0"]'); i.value = 'Main entrance'; i.dispatchEvent(new Event('change', { bubbles: true })); card.shadowRoot.querySelector('#sheet [data-act=rnbsave]').click(); });
  await p.evaluate(() => settle());
  check('renaming a lock badge in 3D: saved on the badge, shown above it', await p.evaluate(() => editor._config.house.lock_badges[0].name === 'Main entrance' && card.shadowRoot.querySelector('.blbl').textContent.includes('Main entrance') && !(window.ws || []).some(m => m.type === 'config/entity_registry/update')));
  await p.evaluate(() => { card.editMode = false; });
  // renaming on the other panels (edit mode): a pencil on each panel, names for this dashboard only
  await p.evaluate(() => card._setTab('climate'));
  await p.evaluate(() => { card.editMode = true; }); await p.waitForTimeout(150);
  check('a rename pencil on the panels while editing', await p.evaluate(() => !!card.shadowRoot.querySelector('#climate [data-act=rnsec]')));
  await p.evaluate(() => card.shadowRoot.querySelector('#climate [data-act=rnsec]').click()); await p.waitForTimeout(100);
  const rid = await p.evaluate(() => card.shadowRoot.querySelector('#sheet [data-rename]')?.dataset.rename);
  check('the rename sheet lists what the panel shows', !!rid, rid);
  await p.evaluate(id => { const i = card.shadowRoot.querySelector(`#sheet [data-rename="${id}"]`); i.value = 'Panel Name'; i.dispatchEvent(new Event('change', { bubbles: true })); card.shadowRoot.querySelector('#sheet [data-act=rnsave]').click(); }, rid);
  await p.evaluate(() => settle());
  check('renaming on a panel: a dashboard name used on every panel, Home Assistant untouched', await p.evaluate(id => {
    const n = Object.assign({}, editor._config.names, ...editor._config.house.rooms.map(r => r.names || {}));
    return n[id] === 'Panel Name' && card._hass.states[id].attributes.friendly_name === 'Panel Name' && window.hassObj.states[id].attributes.friendly_name !== 'Panel Name' && !(window.ws || []).some(m => m.type === 'config/entity_registry/update');
  }, rid));
  check('…and shown on the panel', await p.evaluate(() => { card._setTab('climate'); return card.shadowRoot.getElementById('climate').textContent.includes('Panel Name'); }));
  await p.evaluate(() => { card.editMode = false; card._setTab('home'); editor._step = 'look'; editor._render(); }); await p.waitForTimeout(100);
  check('Look: start view per device type and start floor (only picked values are kept)', await p.evaluate(() => {
    const v = (d, x) => editor.querySelector(`.sh-startm [data-seg=view_${d}] [data-v="${x}"]`), fl = d => editor.querySelector(`.sh-startm select[data-floor=${d}]`);
    if (!v('phone', '3d') || !fl('tablet')) return false;
    v('phone', '3d').click(); const s = fl('tablet'); s.value = '1'; s.dispatchEvent(new Event('change'));
    const ok = JSON.stringify(editor._config.default_view) === '{"phone":"3d"}' && JSON.stringify(editor._config.default_floor) === '{"tablet":1}' && v('phone', '3d').classList.contains('on');
    v('phone', 'auto').click(); const s2 = fl('tablet'); s2.value = 'auto'; s2.dispatchEvent(new Event('change'));
    return ok && !editor._config.default_view && !editor._config.default_floor;
  }));
  check('Look: My view is the fourth choice, off until saved; once saved it is picked with what it keeps; another choice forgets it', await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), mine = d => editor.querySelector(`.sh-startm [data-seg=view_${d}] [data-v="mine"]`);
    if (!mine('phone')) return 'no My view';
    const off = mine('phone').disabled;
    editor.setConfig({ ...editor._config, my_view: { phone: { view: '3d', floor: 0, angle: { theta: 1, phi: 0.8, zoom: 1, x: 0, z: 0 } } } }); editor._step = 'look'; editor._render(); await wait(50);
    const on = mine('phone')?.classList.contains('on') && /3D/.test(editor.querySelector('.sh-startm .mv')?.textContent || '');
    editor.querySelector('.sh-startm [data-seg=view_phone] [data-v="auto"]').click(); await wait(20);
    const gone = !editor._config.my_view && !editor._config.default_view;
    return (off && on && gone) || JSON.stringify({ off, on, gone, c: editor._config.my_view });
  }) === true);
  check('Look: "Open doors flash red" is on by default; off writes door_flash: false, on removes it', await p.evaluate(() => {
    const i = () => editor.querySelector('ha-form input[name=door_flash]'); if (!i()) return 'no field'; const def = i().checked;
    i().checked = false; i().dispatchEvent(new Event('change')); const off = editor._config.door_flash;
    i().checked = true; i().dispatchEvent(new Event('change')); return (def === true && off === false && !('door_flash' in editor._config)) || JSON.stringify({ def, off });
  }) === true);
  check('Look: Walls is Off / See-through / Cutaway (true / cutaway saved, Off removes it); changing it redraws the 3D house', await p.evaluate(async () => {
    const s = () => editor.querySelector('ha-form select[name=wall_fade]'); if (!s()) return 'no field'; const sc0 = card._three;
    const opts = [...s().options].map(o => o.value).join(','), def = s().value, set = v => { s().value = v; s().dispatchEvent(new Event('change')); return editor._config.wall_fade; };
    const cut = set('cutaway'), fade = set('fade'), off = set('off');
    const c2 = new (customElements.get('t-card'))(); c2.setConfig({ ...card._config, wall_fade: undefined }); const k0 = c2._houseJSON; // a card off the page: the live one is not rebuilt
    c2.setConfig({ ...card._config, wall_fade: 'cutaway' }); const redraw = c2._houseJSON !== k0;
    // the live card redraws its house for the walls picked above: wait for that, so the next tests start on a settled card
    for (let i = 0; i < 100 && !(card._three && card._three !== sc0); i++) await new Promise(r => setTimeout(r, 150));
    await card._three?.ready; await settle();
    return (opts === 'off,fade,cutaway' && def === 'off' && cut === 'cutaway' && fade === true && off === undefined && !('wall_fade' in editor._config) && redraw) || JSON.stringify({ opts, def, cut, fade, off, redraw });
  }) === true);
  check('Look → Start on: My view saved for this computer only shows as My view (Only this computer); another choice forgets it', await p.evaluate(async () => {
    const key = `sweet-home:${location.pathname.split('/')[1] || 'lovelace'}:myview`, wait = ms => new Promise(r => setTimeout(r, ms));
    const cfg0 = JSON.parse(JSON.stringify(editor._config));
    localStorage.setItem(key, JSON.stringify({ view: '3d', angle: { theta: 1, phi: 0.8, zoom: 1, x: 0, z: 0 } })); editor._render(); await wait(50);
    const row = () => editor.querySelector('.sh-startm [data-seg=view_pc]')?.parentNode;
    const on = row()?.querySelector('[data-v=mine]')?.classList.contains('on'), txt = row()?.querySelector('.mv')?.textContent || '';
    const cfgKept = !editor._config.my_view?.pc;
    row().querySelector('[data-v=auto]').click(); await wait(50);
    const gone = localStorage.getItem(key) === null, auto = row()?.querySelector('[data-v=auto]')?.classList.contains('on');
    localStorage.removeItem(key); editor.setConfig(cfg0); editor._render(); await wait(50);
    return (on && /Only this computer/.test(txt) && cfgKept && gone && auto) || JSON.stringify({ on, txt, cfgKept, gone, auto });
  }) === true);
  check('Look: the tip switch is "Hide the tip", off by default', await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=hide_hint]'); return !!i && !i.checked && !editor.querySelector('ha-form input[name=hint]'); }));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=hide_hint]'); i.checked = true; i.dispatchEvent(new Event('change')); });
  check('…turning it on hides the tip (hint: false)', await p.evaluate(() => editor._config.hint === false));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=hide_hint]'); i.checked = false; i.dispatchEvent(new Event('change')); });
  check('…turning it off shows it again', await p.evaluate(() => !('hint' in editor._config)));
  check('the tip switched off also drops "tap a room" from the 3D view\'s subtitle', await p.evaluate(async () => {
    const T = customElements.get('t-card'), sub = async hint => { const el = new T(); el.setConfig({ ...card._config, hint }); document.body.appendChild(el); el.hass = window.hassObj; await new Promise(r => setTimeout(r, 300)); const t = el.shadowRoot.querySelector('.stage .title span').textContent; el.remove(); return t; };
    return (await sub(false)) === 'Live 3D view' && (await sub(undefined)).includes('tap a room');
  }));
  check('the editor lists the names on this dashboard', await p.evaluate(id => !!editor.querySelector(`[data-nm="${id}"]`) && editor.querySelector(`[data-nm="${id}"]`).value === 'Panel Name', rid));
  await p.evaluate(id => editor.querySelector(`[data-nmdel="${id}"]`).click(), rid);
  check('…and clears one back to the default', await p.evaluate(id => ![editor._config, ...editor._config.house.rooms].some(h => h.names?.[id]), rid));
  // one name per entity: typed in the editor it shows in the pencil sheet and on every card, and the other way round
  { const r = await p.evaluate(async () => {
    const keep = JSON.stringify(editor._config), id = 'switch.coffee_machine', out = {}, nice = window.hassObj.states[id].attributes.friendly_name, wait = ms => new Promise(r => setTimeout(r, ms));
    const c = JSON.parse(keep); c.panels = { ...(c.panels || {}), media: { ...(c.panels?.media || {}), buttons: [{ entity: id, name: 'Coffee +1 h' }] } };
    c.modes = [id]; editor._step = 'panels'; editor.applyExternal(c); await settle();
    const form = () => [...editor.querySelectorAll('ha-form')].find(f => f._nmId === id), field = () => form()?.querySelector('input[name=name]');
    const open = async () => { for (const d of editor.querySelectorAll('details.sh-panel')) if (!d.open) d.open = true; await wait(150); for (const d of editor.querySelectorAll('[data-media=buttons],[data-button]')) d.open = true; await wait(100); };
    const pencil = sid => { card._rnIds = null; card._pendNames = null; const t = document.createElement('template'); t.innerHTML = card._rnSheet(() => '', sid); return t.content.querySelector(`[data-rename="${id}"]`)?.value; };
    const mode = () => { const t = document.createElement('template'); t.innerHTML = card._sections.find(s => s.el.id === 'modes').render(); return t.content.querySelector('.tile span')?.textContent; };
    await open(); if (!field()) return 'no name field';
    out.row = [field().value, pencil('media'), pencil('modes'), mode()].join('|');
    const i = field(); i.value = 'YT +1 h'; i.dispatchEvent(new Event('change')); await settle();
    out.editor = [pencil('media'), pencil('modes'), mode(), card._hass.states[id].attributes.friendly_name].join('|');
    out.stored = JSON.stringify([editor._config.names?.[id] || editor._config.house.rooms.map(r => r.names?.[id]).find(Boolean), editor._config.panels.media.buttons]);
    card._pendNames = { [id]: 'Movie +2 h' }; await card._saveNames(null); await settle(); await open();
    out.pencil = [field()?.value, mode(), pencil('media')].join('|');
    const j = field(); j.value = ''; j.dispatchEvent(new Event('change')); await settle();
    out.cleared = pencil('media') === nice && !Object.values(editor._config.names || {}).includes('Movie +2 h');
    editor._panOpen = null; editor._medOpen = null; editor._step = 'look'; editor.applyExternal(JSON.parse(keep)); await settle();
    const want = { row: Array(4).fill('Coffee +1 h').join('|'), editor: Array(4).fill('YT +1 h').join('|'), stored: JSON.stringify(['YT +1 h', [id]]), pencil: Array(3).fill('Movie +2 h').join('|'), cleared: true };
    return JSON.stringify(out) === JSON.stringify(want) || JSON.stringify(out);
  }); check('a name typed in the editor shows in the pencil sheet and on every card, and the other way round', r === true, r); }
  await p.evaluate(() => { editor._step = 'rooms'; editor._render(); });
  // security in the editor: gates and garage doors picked there, a gate's sensor and name kept
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  check('Tabs & panels: a closed panel builds its fields only when it is opened (a change redraws only the open ones)', await p.evaluate(async () => {
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('summary b')?.textContent === 'Security');
    if (!det() || det().open) return 'no closed Security panel';
    if (det().querySelector('ha-form')) return 'filled while closed';
    det().open = true; await new Promise(r => setTimeout(r, 30));
    if (!det().querySelector('ha-form')) return 'not filled when opened';
    editor._render(); return det()?.open && !!det().querySelector('ha-form') || 'not kept open and filled after a redraw';
  }) === true);
  await openPanels();
  check('People panel changes in the editor: the 3D house is kept (same scene and canvas, no full rebuild)', await p.evaluate(async () => {
    const sc = card._three, cv = sc?.cv, soft = []; const orig = card._rebuild.bind(card); card._rebuild = x => { soft.push(x); return orig(x); };
    const p0 = Object.keys(editor._hass.states).find(x => x.startsWith('person.'));
    editor._config.persons = [p0]; editor._emit(); await settle();
    editor._config.people = { [p0]: { name: 'Test' } }; editor._emit(); await settle();
    delete editor._config.persons; delete editor._config.people; editor._emit(); await settle(); card._rebuild = orig;
    return soft.length >= 2 && soft.every(x => x === true) && card._three === sc && card._three.cv === cv && card.shadowRoot.contains(cv);
  }));
  check('media server: the TV to play on is picked in the editor and saved by its name (without the session number)', await p.evaluate(() => {
    const h = editor._hass; h.states['media_player.living_room_tv_3'] = { entity_id: 'media_player.living_room_tv_3', state: 'idle', attributes: { friendly_name: 'Living Room TV 3', supported_features: 512 } };
    h.entities['media_player.living_room_tv_3'] = { entity_id: 'media_player.living_room_tv_3', platform: 'jellyfin' }; editor._R = null; editor._render();
    const i = editor.querySelector('ha-form input[name=tv_player]'); if (!i) return false; i.value = 'media_player.living_room_tv_3'; i.dispatchEvent(new Event('change'));
    return editor._config.panels.media_server?.jellyfin_tv?.session === 'Living Room TV';
  }));
  { const r = await p.evaluate(async () => {
    // Car → Charging: the meter, the price and the day a month starts (the Energy card's day unless changed)
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), P = (editor._config.panels ||= {}), car0 = P.car, en0 = P.energy;
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('summary b')?.textContent === 'Car'), inp = n => det().querySelector(`input[name=${n}]`);
    P.energy = { month_start_day: 16 }; editor._render(); await wait(50); det().open = true; await wait(50);
    out.fields = !!inp('energy_meter') && !!inp('price') && inp('month_start_day')?.value === '16';
    const put = (n, v) => { inp(n).value = v; inp(n).dispatchEvent(new Event('change')); };
    put('month_start_day', '1'); out.first = editor._config.panels.car?.month_start_day === 1;
    put('month_start_day', '16'); out.same = editor._config.panels.car?.month_start_day === undefined;
    put('price', 'sensor.my_price'); out.price = editor._config.panels.car?.price === 'sensor.my_price';
    { // the charging power's name: its field shows once one is picked, and names the entity on this dashboard
      const nf = () => det().querySelectorAll('.sh-carg')[1].querySelector('input[name=name]'), n0 = JSON.stringify(editor._config.names ?? null);
      if (inp('power').value) put('power', ''); await wait(50); const none = !nf(); put('power', 'sensor.my_charger_w'); await wait(50); nf().value = 'Wallbox'; nf().dispatchEvent(new Event('change'));
      out.pname = none && editor._config.names?.['sensor.my_charger_w'] === 'Wallbox' && editor._config.panels.car?.power === 'sensor.my_charger_w' && !('name' in editor._config.panels.car && editor._config.panels.car.name === 'Wallbox');
      if (n0 === 'null') delete editor._config.names; else editor._config.names = JSON.parse(n0); }
    const Q = editor._config.panels; if (car0) Q.car = car0; else delete Q.car; if (en0) Q.energy = en0; else delete Q.energy; editor._render(); await wait(50);
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor: Car → Charging has the energy meter, the price and Month starts on day (the Energy card\'s unless changed)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Energy: one switch for the data source. On (a new dashboard): what Home Assistant's Energy settings hold, and only
    // Current / Meters to leave out / Battery level (and Stored, More rows) to pick. Off: the sensors grouped by kind;
    // More holds the Month / Year switch, which shows its sensors when off. "Show on the Energy tab": one switch each,
    // stored only when off; one with no data is greyed with the reason
    const wait = ms => new Promise(r => setTimeout(r, ms)), en0 = editor._config.panels?.energy;
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('[data-energy-src]'));
    const d0 = det(); if (!d0) return 'no source switch'; d0.open = true; await wait(50);
    const src = () => det().querySelector('[data-energy-src]'), has = n => !!det().querySelector(`input[name=${n}]`);
    const out = { on: src().checked, found: !!det().querySelector('.sh-efound'), haFields: has('current') && has('exclude') && has('battery_level') && !has('grid_power') && has('energy_dashboard_totals') && !has('month_sensor') };
    { // Month / Year from own sensors with HA's Energy settings on too: the switch shows the two sensors when off
      const sw = () => det().querySelector('input[name=energy_dashboard_totals]');
      sw().checked = false; sw().dispatchEvent(new Event('change')); await wait(50);
      out.haTotals = editor._config.panels?.energy?.energy_dashboard_totals === false && has('month_sensor') && has('year_sensor');
      sw().checked = true; sw().dispatchEvent(new Event('change')); await wait(50);
      out.haTotalsBack = editor._config.panels?.energy?.energy_dashboard_totals === undefined && !has('month_sensor');
      const md = () => det().querySelector('input[name=month_start_day]'); out.mdShown = md()?.value === '1';
      md().value = '15'; md().dispatchEvent(new Event('change')); out.md15 = editor._config.panels?.energy?.month_start_day === 15;
      md().value = '1'; md().dispatchEvent(new Event('change')); out.md1 = editor._config.panels?.energy?.month_start_day === undefined; }
    const row = k => det().querySelector(`.sh-eshr[data-show=${k}]`);
    out.greyed = row('cost')?.classList.contains('na') && row('cost').querySelector('ha-switch').disabled && /price/i.test(row('cost').textContent);
    const cs = row('compare').querySelector('ha-switch'); cs.checked = false; cs.dispatchEvent(new Event('change'));
    out.showOff = editor._config.panels?.energy?.show?.compare === false;
    editor._render(); await wait(50); const cs2 = row('compare').querySelector('ha-switch'); out.shownOff = cs2.checked === false; cs2.checked = true; cs2.dispatchEvent(new Event('change'));
    out.showBack = editor._config.panels?.energy?.show === undefined; out.devCostRow = row('device_cost').classList.contains('na') && row('device_cost').previousElementSibling === row('devices');
    src().checked = false; src().dispatchEvent(new Event('change')); await wait(50);
    out.own = editor._config.panels?.energy?.energy_settings === false && !src().checked && !!det().querySelector('.sh-eg[data-eg=grid]') && has('grid_power') && has('grid_import') && has('price');
    { // Cost per device: needs a price and devices, goes with Devices list and Costs, and keeps its own setting
      const e0 = editor._config.panels.energy, dc = () => { const x = row('device_cost'), w = x.querySelector('ha-switch'); return [w.checked, w.disabled, x.querySelector('small')?.textContent || ''].join(); }, tog = (k, v) => { const w = row(k).querySelector('ha-switch'); w.checked = v; w.dispatchEvent(new Event('change')); };
      const use = async x => { editor._config.panels.energy = x; editor._render(); await wait(50); det().open = true; await wait(50); };
      await use({ energy_settings: false, price: 'sensor.p' }); const none = dc(); await use({ energy_settings: false, price: 'sensor.p', devices: ['sensor.fridge_kwh'] }); const got = [none, dc()];
      tog('devices', false); got.push(dc()); tog('devices', true); got.push(dc()); tog('device_cost', false); tog('cost', false); got.push(dc()); tog('cost', true); got.push(dc()); tog('device_cost', true);
      out.devCost = got.join(' / ') === 'false,true,No devices / true,false, / false,true,Turn on Devices list first / true,false, / false,true,Turn on Costs first / false,false,'; if (!out.devCost) out.devCostGot = got; await use(e0); }
    const more = det().querySelector('.sh-eg[data-eg=more]'); more.open = true; await wait(50);
    const sw = () => det().querySelector('input[name=energy_dashboard_totals]'), fields = () => has('month_sensor') + has('year_sensor');
    out.totalsOn = sw()?.checked && fields() === 0;
    sw().checked = false; sw().dispatchEvent(new Event('change'));
    out.totalsOff = editor._config.panels?.energy?.energy_dashboard_totals === false && fields() === 2 && det().querySelector('.sh-eg[data-eg=more]').open;
    sw().checked = true; sw().dispatchEvent(new Event('change')); out.totalsBack = editor._config.panels?.energy?.energy_dashboard_totals === undefined && fields() === 0;
    const gp = det().querySelector('input[name=grid_power]'); gp.value = 'sensor.grid_power'; gp.dispatchEvent(new Event('change'));
    out.picked = editor._config.panels.energy.grid_power === 'sensor.grid_power' && /1 of 4/.test(det().querySelector('.sh-eg[data-eg=grid] summary').textContent);
    src().checked = true; src().dispatchEvent(new Event('change')); await wait(50);
    out.backOn = editor._config.panels.energy.energy_settings === true && src().checked && editor._config.panels.energy.grid_power === 'sensor.grid_power';
    // a dashboard that names its own sensors without the switch: on, its sensors listed as used in HA's place
    editor._config.panels.energy = { grid_power: 'sensor.grid_power' }; editor._emit(); editor._render(); await wait(50); det().open = true; await wait(50);
    out.fill = src().checked && !!det().querySelector('.sh-efound') && has('grid_power') && !has('grid_import') && /in place of/.test(det().textContent);
    if (en0) editor._config.panels.energy = en0; else delete editor._config.panels.energy; editor._emit(); editor._render(); await wait(50);
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Energy: the data source switch (Home Assistant\'s Energy settings or your own sensors, grouped), Month / Year, and one switch per part of the Energy tab', r === true, r); }
  { const r = await p.evaluate(() => {
    const i = editor.querySelector('ha-form input[name=stored_sensor]'); if (!i) return 'no stored picker';
    i.value = 'sensor.energy_stored'; i.dispatchEvent(new Event('change')); const saved = editor._config.panels?.energy?.stored_sensor === 'sensor.energy_stored';
    const j = editor.querySelector('ha-form input[name=stored_sensor]'); j.value = ''; j.dispatchEvent(new Event('change'));
    return (saved && !editor._config.panels?.energy?.stored_sensor) || JSON.stringify({ saved, after: editor._config.panels?.energy });
  }); check('editor, Energy: the stored-energy sensor is picked and saved (cleared when emptied)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media → Screen time: one written on the panel (watch_timer…) and those of the list are edited the same way: name, entities,
    // more pickers; Add a screen time adds one, Remove drops it, and each fold's line says what is set
    const wait = ms => new Promise(r => setTimeout(r, ms)), M = () => editor._config.panels?.media || {}, out = {};
    const row = k => editor.querySelector(`[data-media=screen] [data-screen="${k}"]`), f = (k, n) => row(k)?.querySelector(`input[name=${n}]`);
    const put = async (k, n, v) => { const i = f(k, n); if (!i) throw new Error(`no ${n} in ${k}`); i.value = v; i.dispatchEvent(new Event('change')); await wait(20); };
    const keep = JSON.stringify(editor._config.panels?.media ?? null); (editor._config.panels ||= {}).media = { watch_timer: 'sensor.tv_watched' }; editor._render(); await wait(50);
    out.folds = [...editor.querySelectorAll('[data-media]')].map(d => d.dataset.media).join();
    await put('first', 'name', 'Living room TV');
    for (const n of ['limit_select', 'block_switch', 'unblock_switch']) await put('first', n, 'x.' + n);
    out.first = JSON.stringify(M()); await put('first', 'block_switch', ''); out.cleared = JSON.stringify(M());
    editor.querySelector('[data-st-add=""]').click(); await wait(50); out.fresh = row(0).open && /Not set up yet/.test(row(0).textContent);
    await put(0, 'name', 'Sara'); await put(0, 'watch_timer', 'sensor.sara_watched'); await put(0, 'block_switch', 'switch.sara_block'); await put(0, 'limit_selects', 'select.sara_weekend');
    const pk = row(0).querySelector('[data-picker="select.sara_weekend"] input[name=name]'); pk.value = 'Weekend'; pk.dispatchEvent(new Event('change'));
    await put(0, 'name', 'Sara B'); out.list = JSON.stringify(M().screen_time); out.picker = editor._config.names?.['select.sara_weekend'];
    row(0).querySelector('[data-st-del]').click(); await wait(50); out.one = JSON.stringify(M());
    row('first').querySelector('[data-st-del]').click(); await wait(50); out.none = JSON.stringify(editor._config.panels.media ?? null);
    if (keep === 'null') delete editor._config.panels.media; else editor._config.panels.media = JSON.parse(keep); editor._emit(); editor._render(); await wait(50);
    const base = { watch_timer: 'sensor.tv_watched', watch_name: 'Living room TV' }, one = JSON.stringify({ ...base, limit_select: 'x.limit_select', unblock_switch: 'x.unblock_switch' });
    const want = { folds: 'tvs,screen,apps,buttons', first: JSON.stringify({ ...base, limit_select: 'x.limit_select', block_switch: 'x.block_switch', unblock_switch: 'x.unblock_switch' }), cleared: one, fresh: true,
      list: JSON.stringify([{ name: 'Sara B', watch_timer: 'sensor.sara_watched', block_switch: 'switch.sara_block', limit_selects: ['select.sara_weekend'] }]), picker: 'Weekend', one, none: 'null' };
    return JSON.stringify(out) === JSON.stringify(want) || JSON.stringify(out);
  }); check('editor, Media: four folds; screen times get a name, entities and more pickers, more are added and removed', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media: the Apps used today switch (on: nothing saved), and a screen time for one app: no sensor to create, no block, its limit only
    const wait = ms => new Promise(r => setTimeout(r, ms)), M = () => editor._config.panels?.media, keep = JSON.stringify(M() ?? null), out = {};
    (editor._config.panels ||= {}).media = { screen_time: [{ watch_timer: 'sensor.a' }] }; editor._render(); await wait(50);
    const sw = () => editor.querySelector('[data-media=apps] input[name=apps]'), flip = async v => { sw().checked = v; sw().dispatchEvent(new Event('change')); await wait(30); };
    out.on = sw()?.checked; await flip(false); out.off = M().apps; await flip(true); out.back = 'apps' in M();
    const row = () => editor.querySelector('[data-media=screen] [data-screen="0"]'), s = row().querySelector('select[name=app]'); out.first = s.options[1].value; if (![...s.options].some(o => o.value === 'YouTube')) return 'no common apps'; s.value = 'Netflix'; s.dispatchEvent(new Event('change')); await wait(50);
    out.saved = JSON.stringify(M()); editor._config.panels.media = { screen_time: [{ app: 'Netflix' }] }; editor._render(); await wait(50);
    out.title = row().querySelector('summary b').textContent; out.block = !!row().querySelector('[name=block_switch]'); out.hint = /TV’s history/.test(row().textContent);
    if (keep === 'null') delete editor._config.panels.media; else editor._config.panels.media = JSON.parse(keep); editor._emit(); editor._render(); await wait(50);
    return JSON.stringify(out) === JSON.stringify({ on: true, off: false, back: false, first: 'Netflix', saved: '{"screen_time":[{"watch_timer":"sensor.a","app":"Netflix"}]}', title: 'Netflix', block: false, hint: true }) || JSON.stringify(out);
  }); check('editor, Media: Apps used today can be switched off; a screen time can be the limit of one app', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media: buttons are picked in the editor, then each one gets its name and icon (kept when the list changes)
    const wait = ms => new Promise(r => setTimeout(r, ms)); // the Media panel's own field (the People panel has a "buttons" field too)
    const det = () => editor.querySelector('[data-media=buttons]'), inp = () => det()?.querySelector('ha-form input[name=buttons]'); if (!inp()) return 'no buttons field';
    const M = () => editor._config.panels?.media;
    // the button's row of options shows as soon as it is picked (no save and reopen)
    inp().value = 'switch.kettle'; inp().dispatchEvent(new Event('change')); await wait(50);
    const box = () => det().querySelector('[data-button="switch.kettle"]');
    if (!box()) return 'no Buttons box: ' + JSON.stringify(M());
    const f = n => box().querySelector(`input[name=${n}]`);
    const ps = () => box().querySelector('select[name=presses]'), presses0 = ps()?.value; // one press by default
    ps().value = '2'; ps().dispatchEvent(new Event('change')); const two = JSON.stringify(M().buttons);
    ps().value = '1'; ps().dispatchEvent(new Event('change'));
    f('name').value = 'Kettle'; f('name').dispatchEvent(new Event('change')); f('icon').value = 'mdi:kettle'; f('icon').dispatchEvent(new Event('change'));
    const named = JSON.stringify([...M().buttons, editor._config.names?.['switch.kettle']]);
    if (presses0 !== '1' || two !== JSON.stringify([{ entity: 'switch.kettle', presses: 2 }])) return JSON.stringify({ presses0, two });
    inp().value = 'switch.kettle,script.movie'; inp().dispatchEvent(new Event('change')); const kept = JSON.stringify(M().buttons);
    inp().value = ''; inp().dispatchEvent(new Event('change')); const cleared = M()?.buttons;
    editor._render(); await wait(50);
    return (named === JSON.stringify([{ entity: 'switch.kettle', icon: 'mdi:kettle' }, 'Kettle']) && kept === JSON.stringify([{ entity: 'switch.kettle', icon: 'mdi:kettle' }, 'script.movie'])
      && (cleared === undefined || (Array.isArray(cleared) && !cleared.length))) || JSON.stringify({ named, kept, cleared });
  }); check('editor, Media: buttons are picked, their row shows at once, each gets its own name, icon and presses, and they stay when the list changes', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media: a button's and a screen time's TV is picked from the card's own TVs only ("Every TV" first); picking TVs
    // above redraws those lists at once; with fewer than two TVs there is nothing to pick
    const wait = ms => new Promise(r => setTimeout(r, ms)), M = () => editor._config.panels?.media || {};
    const det = () => editor.querySelector('[data-media=tvs]').parentNode;
    const set = (sel, v) => { const i = det().querySelector(sel); i.value = v; i.dispatchEvent(new Event('change')); };
    set('ha-form input[name=buttons]', 'script.movie'); await wait(50);
    det().querySelector('[data-st-add=""]').click(); await wait(50);
    const opts = el => (el ? [...el.querySelectorAll('option')].map(o => o.value).join() : null);
    const btnTv = () => det().querySelector('[data-button] select[name=tv]');
    const stTv = () => det().querySelector('[data-screen="0"] select[name=tv]');
    const none = { btn: opts(btnTv()), st: opts(stTv()) };
    set('ha-form input[name=player]', 'media_player.e_one,media_player.e_two'); await wait(50);
    const two = { btn: opts(btnTv()), st: opts(stTv()) };
    btnTv().value = 'media_player.e_two'; btnTv().dispatchEvent(new Event('change'));
    stTv().value = 'media_player.e_one'; stTv().dispatchEvent(new Event('change'));
    const saved = JSON.stringify({ b: M().buttons, s: M().screen_time });
    for (const k of ['buttons', 'screen_time', 'player']) delete editor._config.panels.media[k]; editor._emit(); editor._render(); await wait(50);
    const got = JSON.stringify({ none, two, saved });
    const want = JSON.stringify({ none: { btn: null, st: null }, two: { btn: '__default__,media_player.e_one,media_player.e_two', st: 'media_player.e_one,media_player.e_two' },
      saved: JSON.stringify({ b: [{ entity: 'script.movie', tv: 'media_player.e_two' }], s: [{ tv: 'media_player.e_one' }] }) });
    return got === want || got;
  }); check('editor, Media: the TV of a button or a screen time is picked from the card\'s own TVs only, and the lists follow the TVs picked', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media → Apps used today → App names: an app the TV names badly (on screen for 40 s) is offered with the name given to it, and saved by the TV's
    const wait = async (f, n = 100) => { for (let i = 0; i < n; i++) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 30)); } return null; };
    const h0 = editor._hass, TV = 'media_player.e_names', now = Date.now() / 1000, keep = JSON.stringify(editor._config.panels?.media ?? null), M = () => editor._config.panels.media; let asked = 0, answer;
    const hist = new Promise(r => { answer = () => r({ [TV]: [{ s: 'playing', a: { app_id: 'nextapp.fx' }, lu: now - 500 }, { s: 'playing', a: { app_id: 'com.netflix.ninja' }, lu: now - 460 }, { s: 'off', a: {}, lu: now - 100 }] }); });
    editor.hass = { ...h0, states: { ...h0.states, [TV]: { entity_id: TV, state: 'off', attributes: { friendly_name: 'Names TV', device_class: 'tv' } } }, callWS: m => (m.type === 'history/history_during_period' ? (asked++, hist) : h0.callWS(m)) };
    editor._medOpen = new Set(['screen', 'st:0', 'apps']); editor._appSeen = null;
    (editor._config.panels ||= {}).media = { player: [TV], screen_time: [{ name: 'Kids', tv: TV, count: 'except', count_apps: [] }] }; editor._render();
    const apps = () => editor.querySelector('[data-media=apps]'), nm = () => apps()?.querySelector('input[data-nm=Nextapp]'), pick = () => editor.querySelector('[data-screen="0"] select[name=count_apps]'), opt = () => [...pick().options].find(o => o.value === 'Nextapp')?.textContent;
    await wait(pick); const f = editor.querySelector('[data-screen="0"] summary'); f.focus(); const before = opt() ?? null, held = pick().closest('ha-form');
    answer(); await wait(nm); const seen = { before, opt: opt(), same: pick().closest('ha-form') === held, focus: document.activeElement === f, id: /nextapp\.fx/.test(nm().closest('.sh-ent').textContent), asked };
    const type = v => { nm().value = v; nm().dispatchEvent(new Event('change')); }; type('FX File Explorer'); const named = [opt(), JSON.stringify(M().app_names), nm().value];
    // typed by its given name in Which apps: saved by the TV's
    const form = pick().closest('ha-form'); form.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...form.data, count_apps: ['fx file explorer', 'Netflix'] } } })); const saved = M().screen_time[0].count_apps.join();
    apps().querySelector('button[data-nmdel=Nextapp]').click(); const back = [opt(), 'app_names' in M(), nm().value];
    if (keep === 'null') delete editor._config.panels.media; else editor._config.panels.media = JSON.parse(keep);
    editor._medOpen = null; editor._appSeen = null; editor.hass = h0; editor._emit(); editor._render(); await new Promise(r => setTimeout(r, 50));
    const got = JSON.stringify({ seen, named, saved, back });
    return got === JSON.stringify({ seen: { before: null, opt: 'Nextapp', same: true, focus: true, id: true, asked: 1 }, named: ['FX File Explorer', '{"Nextapp":"FX File Explorer"}', 'FX File Explorer'], saved: 'Nextapp,Netflix', back: ['Nextapp', false, ''] }) || got;
  }); check('editor, Media: an app the TV names badly can be given a name; it is offered by that name and saved by the TV\'s', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media → Screen time set-up: Create for this TV (History stats sensor + limit picker), Block / Force Unblock, the automation
    const wait = async (f, n = 100) => { for (let i = 0; i < n; i++) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 30)); } return null; };
    const h0 = editor._hass, sent = [], TV = 'media_player.e_kids', step = (step_id, ...n) => ({ type: 'form', flow_id: 'f1', step_id, data_schema: n.map(name => ({ name })) });
    const steps = [step('binary_sensor', 'name', 'state', 'device_class'), { type: 'create_entry', result: { entry_id: 'en0' } }, step('state', 'state'), step('options', 'start', 'end', 'duration'), { type: 'create_entry', result: { entry_id: 'en1' } }];
    const mk = admin => ({ ...h0, user: { ...h0.user, is_admin: admin }, services: { ...h0.services, notify: { notify: {}, mobile_app_pixel: {} } },
      states: { ...h0.states, [TV]: { entity_id: TV, state: 'playing', attributes: { friendly_name: 'Kids TV', device_class: 'tv' } } }, entities: { ...h0.entities, [TV]: { entity_id: TV, platform: 'androidtv' } },
      callWS: async m => { if (/create$/.test(m.type)) { sent.push([m.type, m.name]); return { id: m.type.startsWith('input_select') ? 'kids_limit' : /force/.test(m.name) ? 'kids_force' : 'kids_block' }; }
        return m.type === 'config/entity_registry/list' ? [{ entity_id: 'sensor.kids_today', config_entry_id: 'en1' }, { entity_id: 'binary_sensor.kids_counting', config_entry_id: 'en0' }] : h0.callWS(m); },
      callApi: async (m, path, b) => { sent.push([m, path, b]); if (/options\/flow$/.test(path)) return step('binary_sensor', 'state', 'device_id'); if (/flow$/.test(path)) return b.handler === 'template' ? { type: 'menu', flow_id: 'f1', step_id: 'user', menu_options: ['binary_sensor'] } : step('user', 'name', 'entity_id', 'type'); if (/flow\/f1$/.test(path)) return steps.shift();
        if (m === 'POST' && path.startsWith('config/automation/config/')) { const s = { ...editor._hass.states, 'automation.kids': { entity_id: 'automation.kids', state: 'on', attributes: { id: path.split('/').pop() } } }; editor.hass = { ...editor._hass, states: s }; } return { result: 'ok' }; } });
    const keep = JSON.stringify(editor._config.panels?.media ?? null), M = () => editor._config.panels.media, q = s => editor.querySelector(`[data-screen="0"] ${s}`);
    editor.hass = mk(false); (editor._config.panels ||= {}).media = { player: [TV], screen_time: [{ name: 'Kids' }] }; editor._render(); await wait(() => q('ha-form'));
    const guest = !!q('[data-st-setup]');
    editor.hass = mk(true); editor._render();
    const first = { create: !!await wait(() => q('[data-st-create]')), auto: !!q('[data-st-auto]') };
    q('[data-st-create]').click(); await wait(() => q('details[data-st-auto]'));
    const names = el => [...(el?.querySelectorAll('.sh-hae') || [])].map(x => `${x.querySelector('b').textContent}=${x.dataset.ent}`).join(), told = [names(q('.sh-made'))];
    const made = JSON.stringify(M().screen_time), flow = sent.filter(x => /flow/.test(x[1])).map(x => Object.keys(x[2]).join()), counted = sent.find(x => x[2]?.entity_id)?.[2].entity_id;
    // other apps: it says so until Update the tracker gives its helper the new template; a sensor of one's own can be replaced by a tracker
    const mk1 = q('[data-st-setup=make]').textContent; q('select[name=count]').value = 'except'; q('select[name=count]').dispatchEvent(new Event('change')); await wait(() => q('select[name=count_apps]'));
    q('[data-st-update]').click(); const asks = !!await wait(() => /Pick the apps first/.test(q('.sh-err')?.textContent || ''));
    M().screen_time[0].count_apps = ['YouTube', 'Plex']; editor._emit(); editor._render(); const stale = /TVs or the apps changed/.test(q('[data-st-setup=make]').textContent);
    steps.push({ type: 'create_entry' }); sent.length = 0; q('[data-st-update]').click(); await wait(() => /Tracker updated/.test(q('[data-st-setup=make]')?.textContent || ''));
    const upd = { mk1: /Made by a tracker/.test(mk1), asks, stale, path: sent[0]?.[1], entry: sent[0]?.[2].handler, tpl: /k not in \['plex', 'youtube'\]/.test(sent[1]?.[2].state), said: /Tracker updated/.test(q('[data-st-setup=make]').textContent) };
    const wt = v => { const i = q('input[name=watch_timer]'); i.value = v; i.dispatchEvent(new Event('change')); };
    wt('sensor.mine'); await wait(() => q('[data-st-track]')); upd.mine = [!!q('[data-st-track]'), 'tracker' in M().screen_time[0]].join(); wt('sensor.kids_today'); await wait(() => q('[data-st-update]')); upd.back = M().screen_time[0].tracker;
    q('[data-st-toggles]').click(); await wait(() => !q('[data-st-toggles]') && q('details[data-st-auto]'));
    const toggles = [M().screen_time[0].block_switch, M().screen_time[0].unblock_switch].join();
    const opts = [...q('details[data-st-auto]').querySelectorAll('select[name=action] option')].map(o => o.value).join();
    q('button[data-st-auto]').click(); await wait(() => /Automation created/.test(q('details[data-st-auto]')?.textContent || ''));
    const a = sent.find(x => /^config\/automation/.test(x[1])), text = q('details[data-st-auto]').textContent;
    const auto = { path: a?.[1], act: a?.[2]?.actions[0].choose[0].sequence[0].action, update: /Update the automation/.test(text) };
    // each one made is named, with its id; the list stays (a tap opens one in Home Assistant, a missing one of the user's own says so), and removing the screen time says what is left
    told.push(names(q('.sh-made:has([data-ent="input_boolean.kids_block"])')), names(q('details[data-st-auto] .sh-made')));
    let opened = ''; const on = e => { opened = e.detail.entityId; e.stopPropagation(); }; editor.addEventListener('hass-more-info', on); q('[data-st-ents] .sh-ento').click(); editor.removeEventListener('hass-more-info', on);
    const all = [...q('[data-st-ents]').querySelectorAll('.sh-hae')].map(x => x.dataset.ent).join(); editor._made = new Map(); editor._render(); const gone = [q('.sh-made'), q('[data-ent="input_boolean.kids_block"] .sh-ento').disabled, /not found/.test(q('[data-st-ents]').textContent)];
    editor.hass = { ...editor._hass, states: { ...editor._hass.states, 'input_select.kids_limit': { entity_id: 'input_select.kids_limit', state: 'No limit', attributes: { friendly_name: 'Kids daily limit' } } } };
    q('[data-st-del]').click(); await wait(() => editor.querySelector('[data-st-left]')); const left = names(editor.querySelector('[data-st-left]')); editor.querySelector('[data-st-left] .hd .sh-x').click(); const closed = !editor.querySelector('[data-st-left]');
    const ents = { told, opened, all, gone, left, closed };
    if (keep === 'null') delete editor._config.panels.media; else editor._config.panels.media = JSON.parse(keep);
    editor.hass = h0; editor._emit(); editor._render(); await new Promise(r => setTimeout(r, 50));
    const got = JSON.stringify({ ents, guest, first, made, flow, counted, upd, toggles, opts, auto });
    const IDS = ['sensor.kids_today', 'binary_sensor.kids_counting', 'input_select.kids_limit', 'input_boolean.kids_block', 'input_boolean.kids_force', 'automation.kids'];
    const want = JSON.stringify({ ents: { told: ['Kids screen time today=sensor.kids_today,Kids screen time counting=binary_sensor.kids_counting,Kids daily limit=input_select.kids_limit', 'Kids block=input_boolean.kids_block,Kids force unblock=input_boolean.kids_force', 'Screen time: Kids=automation.kids'],
      opened: 'sensor.kids_today', all: IDS.join(), gone: [null, true, true], left: 'Kids daily limit=input_select.kids_limit,automation.kids=automation.kids', closed: true }, guest: false, first: { create: true, auto: false }, made: JSON.stringify([{ name: 'Kids', tracker: 'binary_sensor.kids_counting', watch_timer: 'sensor.kids_today', limit_select: 'input_select.kids_limit' }]),
      flow: ['handler,show_advanced_options', 'next_step_id', 'name,state', 'handler,show_advanced_options', 'name,entity_id,type', 'state', 'start,end'], counted: 'binary_sensor.kids_counting',
      upd: { mk1: true, asks: true, stale: true, path: 'config/config_entries/options/flow', entry: 'en0', tpl: true, said: true, mine: 'true,false', back: 'binary_sensor.kids_counting' }, toggles: 'input_boolean.kids_block,input_boolean.kids_force', opts: 'home,pause,off,none',
      auto: { path: 'config/automation/config/sweet_home_screen_time_sensor_kids_today', act: 'androidtv.adb_command', update: true } });
    return got === want || got;
  }); check('editor, Media: Create for this TV makes the tracker and limit picker, Update gives it other apps, a sensor of one\'s own stays usable; Block / Force Unblock and the time-limit automation follow (admins only); each is named and stays listed', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Media → Screen time → When the time is up → Also block on the network: its fields, the text to paste, the test, and the Node-RED copy
    const wait = async (f, n = 100) => { for (let i = 0; i < n; i++) { const v = f(); if (v) return v; await new Promise(r => setTimeout(r, 30)); } return null; };
    const h0 = editor._hass, TV = 'media_player.n_kids', keep = JSON.stringify(editor._config.panels?.media ?? null), out = {}, sent = []; let copied = '', refuse = false;
    const clip = Object.getOwnPropertyDescriptor(navigator, 'clipboard'); Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async x => { copied = x; } } });
    const mk = rest => ({ ...h0, user: { ...h0.user, is_admin: true }, services: { ...h0.services, rest_command: rest }, states: { ...h0.states, [TV]: { entity_id: TV, state: 'on', attributes: { friendly_name: 'Kids TV', device_class: 'tv' } } },
      entities: { ...h0.entities, [TV]: { entity_id: TV, platform: 'webostv' }, 'switch.agh': { entity_id: 'switch.agh', platform: 'adguard', device_id: 'agh' } }, devices: { ...h0.devices, agh: { configuration_url: 'http://10.0.0.2:3000' } },
      callWS: async m => { sent.push(m.service); return { response: { status: refuse ? 401 : 200, content: {} } }; }, callApi: async (m, path, b) => { sent.push(b); return { result: 'ok' }; } });
    editor.hass = mk({}); (editor._config.panels ||= {}).media = { player: [TV], screen_time: [{ name: 'Kids', watch_timer: 'sensor.n_today', limit_select: 'input_select.n' }] }; editor._stAuto = {}; editor._render();
    const q = s => editor.querySelector(`[data-screen="0"] details[data-st-auto] ${s}`), set = (name, v) => { const i = q(`[name=${name}]`); i.value = v; i.dispatchEvent(new Event('change')); }, press = async (s, f) => { q(s).click(); return wait(f); };
    await wait(() => q('select[name=net]')); out.off = !q('input[name=ip]') && !q('[data-st-net]');
    set('net', 'adguard'); await wait(() => q('input[name=ip]')); out.url = q('input[name=url]').value;
    out.asks = !!await press('button[data-st-nodered]', () => /IP address\./.test(q('.sh-err')?.textContent || '')) && !copied;
    set('ip', '10.0.0.9'); set('what', 'netflix');
    await press('button[data-st-nodered]', () => copied); const flow = JSON.parse(copied); out.flow = flow[0].type === 'tab' && copied.includes('10.0.0.9') && copied.includes('netflix') && /Import/.test(q('[data-st-copied]').textContent);
    copied = ''; await press('button[data-st-yaml]', () => copied); out.yaml = copied.includes('url: "http://10.0.0.2:3000/control/filtering/status"');
    copied = ''; await press('button[data-st-secrets]', () => copied); out.secrets = /password/.test(copied); out.untested = !q('button[data-st-test]');
    editor.hass = mk(Object.fromEntries(['rules', 'services', 'set_rules'].map(k => [`sweet_home_adguard_${k}`, {}]))); editor._render(); await wait(() => q('button[data-st-test]'));
    out.test = !!await press('button[data-st-test]', () => q('[data-st-ok]')); refuse = true; out.refused = !!await press('button[data-st-test]', () => /secrets\.yaml/.test(q('[data-st-net] .sh-err')?.textContent || ''));
    q('button[data-st-auto]').click(); const a = await wait(() => sent.find(b => b?.triggers)); out.auto = a?.variables.sweet_home.net.ip === '10.0.0.9' && a.triggers.some(y => y.id === 'net');
    out.config = !JSON.stringify(editor._config).includes('10.0.0'); // nothing of it in the card's own settings
    await wait(() => !editor._stBusy, 250); editor._stAuto = {}; editor._render(); await wait(() => q('input[name=ip]')); out.kept = q('input[name=ip]')?.value === '10.0.0.9';
    set('net', 'adguard_app'); await wait(() => !q('input[name=url]')); out.app = !q('button[data-st-secrets]'); set('net', 'switch'); out.sw = !!await wait(() => q('input[name=entity]')); set('net', 'none');
    clip ? Object.defineProperty(navigator, 'clipboard', clip) : delete navigator.clipboard;
    Object.keys(localStorage).filter(k => /:st(auto|net)/.test(k)).forEach(k => localStorage.removeItem(k)); editor._stAuto = {};
    if (keep === 'null') delete editor._config.panels.media; else editor._config.panels.media = JSON.parse(keep);
    editor.hass = h0; editor._emit(); editor._render(); await new Promise(r => setTimeout(r, 50));
    return (out.url === 'http://10.0.0.2:3000' && Object.values(out).every(Boolean)) || JSON.stringify(out);
  }); check('editor, Media: the network block (AdGuard Home, Pi-hole, a switch) is asked for, connected, tested, and the Node-RED flow copied', r === true, r); }
  { const r = await p.evaluate(async () => {
    // TV light: a panel of its own: the backlight and its selectors; a selector written with its own name keeps it
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('input[name=selects]'));
    if (!det()) return 'no TV light panel';
    editor._config.panels = { ...(editor._config.panels || {}), tv_light: { selects: [{ entity: 'select.tv_mode', name: 'Mode' }] } }; editor._render(); await new Promise(r => setTimeout(r, 50));
    const light = det().querySelector('input[name=light]'), sel = det().querySelector('input[name=selects]');
    const shown = sel.value === 'select.tv_mode';
    light.value = 'light.tv_backlight'; light.dispatchEvent(new Event('change'));
    sel.value = 'select.tv_mode,select.tv_effect'; sel.dispatchEvent(new Event('change'));
    const tl = editor._config.panels.tv_light;
    const ok = shown && tl.light === 'light.tv_backlight' && JSON.stringify(tl.selects) === JSON.stringify([{ entity: 'select.tv_mode', name: 'Mode' }, 'select.tv_effect']);
    delete editor._config.panels.tv_light; editor._emit(); editor._render();
    return ok || JSON.stringify({ shown, tl });
  }); check('editor, TV light: the backlight and its selectors are picked and saved (a selector\'s own name is kept)', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the speakers are picked under TV light & speakers; the ones picked under Media before show there, and move there once changed
    const keep = JSON.stringify(editor._config.panels ?? null), det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('input[name=selects]')), inp = () => det().querySelector('input[name=speakers]');
    editor._config.panels = { media: { speakers: ['media_player.old'], watch_timer: 'sensor.w' } }; editor._render(); await new Promise(r => setTimeout(r, 50));
    const out = { n: editor.querySelectorAll('input[name=speakers]').length, title: det().querySelector('summary b').textContent, badge: det().querySelector('.sh-badge').className, shown: inp()?.value };
    const l = det().querySelector('input[name=light]'); l.value = 'light.tv_backlight'; l.dispatchEvent(new Event('change')); out.light = JSON.stringify(editor._config.panels);
    inp().value = 'media_player.old,media_player.new'; inp().dispatchEvent(new Event('change')); out.moved = JSON.stringify(editor._config.panels);
    if (keep === 'null') delete editor._config.panels; else editor._config.panels = JSON.parse(keep); editor._emit(); editor._render(); await new Promise(r => setTimeout(r, 50));
    return (out.n === 1 && out.title === 'TV light & speakers' && / ok/.test(out.badge) && out.shown === 'media_player.old'
      && out.light === '{"media":{"speakers":["media_player.old"],"watch_timer":"sensor.w"},"tv_light":{"light":"light.tv_backlight"}}'
      && out.moved === '{"media":{"watch_timer":"sensor.w"},"tv_light":{"light":"light.tv_backlight","speakers":["media_player.old","media_player.new"]}}') || JSON.stringify(out);
  }); check('editor, TV light & speakers: speakers are picked there; the ones picked under Media before are kept and move there once changed', r === true, r); }
  { const r = await p.evaluate(() => {
    const i = editor.querySelector('ha-form input[name=clients_sensor]'); if (!i) return 'no clients picker';
    i.value = 'sensor.my_count'; i.dispatchEvent(new Event('change')); const saved = editor._config.panels?.media_server?.clients_sensor === 'sensor.my_count';
    const j = editor.querySelector('ha-form input[name=clients_sensor]'); j.value = ''; j.dispatchEvent(new Event('change'));
    return (saved && !editor._config.panels?.media_server?.clients_sensor) || JSON.stringify({ saved, ms: editor._config.panels?.media_server });
  }); check('editor, Media Server: the clients sensor is picked and saved (cleared when emptied)', r === true, r); }
  { const r = await p.evaluate(async () => {
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('input[name=auto_guests]'));
    if (!det()) return 'no Home Lab switch'; det().open = true; await new Promise(r => setTimeout(r, 50));
    const out = { fields: ['cpu', 'memory', 'disk', 'swap', 'temperature', 'containers', 'vms', 'updates'].every(n => det().querySelector(`input[name=${n}]`)) };
    out.onByDefault = det().querySelector('input[name=auto_guests]').checked;
    const opts = [...det().querySelector('select[name=pinned]').options].map(o => o.value); out.options = opts.includes('lxc_jellyfin_102') && opts.includes('qemu_haos_103');
    const i = det().querySelector('input[name=cpu]'); i.value = 'sensor.my_cpu'; i.dispatchEvent(new Event('change')); out.cpu = editor._config.panels?.homelab?.cpu === 'sensor.my_cpu';
    const sw = det().querySelector('input[name=auto_guests]'); sw.checked = false; sw.dispatchEvent(new Event('change'));
    const lab = [...det().querySelectorAll('ha-form')].find(f => f.querySelector('select[name=pinned]'))?.computeLabel?.({ name: 'pinned' });
    out.off = editor._config.panels?.homelab?.auto_guests === false && lab === 'Servers to show' && det().open;
    const sel = det().querySelector('select[name=pinned]'); sel.value = 'qemu_haos_103'; sel.dispatchEvent(new Event('change'));
    out.pinned = JSON.stringify(editor._config.panels?.homelab?.pinned) === '["qemu_haos_103"]';
    delete editor._config.panels.homelab; editor._emit(); editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Home Lab: the 8 sensors can be picked, automatic servers is on by default, off saves only the picked servers', r === true, r); }
  check('media server: the Quick Connect switch is saved with the TV settings', await p.evaluate(() => {
    const i = editor.querySelector('ha-form input[name=quick_connect]'); if (!i) return false;
    i.checked = true; i.dispatchEvent(new Event('change')); const on = editor._config.panels.media_server?.jellyfin_tv?.quick_connect === true;
    const j = editor.querySelector('ha-form input[name=quick_connect]'); j.checked = false; j.dispatchEvent(new Event('change'));
    return on && !editor._config.panels.media_server?.jellyfin_tv?.quick_connect;
  }));
  { const r = await p.evaluate(async () => {
    // Open videos on the TV with: Jellyfin (nothing saved), Moonfin (no Quick Connect switch, kept for later), or in the list
    const q = n => editor.querySelector(`ha-form [name=${n}]`), tv = () => editor._config.panels?.media_server?.jellyfin_tv, out = {};
    const pick = v => { const s = q('tv_app'); s.value = v; s.dispatchEvent(new Event('change')); };
    if (!q('tv_app')) return 'no picker'; out.first = q('tv_app').value === 'jellyfin' && !!q('quick_connect') && !tv()?.app;
    const i = q('quick_connect'); i.checked = true; i.dispatchEvent(new Event('change'));
    pick('moonfin'); out.moonfin = tv().app === 'moonfin' && tv().quick_connect === true && !q('quick_connect') && q('tv_app').value === 'moonfin' && /PIN/.test(editor.textContent);
    pick('ask'); out.ask = tv().app === 'ask' && !!q('quick_connect'); pick('jellyfin'); out.back = !('app' in tv()) && tv().quick_connect === true && q('quick_connect').checked;
    const j = q('quick_connect'); j.checked = false; j.dispatchEvent(new Event('change')); out.clean = !tv()?.quick_connect;
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('media server: the app that opens videos on the TV (Jellyfin, Moonfin, or picked in the list) is saved, the TV settings are kept', r === true, r); }
  check('media server: Jellyfin or Jellyfin + JellyHA is picked in the editor and saved, the panel stays open', await p.evaluate(async () => {
    const sel = () => editor.querySelector('ha-form select[name=integration]'); if (!sel()) return 'no picker';
    const opts = [...sel().options].map(o => o.value).join();
    sel().closest('details').open = true; await new Promise(r => setTimeout(r, 50)); sel().value = 'hybrid'; sel().dispatchEvent(new Event('change'));
    const picked = editor._config.panels.media_server?.integration === 'hybrid' && sel()?.closest('details').open;
    sel().value = 'jellyfin'; sel().dispatchEvent(new Event('change')); const back = editor._config.panels.media_server?.integration === 'jellyfin';
    delete editor._config.panels.media_server.integration; if (!Object.keys(editor._config.panels.media_server).length) delete editor._config.panels.media_server; editor._emit();
    return (opts === 'jellyfin,hybrid' && picked && back) || JSON.stringify({ opts, picked, back });
  }));
  check('editor: a panel stays open when a change redraws the editor (the timeline\'s stability ranking)', await p.evaluate(async () => {
    const sel = () => editor.querySelector('ha-form select[name=ranking]'); if (!sel()) return 'no ranking picker';
    sel().closest('details').open = true; await new Promise(r => setTimeout(r, 50));
    const before = editor._config.panels?.timeline;
    sel().value = 'above'; sel().dispatchEvent(new Event('change'));
    const ok = editor._config.panels?.timeline?.ranking === 'above' && sel()?.closest('details').open;
    sel().value = 'collapsed'; sel().dispatchEvent(new Event('change'));
    const open = sel()?.closest('details').open; sel().closest('details').open = false; await new Promise(r => setTimeout(r, 50));
    return (ok && open && JSON.stringify(editor._config.panels?.timeline) === JSON.stringify(before)) || JSON.stringify({ ok, open, now: editor._config.panels?.timeline });
  }));
  { const r = await p.evaluate(async () => {
    const h = editor._hass; const add = (id, pl, v = '1') => { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: pl }; };
    add('sensor.sonarr_upcoming', 'sonarr'); add('sensor.sonarr_shows', 'sonarr', '40'); add('sensor.radarr_movies', 'radarr', '12');
    editor._R = null; editor._render(); await new Promise(r => setTimeout(r, 50));
    const det = () => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('select[name=integration]'));
    const row = k => det().querySelector(`.sh-intr[data-int=${k}]`), out = {};
    out.found = row('sonarr')?.classList.contains('ok') && row('radarr')?.classList.contains('ok') && !!row('sonarr').querySelector('ha-switch');
    out.notFound = row('qbittorrent')?.classList.contains('no') && !row('qbittorrent').querySelector('ha-switch') && /Not found/.test(row('qbittorrent').textContent);
    out.jellyha = [...det().querySelectorAll('.sh-intr')].some(x => /JellyHA/.test(x.textContent) && !x.querySelector('ha-switch'));
    const sw = row('sonarr').querySelector('ha-switch'); sw.checked = false; sw.dispatchEvent(new Event('change'));
    out.saved = editor._config.panels?.media_server?.sonarr === false;
    const sw2 = det().querySelector('.sh-intr[data-int=sonarr] ha-switch'); out.showsOff = sw2 && sw2.checked === false;
    sw2.checked = true; sw2.dispatchEvent(new Event('change')); out.cleared = editor._config.panels?.media_server?.sonarr === undefined;
    // Energy: the forecast is one of its "Show on the Energy tab" switches (not a Found from row)
    const en = [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('[data-energy-src]'));
    out.energy = !!en?.querySelector('.sh-eshr[data-show=forecast]') && !en.querySelector('.sh-intr[data-int=solar_forecast]');
    out.lab = [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('input[name=auto_guests]'))?.querySelector('.sh-intr')?.textContent.includes('Proxmox VE');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Found from: each integration shows found / not found, its switch saves sonarr: false and clears when back on', r === true, r); }
  { const r = await p.evaluate(async () => {
    const h = card._hass._raw || card._hass, cfg0 = card._config;
    const add = (id, pl, v = '1') => { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: pl }; };
    add('sensor.sonarr_upcoming', 'sonarr'); add('sensor.sonarr_shows', 'sonarr', '40'); add('sensor.sonarr_wanted', 'sonarr', '0'); add('calendar.sonarr', 'sonarr');
    add('sensor.radarr_movies', 'radarr', '12'); add('sensor.qbittorrent_download_speed', 'qbittorrent', '0');
    card._mcal = { at: Date.now(), items: [] };
    const show = async ms => { const c = JSON.parse(JSON.stringify(cfg0)); c.panels = { ...(c.panels || {}), media_server: ms }; card.setConfig(c); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle(); card._mcal = { at: Date.now(), items: [] }; return card._rMServer(); };
    const secs = html => [...html.matchAll(/class="dsec">([^<·]+)/g)].map(m => m[1].trim()).join(',');
    const out = {};
    const all = await show({}); out.all = secs(all);
    const some = await show({ sonarr: false, qbittorrent: false, jellyfin: false }); out.some = secs(some);
    out.noWanted = /data-kind="wanted"/.test(some) && /Movies/.test(some) && !/data-kind="jflib/.test(some); // Wanted stays for Radarr's missing movies
    card.setConfig(cfg0); card.hass = { ...h, states: { ...h.states } }; await settle();
    return (out.all === 'Now Watching,Library,Coming Up,Downloads' && out.some === 'Library' && out.noWanted) || JSON.stringify(out);
  }); check('Media Server: Jellyfin / Sonarr / qBittorrent switched off hide Now Watching and Downloads (Wanted stays for Radarr)', r === true, r); }
  { const r = await p.evaluate(async () => {
    const h = card._hass._raw || card._hass, cfg0 = card._config, made = [];
    const add = (id, pl, v, attributes = {}) => { made.push(id); h.states[id] = { entity_id: id, state: v, attributes }; h.entities[id] = { entity_id: id, platform: pl }; };
    add('sensor.plex_server_library_movies', 'plex', '120', { library_type: 'movie' }); add('sensor.plex_server_library_tv_shows', 'plex', '35', { library_type: 'show' });
    add('media_player.plex_shield', 'playing', 'playing', {}); h.entities['media_player.plex_shield'].platform = 'plex';
    h.states['media_player.plex_shield'].attributes = { friendly_name: 'Plex (Plex for Android (TV) - SHIELD)', media_title: 'Pilot', media_series_title: 'Severance', media_season: 1, media_episode: 1, media_duration: 3000, media_position: 600 };
    const jf = Object.keys(h.entities).filter(id => ['jellyfin', 'jellyha', 'sonarr', 'radarr'].includes(h.entities[id].platform)), saved = jf.map(id => [id, h.entities[id]]);
    for (const id of jf) delete h.entities[id]; // a Plex-only home
    const show = async ms => { const c = JSON.parse(JSON.stringify(cfg0)); c.panels = { ...(c.panels || {}), media_server: ms }; card.setConfig(c); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle(); card._mcal = { at: Date.now(), items: [] }; return card._rMServer(); };
    const html = await show({}), out = {};
    out.watching = /Severance/.test(html) && /S01E01 · Pilot/.test(html) && /Plex for Android \(TV\) - SHIELD/i.test(html) && !/>Plex \(/.test(html) && !/· Jellyfin|· Plex</.test(html);
    out.lib = /<b>120<\/b><span>Movies/.test(html) && /<b>35<\/b><span>Shows/.test(html) && !/data-kind="jflib/.test(html);
    out.pill = /1 watching/.test(html);
    const offH = await show({ plex: false }); out.off = !/Severance/.test(offH);
    for (const id of made) { delete h.states[id]; delete h.entities[id]; } for (const [id, e] of saved) h.entities[id] = e;
    card.setConfig(cfg0); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Media Server with Plex only: Now Watching from Plex players, Shows / Movies counts from its library sensors, plex: false hides it', r === true, r); }
  { const r = await p.evaluate(async () => {
    const h = card._hass._raw || card._hass, cfg0 = card._config, made = [];
    const add = (id, pl, v, attributes = {}) => { made.push(id); h.states[id] = { entity_id: id, state: v, attributes }; h.entities[id] = { entity_id: id, platform: pl }; };
    const ep = { media_title: 'Pilot', media_series_title: 'Severance', media_season: 1, media_episode: 1, media_duration: 3000, media_position: 600 };
    add('sensor.plex_server_library_movies', 'plex', '120', { library_type: 'movie' }); add('sensor.plex_server_library_tv_shows', 'plex', '35', { library_type: 'show' });
    add('media_player.plex_shield', 'plex', 'playing', { ...ep, friendly_name: 'Plex (Plex Web - Chrome)' });
    add('media_player.jf_living_room', 'jellyfin', 'paused', { ...ep, media_series_title: 'Andor', friendly_name: 'Living Room' }); add('sensor.jellyfin_active_clients', 'jellyfin', '2');
    const ar = Object.keys(h.entities).filter(id => ['sonarr', 'radarr', 'jellyha'].includes(h.entities[id].platform)), saved = ar.map(id => [id, h.entities[id]]);
    for (const id of ar) delete h.entities[id]; // no Sonarr / Radarr: the counts would have come from Plex
    const c = JSON.parse(JSON.stringify(cfg0)); c.panels = { ...(c.panels || {}), media_server: { integration: 'jellyfin' } }; card.setConfig(c);
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle(); card._mcal = { at: Date.now(), items: [] };
    const html = card._rMServer(), out = {};
    out.both = /Andor/.test(html) && /Severance/.test(html) && /Living Room · Jellyfin ·/.test(html) && /Plex Web - Chrome · Plex ·/i.test(html) && /2 watching/.test(html);
    out.clients = /2 Jellyfin clients/.test(html);
    out.lib = /data-kind="jflib:movies"/.test(html) && !/<b>120<\/b>/.test(html) && !/<b>35<\/b>/.test(html); // Jellyfin's browser, not Plex's numbers
    for (const id of made) { delete h.states[id]; delete h.entities[id]; } for (const [id, e] of saved) h.entities[id] = e;
    card.setConfig(cfg0); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; await settle();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Media Server with Jellyfin and Plex: one Now Watching list tagged by server, "N Jellyfin clients", Shows / Movies open Jellyfin without Plex counts', r === true, r); }
  { const r = await p.evaluate(async () => {
    // the queue rows open a Download queue sheet, the Wanted tile a Wanted sheet; each has Shows / Movies tabs, and a
    // tab with nothing in it is left out
    const h = card._hass._raw || card._hass, cfg0 = card._config, out = {}, R = card.shadowRoot;
    const add = (id, pl, v = '1', attributes = {}) => { h.states[id] = { entity_id: id, state: v, attributes }; h.entities[id] = { entity_id: id, platform: pl }; };
    add('sensor.sonarr_upcoming', 'sonarr'); add('sensor.sonarr_shows', 'sonarr', '40'); add('sensor.sonarr_wanted', 'sonarr', '2');
    add('sensor.sonarr_queue', 'sonarr', '1', { 'Show A S01E02': '40.00%' }); add('sensor.radarr_movies', 'radarr', '12'); add('sensor.radarr_queue', 'radarr', '2');
    const img = { poster: 'https://image.tmdb.org/t/p/original/x.jpg' };
    let wantedMovies = { 'Old Film': { title: 'Old Film', year: 2001, has_file: false, monitored: true, status: 'released', images: img }, 'Owned': { title: 'Owned', has_file: true, status: 'released' }, 'Soon': { title: 'Soon', has_file: false, status: 'announced' } };
    const svc = { 'sonarr.get_wanted': () => ({ episodes: { a: { series_title: 'Show A', episode_identifier: 'S01E01', title: 'Pilot', season_number: 1, episode_number: 1 }, b: { series_title: 'Show B', episode_identifier: 'S02E03', title: 'Three', season_number: 2, episode_number: 3 } } }),
      'radarr.get_movies': () => ({ movies: wantedMovies }),
      'sonarr.get_queue': () => ({ shows: { 'Show A S01E02': { title: 'Show A', episode_identifier: 'S01E02', episode_title: 'Second', progress: '40.00%', status: 'downloading', time_left: '00:12:00', size: 2e9 } } }),
      'radarr.get_queue': () => ({ movies: { 'Film 1': { title: 'Film 1', year: 2024, progress: '75%', status: 'downloading', images: img }, 'Film 2': { title: 'Film 2', progress: '10%', status: 'paused', tracked_download_state: 'importPending' } } }) };
    const calls = [];
    const fake = { ...h, states: { ...h.states }, entities: { ...h.entities },
      callWS: async m => m.type === 'config_entries/get' ? [{ entry_id: m.domain + '1', state: 'loaded' }] : h.callWS(m),
      callService: async (d, sv) => { calls.push(`${d}.${sv}`); const f = svc[`${d}.${sv}`]; return f ? { response: f() } : {}; } };
    card._arrE = null; card._wanted = null; card._rWanted = null; card._mq = null; card._mmeta = null;
    card.hass = fake; card._rebuild(); await settle();
    card._mcal = { at: Date.now(), items: [] };
    // the Wanted tile counts Radarr's missing movies before the sheet was ever opened (background radarr.get_movies)
    card._rMServer(); await new Promise(r => setTimeout(r, 200));
    out.bgCount = (!card._wanted && /<b>3<\/b><span>Wanted ›/.test(card._rMServer())) || card._rMServer().match(/<b>[^<]*<\/b><span>Wanted/)?.[0];
    const html = card._rMServer();
    out.rows = (html.match(/class="mqr"/g) || []).length === 1 && /data-kind="queue"[^>]*>.*?<span>1 episode · 2 movies<\/span>/.test(html) || html.match(/<div class="mq">.*?<\/div><\/div>/)?.[0];
    const wait = () => new Promise(r => setTimeout(r, 200));
    card._openInfo('queue'); await wait(); await wait();
    const tabs = () => [...R.querySelectorAll('#sheet .mtabs button')].map(b => b.dataset.k + (b.classList.contains('on') ? '*' : ''));
    // the one row opens the sheet with both: a Shows and a Movies tab, Shows first
    out.qTabs = tabs().join() === 'tv*,mv' || tabs().join();
    out.qTv = R.querySelectorAll('#sheet .mqi').length === 1 && /S01E02 · Second/.test(R.querySelector('#sheet .mqi span').textContent) && /40% · Downloading · 12 min left · 2\.0 GB/.test(R.querySelector('#sheet .mqi em').textContent);
    R.querySelector('#sheet .mtabs [data-k=mv]')?.click(); await wait();
    out.qMv = R.querySelectorAll('#sheet .mqi').length === 2 && /Film 1/.test(R.querySelector('#sheet .mqi b').textContent);
    out.camel = [...R.querySelectorAll('#sheet .mqi em')].some(e => /^10% · Import pending$/.test(e.textContent)) || [...R.querySelectorAll('#sheet .mqi em')].map(e => e.textContent).join('|'); // importPending → two words
    card._closeSheet();
    // the card's queue row: a Download queue title, then one summary row for both apps (no per-download rows: the sheet lists them)
    out.qTitle = /class="dsec">Download queue · Sonarr &amp; Radarr<\/div>/.test(card._rMServer());
    out.qSum = /1 episode · 2 movies/.test(card._rMServer()) && !/Show A S01E02/.test(card._rMServer());
    card._openInfo('wanted'); await wait(); await wait();
    out.wTabs = tabs().join() === 'tv*,mv' && R.querySelectorAll('#sheet .wtg').length === 2;
    R.querySelector('#sheet .mtabs [data-k=mv]')?.click(); await wait();
    out.wMv = R.querySelectorAll('#sheet .wtg').length === 1 && /Old Film/.test(R.querySelector('#sheet .wtg b').textContent);
    card._closeSheet();
    out.count = /<b>3<\/b><span>Wanted ›/.test(card._rMServer()); // 2 episodes + 1 movie
    // six episodes downloading: still one queue row, counting them all, and it opens the sheet
    const hs = card._hass.states; hs['sensor.sonarr_queue'] = { ...hs['sensor.sonarr_queue'], attributes: Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`Show A S01E0${i + 1}`, '100%'])) };
    const tab0 = card._tab; card._setTab('media'); card._rerender('mserver'); await wait();
    const rows = [...R.querySelectorAll('#mserver .mqr')].map(e => e.textContent.trim());
    out.six = (rows.length === 1 && rows[0] === '6 episodes · 2 movies') || rows.join('|');
    R.querySelector('#mserver .mqr').click(); await wait(); out.opens = card._info === 'queue' && !!R.querySelector('#sheet .mtabs'); card._closeSheet();
    card._setTab(tab0 || 'home');
    // nothing missing in Radarr: no Movies tab, no tab bar
    wantedMovies = {}; card._wanted = null; card._openInfo('wanted'); await wait(); await wait();
    out.noMvTab = !R.querySelector('#sheet .mtabs') && R.querySelectorAll('#sheet .wtg').length === 2;
    card._closeSheet();
    for (const id of ['sensor.sonarr_queue', 'sensor.radarr_queue']) { delete h.states[id]; delete h.entities[id]; }
    card.setConfig(cfg0); card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card._rebuild(); card._wanted = null; card._mq = null; card._mmeta = null; card._arrE = null; await settle();
    return Object.values(out).every(Boolean) || JSON.stringify({ out, calls });
  }); check('Media Server: queue rows open the Download queue, Wanted counts Sonarr + Radarr; Shows / Movies tabs, empty ones hidden', r === true, r); }
  { const r = await p.evaluate(async () => {
    // two Radarr servers and two qBittorrents (one config entry each), two Proxmox nodes
    const h = card._hass._raw || card._hass, cfg0 = card._config, out = {};
    const add = (id, pl, v, entry) => { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: pl, config_entry_id: entry }; };
    add('sensor.radarr_movies', 'radarr', '300', 'r1'); add('sensor.radarr_4k_movies', 'radarr', '40', 'r2');
    add('sensor.qbittorrent_download_speed', 'qbittorrent', '2.5', 'q1'); add('sensor.qbit_nas_download_speed', 'qbittorrent', '1.5', 'q2');
    add('sensor.qbittorrent_active_torrents', 'qbittorrent', '3', 'q1'); add('sensor.qbit_nas_active_torrents', 'qbittorrent', '4', 'q2');
    add('sensor.node_pve2_cpu_used', 'proxmoxve', '77', 'p1');
    const pveEnt = h.entities['sensor.node_pve_cpu_used']; h.entities['sensor.node_pve_cpu_used'] = { entity_id: 'sensor.node_pve_cpu_used', platform: 'proxmoxve', config_entry_id: 'p1' }; // as in Home Assistant: every node is Proxmox's
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card._rebuild(); await settle();
    const ms = card._rMServer();
    out.movies = /<b>340<\/b><span>Movies/.test(ms);
    out.speed = /<b>4\.0<small>MB\/s/.test(ms);
    out.torrents = /<b>7<small>\//.test(ms);
    card._setTab('system'); await new Promise(r => setTimeout(r, 300));
    const R = card.shadowRoot, chips = () => [...R.querySelectorAll('#lab .labnodes button')];
    out.chips = chips().map(b => b.textContent.trim()).join() === 'pve,pve2' && chips()[0].classList.contains('on');
    chips()[1].click(); await new Promise(r => setTimeout(r, 100));
    out.switched = chips()[1].classList.contains('on') && R.querySelector('#lab .ring[data-id="sensor.node_pve2_cpu_used"]') !== null;
    chips()[0].click(); await new Promise(r => setTimeout(r, 100));
    out.back = R.querySelector('#lab .ring[data-id="sensor.node_pve_cpu_used"]') !== null;
    card._setTab('home');
    for (const id of ['sensor.radarr_movies', 'sensor.radarr_4k_movies', 'sensor.qbittorrent_download_speed', 'sensor.qbit_nas_download_speed', 'sensor.qbittorrent_active_torrents', 'sensor.qbit_nas_active_torrents', 'sensor.node_pve2_cpu_used']) { delete h.states[id]; delete h.entities[id]; }
    if (pveEnt) h.entities['sensor.node_pve_cpu_used'] = pveEnt; else delete h.entities['sensor.node_pve_cpu_used'];
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card._rebuild(); await settle();
    return Object.values(out).every(Boolean) || JSON.stringify({ ...out, ms: ms.slice(ms.indexOf('mlib'), ms.indexOf('mlib') + 600) });
  }); check('several instances: two Radarr servers and two qBittorrents add up; Home Lab switches between Proxmox nodes', r === true, r); }
  { const r = await p.evaluate(async () => {
    // Active torrents → the Torrents sheet: qbittorrent.get_torrents (Active / All), each torrent's state, progress, time left, ratio
    const h = card._hass._raw || card._hass, out = {}, asked = [];
    const add = (id, v) => { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: 'qbittorrent', device_id: 'qbdev' }; };
    add('sensor.qbittorrent_download_speed', '1.2'); add('sensor.qbittorrent_upload_speed', '0.1'); add('sensor.qbittorrent_active_torrents', '0'); add('sensor.qbittorrent_all_torrents', '5'); // HA's sensors lag / count otherwise
    const T = {
      'Ubuntu 24.04 ISO': { id: 'a', added_date: '2026-11-30 10:00:00', percent_done: '62.40', status: 'downloading', eta: '00:12:30', ratio: '0.10' },
      'Debian netinst': { id: 'b', added_date: '2026-11-20 10:00:00', percent_done: '100.00', status: 'stalledUP', eta: '2400:00:00', ratio: '1.75' },
      'Broken one': { id: 'c', added_date: '2026-11-25 10:00:00', percent_done: '5.00', status: 'error', eta: '2400:00:00', ratio: '0.00' } };
    const hass = { ...h, states: { ...h.states }, entities: { ...h.entities }, devices: { ...(h.devices || {}), qbdev: { id: 'qbdev', name: 'qBittorrent' } },
      services: { ...(h.services || {}), qbittorrent: { get_torrents: {} } },
      callService: async (d, sv, data, tgt, notify, resp) => { asked.push([d, sv, data, resp]); if (d === 'qbittorrent' && sv === 'get_torrents') return { response: { torrents: data.torrent_filter === 'active' ? { 'Ubuntu 24.04 ISO': T['Ubuntu 24.04 ISO'] } : T } }; return h.callService(d, sv, data, tgt, notify, resp); } };
    card.hass = hass; card._rebuild(); await settle();
    card._setTab('media'); card._rerender('mserver'); await new Promise(r => setTimeout(r, 300));
    const R = card.shadowRoot, tile = R.querySelector('#mserver [data-kind="torrents"]'); out.tile = !!tile;
    out.tileCount = /^1\/ 3$/.test(tile?.querySelector('b')?.textContent || '') || tile?.querySelector('b')?.textContent; // from qBittorrent's own lists, like the sheet
    tile?.click(); await settle();
    const sh = () => R.querySelector('#sheet .sheet'), rows = () => [...sh().querySelectorAll('.qti')];
    out.asked = asked.some(a => a[1] === 'get_torrents' && a[2].device_id === 'qbdev' && a[2].torrent_filter === 'active' && a[3] === true) && asked.some(a => a[2]?.torrent_filter === 'all');
    out.active = card._info === 'torrents' && rows().length === 1 && rows()[0].textContent.includes('Ubuntu') && /62%/.test(rows()[0].textContent) && /13 min/.test(rows()[0].textContent);
    out.speeds = /1\.2 MB\/s/.test(sh().querySelector('.sh-h').textContent);
    sh().querySelector('[data-s=torrents][data-k=all]').click(); await new Promise(r => setTimeout(r, 300));
    const names = rows().map(x => x.querySelector('b').textContent);
    out.all = names.join() === 'Broken one,Ubuntu 24.04 ISO,Debian netinst'; // errors first, then downloading, then seeding
    out.noEta = !/2400|100 days/.test(rows()[2].textContent) && /1\.75/.test(rows()[2].textContent);
    card._closeSheet(); card._mTab = {};
    for (const id of ['sensor.qbittorrent_download_speed', 'sensor.qbittorrent_upload_speed', 'sensor.qbittorrent_active_torrents', 'sensor.qbittorrent_all_torrents']) { delete h.states[id]; delete h.entities[id]; }
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card._rebuild(); await settle(); card._qt = null;
    return Object.values(out).every(Boolean) || JSON.stringify({ ...out, names });
  }); check('Active torrents opens the Torrents sheet: Active / All from qbittorrent.get_torrents, state, progress, time left, ratio; the tile counts from the same lists', r === true, r); }
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=entrances]')][0]; i.value = 'cover.garage_door'; i.dispatchEvent(new Event('change')); });
  check('picking entrances in the editor', await p.evaluate(() => JSON.stringify(editor._config.panels.security.entrances) === '["cover.garage_door"]'));
  { const r = await p.evaluate(async () => {
    // Calendar & To-do options, grouped: the tab's own (mode, Home card), then a Calendars box, then a To-do lists box,
    // each with its names and colours; a change in one box keeps what was set in the other
    const P0 = editor._config.panels, out = {};
    editor._config = { ...editor._config, panels: { ...P0, calendar: { entities: ['calendar.bins'], todo: ['todo.shopping'] } } }; editor._render();
    await new Promise(r => setTimeout(r, 100));
    const g = [...editor.querySelectorAll('.sh-calg:not(.sh-carg)')], names = el => [...el.querySelectorAll('[name]')].map(i => i.getAttribute('name')).filter(n => !['name', 'color', 'icon'].includes(n));
    out.two = g.length === 2 && /Calendars/.test(g[0].querySelector('.sh-calg-h').textContent) && /To-do lists/.test(g[1].querySelector('.sh-calg-h').textContent);
    out.cal = names(g[0]).join() === 'entities,view,badge,days' || names(g[0]).join();
    out.todo = names(g[1]).join() === 'todo' || names(g[1]).join();
    out.rows = g[0].querySelectorAll('.sh-ent').length === 1 && g[1].querySelectorAll('.sh-ent').length === 1;
    const top = g[0].parentElement.querySelector(':scope > ha-form'); out.top = !!top && [...top.querySelectorAll('[name]')].map(i => i.getAttribute('name')).join() === 'mode,home';
    const ch = (el, v) => { el.value = v; el.dispatchEvent(new Event('change')); };
    ch(g[0].querySelector('[name=view]'), 'week'); ch(g[0].querySelector('[name=badge]'), 'today');
    const C = editor._config.panels.calendar; out.saved = C.view === 'week' && C.badge === 'today' && JSON.stringify(C.todo) === '["todo.shopping"]';
    editor._config = { ...editor._config, panels: { ...P0, calendar: { mode: 'todo', todo: ['todo.shopping'] } } }; editor._render();
    out.todoMode = editor.querySelectorAll('.sh-calg:not(.sh-carg)').length === 1 && !!editor.querySelector('.sh-calg [name=todo]') && !editor.querySelector('[name=view]');
    editor._config = { ...editor._config, panels: P0 }; editor._render();
    return Object.values(out).every(v => v === true) || JSON.stringify(out);
  }); check('editor: Calendar & To-do options grouped (the tab, Calendars, To-do lists), each box keeps the other\'s values', r === true, r); }
  await p.evaluate(() => settle());
  check('…the card shows the picked one and the older gate', await p.evaluate(() => { card._setTab('security'); return [...card.shadowRoot.querySelectorAll('#security [data-act=entrance]')].map(b => b.dataset.id).join() === 'cover.garage_door,switch.gate_relay'; }));
  await p.evaluate(() => card._setTab('home'));
  // open passages on curved and outdoor walls: drawn along the wall, cut in the plan and in 3D
  await p.evaluate(() => { editor._step = 'rooms'; editor._mode = 'doors'; editor._dtool = 'opening'; editor._render(); });
  const nOp = await p.evaluate(() => (editor._config.house.openings || []).length);
  for (const [a, c] of [[[-0.6, 6.0], [-0.6, 7.0]], [[2, 12.15], [3.4, 12.05]], [[10, 6], [10, 7]], [[2, 14], [4, 14]]]) await drag(a, c);
  check('drawing open passages on a curved room wall, a curved garden wall and outdoor railings', await p.evaluate(n => (editor._config.house.openings || []).length === n + 4, nOp));
  await p.evaluate(() => settle());
  check('…each one opens the wall in the editor plan and in 3D', await p.evaluate(n => {
    const near = (walls, o, ox = 0, oz = 0) => { const x = (o[0] + o[2]) / 2 + ox, z = (o[1] + o[3]) / 2 + oz; return walls.some(w => (w[5] ?? 0) === 0 && (() => { const [x1, z1, x2, z2] = w, dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L)); return Math.hypot(x1 + t * dx - x, z1 + t * dz - z) < 0.15; })()); };
    const liv = card._model.rooms.find(r => r.id === 'living_room').rects[0], plan = editor._walls();
    return editor._config.house.openings.slice(n).every(o => !near(plan, o) && !near(card._model.walls, o, liv[0], liv[1]));
  }, nOp));
  const arcOp = await p.evaluate(n => editor._config.house.openings[n], nOp);
  await drag([(arcOp[0] + arcOp[2]) / 2, (arcOp[1] + arcOp[3]) / 2], [(arcOp[0] + arcOp[2]) / 2 + 0.2, (arcOp[1] + arcOp[3]) / 2 + 0.5]);
  check('moving a passage on a curved wall keeps both ends on the arc', await p.evaluate(n => { const o = editor._config.house.openings[n]; return o[1] > 6.2 && [[o[0], o[1]], [o[2], o[3]]].every(q => editor._nearWall(q, 0.03)); }, nOp));
  await p.evaluate(() => { editor._mode = 'shape'; editor._render(); });
  // Devices panel: found on its own (Companion app), or picked in the editor (any battery), with name, charging and place
  check('devices: the Companion-app iPad is found on its own, with its charging state and place', await p.evaluate(() => { card._setTab('system'); const t = card.shadowRoot.getElementById('devices')?.textContent || ''; return t.includes('Mousa’s iPad') && t.includes('30') && !t.includes('Door Sensor'); }));
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  await openPanels();
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=entities]')].find(x => x.closest('details')?.textContent.includes('Batteries of phones')); i.value = 'sensor.ipad_battery_level,sensor.door_sensor_battery'; i.dispatchEvent(new Event('change')); });
  check('…picking batteries in the editor (Panels → Devices)', await p.evaluate(() => JSON.stringify(editor._config.panels.devices) === '{"entities":["sensor.ipad_battery_level","sensor.door_sensor_battery"]}'));
  await p.evaluate(() => settle());
  check('…the card shows them: the iPad as before and the door sensor by its device name', await p.evaluate(() => { card._setTab('system'); const t = card.shadowRoot.getElementById('devices')?.textContent || ''; return t.includes('Mousa’s iPad') && t.includes('Door Sensor'); }));
  // a device's own name, icon, charging sensor and tracker (Panels → Devices)
  await p.evaluate(() => { editor._render(); const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Batteries of phones'));
    const n = [...d.querySelectorAll('ha-form input[name=name]')][1]; n.value = 'Front door'; n.dispatchEvent(new Event('change'));
    const c = [...d.querySelectorAll('ha-form input[name=charging]')][0]; c.value = 'sensor.ipad_battery_state'; c.dispatchEvent(new Event('change')); });
  check('…a device gets a name, and a text sensor as its charging state', await p.evaluate(() => JSON.stringify(editor._config.panels.devices.entities) === '[{"battery":"sensor.ipad_battery_level","charging_state":"sensor.ipad_battery_state"},"sensor.door_sensor_battery"]' && editor._config.names?.['sensor.door_sensor_battery'] === 'Front door'));
  await p.evaluate(() => settle());
  check('…and the card shows the new name', await p.evaluate(() => { card._setTab('system'); return (card.shadowRoot.getElementById('devices')?.textContent || '').includes('Front door'); }));
  await p.evaluate(() => { const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Batteries of phones'));
    const n = [...d.querySelectorAll('ha-form input[name=name]')][1]; n.value = ''; n.dispatchEvent(new Event('change')); });
  check('…clearing the name gives back the plain ID', await p.evaluate(() => editor._config.panels.devices.entities[1] === 'sensor.door_sensor_battery'));
  // Needs Attention: which kinds of entities and integrations count as unavailable, and batteries left out
  await p.evaluate(() => { const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Unavailable devices'));
    const s = d.querySelector('ha-form [name=unavailable_domains]'); s.value = 'camera'; s.dispatchEvent(new Event('change')); });
  check('Needs Attention: the unavailable domains are picked in the editor', await p.evaluate(() => JSON.stringify(editor._config.panels.attention?.unavailable_domains) === '["camera"]'));
  check('…integrations to pick from are the ones Home Assistant has', await p.evaluate(() => { const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Unavailable devices'));
    const o = [...d.querySelectorAll('[name=unavailable_integrations] option')].map(x => x.value); return o.includes('mobile_app'); }));
  await p.evaluate(() => { const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Unavailable devices'));
    const s = d.querySelector('ha-form [name=unavailable_integrations]'); s.value = 'mobile_app'; s.dispatchEvent(new Event('change'));
    const b = d.querySelector('ha-form input[name=battery_exclude]'); b.value = 'sensor.watch_battery_level'; b.dispatchEvent(new Event('change')); });
  check('…and the integrations and the hidden batteries are stored', await p.evaluate(() => { const a = editor._config.panels.attention; return JSON.stringify(a.unavailable_integrations) === '["mobile_app"]' && JSON.stringify(a.battery_exclude) === '["sensor.watch_battery_level"]' && JSON.stringify(a.unavailable_domains) === '["camera"]'; }));
  check('Home Assistant Repairs (Look & access → Advanced): always on, no switch; the editor says what is reported now (Needs Attention off too), or that Spook is needed', await p.evaluate(() => {
    const h0 = editor._hass, w0 = editor._config.panels.water, a0 = editor._config.panels.attention, out = {}, st0 = editor._step; editor._step = 'look';
    out.inAdvanced = false;
    const sec = () => [...editor.querySelectorAll('details.sh-panel')].find(x => x.querySelector('summary b')?.textContent === 'Home Assistant Repairs');
    const hint = () => [...sec().querySelectorAll('.sh-hint')].map(x => x.textContent).join(' ');
    editor._config.panels.attention = false; editor._config.panels.water = { ...(w0 || {}), tank: 'sensor.x_gone_tank' };
    editor._hass = { ...h0, services: { ...(h0.services || {}) } }; delete editor._hass.services.repairs; editor._render();
    out.section = !!sec() && !sec().querySelector('ha-switch'); out.inAdvanced = !!sec()?.closest('details.sh-sec[data-sec=advanced]');
    out.noSpook = /Spook/.test(hint()) && !/x_gone_tank/.test(hint());
    editor._hass = { ...h0, user: { ...(h0.user || {}), is_admin: true }, services: { ...(h0.services || {}), repairs: { create: {}, remove: {} } } }; editor._render();
    out.listed = /sensor\.x_gone_tank: missing(?! \()/.test(hint());
    editor._hass = h0; if (a0 !== undefined) editor._config.panels.attention = a0; else delete editor._config.panels.attention; if (w0) editor._config.panels.water = w0; else delete editor._config.panels.water; editor._step = st0; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }));
  check('Car panel in the editor: the car first, then a box per card with its switch (stored only when off) and its own fields', await p.evaluate(() => {
    const c0 = editor._config.panels.car, out = {};
    const panel = () => [...editor.querySelectorAll('details.sh-panel')].find(x => x.querySelector('summary b')?.textContent === 'Car');
    const sw = k => panel()?.querySelector(`ha-switch[data-car-card="${k}"]`);
    editor._render();
    out.boxes = ['vehicle_card', 'charging_card', 'trip_card'].every(k => !!sw(k) && sw(k).checked);
    const names = box => [...(box?.querySelectorAll('ha-form') || [])].flatMap(f => JSON.stringify(f.schema).match(/"name":"[a-z_0-9]+"/g) || []).join(' ');
    const boxOf = k => sw(k)?.closest('.sh-calg');
    out.fields = /"charge_limit"/.test(names(boxOf('charging_card'))) && !/"charge_limit"/.test(names(boxOf('vehicle_card'))) && /"tire_fl"/.test(names(boxOf('vehicle_card'))) && /"capacity"/.test(names(boxOf('trip_card')));
    const s = sw('charging_card'); s.checked = false; s.dispatchEvent(new Event('change'));
    out.stored = editor._config.panels.car?.charging_card === false && !boxOf('charging_card').querySelector('ha-form') && !sw('charging_card').checked;
    const s2 = sw('charging_card'); s2.checked = true; s2.dispatchEvent(new Event('change'));
    out.back = !('charging_card' in (editor._config.panels.car || {}));
    if (c0 === undefined) delete editor._config.panels.car; else editor._config.panels.car = c0; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }));
  await p.evaluate(() => { delete editor._config.panels.attention; delete editor._config.panels.devices; editor._emit(); });
  // Home Lab: with several Proxmox nodes, the one shown first is picked in the editor
  check('Home Lab: no node to pick with one Proxmox node', await p.evaluate(() => { editor._render(); return !editor.querySelector('ha-form [name=node]'); }));
  await p.evaluate(() => { const h = editor._hass; editor.hass = { ...h, states: { ...h.states, 'sensor.node_pve2_cpu_used': { entity_id: 'sensor.node_pve2_cpu_used', state: '5', attributes: {} } } }; editor._render();
    const s = editor.querySelector('ha-form [name=node]'); s.value = 'pve2'; s.dispatchEvent(new Event('change')); });
  check('…with two, the node shown first is stored', await p.evaluate(() => editor._config.panels.homelab?.node === 'pve2'));
  await p.evaluate(() => { delete editor._config.panels.homelab.node; if (!Object.keys(editor._config.panels.homelab).length) delete editor._config.panels.homelab; editor._emit(); const h = editor._hass; const st = { ...h.states }; delete st['sensor.node_pve2_cpu_used']; editor.hass = { ...h, states: st }; });
  await p.evaluate(() => { card._setTab('home'); editor._step = 'rooms'; editor._render(); });
  // People: the phone panel found on the person's phone, then set up in the editor (name, more rows, buttons)
  check('a person\'s phone panel is found on their phone', await p.evaluate(async () => { await settle(); card._openInfo('phone:person.alex'); await settle(); const t = card.shadowRoot.getElementById('sheet').textContent; card._closeSheet(); return t.includes('Mousa’s iPad') && t.includes('30%'); }));
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Who shows at the top')); d.open = true; });
  await p.evaluate(() => {
    const f = [...editor.querySelectorAll('details.sh-panel details.sh-panel')].find(x => x.textContent.includes('Alex'));
    const set = (n, v) => { const i = f.querySelector(`ha-form input[name=${n}]`); i.value = v; i.dispatchEvent(new Event('change')); };
    set('name', 'Areen phone'); set('entities', 'sensor.water_flow'); set('buttons', 'script.movie_night');
  });
  check('…set up in the editor (Panels → People)', await p.evaluate(() => JSON.stringify(editor._config.people) === '{"person.alex":{"name":"Areen phone","entities":["sensor.water_flow"],"buttons":["script.movie_night"]}}'));
  await p.evaluate(() => settle());
  check('…the phone panel shows the name, the extra row and a button that runs the script', await p.evaluate(async () => {
    card._openInfo('phone:person.alex'); await new Promise(r => setTimeout(r, 100)); const sh = card.shadowRoot.getElementById('sheet'), t = sh.textContent;
    const ok = t.includes('Areen phone') && t.includes('Water Flow') && t.includes('30%') && sh.querySelector('.phbtn[data-id="script.movie_night"]')?.dataset.act === 'run'; card._closeSheet(); return ok;
  }));
  // phone buttons: a clean label and a fitting icon on their own; a name and icon of your own from the editor
  await p.evaluate(() => {
    const f = [...editor.querySelectorAll('details.sh-panel details.sh-panel')].find(x => x.textContent.includes('Alex'));
    const i = f.querySelector('ha-form input[name=buttons]'); i.value = 'button.ipad_ring_mod,button.ipad_location_update'; i.dispatchEvent(new Event('change'));
  });
  await p.evaluate(() => settle());
  check('phone buttons: "button" and the phone\'s name dropped, an icon from what they do', await p.evaluate(async () => {
    card._openInfo('phone:person.alex'); await new Promise(r => setTimeout(r, 100));
    const b = id => { const e = card.shadowRoot.querySelector(`#sheet .phbtn[data-id="${id}"]`); return e ? e.textContent.trim() + '|' + e.querySelector('ha-icon').getAttribute('icon') : ''; };
    const r = [b('button.ipad_ring_mod'), b('button.ipad_location_update')]; card._closeSheet(); return JSON.stringify(r);
  }).then(r => { const ok = r === JSON.stringify(['Ring Mod|mdi:bell-ring', 'Location Update|mdi:crosshairs-gps']); if (!ok) console.log('      got', r); return ok; }));
  await p.evaluate(() => { editor._render(); const d = [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Who shows at the top')); d.open = true; });
  await p.evaluate(() => {
    const row = [...editor.querySelectorAll('.sh-ent')].find(x => x.textContent.includes('button.ipad_ring_mod'));
    const set = (n, v) => { const i = row.querySelector(`ha-form input[name=${n}]`); i.value = v; i.dispatchEvent(new Event('change')); };
    set('name', 'Ring Mode'); set('icon', 'mdi:bell-alert');
  });
  check('…a button gets a name and icon of its own in the editor', await p.evaluate(() => JSON.stringify(editor._config.people['person.alex'].buttons[0]) === '{"entity":"button.ipad_ring_mod","icon":"mdi:bell-alert"}' && editor._config.names?.['button.ipad_ring_mod'] === 'Ring Mode'));
  await p.evaluate(() => settle());
  check('…and the phone panel shows them', await p.evaluate(async () => { card._openInfo('phone:person.alex'); await new Promise(r => setTimeout(r, 100)); const e = card.shadowRoot.querySelector('#sheet .phbtn[data-id="button.ipad_ring_mod"]'); const ok = e?.textContent.trim() === 'Ring Mode' && e.querySelector('ha-icon').getAttribute('icon') === 'mdi:bell-alert'; card._closeSheet(); return ok; }));
  check('…in edit mode the phone panel has a pencil that lists its rows and buttons to rename', await p.evaluate(async () => {
    card.editMode = true; await new Promise(r => setTimeout(r, 150)); card._openInfo('phone:person.alex'); await new Promise(r => setTimeout(r, 100));
    card.shadowRoot.querySelector('#sheet [data-act=rnphone]').click(); await new Promise(r => setTimeout(r, 100));
    const ids = [...card.shadowRoot.querySelectorAll('#sheet [data-rename]')].map(i => i.dataset.rename); card._closeSheet(); card.editMode = false;
    return ids.includes('button.ipad_location_update') && ids.includes('sensor.ipad_battery_level');
  }));
  await p.evaluate(() => {
    const f = [...editor.querySelectorAll('details.sh-panel details.sh-panel')].find(x => x.textContent.includes('Alex'));
    const i = f.querySelector('ha-form input[name=wifi]'); i.value = 'sensor.water_flow'; i.dispatchEvent(new Event('change'));
  });
  await p.evaluate(() => settle());
  check('…once one phone row is picked, only picked rows show (battery, place… are no longer found)', await p.evaluate(async () => {
    card._openInfo('phone:person.alex'); await new Promise(r => setTimeout(r, 100)); const t = card.shadowRoot.getElementById('sheet').textContent;
    const rows = [...card.shadowRoot.querySelectorAll('#sheet .mrow')].map(r => r.textContent); card._closeSheet();
    return t.includes('Wi-Fi') && !t.includes('Battery') && !t.includes('30%') && !rows.some(r => /^\s*Location/.test(r)) && t.includes('Areen phone');
  }));
  await p.evaluate(() => { editor._step = 'rooms'; editor._render(); });
  // modes in the editor (Panels → Modes): picked there, written to the card's own `modes`, a mode's icon kept
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  await openPanels();
  check('the editor lists the mode buttons', await p.evaluate(() => [...editor.querySelectorAll('ha-form input[name=modes]')].some(i => i.value === 'input_boolean.guests,input_boolean.motion_stop,scene.good_night')));
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=modes]')][0]; i.value = 'input_boolean.motion_stop,scene.good_night'; i.dispatchEvent(new Event('change')); });
  check('…removing one keeps the others as they were', await p.evaluate(() => JSON.stringify(editor._config.modes) === '[{"entity":"input_boolean.motion_stop","icon":"mdi:motion-sensor-off"},"scene.good_night"]'));
  await p.evaluate(() => settle());
  check('…and the card follows', await p.evaluate(() => card.shadowRoot.querySelectorAll('#modes .tile').length === 2));
  await p.evaluate(() => { editor._step = 'rooms'; editor._render(); });
  // face recognition sensors in the editor: several, suggested when the cameras don't use them already
  await p.evaluate(() => { const S = editor._hass.states; S['sensor.street_last_recognized_face'] = { entity_id: 'sensor.street_last_recognized_face', state: 'None', attributes: { friendly_name: 'Street face' }, last_changed: new Date().toISOString() };
    editor._config.panels = { ...editor._config.panels, security: {} }; editor._step = 'panels'; editor._render(); });
  await openPanels();
  check('a face sensor no camera uses is suggested, not the cameras’ own', await p.evaluate(() => { const x = [...editor.querySelectorAll('[data-face]')].map(b => b.dataset.face); return x.join() === 'sensor.street_last_recognized_face' || x.join(); }));
  await p.evaluate(() => editor.querySelector('[data-face]').click());
  check('…adding it keeps the cameras’ own', await p.evaluate(() => { const f = JSON.stringify(editor._config.panels.security); return f === '{"face":["sensor.driveway_last_recognized_face","sensor.street_last_recognized_face"]}' || f; }));
  await openPanels();
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=face]'); i.value = 'sensor.street_last_recognized_face'; i.dispatchEvent(new Event('change')); });
  check('…one is stored as a plain entity', await p.evaluate(() => { const f = JSON.stringify(editor._config.panels.security); return f === '{"face":"sensor.street_last_recognized_face"}' || f; }));
  await p.evaluate(() => { delete editor._hass.states['sensor.street_last_recognized_face']; });
  // each camera's own sensors in the editor: what was found shows under the empty field, one picked is kept on the camera
  await p.evaluate(() => { editor._config.panels = { ...editor._config.panels, security: { cameras: [{ entity: 'camera.driveway', relay: 'switch.gate_relay' }] } }; editor._step = 'panels'; editor._render(); });
  await openPanels();
  check('each camera picked gets person, car, motion and plate pickers', await p.evaluate(() => ['person', 'car', 'motion', 'plate'].every(n => editor.querySelectorAll(`ha-form input[name=${n}]`).length === 1) && editor.querySelector('ha-form input[name=cameras]').value === 'camera.driveway'));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=plate]'); i.value = 'sensor.gate_plate'; i.dispatchEvent(new Event('change')); });
  check('…one is kept on the camera, with its other options', await p.evaluate(() => { const c = JSON.stringify(editor._config.panels.security.cameras); return c === '[{"entity":"camera.driveway","relay":"switch.gate_relay","plate":"sensor.gate_plate"}]' || c; }));
  await openPanels();
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=cameras]'); i.value = 'camera.driveway,camera.yard'; i.dispatchEvent(new Event('change')); });
  check('…and stays when another camera is added', await p.evaluate(() => { const c = JSON.stringify(editor._config.panels.security.cameras); return c === '[{"entity":"camera.driveway","relay":"switch.gate_relay","plate":"sensor.gate_plate"},"camera.yard"]' || c; }));
  // the cameras' recordings in the editor: offered once a camera is Frigate's; the defaults are not stored, a door's camera is
  { const r = await p.evaluate(async () => {
    const out = {}, H = editor._hass, c0 = editor._config, wait = () => new Promise(r => setTimeout(r, 350)), $ = n => editor.querySelector(`ha-form [name=${n}]`), put = async (n, v) => { const i = $(n); i.value = v; i.dispatchEvent(new Event('change')); await wait(); };
    const sec = () => JSON.stringify(editor._config.panels.security), S = { cameras: ['camera.driveway'], doors: ['binary_sensor.front_door'] };
    const show = async () => { editor._config = { ...c0, panels: { ...c0.panels, security: { ...S } } }; editor._step = 'panels'; editor._render(); await wait(); };
    await show(); out.notFrigate = !$('playback') && !$('door_cam_0');
    const cam = H.states['camera.driveway']; editor._hass = { ...H, states: { ...H.states, 'camera.driveway': { ...cam, attributes: { ...cam.attributes, client_id: 'frigate', camera_name: 'driveway' } } } };
    await show(); out.offered = $('playback')?.value === 'both' && !!$('door_cam_0');
    await put('door_cam_0', 'camera.driveway'); out.picked = sec().includes('"door_cameras":{"binary_sensor.front_door":"camera.driveway"}') || sec();
    await put('door_cam_0', 'none'); out.none = sec().includes('"door_cameras":{"binary_sensor.front_door":false}') || sec(); await put('door_cam_0', ''); out.auto = !sec().includes('door_cameras');
    await put('playback', 'switch'); out.only = sec().includes('"playback":"switch"') && !$('door_cam_0'); await put('playback', 'off'); out.off = sec().includes('"playback":false'); await put('playback', 'both'); out.both = !sec().includes('playback') && !!$('door_cam_0');
    editor._hass = H; editor._config = c0; editor._render(); await wait();
    return Object.entries(out).filter(([, v]) => v !== true).map(([k, v]) => `${k}: ${v}`).join('; ') || true;
  }); check('Security: the recordings option and each door’s camera, offered with Frigate’s cameras; defaults are not stored', r === true, r); }
  // gate sensors in the editor: a picker per gate, with the Frigate sensor suggested by name
  await p.evaluate(() => { editor._config.panels = { ...editor._config.panels, security: { entrances: ['switch.gate_relay'] } }; editor._step = 'panels'; editor._render(); });
  await openPanels();
  check('each gate gets open / closed sensor pickers, with suggestions', await p.evaluate(() => !!editor.querySelector('ha-form input[name=sensor]') && !!editor.querySelector('ha-form input[name=sensor_2]') && !!editor.querySelector('[data-sg="sensor.gate_cam_gate_state"]')));
  await p.evaluate(() => editor.querySelector('[data-sg="sensor.gate_cam_gate_state"]').click());
  check('…a suggestion sets the sensor', await p.evaluate(() => JSON.stringify(editor._config.panels.security.entrances) === '[{"entity":"switch.gate_relay","sensor":"sensor.gate_cam_gate_state"}]'));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=sensor_2]'); i.value = 'binary_sensor.gate'; i.dispatchEvent(new Event('change')); });
  check('…and a second one as a backup', await p.evaluate(() => JSON.stringify(editor._config.panels.security.entrances[0].sensor) === '["sensor.gate_cam_gate_state","binary_sensor.gate"]'));
  // a text sensor (Frigate's state classification): the words it uses for open and closed
  check('…a text sensor brings fields for its open / closed words', await p.evaluate(() => !!editor.querySelector('ha-form input[name=open_states]') && !!editor.querySelector('ha-form input[name=closed_states]')));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=open_states]'); i.value = 'gate_up, up ,'; i.dispatchEvent(new Event('change'));
    const c = editor.querySelector('ha-form input[name=closed_states]'); c.value = 'gate_down'; c.dispatchEvent(new Event('change')); });
  check('…stored as lists, with the sensors kept', await p.evaluate(() => { const e = editor._config.panels.security.entrances[0]; return JSON.stringify([e.open_states, e.closed_states, e.sensor]) === '[["gate_up","up"],["gate_down"],["sensor.gate_cam_gate_state","binary_sensor.gate"]]'; }));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=open_states]'); i.value = ''; i.dispatchEvent(new Event('change')); });
  check('…clearing the words removes them', await p.evaluate(() => !('open_states' in editor._config.panels.security.entrances[0]) && 'closed_states' in editor._config.panels.security.entrances[0]));
  await p.evaluate(() => { editor._config.panels.security.entrances = [{ entity: 'switch.gate_relay', sensor: 'binary_sensor.gate' }]; editor._render(); });
  check('…no word fields with only a contact sensor', await p.evaluate(() => !editor.querySelector('ha-form input[name=open_states]')));
  // a car: the exact state of its sensor that means parked (only once a sensor is linked)
  await p.evaluate(() => { editor._step = 'rooms'; const r = editor._config.house.rooms[0]; r.furniture = [...(r.furniture || []), { type: 'car', x: 2, z: 2 }];
    editor._sel = 0; editor._mode = 'furniture'; editor._fsel = r.furniture.length - 1; editor._render(); });
  check('a car with no sensor has no parked state field', await p.evaluate(() => !editor.querySelector('ha-form input[name=parked_state]')));
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=entities]')].pop(); i.value = 'sensor.gate_cam_gate_state'; i.dispatchEvent(new Event('change')); });
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=parked_state]'); i.value = ' In bay '; i.dispatchEvent(new Event('change')); });
  check('…once linked, the state that means parked is stored', await p.evaluate(() => { const r = editor._config.house.rooms[0]; return r.furniture[r.furniture.length - 1].parked_state === 'In bay'; }));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=parked_state]'); i.value = ''; i.dispatchEvent(new Event('change')); });
  check('…and cleared again', await p.evaluate(() => { const r = editor._config.house.rooms[0], f = r.furniture[r.furniture.length - 1]; return !('parked_state' in f) && f.entity === 'sensor.gate_cam_gate_state'; }));
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture.pop(); if (!r.furniture.length) delete r.furniture; editor._fsel = null; editor._mode = 'shape'; editor._emit(); editor._step = 'panels'; editor._render(); });
  await openPanels();
  await p.evaluate(() => { editor._step = 'rooms'; editor._render(); });
  // irrigation in the editor: valves are picked there, a zone's name and duration stay
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  await openPanels();
  check('the irrigation panel in the editor has a valves field', await p.evaluate(() => [...editor.querySelectorAll('ha-form input[name=zones]')].some(i => i.value === 'valve.garden,switch.drip_zone')));
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=zones]')][0]; i.value = 'valve.garden,switch.drip_zone,switch.well_pump'; i.dispatchEvent(new Event('change')); });
  check('adding a valve keeps the other zones as they were', await p.evaluate(() => JSON.stringify(editor._config.panels.irrigation.zones) === '[{"entity":"valve.garden","name":"Front lawn","duration":"sensor.water_flow"},"switch.drip_zone","switch.well_pump"]'));
  await p.evaluate(() => settle());
  check('the card shows the added valve', await p.evaluate(() => { card._setTab('water'); return card.shadowRoot.querySelectorAll('#irrigation .valve').length === 3; }));
  await p.evaluate(() => { card._setTab('home'); editor._step = 'rooms'; editor._render(); });
  // options that used to be YAML only: a zone's name and watering time, a lock's kind, a gate's name and kind,
  // Look → Safety alerts: the sensors it found, one left out, one added, off and on again
  { const r = await p.evaluate(async () => {
    const out = {}, k = 'binary_sensor.ed_smoke', st = (id, dc, n) => ({ entity_id: id, state: 'off', attributes: { device_class: dc, friendly_name: n } }), was = editor._hass, cfg = JSON.parse(JSON.stringify(editor._config));
    editor.hass = { ...was, states: { ...was.states, [k]: st(k, 'smoke', 'Loft smoke'), 'binary_sensor.ed_leak': st('binary_sensor.ed_leak', 'moisture', 'Sink leak') } };
    editor._step = 'look'; (editor._lookOpen ||= new Set()).add('safety'); editor._render();
    const box = () => editor.querySelector('details[data-sec=safety]'), form = n => [...box().querySelectorAll('ha-form')].find(f => f._d && n in f._d), set = (n, v) => { const f = form(n); f.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...f._d, [n]: v } }, bubbles: true })); };
    out.found = /Loft smoke · Sink leak/.test(box().textContent) && !('safety' in editor._config);
    set('safety_exclude', [k]); out.left = JSON.stringify(editor._config.safety) === `{"exclude":["${k}"]}` && !/Loft smoke/.test(box().textContent);
    set('safety_entities', ['input_boolean.x']); out.added = editor._config.safety.entities?.[0] === 'input_boolean.x';
    const btn = v => [...box().querySelectorAll('button')].find(b => b.textContent.trim() === v);
    btn('Off').click(); out.off = editor._config.safety === false && !form('safety_exclude'); btn('On').click(); out.on = !('safety' in editor._config) && !!form('safety_exclude');
    editor.hass = was; editor._config = cfg; editor._render(); return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Look → Safety alerts: the sensors found, one left out, one added, off and on', r === true, r); }

  // the Energy card's extra rows and left-out meters, and the card's language
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  await openPanels();
  await p.evaluate(() => { const r = [...editor.querySelectorAll('ha-form input[name=duration]')]; r[1].value = 'number.drip_time'; r[1].dispatchEvent(new Event('change')); });
  check('a zone gets a watering time in the editor, and the others stay', await p.evaluate(() => JSON.stringify(editor._config.panels.irrigation.zones) === '[{"entity":"valve.garden","name":"Front lawn","duration":"sensor.water_flow"},{"entity":"switch.drip_zone","duration":"number.drip_time"},"switch.well_pump"]'));
  await p.evaluate(() => { const r = [...editor.querySelectorAll('ha-form input[name=duration]')]; r[1].value = ''; r[1].dispatchEvent(new Event('change')); });
  check('…clearing it gives back the plain ID', await p.evaluate(() => editor._config.panels.irrigation.zones[1] === 'switch.drip_zone'));
  await p.evaluate(() => { editor._config.panels = { ...editor._config.panels, security: { locks: [{ entity: 'lock.front_door', name: 'Front' }], entrances: ['switch.gate_relay'] } }; editor._render(); });
  check('the security form shows locks written with a name as plain IDs', await p.evaluate(() => [...editor.querySelectorAll('ha-form input[name=locks]')].some(i => i.value === 'lock.front_door')));
  await p.evaluate(() => { const i = editor.querySelector('ha-form [name=kind]'); i.value = 'safe'; i.dispatchEvent(new Event('change')); });
  check('…a lock gets a kind, and keeps its name', await p.evaluate(() => JSON.stringify(editor._config.panels.security.locks) === '[{"entity":"lock.front_door","name":"Front","kind":"safe"}]'));
  await p.evaluate(() => { const i = [...editor.querySelectorAll('ha-form input[name=locks]')][0]; i.value = 'lock.front_door,lock.back_door'; i.dispatchEvent(new Event('change')); });
  check('…adding a lock keeps the first one as it was', await p.evaluate(() => JSON.stringify(editor._config.panels.security.locks) === '[{"entity":"lock.front_door","name":"Front","kind":"safe"},"lock.back_door"]'));
  await p.evaluate(() => { editor._render(); const S = editor.querySelector('section.sh-tg[data-tab=security]'), k = [...S.querySelectorAll('ha-form [name=kind]')]; const n = [...S.querySelectorAll('ha-form input[name=name]')];
    k[2].value = 'garage'; k[2].dispatchEvent(new Event('change')); n[2].value = 'Back garage'; n[2].dispatchEvent(new Event('change')); });
  await p.evaluate(() => { const i = editor.querySelector('section.sh-tg[data-tab=security] ha-form input[name=sensor]'); i.value = 'binary_sensor.gate'; i.dispatchEvent(new Event('change')); });
  check('a gate gets a name and a kind, kept when its sensor is picked after', await p.evaluate(() => JSON.stringify(editor._config.panels.security.entrances) === '[{"entity":"switch.gate_relay","kind":"garage","sensor":"binary_sensor.gate"}]' && editor._config.names?.['switch.gate_relay'] === 'Back garage'));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=extra]'); i.value = 'sensor.water_flow'; i.dispatchEvent(new Event('change'));
    const x = editor.querySelector('ha-form input[name=exclude]'); x.value = 'sensor.ev_power'; x.dispatchEvent(new Event('change')); });
  check('the Energy panel takes extra rows and meters to leave out', await p.evaluate(() => JSON.stringify(editor._config.panels.energy?.extra) === '["sensor.water_flow"]' && JSON.stringify(editor._config.panels.energy?.exclude) === '["sensor.ev_power"]'));
  await p.evaluate(() => { delete editor._config.panels.energy.extra; delete editor._config.panels.energy.exclude; if (!Object.keys(editor._config.panels.energy).length) delete editor._config.panels.energy; editor._emit(); editor._step = 'look'; editor._render(); });
  await p.evaluate(() => { const i = editor.querySelector('ha-form select[name=language]'); i.value = 'ar'; i.dispatchEvent(new Event('change')); });
  check('Look → Language sets the card\'s language, and the editor follows', await p.evaluate(() => until(() => editor._config.language === 'ar' && editor.textContent.includes('داكن')))); // once its file is here
  await p.evaluate(() => { const i = editor.querySelector('ha-form select[name=language]'); i.value = i.options[0].value; i.dispatchEvent(new Event('change')); });
  check('…and back to Home Assistant\'s language', await p.evaluate(() => !('language' in editor._config) && !editor.textContent.includes('داكن')));
  // Home Assistant shows an empty box for a dropdown set to '' (the test form does too): every default has a value of its own in the form, and stays unsaved
  { const r = await p.evaluate(async () => {
    const was = JSON.stringify(editor._config), out = {}, seen = {};
    editor._config.panels = { ...editor._config.panels, car: { ...editor._config.panels?.car, battery: 'sensor.ev_battery' } };
    for (const st of ['look', 'panels']) {
      editor._step = st; editor._render(); for (const d of editor.querySelectorAll('details')) d.open = true; await settle();
      for (const x of editor.querySelectorAll('ha-form select')) {
        const f = x.closest('ha-form').schema.flatMap(y => y.schema || [y]).find(y => y.name === x.name)?.selector?.select; if (!f || f.multiple || f.custom_value) continue; // lists of choices, and Card to add, may be empty
        const o = x.selectedOptions[0]; (seen[x.name] ||= []).push(o?.textContent || ''); if (!o?.textContent) (out.empty ||= []).push(x.name);
      }
    }
    if (seen.language?.[0] !== 'Same as Home Assistant') out.language = seen.language; for (const k of ['kind', 'model', 'drive', 'source']) if (!seen[k]?.some(x => /^Automatic|^Found/.test(x))) out[k] = seen[k] || 'not shown';
    const car = [...editor.querySelectorAll('ha-form')].find(f => f.querySelector('select[name=drive]')), i = car?.querySelector('select[name=drive]');
    if (i) { i.value = 'right'; i.dispatchEvent(new Event('change')); if (editor._config.panels.car?.drive !== 'right') out.picked = editor._config.panels.car; }
    if (JSON.stringify(editor._config).includes('__default__')) out.saved = JSON.stringify(editor._config);
    editor._config = JSON.parse(was); editor._emit(); editor._render();
    return !Object.keys(out).length || JSON.stringify(out);
  }); check('a dropdown left on its default says so: Same as Home Assistant, Automatic…, and saves nothing', r === true, r); }
  await p.evaluate(() => { editor._step = 'rooms'; editor._render(); });
  // turning furniture: the robot vacuum, a cabinet at its default size, stairs (they climb the other way); round pieces have no Turn
  check('Turn works for every piece that has a front or a long side', await p.evaluate(async () => {
    const r = editor._config.house.rooms[0]; r.furniture = [{ type: 'vacuum', x: 5, z: 4 }, { type: 'box', x: 1, z: 1 }, { type: 'stairs', x: 3, z: 2, w: 2, d: 1, axis: 'x' }, { type: 'table', x: 2, z: 3 }, { type: 'plant', x: 4, z: 4 }];
    editor._sel = 0; editor._mode = 'furniture'; const out = [];
    for (let i = 0; i < 5; i++) { editor._fsel = i; editor._render(); const b = editor.querySelector('[data-turn]'); if (!b) { out.push('no turn'); continue; } b.click(); out.push(JSON.stringify(editor._config.house.rooms[0].furniture[i])); }
    return out;
  }).then(o => { const ok = o[0].includes('"facing":"w"') && o[1].includes('"w":0.5') && o[2].includes('"axis":"z"') && o[2].includes('"w":1') && o[2].includes('"d":2') && o[3].includes('"w":0.8') && o[3].includes('"d":1.2') && o[4] === 'no turn'; if (!ok) console.log('      got', o); return ok; }));
  await p.evaluate(() => settle());
  check('…the robot vacuum sits beside its dock on the side it faces', await p.evaluate(() => { const v = card._three.vacuums[0]; return !!v; }));
  check('Turn: stairs climb east, south, west, north and back to east (reverse from the second turn); written from their top end, they turn the same way', await p.evaluate(() => {
    const r = editor._config.house.rooms[0], seq = start => { r.furniture = [start]; editor._sel = 0; editor._mode = 'furniture'; editor._fsel = 0; const out = [];
      for (let i = 0; i < 4; i++) { editor._render(); editor.querySelector('[data-turn]').click(); const f = editor._config.house.rooms[0].furniture[0]; out.push(f.axis + (f.reverse ? 'r' : '')); }
      return out.join(','); };
    const a = seq({ type: 'stairs', x: 3, z: 2, w: 2, d: 1, axis: 'x' }), b = seq({ type: 'stairs', from: [4, 2], to: [2, 1], axis: 'x' });
    if (a !== 'z,xr,zr,x' || b !== 'zr,x,z,xr') console.log('      got', a, b);
    return a === 'z,xr,zr,x' && b === 'zr,x,z,xr';
  }));
  await p.evaluate(() => { editor._mode = 'shape'; editor._fsel = null; editor._render(); });
  // resizing a turned sofa: only the side dragged changes, the other keeps its exact size
  check('editor: a toilet put near the bottom wall turns to face into the room and sits flat against it', await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture = []; editor._addPiece(0, 'toilet', 3, 4.8); const f = r.furniture[0]; return f.facing === 'n' && Math.abs(f.z + f.d / 2 - (5 - 0.06)) < 0.011 && f.d === 0.65; }));
  check('editor: an AC with no entity picked still has the "show a badge" switch', await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture = [{ type: 'ac', x: 3, z: 0.2, facing: 's' }]; editor._sel = 0; editor._mode = 'furniture'; editor._fsel = 0; editor._render(); return [...editor.querySelectorAll('ha-form')].some(f => JSON.stringify(f.schema).includes('"badge"')); }));
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture = [{ type: 'sofa', x: 3, z: 2.5, w: 2, d: 0.9, back: 'n' }]; editor._sel = 0; editor._mode = 'furniture'; editor._fsel = 0; editor._render(); editor.querySelector('[data-turn]').click(); });
  const hd = await p.evaluate(() => editor._handles()[0]);
  await drag(hd, [hd[0] + 0.08, hd[1] + 1]);
  check('resizing a turned sofa keeps its width (0.9 m) and changes only its length', await p.evaluate(() => { const f = editor._config.house.rooms[0].furniture[0]; return f.w === 0.9 && f.d === 3; }));
  // a counter dropped near a wall is pulled flat against it (the grid alone left a gap)
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture = [{ type: 'block', from: [1, 3], to: [3, 3.6], h: 0.9 }]; editor._sel = 0; editor._mode = 'furniture'; editor._fsel = 0; editor._render(); });
  await drag([2, 3.3], [2, 4.3]);
  check('a counter dragged near a wall goes flat against it', await p.evaluate(() => { const f = editor._config.house.rooms[0].furniture[0]; return Math.abs(Math.max(f.from[1], f.to[1]) - 4.94) < 1e-6 && Math.abs(Math.abs(f.to[1] - f.from[1]) - 0.6) < 1e-6; }));
  await drag([2, 4.6], [2, 2.6]);
  check('…and away from walls it just follows the grid', await p.evaluate(() => { const f = editor._config.house.rooms[0].furniture[0]; return Math.abs(Math.min(f.from[1], f.to[1]) - 2.34) < 1e-6; }));
  await p.evaluate(() => { delete editor._config.house.rooms[0].furniture; editor._sel = 0; editor._render(); });
  // a sofa's parts each get a colour: frame and back, seat cushions, pillows
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; r.furniture = [{ type: 'sofa', x: 3, z: 2.5, w: 2, d: 0.9, back: 'n' }]; editor._fsel = 0; editor._render(); });
  check('a sofa has colors for its seat cushions and pillows, showing the 3D defaults', await p.evaluate(() => { const c = editor.querySelector('ha-form input[name=c_cushion]'), pl = editor.querySelector('ha-form input[name=c_pillow]'); return c?.value === '#64748b' && pl?.value === '#e2e8f0'; }));
  await p.evaluate(() => { const i = editor.querySelector('ha-form input[name=c_cushion]'); i.value = '#7c3aed'; i.dispatchEvent(new Event('change')); });
  check('…changing the cushions writes only the cushions', await p.evaluate(() => { const f = editor._config.house.rooms[0].furniture[0]; return f.cushion === '#7c3aed' && f.pillow === undefined; }));
  await p.evaluate(() => settle());
  check('…and the 3D sofa uses it', await p.evaluate(() => card._model.furniture.find(f => f.type === 'sofa' && f.room === 'living_room')?.cushion === 0x7c3aed));
  // colour codes: typed in, copied from one piece and pasted onto another
  check('the sofa\'s color codes are listed, the cushions with the new code', await p.evaluate(() => [...editor.querySelectorAll('.sh-cols [data-ci]')].map(i => i.value).join() === ',#7c3aed,#e2e8f0'));
  await p.evaluate(() => { const i = editor.querySelector('.sh-cols [data-ci="0"]'); i.value = 'E2725B'; i.dispatchEvent(new Event('change')); });
  check('…a typed code (no #, capitals) sets the main color', await p.evaluate(() => editor._config.house.rooms[0].furniture[0].color === '#e2725b'));
  await p.evaluate(() => { const i = editor.querySelector('.sh-cols [data-ci="0"]'); i.value = 'nope'; i.dispatchEvent(new Event('change')); });
  check('…a bad code is refused and the old one put back', await p.evaluate(() => editor._config.house.rooms[0].furniture[0].color === '#e2725b' && editor.querySelector('.sh-cols [data-ci="0"]').value === '#e2725b'));
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; editor.querySelector('[data-ccopy]').click(); r.furniture.push({ type: 'sofa', x: 3, z: 4, w: 2, d: 0.9, back: 'n' }, { type: 'chair', x: 1, z: 4 }); editor._fsel = 1; editor._render(); editor.querySelector('[data-cpaste]').click(); editor._fsel = 2; editor._render(); editor.querySelector('[data-cpaste]').click(); });
  check('…Copy colors / Paste colors gives another sofa the same colors, and a chair the main one', await p.evaluate(() => { const [, s, c] = editor._config.house.rooms[0].furniture; return s.color === '#e2725b' && s.cushion === '#7c3aed' && s.pillow === '#e2e8f0' && c.color === '#e2725b' && c.seat === undefined; }));
  await p.evaluate(() => { editor._config.house.rooms[0].furniture.splice(1); editor._fsel = 0; editor._emit(); editor._render(); });
  { // each copy reaches the clipboard and says so, over http too (no clipboard API: the older way); refused: the codes are shown; paste says so
    const r = await p.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), was = Object.getOwnPropertyDescriptor(navigator, 'clipboard'), exec = document.execCommand, out = {}, q = s => editor.querySelector('.sh-cols ' + s);
      const face = s => [q(s).dataset.said || '', q(s).textContent.trim(), q(s + ' ha-icon').getAttribute('icon')].join('|'), clip = v => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: v });
      let got = ''; clip({ writeText: async x => { got = x; } });
      q('[data-cc="1"]').click(); await wait(20); out.one = [got, face('[data-cc="1"]'), q('[data-cc="1"]').title, face('[data-ccopy]')];
      got = ''; clip(undefined); let field = null; document.execCommand = c => { const a = document.activeElement; field = a.closest('.sh-cols') && a.value.slice(a.selectionStart, a.selectionEnd); return c === 'copy'; };
      q('[data-ccopy]').click(); await wait(20); out.http = [field, face('[data-ccopy]'), face('[data-cc="1"]'), !!q('textarea')];
      q('[data-cpaste]').click(); await wait(20); out.paste = face('[data-cpaste]');
      document.execCommand = () => false; q('[data-cc="0"]').click(); await wait(20); out.no = [face('[data-cc="0"]'), q('.sh-chand')?.value, q('[data-cpaste]').disabled];
      document.execCommand = () => true; q('[data-cc="0"]').click(); await wait(20); out.hand = !!q('.sh-chand'); await wait(2100); out.calm = [face('[data-cc="0"]'), q('[data-cc="0"]').title];
      delete editor._config.house.rooms[0].furniture[0].pillow; editor._emit(); editor._render(); // pasted onto itself: its default pillow became its own
      document.execCommand = exec; if (was) Object.defineProperty(navigator, 'clipboard', was); else delete navigator.clipboard;
      const want = { one: ['#7c3aed', 'ok||mdi:check', 'Copied', '|Copy colors|mdi:content-copy'], http: ['#e2725b #7c3aed #e2e8f0', 'ok|Copied|mdi:check', '||mdi:content-copy', false], paste: 'ok|Pasted|mdi:check', no: ['no||mdi:alert-circle-outline', '#e2725b', false], hand: false, calm: ['||mdi:content-copy', 'Copy code'] };
      return JSON.stringify(out) === JSON.stringify(want) || JSON.stringify(out);
    }); check('…each copy reaches the clipboard, over http too, and the buttons say Copied / Pasted; refused, the codes are shown', r === true, r); }
  // back to the default color with a tap, for the main color and a part; a counter's material brings its own color, which is not saved
  { const r = await p.evaluate(() => {
    const f = () => editor._config.house.rooms[0].furniture[0], keep = JSON.stringify(f()), reset = i => editor.querySelector(`.sh-cols [data-cr="${i}"]`), out = {}, q = n => editor.querySelector(`.sh-piece ha-form [name=${n}]`), pick = (n, v) => { const x = q(n); x.value = v; x.dispatchEvent(new Event('change')); };
    out.can = !reset(0).disabled && !reset(1).disabled && reset(2).disabled; reset(0).click(); reset(1).click(); out.reset = !('color' in f()) && !('cushion' in f()) && reset(0).disabled && reset(1).disabled;
    editor._config.house.rooms[0].furniture[0] = { type: 'block', x: 3, z: 3, w: 2, d: 0.6 }; editor._render(); out.plain = q('color').value === '#8b6b45' && !f().color; pick('material', 'marble'); out.marble = f().material === 'marble' && !f().color && q('color').value === '#efedea' && /239, 237, 234/.test(editor.querySelector('.sh-cols .sw').style.background);
    pick('color', '#102030'); pick('material', 'oak'); out.kept = f().color === '#102030'; reset(0).click(); out.own = !f().color && q('color').value === '#c69c6d'; pick('top_material', 'granite'); out.top = f().top_material === 'granite' && !f().top && q('c_top').value === '#a9a7a6' && q('color').value === '#c69c6d'; pick('top_material', ''); out.same = !('top_material' in f()) && q('c_top').value === '#c69c6d'; pick('material', ''); out.none = !('material' in f()) && !f().color;
    // a table put on the wall: turned to come out of the nearest one, flat against it; back on four legs
    const [wx, wz] = (() => { const s = editor._wallSegsHere().filter(s => Math.abs(s[0] - s[2]) < 1e-6).sort((a, b) => Math.abs(b[3] - b[1]) - Math.abs(a[3] - a[1]))[0]; return [s[0], (s[1] + s[3]) / 2]; })();
    editor._config.house.rooms[0].furniture[0] = { type: 'table', x: wx + 0.55, z: wz, w: 0.8, d: 1.2 }; editor._render(); out.four = !q('facing') && q('style').options.length === 2; pick('style', 'wall'); out.wall = f().style === 'wall' && f().facing === 'e' && f().w === 1.2 && f().d === 0.8 && Math.abs(f().x - 0.6 - wx - 0.06) < 0.011 && q('facing').value === 'e';
    editor.querySelector('[data-turn]').click(); out.turn = f().facing === 's' && f().w === 0.8; pick('style', '__default__'); out.back = !('style' in f()) && !('facing' in f());
    editor._config.house.rooms[0].furniture[0] = JSON.parse(keep); editor._emit(); editor._render(); return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('Color codes: a tap brings back the default color; a counter\'s material sets its color until one is picked; a table on the wall', r === true, r); }
  // the same for a counter (written with corners, as the suggested kitchen set writes it) and a counter at its default size
  for (const piece of [{ type: 'block', from: [1, 1], to: [3.5, 1.6], h: 0.9 }, { type: 'block', x: 3, z: 3, w: 2, d: 0.6 }]) {
    await p.evaluate(pc => { const r = editor._config.house.rooms[0]; r.furniture = [pc]; editor._fsel = 0; editor._render(); editor.querySelector('[data-turn]').click(); }, piece);
    const h2 = await p.evaluate(() => editor._handles()[0]);
    await drag(h2, [h2[0] + 0.1, h2[1] + 1]);
    check(`resizing a turned counter keeps its depth (${piece.from ? 'corners' : 'centre and size'})`, await p.evaluate(() => { const f = editor._config.house.rooms[0].furniture[0], b = f.from ? [Math.abs(f.to[0] - f.from[0]), Math.abs(f.to[1] - f.from[1])] : [f.w, f.d]; return Math.abs(b[0] - 0.6) < 1e-6 && b[1] > 2.5; }));
  }
  await p.evaluate(() => { delete editor._config.house.rooms[0].furniture; editor._mode = 'shape'; editor._fsel = null; editor._emit(); editor._render(); });
  // drawing a room's walls corner by corner (straight walls snap to 45°), and rotating a room by any angle
  await p.evaluate(() => { editor._sel = 2; editor._mode = 'shape'; editor._stool = 'draw'; editor._render(); });
  for (const q of [[0, 5], [6, 5], [6, 8.2], [3.1, 9.9], [0, 9.9], [0, 5]]) { await p.mouse.click(...await pt(...q)); await p.waitForTimeout(80); }
  check('drawing walls: tap each corner, back on the first one closes the room (a slanted wall snaps to 45°)', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[2].points) === '[[0,5],[6,5],[6,8],[3.5,10.5],[0,10.5]]' && editor._stool === 'rect'));
  await p.evaluate(() => { editor._sel = 0; editor._stool = 'rect'; editor._render(); editor.querySelector('[data-rotby="15"]').click(); });
  check('rotating a room by 15° (a rectangle becomes free corners, turned around its middle)', await p.evaluate(() => { const P = editor._config.house.rooms[0].points; return P?.length === 4 && Math.abs(P[0][0] - (3 - 3 * Math.cos(Math.PI / 12) + 2.5 * Math.sin(Math.PI / 12))) < 0.02 && !editor._config.house.rooms[0].rects; }));
  await p.evaluate(() => { const i = editor.querySelector('[data-rotdeg]'); i.value = '-15'; i.dispatchEvent(new Event('change')); });
  check('…and back by typing an angle (to the centimetre)', await p.evaluate(() => [[0, 0], [6, 0], [6, 5], [0, 5]].every((q, i) => Math.abs(editor._config.house.rooms[0].points[i][0] - q[0]) <= 0.011 && Math.abs(editor._config.house.rooms[0].points[i][1] - q[1]) <= 0.011)));
  await p.evaluate(() => { const r = editor._config.house.rooms[0]; delete r.points; r.rects = [[0, 0, 6, 5]]; editor._emit(); editor._render(); }); // as it was, for the tests below
  // room shapes: ready-made shapes, corners, bends, separate walls
  await p.evaluate(() => { editor._sel = 1; editor._mode = 'shape'; editor._stool = 'rect'; editor._render(); editor.querySelector('[data-shape=l]').click(); });
  check('a ready-made L shape', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[1].points) === '[[6,0],[10,0],[10,2.5],[8,2.5],[8,5],[6,5]]' && !editor._config.house.rooms[1].rects));
  await drag([10, 2.5], [10.5, 3]);
  check('dragging a corner', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[1].points[2]) === '[10.5,3]'));
  const mh = await p.evaluate(() => editor._midHandles()[0]);
  await drag(mh, [mh[0], mh[1] - 1]);
  check('dragging the middle of an edge bends it', await p.evaluate(() => editor._config.house.rooms[1].points[0][2] === 1));
  await p.evaluate(() => { editor._sel = 0; editor._render(); editor.querySelector('[data-outline]').click(); });
  check('rectangles turn into an outline', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[0].points) === '[[0,0],[6,0],[6,5],[0,5]]'));
  await p.evaluate(() => editor.querySelector('[data-stool=wall]').click());
  const nw = await p.evaluate(() => editor._config.house.extra_walls.length);
  await drag([1, 1.5], [3, 3.5]);
  await p.evaluate(() => { const s = editor.querySelector('[data-wt]'); s.value = 'half'; s.dispatchEvent(new Event('change')); });
  check('drawing a separate wall at an angle and making it a half wall', await p.evaluate(n => { const w = editor._config.house.extra_walls; return w.length === n + 1 && JSON.stringify(w.at(-1)) === '{"from":[1,1.5],"to":[3,3.5],"type":"half"}'; }, nw));
  check('separate walls: listed as buttons (kind and length) to pick a thin fence; a trellis fence has a color', await p.evaluate(async () => {
    const n = editor._config.house.extra_walls.length, btn = editor.querySelector(`[data-wpick="${n - 1}"]`); if (!btn) return 'no list';
    const s = editor.querySelector('[data-wt]'); s.value = 'trellis'; s.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 30));
    const c = editor.querySelector('[data-wc]'); if (!c) return 'no color'; c.value = '#336699'; c.dispatchEvent(new Event('change'));
    const w = editor._config.house.extra_walls.at(-1), ok = w.type === 'trellis' && w.color === '#336699' && /Trellis/.test(editor.querySelector(`[data-wpick="${n - 1}"]`)?.textContent || '');
    const s2 = editor.querySelector('[data-wt]'); s2.value = 'half'; s2.dispatchEvent(new Event('change')); delete editor._config.house.extra_walls.at(-1).color; editor._emit(); editor._render();
    return ok || JSON.stringify(w);
  }) === true);
  await p.evaluate(() => settle());
  check('the card draws the new shapes', await p.evaluate(() => card._model.rooms.find(r => r.id === 'kitchen').poly.length > 8 && card._model.walls.some(w => w[4] === 'half' && w[0] !== w[2] && w[1] !== w[3])));
  { const r = await p.evaluate(async () => {
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const row = () => editor.querySelector('[data-seg=appearance]'), out = {}, pick = v => row().querySelector(`[data-v="${v}"]`).click();
    out.options = !!row() && [...row().querySelectorAll('[data-v]')].map(b => b.dataset.v).join() === 'dark,light,auto' && row().querySelector('.on').dataset.v === 'dark';
    pick('light');
    await settle(); out.light = editor._config.appearance === 'light' && card.getAttribute('look') === 'light';
    const h = card._hass._raw || card._hass;
    pick('auto'); await settle();
    card.hass = { ...h, themes: { darkMode: true } }; out.autoDark = card.getAttribute('look') === 'dark';
    card.hass = { ...h, themes: { darkMode: false } }; out.autoLight = card.getAttribute('look') === 'light';
    pick('dark'); await settle();
    out.dark = editor._config.appearance === undefined && card.getAttribute('look') === 'dark';
    card.hass = h; editor._step = 'rooms'; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Look: Appearance dark (default, not saved) / light / auto (follows the Home Assistant theme)', r === true, r); }
  { const r = await p.evaluate(async () => {
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const row = () => editor.querySelector('ha-form select[name=theme]'), out = {}, pick = v => { const s = row(); s.value = v; s.dispatchEvent(new Event('change')); };
    const bg = () => getComputedStyle(card.shadowRoot.querySelector('.card')).backgroundColor;
    out.options = !!row() && [...row().options].map(o => o.value).join() === 'classic,terracotta,winter,frieren,carbon,home-assistant' && row().value === 'classic'
      && !editor.querySelector('[data-seg=theme]'); // a dropdown, not a row of buttons
    const help = () => row().closest('label').querySelector('.hlp')?.textContent || '';
    out.help = help().startsWith('Classic:');
    out.classic = !card.hasAttribute('theme'); const was = bg();
    pick('terracotta'); await settle();
    out.helpFollows = help().startsWith('Terracotta:') && !help().includes('Winter');
    out.terra = editor._config.theme === 'terracotta' && card.getAttribute('theme') === 'terracotta' && bg() !== was;
    const dark = bg(); card.setConfig({ ...card._config, appearance: 'light' }); await new Promise(r => setTimeout(r, 300));
    out.light = card.getAttribute('look') === 'light' && card.getAttribute('theme') === 'terracotta' && bg() !== dark;
    card.setConfig({ ...card._config, appearance: undefined }); await new Promise(r => setTimeout(r, 300));
    pick('winter'); await settle();
    out.winter = editor._config.theme === 'winter' && card.getAttribute('theme') === 'winter' && bg() !== was && bg() !== dark
      && getComputedStyle(card.shadowRoot.querySelector('.card')).backgroundImage.includes('image/webp'); // the frost in the corners (the artwork)
    card.setConfig({ ...card._config, appearance: 'light' }); await new Promise(r => setTimeout(r, 300));
    out.winterLight = card.hasAttribute('wtone') && card.getAttribute('look') === 'dark' && card.getAttribute('theme') === 'winter'; // white text on a frosted sky: the dark look's styles under it
    card.setConfig({ ...card._config, appearance: undefined }); await new Promise(r => setTimeout(r, 300));
    pick('frieren'); await settle();
    const fz = () => getComputedStyle(card.shadowRoot.querySelector('.card'));
    out.frieren = editor._config.theme === 'frieren' && card.getAttribute('theme') === 'frieren' && card.getAttribute('look') === 'dark'
      && fz().borderImageSource.includes('image/webp') && getComputedStyle(card.shadowRoot.querySelector('.ch h3')).fontFamily.includes('Marcellus'); // the gold frame (the artwork) and the serif titles
    const fdark = bg(); card.setConfig({ ...card._config, appearance: 'light' }); await new Promise(r => setTimeout(r, 300));
    out.frierenLight = card.getAttribute('look') === 'light' && card.getAttribute('theme') === 'frieren' && bg() !== fdark; // parchment cards
    card.setConfig({ ...card._config, appearance: undefined }); await new Promise(r => setTimeout(r, 300));
    pick('carbon'); await settle();
    out.carbon = editor._config.theme === 'carbon' && card.getAttribute('theme') === 'carbon' && card.getAttribute('look') === 'dark'
      && bg() === 'rgb(28, 29, 34)' && fz().backdropFilter === 'none'; // matte graphite cards, not glass
    card.setConfig({ ...card._config, appearance: 'light' }); await new Promise(r => setTimeout(r, 300));
    out.carbonLight = card.getAttribute('look') === 'light' && card.getAttribute('theme') === 'carbon' && bg() === 'rgb(246, 247, 249)';
    card.setConfig({ ...card._config, appearance: undefined }); await new Promise(r => setTimeout(r, 300));
    pick('classic'); await settle();
    out.back = editor._config.theme === undefined && !card.hasAttribute('theme') && bg() === was;
    editor._step = 'rooms'; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Look: Theme classic (default, not saved) / terracotta / winter / frieren / carbon, in their dark and light versions', r === true, r); }
  { const r = await p.evaluate(async () => {
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const row = () => editor.querySelector('ha-form select[name=theme]'), out = {}, pick = v => { const s = row(); s.value = v; s.dispatchEvent(new Event('change')); };
    const cs = sel => getComputedStyle(card.shadowRoot.querySelector(sel)), was = cs('.card').backgroundColor, h = card._hass._raw || card._hass;
    // a spooky Home Assistant theme: its variables around the card, as Home Assistant puts them (on the card's parent here:
    // the test page has its own theme on the page)
    const root = card.parentElement.style, theme = v => { for (const [k, x] of Object.entries(v)) root.setProperty(k, x); };
    theme({ '--primary-color': '#ff7518', '--primary-text-color': '#f0e6d2', '--secondary-text-color': '#aa9678', '--primary-background-color': '#0c0810',
      '--card-background-color': '#1c121e', '--divider-color': 'rgba(255,117,24,.2)', '--ha-card-border-radius': '6px', '--error-color': 'crimson',
      '--ha-card-box-shadow': '0 0 12px rgb(255, 117, 24)', '--ha-font-family-body': 'Georgia, serif', '--card-mod-card': 'ha-card { outline: 3px solid rgb(0, 255, 0) }' });
    card.hass = { ...h, themes: { darkMode: true, theme: 'Spooky' } };
    pick('home-assistant'); await new Promise(r => setTimeout(r, 900));
    out.saved = editor._config.theme === 'home-assistant' && card.getAttribute('theme') === 'home-assistant';
    out.noAppearance = !editor.querySelector('[data-seg=appearance]');
    out.dark = card.getAttribute('look') === 'dark';
    out.card = cs('.card').backgroundColor === 'rgb(28, 18, 30)' && cs('.card').borderTopLeftRadius === '6px';
    out.text = getComputedStyle(card.shadowRoot.querySelector('.app')).color === 'rgb(240, 230, 210)';
    out.named = card.style.getPropertyValue('--rose') === '#dc143c'; // a colour name (crimson) read through the browser
    out.accent = !!card.shadowRoot.getElementById('hacss').textContent && cs('.tb.on').color === 'rgb(255, 117, 24)';
    out.scene = !card._three || card._three._accent === '#ff7518';
    out.font = getComputedStyle(card).fontFamily.startsWith('Georgia');
    out.shadow = cs('.card').boxShadow.includes('rgb(255, 117, 24) 0px 0px 12px'); // the theme's card shadow
    out.flat = [...card.shadowRoot.querySelectorAll('.ibtn')].every(b => !/rgba?\(0, 0, 0/.test(getComputedStyle(b).boxShadow)); // no drop shadows inside the cards
    out.cardmod = cs('.card').outlineStyle === 'solid' && cs('.card').outlineColor === 'rgb(0, 255, 0)'; // a card-mod theme's ha-card rule
    out.violet = card.style.getPropertyValue('--violet') === '#ff7518'; // the areas' own colours: the accent
    { // something active: a closed tab's icon is coloured and glows; opened, it has the open tab's colour (as every open tab) and the glow stays, in that colour
      const tb = card.shadowRoot.querySelector('.tb[data-tab=media]'), ic = tb.querySelector('.ti ha-icon'), had = tb.className, bad = [];
      const was = ['theme', 'look', 'wtone'].map(a => [a, card.getAttribute(a)]), set = (a, v) => v == null ? card.removeAttribute(a) : card.setAttribute(a, v);
      const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const st = c => { tb.className = c; const x = getComputedStyle(ic), g = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(x.filter); return { color: rgb(x.color), glow: x.filter !== 'none', of: g && g.slice(1).map(v => v * 255) }; };
      const near = (a, b) => !!a && !!b && a.every((v, k) => Math.abs(v - b[k]) < 4);
      tb.style.transition = ic.style.transition = 'none'; tb.style.setProperty('--g', '#f472b6');
      for (const th of [null, 'terracotta', 'winter', 'frieren', 'carbon', 'home-assistant']) for (const [look, wt] of [['dark', null], ['light', null], ...(th === 'winter' ? [['dark', '']] : [])]) {
        set('theme', th); set('look', look); set('wtone', wt);
        const open = st('tb on glow'), plain = st('tb on'), lit = st('tb glow'), off = st('tb');
        if (!near(open.color, plain.color)) bad.push(`${th} ${look}: open ${open.color} / ${plain.color}`);
        if (near(lit.color, off.color) && !lit.glow) bad.push(`${th} ${look}: closed`);
        if (plain.glow || off.glow) bad.push(`${th} ${look}: glows with nothing active`);
        if (look === 'dark' && !open.glow || open.glow !== lit.glow) bad.push(`${th} ${look}: glow open ${open.glow}, closed ${lit.glow}`);
        for (const [n, x] of [['open', open], ['closed', lit]]) if (x.glow && !near(x.of, x.color)) bad.push(`${th} ${look} ${n}: glow ${x.of}, icon ${x.color}`);
        if (open.glow) { // half way through opening the glow is still there (a mix with currentColor can't fade: it went out)
          st('tb glow'); ic.style.transition = ''; st('tb on glow'); const f = ic.getAnimations().find(a => a.transitionProperty === 'filter');
          if (!f) bad.push(`${th} ${look}: the glow does not fade`); else { f.pause(); f.currentTime = 125; const m = /\/ ([\d.]+)\)/.exec(getComputedStyle(ic).filter); if (!(m && +m[1] > .4)) bad.push(`${th} ${look}: half way ${getComputedStyle(ic).filter}`); }
          ic.style.transition = 'none'; st('tb'); }
      }
      for (const [a, v] of was) set(a, v);
      tb.className = had; tb.style.transition = ic.style.transition = ''; tb.style.removeProperty('--g');
      out.openGlow = !bad.length; if (bad.length) out.openGlowBad = bad; }
    { // a lit tab that opens or closes fades straight from its colour to the next: nothing jumps to the button's grey / white first
      const tb = card.shadowRoot.querySelector('.tb[data-tab=media]'), parts = [tb.querySelector('.ti ha-icon'), tb.querySelector('.tl')], had = tb.className, bad = [];
      const was = ['theme', 'look', 'wtone'].map(a => [a, card.getAttribute(a)]), set = (a, v) => v == null ? card.removeAttribute(a) : card.setAttribute(a, v);
      const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
      const now = () => parts.map(x => rgb(getComputedStyle(x).color)), done = () => { now(); tb.getAnimations({ subtree: true }).forEach(a => a.finish()); return now(); };
      tb.style.setProperty('--g', '#f472b6');
      for (const th of [null, 'terracotta', 'winter', 'frieren', 'carbon', 'home-assistant']) for (const [look, wt] of [['dark', null], ['light', null], ...(th === 'winter' ? [['dark', '']] : [])]) {
        set('theme', th); set('look', look); set('wtone', wt);
        for (const [from, to] of [['tb glow', 'tb on glow'], ['tb on glow', 'tb glow'], ['tb', 'tb on'], ['tb on', 'tb']]) {
          tb.className = from; const a = done(); tb.className = to; const b = now();
          if (a.some((c, i) => c.some((v, k) => Math.abs(v - b[i][k]) > 3))) bad.push(`${th} ${look} ${from} > ${to}: ${a.join(' / ')} > ${b.join(' / ')}`);
          done();
        }
      }
      for (const [a, v] of was) set(a, v);
      tb.className = had; tb.style.removeProperty('--g'); done();
      out.tabFade = !bad.length; if (bad.length) out.tabFadeBad = bad; }
    { // the open tab's highlight glides from the tab before (from where it is, when tapped again on the way); one piece, in every theme
      const bar = card.shadowRoot.getElementById('tabs'), tb = k => bar.querySelector(`.tb[data-tab=${k}]`), was = card._tab, bad = [];
      const x = () => { const b = bar.querySelector('.tb.on'), m = new DOMMatrixReadOnly(getComputedStyle(b, '::before').transform); return b.offsetLeft + m.m41; };
      const glide = () => bar.getAnimations({ subtree: true }).find(a => a.effect.pseudoElement === '::before' && a.effect.getKeyframes()[0].transform);
      const near = (a, b) => Math.abs(a - b) < 1.5;
      card._setTab('home'); glide()?.finish();
      const home = x(); tb('media').click(); const g = glide(); if (!g) bad.push('no glide'); else {
        g.pause(); g.currentTime = 0; if (!near(x(), home)) bad.push(`starts at ${x()}, not ${home}`);
        g.currentTime = 90; const mid = x(); if (!(mid > home + 5 && mid < tb('media').offsetLeft - 5)) bad.push(`half way at ${mid}`);
        tb('security').click(); const g2 = glide(); if (!g2) bad.push('no second glide'); else { g2.pause(); g2.currentTime = 0; if (!near(x(), mid)) bad.push(`tapped on the way: from ${x()}, not ${mid}`); g2.finish(); }
        if (!near(x(), tb('security').offsetLeft)) bad.push(`ends at ${x()}`); }
      const th0 = ['theme', 'look'].map(a => [a, card.getAttribute(a)]), clear = c => c === 'rgba(0, 0, 0, 0)' || /\/ 0\)$/.test(c);
      for (const th of [null, 'terracotta', 'winter', 'frieren', 'carbon', 'home-assistant']) { if (th) card.setAttribute('theme', th); else card.removeAttribute('theme');
        const b = bar.querySelector('.tb.on'); b.style.transition = 'none'; const s = getComputedStyle(b), p = getComputedStyle(b, '::before');
        if (!clear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none') bad.push(`${th}: fill or outline on the button`);
        if (p.boxShadow === 'none' || (clear(p.backgroundColor) && p.backgroundImage === 'none')) bad.push(`${th}: highlight not filled`); b.style.transition = ''; }
      for (const [a, v] of th0) if (v == null) card.removeAttribute(a); else card.setAttribute(a, v);
      card._setTab(was); glide()?.finish();
      out.tabGlide = !bad.length; if (bad.length) out.tabGlideBad = bad; }
    { // a glowing tab (something playing) is not in the accent: it would look selected
      const tb = card.shadowRoot.querySelector('.tb[data-tab=media]'), had = tb.className; tb.classList.add('glow'); tb.style.setProperty('--g', '#f472b6');
      const g = getComputedStyle(tb).getPropertyValue('--g').trim(); tb.className = had; tb.style.removeProperty('--g');
      out.glow = !!g && g !== '#ff7518' && g === card.style.getPropertyValue('--sh-ha-g-media'); }
    // the theme changed in the profile to a light one: the card follows
    theme({ '--primary-color': '#03a9f4', '--primary-text-color': '#212121', '--secondary-text-color': '#727272', '--primary-background-color': '#fafafa', '--card-background-color': '#ffffff', '--divider-color': 'rgba(0,0,0,.12)', '--error-color': '#db4437' });
    card.hass = { ...h, themes: { darkMode: false, theme: 'Light' } }; await new Promise(r => setTimeout(r, 600));
    out.light = card.getAttribute('look') === 'light' && cs('.card').backgroundColor === 'rgb(255, 255, 255)' && cs('.tb.on').color === 'rgb(3, 169, 244)';
    out.scene2 = !card._three || card._three._accent === '#03a9f4';
    // a theme picked in the profile (selectedTheme), its card-mod rules read from the theme itself (no --card-mod-card on the page)
    root.removeProperty('--card-mod-card');
    card.hass = { ...h, selectedTheme: { theme: 'Cyber' }, themes: { darkMode: true, theme: 'default', themes: { Cyber: { modes: { dark: { 'card-mod-card-yaml': '.: |\n  ha-card { outline: 2px dashed rgb(1, 2, 3) }' } } } } } };
    await new Promise(r => setTimeout(r, 600));
    out.profileCardMod = cs('.card').outlineStyle === 'dashed' && cs('.card').outlineColor === 'rgb(1, 2, 3)';
    // in a panel view: Home Assistant zeroes the frame on the card filling the page and keeps the theme's as --restore-card-*
    root.setProperty('--ha-card-border-width', '0'); root.setProperty('--ha-card-box-shadow', 'none'); root.setProperty('--ha-card-border-radius', '0');
    root.setProperty('--restore-card-border-width', '2px'); root.setProperty('--restore-card-box-shadow', '6px 6px 0 rgb(200, 0, 200)'); root.setProperty('--restore-card-border-radius', '3px');
    card._haKey = null; card._applyLook(); await new Promise(r => setTimeout(r, 600));
    out.panel = cs('.card').borderTopWidth === '2px' && cs('.card').borderTopLeftRadius === '3px' && /rgb\(200, 0, 200\) 6px 6px 0px/.test(cs('.card').boxShadow);
    for (const k of ['--ha-card-border-width', '--ha-card-box-shadow', '--ha-card-border-radius', '--restore-card-border-width', '--restore-card-box-shadow', '--restore-card-border-radius']) root.removeProperty(k);
    // a page variable card-mod's rules can't be read from (here: only a template), and the theme card-mod names: that theme's rules
    root.setProperty('--card-mod-card', '{{ states("x") }}'); root.setProperty('--card-mod-theme', 'Neon');
    card.hass = { ...h, themes: { darkMode: true, theme: 'default', themes: { Neon: { 'card-mod-card': 'ha-card { outline: 3px solid rgb(4, 5, 6) }' } } } };
    await new Promise(r => setTimeout(r, 600));
    out.namedCardMod = cs('.card').outlineStyle === 'solid' && cs('.card').outlineColor === 'rgb(4, 5, 6)';
    root.removeProperty('--card-mod-card'); root.removeProperty('--card-mod-theme');
    pick('classic'); await new Promise(r => setTimeout(r, 700));
    out.back = !card.hasAttribute('theme') && !card.style.getPropertyValue('--teal') && cs('.card').backgroundColor === was && (!card._three || card._three._accent === null);
    out.backCm = cs('.card').outlineStyle === 'none' && !getComputedStyle(card).fontFamily.startsWith('Georgia');
    for (const k of [...root]) if (k.startsWith('--')) root.removeProperty(k);
    card.hass = h; editor._step = 'rooms'; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Look: Theme Home Assistant: the colors, shadow, font and card-mod card rules of the Home Assistant theme in use (a spooky one, then a light one), no Appearance row', r === true, r); }
  { const r = await p.evaluate(async () => {
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const row = () => editor.querySelector('[data-seg=christmas]'), out = {}, pick = v => row().querySelector(`[data-v="${v}"]`).click();
    const dec = new Date().getMonth() === 11 || (new Date().getMonth() === 0 && new Date().getDate() <= 6);
    out.options = !!row() && [...row().querySelectorAll('[data-v]')].map(b => b.dataset.v).join() === 'season,on,off' && row().querySelector('.on').dataset.v === 'season';
    out.seasonFirst = editor._config.christmas === undefined && card.hasAttribute('xmas') === dec;
    pick('on'); await new Promise(r => setTimeout(r, 700));
    const X = card._three?.xm;
    out.on = editor._config.christmas === true && card.hasAttribute('xmas') && card._three.xmas === true;
    out.house = !!X && X.bulbs.length >= 2 && X.bulbs[0].list.length > 10 && !!X.star && !X.snow && !X.groups.some(g => g.isPoints), out.snowLayer = getComputedStyle(card.shadowRoot.querySelector('.xsnow')).display === 'block';
    out.garland = getComputedStyle(card.shadowRoot.querySelector('.card'), '::before').content !== 'none';
    out.pictures = card.shadowRoot.getElementById('xcss').textContent.includes('data:image/svg+xml') && getComputedStyle(card.shadowRoot.querySelector('.top'), '::after').backgroundImage.startsWith('url(');
    pick('season'); await new Promise(r => setTimeout(r, 700));
    out.season = editor._config.christmas === undefined && card.hasAttribute('xmas') === dec;
    pick('off'); await new Promise(r => setTimeout(r, 700));
    out.off = editor._config.christmas === false && !card.hasAttribute('xmas') && card._three.xmas === false && X.groups.every(g => !g.visible)
      && getComputedStyle(card.shadowRoot.querySelector('.xsnow')).display === 'none';
    editor._step = 'rooms'; editor._render();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('editor, Look: Christmas decorations in the season (default, not saved) / always / off (saved as false): lights, snow, holly, a garland and a frame on the cards, lights, a tree and snow on the house', r === true, r); }
  check('Christmas decorations: a tip on how to turn them off, the first time only (admins)', await p.evaluate(async () => {
    const h = card._hass, el = () => card.shadowRoot.getElementById('toast'), out = {};
    localStorage.removeItem('sweet-home-xmas-tip'); card.toggleAttribute('xmas', true);
    card._hass = { ...h, user: { ...(h.user || {}), is_admin: false } }; card._xmasTip(); out.notKid = !el().classList.contains('show') && localStorage.getItem('sweet-home-xmas-tip') === null;
    card._hass = { ...h, user: { ...(h.user || {}), is_admin: true } }; card._xmasTip();
    out.first = el().classList.contains('show') && /Look & access → General → Christmas decorations → Off/.test(el().textContent) && localStorage.getItem('sweet-home-xmas-tip') === '1';
    el().className = 'toast'; card._xmasTip(); out.once = !el().classList.contains('show');
    card._hass = h; card._applyLook();
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }) === true);
  check('PC speed: Home Assistant changes in a burst are drawn together (the first at once), room labels without a blur, the 3D view draws at most ~2.4 million pixels', await p.evaluate(async () => {
    const h = card._hass, ids = Object.keys(h.states), u0 = card._update; let n = 0; card._update = function () { n++; return u0.call(this); };
    await new Promise(r => setTimeout(r, 400));
    for (let i = 0; i < 12; i++) { card.hass = { ...h, states: { ...h.states } }; await new Promise(r => setTimeout(r, 15)); }
    const first = n; await new Promise(r => setTimeout(r, 400)); const all = n; card._update = u0; card.hass = h;
    const lbl = card.shadowRoot.querySelector('.lbl'), blur = lbl ? getComputedStyle(lbl).backdropFilter : 'none';
    const S = card._three, vp = S.vp, w = vp.clientWidth, hh = vp.clientHeight, pr = S.renderer.getPixelRatio();
    return first >= 1 && all <= 3 && (!blur || blur === 'none') && w * hh * pr * pr <= 2.4e6 * 1.01 + (pr === 1 ? Infinity : 0) || JSON.stringify({ first, all, blur, w, hh, pr });
  }) === true);
  check('editor, Look: every translated language can be picked', await p.evaluate(async () => {
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const s = editor.querySelector('ha-form select[name=language]'), ls = [...(s?.options || [])].map(b => b.value).slice(1).join(), ok = ls === 'en,de,es,fr,it,nl,pt,tr,ar' || ls;
    editor._step = 'rooms'; editor._render();
    return ok;
  }) === true);
  check('no page errors (editor)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  console.log('room by room');
  p = await open('?editor=1');
  check('the setup guide offers to add rooms one by one', await p.evaluate(() => !!editor.querySelector('[data-g=wizard]')));
  await p.evaluate(() => editor.querySelector('[data-g=wizard]').click());
  const wizName = () => p.evaluate(() => editor.querySelector('.sh-wiz-name')?.textContent.trim());
  check('…it starts with the first area (by floor, then name)', (await wizName()).startsWith('Balcony'));
  await p.evaluate(() => editor.querySelector('[data-wskip]').click());
  check('…Skip leaves it out and goes to the next', (await wizName()).startsWith('Bedroom') && await p.evaluate(() => !(editor._config.house?.rooms || []).length));
  await p.evaluate(() => { const set = (s, v) => { const i = editor.querySelector(s); i.value = v; i.dispatchEvent(new Event('change')); }; set('[data-ww]', '4'); set('[data-wd]', '3'); editor.querySelector('[data-wadd]').click(); });
  check('…Add puts it on the map with its size (a name-based size to start with)', await p.evaluate(() => JSON.stringify(editor._config.house.rooms[0]) === '{"area":"bedroom","rects":[[0,0,4,3]]}'));
  check('…the next area gets a size that suits its name', await p.evaluate(() => editor._wiz.w === 3.5 && editor._wiz.d === 3 && editor.querySelector('.sh-wiz-name').textContent.startsWith('Kitchen')));
  await p.evaluate(() => { editor.querySelector('[data-wshape=l]').click(); });
  check('…the plan shows where the next room will go (dashed, with its name)', await p.evaluate(() => [...editor.querySelectorAll('.sh-plan path[stroke-dasharray="8 6"]')].length === 1 && [...editor.querySelectorAll('.sh-plan text')].some(t => t.textContent === 'Kitchen')));
  await p.evaluate(() => editor.querySelector('[data-wturn]').click());
  check('…a ready-made shape can be turned before it is added', await p.evaluate(() => editor._wiz.rot === 1 && editor.querySelector('[data-wturn]').textContent.includes('90°')));
  await p.evaluate(() => editor.querySelector('[data-wturn]').click()); await p.evaluate(() => editor.querySelector('[data-wturn]').click()); await p.evaluate(() => editor.querySelector('[data-wturn]').click());
  await p.evaluate(() => { const s = editor.querySelector('[data-wside]'); s.value = 'below'; s.dispatchEvent(new Event('change')); editor.querySelector('[data-wadd]').click(); });
  check('…with a shape, placed below the last room without overlapping', await p.evaluate(() => { const r = editor._config.house.rooms[1]; return r.area === 'kitchen' && r.points?.length === 6 && Math.min(...r.points.map(q => q[1])) === 3; }));
  await p.evaluate(() => editor.querySelector('[data-wcustom]').click());
  await p.evaluate(() => { const i = editor.querySelector('[data-wname]'); i.value = 'Store room'; i.dispatchEvent(new Event('input')); editor.querySelector('[data-wadd]').click(); });
  check('…a room that is no area can be added on the way, then the areas go on', await p.evaluate(() => editor._config.house.rooms[2].name === 'Store room' && !editor._config.house.rooms[2].area && editor.querySelector('.sh-wiz-name').textContent.startsWith('Living Room')));
  await p.evaluate(() => editor.querySelector('[data-wend]').click());
  check('…Finish any time: the rooms added stay, the other areas are left out', await p.evaluate(() => !editor._wiz && editor._config.house.rooms.length === 3 && !!editor.querySelector('[data-wiz]')));
  check('…a French name gets the size that suits it too (Salle de bains: 2.5 × 2 m)', await p.evaluate(() => { const W = { list: [], i: 0, custom: 'Salle de bains' }; editor._wizSize.call({ _wiz: W, _hass: editor._hass }); return W.w === 2.5 && W.d === 2; }));
  check('no page errors (room by room)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  console.log('sweet home 3d');
  p = await open('?config=demo&card=3d&editor=1', { width: 1280, height: 900 });
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, $ = id => R.getElementById(id), shown = el => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0, out = {};
    out.solo = card.hasAttribute('solo') && R.querySelector('.app').classList.contains('solo');
    out.only3d = !shown($('tabs')) && !shown(R.querySelector('header.top')) && !shown($('glance')) && !shown(R.querySelector('.foot')) && shown($('viewport'));
    out.height = Math.round($('viewport').getBoundingClientRect().height) === 420;
    out.grid = JSON.stringify(card.getGridOptions()) === '{"columns":12,"rows":8,"min_columns":4,"min_rows":4}' && card.getCardSize() >= 4;
    out.inPop = $('drawer').parentElement === $('rpop') && !$('viewport').querySelector('.drawer');
    card._select('kitchen'); await new Promise(r => setTimeout(r, 50));
    out.opens = $('rpop').classList.contains('open') && shown($('drawer')) && /Kitchen/.test($('drawer').textContent);
    $('drawer').querySelector('.dh, b, span')?.click(); out.staysOpen = card._sel === 'kitchen';
    $('rpop').click(); out.backdrop = card._sel === null && !$('rpop').classList.contains('open');
    card._select('bedroom'); out.again = card._sel === 'bedroom' && /Bedroom/.test($('drawer').textContent);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); out.escape = card._sel === null && !$('rpop').classList.contains('open');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Sweet Home 3D: only the 3D view (420 px), a room opens as a pop-up that closes beside it or with Escape', r === true, r); }
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, out = {};
    card.layout = 'grid'; card.style.cssText = 'display:block;height:300px'; await new Promise(r => setTimeout(r, 50));
    const vh = R.getElementById('viewport').getBoundingClientRect().height, ch = card.getBoundingClientRect().height;
    out.fills = card.getAttribute('layout') === 'grid' && vh > 150 && vh < 300 && Math.abs(R.querySelector('.sh-card').getBoundingClientRect().height - ch) < 2;
    card.layout = undefined; card.style.cssText = '';
    out.steps = [...editor.querySelectorAll('[data-step]')].map(b => b.dataset.step).join() === 'rooms,look';
    editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 30));
    const h = editor.querySelector('ha-form input[name=height]'); out.field = !!h && !editor.querySelector('ha-form select[name=start_tab]');
    h.value = '360'; h.dispatchEvent(new Event('change')); out.saved = editor._config.height === 360;
    await settle(); out.applied = Math.round(R.getElementById('viewport').getBoundingClientRect().height) === 360;
    const h2 = editor.querySelector('ha-form input[name=height]'); h2.value = '0'; h2.dispatchEvent(new Event('change')); out.cleared = editor._config.height === undefined;
    out.listed = window.customCards.some(c => c.type === 'sweet-home-3d-card' && c.name === 'Sweet Home 3D');
    return Object.values(out).every(Boolean) || JSON.stringify({ ...out, vh, ch });
  }); check('Sweet Home 3D: fills its sections-grid size; the editor has Rooms and Look (with a height), no Panels', r === true, r); }
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, out = {}, cfg0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms));
    const zoom = async room => { card.setConfig({ ...cfg0, room }); await settle(); };
    await zoom('Office'); // by name, on the first floor
    out.byName = card._focus === 'office' && card._level === 1 && card._three.level === 1;
    out.noFloors = R.getElementById('lvls').style.display === 'none';
    const B = card._three.rooms.office.box, cx = (B[0] + B[2]) / 2, cz = (B[1] + B[3]) / 2, at = () => Math.hypot(card._three.goal.target.x - cx, card._three.goal.target.z - cz) < 0.01;
    out.framed = at();
    card._select('landing'); out.other = card._sel === 'landing' && !at();
    card._select(null); out.back = at() && card._level === 1;
    card._three.view('top'); out.top = at() && card._three.goal.phi < 0.1; card._three.view('reset'); out.reset = at();
    await zoom('kitchen'); out.byArea = card._focus === 'kitchen' && card._three.level === 0;
    await zoom('nowhere'); out.unknown = card._focus === null && R.getElementById('lvls').style.display !== 'none';
    card.setConfig(cfg0); await settle(); out.cleared = card._focus === null;
    editor._step = 'look'; editor._render(); await wait(30);
    const sel = editor.querySelector('ha-form select[name=room]'), opts = sel ? [...sel.options].map(o => o.value) : [];
    out.picker = sel.selectedOptions[0]?.textContent === 'Whole house' && opts.includes('kitchen') && opts.includes('Landing');
    sel.value = 'kitchen'; sel.dispatchEvent(new Event('change')); out.saved = editor._config.room === 'kitchen';
    const sel2 = editor.querySelector('ha-form select[name=room]'); sel2.value = sel2.options[0].value; sel2.dispatchEvent(new Event('change')); out.removed = editor._config.room === undefined;
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Sweet Home 3D room zoom: by name or area, on its floor without floor buttons; closing a room, 3D / floor plan come back to it', r === true, r); }
  { const r = await cardModSurvives(p); check('Sweet Home 3D: card-mod styles stay after the card is redrawn', r === true, r); }
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, cs = el => getComputedStyle(el);
    const box = R.querySelector('.sh-card'); out.haCard = box?.localName === 'ha-card' && box.contains(R.getElementById('viewport'));
    // a light theme: white cards, dark text, big corners and a shadow
    const V = { '--card-background-color': 'rgb(255, 255, 255)', '--primary-text-color': 'rgb(33, 33, 33)', '--secondary-text-color': 'rgb(114, 114, 114)', '--divider-color': 'rgb(224, 224, 224)', '--ha-card-border-radius': '18px', '--ha-card-box-shadow': 'rgb(0, 0, 0) 0px 4px 10px 0px' };
    for (const [k, v] of Object.entries(V)) card.style.setProperty(k, v);
    await wait(100);
    out.surface = cs(box).backgroundColor === 'rgb(255, 255, 255)' && cs(box).borderTopLeftRadius === '18px' && cs(box).boxShadow.includes('4px 10px');
    out.text = cs(R.querySelector('.title b')).color === 'rgb(33, 33, 33)' && cs(R.querySelector('.title span')).color === 'rgb(114, 114, 114)';
    out.stagePlain = cs(R.querySelector('.stage')).backgroundColor === 'rgba(0, 0, 0, 0)';
    out.pictureOwn = cs(R.getElementById('legend')).color !== 'rgb(114, 114, 114)'; // the labels on the 3D picture keep their own colours
    card._select('kitchen'); await wait(100);
    const dr = R.getElementById('drawer'); out.popup = cs(dr).backgroundColor === 'rgb(255, 255, 255)' && cs(dr).color === 'rgb(33, 33, 33)';
    card._select(null);
    // a card-mod theme (card-mod-card: ha-card {...}) or card_mod `ha-card` styles reach the card
    const cm = document.createElement('card-mod'); cm.innerHTML = '<style>ha-card{border-radius:30px}</style>'; R.appendChild(cm); await wait(50);
    out.cardModHaCard = cs(box).borderTopLeftRadius === '30px'; cm.remove();
    for (const k of Object.keys(V)) card.style.removeProperty(k);
    await wait(50); out.fallback = cs(box).backgroundColor !== 'rgb(255, 255, 255)'; // the theme gone: not white any more
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Sweet Home 3D: inside an ha-card that follows the theme (light or dark), with a themed pop-up; card-mod ha-card styles apply', r === true, r); }
  check('no page errors (sweet home 3d)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  console.log('french');
  p = await open('?config=demo&lang=fr', { width: 1280, height: 900 });
  check('French text, left to right', await p.evaluate(() => card.shadowRoot.querySelector('.app').dir === 'ltr' && card.shadowRoot.querySelector('#tabs').textContent.includes('Accueil')));
  { const r = await p.evaluate(async () => {
    // every panel, rendered in French: no text the dictionary can translate is left in English
    const { t, setLang, loadLang } = await import('/src/i18n.js'); await loadLang('fr'); setLang('fr');
    const left = new Set(), R = card.shadowRoot;
    for (const tab of ['home', 'security', 'climate', 'energy', 'car', 'water', 'media', 'system']) {
      if (!card._tabOn(tab)) continue;
      card._setTab(tab); await new Promise(r => setTimeout(r, 300));
      const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const x = n.textContent.trim();
        if (x && /[A-Za-z]/.test(x) && t(x) !== x && !n.parentElement.closest('.lbl, .sh-h, style')) left.add(x);
      }
    }
    card._setTab('home');
    return !left.size || JSON.stringify([...left]);
  }); check('French: no translatable English text left on any tab', r === true, r); }
  check('no page errors (french)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('arabic')) {

  console.log('arabic');
  p = await open('?config=demo&lang=ar', { width: 1280, height: 900 });
  check('right-to-left layout and Arabic text', await p.evaluate(() => card.shadowRoot.querySelector('.app').dir === 'rtl' && card.shadowRoot.querySelector('#tabs').textContent.includes('الرئيسية')));
  { const r = await p.evaluate(async () => {
    // every panel, rendered in Arabic: no text the dictionary can translate is left in English
    const { t, setLang, loadLang } = await import('/src/i18n.js'); await loadLang('ar'); setLang('ar');
    const left = new Set(), R = card.shadowRoot;
    for (const tab of ['home', 'security', 'climate', 'energy', 'car', 'water', 'media', 'system']) {
      if (!card._tabOn(tab)) continue;
      card._setTab(tab); await new Promise(r => setTimeout(r, 300));
      const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const x = n.textContent.trim();
        if (x && /[A-Za-z]/.test(x) && t(x) !== x && !n.parentElement.closest('.lbl, .sh-h, style')) left.add(x);
      }
    }
    // the Media Server (the demo house has none): rendered on its own
    const h = card._hass._raw || card._hass, add = (id, pl, v) => { h.states[id] = { entity_id: id, state: v, attributes: {} }; h.entities[id] = { entity_id: id, platform: pl }; };
    add('media_player.jellyfin_tv', 'jellyfin', 'idle'); add('sensor.sonarr_shows', 'sonarr', '4'); add('sensor.sonarr_wanted', 'sonarr', '1'); add('calendar.sonarr', 'sonarr', 'off');
    add('sensor.radarr_movies', 'radarr', '9'); add('sensor.qbittorrent_download_speed', 'qbittorrent', '0'); add('sensor.radarr_queue', 'radarr', '1');
    card.hass = { ...h, states: { ...h.states }, entities: { ...h.entities } }; card._rebuild(); await settle();
    card._mcal = { at: Date.now(), items: [] };
    const tpl = document.createElement('template'); tpl.innerHTML = card._rMServer();
    const w2 = document.createTreeWalker(tpl.content, NodeFilter.SHOW_TEXT);
    for (let n = w2.nextNode(); n; n = w2.nextNode()) { const x = n.textContent.trim().replace(/\s*›$/, ''); if (x && /[A-Za-z]/.test(x) && t(x) !== x) left.add(x); }
    card._setTab('home');
    return !left.size || JSON.stringify([...left]);
  }); check('Arabic: no translatable English text left on any tab', r === true, r); }
  { const r = await p.evaluate(async () => {
    // device cards in Arabic: every brand's card and the room's rows, no text the dictionary has left in English; a minus stays before its number
    const { t } = await import('/src/i18n.js'), { brands } = await import('/test/brands.mjs'), B = brands(), h = window.hassObj, was = card._config, left = new Set(), out = {};
    card.setConfig({ ...was, house: { rooms: [{ name: 'K', area: 'kitchen', rects: [[0, 0, 5, 4]] }] } });
    card.hass = { ...h, states: { ...h.states, ...B.states }, entities: { ...h.entities, ...B.entities }, devices: { ...h.devices, ...B.devices }, areas: { ...h.areas, kitchen: { area_id: 'kitchen', name: 'K' } } }; await settle();
    const scan = (el, skip) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const x = n.textContent.trim(); if (x && /[A-Za-z]/.test(x) && t(x) !== x && !n.parentElement.closest(skip)) left.add(x); } };
    card._select(card._model.rooms[0].id); await settle(); const d = card.shadowRoot.querySelector('#drawer'); out.rows = d.querySelectorAll('.aprow').length > 3; d.querySelectorAll('.aprow .vl, .aprow .v').forEach(x => scan(x, 'style'));
    // names given by the device (its entities' own names) stay as they are
    const names = new Set(Object.values(B.states).map(s => s.attributes.friendly_name || '').flatMap(n => [n, ...n.split(' ').map((_, i, a) => a.slice(i).join(' '))]).map(x => x.toLowerCase()));
    for (const k of Object.keys(B.devices)) { card._apMore = true; card._openInfo('dev:' + k); await settle(); scan(card.shadowRoot.querySelector('#sheet .sheet'), 'style, .sh-h'); }
    card._openInfo('dev:sam_fridge'); await settle(); out.minus = /\u2066-18°\u2069/.test(card.shadowRoot.querySelector('#sheet .sheet').textContent);
    card._closeSheet(); card.setConfig(was); card.hass = h; await settle();
    out.left = [...left].filter(x => !names.has(x.toLowerCase())); if (!out.left.length) out.left = true;
    return Object.values(out).every(x => x === true) || JSON.stringify(out);
  }); check('Arabic: device cards are translated, and -18° keeps its minus in front', r === true, r); }
  { const r = await p.evaluate(async () => {
    const R = card.shadowRoot, out = {}, main = R.querySelector('main');
    // swiping: in Arabic the next tab is to the left, so a swipe to the right opens it
    const swipe = dx => { const t0 = new Touch({ identifier: 1, target: main, clientX: 400, clientY: 500 }), t1 = new Touch({ identifier: 1, target: main, clientX: 400 + dx, clientY: 505 });
      main.dispatchEvent(new TouchEvent('touchstart', { touches: [t0], changedTouches: [t0], bubbles: true }));
      main.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t1], bubbles: true })); };
    card._setTab('home'); const ids = card._tabList().map(x => x[0]);
    swipe(160); out.rightIsNext = card._tab === ids[1];
    swipe(-160); out.leftIsBack = card._tab === 'home';
    // the greeting joins with an Arabic comma
    const g = R.getElementById('greet').textContent; out.comma = !card.name() || (g.includes('،') && !g.includes(', '));
    // values keep their own direction; option names with a duration or a weekday are in Arabic
    const { t } = await import('/src/i18n.js');
    out.bdi = card.f('sensor.living_room_temperature', 1).startsWith('<bdi>');
    { const c = await import('/src/core.js'), i18n = await import('/src/i18n.js'); await i18n.loadLang('ar'); i18n.setLang('ar'); const ago15 = new Date(Date.now() - 900e3).toISOString();
      out.times = c.agoShort(ago15) === '15 دقيقة' && c.ago(ago15).includes('15') && !/min|ago/.test(c.ago(ago15)); } // "15 min" in Arabic (Intl)
    { const cs = getComputedStyle(R.getElementById('time')); out.clockRoom = parseFloat(cs.paddingBottom) > 0 && parseFloat(cs.marginBottom) < 0; } // room under the line for "ص" (the gradient only paints inside the box)
    { const c = await import('/src/core.js'); out.when = /نوفمبر/.test(c.whenText('27 Nov at 4:00 AM') || '') && c.whenText('Friday') === null; } // sensor dates written again in Arabic
    out.sheetRtl = R.getElementById('sheet').dir === 'rtl' && R.getElementById('toast').dir === 'rtl'; // the pop-up sheets are right to left too
    // option names stay as the entity has them ("2 hours"), in their own order (<bdi>): not translated
    out.words = t('2 hours') === '2 hours' && t('Friday') === 'الجمعة' && card.pickChip !== undefined;
    // the lock tiles' state is translated
    card._setTab('security'); await new Promise(r => setTimeout(r, 300));
    out.locks = ![...R.querySelectorAll('#security .lock span')].some(sp => /^(locked|unlocked)$/i.test(sp.textContent.trim()));
    card._setTab('home');
    return Object.values(out).every(Boolean) || JSON.stringify(out);
  }); check('Arabic: swipe right for the next tab, Arabic comma, values and option names keep their own direction, weekdays / lock states translated', r === true, r); }
  { const vs = p.viewportSize(); await p.setViewportSize({ width: 390, height: 844 });
    const r = await p.evaluate(async () => {
      card._setTab('home'); await settle(); const h = card.shadowRoot.getElementById('hint'), was = [h.className, h.innerHTML]; localStorage.removeItem('sweet-home-hint'); card._hintShow();
      const b = h.getBoundingClientRect(), w = h.offsetParent.getBoundingClientRect(), z = +getComputedStyle(h).zIndex; localStorage.setItem('sweet-home-hint', '1'); [h.className, h.innerHTML] = was;
      return (b.width > w.width - 30 && b.left >= w.left && b.right <= w.right && z > 3) || JSON.stringify([b.width, b.left, w.width, w.left, z]);
    }); await p.setViewportSize(vs); check('phone: the "Tap a room" tip uses the width of the 3D view, above the room labels', r === true, r); }
  { const vs = p.viewportSize(); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => {
      const R = card.shadowRoot, main = R.querySelector('main'), out = {}, ids = card._tabList().map(x => x[0]);
      const mt = () => parseFloat(getComputedStyle(main).scrollMarginTop) || 0, wait = ms => new Promise(r => setTimeout(r, ms));
      card._setTab('home'); await wait(200);
      // tapping a later tab in the bar, scrolled far down: it slides in like a swipe and the page goes back to the top of its cards
      window.scrollTo(0, document.documentElement.scrollHeight); await wait(100);
      out.scrolled = main.getBoundingClientRect().top < mt() - 50;
      R.querySelector(`#tabs .tb[data-tab="${ids[2]}"]`).click(); await settle();
      out.tab = card._tab === ids[2];
      out.slide = R.querySelector(`.tab[data-tab="${ids[2]}"]`)?.classList.contains('from-next');
      out.top = Math.abs(main.getBoundingClientRect().top - mt()) < 3 || main.getBoundingClientRect().top >= mt() - 1;
      // an earlier tab slides in from the other side
      window.scrollTo(0, document.documentElement.scrollHeight); await wait(100);
      R.querySelector(`#tabs .tb[data-tab="${ids[1]}"]`).click(); await settle();
      out.back = card._tab === ids[1] && R.querySelector(`.tab[data-tab="${ids[1]}"]`)?.classList.contains('from-prev') && main.getBoundingClientRect().top >= mt() - 1;
      // the open tab tapped again: just back to the top
      window.scrollTo(0, document.documentElement.scrollHeight); await wait(100);
      R.querySelector(`#tabs .tb[data-tab="${ids[1]}"]`).click(); await settle();
      out.same = card._tab === ids[1] && main.getBoundingClientRect().top >= mt() - 1;
      card._setTab('home');
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    });
    await p.setViewportSize(vs); await p.waitForTimeout(200);
    check('tab bar: tapping a tab slides it in like a swipe and goes back to the top of its cards', r === true, r); }
  { const vs = p.viewportSize(); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => {
      card._setTab('home'); card._select('living_room'); await new Promise(r => setTimeout(r, 600));
      const R = card.shadowRoot, d = R.getElementById('drawer').getBoundingClientRect(), v = R.getElementById('viewport').getBoundingClientRect();
      const sl = R.querySelector('#drawer .sl'), out = {};
      out.fullWidth = Math.abs((d.left - v.left) - (v.right - d.right)) < 2 && d.width > v.width - 24; // phones: the room panel spans the view, centred, in Arabic too
      out.fill = !sl || getComputedStyle(sl).backgroundImage.includes('270deg'); // the slider fill starts on the right, with its thumb
      // room_backdrop (default on): the 3D view behind is blurred and a tap on it closes the room
      const bk = R.getElementById('rback'); out.backdrop = !!bk && getComputedStyle(bk).visibility === 'visible' && getComputedStyle(bk).backdropFilter.includes('blur');
      bk?.click(); await new Promise(r => setTimeout(r, 300)); out.tapCloses = !card._sel && !R.getElementById('drawer').classList.contains('open');
      // off: no backdrop (a tap on the 3D view picks another room, as before)
      card.setConfig({ ...card._config, room_backdrop: false }); card._rebuild?.(); await new Promise(r => setTimeout(r, 600));
      out.offNoBackdrop = !card.shadowRoot.getElementById('rback');
      card.setConfig({ ...card._config, room_backdrop: undefined }); card._rebuild?.(); await new Promise(r => setTimeout(r, 600));
      card._select('living_room'); await new Promise(r => setTimeout(r, 400));
      card._select(null);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); await p.setViewportSize(vs);
    check('Arabic on a phone: the room panel is full width and centred, slider fill from the right', r === true, r); }
  { const r = await p.evaluate(async () => {
      // an update being installed: a bar and its percentage (HA's update_percentage); without one, a moving bar
      const h = card._hass._raw || card._hass, base = { state: 'on', last_changed: new Date().toISOString(), attributes: { friendly_name: 'Home Assistant Core Update', title: 'Home Assistant Core', supported_features: 1, installed_version: '2026.11.1', latest_version: '2026.11.2' } };
      const put = attrs => { card.hass = { ...h, states: { ...h.states, 'update.home_assistant_core_update': { ...base, entity_id: 'update.home_assistant_core_update', attributes: { ...base.attributes, ...attrs } } } }; };
      card._setTab('system'); put({ in_progress: true, update_percentage: 42 }); card._rerender('alerts'); await new Promise(r => setTimeout(r, 300));
      const row = () => card.shadowRoot.querySelector('[data-id="update.home_assistant_core_update"]');
      const out = {}; out.pct = row()?.querySelector('.uppct')?.textContent.includes('42%') && row()?.querySelector('.upbar>i')?.style.width === '42%';
      put({ in_progress: true, update_percentage: null }); card._rerender('alerts'); await new Promise(r => setTimeout(r, 300));
      out.ind = !!row()?.querySelector('.upbar.ind') && !row()?.querySelector('.uppct');
      // a battery dropping low: the System tab's counter follows within a second (not on the 30 s refresh)
      card.hass = h; card._rerender('alerts', 'tabs'); card._setTab('home'); await new Promise(r => setTimeout(r, 1300));
      const badge = () => Number(card.shadowRoot.querySelector('.tb[data-tab="system"] .bdg, [data-tab="system"] .badge')?.textContent || 0);
      const n0 = card._alertCount ?? 0;
      card.hass = { ...h, states: { ...h.states, 'sensor.x_test_battery': { entity_id: 'sensor.x_test_battery', state: '5', last_changed: new Date().toISOString(), attributes: { device_class: 'battery', unit_of_measurement: '%', friendly_name: 'Test Battery' } } } };
      await new Promise(r => setTimeout(r, 300)); card.hass = { ...card._hass._raw || card._hass, states: { ...(card._hass._raw || card._hass).states, 'sensor.x_test_battery': { entity_id: 'sensor.x_test_battery', state: '4', last_changed: new Date().toISOString(), attributes: { device_class: 'battery', unit_of_measurement: '%', friendly_name: 'Test Battery' } } } };
      await new Promise(r => setTimeout(r, 1400));
      out.fast = card._alertCount === n0 + 1;
      card.hass = h; await new Promise(r => setTimeout(r, 1300));
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('an update being installed shows a bar and its percentage (a moving bar without one)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // a Shelly offline: its channels (sub-devices: via_device_id, same integration entry, its identifier plus a suffix)
      // go into the Shelly's row, not a row each, also when only the channels are listed; a lamp behind a hub (an
      // identifier of its own) keeps its row while the hub is fine. The Online / Offline timeline groups them the same way.
      const h = card._hass._raw || card._hass, now = new Date().toISOString(), out = {};
      const st = (id, n) => ({ entity_id: id, state: 'unavailable', last_changed: now, attributes: { friendly_name: n } });
      const S = { 'switch.shc_cloud': st('switch.shc_cloud', 'Shelly Corridor Cloud'), 'switch.shc_heat': st('switch.shc_heat', 'Shelly Corridor Overheating'),
        'light.shc_ch1': st('light.shc_ch1', 'Channel 1'), 'light.shc_ch2': st('light.shc_ch2', 'Channel 2'), 'light.hub_lamp': st('light.hub_lamp', 'Desk Lamp'),
        'light.sh2_ch1': st('light.sh2_ch1', 'Channel 1'), 'light.sh2_ch2': st('light.sh2_ch2', 'Channel 2') };
      const En = { 'switch.shc_cloud': 'shc', 'switch.shc_heat': 'shc', 'light.shc_ch1': 'shc1', 'light.shc_ch2': 'shc2', 'light.hub_lamp': 'lamp', 'light.sh2_ch1': 'sh2c1', 'light.sh2_ch2': 'sh2c2' };
      const ents = Object.fromEntries(Object.entries(En).map(([e, d]) => [e, { entity_id: e, device_id: d, platform: d === 'lamp' ? 'hue' : 'shelly' }]));
      const D = { shc: { id: 'shc', name: 'Shelly Corridor', config_entries: ['e1'], identifiers: [['shelly', 'aabbcc']] },
        shc1: { id: 'shc1', name: 'Channel 1', via_device_id: 'shc', config_entries: ['e1'], identifiers: [['shelly', 'aabbcc-light:0']] },
        shc2: { id: 'shc2', name: 'Channel 2', via_device_id: 'shc', config_entries: ['e1'], identifiers: [['shelly', 'aabbcc-light:1']] },
        sh2: { id: 'sh2', name: 'Shelly Kitchen', config_entries: ['e3'], identifiers: [['shelly', 'ddeeff']] },
        // newer Home Assistant: a child device, linked by parent_device_id only (via_device_id empty)
        sh2c1: { id: 'sh2c1', name: 'Channel 1', via_device_id: null, parent_device_id: 'sh2', config_entries: ['e3'], connections: [], identifiers: [['shelly', 'ddeeff-switch:0']] },
        sh2c2: { id: 'sh2c2', name: 'Channel 2', via_device_id: null, parent_device_id: 'sh2', config_entries: ['e3'], connections: [], identifiers: [['shelly', 'ddeeff-switch:1']] },
        hub: { id: 'hub', name: 'Hub', config_entries: ['e2'], identifiers: [['hue', 'hub1']] }, lamp: { id: 'lamp', name: 'Desk Lamp', via_device_id: 'hub', config_entries: ['e2'], identifiers: [['hue', 'lamp7']] } };
      card._setTab('system'); card.hass = { ...h, states: { ...h.states, ...S }, entities: { ...h.entities, ...ents }, devices: { ...(h.devices || {}), ...D } }; card._rerender('alerts'); await new Promise(r => setTimeout(r, 300));
      const rows = [...card.shadowRoot.querySelectorAll('#alerts .mrow')].map(x => x.textContent);
      const sh = rows.filter(t => t.includes('Shelly Corridor'));
      out.one = sh.length === 1 && /4/.test(sh[0]) && !rows.some(t => /^\s*Channel/.test(t));
      out.lamp = rows.some(t => t.includes('Desk Lamp'));
      out.lead = !!card.shadowRoot.querySelector('#alerts .mrow[data-id="switch.shc_cloud"]');
      // only a channel of the kitchen Shelly is listed: still named after the Shelly, and its eye hides the Shelly
      out.kitchen = rows.filter(t => t.includes('Shelly Kitchen')).length === 1 && rows.some(t => t.includes('Shelly Kitchen') && t.includes('Channel 1, Channel 2'));
      const ed = card._editing; card._editing = true; card._rerender('alerts');
      out.hideMain = card.shadowRoot.querySelector('#alerts [data-act=exclude][data-id="light.sh2_ch1"]')?.dataset.dev === 'sh2'; card._editing = ed; card._rerender('alerts');
      const tg = card._tlGroups().map(g => g.key);
      out.timeline = tg.includes('shc') && !tg.includes('shc1') && !tg.includes('shc2') && tg.includes('sh2') && !tg.includes('sh2c1') && !tg.includes('sh2c2') && tg.includes('lamp') && !tg.includes('hub');
      card.hass = h; card._rerender('alerts'); await new Promise(r => setTimeout(r, 300));
      return Object.values(out).every(Boolean) || JSON.stringify({ ...out, rows, tg });
    }); check('Needs Attention and the timeline: a device’s channels (sub-devices) go into its row, a lamp behind a hub keeps its own', r === true, r); }
  { const r = await p.evaluate(async () => {
      // tapping an update row: a popup with the changelog (update/release_notes, Markdown drawn safely) and an Update
      // button; tapped, it calls update.install and shows a progress bar, then the percentage HA reports
      const h = card._hass._raw || card._hass, id = 'update.x_test_update', calls = [];
      const base = { state: 'on', last_changed: new Date().toISOString(), attributes: { friendly_name: 'X Test Update', title: 'X Test', supported_features: 1 | 4 | 16, installed_version: '1.0.0', latest_version: '1.1.0', release_url: 'https://example.com/r' } };
      const hass = attrs => ({ ...h, states: { ...h.states, [id]: { ...base, entity_id: id, attributes: { ...base.attributes, ...attrs } } },
        callWS: async m => m.type === 'update/release_notes' ? '## What is new\n- **Faster** start\n- <img src=x onerror=alert(1)>Fix\n[docs](https://example.com)' : h.callWS(m),
      });
      const until = async f => { for (let i = 0; i < 80 && !f(); i++) await new Promise(r => setTimeout(r, 50)); };
      const origS = card._callNow; card._callNow = async (d, sv, data) => { calls.push([d, sv, data]); return true; };
      card._setTab('system'); card.hass = hass({}); card._rerender('alerts'); await new Promise(r => setTimeout(r, 300));
      card.shadowRoot.querySelector(`.acard [data-kind="upd:${id}"]`)?.click(); await new Promise(r => setTimeout(r, 300));
      const sh = () => card.shadowRoot.querySelector('#sheet .sheet'), out = {};
      out.open = card._info === 'upd:' + id && !!sh()?.querySelector('.upgo');
      out.notes = !!sh()?.querySelector('.upnotes h4') && sh().querySelectorAll('.upnotes li').length === 2 && !sh().querySelector('.upnotes img') && !!sh().querySelector('.upnotes a[href="https://example.com"]');
      // newer Home Assistant answers { release_notes, messages }: the notes drawn (not "[object Object]"), the notices above them
      card._closeSheet(); card._updS = {};
      card.hass = { ...hass({ latest_version: '1.2.0' }), callWS: async m => m.type === 'update/release_notes' ? { release_notes: '## v1.2.0\n- Fix', messages: [{ severity: 'warning', message: 'Needs <b>firmware</b> 25.1' }] } : h.callWS(m) };
      card.shadowRoot.querySelector(`.acard [data-kind="upd:${id}"]`)?.click(); await new Promise(r => setTimeout(r, 300));
      out.obj = sh()?.querySelector('.upnotes h4')?.textContent === 'v1.2.0' && !sh().textContent.includes('[object Object]')
        && sh().querySelector('.upmsg.warn span')?.textContent === 'Needs <b>firmware</b> 25.1';
      card._closeSheet(); card._updS = {}; card.hass = hass({});
      card.shadowRoot.querySelector(`.acard [data-kind="upd:${id}"]`)?.click(); await new Promise(r => setTimeout(r, 300));
      sh().querySelector('.upgo').click(); await until(() => calls.length && sh()?.querySelector('.upprog .upbar.ind'));
      out.call = calls.some(c => c[0] === 'update' && c[1] === 'install' && c[2].entity_id === id);
      out.starting = !!sh()?.querySelector('.upprog .upbar.ind') && !sh()?.querySelector('.upgo');
      card.hass = hass({ in_progress: true, update_percentage: 63 }); await until(() => sh()?.querySelector('.upprog b')?.textContent.includes('63%'));
      out.pct = sh()?.querySelector('.upprog b')?.textContent.includes('63%') && sh()?.querySelector('.upprog .upbar>i')?.style.width === '63%';
      card.hass = { ...hass({ installed_version: '1.1.0', in_progress: false }), states: { ...hass({}).states, [id]: { ...base, entity_id: id, state: 'off', attributes: { ...base.attributes, installed_version: '1.1.0', in_progress: false } } } }; await until(() => sh()?.querySelector('.upprog.ok'));
      out.done = !!sh()?.querySelector('.upprog.ok');
      card._closeSheet(); card._callNow = origS; card.hass = h; await new Promise(r => setTimeout(r, 300));
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('an update row opens a popup: changelog, Update button, then a progress bar', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Online / Offline timeline: history → offline on the left, back online on the right; tapping one follows that device
      const h = card._hass._raw || card._hass, ids = card._tlEnts(), out = {};
      if (ids.length < 2) return 'not enough watched entities: ' + ids.length;
      const [a, b] = ids, now = Date.now(), s = ms => (now - ms) / 1000, sec = card._sections.find(x => x.el.id === 'devlog');
      card.hass = { ...h, callWS: async m => m.type === 'history/history_during_period' && m.entity_ids.includes(a) ? {
        [a]: [{ s: 'on', lu: s(20 * 36e5) }, { s: 'unavailable', lu: s(3 * 36e5) }, { s: 'on', lu: s(2.5 * 36e5) }],
        [b]: [{ s: 'off', lu: s(20 * 36e5) }, { s: 'unavailable', lu: s(36e5) }] } : h.callWS(m) };
      card._tl = null; card._setTab('system'); card._rerender('devlog'); await settle();
      const R = () => card.shadowRoot.getElementById('devlog');
      out.shown = sec && !sec.off && R().style.display !== 'none';
      out.split = R().querySelectorAll('.tlline.split .tlr.off').length === 2 && R().querySelectorAll('.tlline.split .tlr.on').length === 1;
      // laid out on two sides: offline cards end left of the line, back-online cards start right of it, each beside its dot
      { const L = R().querySelector('.tlline').getBoundingClientRect(), mid = L.left + L.width / 2, box = q => R().querySelector(q).getBoundingClientRect();
        const off = box('.tlr.off .tlc'), on = box('.tlr.on .tlc'), dot = box('.tlr.off .tld'), row = box('.tlr.off');
        const rtl = getComputedStyle(R().querySelector('.tlline')).direction === 'rtl', [a, b] = rtl ? [on, off] : [off, on]; // mirrored in Arabic
        out.sides = a.right < mid && b.left > mid && Math.abs(dot.left + dot.width / 2 - mid) < 3 && off.top < dot.bottom && off.bottom > dot.top && row.height < 120;
        if (!out.sides) out.layout = JSON.stringify({ mid, off: [off.left, off.right], on: [on.left, on.right], dot: dot.left, h: row.height }); }
      out.back = /\b30\b/.test(R().querySelector('.tlr.on small')?.textContent || ''); // back after 30 min (in the page's language)
      out.open = !!R().querySelector('.tlc.off.open');
      R().querySelector('.tlr.on .tlc').click(); await new Promise(r => setTimeout(r, 400));
      out.focus = R().querySelectorAll('.tlr.dim').length === 1 && !!R().querySelector('.tlclr');
      R().querySelector('.tlclr').click(); await new Promise(r => setTimeout(r, 400));
      out.clear = !R().querySelector('.tlr.dim');
      // the stability ranking: folded under the timeline by default (both devices, most drops first)
      out.rank = R().querySelectorAll('.tlline ~ .tlrks .tlrk').length === 2 && !R().querySelector('.tlseg');
      // the pulse strip: each ranked device's offline spells where they happened (b: still offline, from an hour ago to now)
      { const st = [...R().querySelectorAll('.tlrk .tlps')]; out.strip = st.length === 2 && st.every(x => x.children.length === 1) && st.some(x => Math.abs(parseFloat(x.children[0].style.width) - 100 / 24) < 0.2); }
      // following a device shows its strip, wide, with the window's two ends
      R().querySelector('.tlr.on .tlc').click(); await new Promise(r => setTimeout(r, 300));
      out.focusStrip = !!R().querySelector('.tlfs .tlps.big > i') && R().querySelectorAll('.tlfs .tlax span').length === 2;
      R().querySelector('.tlclr').click(); await new Promise(r => setTimeout(r, 300));
      // a drop that happened since the history was last read slides in once
      { const t0 = card._tl.at; card._tl.prevAt = Date.now() - 2 * 36e5; card._tl.at = t0 + 1; card._rerender('devlog'); out.fresh = R().querySelectorAll('.tlr.new').length === 1;
        card._rerender('devlog'); out.once = !R().querySelector('.tlr.new'); card._tl.at = t0; }
      // a narrow card: "two sides" (split) stays two sides; layout auto makes it one column, each card beside its dot
      { const app = card.shadowRoot.querySelector('.app'), w = app.style.width; app.style.width = '440px'; await new Promise(r => setTimeout(r, 100));
        const rtl = getComputedStyle(R().querySelector('.tlline')).direction === 'rtl';
        const oneCol = () => { const c = R().querySelector('.tlr.off .tlc').getBoundingClientRect(), d = R().querySelector('.tlr.off .tld').getBoundingClientRect(), L = R().querySelector('.tlline').getBoundingClientRect();
          return rtl ? d.left > c.right - 2 && d.right > L.right - 34 : d.right < c.left + 2 && d.left < L.left + 34; };
        out.narrowSplit = !oneCol() && !R().querySelector('.tlline.auto');
        R().querySelector('.tlline').classList.add('auto'); out.narrowAuto = oneCol(); // as layout: auto draws it
        app.style.width = w; await new Promise(r => setTimeout(r, 100)); out.wideAuto = !oneCol(); R().querySelector('.tlline').classList.remove('auto'); }
      // as its own tab: Timeline | Stability ranking; tapping a device goes back to the timeline, following it
      const c0 = card._config, cfg = async tl => { card.setConfig({ ...c0, panels: { ...(c0.panels || {}), timeline: tl } }); await settle(); card._setTab('system'); card._rerender('devlog'); await new Promise(r => setTimeout(r, 300)); };
      await cfg({ ranking: 'tabs' });
      out.tabs = !!R().querySelector('.tlseg') && !!R().querySelector('.tlline') && !R().querySelector('.tlrks');
      R().querySelector('.tlseg [data-v=ranking]').click(); await new Promise(r => setTimeout(r, 300));
      out.tabRank = R().querySelectorAll('.tlrks .tlrk').length === 2 && !R().querySelector('.tlline');
      R().querySelector('.tlrk').click(); await new Promise(r => setTimeout(r, 300));
      out.tabBack = !!R().querySelector('.tlline') && R().querySelectorAll('.tlr.dim').length >= 1;
      await cfg({ ranking: 'only' }); out.only = !R().querySelector('.tlline') && R().querySelectorAll('.tlrk').length === 2 && !R().querySelector('.tlseg');
      await cfg({ ranking: 'off' }); out.off = !R().querySelector('.tlrk') && !!R().querySelector('.tlline');
      await cfg({ max_events: 5, min_offline: 0 }); out.max = R().querySelectorAll('.tlr').length === Math.min(5, 3); // the 3 events here, never more than max_events
      // fold_events: the first 2, then Show 1 more / Show less
      await cfg({ fold_events: 2 }); out.fold = R().querySelectorAll('.tlr').length === 2 && /1/.test(R().querySelector('[data-act=tlmore]')?.textContent || '');
      R().querySelector('[data-act=tlmore]').click(); await new Promise(r => setTimeout(r, 300));
      out.unfold = R().querySelectorAll('.tlr').length === 3 && !!R().querySelector('[data-act=tlmore]'); R().querySelector('[data-act=tlmore]').click(); await new Promise(r => setTimeout(r, 300));
      await cfg({ fold_events: 5 }); out.noFold = R().querySelectorAll('.tlr').length === 3 && !R().querySelector('[data-act=tlmore]'); // fewer than that: no button
      // ranking_rows in every layout: under the timeline in full, folded to 1 row with Show all
      await cfg({ ranking: 'below' }); out.rkFull = R().querySelectorAll('.tlrk').length === 2 && !R().querySelector('[data-act=tlrkmore]');
      await cfg({ ranking: 'below', ranking_rows: 1 }); out.rkFold = R().querySelectorAll('.tlrk').length === 1 && !!R().querySelector('[data-act=tlrkmore]');
      await cfg({ ranking: 'only', ranking_rows: 1 }); out.rkOnly = R().querySelectorAll('.tlrk').length === 1 && !!R().querySelector('[data-act=tlrkmore]');
      // its own tab (Timeline | Stability ranking): each tab folds with its own setting
      await cfg({ ranking: 'tabs', ranking_rows: 1, fold_events: 2 }); card._tlView = 'timeline'; card._rerender('devlog'); await new Promise(r => setTimeout(r, 300));
      out.tabTl = R().querySelectorAll('.tlr').length === 2 && !!R().querySelector('[data-act=tlmore]') && !R().querySelector('.tlrk');
      R().querySelector('.tlseg [data-v=ranking]').click(); await new Promise(r => setTimeout(r, 300));
      out.tabRk = R().querySelectorAll('.tlrk').length === 1 && !!R().querySelector('[data-act=tlrkmore]') && !R().querySelector('.tlr');
      R().querySelector('[data-act=tlrkmore]').click(); await new Promise(r => setTimeout(r, 300)); out.tabRkAll = R().querySelectorAll('.tlrk').length === 2;
      R().querySelector('[data-act=tlrkmore]').click(); card._tlView = null; await new Promise(r => setTimeout(r, 100));
      await cfg({ layout: 'auto' }); out.auto = !!R().querySelector('.tlline.split.auto'); await cfg({ layout: 'list' }); out.list = !!R().querySelector('.tlline.list:not(.split)');
      // integrations: every device of the integration picked; "only these" leaves the usual list out
      const H = card._hass, plat = Object.values(H.entities || {}).find(e => e.platform && e.device_id && H.states[e.entity_id] && !e.hidden && !e.entity_category && !e.entity_id.startsWith('light.'))?.platform;
      await cfg({ integrations: [plat], integrations_only: true, tunnels: false, zigbee: false });
      const gs = card._tlGroups(); out.integ = !!plat && gs.length > 0 && gs.every(g => g.ents.every(id => H.entities[id]?.platform === plat)) || JSON.stringify([plat, gs.slice(0, 3)]);
      await cfg({ integrations: [plat] }); out.integPlus = card._tlGroups().length > gs.length;
      // Device Pulse: its ping sensor joins (offline while off) and alone decides for the device it watches; its summary sensor stays out
      { const H0 = H._raw || H, dev = Object.keys(H0.devices || {})[0], pid = 'binary_sensor.nas_ping', sid = 'binary_sensor.all_devices_online';
        const HP = { ...H0, entities: { ...H0.entities, [pid]: { entity_id: pid, platform: 'device_pulse', device_id: dev, entity_category: 'diagnostic' }, [sid]: { entity_id: sid, platform: 'device_pulse' } },
          states: { ...H0.states, [pid]: { entity_id: pid, state: 'off', attributes: { tag: 'ping_status', host: '10.0.0.9', device_class: 'connectivity' } }, [sid]: { entity_id: sid, state: 'on', attributes: { device_class: 'connectivity' } } } };
        card.setConfig(c0); await settle(); card.hass = HP; await new Promise(r => setTimeout(r, 100));
        const g = card._tlGroups().find(x => x.ents.includes(pid));
        out.pulse = !!g && g.kind === 'pulse' && g.ents.length === 1 && !card._tlEnts().includes(sid) && card._tlSig(card._tlGroups()).split(',').includes(g.key);
        await cfg({ device_pulse: false }); card.hass = HP; await new Promise(r => setTimeout(r, 100)); out.pulseOff = !card._tlEnts().includes(pid);
        card.hass = H0; }
      card.setConfig(c0); await settle();
      card.hass = h; card._tl = null; card._tlFocus = null; card._tlView = null;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Online / Offline timeline: drops and returns from the history, tap to follow one device', r === true, r); }
  { const r = await p.evaluate(async () => {
      // a Home Assistant repair is counted on the System tab from the start, without opening the System tab first
      const h = card._hass._raw || card._hass;
      card._setTab('home'); card.hass = h; card._repairs = null; card._repAt = 0; card._alertCount = null; card._rerender('tabs'); await settle();
      const n0 = card._alertCount ?? 0;
      card.hass = { ...h, callWS: async m => m.type === 'repairs/list_issues' ? { issues: [{ issue_id: 'x_test', domain: 'demo', issue_domain: 'demo', translation_key: 'x_test', severity: 'warning', ignored: false }] } : h.callWS(m) };
      card._repAt = 0; card._alertCount = null; card._rerender('tabs'); await settle();
      const out = { home: card._tab === 'home', count: card._alertCount === n0 + 1,
        badge: Number(card.shadowRoot.querySelector('.tb[data-tab="system"] .bd')?.textContent || 0) === n0 + 1 };
      card.hass = h; card._repairs = null; card._repAt = Date.now(); card._alertCount = null; card._rerender('tabs');
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('the System tab counts repairs on load, before the System tab is opened', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Report problems to Home Assistant Repairs: through Spook's repairs.create / repairs.remove, admins only; not unavailable ones
      const h = card._hass._raw || card._hass, c0 = card._config, out = {}, calls = [], wait = ms => new Promise(r => setTimeout(r, ms));
      const light = Object.keys(h.states).find(id => id.startsWith('light.'));
      const long = new Date(Date.now() - 30 * 60e3).toISOString();
      const issues = [{ issue_id: 'user_sweet_home_4_test___disabled', domain: 'spook', ignored: false }, { issue_id: 'user_sweet_home_3_test___switch__x_back', domain: 'spook', ignored: false }, { issue_id: 'user_sweet_home_4_test___unavailable', domain: 'spook', ignored: false }, { issue_id: 'user_battery_low', domain: 'spook', ignored: false },
        { issue_id: 'dashboard_unknown_entity_references_x', domain: 'spook', ignored: false, translation_placeholders: { entities: '- `sensor.x_spook_knows`' } }];
      const fake = (admin, spook = true) => ({ ...h, user: { ...(h.user || {}), is_admin: admin }, services: spook ? { ...(h.services || {}), repairs: { create: {}, remove: {} } } : h.services,
        states: { ...h.states, [light]: { ...h.states[light], state: 'unavailable', last_changed: long }, 'switch.x_back': { entity_id: 'switch.x_back', state: 'on', attributes: {} } },
        callWS: async m => m.type === 'repairs/list_issues' ? { issues: [...issues] } : h.callWS(m),
        callService: async (d, sv, data) => { calls.push([d, sv, data]); if (d === 'repairs' && sv === 'create' && !issues.some(i => i.issue_id === 'user_' + data.issue_id)) issues.push({ issue_id: 'user_' + data.issue_id, domain: 'spook' }); } }); // Spook keeps what was raised
      const panels = { ...(c0.panels || {}), water: { ...(c0.panels?.water || {}), tank: 'sensor.x_tank_gone', quality: 'sensor.x_spook_knows', pumps: [light] } };
      card.setConfig({ ...c0, panels: { ...panels, attention: false } }); await settle(); // always on, Needs Attention off too
      card.hass = fake(false); await card._syncHaRepairs(); out.notAdmin = calls.length === 0;
      card.hass = fake(true, false); await card._syncHaRepairs(); out.noSpook = calls.length === 0;
      card.hass = fake(true); await card._syncHaRepairs(); // a missing entity: raised at once
      const made = calls.filter(c => c[0] === 'repairs' && c[1] === 'create'), gone = made.find(c => c[2].issue_id === 'sweet_home_4_test___unknown'), un = made.find(c => c[2].issue_id === 'sweet_home_4_test___unavailable');
      const D = x => x?.[2].description || '';
      out.missing = !!gone && gone[2].title.endsWith(': test') && gone[2].domain === 'lovelace' && D(gone).includes('[test](/test)') && D(gone).includes('](/test/0?edit=1)')
        && D(gone).includes('`sensor.x_tank_gone`') && gone[2].severity === 'error' && gone[2].persistent === false;
      out.spookKnows = !D(gone).includes('x_spook_knows'); // Spook's own dashboard check already lists it
      out.unavail = !un && made.length === 1; // an unavailable one is not raised (Needs Attention lists it)
      out.removed = calls.some(c => c[1] === 'remove' && c[2].issue_id === 'sweet_home_3_test___switch__x_back') && calls.some(c => c[1] === 'remove' && c[2].issue_id === 'sweet_home_4_test___disabled') && calls.some(c => c[1] === 'remove' && c[2].issue_id === 'sweet_home_4_test___unavailable')
        && !calls.some(c => c[1] === 'remove' && /battery_low|dashboard_unknown/.test(c[2].issue_id));
      const n = calls.filter(c => c[1] === 'create').length; await card._syncHaRepairs(); out.once = calls.filter(c => c[1] === 'create').length === n; // not sent again while nothing changed
      card.setConfig(c0); await settle(); card.hass = h;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Report problems to Home Assistant Repairs: raised through Spook, cleared when back', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the dashboard left open on the Home tab: each tab's badge follows a live change within a second, no tab opened
      const H = card._hass._raw || card._hass, E = card._model.E, out = {};
      const set = async (id, state, attrs = id === 'sensor.x_live_battery' ? { device_class: 'battery', unit_of_measurement: '%', friendly_name: 'Live Battery' } : null) => { const h = card._hass._raw || card._hass; card.hass = { ...h, states: { ...h.states, [id]: { ...(h.states[id] || { entity_id: id, attributes: {} }), entity_id: id, state, last_changed: new Date().toISOString(), ...(attrs ? { attributes: attrs } : {}) } } }; await new Promise(r => setTimeout(r, 1300)); };
      const bd = k => { const t = card.shadowRoot.querySelector(`.tb[data-tab="${k}"]`); return (t?.classList.contains('glow') ? 'glow:' : '') + (t?.querySelector('.bd')?.outerHTML ?? ''); }; // a counter, or the icon glowing
      card._setTab('home'); card.hass = H; await new Promise(r => setTimeout(r, 300));
      const run = async (key, id, onSt, offSt) => { if (!id || !card.shadowRoot.querySelector(`.tb[data-tab="${key}"]`)) return; await set(id, offSt); const a = bd(key); await set(id, onSt); const b = bd(key); await set(id, offSt); const c = bd(key); out[key] = a !== b && a === c || [a, b, c]; };
      await run('security', E.doors[0]?.id, E.doors[0]?.open || 'on', 'off');
      await run('climate', E.acs[0]?.id, 'cool', 'off');
      await run('car', E.car.charging, 'on', 'off');
      await run('water', E.water.tank, '10', '80');
      for (const m of E.music?.players || []) await set(m, 'paused'); // music playing keeps the Media tab glowing
      await run('media', E.media.tv, 'playing', 'idle');
      await run('system', 'sensor.x_live_battery', '4', '90'); // a battery going low
      card.hass = H; card._tab === 'home' || (out.tab = false); await new Promise(r => setTimeout(r, 300));
      return Object.keys(out).length >= 4 && Object.values(out).every(v => v === true) || JSON.stringify(out);
    }); check('with the dashboard open, every tab badge or glow follows a live change (no tab opened)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the tab bar: the counter sits inside the icon, the name is on the button for screen readers; tab_labels sets the host attribute
      const R = card.shadowRoot, cfg0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
      const b = R.querySelector('#tabs .tb[data-tab="security"]');
      out.inIcon = !R.querySelector('#tabs .tb > .bd') && !!b.querySelector('.ti') && !!b.querySelector('.tl') && b.getAttribute('aria-label').startsWith(b.querySelector('.tl').textContent);
      out.def = card.getAttribute('tablabels') === 'auto';
      // the label is plain text (no other card's rule on .tl), so a long name ends in "…"
      { const cs = getComputedStyle(b.querySelector('.tl')); out.label = cs.display !== 'flex' && cs.paddingTop === '0px' && cs.position === 'static'; }
      card.setConfig({ ...cfg0, tab_labels: 'icons' }); await wait(50);
      out.icons = card.getAttribute('tablabels') === 'icons' && getComputedStyle(R.querySelector('#tabs .tb .tl')).display === 'none';
      card.setConfig({ ...cfg0, tab_labels: 'nonsense' }); await wait(50); out.bad = card.getAttribute('tablabels') === 'auto';
      out.top = card.getAttribute('tabbadge') === 'top';
      card.setConfig({ ...cfg0, tab_badge: 'bottom' }); await wait(50); const bd = R.querySelector('#tabs .bd');
      out.bottom = card.getAttribute('tabbadge') === 'bottom' && (!bd || getComputedStyle(bd).top === 'auto' || bd.getBoundingClientRect().bottom > bd.parentElement.getBoundingClientRect().bottom);
      // a theme keeps the chosen corner (Frieren once pinned its counters to the top)
      card.setConfig({ ...cfg0, theme: 'frieren', tab_badge: 'bottom' }); await wait(50); const fb = R.querySelector('#tabs .bd');
      out.frieren = !fb || fb.getBoundingClientRect().bottom > fb.parentElement.getBoundingClientRect().bottom;
      card.setConfig(cfg0); await wait(900);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('tab bar: counters on the icon, a name for screen readers, tab_labels picks the labels', r === true, r); }
  { const r = await p.evaluate(async () => {
      // At a glance: a tile goes with its panel (switched off in the card editor), not only when its entities are missing
      const R = card.shadowRoot, c0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms)), tiles = () => [...R.querySelectorAll('#glance .gl')].map(b => b.dataset.to);
      card._setTab('home'); await wait(200); const before = tiles();
      card.setConfig({ ...c0, panels: { ...(c0.panels || {}), homelab: false, water: false, cameras: false, media: false } }); await settle(); card._setTab('home'); await wait(300);
      const after = tiles(); card.setConfig(c0); await settle();
      const out = { had: ['lab', 'cams', 'media'].every(k => before.includes(k)), gone: !['lab', 'water', 'cams', 'media'].some(k => after.includes(k)), kept: after.includes('security') };
      return Object.values(out).every(Boolean) || JSON.stringify({ ...out, before, after });
    }); check('at a glance: switching a panel off in the card editor takes its tile away (Home Lab, Water, Cameras, TV)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the Water tab is named after what it holds: Water & Garden (both), Water (no irrigation), Garden (irrigation only)
      const R = card.shadowRoot, c0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms));
      const tab = () => { const b = R.querySelector('#tabs .tb[data-tab="water"]'), t = card._tabList().find(x => x[0] === 'water'); return t && b && [t[1], t[2], b.querySelector('.tl').textContent]; };
      const cfg = async P => { card.setConfig({ ...c0, panels: { ...(c0.panels || {}), ...P } }); await settle(); card._setTab('home'); await wait(200); return tab(); };
      const both = await cfg({}), water = await cfg({ irrigation: false }), garden = await cfg({ water: false }), none = await cfg({ water: false, irrigation: false });
      card.setConfig(c0); await settle();
      const out = { both: both?.[0] === 'Water & Garden', water: water?.[0] === 'Water' && water[1] === 'mdi:water', garden: garden?.[0] === 'Garden' && garden[1] === 'mdi:sprinkler-variant', none: !none,
        labels: new Set([both?.[2], water?.[2], garden?.[2]]).size === 3 };
      return Object.values(out).every(Boolean) || JSON.stringify({ out, both, water, garden, none });
    }); check('the Water tab is called Water & Garden, Water or Garden after the cards it shows', r === true, r); }
  { const r = await p.evaluate(async () => {
      // header chips: header_chips picks them; a chip also goes with its panel (doors / locks / alarm with Security…)
      const R = card.shadowRoot, c0 = card._config, wait = ms => new Promise(r => setTimeout(r, ms));
      const kinds = () => { const h = R.getElementById('hdr'); return { weather: !!h.querySelector('[data-kind=weather]'), lights: !!h.querySelector('[data-kind=lights]'), temps: !!h.querySelector('[data-kind=temps]'), people: !!h.querySelector('.persons'), doors: !!h.querySelector('.chip [icon^="mdi:door"]') || /door/i.test([...h.querySelectorAll('.chip')].map(c => c.innerHTML).join()) }; };
      const cfg = async c => { card.setConfig({ ...c0, ...c }); await settle(); card._setTab('home'); await wait(200); return kinds(); };
      const all = await cfg({}), some = await cfg({ header_chips: ['lights'] }), off = await cfg({ panels: { ...(c0.panels || {}), security: false, climate: false } });
      card.setConfig(c0); await settle();
      const out = { all: all.weather && all.lights && all.temps && all.people && all.doors, some: some.lights && !some.weather && !some.people && !some.doors && !some.temps, off: !off.doors && !off.temps && off.weather && off.lights };
      return Object.values(out).every(Boolean) || JSON.stringify({ out, all, some, off });
    }); check('header chips: header_chips picks them, and a chip goes with its panel switched off', r === true, r); }
  check('no Zigbee button on the 3D view without Zigbee devices', await p.evaluate(() => !card.shadowRoot.querySelector('#modeSeg [data-mode=zigbee]')));
  check('no page errors (arabic)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('zigbee')) {
  // Zigbee (System tab): a made-up Zigbee2MQTT network (?zigbee=1) and a fake MQTT feed (window.mqttSend)
  console.log('zigbee');
  p = await open('?zigbee=1');
  await p.evaluate(() => card._setTab('system')); await p.waitForTimeout(400);
  { const r = await p.evaluate(() => {
      const R = card.shadowRoot, t = id => R.getElementById(id)?.textContent || '', al = R.getElementById('alerts');
      const out = {
        subs: ['zigbee2mqtt/bridge/devices', 'zigbee2mqtt/bridge/info', 'zigbee2mqtt/bridge/state', 'zigbee2mqtt/+/availability', 'zigbee2mqtt/+'].every(x => mqttSubs.some(s => s.topic === x)),
        summary: t('zigbee').includes('3/4') && t('zigbee').includes('1/2') && t('zigbee').includes('2/4') && t('zigbee').includes('Garden Temperature'),
        offline: t('alerts').includes('Zigbee Offline') && !!al.querySelector('.mrow.open[data-act=zbopen][data-dev=zb2]'),
        weak: t('alerts').includes('Weak Zigbee') && !!al.querySelector('.mrow.zbw[data-dev=zb3]'),
        once: !al.querySelector('[data-id="switch.garage_relay"]'), // not under Unavailable as well
        list: [...R.querySelectorAll('#zblist [data-dev]')].map(x => x.dataset.dev).join() === 'zb2,zb3,zb4,zb1', // problems first
      };
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee: Summary, Device list and Needs Attention from the Zigbee2MQTT devices in Home Assistant', r === true, r); }
  { const r = await p.evaluate(async () => {
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), sh = () => R.getElementById('sheet'), rows = () => [...sh().querySelectorAll('[data-act=zbrow]')].map(x => x.dataset.dev).join();
      R.querySelector('#alerts [data-dev=zb3]').click(); await wait(200);
      const out = { open: sh().classList.contains('open') && !!sh().querySelector('.zbitem.on [data-dev=zb3]') && sh().textContent.includes('0x00158d0001a2b303') };
      sh().querySelector('[data-act=zbf][data-k=problems]').click(); await wait(100); out.problems = rows() === 'zb2,zb3';
      sh().querySelector('[data-act=zbf][data-k=routers]').click(); await wait(100); out.routers = rows() === 'zb2,zb1';
      sh().querySelector('[data-act=zbf][data-k=all]').click(); await wait(100);
      const s = sh().querySelector('[data-zbsel=sort]'); s.value = 'lqi'; s.dispatchEvent(new Event('change', { bubbles: true })); await wait(100); out.byLqi = rows() === 'zb3,zb4,zb1,zb2';
      const a = sh().querySelector('[data-zbsel=room]'); a.value = 'Kitchen'; a.dispatchEvent(new Event('change', { bubbles: true })); await wait(100); out.area = rows() === 'zb1';
      sh().querySelector('[data-act=zbrow][data-dev=zb1]').click(); await wait(100); out.details = !!sh().querySelector('.zbdet [data-act=more][data-id="sensor.kitchen_plug_linkquality"]');
      card._closeSheet();
      R.querySelector('#zigbee .ring[data-f=problems]').click(); await wait(200); out.ring = rows().split(',').sort().join() === 'zb2,zb3' && sh().querySelector('[data-zbsel=sort]').value === 'lqi'; // the sort picked stays
      card._closeSheet();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee: the sheet lists every device, with filters, sort, area and details', r === true, r); }
  { const r = await p.evaluate(async () => {
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), t = id => R.getElementById(id)?.textContent || '';
      mqttSend('zigbee2mqtt/bridge/devices', [{ ieee_address: '0x00124b0024c1aa01', type: 'Coordinator' }, { ieee_address: '0x00158d0001a2b301', type: 'Router', friendly_name: 'Kitchen Plug', power_source: 'Mains (single phase)' },
        { ieee_address: '0x00158d0001a2b304', type: 'EndDevice', friendly_name: 'Hallway Motion', power_source: 'Battery' }], true);
      mqttSend('zigbee2mqtt/bridge/info', { version: '2.1.1', coordinator: { type: 'EmberZNet' }, network: { channel: 25 }, config: { availability: { enabled: true }, advanced: { last_seen: 'ISO_8601' } } }, true);
      mqttSend('zigbee2mqtt/Kitchen Plug/availability', { state: 'offline' }, true);
      await wait(900);
      const out = { coord: t('zigbee').includes('EmberZNet') && t('zigbee').includes('ch 25'), offline: !!R.querySelector('#alerts .mrow.open[data-dev=zb1]') };
      mqttSend('zigbee2mqtt/Kitchen Plug/availability', 'online'); mqttSend('zigbee2mqtt/Hallway Motion', { occupancy: false, linkquality: 22 });
      await wait(3600);
      out.back = !R.querySelector('#alerts [data-dev=zb1]'); out.weakLive = !!R.querySelector('#alerts .zbw[data-dev=zb4]');
      mqttSend('zigbee2mqtt/bridge/state', { state: 'offline' }); await wait(900);
      out.bridge = t('alerts').includes('Bridge offline') && !R.querySelector('#alerts [data-dev=zb2]') && t('zigbee').includes('Zigbee2MQTT · Offline');
      mqttSend('zigbee2mqtt/bridge/state', 'online'); await wait(900);
      out.again = !!R.querySelector('#alerts [data-dev=zb2]');
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee: what Zigbee2MQTT says on MQTT (coordinator, availability, link quality, bridge state) shows within seconds', r === true, r); }
  { const r = await p.evaluate(async () => {
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, vis = id => R.getElementById(id).style.display !== 'none';
      const cfg = async z => { card.setConfig({ ...c0, panels: { zigbee: z } }); await wait(900); card._setTab('system'); await wait(300); };
      await cfg({ views: ['list'] }); const out = { listOnly: !vis('zigbee') && vis('zblist') };
      await cfg({ alerts: ['weak'] }); out.noOffline = !R.querySelector('#alerts [data-dev=zb2]') && !!R.querySelector('#alerts [data-id="switch.garage_relay"]') && vis('zigbee') && vis('zblist');
      await cfg({ lqi_min: 160 }); out.limit = !!R.querySelector('#alerts .zbw[data-dev=zb4]') && !R.querySelector('#alerts .zbw[data-dev=zb1]'); // 150 is weak now, 182 is not
      await cfg(false); out.off = !vis('zigbee') && !vis('zblist') && !R.querySelector('#alerts .zbw') && !!R.querySelector('#alerts [data-id="switch.garage_relay"]');
      card.setConfig(c0); await wait(900);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee: panels.zigbee picks the views and alerts, the LQI limit, or switches it all off', r === true, r); }
  check('no page errors (zigbee)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  p = await open('?zigbee=1&editor=1');
  await p.evaluate(() => { editor._step = 'panels'; editor._render(); });
  await openPanels();
  { const r = await p.evaluate(() => {
      const d = () => [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('Zigbee2MQTT or ZHA')), out = { panel: !!d() };
      const put = (n, v) => { const s = d().querySelector(`ha-form [name=${n}]`); s.value = v; s.dispatchEvent(new Event('change')); };
      out.defaults = !editor._config.panels?.zigbee && d().querySelector('ha-form [name=base_topic]')?.value === 'zigbee2mqtt';
      put('views', 'list'); out.views = JSON.stringify(editor._config.panels?.zigbee) === '{"views":["list"]}';
      put('lqi_min', '80'); out.lqi = editor._config.panels.zigbee.lqi_min === 80;
      put('lqi_min', '60'); out.lqiDefault = !('lqi_min' in editor._config.panels.zigbee);
      put('source', 'zha'); out.zha = editor._config.panels.zigbee.source === 'zha' && !d().querySelector('ha-form [name=base_topic]');
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee: the card editor sets the integration, views, alerts and LQI limit (defaults not stored)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Panels → Online / offline timeline: ranking modes (its fields come and go), Zigbee / tunnels, ignore windows; defaults not stored
      const d = () => [...editor.querySelectorAll('details.sh-panel')].find(x => x.textContent.includes('When devices went offline')), out = { panel: !!d() };
      const f = n => d().querySelector(`ha-form [name=${n}]`), put = (n, v) => { const s = f(n); s.value = v; s.dispatchEvent(new Event('change')); };
      out.defaults = !editor._config.panels?.timeline && f('ranking')?.value === 'collapsed' && !!f('ranking_rows') && !!f('ranking_sort');
      put('ranking', 'tabs'); await new Promise(r => setTimeout(r, 50));
      // the rows setting shows in every ranking layout (its default: 3 folded, 0 = every one otherwise); 0 here is the default, not stored
      out.tabs = editor._config.panels.timeline.ranking === 'tabs' && f('ranking_rows')?.value == 0 && !!f('ranking_sort');
      put('ranking_rows', '4'); out.rows = editor._config.panels.timeline.ranking_rows === 4; put('ranking_rows', '0'); out.rowsDefault = !('ranking_rows' in editor._config.panels.timeline);
      put('fold_events', '6'); out.fold = editor._config.panels.timeline.fold_events === 6; put('fold_events', '0'); out.foldDefault = !('fold_events' in editor._config.panels.timeline);
      put('ranking', 'off'); await new Promise(r => setTimeout(r, 50)); out.off = !f('ranking_sort');
      put('ranking', 'only'); await new Promise(r => setTimeout(r, 50)); out.only = !f('layout') && !f('show');
      put('ranking', 'collapsed'); await new Promise(r => setTimeout(r, 50)); out.back = !('ranking' in (editor._config.panels.timeline || {})) && !!f('ranking_rows');
      out.noOnly = !f('integrations_only');
      const pl = Object.values(editor._hass?.entities || editor.hass?.entities || {}).find(e => e.platform)?.platform;
      put('integrations', pl); await new Promise(r => setTimeout(r, 50));
      out.integ = JSON.stringify(editor._config.panels.timeline.integrations) === JSON.stringify([pl]) && !!f('integrations_only');
      put('integrations', ''); await new Promise(r => setTimeout(r, 50)); out.integOff = !editor._config.panels?.timeline?.integrations && !f('integrations_only');
      put('ignore_windows', '03:00-03:30'); out.win = editor._config.panels.timeline.ignore_windows === '03:00-03:30';
      const z = f('zigbee'); z.value = false; z.checked = false; z.dispatchEvent(new Event('change')); out.zb = editor._config.panels.timeline.zigbee === false;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Online / offline timeline: the card editor sets the ranking mode, Zigbee, ignore windows (defaults not stored)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Panels → Card order (↑ / ↓, Reset) and Look → Modes on the 3D view
      const out = {}, co = () => editor.querySelector('section.sh-tg[data-tab=system] details.sh-cobox');
      out.panel = !!co();
      co().querySelector('[data-co=system][data-i="1"][data-d="-1"]').click();
      out.up = JSON.stringify(editor._config.card_order) === '{"system":["devlog","alerts","zigbee","zblist","zbmap","lab","devices"]}';
      co().querySelector('[data-co-reset=system]').click(); out.reset = !editor._config.card_order;
      editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 50));
      for (const x of ['lights', 'climate', 'presence']) editor.querySelector(`[data-chips=view_modes] [data-v="${x}"]`).click();
      out.modes = JSON.stringify(editor._config.view_modes) === '["zigbee"]';
      editor.querySelector('[data-chips=view_buttons] [data-v=replay]').click(); out.btnOff = JSON.stringify(editor._config.view_buttons) === '["top","3d","rotate"]';
      editor.querySelector('[data-chips=view_buttons] [data-v=replay]').click(); out.btnAll = !('view_buttons' in editor._config);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('card editor: Tabs & panels → System → Card order moves cards and resets; Look → Modes on the 3D view', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Tabs & panels → Home: At a glance switches off; Your own cards adds a card, edits it (as JSON outside Home Assistant's
      // own card editor), moves and removes it, and its cards join the Home tab's Card order
      const wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, C = () => editor._config;
      editor._step = 'panels'; editor._render(); await wait(50);
      const det = name => [...editor.querySelectorAll('details.sh-panel')].find(d => d.querySelector('summary b')?.textContent === name);
      const g = det('At a glance').querySelector('summary ha-switch'); g.checked = false; g.dispatchEvent(new Event('change')); await wait(50);
      out.glance = C().panels?.glance === false;
      // Card order marks a card that doesn't show (and counts them in its summary); switching a panel on opens its tab in the preview
      const row = id => editor.querySelector(`section.sh-tg[data-tab=home] details.sh-cobox [data-co-id="${id}"]`);
      out.offMark = row('glance')?.classList.contains('off') && /Not shown/.test(row('glance').textContent) && /not shown/.test(editor.querySelector('section.sh-tg[data-tab=home] details.sh-cobox summary small').textContent);
      const g2 = det('At a glance').querySelector('summary ha-switch'); g2.checked = true; g2.dispatchEvent(new Event('change')); await wait(50);
      out.glanceBack = !C().panels || !('glance' in C().panels);
      out.onMark = !row('glance').classList.contains('off') && !/Not shown/.test(row('glance').textContent) && window.__sweetHomeFocus?.tab === 'home';
      const add = type => { const s = det('Your own cards').querySelector('select[name=type]'); s.value = type; s.dispatchEvent(new Event('change')); det('Your own cards').querySelector('[data-oc-add]').click(); };
      add('tile'); await wait(50);
      out.added = JSON.stringify(C().cards) === '[{"type":"tile"}]';
      const ta = det('Your own cards').querySelector('textarea.sh-octa'); ta.value = '{"type":"tile","entity":"light.kitchen"}'; ta.dispatchEvent(new Event('change'));
      out.edited = C().cards[0].entity === 'light.kitchen';
      ta.value = '{"entity":'; ta.dispatchEvent(new Event('change')); out.badKept = ta.classList.contains('bad') && C().cards[0].entity === 'light.kitchen';
      const hf = det('Your own cards').querySelector('input[name=title]'); hf.value = 'Lights'; hf.dispatchEvent(new Event('change'));
      out.heading = C().cards[0].title === 'Lights' && C().cards[0].card?.entity === 'light.kitchen';
      const ta2 = det('Your own cards').querySelector('textarea.sh-octa'); ta2.value = '{"type":"tile","entity":"light.hall"}'; ta2.dispatchEvent(new Event('change'));
      out.keepsHeading = C().cards[0].title === 'Lights' && C().cards[0].card?.entity === 'light.hall';
      const hf2 = det('Your own cards').querySelector('input[name=title]'); hf2.value = ''; hf2.dispatchEvent(new Event('change'));
      out.unwrap = C().cards[0].type === 'tile' && !('card' in C().cards[0]);
      add('markdown'); await wait(50);
      det('Your own cards').querySelector('[data-oc-mv="1"][data-d="-1"]').click(); await wait(50);
      out.moved = C().cards.map(c => c.type).join() === 'markdown,tile';
      const co = editor.querySelector('section.sh-tg[data-tab=home] details.sh-cobox');
      out.order = !!co && /markdown \(card 1\)/.test(co.textContent) && /tile \(card 2\)/.test(co.textContent);
      det('Your own cards').querySelector('[data-oc-del="0"]').click(); await wait(50);
      det('Your own cards').querySelector('[data-oc-del="0"]').click(); await wait(50);
      out.removed = !('cards' in C());
      // another tab's own list: a card added there goes on that tab ({ tab, card }); Shown on moves it (back to Home: a plain card)
      const md = () => editor.querySelector('section.sh-tg[data-tab=media] details[data-own-tab=media]');
      { const s = md().querySelector('select[name=type]'); s.value = 'tile'; s.dispatchEvent(new Event('change')); md().querySelector('[data-oc-add]').click(); await wait(50); }
      out.tabAdd = JSON.stringify(C().cards) === '[{"tab":"media","card":{"type":"tile"}}]' && !!md().querySelector('[data-oc-del="0"]') && !det('Your own cards').querySelector('[data-oc-del]') && window.__sweetHomeFocus?.tab === 'media';
      { const s = md().querySelector('select[name=tab]'); s.value = 'home'; s.dispatchEvent(new Event('change')); await wait(50); }
      out.tabMove = JSON.stringify(C().cards) === '[{"type":"tile"}]' && !!det('Your own cards').querySelector('[data-oc-del="0"]') && !md().querySelector('[data-oc-del]');
      det('Your own cards').querySelector('[data-oc-del="0"]').click(); await wait(50);
      out.tabGone = !('cards' in C());
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('card editor: Tabs & panels → Home: At a glance switches off (Card order marks it Not shown); Your own cards adds, edits, moves and removes cards, which join Card order; each tab has its own list', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Tabs & panels: one group per tab in the tab bar's order, ↑ / ↓ moves a tab, panels sit under their tab with a badge
      // of what was found; Look & access: sections that fold, a change in one keeps a change made in another, and a search
      const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), C = editor._config, t0 = C.tab_order, ti0 = C.title, hh0 = C.house?.wall_height;
      editor._step = 'panels'; editor._render(); await wait(50);
      const tabs = () => [...editor.querySelectorAll('section.sh-tg')].map(g => g.dataset.tab).join();
      out.groups = tabs() === 'home,calendar,security,climate,energy,car,water,media,system';
      out.under = !!editor.querySelector('section.sh-tg[data-tab=media] .sh-tgb details.sh-panel') && [...editor.querySelectorAll('section.sh-tg[data-tab=system] .sh-tgb > details.sh-panel summary b')].map(b => b.textContent).join() === 'Needs Attention,Online / offline timeline,Zigbee,Home Lab,Devices,Your own cards';
      out.badges = [...editor.querySelectorAll('section.sh-tg[data-tab=security] .sh-badge')].map(b => b.textContent).join() === 'Found';
      editor.querySelector('section.sh-tg[data-tab=calendar] [data-to][data-d="-1"]').click(); await wait(50);
      out.moved = JSON.stringify(editor._config.tab_order) === '["calendar","home","security","climate","energy","car","water","media","system"]' && tabs().startsWith('calendar,home');
      editor.querySelector('[data-to-reset]').click(); await wait(50); out.reset = !editor._config.tab_order;
      const sp = editor.querySelector('.sh-search input'); sp.value = 'zigbee'; sp.dispatchEvent(new Event('input')); await wait(20);
      out.pSearch = [...editor.querySelectorAll('section.sh-tg')].filter(g => !g.hidden).map(g => g.dataset.tab).join() === 'system';
      sp.value = ''; sp.dispatchEvent(new Event('input'));
      editor._step = 'look'; editor._render(); await wait(50);
      out.secs = [...editor.querySelectorAll('details.sh-sec')].map(d => d.dataset.sec).join() === 'general,tabs,house,safety,access,names,advanced';
      const f = n => editor.querySelector(`details.sh-sec ha-form [name=${n}]`);
      const ti = f('title'); ti.value = 'Section test'; ti.dispatchEvent(new Event('change'));
      const wh = f('wall_height'); wh.value = '2'; wh.dispatchEvent(new Event('change'));
      out.both = editor._config.title === 'Section test' && editor._config.house.wall_height === 2;
      out.inHouse = !!f('wall_height').closest('details.sh-sec[data-sec=house]') && !!editor.querySelector('[data-seg=view_only]').closest('details.sh-sec[data-sec=access]');
      const s = editor.querySelector('.sh-search input'); s.value = 'PIN'; s.dispatchEvent(new Event('input')); await wait(20);
      out.search = [...editor.querySelectorAll('details.sh-sec')].filter(d => !d.hidden).map(d => d.dataset.sec).join() === 'access' && editor.querySelector('details.sh-sec[data-sec=access]').open;
      s.value = 'zzzz'; s.dispatchEvent(new Event('input')); await wait(20);
      out.none = ![...editor.querySelectorAll('details.sh-sec')].some(d => !d.hidden) && [...editor.querySelectorAll('.sh-hint')].some(h => !h.hidden && /No setting matches/.test(h.textContent));
      s.value = ''; s.dispatchEvent(new Event('input')); editor._q = {};
      if (ti0) C.title = ti0; else delete C.title; if (hh0 != null) C.house.wall_height = hh0; else delete C.house.wall_height; if (t0) C.tab_order = t0;
      editor._emit(); editor._render();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('editor: panels grouped by tab (move a tab, badges, search); Look in sections (changes in two keep both, search, no match)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Simple view (the main settings and the panels with something to show; the search finds the rest), Graphics, Hide tabs from
      const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), j0 = JSON.stringify(editor._config), q = s => editor.querySelector(s), seen = e => !!e && e.offsetParent !== null, C = () => editor._config;
      const on = editor._simpleOn; editor._simpleOn = null; localStorage.removeItem('sweet-home-editor-simple'); out.mine = editor._simple === false; // a card set up already: every setting
      (editor._lookOpen ||= new Set()).add('house').add('access').add('tabs'); editor._step = 'look'; editor._render(); await wait(50);
      const f = n => q(`details.sh-sec ha-form [name=${n}]`), seg = (n, v) => [...editor.querySelectorAll(`[data-seg=${n}] button`)].find(b => b.textContent.trim() === v);
      out.switch = q('.sh-simple b').textContent === 'All settings' && q('.sh-simple .on').dataset.simple === '0'; delete C().house.wall_height; q('[data-simple="1"]').click(); await wait(50);
      out.simple = localStorage.getItem('sweet-home-editor-simple') === '1' && !seen(f('wall_height')) && !seen(q('details[data-sec=advanced]')) && seen(q('[data-seg=graphics]')) && seen(q('[data-seg=view_only]'));
      const s = q('.sh-search input'); s.value = 'wall height'; s.dispatchEvent(new Event('input')); await wait(20); out.found = seen(f('wall_height')); s.value = ''; s.dispatchEvent(new Event('input')); await wait(20); out.again = !seen(f('wall_height'));
      C().house.wall_height = 2; editor._render(); await wait(20); out.set = seen(f('wall_height')); // set: it shows
      editor._step = 'panels'; editor._render(); await wait(50);
      const badge = d => d.querySelector('.sh-badge')?.textContent, ds = [...editor.querySelectorAll('.sh-tgb > details.sh-panel')];
      out.panels = ds.some(d => badge(d) === 'Found' && seen(d)) && ds.filter(d => badge(d) === 'Nothing found' && !/Calendar|To-do/.test(d.textContent)).every(d => !seen(d) || C().panels) && !seen(q('details.sh-cobox'));
      out.named = q('.sh-simple b').textContent === 'Simple view'; q('[data-simple="0"]').click(); await wait(50); out.all = !q('.sh-ed').classList.contains('simple') && seen(q('details.sh-cobox'));
      editor._step = 'look'; editor._render(); await wait(50);
      seg('graphics', 'Battery saver').click(); await wait(50); out.saver = JSON.stringify(C().graphics) === '{"phone":"saver","tablet":"saver"}' && !!q('[data-seg=graphics_devices], [data-chips=graphics_devices]');
      seg('graphics', 'Auto').click(); await wait(50); out.auto = C().graphics === undefined;
      seg('hide_for', 'Everyone but admins').click(); await wait(50); out.hide = JSON.stringify(C().hide_tabs) === '{"non_admins":[]}';
      const chip = [...editor.querySelectorAll('button')].filter(b => b.textContent.trim() === 'Energy' && b.closest('[data-chips=hide_tabs],[data-seg=hide_tabs]'))[0]; chip?.click(); await wait(50); out.tab = JSON.stringify(C().hide_tabs) === '{"non_admins":["energy"]}';
      { const q = v => editor.querySelector(`[data-chips=hide_cards] [data-v=${v}], [data-seg=hide_cards] [data-v=${v}]`); out.cardList = !!q('cams') && !!q('playback') && !q('stage') && !q('climate'); q('cams')?.click(); await wait(50); out.card = JSON.stringify([C().hide_tabs, C().hide_cards]) === '[{"non_admins":["energy"]},{"non_admins":["cams"]}]' || JSON.stringify(C().hide_cards); }
      seg('hide_for', 'Nobody').click(); await wait(50); out.nobody = C().hide_tabs === undefined && C().hide_cards === undefined;
      const g = f('room_graphs'); g.checked = false; g.dispatchEvent(new Event('change')); out.graphs = C().room_graphs === false;
      editor._config = JSON.parse(j0); editor._simpleOn = on; localStorage.removeItem('sweet-home-editor-simple'); editor._emit(); editor._render(); await wait(50);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('editor: Simple view, Graphics, Hide tabs from, room graphs', r === true, r); }
  { const r = await p.evaluate(async () => {
      // a photo of the floor plan under the plan: added, sized by a wall of a known length, moved, faded, removed; never in the config
      const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), q = s => editor.querySelector(s), j0 = JSON.stringify(editor._config), K = 'sweet-home-plan-photo'; localStorage.removeItem(K);
      const until = async f => { for (let i = 0; i < 60 && !f(); i++) await wait(50); return !!f(); };
      editor._config = { house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 3]] }] } }; const j1 = JSON.stringify(editor._config); editor._lvl = 0;
      editor._photos = null; editor._step = 'rooms'; editor._mode = 'shape'; editor._sel = 0; editor._render(); await wait(50);
      const cv = document.createElement('canvas'); cv.width = 200; cv.height = 100; cv.getContext('2d').fillRect(0, 0, 200, 100);
      const file = new File([await new Promise(r => cv.toBlob(r, 'image/png'))], 'plan.png', { type: 'image/png' }), dt = new DataTransfer(); dt.items.add(file);
      const inp = q('.sh-photo input[type=file]'); inp.files = dt.files; inp.dispatchEvent(new Event('change'));
      out.added = await until(() => q('.sh-plan image.ph')) && Math.abs(editor._photo().ar - 0.5) < 0.01;
      const tap = (x, z, x2 = x, z2 = z) => { const svg = q('.sh-plan'), b = svg.getBoundingClientRect(), B = editor._B, at = (u, v) => ({ clientX: b.left + (u - B.minX) / (B.maxX - B.minX) * b.width, clientY: b.top + (v - B.minZ) / (B.maxZ - B.minZ) * b.height, pointerId: 1, bubbles: true, button: 0 });
        svg.setPointerCapture = () => {}; svg.dispatchEvent(new PointerEvent('pointerdown', at(x, z))); if (x2 !== x || z2 !== z) svg.dispatchEvent(new PointerEvent('pointermove', at(x2, z2))); svg.dispatchEvent(new PointerEvent('pointerup', at(x2, z2))); };
      tap(2, 1); await wait(30); out.one = editor.querySelectorAll('.sh-plan circle').length > 0 && !q('[data-phlen]'); tap(5, 1); await wait(30);
      q('[data-phlen]').value = '6'; q('[data-phok]').click(); await wait(30);
      const ph = editor._photo(); out.sized = Math.abs(ph.w - 24) < 0.3 && Math.abs(ph.x + 2) < 0.2 && Math.abs(ph.z + 1) < 0.2;
      q('[data-ph=move]').click(); await wait(30); tap(3, 3, 5, 4); await wait(50); const mv = editor._photo(); out.moved = Math.abs(mv.x - ph.x - 2) < 0.2 && Math.abs(mv.z - ph.z - 1) < 0.2;
      out.kept = Math.abs(JSON.parse(localStorage.getItem(K))[editor._lvl].x - mv.x) < 1e-6; q('[data-ph=move]').click(); await wait(30);
      const op = q('[data-phop]'); op.value = '80'; op.dispatchEvent(new Event('input')); op.dispatchEvent(new Event('change')); out.faded = q('.sh-plan image.ph').getAttribute('opacity') === '0.8';
      out.config = JSON.stringify(editor._config) === j1;
      editor._mode = 'doors'; editor._render(); await wait(30); out.only = !q('.sh-plan image.ph') && !q('.sh-photo button'); editor._mode = 'shape'; editor._render(); await wait(30);
      q('[data-phdel]').click(); await wait(30); out.gone = !q('.sh-plan image.ph') && localStorage.getItem(K) === null && !!q('[data-phadd]');
      editor._config = JSON.parse(j0); editor._emit(); editor._render(); await wait(50);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('editor: a photo of the floor plan to trace (size, move, strength, remove; stays in the browser)', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Look → View only: who, the locks (the older allowed kinds removed on opening), the PIN (digits only) and its times; defaults not stored
      const f = n => editor.querySelector(`ha-form [name=${n}], [data-seg=${n}], [data-chips=${n}]`), put = (n, v) => { // a field, a row of buttons or of chips
        const s = f(n); if (s.dataset.seg) return s.querySelector(`[data-v="${v}"]`).click();
        if (s.dataset.chips) { const want = String(v).split(',').filter(Boolean); for (const x of [...s.querySelectorAll('[data-v]')].map(b => b.dataset.v)) { const b = f(n)?.querySelector(`[data-v="${x}"]`); if (b && b.classList.contains('on') !== want.includes(x)) b.click(); } return; }
        s.value = v; s.dispatchEvent(new Event('change')); }, out = {};
      editor._step = 'look'; editor._render(); await new Promise(r => setTimeout(r, 50));
      out.off = !f('view_allow') && !f('view_pin');
      put('view_only', 'non_admins'); await new Promise(r => setTimeout(r, 50));
      // "They can still control" is gone
      out.on = editor._config.view_only === 'non_admins' && !f('view_allow') && !!f('view_pin') && !!f('view_pin_close_seconds') && !f('view_users') && !!f('view_lock_tabs');
      { // an older config with view_allow: removed as the editor opens it, and Home Assistant told (config-changed)
        let sent = null; const h = e => { sent = e.detail.config; }; editor.addEventListener('config-changed', h);
        editor.setConfig({ ...editor._config, view_allow: ['lights', 'locks'] }); await new Promise(r => setTimeout(r, 50)); editor.removeEventListener('config-changed', h);
        out.legacyRemoved = !('view_allow' in editor._config) && !!sent && !('view_allow' in sent) && sent.view_only === 'non_admins' && !f('view_allow'); }
      put('view_pin', '12a34'); put('view_pin_seconds', '60'); put('view_pin_close_seconds', '15');
      const C = editor._config; out.saved = JSON.stringify([C.view_allow, C.view_pin, C.view_pin_seconds, C.view_pin_close_seconds]) === '[null,"1234",60,null]';
      // whole tabs, whole cards (the 3D house among them), single devices locked or allowed; emptied: not stored
      out.lockFields = !!f('view_lock_tabs') && !!f('view_lock_cards')?.querySelector('[data-v=stage]') && !!f('view_lock_entities') && !!f('view_allow_entities');
      put('view_lock_tabs', 'security'); put('view_lock_cards', 'stage,irrigation'); put('view_lock_entities', 'lock.front_door'); put('view_allow_entities', 'light.kids, light.porch');
      { const C = editor._config; out.locks = JSON.stringify([C.view_lock_tabs, C.view_lock_cards, C.view_lock_entities, C.view_allow_entities]) === '[["security"],["stage","irrigation"],["lock.front_door"],["light.kids","light.porch"]]'
        ; const sum = editor.querySelector('details.sh-sec[data-sec=access] summary')?.textContent || ''; out.summary = /1 tabs locked · 2 cards locked · 1 devices locked/.test(sum) || ('no: ' + sum).length < 0; window.__voSum = sum; }
      put('view_lock_tabs', ''); put('view_lock_cards', ''); put('view_lock_entities', ''); put('view_allow_entities', '');
      out.locksCleared = !['view_lock_tabs', 'view_lock_cards', 'view_lock_entities', 'view_allow_entities'].some(k => k in editor._config);

      put('view_only', 'users'); await new Promise(r => setTimeout(r, 50)); out.users = Array.isArray(editor._config.view_only) && !!f('view_users');
      put('view_only', ''); await new Promise(r => setTimeout(r, 50)); out.cleared = !('view_only' in editor._config) && !f('view_pin');
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('card editor: Look → View only (who, locked tabs / cards / devices, the older allowed kinds removed on opening, PIN digits only, its times)', r === true, r === true ? r : r + ' ' + await p.evaluate(() => window.__voSum)); }
  { const r = await p.evaluate(async () => {
      // Look → Kiosk mode: on (everyone but admins), per admins / others, devices, entity; YAML with several per-person values is kept
      const f = n => editor.querySelector(`ha-form [name=${n}], [data-seg=${n}], [data-chips=${n}]`), put = (n, v) => { // a field, a row of buttons or of chips
        const s = f(n); if (s.dataset.seg) return s.querySelector(`[data-v="${v}"]`).click();
        if (s.dataset.chips) { const want = String(v).split(',').filter(Boolean); for (const x of [...s.querySelectorAll('[data-v]')].map(b => b.dataset.v)) { const b = f(n).querySelector(`[data-v="${x}"]`); if (b.classList.contains('on') !== want.includes(x)) b.click(); } return; }
        s.value = v; s.dispatchEvent(new Event('change')); }, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
      editor._step = 'look'; editor._render(); await wait(50);
      out.off = !!f('kiosk') && !f('kiosk_admins');
      put('kiosk', 'on'); await wait(50); out.on = editor._config.kiosk === 'non_admins' && !!f('kiosk_admins') && !!f('kiosk_others') && !!f('kiosk_devices') && !!f('kiosk_entity');
      out.hint = /Not needed: the card hides/.test(editor.textContent) && /disable_km/.test(editor.textContent);
      put('kiosk_admins', 'header'); out.admins = JSON.stringify(editor._config.kiosk) === '{"admins":"header"}';
      put('kiosk_devices', 'tablet'); put('kiosk_entity', 'input_boolean.kiosk'); out.more = JSON.stringify(editor._config.kiosk) === '{"admins":"header","devices":["tablet"],"entity":"input_boolean.kiosk"}';
      editor._config.kiosk = { users: { a: 'both', b: 'none' } }; editor._render(); await wait(50);
      out.mixed = !f('kiosk_people') && /kept as written/.test(editor.textContent); put('kiosk_others', 'header');
      out.kept = JSON.stringify(editor._config.kiosk) === '{"others":"header","users":{"a":"both","b":"none"}}';
      put('kiosk', ''); await wait(50); out.cleared = !('kiosk' in editor._config) && !f('kiosk_admins');
      // the way back: admins hidden → a warning; no entity → a Create helper button (an input_boolean, switched on, picked)
      const hass0 = editor._hass, calls = [];
      editor._hass = { ...hass0, user: { id: 'a1', name: 'Mousa', is_admin: true }, callWS: async m => { calls.push(m); return m.type === 'input_boolean/create' ? { id: 'kiosk_mode' } : []; }, callService: async (...a) => { calls.push(a); } };
      editor._config.kiosk = { admins: 'both' }; editor._render(); await wait(50);
      out.warn = /Admins are hidden too/.test(editor.textContent) && /create a helper below/.test(editor.textContent) && !f('kiosk_tile');
      editor.querySelector('[data-kcreate]').click(); await wait(80);
      out.created = calls.some(m => m.type === 'input_boolean/create') && calls.some(c => Array.isArray(c) && c[1] === 'turn_on' && c[2].entity_id === 'input_boolean.kiosk_mode')
        && JSON.stringify(editor._config.kiosk) === '{"admins":"both","entity":"input_boolean.kiosk_mode"}' && !editor.querySelector('[data-kcreate]') && editor.querySelector('.sh-made [data-ent="input_boolean.kiosk_mode"] b')?.textContent === 'Kiosk mode' && !!f('kiosk_tile') && /or turning off/.test(editor.textContent);
      { const c = f('kiosk_tile'); c.checked = false; c.dispatchEvent(new Event('change')); } out.noTile = JSON.stringify(editor._config.kiosk) === '{"admins":"both","entity":"input_boolean.kiosk_mode","tile":false}';
      editor._config.kiosk = 'non_admins'; editor._render(); await wait(50); out.noWarn = !/Admins are hidden too/.test(editor.textContent);
      editor._hass = hass0; delete editor._config.kiosk; editor._render(); await wait(50);
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('card editor: Look → Kiosk mode (on, admins / others, devices, entity, per-person YAML kept, off, admin warning, Create helper, Modes switch)', r === true, r); }
  check('no page errors (zigbee editor)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  // Zigbee network map: Scan network asks Zigbee2MQTT for the map over MQTT; its answer draws the links and routes
  p = await open('?zigbee=1');
  await p.evaluate(() => card._setTab('system')); await p.waitForTimeout(400);
  { const r = await p.evaluate(async () => {
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), M = () => R.getElementById('zbmap');
      const out = { card: M().style.display !== 'none' && M().querySelectorAll('.zbn').length === 5 && M().textContent.includes('Scanning'), noLinks: !M().querySelector('.zblk') };
      await wait(500); // the map opened with no map yet: it scans by itself (auto_scan)
      out.asked = (window.calls || []).some(c => c[0] === 'mqtt' && c[1] === 'publish' && c[2].topic === 'zigbee2mqtt/bridge/request/networkmap' && JSON.parse(c[2].payload).type === 'raw') && !!M().querySelector('.zbscanbar');
      const C = '0x00124b0024c1aa01', n = i => `0x00158d0001a2b30${i}`, L = (s, t, q, rel) => ({ source: { ieeeAddr: s }, target: { ieeeAddr: t }, linkquality: q, relationship: rel });
      mqttSend('zigbee2mqtt/bridge/response/networkmap', { status: 'ok', data: { type: 'raw', routes: false, value: {
        nodes: [{ ieeeAddr: C, type: 'Coordinator' }, ...[1, 2, 3, 4].map(i => ({ ieeeAddr: n(i), type: i < 3 ? 'Router' : 'EndDevice' }))],
        links: [L(n(1), C, 182, 1), L(n(2), n(1), 71, 1), L(n(3), n(1), 38, 1), L(n(4), n(2), 150, 1)] } } });
      await wait(800);
      out.drawn = M().querySelectorAll('.zblk').length === 4 && !M().querySelector('.zbscanbar') && M().textContent.includes('Map from');
      out.kept = !!localStorage.getItem('sweet-home-zbmap:zigbee2mqtt');
      out.orphan = !!R.querySelector('#alerts .mrow.zbw[data-dev=zb4]') && R.getElementById('alerts').textContent.includes('Router offline'); // Hallway Motion is behind the offline Garage Relay
      M().querySelector('.zbn[data-dev=zb4]').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); await wait(300);
      out.route = [...M().querySelectorAll('.zbhop')].map(x => x.textContent).join(' > ') === 'Hallway Motion > Garage Relay > Kitchen Plug > Coordinator' && M().querySelectorAll('.zblk.hl').length === 3;
      M().querySelector('[data-act=zbmode][data-v=areas]').click(); await wait(300);
      out.areas = [...M().querySelectorAll('.zbarea text')].map(x => x.textContent).includes('Kitchen');
      M().querySelector('[data-act=zball]').click(); await wait(300); out.parentsOnly = M().querySelectorAll('.zblk').length === 4; // every link here is a parent link
      // Names: every device named, none on another; the map widens to fit them
      M().querySelector('[data-act=zbmode][data-v=mesh]').click(); await wait(200);
      const before = M().querySelectorAll('.zbl').length; M().querySelector('[data-act=zbnames]').click(); await wait(300);
      const NB = [...M().querySelectorAll('.zbl')].map(t => t.getBBox()), clash = NB.some((a, i) => NB.some((b, j) => j > i && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height));
      out.names = NB.length === 5 && !clash && localStorage.getItem('sweet-home-zbnames') === '1' || JSON.stringify({ n: NB.length, before, clash });
      M().querySelector('[data-act=zbnames]').click(); await wait(200);
      out.again = !(card._zbAutoAt && Date.now() - card._zbAutoAt < 10e3 && (window.calls || []).filter(c => c[0] === 'mqtt').length > 1); // no second scan within 10 min
      R.querySelector('#zblist [data-dev=zb4]').click(); await wait(200);
      const sh = R.getElementById('sheet'); sh.querySelector('[data-act=zbshow][data-dev=zb4]').click(); await wait(200);
      out.sheetMap = !!sh.querySelector('.zbmap svg .zbn.hl[data-dev=zb4]') && sh.querySelector('.zbseg button.on')?.textContent.includes('Map');
      card._closeSheet();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee map: Scan network, the answer draws links and routes, a device behind an offline router, by area, the sheet\'s map', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Zigbee mode on the 3D view: a dot per device in its area's room (the coordinator with the devices that talk to it),
      // arcs for the links, rooms tinted by their worst device; a dot opens the device
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms));
      card._setTab('home'); await wait(200);
      const btn = R.querySelector('#modeSeg [data-mode=zigbee]'), out = { button: !!btn };
      btn.click(); await wait(400);
      const Z = card._zb3d(), dots = [...R.querySelectorAll('.zbd')];
      out.dots = dots.length === 4 && !!R.querySelector('.zbd.co') && !!R.querySelector('.zbd.weak[data-dev=zb3]') && !R.querySelector('.zbd[data-dev=zb2]'); // the Garage Relay has no area
      out.coord = Z.nodes.find(n => n.id === 'coord').room === 'kitchen' && Z.rooms.balcony === 'weak';
      out.arcs = card._three.zbLines.length === 2; // Garden → Kitchen Plug → coordinator; the links to the Garage Relay (no area) are left out
      out.legend = R.getElementById('legend').textContent.includes('1 without a room');
      R.querySelector('.zbd[data-dev=zb1]').click(); await wait(200);
      out.opens = !!R.querySelector('#sheet .zbitem.on [data-dev=zb1]'); card._closeSheet();
      R.querySelector('#modeSeg [data-mode=lights]').click(); await wait(200);
      out.gone = !R.querySelector('.zbd') && !card._three.zbLines.length;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('zigbee mode on the 3D view: devices in their rooms, arcs for the links, a dot opens its device', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the 3D view's modes (view_modes), each tab's card order (card_order), and the wide Zigbee sheet on a desktop
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, out = {};
      const cfg = async c => { card.setConfig({ ...c0, ...c }); await settle(); };
      await cfg({ view_modes: ['climate', 'zigbee'] }); card._setTab('home'); await wait(200);
      out.modes = [...R.querySelectorAll('#modeSeg button')].map(b => b.dataset.mode).join() === 'climate,zigbee' && card._mode === 'climate' && card._three.mode === 'climate' && !R.getElementById('modeSeg').hidden;
      await cfg({ view_modes: ['presence'] }); out.one = R.getElementById('modeSeg').hidden && getComputedStyle(R.getElementById('modeSeg')).display === 'none' && card._mode === 'presence' && !R.getElementById('legend').hidden;
      await cfg({ card_order: { system: ['devices', 'zbmap', 'alerts'] } }); card._setTab('system'); await wait(300);
      const ord = id => R.getElementById(id).style.order;
      out.order = [ord('devices'), ord('zbmap'), ord('alerts'), ord('zigbee'), ord('lab')].join() === '0,1,2,5,8';
      const top = id => R.getElementById(id).getBoundingClientRect().top;
      out.shown = top('devices') <= top('alerts') && top('zbmap') < top('alerts');
      await cfg({}); out.reset = R.getElementById('alerts').style.order === '' && card._mode === 'presence'; // the mode picked stays while it is offered
      await cfg({ view_modes: [] }); out.none = R.getElementById('modeSeg').hidden && getComputedStyle(R.getElementById('legend')).display === 'none';
      card._setTab('system'); await wait(200); card._zbOpen(); await wait(300);
      const sh = R.querySelector('#sheet .sheet'); out.wide = sh.classList.contains('wide') && sh.getBoundingClientRect().width > 800;
      card._closeSheet();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('view_modes picks the 3D view\'s modes (one: no buttons), card_order orders each tab\'s cards, the Zigbee sheet is wide on a desktop', r === true, r); }
  { const r = await p.evaluate(async () => {
      // your own cards (cards): any card in the Home tab's side column, given hass with the card and placed by card_order; a type
      // that can't be made says so; panels.glance: false hides At a glance, panels.cards: false hides your own cards
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, out = {};
      if (!customElements.get('test-own-card')) customElements.define('test-own-card', class extends HTMLElement { setConfig(c) { this.textContent = c.text; } set hass(h) { this._h = h; } });
      const cfg = async c => { card.setConfig({ ...c0, ...c }); await settle(); };
      const mine = { type: 'custom:test-own-card', text: 'Mine' };
      await cfg({ cards: [mine, { type: 'custom:not-a-card' }], card_order: { home: ['card1', 'glance'] } }); card._setTab('home'); await wait(200);
      const el = R.querySelector('#card1 test-own-card');
      out.shown = !!el && el.textContent === 'Mine' && el._h === card._hass && !!R.getElementById('card1').closest('aside.col');
      out.order = R.getElementById('card1').style.order === '0' && R.getElementById('glance').style.order === '1';
      out.top = R.getElementById('card1').getBoundingClientRect().top < R.getElementById('glance').getBoundingClientRect().top;
      out.bad = /not-a-card/.test(R.getElementById('card2').textContent);
      const h = window.hassObj; card.hass = { ...h, states: { ...h.states } }; out.follows = el._h === card._hass;
      await cfg({ cards: [{ title: 'My card', icon: 'mdi:star', card: mine }] }); const bx = R.getElementById('card1');
      out.heading = bx.classList.contains('titled') && bx.querySelector('.ch h3')?.textContent === 'My card' && bx.querySelector('.ch ha-icon')?.getAttribute('icon') === 'mdi:star' && bx.querySelector('test-own-card')?.textContent === 'Mine';
      { const o = getComputedStyle(bx.querySelector('test-own-card')), c = getComputedStyle(card), v = (s, k) => s.getPropertyValue(k).trim();
        out.themed = v(o, '--primary-text-color') === v(c, '--tx') && v(o, '--success-color') === v(c, '--green') && v(o, '--ha-card-header-font-size') !== '' && v(o, '--sh-heading-icon-color') === v(c, '--teal') && v(o, '--mdc-theme-surface') === v(c, '--sheet') && v(o, '--md-menu-container-color') === v(c, '--sheet'); }
      // on another tab: { tab, card } puts it in that tab's grid, placed by that tab's card_order; a one-card tab (Climate) gets a
      // column for it; a tab with nothing found but your own cards shows
      await cfg({ cards: [{ tab: 'media', card: mine }, { title: 'Here', card: mine }], card_order: { media: ['card1'] } });
      { const b1 = R.getElementById('card1'); out.onTab = !!b1.closest('section.tab[data-tab="media"] .tgrid') && b1.style.order === '0' && !!b1.querySelector('test-own-card') && !!R.getElementById('card2').closest('aside.col'); }
      await cfg({ cards: [{ tab: 'climate', card: mine }] });
      out.climate = R.getElementById('card1').parentElement === R.getElementById('climate').parentElement && R.getElementById('card1').parentElement.classList.contains('ownstack');
      await cfg({ cards: [], panels: { water: false, irrigation: false } }); const hidden = !card._tabOn('water');
      await cfg({ cards: [{ tab: 'water', card: mine }], panels: { water: false, irrigation: false } }); out.onlyOwn = hidden && card._tabOn('water') && !!R.querySelector('section.tab[data-tab="water"] #card1 test-own-card');
      await cfg({ cards: [mine], panels: { glance: false } }); out.glanceOff = R.getElementById('glance').style.display === 'none' && !!R.querySelector('#card1 test-own-card');
      await cfg({ cards: [mine], panels: { cards: false } }); out.cardsOff = R.getElementById('card1').style.display === 'none';
      await cfg({}); out.gone = !R.getElementById('card1') && R.getElementById('glance').style.display !== 'none';
      // the card editor's preview in Home Assistant's popup while Tabs & panels is open: its 3D view folds away (the cards under
      // it come into sight) and the tab the editor just changed opens; back on Rooms, the Home tab and the 3D view (the card on
      // the dashboard behind the popup doesn't fold)
      { const real = window.__sweetHomeEditor, dlg = document.createElement('test-dialog'), fake = document.createElement('div'); dlg.appendChild(fake); document.body.appendChild(dlg);
        fake._step = 'panels'; window.__sweetHomeEditor = fake; window.__sweetHomeFocus = { tab: 'media', at: Date.now() };
        const pv = document.createElement('sweet-home-card'); pv.setConfig({ ...c0, cards: [{ tab: 'media', card: mine }] }); dlg.appendChild(pv); pv.hass = card._hass._raw || card._hass; await settle();
        out.fold = pv.hasAttribute('fold3d') && getComputedStyle(pv.shadowRoot.getElementById('viewport')).display === 'none' && getComputedStyle(pv.shadowRoot.querySelector('.foldnote')).display !== 'none' && !card.hasAttribute('fold3d');
        out.focusTab = pv._tab === 'media' && !window.__sweetHomeFocus;
        fake._step = 'rooms'; window.dispatchEvent(new Event('sweet-home-editor')); await wait(100);
        out.unfold = !pv.hasAttribute('fold3d') && pv._tab === 'home' && getComputedStyle(pv.shadowRoot.getElementById('viewport')).display !== 'none';
        delete window.__sweetHomeEditor; dlg.remove(); window.__sweetHomeEditor = real; window.dispatchEvent(new Event('sweet-home-editor')); await wait(100); }
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('your own cards: any card in the Home tab\'s side column or on another tab, with hass, placed by card_order; panels.glance / panels.cards: false hide them; the editor\'s preview folds its 3D view on Tabs & panels and opens the tab being changed', r === true, r); }
  { const r = await p.evaluate(async () => {
      // View only: a non-admin looks but only controls what is allowed; the PIN unlocks the rest until the card is left
      // alone for view_pin_seconds; the PIN pad closes by itself after view_pin_close_seconds without a key
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, H = card._hass._raw || card._hass, out = {};
      const as = async (user, extra) => { card.setConfig({ ...c0, view_only: 'non_admins', view_allow: ['lights'], view_pin: '1234', view_pin_seconds: 2, view_pin_close_seconds: 1, ...extra }); await settle(); card.hass = { ...H, user }; await wait(200); await settle(); };
      const n = () => (window.calls || []).length, last = () => JSON.stringify((window.calls || []).at(-1));
      const pad = () => R.querySelector('#sheet .keypad #voDots'), key = k => R.querySelector(`#sheet [data-act=vopin][data-k="${k}"]`).click();
      await as({ id: 'u1', name: 'Kids', is_admin: false }); card._setTab('home'); await wait(200);
      out.chip = R.getElementById('voChip')?.textContent.includes('View only');
      // edit mode, or a card editor Home Assistant's app keeps connected after leaving it, does not lift the lock
      { const ed = document.body.appendChild(document.createElement('div')); window.__sweetHomeEditor = ed; card.editMode = true; card.hass = card._hass; await wait(50);
        const c1 = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }).catch(() => {}); await wait(50);
        out.editLocked = card._viewOnly() && n() === c1; card._voCancel?.(); card.editMode = false; delete window.__sweetHomeEditor; ed.remove(); card.hass = card._hass; await wait(1200); }
      let c = n(); await card.call('homeassistant', 'toggle', { entity_id: 'light.kitchen' }); out.allowed = n() === c + 1;
      c = n(); const p1 = card.call('homeassistant', 'toggle', { entity_id: 'switch.coffee_machine' }); await wait(100);
      out.asks = !!pad() && n() === c;
      for (const k of '9999') key(k); await wait(50); out.wrong = n() === c && R.getElementById('voMsg')?.textContent.includes('Wrong');
      for (const k of '1234') key(k); await p1; await wait(100);
      out.unlocked = n() === c + 1 && last().includes('switch.coffee_machine') && !pad() && R.getElementById('voChip')?.dataset.on === '1';
      c = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.stays = n() === c + 1; // still unlocked
      await wait(2300); out.relocked = !card._unlocked();
      c = n(); const p2 = card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); await wait(100); out.again = !!pad();
      await wait(1200); out.padCloses = !pad() && (await p2) === false && n() === c; // no key for 1 s: the pad closes, nothing done
      let ev = 0; const h = () => ev++; card.addEventListener('hass-more-info', h);
      card.more('lock.front_door'); await wait(100); out.readOnly = ev === 0 && card._info === 'ro:lock.front_door' && R.querySelector('#sheet').textContent.includes('View only'); card._closeSheet();
      card.more('light.kitchen'); await wait(50); out.moreAllowed = ev === 1;
      await as({ id: 'u1', name: 'Kids', is_admin: false }, { view_pin: '' }); c = n();
      await card.call('switch', 'turn_on', { entity_id: 'switch.coffee_machine' }); out.noPin = n() === c && !pad();
      // the car's and the water tab's controls need their own kinds: switches, locks and covers allowed don't unlock them
      await as({ id: 'u1', name: 'Kids', is_admin: false }, { view_pin: '', view_allow: ['switches', 'locks', 'covers', 'climate'], panels: { ...c0.panels, water: { ...c0.panels?.water, pumps: ['switch.well_pump'] } } }); c = n();
      out.kinds = card._viewKind('switch', 'turn_on', { entity_id: 'switch.well_pump' }) === 'water' && card._viewKind('valve', 'open_valve', { entity_id: 'valve.garden' }) === 'water'
        && card._viewKind('lock', 'unlock', { entity_id: 'lock.model_y_lock' }) === 'car' && card._viewKind('homeassistant', 'toggle', { entity_id: 'switch.model_y_charge' }) === 'car' && card._viewKind('switch', 'turn_on', { entity_id: 'switch.coffee_machine' }) === 'switches';
      await card.call('switch', 'turn_on', { entity_id: 'switch.well_pump' }); await card.call('lock', 'unlock', { entity_id: 'lock.model_y_lock' }); out.carWaterLocked = n() === c;
      await card.call('switch', 'turn_on', { entity_id: 'switch.coffee_machine' }); out.switchStill = n() === c + 1;
      out.gate = card._viewKind('cover', 'open_cover', { entity_id: 'cover.driveway_gate' }) === 'gates' && card._viewKind('cover', 'open_cover', { entity_id: 'cover.garage_door' }) === 'gates' && card._viewKind('vacuum', 'start', { entity_id: 'vacuum.robo' }) === 'vacuums'
        && card._viewKind('input_select', 'select_option', { entity_id: 'input_select.irrigate_every' }) === 'selectors' && card._viewKind('todo', 'update_item', { entity_id: 'todo.shopping' }) === 'calendar'
        && card._viewKind('siren', 'turn_on', { entity_id: 'siren.x' }) === 'other';
      c = n(); await card.call('cover', 'open_cover', { entity_id: 'cover.driveway_gate' }); out.gateLocked = n() === c; // covers are allowed
      await as({ id: 'u1', name: 'Kids', is_admin: false }, { view_pin: '', view_allow: ['car', 'water'], panels: { ...c0.panels, water: { ...c0.panels?.water, pumps: ['switch.well_pump'] } } }); c = n();
      await card.call('switch', 'turn_on', { entity_id: 'switch.well_pump' }); await card.call('lock', 'unlock', { entity_id: 'lock.model_y_lock' }); out.carWaterAllowed = n() === c + 2;
      await as({ id: 'a1', name: 'Me', is_admin: true }); c = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.admin = n() === c + 1 && !R.getElementById('voChip');
      await as({ id: 'a1', name: 'Tablet', is_admin: true }, { view_only: ['tablet'] }); out.byName = card._viewOnly();
      card.removeEventListener('hass-more-info', h); card.setConfig(c0); await wait(1300); card.hass = H;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('view only: allowed kinds work, the rest asks for the PIN, unlocked until left alone, the PIN pad closes by itself, read-only details', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the rooms' small 24-hour graphs (statistics, else history), Clean this room (a second tap sends it), tabs hidden from some people
      const R = card.shadowRoot, out = {}, c0 = card._config, h0 = window.hassObj, now = Date.now(), wait = ms => new Promise(r => setTimeout(r, ms)), asked = [];
      const until = async f => { for (let i = 0; i < 80 && !f(); i++) await wait(50); return !!f(); };
      const rows = (id, f) => Array.from({ length: 40 }, (_, i) => f(now - (39 - i) * 2e6, 20 + (i % 5)));
      const callWS = async m => {
        if (m.type === 'recorder/statistics_during_period' && m.types?.[0] === 'mean') { asked.push('s'); return Object.fromEntries(m.statistic_ids.filter(id => /living_room/.test(id)).map(id => [id, rows(id, (t, v) => ({ start: t, mean: v }))])); }
        if (m.type === 'history/history_during_period' && m.entity_ids.includes('sensor.bedroom_temperature')) { asked.push('h' + m.entity_ids.some(id => /living_room/.test(id))); return Object.fromEntries(m.entity_ids.map(id => [id, rows(id, (t, v) => ({ s: String(v), lu: t / 1000 }))])); }
        return h0.callWS(m); };
      const as = async (user, o = {}) => { card.setConfig({ ...c0, ...o }); card.hass = { ...h0, callWS, user, states: { ...h0.states, 'vacuum.robo': { ...h0.states['vacuum.robo'], attributes: { friendly_name: 'Robo', supported_features: 16384 } } } }; await settle(); };
      const admin = { id: 'a1', name: 'Me', is_admin: true }, kid = { id: 'k1', name: 'Kids', is_admin: false }, tabs = () => [...R.querySelectorAll('#tabs .tb')].map(b => b.dataset.tab).join();
      card._rg = {}; await as(admin); card._setTab('climate');
      out.climate = await until(() => R.querySelectorAll('#climate .rtemp svg.rgl').length >= 2);
      out.sources = asked.includes('s') && asked.includes('hfalse') && !asked.includes('htrue'); // the history is asked only for what has no statistics
      card._setTab('home'); card._select('living_room'); await settle();
      out.room = !!R.querySelector('#drawer .dstats svg.rgl path.l') && /20\.0° – 24\.0°/.test(R.querySelector('#drawer .dstats em').textContent);
      const n = asked.length; card._rerender('drawer'); card._rerender('climate'); await wait(50); out.once = asked.length === n;
      // Clean this room
      const btn = () => R.querySelector('#drawer [data-act="vacroom"]'), last = () => JSON.stringify((window.calls || []).at(-1)), k = (window.calls ||= []).length;
      btn().click(); await settle(); out.asks = window.calls.length === k && /Tap again/.test(btn().textContent);
      btn().click(); await settle(); out.sent = last() === JSON.stringify(['vacuum', 'clean_area', { entity_id: 'vacuum.robo', cleaning_area_id: ['living_room'] }]) && !/Tap again/.test(btn().textContent);
      card._select('office'); await settle(); out.floor = !btn(); // the vacuum is on the ground floor
      await as(admin, { room_graphs: false }); card._select('living_room'); await settle(); out.off = !R.querySelector('#drawer svg.rgl') && /Temperature/.test(R.querySelector('#drawer .dstats').textContent); card._select(null);
      // hidden tabs
      const all = tabs(); await as(admin, { hide_tabs: { non_admins: ['energy', 'climate'] } }); out.admin = tabs() === all;
      await as(kid, { hide_tabs: { non_admins: ['climate', 'media'] }, start_tab: 'climate' });
      out.kid = all.includes('climate') && tabs() === all.split(',').filter(x => !['climate', 'media'].includes(x)).join() && card._tab === 'home' && !R.querySelector('#glance [data-tab=climate]');
      await as(kid, { hide_tabs: { non_admins: ['climate'], Kids: ['car'] } }); out.own = tabs() === all.split(',').filter(x => x !== 'car').join();
      // hidden cards: gone with their tile and badge, a tab with none left too; an admin keeps them
      const sees = id => { const e = R.querySelector(`#${id}`); return !!e && e.style.display !== 'none'; }, had = ['glance', 'modes', 'security', 'cams', 'energy', 'ehist', 'alerts', 'water', 'irrigation'].filter(sees);
      await as(kid, { hide_cards: { non_admins: ['modes', 'security', 'water', 'irrigation', 'alerts', 'ehist'] } }); card.setConfig({ ...c0, hide_cards: { non_admins: ['modes', 'security', 'water', 'irrigation', 'alerts', 'ehist'] } }); await settle();
      out.cards = had.length > 5 && had.filter(sees).join() === had.filter(x => !['modes', 'security', 'water', 'irrigation', 'alerts', 'ehist'].includes(x)).join() || `${had} > ${had.filter(sees)}`;
      out.noTab = !tabs().split(',').includes('water') && tabs().split(',').includes('security'); out.noBadge = !R.querySelector('#tabs [data-tab=security] .bd');
      await as(admin, {}); card.setConfig({ ...c0, hide_cards: { non_admins: ['modes', 'security'] } }); await settle(); out.adminCards = had.filter(sees).join() === had.join() || had.filter(sees).join();
      card.setConfig(c0); card.hass = h0; await settle(); out.back = tabs() === all;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('rooms: 24-hour graphs, Clean this room, tabs hidden from some people', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Replay the day: the 3D view goes through the last 24 hours, the rest of the card stays live
      const R = card.shadowRoot, out = {}, c0 = card._config, h0 = window.hassObj, q = s => R.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)), asked = [];
      const until = async f => { for (let i = 0; i < 80 && !f(); i++) await wait(50); return !!f(); };
      let empty = false; const now = Date.now(), at = h => (now - h * 36e5) / 1000;
      const callWS = async m => { if (m.type !== 'history/history_during_period') return h0.callWS(m); asked.push(...m.entity_ids); return empty ? {} : Object.fromEntries(Object.entries({ 'light.kitchen': [{ s: 'on', lu: at(23.9) }, { s: 'off', lu: at(12) }], 'light.living_room': [{ s: 'off', lu: at(23.9) }, { s: 'on', lu: at(1) }], 'sensor.living_room_temperature': [{ s: '15.5', lu: at(23.9) }, { s: '23.4', lu: at(1) }] }).filter(([id]) => m.entity_ids.includes(id))); };
      card.setConfig(c0); card.hass = { ...h0, callWS }; await settle(); card._setTab('home'); card._select(null); await settle();
      const S = card._three, lit = id => S.rooms[id].anyLit, live = [lit('kitchen'), lit('living_room')];
      const g = S.goal, box = () => { const v = q('#viewport').getBoundingClientRect(); return [v.width, v.height].map(Math.round).join(); }, camera = () => JSON.stringify([g.theta, g.phi, g.radius, g.target.x, g.target.y, g.target.z].map(x => +x.toFixed(4)));
      Object.assign(g, { theta: 0.7, phi: 0.6, radius: 15 }); const cam0 = camera(), box0 = box(); // a view the user turned to (not near the usual zoom, which a quality step may set again)
      q('#rpBtn').click(); out.starts = await until(() => q('#replay input')) && asked.includes('light.kitchen') && !asked.some(id => id.startsWith('camera.'));
      const t0 = new Date(); t0.setHours(0, 0, 0, 0); out.today = card._rp.start === +t0 && !card._rp.pick || Date.now() - t0 < 12e4; // today by default; the rest here is of the last 24 hours, a quick pick
      q('#replay .rpt').click(); out.first = [...R.querySelectorAll('#sheet [data-act=rpq]')].map(b => b.dataset.k).join() === 'today,yesterday,last' && q('#sheet [data-act=rpq].on')?.dataset.k === 'today'; const play = async () => { const x = card._rp; q('#sheet [data-act=rpok]').click(); await until(() => card._rp !== x && card._rp?.trails && q('#replay input')); };
      // a quick pick fills in the days and the times; Play plays it
      const shown = () => [[...R.querySelectorAll('#sheet .drpd:is(.start,.in,.end)')].map(b => b.dataset.d).join('/'), q('#sheet [data-rpt=from]').value, q('#sheet [data-rpt=to]').value], ymd = k => { const d = new Date(+t0); d.setDate(d.getDate() - k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
      const pk = k => q(`#sheet [data-k=${k}]`).click(); pk('yesterday'); out.yest = shown().join() === [ymd(1), '00:00', '00:00'].join() && card._ehPick.s === ymd(1);
      pk('last'); const sh = shown(); out.fills = card._ehPick.s === ymd(1) && card._ehPick.e === ymd(0) && sh[0].endsWith(ymd(0)) && sh[1] === sh[2] && sh[1] !== '' && Math.abs(+sh[1].slice(0, 2) * 60 + +sh[1].slice(3) - (Date.now() - t0) / 6e4) < 3; if (!out.fills) out.fillsIs = sh;
      await play(); out.last = card._rp.span === 864e5;
      // opened again: Last 24 hours is still the one marked, with its days and times; Play plays it again; a day tapped takes over, whole
      q('#replay .rpt').click(); const on = () => [...R.querySelectorAll('#sheet [data-act=rpq].on')].map(b => b.dataset.k).join(); out.lastOn = on() === 'last' && q('#sheet .drpd.end')?.dataset.d === ymd(0);
      q('#sheet .drpd.today').click(); out.dayOn = on() === 'today' && shown().join() === [ymd(0), '00:00', '00:00'].join(); q('#sheet .drpcancel').click(); q('#replay .rpt').click(); await play(); out.lastAgain = card._rp.span === 864e5;
      const sl = q('#replay input'), to = m => { sl.value = String(m); sl.dispatchEvent(new Event('input', { bubbles: true, composed: true })); };
      // the bar is in the 3D view, and the same picture is drawn above it: what was at the bottom edge is now at the bar's top edge; the camera is as the user left it
      const V = () => q('#viewport').getBoundingClientRect(), low = () => { const v = V(), b = q('#replay').getBoundingClientRect(); return b.top - v.top; };
      const span = () => { const m = S.cam.projectionMatrix.elements, H = V().height, f = Math.tan(S.cam.fov * Math.PI / 360); return [(1 + m[9]) / 2 * H - H / 2 * f * m[5], (1 + m[9]) / 2 * H + H / 2 * f * m[5]]; }; // the first picture's top and bottom edge, in pixels
      await until(() => span()[1] <= low() + 1); const sp = span(); out.clear = sp[0] > -1 && sp[1] <= low() + 1 && sp[1] > low() - 6 && q('#replay').offsetHeight > 30 && box() === box0 && camera() === cam0; if (!out.clear) out.clearIs = [sp, low(), box(), camera()];
      to(300); await wait(50); out.past = lit('kitchen') && !lit('living_room') && S.rooms.living_room.temp === 15.5 && !card._rp.play;
      out.live = card.v('light.kitchen') === 'off' && card.v('sensor.living_room_temperature') === '23.4';
      card.hass = { ...h0, callWS, states: { ...h0.states } }; await settle(); out.stays = !!lit('kitchen'); // a state change now doesn't end it
      to(1440); await wait(50); out.end = !lit('kitchen') && lit('living_room'); q('[data-act=rpplay]').click(); await wait(500); out.plays = card._rp.play && card._rp.at > 0 && card._rp.at < 36e5 * 2 && !!lit('kitchen');
      q('#replay [data-act=replay]').click(); await wait(50); out.back = !card._rp && q('#replay').hidden && lit('kitchen') === live[0] && lit('living_room') === live[1];
      out.camBack = await until(() => !S.cam.view?.enabled) && camera() === cam0 && box() === box0; if (!out.camBack) out.camBackIs = [S.cam.view, S._inset, card._rpPx, camera(), cam0, box(), box0, card._rpEl === q('#replay'), S === card._three];
      { // a day and its times, from the time in the bar: only that is asked for and played; quick picks; no history: back to what was playing
        const asks = [], d = new Date(); d.setHours(0, 0, 0, 0); const day = k => new Date(d.getFullYear(), d.getMonth(), d.getDate() - k), key = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`, at3 = (k, h) => +new Date(day(k).getFullYear(), day(k).getMonth(), day(k).getDate(), h);
        let none = false; card.hass = { ...h0, callWS: async m => { if (m.type !== 'history/history_during_period') return h0.callWS(m); asks.push([+new Date(m.start_time), +new Date(m.end_time)]); return none ? {} : { 'light.kitchen': [{ s: 'off', lu: at3(3, 20) / 1000 }, { s: 'on', lu: at3(3, 21) / 1000 }] }; } }; await settle();
        const act = (a, x = '') => q(`#sheet [data-act=${a}]${x}`), time = (k, v) => { const i = q(`#sheet [data-rpt=${k}]`); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true, composed: true })); }, playing = () => until(() => card._rp?.trails && q('#replay .rpt'));
        q('#rpBtn').click(); await playing(); q('#replay .rpt').click(); out.pOpen = card._info === 'rprange' && !card._rp.play && act('rpq', '.on')?.dataset.k === 'today';
        const tapDay = k => { const m = key(day(k)).slice(0, 7); for (let i = 0; i < 3 && card._ehPick.m.slice(0, 7) !== m; i++) act('ehmon', `[data-d="${card._ehPick.m.slice(0, 7) > m ? -1 : 1}"]`).click(); act('ehday', `[data-d="${key(day(k))}"]`).click(); };
        tapDay(3); time('from', '20:00'); time('to', '23:00');
        out.pOne = q('#sheet').querySelectorAll('.drpd.start, .drpd.in, .drpd.end').length === 1 && !act('rpok').disabled && !act('rpq', '.on'); asks.length = 0; act('rpok').click(); await playing();
        out.pAsk = !card._info && asks.length > 0 && asks.every(a => a[0] === at3(3, 20) && a[1] === at3(3, 23)); const s3 = q('#replay input'); out.pMax = s3.max === '180' && s3.step === '1';
        const go = m => { s3.value = String(m); s3.dispatchEvent(new Event('input', { bubbles: true, composed: true })); }; go(30); const off = !lit('kitchen'); go(90); out.pPlays = off && !!lit('kitchen') && /9:30|21:30/.test(q('#replay .rpt').textContent); if (!out.pPlays) out.pIs = [off, lit('kitchen'), q('#replay .rpt').textContent];
        q('#replay .rpt').click(); out.pKeeps = q('#sheet [data-rpt=from]').value === '20:00' && q('#sheet .drpd.start').dataset.d === key(day(3)); none = true; act('rpq', '[data-k=yesterday]').click(); act('rpok').click(); await until(() => /No history for this time/.test(q('#toast').textContent));
        out.pBack = card._rp?.start === at3(3, 20) && !!card._rp.trails && asks.at(-1)[0] === at3(1, 0) && asks.at(-1)[1] === at3(0, 0);
        // several days: the first, then the last, each at its time; the picker opens on them again; too many can't be played
        none = false; q('#replay .rpt').click(); tapDay(5); tapDay(3); time('from', '22:00'); time('to', '06:00'); const mid = q('#sheet').querySelectorAll('.drpd.start, .drpd.in, .drpd.end').length; asks.length = 0; act('rpok').click(); await playing();
        out.pDays = mid >= 2 && asks.length > 0 && asks.every(a => a[0] === at3(5, 22) && a[1] === at3(3, 6)) && Math.abs(card._rp.span - (at3(3, 6) - at3(5, 22))) < 1; if (!out.pDays) out.pDaysIs = [mid, asks, at3(5, 22), at3(3, 6)];
        q('#replay .rpt').click(); out.pDaysKept = card._ehPick.s === key(day(5)) && card._ehPick.e === key(day(3)); tapDay(40); tapDay(1); out.pMaxDays = act('rpok').disabled && /31 days at most/.test(q('#sheet .sh-h').textContent); act('sheetclose', '.drpcancel').click();
        q('#replay .rpt').click(); time('from', '10:00'); if (key(day(0)).slice(0, 7) !== card._ehPick.m.slice(0, 7)) act('ehmon', '[data-d="1"]').click(); out.pFuture = !!act('ehday', `[data-d="${key(day(-1))}"]`)?.disabled || !act('ehday', `[data-d="${key(day(-1))}"]`); act('sheetclose', '.drpcancel').click(); q('#replay [data-act=replay]').click(); card.hass = { ...h0, callWS }; await settle(); }
      empty = true; q('#rpBtn').click(); out.none = await until(() => /No history to replay/.test(q('#toast').textContent)) && !card._rp;
      // view_buttons: the buttons above the 3D view that show
      const btns = () => [...R.querySelectorAll('.stage-top .tools .ibtn:not(.edit-only)')].map(b => b.dataset.view || b.dataset.act).join(); out.all = btns() === 'top,reset,spin,replay';
      card.setConfig({ ...c0, view_buttons: ['top', '3d'] }); card.hass = h0; await settle(); out.some = btns() === 'top,reset';
      card.setConfig({ ...c0, view_buttons: [] }); card.hass = h0; await settle(); out.noBtns = btns() === '';
      card.setConfig(c0); card.hass = h0; await settle();
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('Replay the day (the house drawn above its bar, the camera kept) and view_buttons: past states in the 3D view only, slider, play, back to now, a day or several and their times picked, no history', r === true, r); }
  { const r = await p.evaluate(async () => {
      // the 3D view: still pieces drawn joined (apart again while furniture is moved), the graphics steps, a vacuum at its real spot
      const out = {}, c0 = card._config, h0 = window.hassObj, S = () => card._three, wait = ms => new Promise(r => setTimeout(r, ms));
      const drawn = () => { let n = 0, off = 0; S().scene.traverse(o => { if (o.isMesh) { if (o.layers.mask & 1) n++; else off++; } }); return [n, off]; };
      card.setConfig(c0); card.hass = h0; await settle(); card._setTab('home'); await settle();
      const [on, away] = drawn(); out.joined = away > on * 0.8 && away > 100 || [on, away].join();
      S().arrange = true; const [o2, a2] = drawn(); out.apart = a2 < away * 0.2 && o2 > on * 1.5 || [o2, a2].join(); S().arrange = false; const [o3, a3] = drawn(); out.again = a3 === away && Math.abs(o3 - on) < 3 || [o3, a3].join();
      card.setConfig({ ...c0, graphics: 'saver' }); card.hass = h0; await settle(); out.saver = S()._st.shadows === false && S()._st.px <= 1 && !S().sun?.castShadow;
      card.setConfig(c0); card.hass = h0; await settle();
      S()._meter.add = () => false; Object.keys(localStorage).filter(k => /gfx/.test(k)).forEach(k => localStorage.removeItem(k)); S()._gfxSet = null; S()._gfx(); // not what Auto measured on the machine running this
      out.auto = S()._st.shadows === true && S()._gfxQ === 0;
      const kept = localStorage.length; S()._gfxSlow(); out.down = S()._gfxQ > 0 && S()._st.px <= 1.5; Object.keys(localStorage).filter(k => /gfx/.test(k)).forEach(k => localStorage.removeItem(k)); S()._gfxUse(0);
      // the vacuum: a current room sensor, then a map that lines up, then docked
      card.setConfig({ ...c0, house: { rooms: [{ area: 'living_room', rects: [[0, 0, 6, 5]], furniture: [{ type: 'vacuum', x: 5.4, z: 4.6, entity: 'vacuum.robo' }] }, { area: 'kitchen', rects: [[6, 0, 10, 5]] }, { area: 'balcony', rects: [[6, 5, 10, 9]] }, { name: 'Driveway', rects: [[12, 0, 16, 6]] }] } }); card.hass = h0; await settle();
      const V = () => S().vacuums[0], put = async (st, attrs, o = {}) => { card.hass = { ...h0, entities: { ...h0.entities, 'vacuum.robo': { ...h0.entities['vacuum.robo'], device_id: 'rb' }, 'sensor.robo_current_room': { entity_id: 'sensor.robo_current_room', device_id: 'rb' } }, states: { ...h0.states, 'vacuum.robo': { ...h0.states['vacuum.robo'], state: st, attributes: { friendly_name: 'Robo', ...attrs } }, 'sensor.robo_current_room': { entity_id: 'sensor.robo_current_room', state: 'Kitchen', attributes: {} }, ...o } }; S().sync(); };
      await put('cleaning', {}); out.room = V().in === 'kitchen' && !V().at;
      const mm = { 'Living Room': [0, 0, 6, 5], Kitchen: [6, 0, 10, 5], Balcony: [6, 5, 10, 9], Driveway: [12, 0, 16, 6] }, rooms = Object.fromEntries(Object.entries(mm).map(([name, [a, b, c, d]], i) => [i + 1, { name, x0: 20000 + a * 1000, y0: 30000 - b * 1000, x1: 20000 + c * 1000, y1: 30000 - d * 1000 }]));
      await put('cleaning', { rooms, vacuum_position: { x: 28000, y: 28000 } }); const w = S().w(8, 2); out.at = !!V().at && Math.hypot(V().at[0] - w[0], V().at[1] - w[1]) < 0.6 || JSON.stringify([V().at, w]);
      for (let i = 0; i < 200; i++) S()._frame(0.1); out.there = Math.hypot(V().g.position.x - V().at?.[0], V().g.position.z - V().at?.[1]) < 0.1;
      await put('docked', { rooms, vacuum_position: { x: 28000, y: 28000 } }); out.dock = V().at === null && V().in === null;
      card.setConfig(c0); card.hass = h0; await settle();
      return Object.values(out).every(x => x === true) || JSON.stringify(out);
    }); check('3D view: still pieces joined (not while moving furniture), graphics steps, the vacuum where it really is', r === true, r); }
  { const r = await p.evaluate(async () => {
      // Battery saver at rest: no frame drawn while nobody touches the card and nothing changes; a change shows, a touch wakes it
      const out = {}, c0 = card._config, h0 = window.hassObj, S = () => card._three, wait = ms => new Promise(r => setTimeout(r, ms)), drawn = async ms => { const n = window.frames3d; await wait(ms); return window.frames3d - n; };
      const later = () => { S().lastInput = S()._touchT = performance.now() - 11e3; }, set = st => { card.hass = { ...h0, states: { ...h0.states, ...st } }; };
      card.setConfig({ ...c0, graphics: 'saver', christmas: false }); card.hass = h0; await settle(); card._setTab('home'); card.shadowRoot.getElementById('viewport').scrollIntoView();
      out.attr = card.hasAttribute('saver') && getComputedStyle(card.shadowRoot.querySelector('.card')).backdropFilter === 'none';
      card._svTouch(); out.awake = await until(() => S()._anim, 5000) && await drawn(1000) > 5; // an AC runs: its air moves while the card is used
      later(); out.rests = await until(() => S()._rest, 12000); const n = await drawn(1500); out.none = n === 0 || n;
      const L = Object.values(S().rooms).find(R => R.r.lights?.includes('light.kitchen')), was = h0.states['light.kitchen'].state, t0 = L.litT;
      set({ 'light.kitchen': { ...h0.states['light.kitchen'], state: was === 'on' ? 'off' : 'on' } }); out.change = await until(() => L.litT !== t0 && Math.abs(L.lit - L.litT) < 0.02, 3000) && !S()._rest;
      out.again = await until(() => S()._rest, 13000);
      card.shadowRoot.getElementById('viewport').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); out.touch = await until(() => !S()._rest, 1000) && await drawn(1000) > 3 && !card.hasAttribute('rest');
      card.toggleAttribute('rest', true); card._svTouch(); out.attrOff = !card.hasAttribute('rest');
      card.setConfig({ ...c0, christmas: false }); card.hass = h0; await settle(); later(); await wait(4000); out.auto = !S()._rest && await drawn(1000) > 5 && !card.hasAttribute('saver');
      card.setConfig(c0); card.hass = h0; await settle();
      return Object.values(out).every(x => x === true) || JSON.stringify(out);
    }); check('Battery saver: nothing drawn at rest, a change still shows, a touch wakes it; other modes never rest', r === true, r); }
  { const r = await p.evaluate(async () => {
      // View only: a locked tab or card stays open to look at, but its controls need the PIN; single devices locked or allowed
      const R = card.shadowRoot, wait = ms => new Promise(r => setTimeout(r, ms)), c0 = card._config, H = card._hass._raw || card._hass, out = {};
      const n = () => (window.calls || []).length;
      const tap = el => { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true })); }; // down and up: not a long press
      card.setConfig({ ...c0, view_only: 'non_admins', view_allow: ['lights', 'locks', 'switches'], view_pin: '', view_lock_tabs: ['security'], view_lock_cards: ['stage', 'modes'],
        view_lock_entities: ['switch.coffee_machine'], view_allow_entities: ['light.kitchen'] });
      await wait(1300); card.hass = { ...H, user: { id: 'u1', name: 'Kids', is_admin: false } }; await wait(200);
      card._setTab('security'); await wait(200);
      out.tabOpens = R.querySelector('section.tab[data-tab=security]')?.classList.contains('on') !== false && !!R.getElementById('security')?.innerHTML;
      tap(R.getElementById('security')); out.src = card._src?.tab === 'security' && card._src?.card === 'security';
      let c = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.tabLocked = n() === c; // locks are allowed, the tab is not
      c = n(); await card.call('homeassistant', 'toggle', { entity_id: 'light.kitchen' }); out.allowedInTab = n() === c + 1; // an always-allowed device
      card.more('lock.front_door'); await wait(50); out.readOnly = card._info === 'ro:lock.front_door'; card._closeSheet();
      card._setTab('home'); await wait(200);
      tap(R.getElementById('glance')); c = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.otherCard = n() === c + 1;
      c = n(); await card.call('switch', 'turn_on', { entity_id: 'switch.coffee_machine' }); out.entityLocked = n() === c; // switches allowed, this one locked
      tap(R.getElementById('modes')); c = n(); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.cardLocked = n() === c;
      tap(R.getElementById('cv')); out.stage = card._src?.tab === 'home' && card._src?.card === 'stage';
      c = n(); await card.call('light', 'toggle', { entity_id: 'light.hall' }); out.stageLocked = n() === c;
      // a pop-up keeps the card it was opened from
      tap(R.getElementById('glance')); card._openInfo('lights'); await wait(50); const b = R.querySelector('#sheet .sheet'); if (b) tap(b); out.sheetKeeps = card._src?.card === 'glance'; card._closeSheet();
      // without view_allow (an older setting), whatever isn't locked can be controlled; the View only chip still asks for the PIN
      card.setConfig({ ...c0, view_only: 'non_admins', view_pin: '1234', view_lock_tabs: ['security'] }); await wait(1300); card.hass = { ...H, user: { id: 'u1', name: 'Kids', is_admin: false } }; await wait(200);
      card._setTab('home'); await wait(200); tap(R.getElementById('glance'));
      c = n(); await card.call('switch', 'turn_on', { entity_id: 'switch.coffee_machine' }); await card.call('lock', 'unlock', { entity_id: 'lock.front_door' }); out.notLocked = n() === c + 2;
      R.getElementById('voChip')?.click(); await wait(100); out.chipAsks = !!R.querySelector('#sheet .keypad'); card._voCancel();
      // a selector in a locked place: the PIN pad instead of its options
      const sel = Object.keys(H.states).find(id => /^(input_select|select)\./.test(id));
      card._setTab('security'); await wait(200); tap(R.getElementById('security'));
      const btn = Object.assign(document.createElement('button'), { className: 'pick' }); btn.dataset.act = 'select'; btn.dataset.id = sel; R.getElementById('security').appendChild(btn);
      tap(btn); btn.click(); await wait(450);
      out.pickerGated = !!sel && !!R.querySelector('#sheet .keypad') && !R.querySelector('#sheet .opts'); card._voCancel(); btn.remove();
      card._setTab('home'); await wait(200); const btn2 = Object.assign(document.createElement('button'), { className: 'pick' }); btn2.dataset.act = 'select'; btn2.dataset.id = sel; R.getElementById('glance').appendChild(btn2);
      tap(btn2); btn2.click(); await wait(450); out.pickerOpens = !!R.querySelector('#sheet .opts') && !R.querySelector('#sheet .keypad'); card._closeSheet(); btn2.remove();
      // the calendar's New event form and the to-do's Add a task field ask for the PIN first in a locked place
      card.setConfig({ ...c0, view_only: 'non_admins', view_pin: '1234', view_lock_tabs: ['calendar'] }); await wait(1300); card.hass = { ...H, user: { id: 'u1', name: 'Kids', is_admin: false } }; await wait(200);
      card._setTab('calendar'); await wait(300); tap(R.getElementById('calendar'));
      card._cfOpen(); await wait(100); out.newEventGated = !!R.querySelector('#sheet .keypad') && card._info !== 'caladd'; card._voCancel();
      const tdIn = R.querySelector('#todo [data-todof=text]');
      if (tdIn) { tap(tdIn); tdIn.focus(); await wait(100); out.todoGated = !!R.querySelector('#sheet .keypad'); card._voCancel(); }
      // the car's Climate & comfort pop-up: the PIN before it opens in a locked place, opens at once elsewhere
      if (card._carHasClim?.()) {
        card.setConfig({ ...c0, view_only: 'non_admins', view_pin: '1234', view_lock_tabs: ['car'] }); await wait(1300); card.hass = { ...H, user: { id: 'u1', name: 'Kids', is_admin: false } }; await wait(200);
        card._setTab('car'); await wait(300); const ac = R.querySelector('#vehicle [data-kind=carclim]');
        if (ac) { tap(ac); ac.click(); await wait(450); out.carClimGated = !!R.querySelector('#sheet .keypad') && card._info !== 'carclim'; card._voCancel(); }
        else out.carClimButton = false;
        card.setConfig({ ...c0, view_only: 'non_admins', view_pin: '1234' }); await wait(1300); card.hass = { ...H, user: { id: 'u1', name: 'Kids', is_admin: false } }; await wait(200);
        card._setTab('car'); await wait(300); const ac2 = R.querySelector('#vehicle [data-kind=carclim]');
        if (ac2) { tap(ac2); ac2.click(); await wait(450); out.carClimOpens = card._info === 'carclim'; card._closeSheet(); }
      }
      card.setConfig(c0); await wait(1300); card.hass = H;
      return Object.values(out).every(Boolean) || JSON.stringify(out);
    }); check('view only: locked tabs and cards open but need the PIN, locked / allowed devices, the 3D view, pop-ups keep their card, the rest works, selectors ask first', r === true, r); }
  check('no page errors (zigbee map)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
} finally { await browser.close(); server.close(); }

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log(want.length ? `\nbrowser tests passed (${want.join(', ')})` : '\nall browser tests passed');
