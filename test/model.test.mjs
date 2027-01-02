// Model tests: run with `node test/model.test.mjs` (part of `npm test`). No browser needed.
import assert from 'node:assert/strict';
import { caughtUp } from '../src/relay.js';
import { asked, toCome, soonState } from '../src/soon.js';
import { trail, stateAt, pastState, sunHeight, dayRange, playTime, SPAN } from '../src/replay.js';
import { photoOk, photoScale } from '../src/planphoto.js';
import { hangsOn, curtainSize, curtainInset, blindSize, drapeNow, drapeSet } from '../src/drapes.js';
import { DAY, fromStats, fromHistory, dayLine, sparkPath } from '../src/minigraph.js';
import { hideTabs, tabsHiddenFor } from '../src/usertabs.js';
import { roomVacuums } from '../src/vacroom.js';
import { fitMap, mapRooms, roomNamed, vacSources, vacWhere } from '../src/vacmap.js';
import { DOOR_MATERIALS, PIECE_MATERIALS, pieceColor, pieceMaterial, topColor, doorMaterial, doorColor, grain, grainUV } from '../src/doormat.js';
import { zigbeeModel, zbStatus, zbSummary, zbSource, zbConfig, ieeeKey, z2mMap, zbRoute } from '../src/zigbee.js';
import { VIEW_MODES, CARD_ORDER, tankRate } from '../src/model.js';
import { calItems, calDue, eventColor, isWaste, dayOffset, calRange, onDay, dayLayout, monthWeeks, viewRange, viewStep, firstWeekday, eventData, todoSort, todoLate, calTab, ymd } from '../src/calendar.js';
import { configEntities, brokenEntities, repairsPlan, issueIdOf, issueOf, isEntityId, dashKey, similarEntity } from '../src/repairs.js';
import { CAR_MODELS, CAR_BODIES, carModel, carKind, guessModel, carFind, seatLevel, seatStep, levelWord, sinceCharge } from '../src/car.js';
import { carSide } from '../src/carart.js';
import { faceName, faceSensors, lastFace } from '../src/faces.js';
import { isPeopleCount, peopleSensors, peopleIn } from '../src/people.js';
import { appOf, appKey, isNoise, appTimes, appList, appNaming, setAppName, historyRows } from '../src/appuse.js';
import { recordOf, rowsOf, kindOf as seenKind, eventsOf, seenAt, marks, nextEvent, snap, pieces, toVideo, toTime, windowOf, saveRange, unseenOf, nextPiece, hourOf, hourKey, hoursOf, nextHour, vodPath, mp4Path, picPath, previewDir, previewPath, previewsOf, previewAt, clipOf, doorCamera, playbackMode, LEAD } from '../src/playback.js';
import { camBase, cameraSensors, plateText } from '../src/cameras.js';
import { tvApp, isApp, appSource, appPackage, moonfinLink, moonfinAdb, linkRefused, sameItem } from '../src/tvapp.js';
import { brands, moreBrands } from './brands.mjs';
import { fireState, fireColors, plainFire } from '../src/fireplace.js';
import { fireArt } from '../src/fireart.js';
import { standsFor, deviceNames, fireList, appliancesIn, readDevice, pieceDevice, pieceLinks, kindOf, nameKind, deviceIndex, toMinutes, keyOf, rolesOf } from '../src/devcard.js';
import { APPLIANCES, applianceBox, applianceH, applianceY, runs, doorOpen, topUnder } from '../src/appliances.js';
import { PIECE_GROUPS, ALL_PIECES, groupPieces, groupsOnce, groupFor, findPieces } from '../src/palette.js';
import { xmasMode, xmasOn, outerWalls, bulbsAlong, treeSpot, BULB_COLORS, garland, santaHat, wreath, holly, snowCorner, snowStrip, snowCap, cornerSprig, warmStrand, sideStrand, swag, hollyBadge, xmasCss, svgUrl } from '../src/christmas.js';
import { GADGETS, airLevel, bedSensors, bedState, climateState, gadgetBox, gadgetH, gadgetRoles, gadgetSig, gadgetState, gadgetY, wordLevel } from '../src/gadgets.js';
import { STAIR_SHAPES, stairLines, stairPlan, stairWell, turns } from '../src/stairs.js';
import { devArt } from '../src/devart.js';
import { dashNames, setDashName, oneName } from '../src/names.js';
import { gfxOf, gfxStart, gfxDown, pxOf, frameDt, resting, GfxMeter, STEPS, SAVER } from '../src/gfx.js';
import { movingParts } from '../src/batch.js';
import { SAFETY_KINDS, safetyConfig, safetySensors, safetyNow } from '../src/safety.js';
import { t, setLang, loadLang, uiLang, isRTL, DICTS, LANGS } from '../src/i18n.js';
import { HOUR, MIN5, chargeMeter, gridPrice, pricePicked, priceFactor, powerFactor, kwhBy, meanBy, ratioBy, joinRows, sumRows, findCharges, monthsBack, yearsBack } from '../src/carcost.js';
import { energySources, sumSeries, spkHideRead, spkHideWrite, energyMode, energyShow, powerSplit, nestDevices, meterMax, inMeter, devLimit, ownPart, gauges, lowCarbon, compareSum, forecastSum, costFromPrice, findBatteryLevel, monthStart, dayPower, fillGaps, wattsPer } from '../src/energysrc.js';
import { pickMonths, pickYears, pickDay, pickedRange, pickGrid, pickMonth, stepMonth } from '../src/daterange.js';
import { parseColor, apart, haTheme, haThemeCss, recolour, shadowFor, cardModCss, haInline, HA_OUT } from '../src/hatheme.js';
import { tlEvents, tlStats, tlWindows, tlSpans, tlIsOff, tlIsPulse } from '../src/panels/timeline.js';
import { buildModel, discoverRoom, roleOf, registry, roomWords, autoFurnitureConfig, furnEntities, floorLevels, roomOutline, polyRects, extraWalls, cleanConfig, lightRegions, lightPlaces, zonesClash, placesClash, placePts, FURN_TYPES } from '../src/model.js';
import { rgbOf, barColor } from '../src/statusbar.js';
// is there a wall running beside the middle part of segment g (within 0.3 m, roughly its direction)?
const wallBeside = (walls, [x1, z1, x2, z2], lvl = 0) => { const gx = x2 - x1, gz = z2 - z1, gl = Math.hypot(gx, gz); return [0.4, 0.5, 0.6].some(f => { const px = x1 + gx * f, pz = z1 + gz * f; return walls.some(w => { if ((w[5] ?? 0) !== lvl) return false; const dx = w[2] - w[0], dz = w[3] - w[1], L = Math.hypot(dx, dz); if (!L || Math.abs(dx * gx + dz * gz) / (L * gl) < 0.5) return false; const t = Math.max(0, Math.min(1, ((px - w[0]) * dx + (pz - w[1]) * dz) / (L * L))); return Math.hypot(w[0] + t * dx - px, w[1] + t * dz - pz) < 0.2; }); }); };

let failed = 0;
const test = (name, fn) => { try { fn(); console.log('  ok  ', name); } catch (e) { failed++; console.log('  FAIL', name, '\n      ', e.message); } };

const st = (state, attributes = {}) => ({ state, attributes });
const hass = {
  states: {
    'light.living': st('on'), 'light.bed': st('off'), 'light.office': st('on'),
    'sensor.living_temp': st('22', { device_class: 'temperature' }), 'cover.blinds': st('open', { current_position: 30 }),
    'switch.outlet': st('on', { device_class: 'outlet' }), 'switch.kettle': st('off'), 'binary_sensor.door': st('off', { device_class: 'door' }),
  },
  entities: {
    'light.living': { area_id: 'living' }, 'light.bed': { area_id: 'bed' }, 'light.office': { area_id: 'office' },
    'sensor.living_temp': { area_id: 'living' }, 'cover.blinds': { area_id: 'living' }, 'switch.outlet': { area_id: 'living' }, 'switch.kettle': { area_id: 'living' },
  },
  devices: {},
  areas: { living: { area_id: 'living', name: 'Living Room', floor_id: 'g' }, bed: { area_id: 'bed', name: 'Bedroom', floor_id: 'g' }, office: { area_id: 'office', name: 'Office', floor_id: 'up' }, stairs: { area_id: 'stairs', name: 'Stairs', floor_id: 'g' } },
  floors: { g: { floor_id: 'g', name: 'Ground', level: 0 }, up: { floor_id: 'up', name: 'Upstairs', level: 1 } },
};
hass.states['light.stairs'] = st('off'); hass.entities['light.stairs'] = { area_id: 'stairs' };

console.log('model');
test('face recognition: a sensor’s state is a name, or nobody', () => {
  assert.deepEqual(['Sam', ' Noor Ali ', 'سارة'].map(faceName), ['Sam', 'Noor Ali', 'سارة']);
  for (const s of ['None', 'none', 'unknown', 'unavailable', 'No face', 'no_face', 'nobody', 'no one', 'Unrecognized', '', '-', '0', null, undefined]) assert.equal(faceName(s), null, String(s));
});
test('face recognition: the newest name of any sensor, kept after it goes back to None', () => {
  const P = { 'sensor.a': [{ s: 'None', t: 1 }, { s: 'Sam', t: 10 }, { s: 'None', t: 20 }], 'sensor.b': [{ s: 'Noor', t: 15 }, { s: 'None', t: 30 }] };
  assert.deepEqual(lastFace(P), { id: 'sensor.b', name: 'Noor', at: 15 });
  assert.deepEqual(lastFace({ a: [{ s: 'Sam', t: 50 }, { s: 'Sam', t: 10 }, { s: 'unavailable', t: 40 }] }), { id: 'a', name: 'Sam', at: 10 }, 'a restart is not a new sighting; any order');
  assert.equal(lastFace({ a: [{ s: 'Sam', t: 10 }, { s: 'None', t: 20 }, { s: 'Sam', t: 30 }] }).at, 30, 'seen again');
  assert.equal(lastFace({ a: [{ s: 'None', t: 1 }], b: [] }), null); assert.equal(lastFace({}), null);
});
// cameras: { entity_id: device_id or null }; the state is `on` / a text, dc and translation key from [device, { … }]
const camHome = list => { const states = {}, entities = {}; for (const [id, dev, x = {}] of list) { states[id] = st(x.s || 'off', x.dc ? { device_class: x.dc } : {}); entities[id] = { device_id: dev, translation_key: x.key, entity_category: x.cat }; } return { states, entities, devices: {}, areas: {}, floors: {} }; };
const seenBy = (cam, list) => cameraSensors(cam, registry(camHome(list)));
const b = 'binary_sensor.';
test('cameras: the name without the stream', () => assert.deepEqual(['camera.door', 'camera.door_sub', 'camera.door_fluent', 'camera.door_main_stream', 'camera.door_high_resolution_channel', 'camera.door_low_resolution_channel_insecure', 'camera.main', 'camera.living_room'].map(camBase),
  ['door', 'door', 'door', 'door', 'door', 'door', 'main', 'living_room']));
test('cameras: Frigate, by name, for a picture of another integration too', () => {
  const L = [['camera.street_main', null], ...['person_occupancy', 'car_occupancy', 'motion', 'dog_occupancy', 'all_occupancy'].map(x => [`${b}street_${x}`, 'f']), ['sensor.street_last_recognized_face', 'f'], ['sensor.street_last_recognized_plate', 'f'], ['sensor.street_person_count', 'f']];
  assert.deepEqual(seenBy('camera.street_main', L), { person: b + 'street_person_occupancy', car: b + 'street_car_occupancy', motion: b + 'street_motion', face: 'sensor.street_last_recognized_face', plate: 'sensor.street_last_recognized_plate' });
});
test('cameras: Reolink and UniFi Protect, on the camera’s device', () => {
  const reo = [['camera.gate_cam_fluent', 'd'], ['camera.gate_cam_clear', 'd'], ...['motion', 'person', 'vehicle', 'pet'].map(x => [`${b}reolink_7_${x}`, 'd'])];
  assert.deepEqual(seenBy('camera.gate_cam_fluent', reo), { person: b + 'reolink_7_person', car: b + 'reolink_7_vehicle', motion: b + 'reolink_7_motion', face: null, plate: null });
  const uni = [['camera.yard_high_resolution_channel', 'd'], [b + 'yard_motion', 'd', { dc: 'motion' }], [b + 'yard_person_detected', 'd'], [b + 'yard_vehicle_detected', 'd'], [b + 'yard_detections_person', 'd', { cat: 'diagnostic' }], ['sensor.yard_license_plate_detected', 'd']];
  assert.deepEqual(seenBy('camera.yard_high_resolution_channel', uni), { person: b + 'yard_person_detected', car: b + 'yard_vehicle_detected', motion: b + 'yard_motion', face: null, plate: 'sensor.yard_license_plate_detected' });
});
test('cameras: entity IDs in another language: the translation key and the device class', () => {
  const L = [['camera.eingang', 'd'], [b + 'eingang_fahrzeug', 'd', { key: 'vehicle' }], [b + 'eingang_mensch', 'd', { key: 'person', dc: 'motion' }], [b + 'eingang_bewegung', 'd', { dc: 'motion' }]];
  const r = seenBy('camera.eingang', L); assert.deepEqual([r.person, r.car, r.motion], [b + 'eingang_mensch', b + 'eingang_fahrzeug', b + 'eingang_bewegung']);
});
test('cameras: never another camera’s sensors', () => {
  const nvr = [['camera.front', 'n'], ['camera.front_door', 'n'], ['camera.back', 'n'], [b + 'front_door_person', 'n'], [b + 'front_door_motion', 'n'], [b + 'back_motion', 'n']];
  assert.deepEqual(['camera.front', 'camera.front_door', 'camera.back'].map(c => { const r = seenBy(c, nvr); return [r.person, r.motion]; }), [[null, null], [b + 'front_door_person', b + 'front_door_motion'], [null, b + 'back_motion']]);
  const two = [['camera.a', 'n'], ['camera.b', 'n'], [b + 'ch1_motion', 'n'], [b + 'ch2_motion', 'n']]; assert.equal(seenBy('camera.a', two).motion, null, 'no telling which');
  assert.equal(seenBy('camera.hall', [['camera.hall', null], [b + 'kitchen_motion', null]]).motion, null);
});
test('cameras: sensors set by hand win, false hides one; a plate can be digits only', () => {
  const H = camHome([['camera.street', null], [b + 'street_person_occupancy', null], [b + 'street_motion', null]]);
  const c = buildModel({ panels: { security: { cameras: [{ entity: 'camera.street', person: 'binary_sensor.x', motion: false }] } } }, H).E.cameras[0];
  assert.deepEqual([c.person, c.motion, c.car], ['binary_sensor.x', null, null]);
  assert.deepEqual(['12-34567', '1234567', 'None', 'unknown', '', 'no plate', '0'].map(plateText), ['12-34567', '1234567', null, null, null, null, null]);
  assert.equal(lastFace({ a: [{ s: '1234567', t: 5 }, { s: 'None', t: 9 }] }, plateText).name, '1234567');
});
test('face recognition: sensors found, and `face` as one or a list', () => {
  const S = { 'sensor.street_last_recognized_face': st('None'), 'sensor.street_last_recognized_plate': st('None'), 'sensor.door_last_face_name': st('Sam'), 'sensor.surface_temp': st('4'), 'binary_sensor.face_name': st('on') };
  assert.deepEqual(faceSensors(S), ['sensor.door_last_face_name', 'sensor.street_last_recognized_face']);
  const faces = face => buildModel({ panels: { security: { face } } }, { ...hass, states: { ...hass.states, ...S } }).E.faces;
  assert.deepEqual([faces(undefined), faces('sensor.x'), faces(['sensor.x', { entity: 'sensor.y' }])], [[], ['sensor.x'], ['sensor.x', 'sensor.y']]);
});
test('roles by domain and device class', () => {
  const R = registry(hass);
  assert.equal(roleOf(R, 'light.living'), 'lights');
  assert.equal(roleOf(R, 'sensor.living_temp'), 'temperature');
  assert.equal(roleOf(R, 'switch.outlet'), 'plugs');
  assert.equal(roleOf(R, 'cover.blinds'), 'entities');
});
test('one name per entity on the dashboard: written on a row, in a room or in `names`', () => {
  const cfg = () => ({ modes: ['scene.x', { entity: 'switch.m', name: 'Guests' }], names: { 'sensor.a': 'Power' }, people: { 'person.p': { buttons: [{ entity: 'button.r', name: 'Ring' }] } },
    panels: { media: { buttons: [{ entity: 'button.yt', name: 'YT +1 h', presses: 2 }], screen_time: [{ limit_selects: [{ entity: 'select.w', name: 'Weekend' }] }] }, devices: { entities: [{ battery: 'sensor.b', name: 'Phone' }] }, security: { gate: { relay: 'switch.g', name: 'Main gate' } } },
    house: { rooms: [{ name: 'A', names: { 'light.l': 'Lamp' }, light_names: { 'light.o': 'Old' }, plugs: [{ entity: 'switch.p', name: 'Kettle', power: 'sensor.pw' }] }] } });
  assert.deepEqual(dashNames(cfg()), { 'button.yt': 'YT +1 h', 'select.w': 'Weekend', 'switch.m': 'Guests', 'button.r': 'Ring', 'switch.p': 'Kettle', 'sensor.b': 'Phone', 'switch.g': 'Main gate', 'light.o': 'Old', 'light.l': 'Lamp', 'sensor.a': 'Power' });
  const c = cfg(); setDashName(c, 'button.yt', ' YT 1 hour '); setDashName(c, 'light.l', 'Ceiling'); setDashName(c, 'switch.p', 'Boiler', c.house.rooms[0]); setDashName(c, 'sensor.a', '');
  assert.deepEqual(c.names, { 'button.yt': 'YT 1 hour' }, 'moved off its row; cleared: gone'); assert.deepEqual(c.panels.media.buttons, [{ entity: 'button.yt', presses: 2 }]);
  assert.deepEqual(c.house.rooms[0].names, { 'light.l': 'Ceiling', 'switch.p': 'Boiler' }, 'a name stays in its room'); assert.deepEqual(c.house.rooms[0].plugs, [{ entity: 'switch.p', power: 'sensor.pw' }]);
  const same = cfg(); assert.equal(oneName(same), same, 'nothing twice: untouched');
  const two = Object.freeze({ names: { 'lock.f': 'Front' }, panels: { security: { locks: [{ entity: 'lock.f', name: 'Old front', kind: 'door' }] } }, house: { rooms: [{ motion_names: { 'lock.f': 'x' } }] } });
  assert.deepEqual(cleanConfig(two).panels.security.locks, [{ entity: 'lock.f', kind: 'door' }], 'renamed with the pencil before: that name wins'); assert.equal(two.panels.security.locks[0].name, 'Old front', 'the config given is not changed');
  assert.deepEqual(dashNames({ names: 'oops', panels: 'x', house: { rooms: [null, { names: 3 }] } }), {});
});
test('HA floors become levels', () => {
  assert.deepEqual(floorLevels(registry(hass)), { g: 0, up: 1 });
  const m = buildModel({}, hass);
  assert.deepEqual(m.levels.map(l => [l.level, l.name]), [[0, 'Ground'], [1, 'Upstairs']]);
  assert.equal(m.rooms.find(r => r.id === 'office').level, 1);
  assert.ok(m.walls.some(w => w[5] === 1) && m.walls.some(w => w[5] === 0), 'walls on both floors');
});
test('blinds and plain switches of an area go under "Other"', () => {
  const m = buildModel({ house: { rooms: [{ area: 'living', rects: [[0, 0, 4, 4]] }] } }, hass);
  assert.deepEqual(m.rooms[0].entities.map(e => e.id).sort(), ['cover.blinds', 'switch.kettle']);
});
test('drawn rooms: a wall between rooms until a door is added; the door cuts it', () => {
  const rooms = [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', rects: [[4, 0, 8, 4]] }];
  const shared = m => m.walls.filter(w => w[0] === 4 && w[2] === 4).map(w => [w[1], w[3]]);
  assert.deepEqual(shared(buildModel({ house: { rooms } }, hass)), [[0, 4]], 'no automatic doorway');
  const m = buildModel({ house: { rooms, doors: [{ from: [4, 1], to: [4, 2] }] } }, hass);
  assert.equal(m.doors.length, 1, 'a door without a sensor is kept');
  assert.equal(m.doors[0].id, null);
  assert.deepEqual(shared(m), [[0, 1], [2, 4]], 'the door makes a gap');
  assert.deepEqual(shared(buildModel({ house: { rooms, doorways: 'auto' } }, hass)), [[0, 1.55], [2.45, 4]], 'doorways: auto still works');
});
test('a door a little off its wall snaps onto it and cuts the gap (also in your own walls)', () => {
  const rooms = [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', rects: [[4, 0, 8, 4]] }];
  const m = buildModel({ house: { rooms, doors: [{ from: [4.25, 1], to: [4.25, 2] }, { from: [5, 3.8], to: [6, 3.8] }] } }, hass);
  assert.deepEqual(m.doors.map(d => [d.x, d.z]), [[4, 1], [5, 4]], 'on the wall lines x = 4 and z = 4');
  assert.deepEqual(m.walls.filter(w => w[0] === 4 && w[2] === 4).map(w => [w[1], w[3]]), [[0, 1], [2, 4]]);
  assert.ok(!m.walls.some(w => w[1] === 4 && w[3] === 4 && Math.min(w[0], w[2]) < 6 && Math.max(w[0], w[2]) > 5), 'gap in the outer wall');
  const own = buildModel({ house: { rooms, walls: [[0, 0, 8, 0], [4, 0, 4, 4]], doors: [{ from: [4.1, 1], to: [4.1, 2] }] } }, hass);
  assert.deepEqual(own.walls.filter(w => w[0] === 4 && w[2] === 4).map(w => [w[1], w[3]]), [[0, 1], [2, 4]]);
});
test('stairs can climb the other way: reverse: true, or written from their top end (from past to along the climb)', () => {
  const st = (from, to, more = {}) => ({ type: 'stairs', from, to, ...more });
  const furniture = [st([1, 1], [3, 2]), st([3, 2], [1, 1]), st([1, 1], [3, 2], { reverse: true }), st([4, 3], [5, 1], { axis: 'z' }), st([5, 3], [4, 1]), st([3, 2], [1, 1], { reverse: true })];
  const m = buildModel({ house: { rooms: [{ name: 'Hall', rects: [[0, 0, 6, 4]], furniture }] } }, hass);
  const s = m.furniture.filter(f => f.type === 'stairs');
  assert.deepEqual(s.map(f => [f.x0, f.z0, f.x1, f.z1, f.reverse]), [[1, 1, 3, 2, false], [1, 1, 3, 2, true], [1, 1, 3, 2, true], [4, 1, 5, 3, true], [4, 1, 5, 3, true], [1, 1, 3, 2, false]]);
});
test('stairs follow the floors: up from the lowest, down from the top, both in between; a stairwell for a flight going down', () => {
  const rooms = [{ name: 'Stairs', rects: [[0, 0, 2, 4]] }, { name: 'Hall', stairs: true, level: 1, rects: [[0, 0, 2, 4]] }, { name: 'Loft', stairs: true, level: 2, rects: [[0, 0, 2, 4]] }];
  const m = buildModel({ house: { rooms } }, hass);
  const s = m.furniture.filter(f => f.type === 'stairs');
  assert.deepEqual(s.map(f => [f.room, f.level, f.mode, f.axis]), [['stairs', 0, 'up', 'z'], ['hall', 1, 'split', 'z'], ['loft', 2, 'down', 'z']]);
  assert.ok(s.every(f => f.rise * f.steps <= 1.35), 'within the wall height');
  const area = rs => rs.reduce((a, [x1, z1, x2, z2]) => a + (x2 - x1) * (z2 - z1), 0);
  assert.equal(m.rooms[0].floorRects, undefined, 'up: no hole');
  assert.ok(Math.abs(area(m.rooms[1].floorRects) - (8 - 0.92 * 3.84)) < 1e-6, 'both: a hole for the half that goes down');
  assert.ok(!m.rooms[2].floorRects.some(([x1, z1, x2, z2]) => x1 < 1 && x2 > 1 && z1 < 2 && z2 > 2), 'down: a hole for the whole flight');
  const chosen = buildModel({ house: { rooms: [{ name: 'Stairs', stairs: 'both', rects: [[0, 0, 2, 4]] }, { name: 'Hall', level: 1, rects: [[0, 0, 2, 4]] }] } }, hass);
  assert.equal(chosen.furniture.find(f => f.type === 'stairs').mode, 'split', 'a choice made by hand wins');
});
test('one floor (a flat): stairs go both ways unless set; stairs: false turns them off', () => {
  const m = buildModel({ house: { rooms: [{ name: 'Stairs', rects: [[0, 0, 2, 4]] }, { name: 'Hall', stairs: 'down', rects: [[2, 0, 4, 4]] }] } }, hass);
  assert.deepEqual(m.furniture.filter(f => f.type === 'stairs').map(f => f.mode), ['split', 'down']);
  assert.ok(m.rooms.every(r => r.floorRects), 'a stairwell in both');
  assert.equal(buildModel({ house: { auto_furniture: true, rooms: [{ name: 'Stairs', stairs: false, rects: [[0, 0, 2, 4]] }] } }, hass).furniture.filter(f => f.type === 'stairs').length, 0);
});
test('parking: asphalt floor, a car in the automatic set; cars and garden pieces keep their sensor', () => {
  const m = buildModel({ house: { auto_furniture: true, rooms: [{ name: 'Driveway', rects: [[0, 0, 3, 6]] }, { name: 'Garden', rects: [[3, 0, 9, 6]], furniture: [{ type: 'car', x: 1, z: 1, entity: 'binary_sensor.door', color: '#ff0000' }, { type: 'sprinkler', x: 5, z: 3, entity: 'switch.kettle' }] }] } }, hass);
  assert.equal(m.rooms[0].floor, 'asphalt'); assert.ok(m.rooms[0].outdoor);
  assert.equal(m.furniture.find(f => f.room === 'driveway').type, 'car');
  const car = m.furniture.find(f => f.type === 'car' && f.room === 'garden');
  assert.deepEqual([car.entities, car.color], [['binary_sensor.door'], 0xff0000]);
});
test('room lights: they stay in their room behind a wall, reach the next room through a door, an opening or a glass wall', () => {
  const rooms = [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', rects: [[4, 0, 8, 4]] }];
  const at = (m, id, x, z) => lightRegions(m.rooms, m.walls, m.doors)[id].filter(g => x > g.clip[0] && x < g.clip[2] && z > g.clip[1] && z < g.clip[3]);
  const id = (m, n) => m.rooms.find(r => r.name === n).id;
  let m = buildModel({ house: { rooms } }, hass);
  assert.equal(at(m, id(m, 'A'), 2, 2).length, 1, 'its own room');
  assert.equal(at(m, id(m, 'A'), 5, 2).length, 0, 'not through the wall');
  assert.equal(at(m, id(m, 'A'), -1, 2).length, 0, 'not outside through the outer wall');
  m = buildModel({ house: { rooms, doors: [{ from: [4, 1], to: [4, 2] }] } }, hass);
  let g = at(m, id(m, 'A'), 5, 1.5); assert.equal(g.length, 1, 'through the door'); assert.equal(g[0].door, 0, '…as far as the door is open');
  assert.deepEqual(g[0].core.map(v => +v.toFixed(2)), [4, 1, 4, 2], 'it fades from the doorway');
  assert.equal(at(m, id(m, 'A'), 9, 1.5).length, 0, 'only as far as the next room goes');
  m = buildModel({ house: { rooms, openings: [[4, 1, 4, 3]] } }, hass);
  assert.equal(at(m, id(m, 'B'), 3, 2)[0]?.door, -1, 'through an opening (always)');
  m = buildModel({ house: { rooms, open_plan: [[id(m, 'A'), id(m, 'B')]] } }, hass);
  assert.equal(at(m, id(m, 'A'), 6, 2)[0]?.door, -1, 'open plan: no wall between');
  const glass = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 8, 4]] }], walls: [{ from: [4, 0], to: [4, 4], type: 'glass' }] } }, hass);
  assert.equal(at(glass, glass.rooms[0].id, 6, 2).length, 1, 'one room with a glass wall: still all lit');
  // a gap to the outside spills outdoors, but never onto another room standing there
  const out = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', rects: [[4, 0, 8, 3]] }], openings: [[4, 3, 4, 4]] } }, hass);
  const oa = id(out, 'A');
  assert.ok(at(out, oa, 5, 3.5).length >= 1, 'outside the opening');
  assert.equal(at(out, oa, 5, 2).length, 0, 'not into room B beside it');
});
test('an L made of two rectangles has no wall inside; a floor with no windows of its own keeps all its walls', () => {
  const l = buildModel({ house: { rooms: [{ name: 'L', rects: [[0, 0, 4, 2], [0, 2, 2, 4]] }] } }, hass);
  assert.ok(!l.walls.some(w => w[1] === 2 && w[3] === 2 && Math.min(w[0], w[2]) < 2), 'no wall across the L');
  const m = buildModel({ house: { windows: [[0, 0, 1, 0, 1]], rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', level: 1, rects: [[0, 0, 4, 4]] }] } }, hass);
  assert.equal(m.walls.filter(w => w[5] === 0 && w[0] === w[2]).length, 2, 'both side walls on the ground floor');
});
test('windows: a 6th item sets the bottom of the glass (sill); without it the window keeps the usual sill', () => {
  const m = buildModel({ house: { windows: [[1, 0, 3, 0, 0, 0.3], [1, 4, 3, 4], [0, 1, 0, 3, 0, 0]], rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }] } }, hass);
  const win = z => m.walls.find(w => w[4] === 'win' && w[1] === z && w[3] === z), side = m.walls.find(w => w[4] === 'win' && w[0] === 0 && w[2] === 0);
  assert.equal(win(0)?.[5], 0, 'the level stays the 6th item of the wall');
  assert.equal(win(0)?.[6]?.sill, 0.3, 'sill 0.3');
  assert.ok(win(4) && win(4)[6]?.sill == null, 'no sill given: none set (drawn at the usual 0.75 m)');
  assert.equal(side?.[6]?.sill, 0, 'sill 0: a floor-length window');
});
test('windows: a 7th item sets the top of the glass, so a window can end below the top of the wall (a lintel above it)', () => {
  const m = buildModel({ house: { wall_height: 2.4, windows: [[1, 0, 3, 0, 0, 1.0, 2.0], [1, 4, 3, 4, 0, null, 1.9], [0, 1, 0, 3, 0, 0, 0.05]], rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }] } }, hass);
  const win = z => m.walls.find(w => w[4] === 'win' && w[1] === z && w[3] === z), side = m.walls.find(w => w[4] === 'win' && w[0] === 0 && w[2] === 0);
  assert.deepEqual(win(0)?.[6], { sill: 1, top: 2 }, 'a small window: from 1.0 m to 2.0 m');
  assert.deepEqual(win(4)?.[6], { top: 1.9 }, 'only a top: the usual sill');
  assert.deepEqual(side?.[6], { sill: 0, top: 0.1 }, 'a top below the sill is lifted to just above it');
  assert.equal(win(0)?.[5], 0, 'the level stays the 6th item');
});
test('outlines: L, slanted and bent edges make walls in any direction; shared edges become one wall', () => {
  const L = [[0, 0], [6, 0], [6, 3], [3, 3], [3, 5], [0, 5]];
  assert.deepEqual(polyRects(L), [[0, 0, 6, 3], [0, 3, 3, 5]], 'an L is two rectangles');
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'Living', points: L }, { name: 'Bay', points: [[3, 3], [6, 3], [6, 5], [4, 6], [3, 5]] }] } }, hass);
  assert.equal(m.rooms[0].poly.length, 6);
  const shared = m.walls.filter(w => w[1] === 3 && w[3] === 3 && w[0] >= 3 - 1e-6);
  assert.equal(shared.length, 1, 'one wall between the two rooms');
  assert.ok(m.walls.some(w => Math.abs((w[3] - w[1]) / (w[2] - w[0])) === 0.5), 'a slanted wall');
  const arc = roomOutline({ points: [[0, 0, 1], [4, 0], [4, 4], [0, 4]] });
  assert.ok(arc.length > 8, 'a bent edge is cut into pieces');
  assert.ok(arc.some(([x, z]) => Math.abs(x - 2) < 0.2 && Math.abs(z + 1) < 0.05), 'its middle bows 1 m out of the room');
  const bowed = buildModel({ house: { windows: 'none', rooms: [{ name: 'Round', points: [[0, 0, 1], [4, 0], [4, 4], [0, 4]] }] } }, hass);
  assert.ok(bowed.walls.length > 8);
  assert.equal(bowed.rooms[0].rects.length > 1, true);
});
test('separate walls (full, half, glass, bent) stand on their own and doors cut them', () => {
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'A', rects: [[0, 0, 8, 6]] }], extra_walls: [{ from: [4, 0], to: [4, 4] }, { from: [1, 5], to: [3, 5], type: 'half', height: 0.9 }, [6, 1, 7, 2], { from: [5, 4], to: [7, 4], bow: 0.6, type: 'glass' }], doors: [{ from: [4, 1], to: [4, 2] }] } }, hass);
  const ex = m.walls.filter(w => w[6]);
  assert.deepEqual(ex.filter(w => w[0] === 4 && w[2] === 4).map(w => [w[1], w[3]]), [[0, 1], [2, 4]], 'the door cuts the separate wall');
  assert.deepEqual(ex.find(w => w[4] === 'half').slice(0, 4), [1, 5, 3, 5]); assert.equal(ex.find(w => w[4] === 'half')[6].h, 0.9);
  assert.ok(ex.some(w => w[0] === 6 && w[3] === 2), 'a slanted one from a plain list');
  assert.ok(ex.filter(w => w[4] === 'glass').length > 3, 'a bent glass wall');
});
test('a door on a slanted wall snaps onto it and cuts it', () => {
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'A', points: [[0, 0], [6, 0], [6, 3], [3, 6], [0, 6]] }], doors: [{ from: [5.4, 3.7], to: [4.7, 4.4] }] } }, hass);
  const d = m.doors[0];
  assert.equal(d.axis, 'a');
  assert.ok(Math.abs(d.x + d.z - 9) < 1e-3, 'on the line x + z = 9');
  const diag = m.walls.filter(w => w[0] !== w[2] && w[1] !== w[3]);
  assert.equal(diag.length, 2, 'the slanted wall has a gap');
});
test('locks: a padlock, or what they lock when kind / icon is given', () => {
  const h = { ...hass, states: { ...hass.states, 'lock.front': st('locked', { friendly_name: 'Front Door' }), 'lock.x': st('locked', { friendly_name: 'Thing' }) } };
  const m = buildModel({ panels: { security: { locks: ['lock.front', 'lock.x', { entity: 'lock.x', kind: 'gate' }, { entity: 'lock.x', icon: 'mdi:star' }] } } }, h);
  assert.deepEqual(m.E.locks.map(l => [l.kind, l.icon]), [['door', null], ['padlock', null], ['gate', 'mdi:gate'], ['padlock', 'mdi:star']], 'a padlock unless kind / icon is given');
});
test('open passages on every kind of wall: inner, outer, outdoor railings, slanted, curved, separate (straight and bent)', () => {
  const rooms = [{ name: 'Living', rects: [[0, 0, 6, 5]] }, { name: 'Balcony', outdoor: true, rects: [[6, 0, 9, 5]] }, { name: 'Bed', points: [[0, 5], [6, 5], [6, 9, 1], [0, 9]] }, { name: 'Den', points: [[9, 0], [12, 0], [12, 3], [10, 5], [9, 5]] }, { name: 'Garden', rects: [[0, 10, 12, 14]] }, { name: 'Up', level: 1, points: [[0, 0, -0.8], [4, 0], [4, 4], [0, 4]] }];
  const extra = [{ from: [0.5, 12], to: [3, 12] }, { from: [4, 12], to: [8, 12], bow: 0.5 }];
  // the chord between two points of an arc: the arc of a bent edge a→b with `bow` at fractions f0, f1 (as the editor draws it)
  // a point of the arc of a bent edge (outline from corner a to corner b) or of a bent separate wall, f from 0 to 1
  const arcOf = (pts, a, b) => { const o = roomOutline({ points: pts }), i = o.findIndex(p => p[0] === a[0] && p[1] === a[1]), j = o.findIndex(p => p[0] === b[0] && p[1] === b[1]); return j > i ? o.slice(i, j + 1) : [...o.slice(i), ...o.slice(0, j + 1)]; };
  const bed = arcOf([[0, 5], [6, 5], [6, 9, 1], [0, 9]], [6, 9], [0, 9]), sep = extraWalls([extra[1]]).map(w => [w[0], w[1]]).concat([[8, 12]]);
  const at = (arc, f) => arc[Math.round(f * (arc.length - 1))];
  const cases = {
    'outer wall': [2, 0, 3, 0], 'between a room and a balcony': [6, 1, 6, 2], 'balcony railing': [7, 5, 8, 5], 'balcony outer railing': [7, 0, 8, 0],
    'garden edge (outdoor)': [2, 14, 4, 14], 'slanted wall': [11.6, 3.4, 10.9, 4.1], 'separate wall': [1, 12, 2, 12],
    'curved room wall': [...at(bed, 0.35), ...at(bed, 0.6)],
    'bent separate wall': [...at(sep, 0.3), ...at(sep, 0.55)],
  };
  for (const [name, op] of Object.entries(cases)) {
    const cfg = lv => ({ house: { windows: 'none', rooms, extra_walls: extra, openings: [[...op, ...(lv ? [lv] : [])]] } });
    const before = buildModel({ house: { windows: 'none', rooms, extra_walls: extra } }, hass), m = buildModel(cfg(0), hass);
    const ox = m.rooms.find(r => r.id === 'living').rects[0][0], oz = m.rooms.find(r => r.id === 'living').rects[0][1], g = [op[0] + ox, op[1] + oz, op[2] + ox, op[3] + oz];
    assert.ok(wallBeside(before.walls, g), `${name}: there is a wall before`);
    assert.ok(!wallBeside(m.walls, g), `${name}: the passage opens it`);
  }
  const upArc = arcOf([[0, 0, -0.8], [4, 0], [4, 4], [0, 4]], [0, 0], [4, 0]), up = [...at(upArc, 0.3), ...at(upArc, 0.6)];
  const m1 = buildModel({ house: { windows: 'none', rooms, openings: [[...up, 1]] } }, hass), sh = m1.rooms.find(r => r.id === 'up').poly.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1])], [1e9, 1e9]);
  const o1 = roomOutline({ points: [[0, 0, -0.8], [4, 0], [4, 4], [0, 4]] }).reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1])], [1e9, 1e9]);
  const g1 = [up[0] - o1[0] + sh[0], up[1] - o1[1] + sh[1], up[2] - o1[0] + sh[0], up[3] - o1[1] + sh[1]];
  assert.ok(!wallBeside(m1.walls, g1, 1), 'a curved wall upstairs opens on its own floor');
});
test('a config with broken values: what can be used is kept, the rest left out, nothing throws', () => {
  const junk = { names: 'oops', panels: { security: 'yes', water: { pumps: [null, 'switch.p'] } }, house: { rooms: [null, 'x', { name: 'A', rects: [['a', 1, 2, 3], [0, 0, 4, 4]], furniture: [null, 'lamp', { type: 'lamp', x: 1, z: 1 }], lights: [null, 42, 'light.living'] }, { name: 'B', level: 'two', points: [[5, 0], ['x', 1], [9, 0], [9, 4]] }],
    doors: [null, { to: [1, 1] }, { from: [4, 1], to: [4, 2] }], lock_badges: [{ lock: 'lock.x' }, { lock: 'lock.y', x: 1, z: 1 }], openings: [[1, 2], 'x', [0, 0, 1, 0]], extra_walls: [null, { from: [1, 1] }, [1, 1, 2, 2]] } };
  const c = cleanConfig(junk);
  assert.equal(c.names, undefined); assert.equal(c.panels.security, undefined); assert.deepEqual(c.panels.water.pumps, ['switch.p']);
  assert.deepEqual(c.house.rooms.map(r => r.name), ['A', 'B']); assert.deepEqual(c.house.rooms[0].rects, [[0, 0, 4, 4]]); assert.equal(c.house.rooms[0].furniture.length, 1); assert.deepEqual(c.house.rooms[0].lights, ['light.living']);
  assert.equal(c.house.rooms[1].level, undefined); assert.equal(c.house.rooms[1].points.length, 3);
  assert.equal(c.house.doors.length, 1); assert.equal(c.house.lock_badges.length, 1); assert.deepEqual(c.house.openings, [[0, 0, 1, 0]]); assert.equal(c.house.extra_walls.length, 1);
  const m = buildModel(junk, hass);
  assert.equal(m.rooms.length, 2); assert.equal(m.doors.length, 1);
});
test('areas without devices still become rooms (a new home), and Security off hides its cameras', () => {
  const h = { ...hass, states: { 'camera.porch': st('idle') }, entities: {} };
  assert.equal(buildModel({}, h).rooms.length, 4, 'every area while none has devices');
  assert.equal(buildModel({}, hass).rooms.length, 4, 'with devices: the areas that have them');
  assert.equal(buildModel({ panels: { security: false } }, h).E.cameras.length, 0);
  assert.equal(buildModel({}, h).E.cameras.length, 1);
});
test('a panel with several fields: pick any and only what you picked shows; pick none and all are found', () => {
  const h = { ...hass, states: { ...hass.states, 'lock.a': st('locked'), 'camera.c': st('idle'), 'alarm_control_panel.h': st('disarmed'), 'valve.v': st('closed'), 'media_player.tv': st('off', { device_class: 'tv' }) } };
  const auto = buildModel({}, h).E;
  assert.ok(auto.locks.length && auto.cameras.length && auto.alarm && auto.doors.length && auto.irrigation.valves.length && auto.media.tv, 'nothing picked: all found');
  const own = buildModel({ panels: { security: { cameras: ['camera.c'] }, irrigation: { interval: 'input_select.x' }, media: { speakers: ['media_player.x'] } } }, h).E;
  assert.deepEqual([own.locks.length, own.doors.length, own.alarm, own.cameras.length, own.irrigation.valves.length, own.media.tv], [0, 0, null, 1, 0, null]);
  assert.ok(buildModel({ panels: { security: { gate: { relay: 'switch.g' } } } }, h).E.locks.length, 'the older gate alone still finds the rest');
});
test('TV light & speakers: its own speakers, else the ones picked under Media before; the TVs are still found', () => {
  const h = { ...hass, states: { ...hass.states, 'media_player.tv': st('off', { device_class: 'tv' }) } }, B = panels => buildModel({ panels }, h);
  const own = B({ tv_light: { speakers: ['media_player.a'] }, media: { speakers: ['media_player.old'] } });
  assert.deepEqual([own.E.media.echoes, own.has.media], [['media_player.a'], true]);
  assert.equal(B({ tv_light: { speakers: ['media_player.a'] } }).E.media.tv, 'media_player.tv', 'speakers picked: the TV is still found');
  assert.deepEqual(B({ tv_light: { light: 'light.x' }, media: { speakers: ['media_player.old'] } }).E.media.echoes, ['media_player.old'], 'picked under Media before: kept');
  assert.deepEqual(B({ tv_light: false, media: { speakers: ['media_player.old'] } }).E.media.echoes, [], 'panel off: none');
  assert.equal(buildModel({ panels: { tv_light: { speakers: ['media_player.a'] } } }, hass).has.media, true, 'speakers alone: the Media tab shows');
});
test('Media: several TVs, one tab each: found, named after their room or area, kept out of Music', () => {
  const h = { ...hass, states: { ...hass.states, 'media_player.lr_tv': st('playing', { device_class: 'tv', friendly_name: 'Samsung Q80' }), 'media_player.bed_tv': st('off', { device_class: 'tv', friendly_name: 'Bedroom TV' }),
    'media_player.kids': st('idle', { friendly_name: 'Kids Shield' }), 'media_player.sonos': st('idle', { device_class: 'speaker' }) },
    entities: { ...hass.entities, 'media_player.lr_tv': { area_id: 'living' }, 'media_player.bed_tv': { area_id: 'bed' }, 'media_player.sonos': { area_id: 'living', platform: 'sonos' } } };
  const auto = buildModel({}, h).E.media;
  assert.deepEqual(auto.tvs.map(x => [x.id, x.name]), [['media_player.lr_tv', 'Living Room'], ['media_player.bed_tv', 'Bedroom']], 'every TV, named after its area');
  assert.deepEqual(buildModel({ names: { 'media_player.lr_tv': 'Big TV' } }, h).E.media.tvs.map(x => x.name), ['Big TV', 'Bedroom'], 'renamed on the dashboard: that name on its tab');
  assert.equal(auto.tv, 'media_player.lr_tv', 'the first stays E.media.tv');
  assert.ok(!buildModel({}, h).E.music.players.some(id => id.endsWith('_tv')), 'TVs are not music players');
  // a TV piece placed in the 3D house brings its player in and names it after its room
  const house = { rooms: [{ name: 'Play Room', rects: [[0, 0, 4, 4]], furniture: [{ type: 'tv', from: [1, 3.8], to: [2.5, 3.9], entity: 'media_player.kids' }] }] };
  const withPiece = buildModel({ house }, h).E.media.tvs;
  assert.deepEqual(withPiece.find(x => x.id === 'media_player.kids')?.name, 'Play Room');
  // picked: a single entity (as before), a list, or {entity, name}
  assert.deepEqual(buildModel({ panels: { media: { player: 'media_player.bed_tv' } } }, h).E.media.tvs.map(x => x.id), ['media_player.bed_tv']);
  const own = buildModel({ panels: { media: { player: ['media_player.kids', { entity: 'media_player.lr_tv', name: 'Big TV' }, 'media_player.kids', 'light.living'] } } }, h).E.media;
  assert.deepEqual(own.tvs.map(x => [x.id, x.name]), [['media_player.kids', 'Kids Shield'], ['media_player.lr_tv', 'Big TV']], 'in order, no repeats, only players; own names win');
  assert.ok(!buildModel({ panels: { media: { player: ['media_player.sonos'] } } }, h).E.music.players.includes('media_player.sonos'), 'a speaker picked as a TV leaves Music');
  // two TVs in one area: their own names tell them apart
  const two = { ...h, entities: { ...h.entities, 'media_player.bed_tv': { area_id: 'living' } } };
  assert.deepEqual(buildModel({}, two).E.media.tvs.map(x => x.name), ['Samsung Q80', 'Bedroom TV']);
});
test('Media: screen times and buttons can belong to a TV (tv / watch_tv)', () => {
  const m = buildModel({ panels: { media: { player: ['media_player.a', 'media_player.b'], watch_timer: 'sensor.w0', watch_tv: 'media_player.a', screen_time: [{ watch_timer: 'sensor.w1', tv: 'media_player.b' }, { watch_timer: 'sensor.w2' }],
    buttons: ['switch.x', { entity: 'script.y', tv: 'media_player.b' }] } } }, hass).E.media;
  assert.deepEqual(m.screens.map(x => x.tvs), [['media_player.a'], ['media_player.b'], []]);
  assert.deepEqual(m.buttons.map(b => b.tvs), [[], ['media_player.b']]);
});
test('Media: several screen times, each with its own name (the first from the panel\'s own fields)', () => {
  const S = media => buildModel({ panels: { media } }, hass).E.media.screens;
  assert.deepEqual(S({}), [], 'none set: no screen time');
  assert.deepEqual(S({ watch_timer: 'sensor.a' }), [{ name: null, icon: null, timer: 'sensor.a', block: null, force: null, selects: [], tvs: [] }]);
  const two = S({ watch_timer: 'sensor.a', watch_name: ' Living room TV ', screen_time: [{ name: 'Sara', icon: 'mdi:human-child', watch_timer: 'sensor.b', limit_select: 'select.b', block_switch: 'switch.b' }, {}, { name: 'No timer' }] });
  assert.deepEqual(two.map(x => [x.name, x.icon, x.timer, x.selects.map(o => o.id).join(), x.block]), [['Living room TV', null, 'sensor.a', '', null], ['Sara', 'mdi:human-child', 'sensor.b', 'select.b', 'switch.b']]);
  // more pickers in the same box: the Daily limit picker first, then each one with its own name and icon (else none)
  assert.deepEqual(S({ watch_timer: 'sensor.a', limit_select: 'select.day', limit_selects: ['select.weekend', { entity: 'select.bed', name: ' Bedtime ', icon: 'mdi:bed' }, { name: 'no entity' }] })[0].selects,
    [{ id: 'select.day', name: null, icon: null, def: true }, { id: 'select.weekend', name: null, icon: null, def: false }, { id: 'select.bed', name: 'Bedtime', icon: 'mdi:bed', def: false }]);
  assert.deepEqual(S({ screen_time: [{ watch_timer: 'sensor.c' }] }).map(x => x.timer), ['sensor.c'], 'only the list: still shown');
});
test('screen time set-up: History stats answers, home screen, who to notify, and the automation', async () => {
  const { LIMIT_OPTIONS, historyAnswers, homeAction, notifyTargets, autoId, autoEntity, screenTimeAutomation } = await import('../src/stsetup.js');
  const { textSec } = await import('../src/screentime.js');
  assert.deepEqual(LIMIT_OPTIONS.map(textSec), [null, 1800, 3600, 5400, 7200, 10800, 14400]); // the card reads every option
  const f = (...n) => n.map(name => ({ name })), ro = name => ({ name, selector: { entity: { read_only: true } } }), who = { name: 'Kids', entity: 'binary_sensor.k' };
  assert.deepEqual(historyAnswers(f('name', 'entity_id', 'type'), who), { name: 'Kids', entity_id: 'binary_sensor.k', type: 'time' });
  assert.deepEqual(historyAnswers(f('state'), who), { state: ['on'] });
  assert.deepEqual(Object.keys(historyAnswers([ro('entity_id'), ...f('state')], who)), ['state']); // shown again, not asked
  assert.deepEqual(historyAnswers(f('start', 'end', 'duration'), who), { start: '{{ today_at() }}', end: '{{ now() }}' });
  assert.deepEqual(historyAnswers(f('period', 'start', 'end', 'duration'), who), { period: 'today' }); // newer versions
  const ent = (platform, device_id) => ({ platform, device_id });
  const hass = {
    entities: { 'media_player.adb': ent('androidtv', 'a'), 'media_player.k': ent('androidtv_remote', 'b'), 'remote.k': ent('androidtv_remote', 'b'), 'media_player.lg': ent('webostv', 'c'), 'media_player.r': ent('roku', 'd') },
    services: { notify: { notify: {}, persistent_notification: {}, send_message: {}, tv_popup: {}, mobile_app_pixel_8: {} } },
    states: { 'notify.pixel_8': { attributes: {} }, 'notify.mail': { attributes: { friendly_name: 'Mail' } }, 'automation.x': { attributes: { id: 'sweet_home_screen_time_sensor_k_today' } } },
  };
  assert.deepEqual(['media_player.adb', 'media_player.k', 'media_player.lg', 'media_player.r'].map(id => { const a = homeAction(hass, id); return a && [a.action, a.target.entity_id, a.data.command]; }),
    [['androidtv.adb_command', 'media_player.adb', 'HOME'], ['remote.send_command', 'remote.k', 'HOME'], null, null]); // no way home: LG; a Roku with no remote entity
  assert.deepEqual(notifyTargets(hass), [['notify.mobile_app_pixel_8', 'Pixel 8'], ['notify.tv_popup', 'Tv popup'], ['entity:notify.mail', 'Mail']]);
  assert.equal(autoId('sensor.k_today'), 'sweet_home_screen_time_sensor_k_today');
  assert.equal(autoEntity(hass, 'sensor.k_today'), 'automation.x'); assert.equal(autoEntity(hass, 'sensor.other'), null);
  const x = { name: 'Kids', tvs: ['media_player.k'], timer: 'sensor.k_today', select: 'input_select.k', block: 'input_boolean.b', allow: 'input_boolean.f' };
  const A = screenTimeAutomation(hass, x, { action: 'home', warn: 10, notify: ['notify.mobile_app_pixel_8', 'entity:notify.mail'] });
  assert.deepEqual(A.triggers.map(y => y.id), ['up', 'warn', 'day']);
  const [up, warn, day] = A.actions[0].choose.map(o => o.sequence);
  assert.deepEqual(up.map(s => s.action), ['remote.send_command', 'notify.mobile_app_pixel_8', 'notify.send_message']); // the TV first
  assert.deepEqual(warn.map(s => s.data.message), ['10 minutes of screen time left', '10 minutes of screen time left']);
  assert.deepEqual(day, [{ action: 'homeassistant.turn_off', target: { entity_id: 'input_boolean.f' } }]);
  assert.deepEqual(A.variables.sweet_home, { action: 'home', warn: 10, notify: ['notify.mobile_app_pixel_8', 'entity:notify.mail'] }); // read back by the editor
  // a tracker: watched means an app that counts is on; Block is every app, unless the limit is one app's
  const act = y => /set active = (.*?) -%}/.exec(screenTimeAutomation(hass, { ...x, ...y }, { action: 'off', warn: 0, notify: [] }).triggers[0].value_template)[1];
  assert.deepEqual([act({}), act({ tracker: 'binary_sensor.t' }), act({ tracker: 'binary_sensor.t', app: true })], ['w.on', "is_state('binary_sensor.t', 'on') or (blocked and w.on)", "is_state('binary_sensor.t', 'on')"]);
  // several TVs: only those being watched are acted on
  const two = screenTimeAutomation(hass, { ...x, tvs: ['media_player.k', 'media_player.lg'] }, { action: 'off', warn: 0, notify: [] }).actions[0].choose[0].sequence;
  assert.deepEqual(two.map(s => [/\{\{ '(.*)' in w\.tvs \}\}$/.exec(s.if[0].value_template)[1], s.then[0].target.entity_id, 'tv' in s.then[0]]), [['media_player.k', 'media_player.k', false], ['media_player.lg', 'media_player.lg', false]]);
  // no way to the home screen: turned off; no one to tell: no warning; no Force Unblock: nothing at midnight
  const B = screenTimeAutomation(hass, { ...x, tvs: ['media_player.lg'], allow: null }, { action: 'home', warn: 10, notify: [] });
  assert.deepEqual([B.triggers.map(y => y.id), B.actions[0].choose[0].sequence.map(s => s.action)], [['up'], ['media_player.turn_off']]);
  const P = screenTimeAutomation(hass, x, { action: 'pause', warn: 0, notify: [] }); // a paused TV is left alone until it plays
  assert.ok(P.triggers[0].value_template.includes("in ['on', 'playing', 'buffering']"));
});
test('screen time, network block: AdGuard Home, Pi-hole and a switch: what is checked, pasted and put in the automation', async () => {
  const { SERVICES, blockWhat, netClients, netUrl, netConfig, netYaml, netReady, netCommands, denyRegex, findBlocker, findAddress, APP_URL } = await import('../src/stblock.js');
  const { screenTimeAutomation } = await import('../src/stsetup.js');
  assert.equal(new Set(SERVICES.map(s => s[0])).size, SERVICES.length);
  for (const [id, name, domains] of SERVICES) assert.deepEqual(blockWhat(domains.split(' '), 'pihole').bad, [], `${id} (${name}): every domain is one`);
  // AdGuard Home reads its own services; Pi-hole gets their domains; a site is typed any way; the rest is refused
  assert.deepEqual(blockWhat(['netflix', 'shahid', 'https://www.Example.com/tv', 'lionsgateplus'], 'adguard'), { all: false, services: ['netflix', 'lionsgateplus'], domains: ['shahid.net', 'shahid.mbc.net', 'example.com'], bad: [] });
  const ph = blockWhat(['netflix', 'lionsgateplus', 'a b.com'], 'pihole'); assert.ok(ph.domains.includes('nflxvideo.net')); assert.deepEqual([ph.services, ph.bad], [[], ['lionsgateplus', 'a b.com']]);
  assert.deepEqual(blockWhat(['internet', 'netflix'], 'adguard'), { all: true, services: [], domains: [], bad: [] });
  assert.deepEqual(netClients(" 192.168.1.5, Kid's|TV ,"), ['192.168.1.5', 'Kid s TV']);
  assert.deepEqual([netUrl('192.168.1.2/admin/', 'pihole'), netUrl('https://dns.lan:444/#x', 'adguard'), netUrl('', 'adguard'), netUrl('ftp://a', 'adguard'), netUrl('x', 'adguard_app')], ['http://192.168.1.2', 'https://dns.lan:444', '', '', APP_URL]);
  const full = { kind: 'adguard', url: '192.168.1.2:3000', ip: '192.168.1.5', what: ['youtube'] };
  assert.equal(netConfig(null), null); assert.equal(netConfig({ kind: 'none' }), null);
  for (const gone of ['url', 'ip', 'what']) assert.ok(netConfig({ ...full, [gone]: '' }).error, gone);
  assert.ok(netConfig({ kind: 'switch' }).error); assert.equal(netConfig(full).url, 'http://192.168.1.2:3000');
  // what is pasted: every command of its kind, a password only through secrets.yaml, a bare https address without its certificate
  for (const kind of ['adguard', 'adguard_app', 'pihole']) {
    const y = netYaml(kind, 'http://192.168.1.2'); assert.ok(y.config.startsWith('rest_command:\n'));
    assert.deepEqual([...y.config.matchAll(/^ {2}(\w+):$/gm)].map(m => m[1]).sort(), netCommands(kind).sort());
    assert.equal(!!y.secrets, kind !== 'adguard_app'); assert.ok(!/verify_ssl/.test(y.config));
    for (const [, k] of y.config.matchAll(/!secret (\w+)/g)) assert.ok(y.secrets.includes(`${k}: `), k);
    assert.equal(netReady({ services: { rest_command: Object.fromEntries(netCommands(kind).map(c => [c, {}])) } }, kind), true); assert.ok(!netReady({ services: {} }, kind));
  }
  assert.match(netYaml('pihole', 'https://192.168.1.2').config, /verify_ssl: false/); assert.ok(!/verify_ssl/.test(netYaml('pihole', 'https://pi.hole').config));
  // Pi-hole's regex: the site and what is under it, nothing that only ends alike
  const rx = new RegExp(denyRegex({ domains: ['youtube.com'] }, 'tag')); assert.deepEqual(['youtube.com', 'www.youtube.com', 'notyoutube.com', 'youtube.com.evil.org'].map(d => rx.test(d)), [true, true, false, false]);
  // the automation: blocked and unblocked, also at a start and now and then; the choices are read back; the steps before are as without it
  const x = { name: 'Kids', tvs: ['media_player.k'], timer: 'sensor.k_today', select: 'input_select.k', block: 'input_boolean.b', allow: 'input_boolean.f' }, o = { action: 'off', warn: 0, notify: [] };
  const plain = screenTimeAutomation({}, x, o), A = screenTimeAutomation({}, x, { ...o, net: full });
  assert.deepEqual(A.triggers.slice(0, 2), plain.triggers); assert.deepEqual(A.triggers.slice(2).map(y => [y.trigger, y.id]), [['template', 'net'], ['template', 'net'], ['homeassistant', 'net'], ['time_pattern', 'net']]);
  assert.deepEqual(A.variables.sweet_home.net, full); assert.ok(!('net' in plain.variables.sweet_home));
  const acts = JSON.stringify(A.actions[0].choose.at(-1)); assert.ok(['rules', 'services', 'set_rules'].every(c => acts.includes(`rest_command.sweet_home_adguard_${c}`)));
  const S = (blocked, action = 'none') => screenTimeAutomation({}, x, { action, warn: 0, notify: [], net: { kind: 'switch', entity: 'switch.tv_net', blocked } }).actions[0].choose;
  assert.deepEqual(S('on')[0].sequence, []); assert.equal(S('on').at(-1).sequence.at(-1).target.entity_id, 'switch.tv_net'); assert.notEqual(JSON.stringify(S('on')), JSON.stringify(S('off')));
  // filled in from Home Assistant: the integration's address (the app has none to type), the TV's from a device tracker
  const D = (platform, configuration_url) => ({ entities: { 'switch.p': { platform, device_id: 'd' } }, devices: { d: { configuration_url } } });
  assert.deepEqual([findBlocker(D('adguard', 'homeassistant://app/a0d7b954_adguard')), findBlocker(D('adguard', 'http://10.0.0.2:3000')), findBlocker(D('pi_hole', 'http://10.0.0.3:80/admin')), findBlocker({})],
    [{ kind: 'adguard_app', url: '' }, { kind: 'adguard', url: 'http://10.0.0.2:3000' }, { kind: 'pihole', url: 'http://10.0.0.3' }, null]);
  const net = { entities: { 'media_player.k': { device_id: 'tv' }, 'device_tracker.k': { device_id: 'r' } }, devices: { tv: { connections: [['mac', 'aa:bb:cc:dd:ee:ff']] } }, states: { 'device_tracker.k': { attributes: { ip: '10.0.0.9', mac: 'AA:BB:CC:DD:EE:FF' } } } };
  assert.equal(findAddress(net, 'media_player.k'), '10.0.0.9'); assert.equal(findAddress(net, 'media_player.x'), '');
});
test('screen time, Node-RED flow: the nodes are wired, no password is copied, and the TV is blocked and unblocked by its code', async () => {
  const { screenTimeFlow } = await import('../src/nodered.js');
  const x = { name: 'Kids', tvs: ['media_player.k'], timer: 'sensor.k_today', select: 'input_select.k', block: 'input_boolean.b', allow: 'input_boolean.f' };
  const flow = net => screenTimeFlow({}, x, { action: 'off', warn: 10, notify: ['notify.me'], net }), IP = '192.168.1.5';
  const nets = { none: undefined, switch: { kind: 'switch', entity: 'switch.net', blocked: 'off' }, adguard: { kind: 'adguard', url: 'https://10.0.0.2', ip: IP, what: ['youtube', 'a.com'] }, pihole: { kind: 'pihole', url: '10.0.0.3', ip: IP, what: ['a.com'] } };
  for (const [k, net] of Object.entries(nets)) {
    const F = flow(net), ids = new Set(F.map(n => n.id)); assert.equal(ids.size, F.length, k);
    for (const n of F) for (const w of (n.wires || []).flat()) assert.ok(ids.has(w), `${k}: ${n.name}`);
    for (const e of F[0].env) assert.equal(e.value, '', 'the login is typed in Node-RED');
    assert.equal(F.some(n => n.type === 'http request'), k === 'adguard' || k === 'pihole'); assert.equal(F.some(n => n.type === 'tls-config'), k === 'adguard');
  }
  // runs a function node: its sent messages, with what it keeps between two
  const run = (n, ctx = {}) => (msg, env = {}) => { const out = []; const r = new Function('msg', 'node', 'env', 'context', 'setTimeout', 'Buffer', n.func)(msg, { status() {}, warn(w) { out.warn = w; }, send(m) { out.push(m); } }, { get: k => env[k] }, { get: k => ctx[k], set: (k, v) => { ctx[k] = v; } }, f => f(), Buffer); if (r) out.push(r); return out; };
  const D = run(flow(nets.switch).find(n => n.name === 'Decide')), say = (o, topic) => { const [r] = D({ payload: JSON.stringify({ active: true, over: false, sure: true, warn: false, ...o }), topic }); return r[0].map(m => m.payload.action); };
  assert.deepEqual([say({}), say({}), say({ warn: true }), say({ over: true }), say({ over: true }), say({ over: true }, 'check'), say({ over: false, sure: false }), say({})],
    [['homeassistant.turn_on'], [], ['notify.me'], ['media_player.turn_off', 'notify.me', 'homeassistant.turn_off'], [], ['homeassistant.turn_off'], [], ['homeassistant.turn_on']]);
  // the network node against a stand-in for each server
  const drive = (n, server, block, env) => { const f = run(n); let [m] = f({ block }, env), i = 0; while (m && i++ < 20) { const [statusCode, body] = server(m.method, new URL(m.url).pathname, m.payload, m.headers); const out = f({ ...m, statusCode, payload: typeof body === 'string' ? body : JSON.stringify(body) }, env); if (out.warn) return out.warn; [m] = out; } return i; };
  let rules = ['! mine', '||ads.com^'], writes = 0; const mine = [...rules], login = { ADGUARD_USER: 'u', ADGUARD_PASSWORD: 'p:"' };
  const ag = (m, p, b, h) => (h.Authorization !== 'Basic ' + Buffer.from('u:p:"').toString('base64') ? [401, ''] : p.endsWith('/status') ? [200, { user_rules: rules }] : p.endsWith('/all') ? [200, { blocked_services: [{ id: 'youtube', rules: ['||yt.com^', '||x.com^$denyallow=y.com'] }, { id: 'other', rules: ['||no.com^'] }] }] : (writes++, rules = b.rules, [200, 'OK\n']));
  const A = flow(nets.adguard).find(n => n.name === 'Block or unblock the TV'), end = `client='${IP}',important`;
  assert.match(drive(A, ag, 'on', {}), /wrong/); assert.deepEqual(rules, mine);
  assert.match(drive(A, (m, p) => (p.endsWith('/status') ? [200, 'busy'] : assert.fail('nothing is written on a guess')), 'off', login), /unexpected/);
  drive(A, ag, 'on', login); assert.deepEqual(rules, [...mine, '! Sweet Home: sweet_home_screen_time_sensor_k_today', `||a.com^$${end}`, `||yt.com^$${end}`, `||x.com^$denyallow=y.com,${end}`]);
  drive(A, ag, 'on', login); assert.equal(writes, 1, 'nothing to change: nothing written');
  rules.push('||later.com^'); drive(A, ag, 'off', login); assert.deepEqual(rules, [...mine, '||later.com^']);
  const db = { deny: [{ domain: 'own', comment: null }], clients: [{ client: IP, comment: 'TV', groups: [0, 3] }], open: 0 };
  const ph = (m, p, b) => (p === '/api/auth' ? (m === 'POST' ? (b.password === 'p' ? (db.open++, [200, { session: { sid: 's' } }]) : [401, { session: { valid: false } }]) : (db.open--, [204, '']))
    : p.endsWith('/regex') ? (m === 'GET' ? [200, { domains: db.deny }] : (db.deny.push(b), [201, {}])) : p.endsWith(':batchDelete') ? (db.deny = db.deny.filter(d => !b.some(y => y.item === d.domain)), [204, ''])
    : p.startsWith('/api/groups/') ? [200, { groups: [{ id: 7 }] }] : m === 'GET' ? [200, { clients: db.clients }] : (Object.assign(db.clients[0], b), [200, {}]));
  const B = flow(nets.pihole).find(n => n.name === 'Block or unblock the TV'), pw = { PIHOLE_PASSWORD: 'p' };
  assert.match(drive(B, ph, 'on', {}), /wrong/);
  drive(B, ph, 'on', pw); drive(B, ph, 'on', pw); assert.deepEqual([db.deny.length, db.deny[1].groups, db.clients, db.open], [2, [7], [{ client: IP, comment: 'TV', groups: [0, 3, 7] }], 0]);
  drive(B, ph, 'off', pw); assert.deepEqual([db.deny, db.open], [[{ domain: 'own', comment: null }], 0]);
});
test('screen time: times from timers, duration sensors (History Stats), number helpers and limit pickers', async () => {
  const { durSec, textSec, fmtDur, stStatus } = await import('../src/screentime.js');
  const S = (state, unit) => ({ state, attributes: unit ? { unit_of_measurement: unit } : {} });
  assert.deepEqual([S('1:32:00'), S('01:32'), S('1.53', 'h'), S('92', 'min'), S('5520', 's'), S('45'), S('unknown'), S('abc'), null].map(durSec), [5520, 5520, 5508, 5520, 5520, 2700, null, null, null]);
  assert.deepEqual(['1 hour', '1.5 hours', '90 min', '2h 30m', '1:30', '30 minutes', 'Unlimited', '', '1,5 h'].map(textSec), [3600, 5400, 5400, 9000, 5400, 1800, null, null, 5400]);
  assert.deepEqual([0, 59, 3300, 5520, 7200].map(s => fmtDur(s)), ['0 min', '1 min', '55 min', '1 h 32 min', '2 h']);
  const k = o => stStatus(o).kind;
  assert.deepEqual([k({ used: 5520, lim: 7200 }), k({ used: 3300, lim: 3600 }), k({ used: 3700, lim: 3600 }), k({ used: 6000, lim: 7200 }), k({ used: 60, lim: null }), k({ used: 60, lim: 3600, blocked: true }), k({ used: 60, lim: 3600, allowed: true })],
    ['some', 'low', 'over', 'some', 'none', 'blocked', 'allowed']);
  assert.deepEqual(stStatus({ used: 1800, lim: 7200 }), { kind: 'ok', left: 5400, pct: 25 });
});
test('two rooms on the same area (or with the same name) still get their own ids', () => {
  const m = buildModel({ house: { rooms: [{ area: 'living', rects: [[0, 0, 4, 4]] }, { area: 'living', name: 'Living room corridor', rects: [[4, 0, 6, 4]] }, { name: 'Hall', rects: [[0, 4, 4, 6]] }, { name: 'Hall', rects: [[4, 4, 6, 6]] }] } }, hass);
  assert.deepEqual(m.rooms.map(r => r.id), ['living', 'living_2', 'hall', 'hall_2']);
});
test('two sofas overlapping at a right angle become one L-shaped sofa', () => {
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'Lounge', rects: [[0, 0, 6, 5]], furniture: [{ type: 'sofa', from: [0.2, 0.2], to: [3.2, 1.1], back: 'n' }, { type: 'sofa', from: [0.2, 0.2], to: [1.1, 3], back: 'w' }, { type: 'sofa', from: [4, 3], to: [5.8, 3.9], back: 's' }] }] } }, hass);
  const [A, B, C] = m.furniture.filter(f => f.type === 'sofa');
  assert.deepEqual([A.arms, A.cornerBack, B.arms, B.z0, B.z1], ['end', 'start', 'end', 1.1, 3], 'A keeps the corner, B starts at its edge, no arms at the joint');
  assert.equal(C.arms, undefined, 'a sofa on its own keeps both arms');
  // a sofa along the top that runs past the side sofa ends at its outer edge; one that stops inside it reaches it
  for (const [topTo, sideFrom, sideTo] of [[[5.6, 1.05], [4.5, 0.15], [5.4, 3.6]], [[5.0, 1.05], [4.5, 0.15], [5.4, 3.6]]]) {
    const m2 = buildModel({ house: { windows: 'none', rooms: [{ name: 'Lounge', rects: [[0, 0, 6, 5]], furniture: [{ type: 'sofa', from: [0.8, 0.15], to: topTo, back: 'n' }, { type: 'sofa', from: sideFrom, to: sideTo, back: 'e' }] }] } }, hass);
    const [T, S] = m2.furniture.filter(f => f.type === 'sofa');
    assert.deepEqual([T.x0, T.x1, T.cornerBack, S.z0, S.x1], [0.8, 5.4, 'end', 1.05, 5.4], `top to ${topTo[0]}: a square corner`);
  }
});
test('two counters overlapping at a right angle become one corner counter (tops of another height stay apart)', () => {
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'Kitchen', rects: [[0, 0, 6, 5]], furniture: [
    { type: 'block', from: [0.1, 0.1], to: [3, 0.7], h: 0.9 }, { type: 'block', from: [0.1, 0.1], to: [0.7, 3], h: 0.9 }, { type: 'block', from: [0.1, 0.1], to: [3, 0.7], h: 0.05, y: 0.9 }] }] } }, hass);
  const [A, B, top] = m.furniture.filter(f => f.type === 'block');
  assert.deepEqual([A.x0, A.x1, A.z0, A.z1], [0.1, 3, 0.1, 0.7], 'the one along x keeps the corner');
  assert.deepEqual([B.z0, B.z1], [0.7, 3], 'the other starts at its edge');
  assert.deepEqual([top.z0, top.z1], [0.1, 0.7], 'a top at another height is left as it is');
});
test('furniture keeps its place in the config and its entities', () => {
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]], furniture: [{ type: 'lamp', x: 1, z: 1, entity: 'light.living' }, { type: 'bed', x: 2, z: 2, entities: ['light.bed', 'light.living'] }] }] } }, hass);
  assert.deepEqual(m.furniture.map(f => f.src), [{ room: 0, i: 0 }, { room: 0, i: 1 }]);
  assert.deepEqual(m.furniture[1].entities, ['light.bed', 'light.living']);
  assert.deepEqual(furnEntities({ type: 'charger', plug: 'switch.outlet' }), ['switch.outlet']);
});
test('suggested furniture is written like YAML', () => {
  const f = autoFurnitureConfig({ name: 'Living room', rects: [[0, 0, 6, 5]] });
  assert.ok(f.length > 3);
  assert.ok(f.every(p => !('x0' in p) && !('room' in p)));
  assert.match(f.find(p => p.type === 'sofa').color, /^#[0-9a-f]{6}$/);
});

test('automatic bedrooms get bedside tables next to the bed', () => {
  const big = autoFurnitureConfig({ name: 'Master bedroom', rects: [[0, 0, 5, 4]] }), small = autoFurnitureConfig({ name: 'Kids room', rects: [[0, 0, 3, 3]] });
  const ns = big.filter(p => p.type === 'nightstand'), bed = big.find(p => p.type === 'bed');
  assert.equal(ns.length, 2);
  for (const n of ns) { assert.ok(Math.abs(Math.abs(n.x - bed.x) - (bed.width / 2 + 0.3)) < 0.02); assert.ok(n.z > bed.z); }
  assert.equal(small.filter(p => p.type === 'nightstand').length, 1);
});

test('a plug\'s power sensor is found without being picked', () => {
  const S = (u, dcl) => st('5', { unit_of_measurement: u, ...(dcl ? { device_class: dcl } : {}) });
  const R = registry({ states: { 'switch.a': st('on'), 'sensor.a_energy': S('kWh', 'energy'), 'sensor.a_power': S('W', 'power'),
      'switch.b': st('on'), 'sensor.b_today': S('kWh'), 'sensor.b_load': S('W'),
      'switch.c': st('on'), 'sensor.c_power': S('W'), 'switch.d': st('on'), 'sensor.d_voltage': S('V', 'voltage') },
    entities: { 'switch.a': { device_id: 'A' }, 'sensor.a_energy': { device_id: 'A' }, 'sensor.a_power': { device_id: 'A', entity_category: 'diagnostic' },
      'switch.b': { device_id: 'B' }, 'sensor.b_today': { device_id: 'B' }, 'sensor.b_load': { device_id: 'B' }, 'switch.d': { device_id: 'D' }, 'sensor.d_voltage': { device_id: 'D' } } });
  assert.equal(R.powerOf('switch.a'), 'sensor.a_power'); // device class power, even as a diagnostic entity
  assert.equal(R.powerOf('switch.b'), 'sensor.b_load'); // no device class: a W unit
  assert.equal(R.powerOf('switch.c'), 'sensor.c_power'); // no device: named after the plug
  assert.equal(R.powerOf('switch.d'), null); // nothing that reads power
});

test('an AC piece replaces the room\'s automatic unit and works with its climate entity', () => {
  const h = { ...hass, states: { ...hass.states, 'climate.bed': st('cool') }, entities: { ...hass.entities, 'climate.bed': { area_id: 'bed' } } };
  const auto = buildModel({ house: { rooms: [{ area: 'bed', rects: [[0, 0, 4, 4]] }] } }, h);
  assert.ok(auto.rooms[0].ac);
  const m = buildModel({ house: { rooms: [{ area: 'bed', rects: [[0, 0, 4, 4]], furniture: [{ type: 'ac', x: 0.2, z: 2, facing: 'e' }] }] } }, h);
  assert.equal(m.rooms[0].ac, undefined);
  assert.deepEqual(m.furniture.find(f => f.type === 'ac').entities, ['climate.bed']);
});

test('automatic bathrooms get a toilet, a sink and a bathtub or shower; laundries a washing machine', () => {
  const T = c => autoFurnitureConfig(c).map(p => p.type);
  assert.deepEqual(T({ name: 'Bathroom', rects: [[0, 0, 2.6, 2.6]] }).sort(), ['bathtub', 'sink', 'toilet']);
  assert.deepEqual(T({ name: 'Guest WC', rects: [[0, 0, 1.6, 2.2]] }).sort(), ['shower', 'sink', 'toilet']);
  assert.ok(T({ name: 'Laundry', rects: [[0, 0, 2, 2]] }).includes('washer'));
  // nothing sticks out of a small bathroom
  for (const p of autoFurnitureConfig({ name: 'Bathroom', rects: [[0, 0, 1.6, 2.2]] })) assert.ok(p.x - p.w / 2 >= 0 && p.x + p.w / 2 <= 1.6 && p.z - p.d / 2 >= 0 && p.z + p.d / 2 <= 2.2, p.type);
});

test('the automatic AC of an outline room hangs on its top wall, not mid-room', () => {
  const h = { ...hass, states: { ...hass.states, 'climate.bed': st('cool') }, entities: { ...hass.entities, 'climate.bed': { area_id: 'bed' } } };
  const m = buildModel({ house: { rooms: [{ area: 'bed', points: [[0, 0], [6, 0], [6, 4], [1.2, 4], [0, 2.8, 0.7]] }] } }, h);
  const r = m.rooms[0], top = Math.min(...r.rects.map(q => q[1]));
  assert.ok(Math.abs(r.ac.z - (top + 0.14)) < 1e-6, JSON.stringify(r.ac));
});

test('smart plugs: outlets, switches with a power sensor or named like a plug / charger; added ones move to Plugs', () => {
  const h = { states: { 'switch.phone_charger': st('on', { friendly_name: 'Phone Charger' }), 'switch.lamp': st('off', { friendly_name: 'Lamp' }), 'sensor.lamp_power': st('3', { unit_of_measurement: 'W' }),
      'switch.dnd': st('off', { friendly_name: 'Do not disturb' }), 'switch.socket': st('on', { device_class: 'outlet' }) },
    entities: { 'switch.phone_charger': { area_id: 'bed' }, 'switch.lamp': { area_id: 'bed', device_id: 'L' }, 'sensor.lamp_power': { device_id: 'L' }, 'switch.dnd': { area_id: 'bed' }, 'switch.socket': { area_id: 'bed' } },
    areas: { bed: { area_id: 'bed', name: 'Bedroom' } }, devices: {}, floors: {} };
  const r = buildModel({ house: { rooms: [{ area: 'bed', rects: [[0, 0, 4, 4]] }] } }, h).rooms[0];
  assert.deepEqual(r.plugs.map(p => p.id).sort(), ['switch.lamp', 'switch.phone_charger', 'switch.socket']);
  assert.equal(r.plugs.find(p => p.id === 'switch.phone_charger').icon, 'mdi:cellphone-charging');
  assert.deepEqual(r.entities.map(e => e.id), ['switch.dnd']);
  // picked by hand under the room's entities: still shown with its plugs
  const r2 = buildModel({ house: { rooms: [{ area: 'bed', rects: [[0, 0, 4, 4]], plugs: [], entities: ['switch.phone_charger', 'switch.dnd'] }] } }, h).rooms[0];
  assert.deepEqual([r2.plugs.map(p => p.id), r2.entities.map(e => e.id)], [['switch.phone_charger'], ['switch.dnd']]);
});

test('room icons: a bathroom or laundry room is not a bedroom', () => {
  const ic = n => buildModel({ house: { rooms: [{ name: n, rects: [[0, 0, 3, 3]] }] } }, hass).rooms[0].icon;
  assert.deepEqual(['Bathroom', 'Laundry room', 'Master bedroom', 'Guest room', 'Storage room'].map(ic), ['mdi:shower', 'mdi:washing-machine', 'mdi:bed', 'mdi:bed', 'mdi:archive']);
});

test('French room names: the same icon, floor, outdoor and furniture as the English names', () => {
  const names = ['Séjour', 'Cuisine', 'Salle à manger', 'Salle de bain', 'Chambre parentale', 'Bureau', 'Allée', 'Jardin', 'Terrasse', 'Couloir', 'Escalier', 'Buanderie', 'Cave', 'Extérieur'];
  const m = buildModel({ house: { auto_furniture: true, rooms: names.map((name, i) => ({ name, rects: [[i * 5, 0, i * 5 + 4, 3.5]] })) } }, hass);
  const by = Object.fromEntries(names.map((n, i) => [n, m.rooms[i]])), has = (n, type) => m.furniture.some(f => f.room === by[n].id && f.type === type);
  assert.deepEqual(names.map(n => by[n].icon), ['mdi:sofa', 'mdi:countertop', 'mdi:table-chair', 'mdi:shower', 'mdi:bed', 'mdi:desk', 'mdi:car', 'mdi:flower', 'mdi:flower', 'mdi:door-open', 'mdi:stairs', 'mdi:washing-machine', 'mdi:archive', 'mdi:flower']);
  assert.deepEqual(names.map(n => by[n].floor), ['wood', 'tile', 'wood', 'tile', 'carpet', 'wood', 'asphalt', 'stone', 'stone', 'marble', 'marble', 'tile', 'marble', 'stone']);
  assert.deepEqual(names.filter(n => by[n].outdoor), ['Allée', 'Jardin', 'Terrasse', 'Extérieur']);
  for (const [n, type] of [['Séjour', 'sofa'], ['Cuisine', 'table'], ['Salle à manger', 'chair'], ['Salle de bain', 'toilet'], ['Bureau', 'chair'], ['Allée', 'car'], ['Jardin', 'tree'], ['Terrasse', 'plant'], ['Escalier', 'stairs'], ['Buanderie', 'washer']]) assert.ok(has(n, type), `${n}: ${type}`);
  assert.equal(m.furniture.find(f => f.room === by['Chambre parentale'].id && f.type === 'bed').width, 1.8, 'a double bed in the master bedroom');
});

test('French room names: accents, case and apostrophes do not matter; short words only match whole words', () => {
  const ic = n => buildModel({ house: { rooms: [{ name: n, rects: [[0, 0, 3, 3]] }] } }, hass).rooms[0];
  assert.deepEqual(['Entree', 'ENTRÉE', 'Salle d\'eau', 'Salle d’eau', 'Chambre d’amis', 'Grenier', 'Débarras'].map(n => ic(n).icon), ['mdi:door-open', 'mdi:door-open', 'mdi:shower', 'mdi:shower', 'mdi:bed', 'mdi:archive', 'mdi:archive']);
  assert.ok(ic('Cour').outdoor, 'a yard'); assert.ok(!ic('Couloir').outdoor, 'a corridor is no yard');
  assert.equal(ic('Cavelier').icon, 'mdi:home-outline', 'a name that only starts like a room word');
  assert.equal(ic('Stairs').floor, 'marble', 'English names unchanged');
});

test('Arabic room names: the same icon, floor, outdoor and furniture as the English names', () => {
  const names = ['غرفة المعيشة', 'المطبخ', 'صالة الطعام', 'الحمام', 'غرفة النوم الرئيسية', 'غرفة الأطفال', 'المكتب', 'الكراج', 'الحديقة', 'السطح', 'الممر', 'الدرج', 'غرفة الغسيل', 'المخزن'];
  const m = buildModel({ house: { auto_furniture: true, rooms: names.map((name, i) => ({ name, rects: [[i * 5, 0, i * 5 + 4, 3.5]] })) } }, hass);
  const by = Object.fromEntries(names.map((n, i) => [n, m.rooms[i]])), has = (n, type) => m.furniture.some(f => f.room === by[n].id && f.type === type);
  assert.deepEqual(names.map(n => by[n].icon), ['mdi:sofa', 'mdi:countertop', 'mdi:table-chair', 'mdi:shower', 'mdi:bed', 'mdi:teddy-bear', 'mdi:desk', 'mdi:garage', 'mdi:flower', 'mdi:flower', 'mdi:door-open', 'mdi:stairs', 'mdi:washing-machine', 'mdi:archive']);
  assert.deepEqual(names.map(n => by[n].floor), ['wood', 'tile', 'wood', 'tile', 'carpet', 'carpet', 'wood', 'asphalt', 'stone', 'stone', 'marble', 'marble', 'tile', 'marble']);
  assert.deepEqual(names.filter(n => by[n].outdoor), ['الحديقة', 'السطح']);
  for (const [n, type] of [['غرفة المعيشة', 'sofa'], ['المطبخ', 'table'], ['الحمام', 'toilet'], ['الكراج', 'car'], ['الحديقة', 'tree'], ['الدرج', 'stairs'], ['غرفة الغسيل', 'washer']]) assert.ok(has(n, type), `${n}: ${type}`);
  assert.equal(m.furniture.find(f => f.room === by['غرفة النوم الرئيسية'].id && f.type === 'bed').width, 1.8, 'a double bed in the master bedroom');
});

test('Arabic room names: short vowels and letter forms do not matter; a word inside a longer one does not count', () => {
  const r = n => buildModel({ house: { rooms: [{ name: n, rects: [[0, 0, 3, 3]] }] } }, hass).rooms[0];
  assert.deepEqual(['غُرفةُ النَّوم', 'غرفه النوم', 'دورة المياه', 'الصالة', 'مجلس الضيوف', 'البلكونه'].map(n => r(n).icon), ['mdi:bed', 'mdi:bed', 'mdi:shower', 'mdi:sofa', 'mdi:sofa', 'mdi:flower']);
  assert.equal(r('حمام السباحة').icon, 'mdi:home-outline', 'a swimming pool is no bathroom (nor a yard: باحة inside سباحة)');
  assert.ok(!r('حمام السباحة').outdoor);
  assert.equal(r('مصلى').icon, 'mdi:home-outline', 'a name with no room word');
});

test('roomWords: a room name with the English words it stands for, for the name-based rules', () => {
  assert.match(roomWords('Jardin'), /garden/); assert.match(roomWords('Couloir'), /corridor/); assert.match(roomWords('Salle de bains'), /bath/);
  assert.match(roomWords('Chambre d’enfant'), /bed/); assert.match(roomWords('Chambre d’enfant'), /kid/);
  assert.equal(roomWords('Living Room'), 'living room');
});

test('Spanish room names: the same icon and furniture as the English names', () => {
  const icon = n => buildModel({ house: { rooms: [{ name: n, rect: [0, 0, 4, 4] }] } }, hass).rooms[0].icon;
  for (const [es, en] of [['Salón', 'Living room'], ['Cuarto de estar', 'Living room'], ['Cocina', 'Kitchen'], ['Comedor', 'Dining room'], ['Baño', 'Bathroom'], ['Cuarto de baño', 'Bathroom'],
    ['Baño principal', 'Bathroom'], ['Dormitorio', 'Bedroom'], ['Cuarto de Ana', 'Bedroom'], ['Dormitorio principal', 'Master bedroom'], ['Habitación de invitados', 'Guest room'], ['Cuarto de lavado', 'Laundry'],
    ['Cuarto de juegos', 'Playroom'], ['Despacho', 'Office'], ['Garaje', 'Garage'], ['Jardín', 'Garden'], ['Terraza', 'Terrace'], ['Pasillo', 'Corridor'], ['Entrada principal', 'Entrance'], ['Escalera', 'Stairs'], ['Trastero', 'Storage']]) {
    assert.equal(icon(es), icon(en), `${es}: icon`);
    const T = n => autoFurnitureConfig({ name: n, rects: [[0, 0, 4, 4]] }).map(p => p.type);
    assert.deepEqual(T(es), T(en), `${es}: furniture`);
  }
  assert.doesNotMatch(roomWords('Cuarto de lavado'), /bed/); assert.doesNotMatch(roomWords('Baño principal'), /master/);
  assert.equal(roomWords('Patio'), 'patio', 'an English Patio stays a patio, not a yard');
});

test('German, Italian, Dutch, Portuguese and Turkish room names: the same icon and furniture as the English names', () => {
  const icon = n => buildModel({ house: { rooms: [{ name: n, rect: [0, 0, 4, 4] }] } }, hass).rooms[0].icon, T = n => autoFurnitureConfig({ name: n, rects: [[0, 0, 4, 4]] }).map(p => p.type);
  const EN = ['Living room', 'Kitchen', 'Dining room', 'Bathroom', 'Bedroom', 'Master bedroom', 'Guest room', 'Playroom', 'Office', 'Garage', 'Garden', 'Terrace', 'Balcony', 'Corridor', 'Entrance', 'Stairs', 'Laundry', 'Basement', 'Storage'];
  const BY = { de: ['Wohnzimmer', 'Küche', 'Esszimmer', 'Badezimmer', 'Schlafzimmer', 'Elternschlafzimmer', 'Gästezimmer', 'Spielzimmer', 'Arbeitszimmer', 'Garage', 'Garten', 'Terrasse', 'Balkon', 'Flur', 'Eingang', 'Treppe', 'Waschküche', 'Keller', 'Abstellraum'],
    it: ['Soggiorno', 'Cucina', 'Sala da pranzo', 'Bagno', 'Camera da letto', 'Camera matrimoniale', 'Camera degli ospiti', 'Sala giochi', 'Ufficio', 'Garage', 'Giardino', 'Terrazzo', 'Balcone', 'Corridoio', 'Ingresso', 'Scale', 'Lavanderia', 'Seminterrato', 'Ripostiglio'],
    nl: ['Woonkamer', 'Keuken', 'Eetkamer', 'Badkamer', 'Slaapkamer', 'Hoofdslaapkamer', 'Logeerkamer', 'Speelkamer', 'Werkkamer', 'Garage', 'Achtertuin', 'Terras', 'Balkon', 'Gang', 'Ingang', 'Trap', 'Bijkeuken', 'Kelder', 'Berging'],
    pt: ['Sala de estar', 'Cozinha', 'Sala de jantar', 'Banheiro', 'Quarto', 'Quarto de casal', 'Quarto de hóspedes', 'Brinquedoteca', 'Escritório', 'Garagem', 'Jardim', 'Terraço', 'Varanda', 'Corredor', 'Entrada', 'Escada', 'Lavanderia', 'Porão', 'Despensa'],
    tr: ['Oturma Odası', 'Mutfak', 'Yemek Odası', 'Banyo', 'Yatak Odası', 'Ebeveyn Yatak Odası', 'Misafir Odası', 'Oyun Odası', 'Çalışma Odası', 'Garaj', 'Bahçe', 'Teras', 'Balkon', 'Koridor', 'Giriş', 'Merdiven', 'Çamaşırlık', 'Bodrum', 'Kiler'] };
  for (const l in BY) BY[l].forEach((n, i) => {
    for (const x of [n, l === 'tr' ? n.toLocaleUpperCase('tr') : n.toUpperCase()]) assert.equal(icon(x), icon(EN[i]), `${l} ${x}: icon`);
    assert.deepEqual(T(n), T(EN[i]), `${l} ${n}: furniture`);
  });
  for (const n of ['Annas Zimmer', 'Stanza di Anna', 'Anna’s kamer', 'Anna’nın Odası']) { assert.equal(icon(n), icon('Anna’s Room'), n); assert.deepEqual(T(n), T('Anna’s Room'), n); }
  assert.doesNotMatch(roomWords('Waschküche') + roomWords('Bijkeuken'), /kitchen/); assert.doesNotMatch(roomWords('Ebeveyn Banyosu') + roomWords('Bagno padronale'), /master|bed/);
  for (const n of ['Living Room', 'Kitchen', 'Bedroom', 'Master Bathroom', 'Hall', 'Studio', 'Camera Room', 'Storage', 'Patio']) assert.equal(roomWords(n), n.toLowerCase(), `${n}: an English name stays as it is`);
});

test('Plex: found by its integration, library sensors split into shows and movies, plex: false leaves it out', () => {
  const h = JSON.parse(JSON.stringify(hass));
  const add = (id, p, state = 'idle', attributes = {}) => { h.states[id] = { ...st(state), attributes }; h.entities[id] = { platform: p }; };
  assert.equal(buildModel({}, h).E.mserver.plex.off, true, 'no Plex: off');
  add('sensor.plex_server', 'plex', '1'); add('sensor.plex_server_library_films', 'plex', '120', { library_type: 'movie' });
  add('sensor.plex_server_library_tv_shows', 'plex', '35', { library_type: 'show' }); add('media_player.plex_plex_web_chrome', 'plex', 'playing');
  const m = buildModel({}, h), P = m.E.mserver.plex;
  assert.deepEqual([P.off, P.movies, P.shows], [false, ['sensor.plex_server_library_films'], ['sensor.plex_server_library_tv_shows']]);
  assert.ok(m.hasMS, 'the Media Server card shows with Plex alone');
  assert.equal(buildModel({ panels: { media_server: { plex: false } } }, h).E.mserver.plex.off, true);
  // library_count: the Library tiles' numbers (total by default; library / both; anything else: total)
  assert.deepEqual(['total', 'library', 'both', 'x'].map(c => buildModel({ panels: { media_server: { library_count: c } } }, h).E.mserver.count), ['total', 'library', 'both', 'total']);
  assert.equal(m.E.mserver.count, 'total');
});

test('Jellyfin or Jellyfin + JellyHA (hybrid): playing through the official integration, the rest from JellyHA when picked', () => {
  const h = JSON.parse(JSON.stringify(hass));
  const add = (id, p, state = 'idle') => { h.states[id] = st(state); h.entities[id] = { platform: p }; };
  add('media_player.jellyha_library_browser', 'jellyha'); add('sensor.jellyha_connected_clients', 'jellyha', '38'); add('sensor.jellyha_active_sessions', 'jellyha', '2');
  const J = c => buildModel({ panels: { media_server: c } }, h).E.mserver.jellyfin;
  assert.equal(J({}).kind, 'hybrid', 'only JellyHA installed: Jellyfin + JellyHA');
  assert.equal(J({}).view, 'jellyha');
  assert.equal(J({}).clients, 'sensor.jellyha_active_sessions', 'JellyHA: its active sessions, not every connected client');
  add('media_player.living_room_tv', 'jellyfin'); add('sensor.jellyfin_active_clients', 'jellyfin', '1');
  assert.equal(J({}).kind, 'jellyfin', 'both installed, not set: Jellyfin');
  assert.equal(J({}).view, 'jellyfin');
  assert.equal(J({}).clients, 'sensor.jellyfin_active_clients');
  const hy = J({ integration: 'hybrid' });
  assert.deepEqual([hy.kind, hy.view, hy.clients, hy.playClients], ['hybrid', 'jellyha', 'sensor.jellyha_active_sessions', 'sensor.jellyfin_active_clients']);
  assert.equal(J({ integration: 'hybrid', clients_sensor: 'sensor.my_count' }).clients, 'sensor.my_count', 'a picked clients sensor wins');
  assert.equal(J({ integration: 'jellyfin', clients_sensor: 'sensor.my_count' }).clients, 'sensor.my_count');
  assert.equal(J({ integration: 'jellyha' }).kind, 'hybrid', 'the older jellyha setting means Jellyfin + JellyHA');
  assert.equal(J({ integration: 'jellyfin' }).kind, 'jellyfin');
  assert.ok(buildModel({ panels: { media_server: { integration: 'hybrid' } } }, h).hasMS, 'the Media Server card shows');
});

test('Energy Month / Year: from Home Assistant\'s Energy data by default; the picked sensors only with energy_dashboard_totals off', () => {
  const E = c => buildModel({ panels: { energy: c } }, hass).E.energy;
  assert.deepEqual([E({}).monthly, E({}).yearly], [null, null]);
  assert.deepEqual([E({ month_sensor: 'sensor.m', year_sensor: 'sensor.y' }).monthly, E({ month_sensor: 'sensor.m', year_sensor: 'sensor.y' }).yearly], [null, null], 'on by default: the sensors are not used');
  assert.deepEqual([E({ energy_dashboard_totals: false, month_sensor: 'sensor.m', year_sensor: 'sensor.y' }).monthly, E({ energy_dashboard_totals: false, month_sensor: 'sensor.m', year_sensor: 'sensor.y' }).yearly], ['sensor.m', 'sensor.y']);
});

test('Energy extra rows: plain entity IDs (as the card editor writes them) or {entity, name, icon}', () => {
  const x = buildModel({ panels: { energy: { extra: ['sensor.a', { entity: 'sensor.b', name: 'B', icon: 'mdi:car' }, null] } } }, hass).E.energy.extra;
  assert.deepEqual(x.map(r => [r.id, r.icon]), [['sensor.a', 'mdi:flash'], ['sensor.b', 'mdi:car']]);
  assert.equal(x[1].name, 'B');
});

test('Home Lab: each sensor found from the Proxmox node or picked; servers listed automatically unless auto_guests is off', () => {
  const h = JSON.parse(JSON.stringify(hass));
  h.states['sensor.node_pve_cpu_used'] = st('11'); h.entities['sensor.node_pve_cpu_used'] = { platform: 'proxmoxve' };
  const L = c => buildModel({ panels: { homelab: c } }, h).E.lab;
  const a = L({});
  assert.deepEqual([a.cpu, a.mem, a.disk, a.swap, a.cts, a.vms, a.updates, a.temp, a.auto], ['sensor.node_pve_cpu_used', 'sensor.node_pve_memory_used_percentage', 'sensor.node_pve_disk_used_percentage',
    'sensor.node_pve_swap_used_percentage', 'sensor.node_pve_containers_running', 'sensor.node_pve_virtual_machines_running', 'sensor.node_pve_total_updates', null, true]);
  const o = L({ cpu: 's.c', memory: 's.m', disk: 's.d', swap: 's.s', temperature: 's.t', containers: 's.ct', vms: 's.v', updates: 's.u', auto_guests: false, pinned: ['lxc_a_1', { key: 'qemu_b_2', name: 'B' }] });
  assert.deepEqual([o.cpu, o.mem, o.disk, o.swap, o.temp, o.cts, o.vms, o.updates, o.auto], ['s.c', 's.m', 's.d', 's.s', 's.t', 's.ct', 's.v', 's.u', false]);
  assert.deepEqual(o.guests, [['lxc_a_1', null, null], ['qemu_b_2', 'B', undefined]]);
  const none = buildModel({ panels: { homelab: { cpu: 'sensor.my_cpu' } } }, hass).E.lab;
  assert.equal(none.cpu, 'sensor.my_cpu', 'no Proxmox node: picked sensors still make a Home Lab card');
  assert.equal(none.status, null);
});

test('light places: two or more lights of one kind each get their own place, and never one another has', () => {
  const wide = [[0, 0, 6, 4]], deep = [[0, 0, 3, 6]];
  const P = (lights, fx, place, rects = wide) => lightPlaces(lights, fx, place, rects);
  assert.deepEqual(P(['light.a'], {}, {}), {}, 'one light: the room-wide drawing');
  assert.deepEqual(P(['light.a', 'light.b'], {}, {}).center.map(p => p.zone), ['w', 'e'], 'two ceiling lights in a wide room: west and east');
  assert.deepEqual(P(['light.a', 'light.b'], {}, {}, deep).center.map(p => p.zone), ['n', 's'], 'a deep room: north and south');
  assert.deepEqual(P(['a', 'b', 'c'], { a: 'spots', b: 'spots', c: 'spots' }, {}).spots.map(p => p.zone), ['nw', 'ne', 'sw'], 'three spot groups: quarters');
  assert.deepEqual(P(['a', 'b'], { a: 'strip', b: 'strip' }, {}).strip.map(p => p.zone), ['nw', 'se'], 'two strips share the walls out');
  const chosen = P(['a', 'b'], { a: 'spots', b: 'spots' }, { a: 'n' }).spots;
  assert.deepEqual(P(['a', 'b', 'c'], {}, { b: 'n' }).center.map(p => p.zone), ['sw', 'n', 'se'], 'ceiling lamps spread out around a chosen one');
  assert.deepEqual(chosen.map(p => [p.zone, p.auto]), [['n', false], ['s', true]], 'a chosen place is kept; the other goes where it does not overlap');
  const clash = P(['a', 'b'], { a: 'spots', b: 'spots' }, { a: 'c', b: 'ne' }).spots;
  assert.equal(clash[0].zone, 'c'); assert.ok(clash[1].auto, 'a place that overlaps an earlier light is not used');
  assert.deepEqual(P(['a', 'b', 'c'], { c: 'strip' }, { a: 'nw', b: 'nw' }).center.map(p => p.zone), ['nw', 'e'], 'the same spot twice: the second goes as far as it can; kinds are apart');
  assert.equal(P(['a', 'b', 'c'], { c: 'strip' }, {}).strip, undefined, 'one strip keeps its strip_sides');
  assert.ok(zonesClash('strip', 'ne', 'n') && !zonesClash('strip', 'ne', 'sw') && zonesClash('spots', 'n', 'ne') && !zonesClash('spots', 'n', 's') && !zonesClash('center', 'n', 'ne'));
  const m = buildModel({ house: { rooms: [{ area: 'living', rects: [[0, 0, 5, 4]], lights: ['light.a', 'light.b'], light_place: { 'light.b': 'nw' } }] } }, hass).rooms[0];
  assert.deepEqual(m.places.center.map(p => p.zone), ['e', 'nw'], 'the model gives the scene each light\'s place');
  assert.equal(cleanConfig({ house: { rooms: [{ light_place: 'x' }] } }).house.rooms[0].light_place, undefined, 'a light_place that is not a map is dropped');
});

test('light places: exact points for a ceiling light and for each spot of a spot group', () => {
  const R = [[0, 0, 6, 4]], P = (lights, fx, place) => lightPlaces(lights, fx, place, R);
  assert.deepEqual(placePts([1, 2]), [[1, 2]]); assert.deepEqual(placePts([[1, 2], [3, 'x'], [4, 1]]), [[1, 2], [4, 1]]); assert.equal(placePts('n'), null);
  const one = P(['a'], {}, { a: [1.5, 1] }).center;
  assert.deepEqual(one, [{ id: 'a', zone: 'pt', auto: false, pts: [[1.5, 1]] }], 'one ceiling light at an exact point');
  assert.equal(P(['a'], {}, {}).center, undefined, 'one ceiling light, no place: the room-wide lamp');
  const two = P(['a', 'b'], {}, { a: [1.5, 1], b: [1.8, 1.2] }).center;
  assert.ok(two[1].auto && two[1].zone !== 'pt', 'a lamp within 0.6 m of another is moved to a free place');
  const sp = P(['a', 'b'], { a: 'spots', b: 'spots' }, { a: [[1, 1], [2, 1]] }).spots;
  assert.deepEqual(sp[0].pts, [[1, 1], [2, 1]]); assert.ok(sp[1].auto && !sp[1].pts.some(([x, z]) => x < 3 && z < 2), 'the other group keeps out of the quarter the spots are in');
  assert.ok(placesClash('spots', { pts: [[1, 1]] }, { zone: 'nw' }, [0, 0, 6, 4]) && !placesClash('spots', { pts: [[1, 1]] }, { zone: 'se' }, [0, 0, 6, 4]));
  assert.equal(P(['a', 'b'], { a: 'strip', b: 'strip' }, { a: [1, 1] }).strip[0].auto, true, 'a strip has no exact points');
  const m = buildModel({ house: { rooms: [{ area: 'living', rects: [[2, 3, 7, 7]], lights: ['light.a'], light_place: { 'light.a': [4, 5] } }] } }, hass).rooms[0];
  assert.deepEqual(m.places.center[0].pts, [[2, 2]], 'points move with the plan like everything else');
});

test('garden lights (pedestal, wall lantern, uplight): placed like ceiling lights, even one on its own; drawn their own way', () => {
  const one = lightPlaces(['light.post'], { 'light.post': 'pedestal' }, {}, [[0, 0, 6, 4]]);
  assert.deepEqual(one.center.map(p => [p.id, p.zone]), [['light.post', 'c']], 'a single garden light gets a place');
  assert.equal(lightPlaces(['light.ceiling'], {}, {}, [[0, 0, 6, 4]]).center, undefined, 'a single ceiling light is still the room\'s own lamp');
  const m = buildModel({ house: { rooms: [{ name: 'Garden', outdoor: true, rects: [[0, 0, 6, 4]], lights: ['light.a', 'light.b', 'light.c'], light_fx: { 'light.a': 'pedestal', 'light.b': 'wall', 'light.c': 'uplight' } }] } }, hass);
  const r = m.rooms[0];
  assert.deepEqual(r.lightFx, { 'light.a': 'center', 'light.b': 'center', 'light.c': 'center' });
  assert.deepEqual(r.lightStyle, { 'light.a': 'pedestal', 'light.b': 'wall', 'light.c': 'uplight' });
  assert.equal(r.places.center.length, 3);
});
test('hanging lights: over the room\'s table, else a free place; clear of ceiling lights', () => {
  const R = [[0, 0, 6, 4]];
  assert.deepEqual(lightPlaces(['p'], { p: 'pendant' }, {}, R, null, [[2, 2]]).pendant, [{ id: 'p', zone: 'pt', auto: true, pts: [[2, 2]] }], 'one hanging light: over the table');
  const two = lightPlaces(['p', 'q'], { p: 'pendant', q: 'pendant' }, {}, R, null, [[2, 2]]).pendant;
  assert.deepEqual(two[0].pts, [[2, 2]]); assert.ok(Math.hypot(two[1].pts[0][0] - 2, two[1].pts[0][1] - 2) >= 0.6, 'a second one elsewhere');
  const withCeil = lightPlaces(['c', 'p'], { p: 'pendant' }, {}, R, null, []);
  assert.equal(withCeil.center, undefined); assert.notEqual(withCeil.pendant[0].zone, 'c', 'not on the room\'s own ceiling lamp in the middle');
  const placed = lightPlaces(['c1', 'c2', 'p'], { p: 'pendant' }, { c1: [1, 1] }, R, null, [[1.2, 1.1]]).pendant[0];
  assert.ok(Math.hypot(placed.pts[0][0] - 1, placed.pts[0][1] - 1) >= 0.6, 'a table under a ceiling light: the hanging light goes elsewhere');
  const m = buildModel({ house: { rooms: [{ area: 'living', rects: [[0, 0, 5, 4]], lights: ['light.a'], light_fx: { 'light.a': 'pendant' }, furniture: [{ type: 'table', x: 3, z: 1 }] }] } }, hass).rooms[0];
  assert.deepEqual(m.places.pendant[0].pts, [[3, 1]], 'the model hangs it over the table piece');
});

test('TV backlight: a light set as the TV backlight glows around the room\'s TV piece (its place and facing); tv_glow by hand is kept', () => {
  const room = extra => ({ house: { rooms: [{ area: 'living', rects: [[0, 0, 5, 4]], light_fx: { 'light.living': 'tv' },
    furniture: [{ type: 'tv', x: 2.5, z: 3.8, w: 1.4, h: 0.8, y: 0.7, facing: 'n' }], ...extra }] } });
  const G = c => buildModel(c, hass).rooms[0].tvGlow;
  const g = G(room({}));
  assert.ok(g && g.auto, 'placed on the TV');
  assert.deepEqual([g.w, g.h, g.y, g.facing], [1.4, 0.8, 0.7, 'n']);
  assert.equal(G({ house: { rooms: [{ area: 'living', rects: [[0, 0, 5, 4]], furniture: [{ type: 'tv', x: 2.5, z: 3.8 }] }] } }), undefined, 'no TV backlight light: no glow');
  const own = G(room({ tv_glow: { x: 1, z: 1, y: 0.5, w: 1, h: 0.6 } }));
  assert.ok(own && !own.auto && own.w === 1, 'a glow placed by hand is kept');
});


test('"Found from" switches: Jellyfin / Sonarr / Radarr / qBittorrent / Forecast.Solar off leave their part out', () => {
  const h = JSON.parse(JSON.stringify(hass));
  const add = (id, p, state = '1') => { h.states[id] = st(state); h.entities[id] = { platform: p }; };
  add('media_player.living_room_tv', 'jellyfin', 'idle'); add('sensor.jellyfin_active_clients', 'jellyfin');
  add('sensor.sonarr_upcoming', 'sonarr'); add('sensor.sonarr_shows', 'sonarr'); add('sensor.radarr_movies', 'radarr');
  add('sensor.qbittorrent_download_speed', 'qbittorrent'); add('sensor.energy_production_today', 'forecast_solar', '12');
  const M = (ms, en) => buildModel({ panels: { media_server: ms, energy: en } }, h);
  const on = M({}, {}).E;
  assert.deepEqual([on.mserver.sonarr.shows, on.mserver.radarr.movies, on.mserver.qbt.down, on.forecast.today, !!on.mserver.jellyfin.off],
    ['sensor.sonarr_shows', 'sensor.radarr_movies', 'sensor.qbittorrent_download_speed', 'sensor.energy_production_today', false], 'on by default');
  const x = M({ jellyfin: false, sonarr: false, radarr: false, qbittorrent: false }, { solar_forecast: false });
  assert.equal(x.E.mserver.jellyfin.off, true);
  assert.equal(x.E.mserver.jellyfin.clients, null);
  const none = o => Object.entries(o).every(([k, v]) => (k === 'more' ? v.length === 0 : v === null));
  assert.ok(none(x.E.mserver.sonarr) && none(x.E.mserver.radarr) && none(x.E.mserver.qbt));
  assert.equal(x.E.forecast.today, null, 'Forecast.Solar off: no Solar Forecast box');
  assert.equal(x.hasMS, false, 'everything off: no Media Server card');
  assert.equal(M({ jellyfin: false }).hasMS, true, 'Sonarr still on: the card stays');
});

test('fence and gate: a fence separate wall keeps its kind (and its height); a gate is a door with its own height', () => {
  assert.deepEqual(extraWalls([{ from: [0, 0], to: [4, 0], type: 'fence', height: 1.5 }]).map(w => [w[4], w[6].h]), [['fence', 1.5]]);
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }], extra_walls: [{ from: [0, 6], to: [6, 6], type: 'fence' }], doors: [{ from: [2, 6], to: [3.2, 6], gate: true, height: 1.4 }, { from: [1, 4], to: [2, 4] }] } }, hass);
  assert.deepEqual(m.doors.map(d => [d.gate, d.gh]), [[true, 1.4], [false, null]]);
  assert.equal(m.walls.filter(w => w[4] === 'fence').length, 2, 'the gate cuts the fence in two');
});
test('doors: style glass or sliding; a gate or a garage door has no style', () => {
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'B', rects: [[4, 0, 8, 4]] }], doors: [{ from: [4, 1], to: [4, 2], style: 'sliding' }, { from: [4, 2.5], to: [4, 3.5], style: 'glass' }, { from: [1, 4], to: [2, 4], gate: true, style: 'glass' }, { from: [5, 0], to: [6, 0], style: 'oak' }] } }, hass);
  assert.deepEqual(m.doors.map(d => d.style), ['sliding', 'glass', null, null]);
});
test('strip_runs: a strip along one drawn stretch, moved with the plan; bad entries are dropped', () => {
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[2, 3, 6, 7]], lights: ['light.s', 'light.t'], light_fx: { 'light.s': 'strip', 'light.t': 'strip' }, strip_runs: { 'light.s': { from: [3, 3.2], to: [5, 3.2], height: 0.6 }, 'light.t': { from: [3, 'x'], to: [4, 4] } } }] } }, hass);
  const r = m.rooms[0], run = r.stripRuns['light.s'], q = p => p.map(v => Math.round(v * 1000) / 1000);
  assert.deepEqual([q(run.from), q(run.to)], [[1, 0.2], [3, 0.2]], 'shifted like the room (its corner is the origin)');
  assert.equal(run.height, 0.6);
  assert.ok(!('light.t' in r.stripRuns), 'a run with a bad point is dropped');
});
test('garden pieces: centre and size give extents; a plant in a raised bed sits on its fill; a trellis is a fence with its color', () => {
  const m = buildModel({ house: { windows: 'none', rooms: [{ name: 'Garden', outdoor: true, walls: false, rects: [[0, 0, 8, 6]], furniture: [
    { type: 'planter', x: 2, z: 1, w: 2, d: 1, h: 0.5 }, { type: 'plant', x: 2.2, z: 1.1 }, { type: 'plant', x: 6, z: 4 }, { type: 'path', x: 5, z: 3, w: 1, d: 4, surface: 'gravel' },
    { type: 'shed', from: [6, 0], to: [8, 1.2], roof: '#333333' }, { type: 'bbq', x: 4, z: 5 }] }], extra_walls: [{ from: [0, 6], to: [4, 6], type: 'trellis', color: '#112233' }] } }, hass);
  const F = m.furniture, by = t => F.filter(f => f.type === t);
  assert.deepEqual([by('planter')[0].x0, by('planter')[0].x1, by('planter')[0].z0, by('planter')[0].z1], [1, 3, 0.5, 1.5]);
  assert.deepEqual([by('path')[0].x0, by('path')[0].z1], [4.5, 5]);
  assert.equal(by('plant')[0].y, 0.45, 'in the bed: on its fill (its height less 5 cm)');
  assert.equal(by('plant')[1].y, undefined, 'outside it: on the ground');
  assert.equal(typeof by('shed')[0].roof, 'number', 'a shed\'s roof color is read like the other colors');
  const tr = m.walls.find(w => w[6]?.style === 'trellis');
  assert.ok(tr && tr[4] === 'fence' && tr[6].color === '#112233', 'a trellis is a fence, drawn as a lattice in its color');
  for (const t of ['path', 'planter', 'bench', 'picnic', 'shed', 'bbq']) assert.ok(FURN_TYPES[t], t + ' is a furniture type');
});
test('garage: a building keeps its walls and gets a roller garage door; an open one has no walls or railing, only its gate', () => {
  const house = g => ({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'Car', garage: g, rects: [[4, 0, 10, 6]] }], doors: [{ from: [5, 6], to: [9, 6], garage: true }] } });
  const b = buildModel(house('building'), hass), o = buildModel(house('open'), hass);
  const gb = b.rooms.find(r => r.name === 'Car'), go = o.rooms.find(r => r.name === 'Car');
  assert.deepEqual([gb.garage, gb.outdoor, gb.floor, gb.icon], ['building', false, 'asphalt', 'mdi:garage']);
  assert.deepEqual([go.garage, go.outdoor, go.icon], ['open', true, 'mdi:car']);
  assert.deepEqual(b.doors.map(d => [d.garage, d.gate]), [[true, false]]);
  // the building: walls all round (the door cuts the front one); open: only the wall it shares with room A
  const onX = (w, x) => Math.abs(w[0] - x) < 1e-6 && Math.abs(w[2] - x) < 1e-6;
  assert.ok(b.walls.some(w => onX(w, 10)), 'the building has its back wall');
  assert.ok(!o.walls.some(w => onX(w, 10) || w[4] === 'rail' && w[0] >= 4), 'the open garage has no wall and no railing');
  assert.ok(o.walls.some(w => onX(w, 4)), 'the wall it shares with a room stays');
  // its car (two side by side: 6 m across), without furniture set for the room
  assert.equal(b.furniture.filter(f => f.type === 'car' && f.room === gb.id).length, 2);
  assert.equal(buildModel({ house: { rooms: [{ name: 'G', garage: true, rects: [[0, 0, 3, 6]] }] } }, hass).rooms[0].garage, 'building', 'true is a building');
});
test('outdoor parking: a low kerb on the ground, a railing on a balcony and on a parking deck upstairs', () => {
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'Driveway', outdoor: true, floor: 'asphalt', rects: [[4, 0, 10, 4]] }, { name: 'Balcony', outdoor: true, rects: [[0, 4, 4, 6]] },
    { name: 'Up', level: 1, rects: [[0, 0, 4, 4]] }, { name: 'Parking deck', level: 1, outdoor: true, floor: 'asphalt', rects: [[4, 0, 10, 4]] }] } }, hass);
  const vert = (x, l) => m.walls.filter(w => (w[5] ?? 0) === l && Math.abs(w[0] - x) < 1e-6 && Math.abs(w[2] - x) < 1e-6).map(w => w[4]);
  assert.deepEqual([...new Set(vert(10, 0))], ['kerb'], 'the driveway has a kerb');
  assert.ok(vert(4, 0).some(t => t === 'w' || t === 'win'), 'the house wall it touches stays a wall');
  assert.deepEqual([...new Set(m.walls.filter(w => (w[5] ?? 0) === 0 && Math.abs(w[1] - 6) < 1e-6 && Math.abs(w[3] - 6) < 1e-6).map(w => w[4]))], ['rail'], 'the balcony has a railing');
  assert.deepEqual([...new Set(vert(10, 1))], ['rail'], 'parking upstairs has a railing');
});
test('walls: false: a room without walls of its own; the rooms it touches keep theirs (a wall, a railing)', () => {
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }, { name: 'Deck', outdoor: true, rects: [[4, 0, 6, 4]] }, { name: 'Lawn', walls: false, floor: 'grass', rects: [[0, 4, 6, 9]] }] } }, hass);
  const at = (z, x0, x1) => m.walls.filter(w => Math.abs(w[1] - z) < 1e-6 && Math.abs(w[3] - z) < 1e-6 && Math.min(w[0], w[2]) >= x0 - 1e-6 && Math.max(w[0], w[2]) <= x1 + 1e-6).map(w => w[4]);
  assert.ok(at(4, 0, 4).length && at(4, 0, 4).every(t => t === 'w' || t === 'win'), 'room A keeps its wall on the lawn side');
  assert.deepEqual(at(4, 4, 6), ['rail'], 'the deck keeps its railing');
  assert.deepEqual(at(9, 0, 6), [], 'the lawn has no wall of its own');
  assert.ok(!m.walls.some(w => Math.abs(w[0] - 6) < 1e-6 && Math.abs(w[2] - 6) < 1e-6 && Math.min(w[1], w[3]) >= 4 - 1e-6), 'nor on its sides');
});
test('water trend_hours: the tank trend is worked out from 2, 6, 12 or 24 hours (6 by default, or for anything else)', () => {
  const H = w => buildModel({ panels: { water: w } }, hass).E.water.trendHours;
  assert.deepEqual([H({}), H({ trend_hours: 2 }), H({ trend_hours: '12' }), H({ trend_hours: 24 }), H({ trend_hours: 3 }), H({ trend_hours: 'x' })], [6, 2, 12, 24, 6, 6]);
});

test('doors_hours: the timeline span is 6, 12, 18 or 24 hours (24 by default, or for anything else)', () => {
  const H = sec => buildModel({ panels: { security: sec } }, hass).E.doorsHours;
  assert.deepEqual([H({}), H({ doors_hours: 6 }), H({ doors_hours: '12' }), H({ doors_hours: 18 }), H({ doors_hours: 7 }), H({ doors_hours: 'x' })], [24, 6, 12, 18, 24, 24]);
});
test('several instances: Sonarr / Radarr / qBittorrent per config entry, every Proxmox node', () => {
  const h = JSON.parse(JSON.stringify(hass));
  const add = (id, p, entry, state = '1') => { h.states[id] = st(state); h.entities[id] = { platform: p, config_entry_id: entry }; };
  add('sensor.radarr_movies', 'radarr', 'r1', '300'); add('sensor.radarr_4k_movies', 'radarr', 'r2', '40');
  add('sensor.qbittorrent_download_speed', 'qbittorrent', 'q1', '2'); add('sensor.qbit_2_download_speed', 'qbittorrent', 'q2', '3');
  add('sensor.sonarr_shows', 'sonarr', 's1', '48');
  for (const n of ['pve', 'pve2']) add(`sensor.node_${n}_cpu_used`, 'proxmoxve', 'p1', '10');
  const M = c => buildModel({ panels: c || {} }, h).E;
  const E = M();
  assert.deepEqual([E.mserver.radarr.movies, E.mserver.radarr.more.map(m => m.movies)], ['sensor.radarr_movies', ['sensor.radarr_4k_movies']], 'a second Radarr server');
  assert.deepEqual(E.mserver.qbt.more.map(m => m.down), ['sensor.qbit_2_download_speed'], 'a second qBittorrent');
  assert.deepEqual([E.mserver.sonarr.shows, E.mserver.sonarr.more], ['sensor.sonarr_shows', []], 'one Sonarr: nothing more');
  assert.deepEqual([E.lab.node, E.lab.nodes], ['pve', ['pve', 'pve2']], 'every Proxmox node');
  assert.equal(E.lab.byNode.pve2.cpu, 'sensor.node_pve2_cpu_used');
  assert.equal(M({ homelab: { node: 'pve2' } }).lab.cpu, 'sensor.node_pve2_cpu_used', 'homelab.node: the node shown first');
  assert.deepEqual(M({ media_server: { radarr: false } }).mserver.radarr.more, [], 'switched off: none of its instances');
});

// Zigbee: Zigbee2MQTT / ZHA devices as one list (src/zigbee.js)
{
  const now = Date.parse('2026-11-27T12:00:00Z'), at = m => new Date(now - m * 60e3).toISOString();
  const zh = () => {
    const S = {}, Ent = {}, D = {};
    const put = (id, state, attributes, dev, m = 2) => { S[id] = { entity_id: id, state, attributes: attributes || {}, last_changed: at(m), last_updated: at(m) }; Ent[id] = { entity_id: id, device_id: dev, platform: 'mqtt' }; };
    D.br = { id: 'br', name: 'Zigbee2MQTT Bridge', identifiers: [['mqtt', 'zigbee2mqtt_bridge_0x00124b0024c1aa01']] };
    put('binary_sensor.zigbee2mqtt_bridge_connection_state', 'on', { device_class: 'connectivity' }, 'br');
    D.a = { id: 'a', name: 'Kitchen Plug', area_id: 'kitchen', model: 'TRETAKT', identifiers: [['mqtt', 'zigbee2mqtt_0x00158d0001a2b301']] };
    put('switch.kitchen_plug', 'on', {}, 'a'); put('sensor.kitchen_plug_linkquality', '182', { unit_of_measurement: 'lqi' }, 'a');
    D.b = { id: 'b', name: 'Garage Relay', identifiers: [['mqtt', 'zigbee2mqtt_0x00158d0001a2b302']] };
    put('switch.garage_relay', 'unavailable', {}, 'b', 180); put('sensor.garage_relay_linkquality', 'unavailable', { unit_of_measurement: 'lqi' }, 'b', 180);
    D.c = { id: 'c', name: 'Garden Temp', name_by_user: 'Garden Temperature', identifiers: [['mqtt', 'zigbee2mqtt_0x00158d0001a2b303']] };
    put('sensor.garden_temp_battery', '58', { device_class: 'battery', unit_of_measurement: '%' }, 'c', 55); put('sensor.garden_temp_linkquality', '38', { unit_of_measurement: 'lqi' }, 'c', 55);
    put('sensor.garden_temp_last_seen', at(7), { device_class: 'timestamp' }, 'c', 7);
    D.x = { id: 'x', name: 'Not Zigbee', identifiers: [['hue', '123']] }; put('light.not_zigbee', 'on', {}, 'x');
    return { states: S, entities: Ent, devices: D, areas: { kitchen: { area_id: 'kitchen', name: 'Kitchen' } } };
  };
  test('zigbee: Zigbee2MQTT devices from the registry (online from availability, LQI, battery, last seen)', () => {
    const m = zigbeeModel(zh(), {}, {}, now);
    assert.equal(m.source, 'z2m');
    assert.equal(m.bridge.online, true);
    assert.deepEqual(m.devices.map(d => [d.id, d.name, d.role, d.power, d.online, d.lqi]), [
      ['b', 'Garage Relay', 'R', 'mains', false, null], ['c', 'Garden Temperature', 'E', 'battery', true, 38], ['a', 'Kitchen Plug', 'R', 'mains', true, 182]]);
    const c = m.devices.find(d => d.id === 'c'), a = m.devices.find(d => d.id === 'a');
    assert.deepEqual([c.battery, c.exact, c.lastSeen, c.roleKnown], [58, true, now - 7 * 60e3, false], 'its last_seen sensor: exact');
    assert.deepEqual([a.exact, a.lastSeen, a.area, a.ieee, a.entity], [false, now - 2 * 60e3, 'Kitchen', '0x00158d0001a2b301', 'sensor.kitchen_plug_linkquality'], 'no last_seen: the last change');
    assert.deepEqual(m.devices.map(d => zbStatus(d, 60)), ['off', 'weak', 'ok']);
    const S = zbSummary(m, 60);
    assert.deepEqual([S.total, S.online, S.healthy, S.routers, S.routersOnline, S.weakest.id, S.lowestBattery.id], [3, 2, 1, 2, 1, 'c', 'c']);
    assert.equal(zbStatus(c, 30), 'ok', 'the LQI limit');
  });
  test('zigbee: what Zigbee2MQTT says on MQTT wins (role, power, availability, link quality, coordinator)', () => {
    const live = {
      devices: [{ ieee_address: '0x00124B0024C1AA01', type: 'Coordinator' }, { ieee_address: '0x00158d0001a2b302', type: 'EndDevice', friendly_name: 'Garage Relay', power_source: 'Battery' },
        { ieee_address: '0x00158d0001a2b3ff', type: 'Router', friendly_name: 'Only In Z2M', power_source: 'Mains (single phase)', definition: { model: 'X1', vendor: 'Acme' } },
        { ieee_address: '0x00158d0001a2b301', type: 'Router', friendly_name: 'Kitchen Plug', disabled: true }],
      info: { version: '2.1.1', coordinator: { type: 'EmberZNet', meta: { revision: '7.4' } }, network: { channel: 25 }, config: { availability: { enabled: true }, advanced: { last_seen: 'disable' } } },
      avail: { 'Garage Relay': true }, seen: { 'Garden Temperature': { lqi: 90, at: now - 60e3 } },
    };
    const m = zigbeeModel(zh(), {}, live, now), d = id => m.devices.find(x => x.id === id);
    assert.deepEqual([m.bridge.coordinator, m.bridge.channel, m.bridge.version, m.bridge.lastSeenOff], ['EmberZNet 7.4', 25, '2.1.1', true]);
    assert.deepEqual([d('b').role, d('b').power, d('b').online, d('b').roleKnown], ['E', 'battery', true, true]);
    assert.ok(!d('a'), 'disabled in Zigbee2MQTT: left out');
    assert.deepEqual([d('0x00158d0001a2b3ff').name, d('0x00158d0001a2b3ff').model, d('0x00158d0001a2b3ff').role], ['Only In Z2M', 'X1', 'R'], 'a device only Zigbee2MQTT has');
    assert.deepEqual([d('c').lqi, d('c').lastSeen], [90, now - 60e3], 'a newer message: its LQI and time');
    assert.equal(zigbeeModel(zh(), {}, { state: 'offline' }, now).devices.every(x => x.online === null), true, 'bridge offline: nothing known about the devices');
    assert.equal(zigbeeModel(zh(), {}, { state: 'offline' }, now).bridge.online, false);
  });
  test('zigbee: availability off in Zigbee2MQTT: offline after 25 h of silence (nothing is pinged, so a quiet plug is not offline)', () => {
    const info = { config: { availability: { enabled: false } } };
    const m = zigbeeModel(zh(), {}, { info, seen: { 'Kitchen Plug': { at: now - 11 * 60e3 }, 'Garden Temperature': { at: now - 24 * 3600e3 } } }, now), d = id => m.devices.find(x => x.id === id);
    assert.deepEqual([d('a').online, d('c').online], [true, true]);
    assert.equal(zigbeeModel(zh(), {}, { info, seen: { 'Kitchen Plug': { at: now - 26 * 3600e3 } } }, now).devices.find(x => x.id === 'a').online, false);
    assert.equal(zigbeeModel(zh(), {}, { info: { config: { availability: { enabled: true } } }, seen: { 'Kitchen Plug': { at: now - 26 * 3600e3 } } }, now).devices.find(x => x.id === 'a').online, true, 'availability on: Zigbee2MQTT decides');
    const m2 = zigbeeModel(zh(), {}, { info, seen: { 'Garden Temperature': { at: now - 26 * 3600e3 } } }, now);
    assert.equal(m2.devices.find(x => x.id === 'c').online, true, 'a newer last_seen sensor wins over an older message');
  });
  test('zigbee: ZHA devices, with ZHA\'s own list', () => {
    const h = { states: { 'sensor.porch_temp': { entity_id: 'sensor.porch_temp', state: '20', attributes: {}, last_updated: at(3) } }, entities: { 'sensor.porch_temp': { device_id: 'p' } },
      devices: { p: { id: 'p', name: 'Porch Sensor', identifiers: [['zha', '00:15:8d:00:01:a2:b3:c4']] }, co: { id: 'co', name: 'Coordinator', identifiers: [['zha', '00:12:4b:00:24:c1:aa:01']] } }, areas: {} };
    const zha = [{ ieee: '00:12:4b:00:24:c1:aa:01', device_type: 'Coordinator', manufacturer: 'Silicon Labs', model: 'EZSP', available: true },
      { ieee: '00:15:8D:00:01:A2:B3:C4', device_type: 'EndDevice', power_source: 'Battery or Unknown', lqi: 120, rssi: -70, last_seen: at(5), available: false }];
    assert.equal(zbSource(h), 'zha');
    const m = zigbeeModel(h, {}, { zha }, now);
    assert.deepEqual([m.bridge.coordinator, m.bridge.online], ['Silicon Labs EZSP', true]);
    assert.deepEqual(m.devices.map(d => [d.id, d.role, d.power, d.lqi, d.rssi, d.online, d.exact]), [['p', 'E', 'battery', 120, -70, false, true]], 'the coordinator is not a device');
    assert.deepEqual(zigbeeModel(h, {}, {}, now).devices.map(d => [d.id, d.role, d.online]), [['p', 'R', true]], 'without ZHA\'s list: from the entities');
  });
  test('zigbee: the network map (Zigbee2MQTT raw map): links, parents, hops, routes, and devices behind an offline router', () => {
    const C = '0x00124b0024c1aa01', K = '0x00158d0001a2b301', G = '0x00158d0001a2b302', T = '0x00158d0001a2b303';
    const resp = { status: 'ok', data: { type: 'raw', value: {
      nodes: [{ ieeeAddr: C, type: 'Coordinator' }, { ieeeAddr: K, type: 'Router' }, { ieeeAddr: G, type: 'Router' }, { ieeeAddr: T, type: 'EndDevice' }],
      links: [{ source: { ieeeAddr: K }, target: { ieeeAddr: C }, linkquality: 182, relationship: 1 }, { source: { ieeeAddr: C }, target: { ieeeAddr: K }, linkquality: 170, relationship: 0 },
        { source: { ieeeAddr: G }, target: { ieeeAddr: K }, linkquality: 71, relationship: 2 }, { source: { ieeeAddr: G }, target: { ieeeAddr: C }, linkquality: 40, relationship: 2 },
        { source: { ieeeAddr: T }, target: { ieeeAddr: G }, linkquality: 90, relationship: 1 }, { source: { ieeeAddr: '0xdeadbeef00000000' }, target: { ieeeAddr: C }, linkquality: 9, relationship: 1 }] } } };
    const mp = z2mMap(resp, now);
    assert.deepEqual([mp.coord, mp.entries.length, mp.at, mp.entries[0]], [C, 6, now, { reporter: C, neighbor: K, lqi: 182, rel: 'child' }]);
    assert.equal(z2mMap({ status: 'error', error: 'busy' }), null);
    const m = zigbeeModel(zh(), {}, { map: mp }, now), d = id => m.devices.find(x => x.id === id);
    assert.deepEqual(m.links.map(l => [...[l.a, l.b].sort(), l.lqi].join()).sort(), ['a,b,71', 'a,coord,182', 'b,c,90', 'b,coord,40'], 'one link per pair, its best LQI; unknown devices left out');
    assert.deepEqual([d('a').parent, d('a').hops, d('b').parent, d('b').hops, d('c').parent], ['coord', 1, 'coord', 1, 'b'], 'routers: fewest hops, then best LQI; end devices: the parent their router names');
    assert.deepEqual(zbRoute(m, 'c'), ['c', 'b', 'coord']);
    assert.deepEqual([d('c').parentOff, zbStatus(d('c'), 30), zbStatus(d('c'), 60)], [true, 'orphan', 'weak'], 'behind the offline Garage Relay (weak signal still comes first)');
    assert.equal(zbSummary(m, 30).healthy, 1);
  });
  test('zigbee: ZHA neighbour tables make the map too', () => {
    const h = { states: {}, entities: {}, devices: { r: { id: 'r', name: 'Plug', identifiers: [['zha', '00:15:8d:00:00:00:00:01']] }, e: { id: 'e', name: 'Sensor', identifiers: [['zha', '00:15:8d:00:00:00:00:02']] } }, areas: {} };
    const zha = [{ ieee: '00:12:4b:00:00:00:00:00', device_type: 'Coordinator', neighbors: [{ ieee: '00:15:8d:00:00:00:00:01', relationship: 'Child', lqi: '200' }] },
      { ieee: '00:15:8d:00:00:00:00:01', device_reg_id: 'r', device_type: 'Router', available: true, neighbors: [{ ieee: '00:15:8d:00:00:00:00:02', relationship: 'Child', lqi: 150 }] },
      { ieee: '00:15:8d:00:00:00:00:02', device_reg_id: 'e', device_type: 'EndDevice', available: true, neighbors: [] }];
    const m = zigbeeModel(h, {}, { zha }, now);
    assert.deepEqual(m.devices.map(d => [d.id, d.parent, d.hops]), [['r', 'coord', 1], ['e', 'r', 2]]);
    assert.deepEqual(m.links.map(l => l.lqi).sort(), [150, 200]);
    assert.equal(m.map.at, null, 'when ZHA last scanned is not known');
  });
  test('zigbee: no Zigbee in Home Assistant, ieeeKey, and panels.zigbee defaults', () => {
    assert.equal(zigbeeModel({ states: {}, devices: {} }).source, null);
    assert.equal(ieeeKey('0x00158D0001A2B3C4'), ieeeKey('00:15:8d:00:01:a2:b3:c4'));
    assert.deepEqual(zbConfig(undefined), { on: true, source: null, base: 'zigbee2mqtt', views: ['summary', 'list', 'map'], alerts: ['offline', 'weak'], autoScan: true, lqiMin: 60 });
    assert.deepEqual(zbConfig({ source: 'zha', base_topic: '/z2m/', views: ['list', 'nope'], alerts: [], lqi_min: '80' }), { on: true, source: 'zha', base: 'z2m', views: ['list'], alerts: [], autoScan: true, lqiMin: 80 });
    assert.equal(zbConfig({ auto_scan: false }).autoScan, false);
    assert.equal(zbConfig(false).on, false);
    assert.deepEqual(buildModel({ panels: { zigbee: { views: 'summary' } } }, hass).E.zigbee.views, ['summary']);
  });
}

test('view_modes and card_order: the 3D view\'s modes (all by default, unknown ones left out) and each tab\'s card order', () => {
  const M = c => buildModel(c, hass);
  assert.deepEqual(M({}).viewModes, ['lights', 'climate', 'presence', 'zigbee']);
  assert.deepEqual(M({ view_modes: ['zigbee', 'nope', 'climate'] }).viewModes, ['zigbee', 'climate']);
  assert.deepEqual(M({ view_modes: 'presence' }).viewModes, ['presence']);
  assert.deepEqual(M({ view_modes: [] }).viewModes, []);
  assert.deepEqual([M({}).viewButtons, M({ view_buttons: ['3d', 'x', 'top'] }).viewButtons, M({ view_buttons: [] }).viewButtons], [['top', '3d', 'rotate', 'replay'], ['3d', 'top'], []]);
  assert.deepEqual(M({ card_order: { system: ['devices', 'alerts'] } }).cardOrder, { system: ['devices', 'alerts'] });
  assert.deepEqual([M({}).cardOrder, M({ card_order: ['x'] }).cardOrder], [{}, {}]);
  assert.deepEqual([M({}).headerChips.length, M({ header_chips: ['power', 'x', 'weather'] }).headerChips, M({ header_chips: [] }).headerChips], [8, ['power', 'weather'], []]);
  assert.deepEqual([M({}).tabLabels, M({ tab_labels: 'stacked' }).tabLabels, M({ tab_labels: 'x' }).tabLabels], ['auto', 'stacked', 'auto']);
  assert.deepEqual([M({}).tabBadge, M({ tab_badge: 'bottom' }).tabBadge, M({ tab_badge: 'x' }).tabBadge], ['top', 'bottom', 'top']);
  assert.deepEqual([M({}).phoneBadges, M({ phone_badges: ['always', 'x', 'climate'] }).phoneBadges, M({ phone_badges: [] }).phoneBadges], [['lights', 'motion', 'climate', 'doors', 'unlocked', 'charging', 'plugs'], ['always', 'climate'], []]);
});

test('tank trend: only the latest fill or drain counts', () => {
  const H = 36e5, P = pts => pts.map(([h, v]) => [h * H, v]);
  // filled from 60 to 95 over 2 h, then drained to 88 over 4 h: draining, ~-1.75 %/h (the whole-window fit was rising)
  const r = tankRate(P([[0, 60], [1, 78], [2, 95], [3, 93], [4, 91], [5, 90], [6, 88]]));
  assert.ok(r < -1.5 && r > -2, `rate ${r}`);
  // drained, then the pump fills it: rising
  assert.ok(tankRate(P([[0, 80], [2, 60], [3, 70], [4, 85]])) > 10);
  // small noise is not a turn: a steady drain stays one run
  assert.ok(Math.abs(tankRate(P([[0, 90], [1, 89.5], [2, 89.8], [3, 88.9], [4, 88.5]])) + 0.37) < 0.1);
  assert.equal(tankRate(P([[0, 50]])), null);
});

console.log('translations');
for (const [code] of LANGS) await loadLang(code); // each is a file of its own
test('French: fr and fr-* languages show the card in French, left to right', () => {
  setLang('fr');
  assert.equal(uiLang(), 'fr');
  assert.equal(isRTL(), false);
  assert.equal(t('Home'), 'Accueil');
  assert.equal(t('{0} lights on', 3), '3 lumières allumées');
  setLang('fr-CA');
  assert.equal(t('Security'), 'Sécurité');
  setLang('en');
});
test('French: every text translated to Arabic has a French translation too, with the same {0} placeholders', () => {
  assert.deepEqual(Object.keys(DICTS.ar).filter(k => !(k in DICTS.fr)), [], 'missing in French');
  assert.deepEqual(Object.keys(DICTS.fr).filter(k => !(k in DICTS.ar)), [], 'not in the Arabic dictionary');
  const marks = x => (x.match(/\{\d+\}/g) || []).sort().join();
  assert.deepEqual(Object.entries(DICTS.fr).filter(([k, v]) => marks(k) !== marks(v)).map(([k]) => k), [], 'placeholders differ');
  assert.deepEqual(Object.entries(DICTS.fr).filter(([, v]) => !String(v).trim()).map(([k]) => k), [], 'empty translations');
});
test('Every language has the same texts as French, with the same {0} placeholders, and shows for its regions too (es-MX, pt-BR…)', () => {
  for (const [code, home] of [['es-MX', 'Inicio'], ['de-AT', 'Zuhause'], ['it', 'Casa'], ['nl-BE', 'Thuis'], ['pt-BR', 'Início'], ['tr', 'Ev']]) {
    setLang(code); assert.equal(isRTL(), false, code); assert.equal(t('Home'), home, code);
  }
  setLang('en');
  assert.deepEqual(LANGS.map(([k]) => k).sort(), ['en', ...Object.keys(DICTS)].sort(), 'the languages to pick from are the translated ones');
  const marks = x => (x.match(/\{\d+\}/g) || []).sort().join();
  for (const l of Object.keys(DICTS).filter(x => x !== 'fr' && x !== 'ar')) {
    const D = DICTS[l];
    assert.deepEqual(Object.keys(DICTS.fr).filter(k => !(k in D)), [], `missing in ${l}`);
    assert.deepEqual(Object.keys(D).filter(k => !(k in DICTS.fr)), [], `${l}: not in the French dictionary`);
    assert.deepEqual(Object.entries(D).filter(([k, v]) => marks(k) !== marks(v)).map(([k]) => k), [], `${l}: placeholders differ`);
    assert.deepEqual(Object.entries(D).filter(([, v]) => !String(v).trim()).map(([k]) => k), [], `${l}: empty translations`);
    assert.deepEqual(Object.entries(D).filter(([k, v]) => /<|&(?!amp;)/.test(v) && !/[<&]/.test(k)).map(([k]) => k), [], `${l}: markup in a text`);
  }
});

test('Car costs: the charger\'s energy meter is found, not a session, exported, driving or another channel\'s one', () => {
  const e = (id, sc = 'total_increasing', dc = 'energy') => ({ id: 'sensor.' + id, dc, sc, text: '' });
  assert.equal(chargeMeter([e('wb_session_energy'), e('wb_total_energy'), e('wb_energy_returned'), e('wb_power', 'measurement', 'power')], ['switch.wb']), 'sensor.wb_total_energy');
  assert.equal(chargeMeter([e('pro4_1_energy'), e('pro4_3_energy'), e('pro4_2_energy')], ['switch.pro4_3', 'sensor.pro4_3_power']), 'sensor.pro4_3_energy', 'the channel of the charger\'s switch');
  assert.equal(chargeMeter([e('wb_energy', 'measurement')]), null, 'one that does not count up');
  assert.equal(chargeMeter([e('car_total_energy_consumption')], [], true), null, 'the car\'s own device: what it drives on is not a charge');
  assert.equal(chargeMeter([e('car_total_energy_consumption'), e('car_charge_energy_added')], [], true), 'sensor.car_charge_energy_added');
  const st = (state, a = {}) => ({ state, attributes: a }), kwh = { device_class: 'energy', state_class: 'total_increasing', unit_of_measurement: 'kWh' };
  const hass = { states: { 'switch.wb': st('off'), 'sensor.wb_power': st('0', { device_class: 'power' }), 'sensor.wb_total_energy': st('10', kwh), 'sensor.other_energy': st('5', kwh) },
    entities: { 'switch.wb': { device_id: 'd' }, 'sensor.wb_power': { device_id: 'd' }, 'sensor.wb_total_energy': { device_id: 'd' }, 'sensor.other_energy': { device_id: 'x' } }, devices: { d: { id: 'd' }, x: { id: 'x' } }, areas: {} };
  const car = (c, energy) => buildModel({ panels: { car: c, ...(energy ? { energy } : {}) } }, hass).E.car;
  assert.equal(car({ charge_switch: 'switch.wb' }).meter, 'sensor.wb_total_energy');
  assert.equal(car({ power: 'sensor.wb_power', energy_meter: 'sensor.other_energy' }).meter, 'sensor.other_energy', 'the one picked wins');
  assert.equal(car({ power: 'sensor.wb_power', auto: false }).meter, null);
  assert.equal(car({}).monthDay, 1);
  assert.equal(car({}, { month_start_day: 16 }).monthDay, 16, 'the Energy card\'s day when the car has none');
  assert.equal(car({ month_start_day: 1 }, { month_start_day: 16 }).monthDay, 1, 'its own wins, the 1st too');
});
test('Car costs: the price from the Energy settings: a sensor, a number, a cost sensor, one per tariff', () => {
  const P = (...flow_from) => ({ energy_sources: [{ type: 'grid', flow_from, flow_to: [] }] });
  assert.deepEqual(gridPrice(P({ stat_energy_from: 'a', entity_energy_price: 'sensor.p' }), { cost_sensors: { a: 'sensor.a_cost' } }), { id: 'sensor.p' });
  assert.deepEqual(gridPrice(P({ stat_energy_from: 'a', number_energy_price: 0.25 })), { num: 0.25 });
  assert.deepEqual(gridPrice({ energy_sources: [{ type: 'grid', stat_energy_from: 'a', number_energy_price: 0.25 }] }), { num: 0.25 }, 'the newer form');
  assert.deepEqual(gridPrice(P({ stat_energy_from: 'a', stat_cost: 'c' })), { cost: ['c'], energy: ['a'] });
  assert.deepEqual(gridPrice(P({ stat_energy_from: 'lo', number_energy_price: 0.1 }, { stat_energy_from: 'hi', number_energy_price: 0.3 }), { cost_sensors: { lo: 'lc', hi: 'hc' } }), { cost: ['lc', 'hc'], energy: ['lo', 'hi'] });
  assert.equal(gridPrice(P({ stat_energy_from: 'a' })), null);
  assert.equal(gridPrice(null), null);
  assert.deepEqual([pricePicked(''), pricePicked(null), pricePicked(0), pricePicked('0.2'), pricePicked('sensor.x')], [null, null, { num: 0 }, { num: 0.2 }, { id: 'sensor.x' }]);
  assert.deepEqual([priceFactor('EUR/MWh'), priceFactor('EUR/kWh'), priceFactor(undefined), powerFactor('W'), powerFactor('kW')], [1e-3, 1, 1, 1e-3, 1]);
  // two tariffs: each hour what it cost over what came in; an hour of solar keeps the last price
  const r = ratioBy([[{ start: 0, change: 1 }], [{ start: HOUR, change: 3 }]], [[{ start: 0, change: 10 }], [{ start: HOUR, change: 10 }]], [2 * HOUR]);
  assert.deepEqual(Object.values(r).map(x => +x.toFixed(3)), [0.1, 0.3, 0.3]);
});
test('Car costs: charges, their energy and cost, months from any day and years', () => {
  const H0 = +new Date(2026, 11, 20, 0), at = h => H0 + h * HOUR;
  assert.deepEqual(kwhBy([{ start: 1, change: 5 }, { start: 2, change: -5 }, { start: 3, change: 4000 }, { start: 4, change: 0 }, { start: new Date(9).toISOString(), change: 1 }], HOUR), { 1: 5, 9: 1 }, 'resets and jumps left out');
  assert.deepEqual(kwhBy([{ start: 0, mean: 7200 }], MIN5, { mean: true, factor: 1e-3 }), { 0: 0.6 }, 'from a power sensor in W');
  // hours 1–3 charging (known by the hour), an hour's pause, hour 5; then hour 20 known by 5 minutes; a few watts between
  const hours = { [at(1)]: 3, [at(2)]: 7, [at(3)]: 7, [at(5)]: 2, [at(10)]: 0.01, [at(20)]: 99 }, five = { [at(20)]: 0.6, [at(20) + MIN5]: 0.6, [at(20) + 2 * MIN5]: 0.001 };
  const rows = joinRows(hours, five), price = t => (t < at(3) ? 0.1 : 0.2);
  assert.ok(!rows.some(r => r[2] === 99), 'an hour known by 5 minutes is not counted twice');
  const C = findCharges(rows, price);
  assert.deepEqual(C.map(c => [c.s, c.e, +c.kwh.toFixed(2), +c.cost.toFixed(2), c.exact]), [[at(1), at(6), 19, 2.8, false], [at(20), at(20) + 2 * MIN5, 1.2, 0.24, true]]);
  assert.equal(findCharges(rows, null)[0].cost, null, 'no price: no cost');
  const S = sumRows(rows, at(2), at(6), price); assert.deepEqual([S.kwh, +S.cost.toFixed(2)], [16, 2.5]);
  assert.deepEqual(meanBy([{ start: 0, mean: 90 }, { start: 1, mean: null }], 1e-3), { 0: 0.09 });
  const d = x => { const t = new Date(x); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
  assert.deepEqual(monthsBack(+new Date(2027, 0, 5, 12), 16, 3).map(p => [d(p.s), d(p.e)]), [['2026-12-16', '2027-1-16'], ['2026-11-16', '2026-12-16'], ['2026-10-16', '2026-11-16']]);
  assert.deepEqual(monthsBack(+new Date(2026, 2, 10), 31, 3).map(p => [d(p.s), d(p.e)]), [['2026-2-28', '2026-3-31'], ['2026-1-31', '2026-2-28'], ['2025-12-31', '2026-1-31']], 'short months');
  assert.deepEqual(monthsBack(+new Date(2026, 11, 27), 1, 2).map(p => [d(p.s), d(p.e)]), [['2026-12-1', '2027-1-1'], ['2026-11-1', '2026-12-1']]);
  assert.deepEqual(yearsBack(+new Date(2026, 5, 1), 2).map(p => [d(p.s), d(p.e)]), [['2026-1-1', '2027-1-1'], ['2025-1-1', '2026-1-1']]);
});

test('Calendar: events sorted by day, over ones left out, colors from the name', () => {
  const now = new Date(2026, 11, 3, 19, 0); // Thursday 3 December, 7 pm
  const iso = (d, h, m = 0) => new Date(2026, 11, d, h, m).toISOString();
  const src = [
    { id: 'calendar.bins', name: 'Bins', color: '#a78bfa', events: [
      { summary: 'Paper', start: { date: '2026-12-08' }, end: { date: '2026-12-09' } },
      { summary: 'Yellow bin', start: { date: '2026-12-04' }, end: { date: '2026-12-05' } },
      { summary: 'Garden waste', start: { date: '2026-12-11' }, end: { date: '2026-12-12' } },
      { summary: 'Too far', start: { date: '2026-12-10' }, end: { date: '2026-12-11' } }, // day 7: outside 7 days
    ] },
    { id: 'calendar.family', name: 'Family', color: '#60a5fa', ownColor: true, events: [
      { summary: 'Dentist', start: { dateTime: iso(3, 9) }, end: { dateTime: iso(3, 10) } }, // over
      { summary: 'Dinner', start: { dateTime: iso(3, 18) }, end: { dateTime: iso(3, 21) } }, // going on
      { summary: 'Trip', start: { date: '2026-12-01' }, end: { date: '2026-12-05' } }, // began before today: counts as today
      { summary: 'Football', start: { dateTime: iso(4, 8) }, end: { dateTime: iso(4, 9) } },
    ] },
  ];
  const items = calItems(src, now, 7);
  // all-day events first on each day; Garden waste (day 8) and Too far (day 7) are past the 7 days, the Dentist is over
  assert.deepEqual(items.map(x => `${x.day}:${x.name}`), ['0:Trip', '0:Dinner', '1:Yellow bin', '1:Football', '5:Paper']);
  assert.equal(items.find(x => x.name === 'Yellow bin').color, '#facc15', 'a color word in the name');
  assert.equal(items.find(x => x.name === 'Paper').color, '#60a5fa', 'paper: blue');
  assert.equal(items.find(x => x.name === 'Dinner').color, '#60a5fa', 'a calendar’s own color');
  assert.equal(items.find(x => x.name === 'Yellow bin').icon, 'mdi:trash-can-outline');
  assert.equal(items.find(x => x.name === 'Dinner').icon, 'mdi:calendar');
  assert.ok(items.find(x => x.name === 'Trip').allDay && !items.find(x => x.name === 'Dinner').allDay);
  assert.equal(calItems(src, now, 1).length, 2, 'one day: today only');
  // ended: today's finished events stay, marked done (the Today & tomorrow card greys them); yesterday's still go
  const withEnded = calItems([...src, { id: 'calendar.y', name: 'Y', events: [{ summary: 'Yesterday', start: { dateTime: iso(2, 9) }, end: { dateTime: iso(2, 10) } }] }], now, 7, { ended: true });
  assert.deepEqual(withEnded.filter(x => x.day === 0).map(x => `${x.name}${x.done ? ' (done)' : ''}`), ['Trip', 'Dentist (done)', 'Dinner']);
  assert.ok(!withEnded.some(x => x.name === 'Yesterday'), 'an event that ended before today goes');
  assert.ok(!items.some(x => x.done), 'without ended: none done');
});

test('Calendar: the badge (today / tomorrow / both / off)', () => {
  const now = new Date(2026, 11, 3, 19, 0);
  const items = calItems([{ id: 'calendar.x', name: 'X', events: [
    { summary: 'Blue bin', start: { date: '2026-12-03' }, end: { date: '2026-12-04' } },
    { summary: 'Black bin', start: { date: '2026-12-04' }, end: { date: '2026-12-05' } },
    { summary: 'Party', start: { dateTime: new Date(2026, 11, 6, 20).toISOString() } },
  ] }], now);
  assert.deepEqual(calDue(items, 'today').map(x => x.name), ['Blue bin']);
  assert.deepEqual(calDue(items, 'tomorrow').map(x => x.name), ['Black bin']);
  assert.deepEqual(calDue(items, 'both').map(x => x.name), ['Blue bin', 'Black bin']);
  assert.deepEqual(calDue(items, 'off'), []);
  assert.equal(items[2].end.getTime(), items[2].start.getTime(), 'no end: ends when it starts');
});

test('Calendar: waste words and colors in other languages; whole days across a clock change', () => {
  for (const n of ['Poubelle jaune', 'Gelber Sack', 'Restmüll', 'Papiertonne', 'Restafval', 'Ramassage des encombrants', 'GFT', 'Recycling']) assert.ok(isWaste(n), n);
  for (const n of ['Dentist', 'Binder meeting', 'Birthday']) assert.ok(!isWaste(n), n);
  assert.equal(eventColor('Poubelle jaune', '#000'), '#facc15');
  assert.equal(eventColor('Bac vert', '#000'), '#34d399');
  assert.equal(eventColor('Biotonne', '#000'), '#34d399');
  assert.equal(eventColor('Papiertonne', '#000'), '#60a5fa', 'a German compound word');
  assert.equal(eventColor('Glass collection', '#000'), '#2dd4bf');
  assert.equal(eventColor('Dentist', '#123456'), '#123456');
  assert.equal(dayOffset(new Date(2026, 2, 30, 0, 30), new Date(2026, 2, 28, 23, 30)), 2);
});

test('Calendar & To-do: config (panels.calendar) → model', () => {
  const H = { states: { 'calendar.bins': st('off', { friendly_name: 'Bins' }), 'calendar.family': st('on', { friendly_name: 'Family' }), 'todo.shopping': st('3', { friendly_name: 'Shopping' }) }, entities: {}, devices: {}, areas: {} };
  const E0 = buildModel({}, H).E.calendar;
  assert.deepEqual([E0.cals, E0.lists, E0.cal, E0.todo, E0.mode, E0.view, E0.badge, E0.days], [[], [], false, false, 'both', 'month', 'both', 7], 'nothing picked: off, with the defaults');
  const E1 = buildModel({ panels: { calendar: { entities: ['calendar.bins', { entity: 'calendar.family', name: 'Us', color: '#ff0000' }, 'sensor.no'], todo: ['todo.shopping', 'calendar.bins'], view: 'week', badge: 'tomorrow', days: 99 } } }, H).E.calendar;
  assert.deepEqual(E1.cals.map(c => [c.id, c.name, c.ownColor, c.color]), [['calendar.bins', 'Bins', false, '#a78bfa'], ['calendar.family', 'Us', true, '#ff0000']]);
  assert.deepEqual(E1.lists.map(c => [c.id, c.name]), [['todo.shopping', 'Shopping']], 'to-do lists: todo.* only');
  assert.deepEqual([E1.cal, E1.todo, E1.view, E1.badge, E1.days], [true, true, 'week', 'tomorrow', 31]);
  const E2 = buildModel({ panels: { calendar: { entities: ['calendar.bins'], todo: ['todo.shopping'], view: 'nope', badge: 'nope', mode: 'nope' } } }, H).E.calendar;
  assert.deepEqual([E2.mode, E2.view, E2.badge], ['both', 'month', 'both']);
  // calendar only / to-do only: the other half is left out even when picked
  const Ec = buildModel({ panels: { calendar: { mode: 'calendar', entities: ['calendar.bins'], todo: ['todo.shopping'] } } }, H).E.calendar;
  assert.deepEqual([Ec.cal, Ec.todo, Ec.lists.length], [true, false, 0]);
  const Et = buildModel({ panels: { calendar: { mode: 'todo', entities: ['calendar.bins'], todo: ['todo.shopping'] } } }, H).E.calendar;
  assert.deepEqual([Et.cal, Et.todo, Et.cals.length], [false, true, 0]);
  assert.deepEqual(buildModel({ panels: { calendar: false } }, H).E.calendar.cals, []);
  assert.deepEqual(CARD_ORDER.calendar, ['calendar', 'todo']);
  assert.ok(!CARD_ORDER.home.includes('calendar'), 'no Calendar card on the Home tab');
  // the Today & tomorrow card on the Home tab, under At a glance: on unless home: false
  assert.deepEqual(CARD_ORDER.home, ['glance', 'agenda', 'modes']);
  assert.deepEqual([E0.home, E1.home, buildModel({ panels: { calendar: { entities: ['calendar.bins'], home: false } } }, H).E.calendar.home], [true, true, false]);
  // the tab's name and icon follow what it holds
  assert.deepEqual([calTab(true, true)[0], calTab(true, false)[0], calTab(false, true)[0]], ['Calendar & To-do', 'Calendar', 'To-do']);
  // the tab bar's order: tab keys only
  assert.deepEqual(buildModel({ tab_order: ['calendar', 'system', 3] }, H).tabOrder, ['calendar', 'system']);
  assert.deepEqual(buildModel({}, H).tabOrder, []);
});

test('Calendar tab: month, week and day ranges, ‹ › steps, first day of the week', () => {
  const d = new Date(2026, 11, 16); // Wednesday 16 December 2026
  const W = monthWeeks(d, 1); // weeks from Monday
  assert.equal(ymd(W[0][0]), '2026-11-30', 'the month starts on the Monday before the 1st');
  assert.equal(ymd(W[W.length - 1][6]), '2027-01-03');
  assert.equal(W.length, 5);
  assert.equal(ymd(monthWeeks(d, 0)[0][0]), '2026-11-29', 'from Sunday');
  assert.equal(ymd(monthWeeks(d, 6)[0][0]), '2026-11-28', 'from Saturday');
  assert.equal(monthWeeks(new Date(2026, 7, 10), 1).length, 6, 'August 2026: six weeks');
  const w = viewRange('week', d, 1), m = viewRange('month', d, 1), one = viewRange('day', new Date(2026, 11, 16, 15), 1);
  assert.deepEqual([ymd(w.start), ymd(w.end)], ['2026-12-14', '2026-12-21']);
  assert.deepEqual([ymd(m.start), ymd(m.end)], ['2026-11-30', '2027-01-04']);
  assert.deepEqual([ymd(one.start), ymd(one.end)], ['2026-12-16', '2026-12-17']);
  assert.equal(ymd(viewStep('month', new Date(2026, 0, 31), 1)), '2026-02-01', 'a month on, from the 31st');
  assert.equal(ymd(viewStep('week', d, -1)), '2026-12-09');
  assert.equal(ymd(viewStep('day', d, 1)), '2026-12-17');
  assert.equal(firstWeekday({ first_weekday: 'sunday' }), 0);
  assert.equal(firstWeekday({ first_weekday: 'saturday', language: 'en' }), 6);
  assert.ok([0, 1, 6].includes(firstWeekday({ language: 'fr' })) && firstWeekday({ language: 'fr' }) === 1, 'French: Monday');
});

test('Calendar tab: events in a range, on a day, and laid out side by side on the hour grid', () => {
  const t = (d, h, m = 0) => new Date(2026, 11, d, h, m).toISOString();
  const src = [{ id: 'calendar.a', name: 'A', color: '#111111', ownColor: true, events: [
    { summary: 'Trip', start: { date: '2026-12-14' }, end: { date: '2026-12-17' }, uid: 'u1' }, // 14, 15, 16
    { summary: 'Standup', start: { dateTime: t(15, 9) }, end: { dateTime: t(15, 9, 15) } },
    { summary: 'Meeting', start: { dateTime: t(15, 9) }, end: { dateTime: t(15, 11) }, uid: 'u2', recurrence_id: '20261215' },
    { summary: 'Lunch', start: { dateTime: t(15, 10) }, end: { dateTime: t(15, 12) } },
    { summary: 'Late', start: { dateTime: t(15, 14) }, end: { dateTime: t(15, 15) } },
    { summary: 'Night', start: { dateTime: t(15, 23) }, end: { dateTime: t(16, 2) } },
    { summary: 'Before', start: { date: '2026-12-01' }, end: { date: '2026-12-02' } },
  ] }];
  const evs = calRange(src, new Date(2026, 11, 14), new Date(2026, 11, 21));
  assert.deepEqual(evs.map(x => x.name), ['Trip', 'Meeting', 'Standup', 'Lunch', 'Late', 'Night'], 'all-day first, then by start (longer first)');
  assert.equal(evs[1].uid, 'u2'); assert.equal(evs[1].rid, '20261215');
  assert.deepEqual(onDay(evs, new Date(2026, 11, 16)).map(x => x.name), ['Trip', 'Night'], 'over midnight: on both days');
  assert.deepEqual(onDay(evs, new Date(2026, 11, 17)).map(x => x.name), [], 'an all-day end is the day after');
  const L = dayLayout(evs, new Date(2026, 11, 15)), by = n => L.find(b => b.ev.name === n);
  assert.deepEqual(['Meeting', 'Standup', 'Lunch'].map(n => [by(n).col, by(n).cols]), [[0, 2], [1, 2], [1, 2]], 'overlaps share the width');
  assert.deepEqual([by('Late').col, by('Late').cols, by('Late').top], [0, 1, 840], 'alone: the whole width');
  assert.equal(by('Standup').dur, 20, 'short events stay tappable');
  assert.equal(by('Night').dur, 60, 'cut at midnight');
  assert.equal(dayLayout(evs, new Date(2026, 11, 16)).find(b => b.ev.name === 'Night').top, 0, 'the next day: from midnight');
});

test('Calendar tab: the New event form → calendar.create_event', () => {
  assert.deepEqual(eventData({ title: ' Dentist ', sd: '2026-12-16', st: '09:00', ed: '2026-12-16', et: '10:30', loc: 'Clinic', desc: '' }),
    { summary: 'Dentist', start_date_time: '2026-12-16 09:00:00', end_date_time: '2026-12-16 10:30:00', location: 'Clinic' });
  assert.deepEqual(eventData({ title: 'Trip', allDay: true, sd: '2026-12-30', ed: '2026-12-31' }), { summary: 'Trip', start_date: '2026-12-30', end_date: '2027-01-01' }, 'all day: the day after the last');
  assert.deepEqual(eventData({ title: 'Bin', allDay: true, sd: '2026-12-16', ed: '' }), { summary: 'Bin', start_date: '2026-12-16', end_date: '2026-12-17' }, 'one day');
  assert.equal(eventData({ title: '', sd: '2026-12-16', st: '09:00', et: '10:00' }), null, 'no title');
  assert.equal(eventData({ title: 'X', sd: '2026-12-16', st: '10:00', ed: '2026-12-16', et: '10:00' }), null, 'the end must be after the start');
  assert.equal(eventData({ title: 'X', allDay: true, sd: '2026-12-16', ed: '2026-12-15' }), null);
});

test('To-do: open items (late first, then by due), done ones, late count', () => {
  const now = new Date(2026, 11, 16, 12);
  const items = [
    { uid: '1', summary: 'Milk', status: 'needs_action' },
    { uid: '2', summary: 'Bills', status: 'needs_action', due: '2026-12-14' },
    { uid: '3', summary: 'Call', status: 'needs_action', due: new Date(2026, 11, 16, 15).toISOString() },
    { uid: '4', summary: 'Old', status: 'completed', due: '2026-12-01' },
    { uid: '5', summary: 'Bread', status: 'needs_action' },
    { uid: '6', summary: 'Today', status: 'needs_action', due: '2026-12-16' },
  ];
  const S = todoSort(items, now);
  assert.deepEqual(S.open.map(x => x.summary), ['Bills', 'Today', 'Call', 'Milk', 'Bread']);
  assert.deepEqual(S.done.map(x => x.summary), ['Old']);
  assert.equal(S.late, 1, 'only Bills: a day today is not late, nor a time still to come');
  assert.ok(todoLate({ status: 'needs_action', due: new Date(2026, 11, 16, 11).toISOString() }, now), 'a time gone by');
  assert.ok(!todoLate(items[3], now), 'done: never late');
});

test('Online / Offline timeline: offline and back online per device, short drops left out', () => {
  const S = 1000, from = 1000 * S, now = 5000 * S, p = (s, t) => ({ s, lu: t / 1000 });
  const hist = {
    // a device with two entities: offline only while both are unavailable
    'switch.a': [p('on', from), p('unavailable', 1200 * S), p('on', 1800 * S)],
    'sensor.a': [p('5', from), p('unavailable', 1210 * S), p('7', 1790 * S)],
    // a blip of 10 s (left out with minOff 30), then still offline at the end
    'light.b': [p('off', from), p('unavailable', 2000 * S), p('off', 2010 * S), p('unavailable', 4000 * S)],
    // already offline when the window began: its return has no duration
    'switch.c': [p('unavailable', from), p('on', 3000 * S)],
  };
  const ev = tlEvents(hist, [{ key: 'A', ents: ['switch.a', 'sensor.a'] }, { key: 'B', ents: ['light.b'] }, { key: 'C', ents: ['switch.c'] }], from, now, 30);
  const sum = ev.filter(e => !e.hidden).map(e => `${e.key}:${e.kind}@${e.t / S}${e.dur != null ? `/${e.dur / S}` : ''}${e.open ? '!' : ''}`);
  assert.deepEqual(sum, ['B:off@4000!', 'C:on@3000', 'A:on@1790/580', 'A:off@1210/580']);
  assert.equal(tlEvents(hist, [{ key: 'B', ents: ['light.b'] }], from, now, 0).filter(e => e.kind === 'off').length, 2);
  // still offline for less than minOff: not shown yet
  assert.equal(tlEvents({ 'x.y': [p('on', from), p('unavailable', now - 5 * S)] }, [{ key: 'X', ents: ['x.y'] }], from, now, 30).length, 0);
});

test('Online / Offline timeline: ignore windows, Cloudflare tunnels, stability ranking', () => {
  assert.deepEqual(tlWindows('03:00-03:30, 23:55 - 00:10; bad, 7-8'), [[180, 210], [1435, 10], [420, 480]]);
  const at = (h, m) => { const d = new Date(2026, 10, 30, h, m); return +d; }, p = (s, t) => ({ s, lu: t / 1000 });
  const from = at(0, 0), now = at(23, 0), W = tlWindows('03:00-03:30');
  const hist = {
    'switch.r': [p('on', from), p('unavailable', at(3, 2)), p('on', at(3, 10)), p('unavailable', at(9, 0)), p('on', at(9, 20))], // nightly reboot (ignored), then a real drop
    'switch.s': [p('on', from), p('unavailable', at(3, 5)), p('on', at(4, 0))], // began in the window but outlasted it: shown
    'sensor.tun': [p('healthy', from), p('degraded', at(5, 0)), p('healthy', at(5, 30))],
  };
  const G = [{ key: 'R', ents: ['switch.r'] }, { key: 'S', ents: ['switch.s'] }, { key: 'T', kind: 'tunnel', ents: ['sensor.tun'] }];
  const ev = tlEvents(hist, G, from, now, 30, W);
  assert.deepEqual(ev.filter(e => e.kind === 'off').map(e => e.key).sort(), ['R', 'S', 'T']);
  assert.equal(ev.filter(e => e.key === 'R').length, 2, 'the reboot inside the window is left out');
  // ranking: by drops (one each here, so the longest downtime first), and by downtime
  const st = tlStats(ev, from, now, 'drops');
  assert.deepEqual(st.map(x => `${x.key}:${x.drops}/${x.down / 6e4}`), ['S:1/55', 'T:1/30', 'R:1/20']);
  assert.ok(Math.abs(st[0].up - (1 - 55 / (23 * 60))) < 1e-9);
  // a device offline before the window began and still offline: no drop counted, but the whole window down
  const st2 = tlStats(tlEvents({ 'x.y': [p('unavailable', from)] }, [{ key: 'X', ents: ['x.y'] }], from, now, 30), from, now, 'downtime');
  assert.deepEqual(st2.map(x => [x.key, x.drops, x.up]), [['X', 0, 0]]);
});

test('Online / Offline timeline: every option of panels.timeline reaches the model (defaults and set)', () => {
  const T = cfg => buildModel({ panels: { timeline: cfg } }, hass).E.timeline, pick = t => ({ hours: t.hours, layout: t.layout, minOffline: t.minOffline, max: t.max, show: t.show, devices: t.devices, excludeDevices: t.excludeDevices, devicePulse: t.devicePulse, zigbee: t.zigbee, tunnels: t.tunnels, ranking: t.ranking, rankingSort: t.rankingSort, rankingRows: t.rankingRows, foldEvents: t.foldEvents });
  assert.deepEqual(pick(T(undefined)), { hours: 24, layout: 'split', minOffline: 30, max: 40, show: 'both', devices: [], excludeDevices: [], devicePulse: true, zigbee: true, tunnels: true, ranking: 'collapsed', rankingSort: 'drops', rankingRows: 3, foldEvents: 0 });
  assert.deepEqual(pick(T({ hours: 168, layout: 'auto', min_offline: 120, max_events: 5, show: 'offline', devices: ['d1'], exclude_devices: ['d2'], device_pulse: false, zigbee: false, tunnels: false, ranking: 'tabs', ranking_sort: 'downtime', ranking_rows: 7, fold_events: 10 })),
    { hours: 168, layout: 'auto', minOffline: 120, max: 5, show: 'offline', devices: ['d1'], excludeDevices: ['d2'], devicePulse: false, zigbee: false, tunnels: false, ranking: 'tabs', rankingSort: 'downtime', rankingRows: 7, foldEvents: 10 });
  assert.equal(T({ max_events: 1 }).max, 5, 'at least 5'); assert.equal(T({ max_events: 999 }).max, 200, 'at most 200'); assert.equal(T({ layout: 'list' }).layout, 'list');
  assert.equal(T({ ranking: 'below' }).rankingRows, 0, 'in full by default when not folded'); assert.equal(T({ ranking: 'below', ranking_rows: 2 }).rankingRows, 2); assert.equal(T({ ranking_rows: 0 }).rankingRows, 0);
});

test('Online / Offline timeline: pulse strip spans and Device Pulse ping sensors', () => {
  const S = 1000, from = 0, now = 10000 * S, p = (s, t) => ({ s, lu: t / 1000 });
  const hist = {
    'switch.a': [p('on', from), p('unavailable', 1000 * S), p('on', 1600 * S), p('unavailable', 9000 * S)], // a drop, then still offline
    'switch.c': [p('unavailable', from), p('on', 3000 * S)], // offline when the window began
    'switch.b': [p('on', from), p('unavailable', 5000 * S), p('on', 5010 * S)], // a 10 s blip: left out (minOff 30)
    'binary_sensor.d_ping': [p('on', from), p('off', 2000 * S), p('on', 2500 * S)], // Device Pulse: off = the pings failed
  };
  const G = [{ key: 'A', ents: ['switch.a'] }, { key: 'B', ents: ['switch.b'] }, { key: 'C', ents: ['switch.c'] }, { key: 'D', kind: 'pulse', ents: ['binary_sensor.d_ping'] }];
  const sp = tlSpans(tlEvents(hist, G, from, now, 30), from, now), f = k => (sp.get(k) || []).map(([a, b]) => `${a / S}-${b / S}`).join();
  assert.equal(f('A'), '1000-1600,9000-10000'); assert.equal(f('C'), '0-3000'); assert.equal(f('B'), '', 'the blip stays out of the strip'); assert.equal(f('D'), '2000-2500');
  assert.ok(tlIsOff({ kind: 'pulse' }, 'off') && tlIsOff({ kind: 'pulse' }, 'unavailable') && !tlIsOff({ kind: 'pulse' }, 'on') && !tlIsOff({}, 'off'));
  const st = a => ({ attributes: a });
  assert.ok(tlIsPulse('binary_sensor.nas_ping', { platform: 'device_pulse' }, st({ tag: 'ping_status', host: '10.0.0.2' })));
  assert.ok(!tlIsPulse('binary_sensor.all_devices_online', { platform: 'device_pulse' }, st({})), 'the network summary sensor is left out');
  assert.ok(!tlIsPulse('sensor.nas_failed_pings', { platform: 'device_pulse' }, st({ tag: 'ping_status' })) && !tlIsPulse('binary_sensor.x', { platform: 'ping' }, st({ host: 'x' })));
});

// kiosk mode: who gets Home Assistant's bars hidden
{
  const { kioskConfig, kioskDecide, kioskStore, kioskUrl } = await import('../src/kiosk.js');
  const admin = { id: 'a1', name: 'Mousa', is_admin: true }, kid = { id: 'k1', name: 'Kids tablet', is_admin: false }, guest = { id: 'g1', name: 'Guest', is_admin: false };
  const hid = (v, ctx) => { const d = kioskDecide(v, ctx); return `${d.header ? 'H' : ''}${d.sidebar ? 'S' : ''}` || '-'; };
  test('kiosk: off, shorthands and defaults', () => {
    assert.equal(kioskConfig(undefined), null); assert.equal(kioskConfig(false), null); assert.equal(kioskConfig('off'), null);
    assert.equal(hid(undefined, { user: kid }), '-');
    assert.equal(hid(true, { user: admin }), 'HS'); assert.equal(hid(true, { user: kid }), 'HS');
    assert.equal(hid('non_admins', { user: admin }), '-'); assert.equal(hid('non_admins', { user: kid }), 'HS');
    assert.equal(hid('header', { user: admin }), 'H'); assert.equal(hid('sidebar', { user: kid }), 'S');
    assert.equal(hid({}, { user: admin }), '-', 'object form: admins see everything by default'); assert.equal(hid({}, { user: kid }), 'HS', '…everyone else: both hidden');
  });
  test('kiosk: admins, everyone else and named people (by id or name, any case)', () => {
    const v = { admins: 'sidebar', others: 'header', users: { 'kids TABLET': 'both', g1: 'none' } };
    assert.equal(hid(v, { user: admin }), 'S'); assert.equal(hid(v, { user: kid }), 'HS'); assert.equal(hid(v, { user: guest }), '-');
    assert.equal(hid(v, { user: { id: 'x', name: 'Other', is_admin: false } }), 'H');
    assert.equal(hid({ users: [{ user: 'Mousa', hide: 'header' }, 'Guest'] }, { user: admin }), 'H', 'users as a list'); assert.equal(hid({ users: ['Guest'] }, { user: guest }), 'HS');
    assert.equal(hid({ admins: 'nonsense', others: 'header' }, { user: admin }), '-', 'an unknown value: the default');
  });
  test('kiosk: only on some devices, only while an entity is on', () => {
    const v = { others: 'both', devices: ['tablet'], entity: 'input_boolean.kiosk' };
    assert.equal(hid(v, { user: kid, device: 'tablet', entityState: 'on' }), 'HS');
    assert.equal(hid(v, { user: kid, device: 'phone', entityState: 'on' }), '-');
    assert.equal(hid(v, { user: kid, device: 'tablet', entityState: 'off' }), '-'); assert.equal(hid(v, { user: kid, device: 'tablet' }), '-', 'missing entity: off');
    assert.equal(hid({ devices: ['PC', 'toaster'] }, { user: kid, device: 'pc' }), 'HS');
  });
  test('kiosk: the URL, edit mode, the held title and the kiosk-mode plugin', () => {
    assert.equal(kioskUrl('?disable_km'), 'off'); assert.equal(kioskUrl('?kiosk=off'), 'off'); assert.equal(kioskUrl('?kiosk'), 'both'); assert.equal(kioskUrl('?hide_header'), 'header'); assert.equal(kioskUrl('?hide_sidebar&x=1'), 'sidebar'); assert.equal(kioskUrl(''), null);
    assert.equal(hid(true, { user: admin, search: '?disable_km' }), '-', 'the way back for an admin');
    assert.equal(hid(undefined, { user: admin, search: '?kiosk' }), 'HS', '?kiosk works without settings'); assert.equal(hid('non_admins', { user: admin, search: '?hide_header' }), 'H', 'the URL beats the settings');
    assert.equal(hid(true, { user: kid, editing: true }), '-', 'the dashboard being edited: the bars are shown');
    assert.equal(hid(true, { user: kid, peek: true }), '-', 'held title: the bars are back for a while');
    assert.equal(hid(true, { user: kid, plugin: true, dashKiosk: true }), '-', "the plugin's kiosk_mode block in the raw YAML decides");
    assert.equal(kioskDecide(true, { user: kid, plugin: true, dashKiosk: true }).why, 'plugin');
    assert.equal(hid(true, { user: kid, plugin: true }), 'HS', 'the plugin without its block: the card decides');
    assert.equal(hid(true, { user: kid, dashKiosk: true }), 'HS', 'a kiosk_mode block without the plugin does nothing: the card decides');
  });
  test('kiosk: stored without its defaults, short forms kept', () => {
    assert.equal(kioskStore(null), null);
    assert.equal(kioskStore(kioskConfig('non_admins')), 'non_admins'); assert.equal(kioskStore(kioskConfig(true)), true);
    assert.deepEqual(kioskStore({ admins: 'none', others: 'header', users: { k1: 'both' }, devices: ['phone', 'tablet', 'pc'], entity: '' }), { others: 'header', users: { k1: 'both' } });
    assert.deepEqual(kioskStore({ admins: 'both', others: 'both', users: {}, devices: ['tablet'], entity: 'input_boolean.k' }), { admins: 'both', devices: ['tablet'], entity: 'input_boolean.k' });
    for (const v of [true, 'non_admins', { others: 'header', users: { k1: 'both' } }, { admins: 'sidebar', devices: ['tablet'] }]) assert.deepEqual(kioskStore(kioskConfig(v)), v, JSON.stringify(v));
  });
  test('kiosk: the Modes switch (admins) and admins hidden', async () => {
    const { kioskTile, kioskHidesAdmins } = await import('../src/kiosk.js');
    assert.equal(kioskTile({ entity: 'input_boolean.k' }), 'input_boolean.k'); assert.equal(kioskTile({ entity: 'switch.k' }), 'switch.k');
    assert.equal(kioskTile({ entity: 'input_boolean.k', tile: false }), '', 'tile: false');
    assert.equal(kioskTile({ entity: 'binary_sensor.k' }), '', 'not one the card can switch'); assert.equal(kioskTile(true), ''); assert.equal(kioskTile(null), '');
    assert.deepEqual(kioskStore(kioskConfig({ entity: 'input_boolean.k', tile: false })), { entity: 'input_boolean.k', tile: false });
    assert.equal(kioskStore(kioskConfig({ tile: false })), 'non_admins', 'tile: false means nothing without an entity');
    assert.equal(kioskHidesAdmins('non_admins'), false); assert.equal(kioskHidesAdmins(true), true); assert.equal(kioskHidesAdmins({ admins: 'header' }), true);
    assert.equal(kioskHidesAdmins({ users: { mousa: 'both' } }, [{ id: 'a1', name: 'Mousa' }]), true, 'an admin with their own setting');
    assert.equal(kioskHidesAdmins({ users: { mousa: 'none' } }, [{ id: 'a1', name: 'Mousa' }]), false);
  });
}

test('HA Repairs: the entities the config names, with where', () => {
  const cfg = { house: { rooms: [{ area: 'living', light_fx: { 'light.living_led': 'strip' }, climate: 'climate.ac' }, { name: 'Balcony', model: 'file.glb' }],
    doors: [{ entity: 'binary_sensor.front', from: [0, 0], to: [1, 0] }] },
    panels: { security: { locks: ['lock.front', { entity: 'lock.back', name: 'Back' }] }, attention: { exclude_entities: ['light.hidden'], battery_extra: { 'sensor.phone_battery': 20 } },
      irrigation: { notification: 'notify.mobile_app_x' }, water: { tank: 'sensor.tank' } } };
  const m = configEntities(cfg, hass.areas);
  assert.ok(!m.has('light.living_led'), 'how a light is drawn: not a use of it');
  assert.deepEqual(m.get('climate.ac'), ['Room: Living Room']);
  assert.deepEqual(m.get('binary_sensor.front'), ['Doors']);
  assert.deepEqual(m.get('lock.back'), ['Security']);
  assert.deepEqual(m.get('sensor.phone_battery'), ['Needs Attention']);
  assert.ok(!m.has('light.hidden') && !m.has('notify.mobile_app_x') && !m.has('file.glb'), 'hidden ones, actions and file names left out');
  // only named, not shown: names given on this dashboard, how a light is drawn / placed, the order of rows
  const m2 = configEntities({ names: { 'valve.zone_1': 'Zone 1' }, room_order: { a: ['light.o1'] },
    house: { rooms: [{ name: 'A', lights: ['light.shown'], names: { 'light.n': 'N' }, light_names: { 'light.ln': 'LN' }, motion_names: { 'binary_sensor.m': 'M' },
      light_fx: { 'light.fx': 'strip' }, light_place: { 'light.pl': 'n' }, color_lights: ['light.c'], simple_lights: ['light.s'], order: ['light.o2'] }] } });
  assert.deepEqual([...m2.keys()], ['light.shown']);
  // always on now: the old switch is dropped from the config (at the top level and under Needs Attention)
  assert.deepEqual(cleanConfig({ ha_repairs: true, panels: { attention: { ha_repairs: true, tunnels: false } } }), { panels: { attention: { tunnels: false } } });
  assert.ok(isEntityId('sensor.x_1') && !isEntityId('mdi:home') && !isEntityId('sensor.X'));
});
test('HA Repairs: unknown and disabled entities (not unavailable ones); one issue per dashboard and kind, kept up to date, removed when back', () => {
  const used = new Map([['light.a', ['Room: A']], ['light.gone', ['Room: A']], ['light.nl', ['Security']], ['light.dis', ['Modes']], ['light.ok', ['Modes']]]);
  const states = { 'light.a': { state: 'unavailable', last_changed: '2026-12-09T11:30:00Z' }, 'light.ok': { state: 'on' }, 'light.gone_lamp': { state: 'on' } };
  const reg = { 'light.a': {}, 'light.nl': {}, 'light.dis': { disabled_by: 'user' } };
  // missing (not in the registry) and disabled; unavailable or not loaded by its integration: not reported (Needs Attention lists them)
  const b = brokenEntities(used, states, reg);
  assert.deepEqual(b.map(x => [x.id, x.why]), [['light.gone', 'missing'], ['light.dis', 'disabled']]);
  const sent = {}, p1 = repairsPlan(b, [], 'home', { sent });
  assert.deepEqual(p1.create.map(g => [g.issue_id, g.items.map(x => x.id)]), [['sweet_home_4_home___unknown', ['light.gone']], ['sweet_home_4_home___disabled', ['light.dis']]]);
  // raised: not sent again while its list is the same; sent again (same issue) once another entity joins it
  for (const g of p1.create) sent[g.issue_id] = g.sig;
  const raised = p1.create.map(g => ({ issue_id: 'user_' + g.issue_id }));
  assert.deepEqual(repairsPlan(b, raised, 'home', { sent }).create, []);
  const b2 = brokenEntities(new Map([...used, ['light.gone2', ['Doors']]]), states, reg);
  assert.deepEqual(repairsPlan(b2, raised, 'home', { sent }).create.map(g => [g.issue_id, g.items.map(x => x.id)]), [['sweet_home_4_home___unknown', ['light.gone', 'light.gone2']]]);
  // one Spook already lists as unknown is left out; an issue the user ignored is left as it is
  assert.deepEqual(repairsPlan(b, [{ issue_id: 'user_sweet_home_4_home___disabled', ignored: true }], 'home', { skip: new Set(['light.gone']) }).create, []);
  // the "Unavailable entities used in" issues raised before are removed, on any dashboard
  assert.deepEqual(issueOf('user_sweet_home_4_dashboard_home___unavailable'), { old: true });
  assert.deepEqual(repairsPlan(b, [...raised, { issue_id: 'user_sweet_home_4_other___unavailable' }], 'home', { sent }).remove, ['sweet_home_4_other___unavailable']);
  assert.deepEqual(brokenEntities(used, states, {}), [], 'the entity registry not loaded yet: nothing');
  assert.equal(issueIdOf('unknown', 'dashboard-home'), 'sweet_home_4_dashboard_home___unknown');
  assert.deepEqual(issueOf('user_sweet_home_4_dashboard_home___disabled'), { dash: 'dashboard_home', kind: 'disabled' });
  assert.deepEqual(issueOf('user_sweet_home_3_home___light__a'), { old: true }, 'one issue per entity (formats 1–3)');
  assert.equal(issueOf('user_battery_low'), null);
  assert.equal(dashKey('dashboard-home'), 'dashboard_home'); assert.equal(dashKey(''), 'lovelace');
  // the older one-per-entity issues are removed; another dashboard's issues are left alone; an issue with nothing left goes
  const re = repairsPlan(b, [{ issue_id: 'user_sweet_home_light__a' }, { issue_id: 'user_sweet_home_3_home___light__gone' }, { issue_id: 'user_sweet_home_4_other___unknown' }, { issue_id: 'user_sweet_home_4_home___unknown' }], 'home');
  assert.deepEqual(re.remove, ['sweet_home_light__a', 'sweet_home_3_home___light__gone']);
  const fine = brokenEntities(new Map([['light.ok', ['Modes']], ['light.a', ['Modes']]]), states, reg);
  assert.deepEqual(repairsPlan(fine, [{ issue_id: 'user_sweet_home_4_home___unknown' }, { issue_id: 'user_sweet_home_4_other___unknown' }], 'home').remove, ['sweet_home_4_home___unknown']);
  // "did you mean": the entity of the same kind whose name starts the same
  assert.equal(similarEntity('light.gone', states), 'light.gone_lamp'); assert.equal(similarEntity('light.xyz', states), null);
  assert.deepEqual(brokenEntities(used, {}, reg), [], 'not connected yet: nothing');
});

test('car: the model list, guessing the model from a device, its kind', () => {
  assert.ok(CAR_MODELS.length > 50 && new Set(CAR_MODELS.map(m => m.key)).size === CAR_MODELS.length, 'keys are unique');
  assert.equal(carModel('byd_atto_3').body, 'suv'); assert.equal(carModel('nope'), null);
  assert.equal(guessModel('BYD', 'ATTO 3'), 'byd_atto_3'); assert.equal(guessModel('Tesla', 'Model Y Long Range'), 'tesla_model_y');
  assert.equal(guessModel('Tesla', 'Model 3'), 'tesla_model_3'); assert.equal(guessModel('My phone'), null); assert.equal(guessModel(), null);
  assert.equal(carKind(carModel('byd_atto_3')), 'Electric SUV');
});
test('car: entities found on the car’s device by role', () => {
  const e = (id, text = '', dc) => ({ id, text, dc });
  const f = carFind([
    e('sensor.atto_battery', 'Battery', 'battery'), e('sensor.atto_battery_power', 'Battery power', 'power'), e('sensor.atto_range', 'Range'), e('sensor.atto_odometer', 'Odometer'),
    e('lock.atto_doors', 'Doors'), e('device_tracker.atto_location', 'Location'), e('sensor.atto_tire_pressure_front_left', '', 'pressure'), e('sensor.atto_tire_pressure_rear_right', '', 'pressure'),
    e('binary_sensor.atto_door_front_left', '', 'door'), e('binary_sensor.atto_charge_port', 'Charge port', 'door'), e('cover.atto_trunk', 'Trunk'), e('climate.atto', 'HVAC'),
    e('select.atto_seat_heater_front_left', 'Seat heater front left'), e('select.atto_seat_heater_front_right', 'Seat heater front right'), e('switch.atto_steering_wheel_heater', 'Steering wheel heater'),
    e('button.atto_flash_lights', 'Flash lights'), e('sensor.atto_outside_temperature', 'Outside temperature', 'temperature'), e('sensor.atto_inside_temperature', 'Inside temperature', 'temperature'),
  ]);
  assert.equal(f.battery, 'sensor.atto_battery', 'the battery level, not its power'); assert.equal(f.range, 'sensor.atto_range'); assert.equal(f.odometer, 'sensor.atto_odometer');
  assert.equal(f.lock, 'lock.atto_doors'); assert.equal(f.location, 'device_tracker.atto_location'); assert.equal(f.boot, 'cover.atto_trunk'); assert.equal(f.climate, 'climate.atto');
  assert.deepEqual(f.tires, { fl: 'sensor.atto_tire_pressure_front_left', rr: 'sensor.atto_tire_pressure_rear_right' });
  assert.deepEqual(f.doors, ['binary_sensor.atto_door_front_left'], 'the charge port is not a door');
  assert.equal(f.seat_heat_driver, 'select.atto_seat_heater_front_left'); assert.equal(f.seat_heat_passenger, 'select.atto_seat_heater_front_right');
  assert.equal(f.steering_heat, 'switch.atto_steering_wheel_heater'); assert.equal(f.flash, 'button.atto_flash_lights');
  assert.equal(f.outside_temp, 'sensor.atto_outside_temperature'); assert.equal(f.inside_temp, 'sensor.atto_inside_temperature');
});
test('car: charging controls, health and fuel found on the device', () => {
  const e = (id, text = '', dc) => ({ id, text, dc });
  const f = carFind([
    e('sensor.model_y_battery_level', 'Battery level', 'battery'), e('switch.model_y_charge', 'Charge'), e('binary_sensor.model_y_charging', 'Charging', 'battery_charging'),
    e('number.model_y_charge_limit', 'Charge limit'), e('number.model_y_charge_current', 'Charge current'), e('sensor.model_y_12v_battery', '12V battery', 'voltage'),
    e('sensor.model_y_next_service', 'Next service', 'timestamp'), e('update.model_y_software', 'Software'), e('sensor.model_y_range', 'Range'), e('sensor.model_y_sentry_mode', 'Sentry mode'),
  ]);
  assert.equal(f.charge_switch, 'switch.model_y_charge'); assert.equal(f.charging, 'binary_sensor.model_y_charging'); assert.equal(f.battery, 'sensor.model_y_battery_level');
  assert.equal(f.charge_limit, 'number.model_y_charge_limit'); assert.equal(f.charge_current, 'number.model_y_charge_current');
  assert.equal(f.battery_12v, 'sensor.model_y_12v_battery'); assert.equal(f.service, 'sensor.model_y_next_service', '"model" is not the word "mode"'); assert.equal(f.software, 'update.model_y_software');
  const g = carFind([e('sensor.golf_fuel_level', 'Fuel level'), e('sensor.golf_fuel_range', 'Fuel range'), e('sensor.golf_range', 'Range'), e('button.golf_start_charging', 'Start charging'), e('button.golf_stop_charging', 'Stop charging'), e('sensor.golf_service_status', 'Service status')]);
  assert.equal(g.fuel, 'sensor.golf_fuel_level'); assert.equal(g.fuel_range, 'sensor.golf_fuel_range'); assert.equal(g.range, 'sensor.golf_range', 'the EV range is not the fuel range');
  assert.equal(g.charge_start, 'button.golf_start_charging'); assert.equal(g.charge_stop, 'button.golf_stop_charging'); assert.equal(g.service, undefined, 'a service status is not the next service');
});
test('car: seat levels and the step a tap makes (off → low → high → off)', () => {
  const sel = (state, options = ['off', 'low', 'medium', 'high']) => ({ entity_id: 'select.seat', state, attributes: { options } });
  assert.deepEqual(seatLevel(sel('medium')), { level: 2, max: 3 }); assert.deepEqual(seatLevel(sel('off')), { level: 0, max: 3 });
  assert.deepEqual(seatStep(sel('low')), ['select', 'select_option', { option: 'medium' }]); assert.deepEqual(seatStep(sel('high')), ['select', 'select_option', { option: 'off' }]);
  const num = state => ({ entity_id: 'number.seat', state, attributes: { min: 0, max: 3, step: 1 } });
  assert.deepEqual(seatLevel(num('1')), { level: 1, max: 3 }); assert.deepEqual(seatStep(num('3')), ['number', 'set_value', { value: 0 }]); assert.deepEqual(seatStep(num('1')), ['number', 'set_value', { value: 2 }]);
  assert.deepEqual(seatLevel({ entity_id: 'switch.wheel', state: 'on' }), { level: 1, max: 1 }); assert.deepEqual(seatLevel(null), { level: 0, max: 0 });
  assert.equal(levelWord(0, 3), 'Off'); assert.equal(levelWord(1, 1), 'On'); assert.equal(levelWord(2, 2), 'High'); assert.equal(levelWord(2, 3), 'Medium');
});
test('car: since the last charge, from the charging history or the battery alone', () => {
  const h = 3600e3, now = 100 * h;
  // charged to 90 %, unplugged 20 h ago, driven 120 km down to 70 %
  const charging = [[60 * h, false], [70 * h, true], [80 * h, false]], battery = [[60 * h, 40], [79 * h, 89], [80 * h, 90], [90 * h, 80], [now, 70]], odo = [[60 * h, 1000], [80 * h, 1000], [now, 1120]];
  const r = sinceCharge({ charging, battery, odo, now, capacity: 60 });
  assert.equal(r.charging, false); assert.equal(r.at, 80 * h); assert.equal(r.level, 90); assert.equal(r.used, 20); assert.equal(r.driven, 120);
  assert.equal(r.kwh, 12); assert.equal(r.per100, 10); assert.equal(r.perFull, 600);
  const c = sinceCharge({ charging: [...charging, [95 * h, true]], battery: [...battery.slice(0, -1), [95 * h, 60], [now, 75]], now });
  assert.equal(c.charging, true); assert.equal(c.at, 95 * h); assert.equal(c.added, 15);
  const b = sinceCharge({ battery: [[0, 30], [10 * h, 85], [20 * h, 70]], now: 20 * h }); // no charging sensor: the battery's last peak
  assert.equal(b.at, 10 * h); assert.equal(b.level, 85); assert.equal(b.used, 15); assert.equal(b.driven, null);
  assert.equal(sinceCharge({ battery: [] }), null); assert.equal(sinceCharge({ battery: [[0, 50], [h, 49]] }), null, 'never charged: nothing');
});

console.log('christmas');
test('christmas: on, off, or only in the season (1 December to 6 January, the default)', () => {
  assert.equal(xmasMode(true), 'on'); assert.equal(xmasMode('on'), 'on'); assert.equal(xmasMode('season'), 'season');
  for (const v of [false, 'off']) assert.equal(xmasMode(v), '');
  for (const v of [undefined, null, '', 1, {}]) assert.equal(xmasMode(v), 'season');
  const at = (m, d) => new Date(2026, m, d, 12);
  assert.ok(xmasOn({ christmas: true }, at(6, 1)), 'always on, in July too');
  assert.ok(xmasOn({}, at(11, 25)) && xmasOn(null, at(0, 6)), 'on in the season when not set');
  assert.ok(!xmasOn({}, at(6, 1)) && !xmasOn(null, at(0, 7)), 'not set: off out of the season');
  assert.ok(!xmasOn({ christmas: false }, at(11, 25)) && !xmasOn({ christmas: 'off' }, at(11, 25)), 'turned off: off in the season too');
  assert.ok(xmasOn({ christmas: 'season' }, at(11, 1)) && xmasOn({ christmas: 'season' }, at(11, 31)) && xmasOn({ christmas: 'season' }, at(0, 6)));
  assert.ok(!xmasOn({ christmas: 'season' }, at(10, 30)) && !xmasOn({ christmas: 'season' }, at(0, 7)));
});
test('christmas: string lights along the outside walls only, just outside them', () => {
  const rooms = [{ id: 'a', name: 'Living', level: 0, rects: [[0, 0, 4, 3]] }, { id: 'b', name: 'Kitchen', level: 0, rects: [[4, 0, 7, 3]] }];
  const walls = [[0, 0, 4, 0, 'wall', 0], [4, 0, 4, 3, 'wall', 0], [0, 0, 0, 3, 'win', 0], [7, 0, 7, 3, 'fence', 0], [0, 3, 4, 3, 'wall', 0], [0, 6, 4, 6, 'wall', 0]];
  const out = outerWalls([...walls, [4, 3, 7, 3, 'wall', 0]], [...rooms, { id: 'g', name: 'Garden', level: 0, rects: [[0, 3, 7, 6]] }]);
  assert.equal(out.length, 4, "the wall between the two rooms, the fence and the garden's far edge are left out; the walls onto the garden count");
  assert.equal(outerWalls(walls, rooms).length, 3);
  const top = outerWalls(walls, rooms).find(s => s.z1 === 0 && s.z2 === 0); assert.deepEqual([Math.round(top.ox), Math.round(top.oz)], [0, -1], 'the outside of the top wall is towards -z');
  const left = outerWalls(walls, rooms).find(s => s.x1 === 0 && s.x2 === 0); assert.deepEqual([Math.round(left.ox), Math.round(left.oz)], [-1, 0]);
  const b = bulbsAlong(outerWalls(walls, rooms), 0.5);
  assert.equal(b.length, 8 + 6 + 8);
  assert.ok(b.every(p => p.z < 0.01 || p.x < 0.01 || p.z > 2.99), 'every bulb sits on an outside wall');
  assert.ok(b.filter(p => p.z < 0.01).every(p => p.z < 0 && p.z > -0.2), 'just outside the wall');
  assert.deepEqual(b.slice(0, 5).map(p => p.c), BULB_COLORS, 'the colors take turns');
});
test('christmas: the tree goes in the living room, in the corner furthest from its furniture', () => {
  const rooms = [{ id: 'k', name: 'Kitchen', rects: [[0, 0, 6, 6]] }, { id: 'l', name: 'Living room', rects: [[6, 0, 10, 4]] }, { id: 'g', name: 'Garden', rects: [[0, 6, 20, 20]] }];
  const s = treeSpot(rooms, [{ room: 'l', x: 6.5, z: 0.5 }, { room: 'l', x: 9.5, z: 0.5 }]);
  assert.equal(s.room, 'l'); assert.deepEqual([s.x, s.z], [6.45, 3.55]);
  const t2 = treeSpot([rooms[0], rooms[2]]); assert.equal(t2.room, 'k', 'no living room: the largest indoor room (not the garden)');
  assert.equal(treeSpot([{ id: 'x', name: 'Closet', rects: [[0, 0, 1, 1]] }]), null, 'too small');
  assert.equal(treeSpot([]), null);
});

test("christmas: the cards' pictures (garland, hat, wreath, pine and holly corners, swag, snow, fairy lights) and their CSS", () => {
  const all = [garland(), santaHat(), wreath(), holly(0), holly(270), snowCorner(), snowCorner(true), snowStrip(), snowCap(), cornerSprig(), cornerSprig(true), warmStrand(), warmStrand(true), sideStrand(), sideStrand(true), swag(), hollyBadge()];
  for (const s of all) { assert.ok(/^<svg [^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/.test(s) && s.endsWith('</svg>')); assert.ok(!/NaN|undefined|Infinity/.test(s), s.slice(0, 80)); }
  assert.equal(garland(), garland(), 'the same picture every time');
  assert.ok(garland().length < 30000, 'the garland stays small');
  const css = xmasCss();
  assert.ok(!/\$\{|NaN|undefined/.test(css) && (css.match(/url\("data:image\/svg\+xml,/g) || []).length === 19, 'every picture is in the CSS, the shared ones once (as variables)');
  assert.ok(css.length < 90000, 'small enough: ' + css.length);
  assert.ok(!/bow|hollySmall/.test(css) && !/\.tb \.ti::after/.test(css) && !/\.title b::after/.test(css), 'no bows under the tab icons, no holly after titles');
  assert.ok(/left 6px top 76px\/26px 180px no-repeat/.test(css) && sideStrand().includes('M3 0Q17 45 3 90Q17 135 3 180'), 'the side lights: two loops, the wire through every bulb');
  assert.ok(/:is\(\.sheet,\.drawer\)::before\{[^}]*z-index:5/.test(css), "popups: the decorations in front of the popup's sticky header (z-index 3)");
  assert.ok(/^url\("data:image\/svg\+xml,<svg xmlns='http:\/\/www\.w3\.org\/2000\/svg'/.test(svgUrl(santaHat()).replace(/%3C/g, '<')) && !/["#<>]/.test(svgUrl(garland()).slice(5, -2)), 'escaped for a CSS url()');
  assert.ok(/:host\(\[xmas\]\) \.top::after/.test(css) && /\.person:last-child::before/.test(css) && /\.tb\.on \.ti::before/.test(css) && /\.viewport::after/.test(css) && /\.n-home::after/.test(css) && /\.kpis>div::before/.test(css) && /--xmas-card/.test(css) && /:is\(\.sheet,\.drawer\)::before/.test(css));
});
// View only: whole tabs, whole cards and single entities locked (or allowed), on top of the kinds allowed
{
  const { viewMay, viewList } = await import('../src/viewonly.js');
  test('view only: which rule wins (entity allowed, entity locked, card, tab, kind)', () => {
    const R = { allow: ['lights'], lockTabs: ['security'], lockCards: ['irrigation'], lockIds: ['lock.front_door', 'light.porch'], allowIds: ['switch.kids_fan', 'light.kids'] };
    const may = (kind, ids, tab, card) => viewMay({ kind, ids, tab, card, ...R });
    assert.equal(may(null, [], 'security', 'security'), true, 'nothing to guard (a refresh)');
    assert.equal(may('lights', ['light.kitchen'], 'home', 'glance'), true, 'an allowed kind');
    assert.equal(may('switches', ['switch.coffee'], 'home', 'glance'), false, 'a kind not allowed');
    assert.equal(may('lights', ['light.hall'], 'security', 'security'), false, 'a locked tab, even for an allowed kind');
    assert.equal(may('lights', ['light.hall'], 'water', 'irrigation'), false, 'a locked card');
    assert.equal(may('lights', ['light.hall'], 'water', 'water'), true, 'another card on the same tab');
    assert.equal(may('lights', ['light.porch'], 'home', 'glance'), false, 'an entity locked everywhere');
    assert.equal(may('switches', ['switch.kids_fan'], 'security', 'security'), true, 'an allowed entity in a locked tab, of a kind not allowed');
    assert.equal(may('lights', ['light.kids', 'light.porch'], 'home', 'glance'), false, 'several entities: each must pass');
    assert.equal(may('lights', ['light.kids', 'light.hall'], 'security', null), false, 'one allowed is not enough in a locked tab');
    assert.equal(may('lights', ['Light.Kitchen'], 'home', null), true, 'entity ids in any case');
    assert.equal(may('system', [], undefined, undefined), false, 'no tap recorded: only the kind counts');
    assert.equal(viewMay({ kind: 'lights', ids: ['light.a'], allow: ['lights'] }), true, 'the older view_allow: as before');
    // the cameras' recordings: locked on their own, wherever they are opened from; the live picture's card stays as it is
    assert.equal(viewMay({ kind: 'playback', ids: ['camera.door'], tab: 'security', card: 'cams', lockCards: ['playback'] }), false, 'the recordings locked');
    assert.equal(viewMay({ kind: 'playback', ids: ['camera.door'], tab: 'security', card: 'cams', lockCards: ['playback'], allowIds: ['camera.door'] }), true, '…but not this camera’s');
    assert.equal(viewMay({ kind: 'locks', ids: ['lock.a'], tab: 'security', card: 'security', lockCards: ['playback'] }), true, '…and nothing else');
    const L = { lockTabs: ['security'], lockCards: ['modes'], lockIds: ['lock.front_door'] }; // no view_allow: what isn't locked works
    assert.equal(viewMay({ kind: 'switches', ids: ['switch.coffee'], tab: 'home', card: 'glance', ...L }), true, 'not locked: any kind');
    assert.equal(viewMay({ kind: 'system', ids: [], ...L }), true, 'nothing locked, no tap');
    assert.equal(viewMay({ kind: 'lights', ids: ['light.a'], tab: 'security', ...L }), false, 'a locked tab');
    assert.equal(viewMay({ kind: 'lights', ids: ['light.a'], tab: 'home', card: 'modes', ...L }), false, 'a locked card');
    assert.equal(viewMay({ kind: 'locks', ids: ['lock.front_door'], tab: 'home', ...L }), false, 'a locked device');
    assert.equal(viewMay({ kind: 'system-unlock' }), false, 'the View only chip always asks for the PIN');
  });
  test('view only: config lists', () => {
    assert.deepEqual(viewList(undefined), []); assert.deepEqual(viewList(''), []); assert.deepEqual(viewList('Security'), ['security']);
    assert.deepEqual(viewList([' Lock.Front ', null, '']), ['lock.front']);
  });
}

test('Media buttons: an entity id or {entity, name, icon}; empty entries dropped', () => {
  const m = buildModel({ panels: { media: { buttons: ['switch.kettle', { entity: 'script.movie', name: 'Movie night', icon: 'mdi:popcorn' }, { entity: 'button.gate', presses: 2 }, { name: 'no entity' }, null] } } }, hass);
  assert.deepEqual(m.E.media.buttons, [{ id: 'switch.kettle', confirm: false, tvs: [] }, { id: 'script.movie', name: 'Movie night', icon: 'mdi:popcorn', confirm: false, tvs: [] }, { id: 'button.gate', name: null, icon: null, confirm: true, tvs: [] }]);
  assert.deepEqual(buildModel({}, hass).E.media.buttons, []);
});

test('Home Assistant theme: colors read from the theme → the card’s variables, light or dark as the theme is', () => {
  assert.deepEqual(parseColor('rgb(3, 169, 244)'), [3, 169, 244, 1]);
  assert.deepEqual(parseColor('rgba(0, 0, 0, 0)'), [0, 0, 0, 0]);
  assert.deepEqual(parseColor('#ff8800'), [255, 136, 0, 1]);
  assert.deepEqual(parseColor('#f80'), [255, 136, 0, 1]);
  assert.equal(parseColor('url(x)'), null);
  // a dark spooky theme: orange accent on near-black cards
  const spooky = haTheme({ primary: 'rgb(255, 117, 24)', text: 'rgb(240, 230, 210)', text2: 'rgb(170, 150, 120)', bg: 'rgb(12, 8, 16)', card: 'rgb(28, 18, 30)',
    divider: 'rgba(255, 117, 24, 0.2)', red: 'rgb(200, 30, 30)', amber: 'rgba(0, 0, 0, 0)' }, { radius: ' 20px', shadow: '0 0 20px #f60', font: '"Creepster", Roboto, sans-serif', page: 'center / cover url("/local/bats.jpg")', bc: '' }, false);
  assert.equal(spooky.look, 'dark', 'dark cards: dark look, whatever Home Assistant’s dark mode says');
  assert.equal(spooky.accent, '#ff7518');
  assert.equal(spooky.vars['--teal'], '#ff7518'); assert.equal(spooky.vars['--violet'], '#ff7518', 'the areas’ own colors: the accent'); assert.equal(spooky.vars['--tx'], '#f0e6d2'); assert.equal(spooky.vars['--ink'], '240,230,210');
  assert.equal(spooky.vars['--s2'], '28,18,30'); assert.equal(spooky.vars['--sheet'], '#1c121e'); assert.equal(spooky.vars['--rose'], '#c81e1e');
  assert.equal(spooky.vars['--line'], 'rgba(255,117,24,0.2)');
  assert.ok(!('--amber' in spooky.vars), 'a transparent color is not set: the card’s own stays');
  assert.equal(spooky.vars['--sh-ha-radius'], '20px'); assert.equal(spooky.vars['--sh-ha-page'], 'center / cover url("/local/bats.jpg")');
  assert.ok(!('--sh-ha-bc' in spooky.vars)); assert.equal(spooky.vars['--sh-ha-font'], '"Creepster", Roboto, sans-serif');
  assert.equal(haTheme({}, { shadow: 'none' }).vars['--sh-ha-shadow'], '0 0 #0000', 'no shadow: a layer that draws nothing (other layers can follow it)');
  assert.ok(Object.keys(spooky.vars).every(v => HA_OUT.includes(v)), 'every variable set can be cleared');
  // a light theme: light look
  const light = haTheme({ primary: 'rgb(3, 169, 244)', text: 'rgb(33, 33, 33)', bg: 'rgb(250, 250, 250)', card: 'rgb(255, 255, 255)' }, {}, true);
  assert.equal(light.look, 'light'); assert.equal(light.vars['--mu'], 'color-mix(in srgb,#212121 62%,transparent)');
  // nothing readable: Home Assistant’s dark mode decides, nothing set
  assert.deepEqual(haTheme({}, {}, false), { look: 'light', vars: {}, accent: null });
  assert.equal(haTheme({}, {}, true).look, 'dark');
  // a value that could break out of the style is not taken
  assert.ok(!('--sh-ha-shadow' in haTheme({}, { shadow: 'none;} .x{color:red' }).vars));
});

test('Home Assistant theme: the stylesheet’s fixed colors and drop shadows as the theme has them', () => {
  assert.equal(recolour('color:#2dd4bf'), 'color:var(--teal)');
  assert.equal(recolour('background:#2dd4bf1f'), 'background:color-mix(in srgb,var(--teal) 12.2%,transparent)');
  assert.equal(recolour('border:1px solid rgba(45,212,191,.5)'), 'border:1px solid color-mix(in srgb,var(--teal) 50%,transparent)');
  assert.equal(recolour('color:#fbbf24;background:#f43f5e33;border-color:rgba(167,139,250,.6);fill:#60a5fa;stroke:#34d399'),
    'color:var(--amber);background:color-mix(in srgb,var(--rose) 20%,transparent);border-color:color-mix(in srgb,var(--violet) 60%,transparent);fill:var(--blue);stroke:var(--green)');
  assert.equal(recolour('color:#94a3b8;background:rgba(1,2,3,.5)'), 'color:#94a3b8;background:rgba(1,2,3,.5)', 'other colors (greys…) stay');
  // shadows: a card-like surface takes the theme's, other drop shadows go, glows and inset lines stay
  assert.equal(shadowFor('.sheet', '0 30px 80px -20px #000c'), 'var(--sh-ha-shadow,0 0 #0000)');
  assert.equal(shadowFor('.ibtn.big', '0 4px 14px #00000040'), 'none');
  assert.equal(shadowFor('.card', '0 20px 50px -20px #0009,inset 0 1px rgba(var(--ink),.05)'), 'var(--sh-ha-shadow,0 0 #0000),inset 0 1px rgba(var(--ink),.05)');
  assert.equal(shadowFor('.x', '0 0 0 2px var(--teal),0 0 28px -4px #2dd4bf99'), null, 'a glow: as it is (its color recolored with the rule)');
  assert.equal(shadowFor(':host([look=light]) .card', '0 10px 30px -18px rgba(15,23,42,.35),inset 0 1px 0 rgba(255,255,255,.6)'), 'var(--sh-ha-shadow,0 0 #0000),inset 0 1px 0 rgba(255,255,255,.6)');
  const css = haThemeCss('.a{color:#2dd4bf;padding:4px}.b{color:red}:host([look=light]) .c,.d:hover{background:#14b8a633}:host([theme=winter]) .e{color:#2dd4bf}'
    + ':host([look=light]) .viewport{--teal:#2dd4bf;--c:#fbbf24;color:#2dd4bf}@media (hover:hover){.f:hover{border-color:#2dd4bf}}@keyframes k{0%{color:#2dd4bf}}/* #2dd4bf */'
    + '.ibtn{box-shadow:0 2px 8px #0006;color:#fff}.chip{box-shadow:0 2px 8px #0006,0 0 6px #34d399}');
  assert.equal(css, ':host([theme=home-assistant]) .a{color:var(--teal)}'
    + ':host([theme=home-assistant][look=light]) .c,:host([theme=home-assistant]) .d:hover{background:color-mix(in srgb,var(--teal) 20%,transparent)}'
    + ':host([theme=home-assistant][look=light]) .viewport{--c:var(--amber);color:var(--teal)}'
    + '@media (hover:hover){:host([theme=home-assistant]) .f:hover{border-color:var(--teal)}}'
    + ':host([theme=home-assistant]) .ibtn{box-shadow:none}:host([theme=home-assistant]) .chip{box-shadow:var(--sh-ha-shadow,0 0 #0000),0 0 6px var(--green)}');
  // a panel's inline colours
  assert.equal(haInline('<i style="--c:#fbbf24"></i><b style="width:3px">#2dd4bf</b>'), '<i style="--c:var(--amber)"></i><b style="width:3px">#2dd4bf</b>');
});

test('Home Assistant theme: the tabs’ signals in theme colors clearly apart from the accent (never like the selected tab)', () => {
  const sig = (primary, more = {}) => { const v = haTheme({ primary, text: 'rgb(240,240,240)', card: 'rgb(30,30,40)', ...more }, {}).vars; return ['climate', 'car', 'media', 'info'].map(k => v[`--sh-ha-g-${k}`]); };
  // a blue accent (Home Assistant's default theme): climate's cyan and blue are too close, so the theme's purple; car green; media pink
  const def = { blue: 'rgb(33,150,243)', cyan: 'rgb(0,188,212)', cool: 'rgb(42,147,250)', purple: 'rgb(146,107,199)', pink: 'rgb(233,30,99)', green: 'rgb(76,175,80)' };
  assert.deepEqual(sig('rgb(3,169,244)', def), ['#926bc7', '#4caf50', '#e91e63', '#926bc7']);
  // an orange accent: the theme's own state colours as they are
  assert.deepEqual(sig('rgb(255,117,24)', def), ['#2a93fa', '#4caf50', '#e91e63', '#2196f3']);
  // a pink accent: media turns purple
  assert.equal(sig('rgb(233,30,99)', def)[2], '#926bc7');
  for (const p of ['rgb(3,169,244)', 'rgb(255,117,24)', 'rgb(233,30,99)', 'rgb(76,175,80)', 'rgb(156,39,176)', 'rgb(0,150,136)']) {
    const acc = parseColor(p); for (const g of [...sig(p, def), ...sig(p)]) assert.ok(apart(parseColor(g), acc), `${g} apart from ${p}`);
  }
  assert.deepEqual(sig(undefined), [undefined, undefined, undefined, undefined], 'no accent read: the card’s own colors');
});

test('Home Assistant theme: a card-mod theme’s ha-card rules on the card’s own cards', () => {
  assert.equal(cardModCss(`ha-card {\n  background: rgba(20,20,30,.6);\n  backdrop-filter: blur(12px);\n  border: 1px solid #f60 !important;\n}\nha-card:hover { transform: scale(1.01) }\n.card-header { color: red }`),
    ':host([theme=home-assistant]) .card:not(.own){background:rgba(20,20,30,.6);backdrop-filter:blur(12px);border:1px solid #f60 !important}'
    + ':host([theme=home-assistant]) .card:not(.own):hover{transform:scale(1.01)}');
  assert.equal(cardModCss(':host { --ha-card-box-shadow: 0 0 20px #f60; --primary-color: red }'), ':host([theme=home-assistant]) .card:not(.own){box-shadow:0 0 20px #f60}');
  assert.equal(cardModCss('ha-card.type-entities { color: red }'), '', 'a rule for one kind of card: left out');
  assert.equal(cardModCss('ha-card { background: {{ states("sun.sun") }} }'), '', 'templates: left out');
  assert.equal(cardModCss('@media (max-width: 600px) { ha-card { border-radius: 0 } }'), '@media (max-width: 600px){:host([theme=home-assistant]) .card:not(.own){border-radius:0}}');
  assert.equal(cardModCss(''), '');
  // card-mod-card-yaml: the "." key's styles (the card itself); "$" (inside Home Assistant's card) left out
  assert.equal(cardModCss('.: |\n  ha-card {\n    border: 1px solid #5ef6ff;\n    box-shadow: 6px 6px 0 #c13bc9;\n  }\n"$": |\n  .card-content { color: red }'),
    ':host([theme=home-assistant]) .card:not(.own){border:1px solid #5ef6ff;box-shadow:6px 6px 0 #c13bc9}');
});

test('Date range picker: months and years to jump to', () => {
  const cur = { s: '2025-11-20', e: '2026-01-05' }, M = pickMonths(2026, cur, '2026-12-19', '2026-01-01');
  assert.equal(M.length, 12); assert.equal(M[0].d, '2026-01-01'); assert.ok(M[0].cur && M[0].sel); assert.ok(!M[1].sel);
  assert.ok(!M[11].future); assert.ok(pickMonths(2027, cur, '2026-12-19')[0].future);
  assert.ok(pickMonths(2025, cur, '2026-12-19')[10].sel && !pickMonths(2025, cur, '2026-12-19')[9].sel);
  const Y = pickYears(2026, cur, 2026);
  assert.deepEqual([Y[0].y, Y[11].y], [2015, 2026]); assert.ok(Y[11].cur && Y[11].sel && Y[10].sel && !Y[9].sel);
  assert.deepEqual([pickYears(2014, cur, 2026)[0].y, pickYears(2003, cur, 2026)[11].y], [2003, 2014]);
});
test('Date range picker: taps, the month drawn with the range', () => {
  // taps: start, end; a tap before the start starts again there; one after a full range starts a new one; not after today
  let c = pickDay(null, '2026-12-05', '2026-12-19'); assert.deepEqual(c, { s: '2026-12-05', e: null });
  c = pickDay(c, '2026-12-01', '2026-12-19'); assert.deepEqual(c, { s: '2026-12-01', e: null });
  c = pickDay(c, '2026-12-09', '2026-12-19'); assert.deepEqual(c, { s: '2026-12-01', e: '2026-12-09' });
  assert.deepEqual(pickDay(c, '2026-12-20', '2026-12-19'), c, 'after today: nothing');
  assert.deepEqual(pickDay(c, '2026-12-12', '2026-12-19'), { s: '2026-12-12', e: null });
  assert.deepEqual(pickedRange({ s: '2026-12-12', e: null }), { s: '2026-12-12', e: '2026-12-12' }, 'a start alone: that day');
  assert.equal(pickedRange({}), null);
  assert.equal(pickMonth({ s: '2026-11-03', e: '2026-12-09' }), '2026-12-01'); assert.equal(stepMonth('2026-12-01', 1), '2027-01-01'); assert.equal(stepMonth('2026-01-01', -1), '2025-12-01');
  // December 2026 from Saturday, the 1st – 9th picked (as in Home Assistant's picker)
  const W = pickGrid('2026-12-01', { s: '2026-12-01', e: '2026-12-09' }, '2026-12-19', 6);
  assert.deepEqual(W[0].map(x => x.n), [28, 29, 30, 1, 2, 3, 4]); assert.ok(W[0][0].out && !W[0][3].out);
  assert.deepEqual(W[0].map(x => x.cls), ['', '', '', 'start', 'in', 'in', 'in']);
  assert.deepEqual(W[1].map(x => x.cls), ['in', 'in', 'in', 'in', 'end', '', '']);
  assert.ok(W[3][0].today && W[3][1].future && !W[3][0].future);
  assert.equal(pickGrid('2026-12-01', { s: '2026-12-05', e: null }, '2026-12-19', 6)[1][0].cls, 'start end', 'one day: round');
});

test("Energy: every solar source is read (added up), or the card's own solar_energy", () => {
  const prefs = { energy_sources: [
    { type: 'grid', flow_from: [{ stat_energy_from: 'sensor.grid_in' }], flow_to: [{ stat_energy_to: 'sensor.grid_out' }] },
    { type: 'solar', stat_energy_from: 'sensor.pv1', stat_rate: 'sensor.pv1_w' }, { type: 'solar', stat_energy_from: 'sensor.pv2', stat_rate: 'sensor.pv2_w' },
    { type: 'solar', stat_energy_from: 'sensor.pv3' }, { type: 'solar', stat_energy_from: 'sensor.pv2' }, { type: 'battery', stat_energy_from: 'sensor.bat' }] };
  const S = energySources(prefs);
  assert.deepEqual([S.gridIn, S.gridOut], ['sensor.grid_in', 'sensor.grid_out']);
  assert.deepEqual(S.solar, ['sensor.pv1', 'sensor.pv2', 'sensor.pv3'], 'all solar sources, once each, no battery');
  assert.deepEqual(S.solarRates, ['sensor.pv1_w', 'sensor.pv2_w']);
  assert.deepEqual(energySources(prefs, { solar_energy: 'sensor.pv_total' }).solar, ['sensor.pv_total'], 'solar_energy wins');
  assert.deepEqual(energySources(prefs, { solar_energy: ['sensor.a', 'sensor.b'] }).solar, ['sensor.a', 'sensor.b']);
  { const F = energySources(null, {}, { gridIn: 'sensor.x', solar: 'sensor.s' }); assert.deepEqual([F.gridIn, F.gridOut, F.solar, F.solarRates, F.gridIns], ['sensor.x', null, ['sensor.s'], [], ['sensor.x']], "no Energy settings: the card's fallback"); }
  assert.deepEqual(energySources(null).solar, []);
  assert.deepEqual(sumSeries([[0, 1, null, null], [2, null, 3, null], [0, 0, 1, null]]), [2, 1, 4, null]);
  assert.deepEqual(sumSeries([]), []);
});

test('Energy: the data source switch (energy_settings); a card that names its own sensors stays on them', () => {
  assert.equal(energyMode({}), 'ha');
  assert.equal(energyMode(null), 'ha');
  assert.equal(energyMode({ current: 'sensor.a', exclude: ['sensor.b'], battery_level: 'sensor.c', devices: [{ entity: 'sensor.d', name: 'D' }] }), 'ha', 'what HA can\'t hold, and names for devices, keep HA');
  assert.equal(energyMode({ grid_power: 'sensor.g' }), 'fill', 'sensors named, switch not set: HA, with them in its place');
  assert.equal(energyMode({ grid_power: 'sensor.g', energy_settings: false }), 'own');
  { // fill: each sensor picked in the card in HA's place, the rest (solar, battery, gas…) from HA
    const P = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi', stat_cost: 'sensor.gi_cost' }], power: [{ stat_rate: 'sensor.grid_w' }] },
      { type: 'solar', stat_energy_from: 'sensor.pv', stat_rate: 'sensor.pv_w' }, { type: 'battery', stat_energy_from: 'sensor.bo', stat_energy_to: 'sensor.bi' }] };
    const F = energySources(P, { grid_power: 'sensor.mine_w', solar_energy: 'sensor.pv_total' });
    assert.deepEqual([F.mode, F.gridRate, F.gridIn, F.solar, F.solarRates, F.batOut, F.costIn], ['fill', 'sensor.mine_w', 'sensor.gi', ['sensor.pv_total'], ['sensor.pv_w'], ['sensor.bo'], ['sensor.gi_cost']]);
    const F2 = energySources(P, { grid_import: 'sensor.my_in', price: 0.25 });
    assert.deepEqual([F2.gridIns, F2.costIn, F2.price, F2.priced, F2.solar], [['sensor.my_in'], [], 0.25, true, ['sensor.pv']], 'a picked price replaces HA\'s costs');
  }
  assert.equal(energyMode({ solar_power: [] }), 'ha', 'an empty list is nothing picked');
  assert.equal(energyMode({ grid_power: 'sensor.g', energy_settings: true }), 'ha', 'the switch wins');
  assert.equal(energyMode({ energy_settings: false }), 'ha', 'off with no sensor picked: nothing to read, HA\'s Energy settings');
  assert.equal(energyMode({ energy_settings: false, grid_import: 'sensor.i' }), 'own');
  // strictly the picked sensors when off: nothing from HA's Energy settings
  const prefs = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'sensor.gi' }] }, { type: 'solar', stat_energy_from: 'sensor.pv' }] };
  const O = energySources(prefs, { energy_settings: false, grid_import: 'sensor.mine', price: 0.3 });
  assert.deepEqual([O.mode, O.gridIn, O.solar, O.priced, O.price], ['own', 'sensor.mine', [], true, 0.3]);
  // what shows: every part by default; stored only when off; the older solar_forecast: false
  assert.ok(Object.values(energyShow({})).every(Boolean) && energyShow({ show: { device_cost: false } }).device_cost === false);
  assert.deepEqual([energyShow({ show: { cost: false } }).cost, energyShow({ show: { cost: false } }).flow, energyShow({ solar_forecast: false }).forecast], [false, true, false]);
});

test('Energy: batteries, prices, gas, water and the solar forecast from Home Assistant\'s Energy settings', () => {
  const prefs = { energy_sources: [
    { type: 'grid', flow_from: [{ stat_energy_from: 'sensor.peak', stat_cost: 'sensor.peak_cost' }, { stat_energy_from: 'sensor.offpeak', number_energy_price: 0.2 }],
      flow_to: [{ stat_energy_to: 'sensor.out', entity_energy_price: 'sensor.feed_in' }], power: [{ stat_rate: 'sensor.grid_w' }] },
    { type: 'solar', stat_energy_from: 'sensor.pv', config_entry_solar_forecast: ['fc1', 'fc2'] }, { type: 'solar', stat_energy_from: 'sensor.pv2', config_entry_solar_forecast: ['fc2'] },
    { type: 'battery', stat_energy_from: 'sensor.bat_out', stat_energy_to: 'sensor.bat_in', stat_rate: 'sensor.bat_w' },
    { type: 'gas', stat_energy_from: 'sensor.gas', stat_cost: 'sensor.gas_cost' }, { type: 'water', stat_energy_from: 'sensor.water' }],
    device_consumption: [{ stat_consumption: 'sensor.fridge', included_in_stat: 'sensor.kitchen' }] };
  const info = { cost_sensors: { 'sensor.offpeak': 'sensor.offpeak_cost', 'sensor.out': 'sensor.out_compensation', 'sensor.water': 'sensor.water_cost' } };
  const S = energySources(prefs, {}, {}, info);
  assert.deepEqual(S.gridIns, ['sensor.peak', 'sensor.offpeak'], 'every tariff');
  assert.deepEqual([S.gridRate, S.batIn, S.batOut, S.batRates], ['sensor.grid_w', ['sensor.bat_in'], ['sensor.bat_out'], ['sensor.bat_w']]);
  assert.deepEqual([S.costIn, S.costOut, S.priced], [['sensor.peak_cost', 'sensor.offpeak_cost'], ['sensor.out_compensation'], true]);
  assert.deepEqual([S.gas, S.water], [[{ stat: 'sensor.gas', cost: 'sensor.gas_cost' }], [{ stat: 'sensor.water', cost: 'sensor.water_cost' }]]);
  assert.deepEqual(S.forecasts, ['fc1', 'fc2']);
  assert.equal(S.devices[0].included_in_stat, 'sensor.kitchen');
  // the newer form: the meters on the grid source itself
  const N = energySources({ energy_sources: [{ type: 'grid', stat_energy_from: 'sensor.a', stat_energy_to: 'sensor.b', stat_rate: 'sensor.w' }] });
  assert.deepEqual([N.gridIn, N.gridOut, N.gridRate, N.priced], ['sensor.a', 'sensor.b', 'sensor.w', false]);
});

test('energy: a device counts up to what the home used (an 11 kW car charger), its meter starting over does not', () => {
  assert.ok(11 <= devLimit(undefined, 1, 11.6), 'an 11 kW charger, one hour'); assert.ok(22 <= devLimit(undefined, 1, 23), 'a 22 kW charger');
  assert.ok(7.2 <= devLimit(undefined, 1, 7), 'meters that report a little apart');
  assert.ok(8 > devLimit(undefined, 1, 1), 'more than the whole home used: its meter started over'); assert.ok(1500 > devLimit(undefined, 1, 2000), 'never more than a home can draw'); assert.ok(30 <= devLimit(undefined, 1, 34), 'two chargers on one meter');
  assert.equal(devLimit(undefined, 1, 0.4), 5, 'up to 5 kWh an hour always counts'); assert.equal(devLimit(undefined, 1, 0), 25, 'no reading of the home'); assert.equal(devLimit(undefined, 1, undefined), 25);
  assert.equal(devLimit(undefined, 24, 30), 120, 'a day'); assert.equal(devLimit(3, 1, 20), 3, 'its own limit wins'); assert.equal(devLimit(3, 24, 20), 72);
});
test('energy: a home that draws more than 25 kWh in an hour counts, a meter starting over does not', () => {
  assert.ok(inMeter(31, 1) && inMeter(48, 1), 'a 22 kW charger and the heating; a full 200 A connection'); assert.ok(!inMeter(8432, 1), 'the whole reading at once'); assert.ok(!inMeter(0, 1) && !inMeter(-3, 1));
  assert.ok(inMeter(3.5, 5 / 60) && !inMeter(60, 5 / 60), 'a 5-minute row'); assert.equal(meterMax(24), 2400, 'a day');
});

test('Energy: the power split (battery charges from spare solar first), nested devices, gauges, low-carbon, compare', () => {
  assert.deepEqual(powerSplit(350, 3200, 0, 1400), { S: 1800, B: 0, I: 350, C: 1400, X: 0, home: 2150 });
  assert.deepEqual(powerSplit(-500, 2000), { S: 1500, B: 0, I: 0, C: 0, X: 500, home: 1500 }, 'no battery: as before');
  assert.equal(powerSplit(100, 0, 600, 0).home, 700, 'battery discharging into the home');
  // a fridge and a dishwasher on a metered kitchen circuit: under it, counted once
  const N = nestDevices([{ id: 'ac', t: 3.6 }, { id: 'fridge', parent: 'kitchen', t: 2 }, { id: 'kitchen', t: 6.2 }, { id: 'dish', parent: 'kitchen', t: 1.5 }, { id: 'lost', parent: 'nowhere', t: 1 }]);
  assert.deepEqual(N.list.map(x => `${x.id}:${x.depth}`), ['kitchen:0', 'fridge:1', 'dish:1', 'ac:0', 'lost:0']);
  assert.deepEqual(N.roots, ['kitchen', 'ac', 'lost']);
  assert.deepEqual(nestDevices([{ id: 'a', parent: 'b', t: 1 }, { id: 'b', parent: 'a', t: 2 }]).list.length, 2, 'a loop shows each once');
  assert.equal(ownPart(6.2, [2, 1.5]), 2.7);
  assert.deepEqual(gauges({ used: 10, gi: 2.9, go: 1, so: 8 }), { self: 71, solar: 88 });
  assert.deepEqual(gauges({ used: 0, gi: 0, go: 0, so: 0 }), { self: null, solar: null });
  assert.deepEqual(lowCarbon([1, 1], [50, null], 4), { low: 3, pct: 75 }, 'an hour without a reading takes the average');
  assert.equal(lowCarbon([1], [null], 1), null);
  assert.deepEqual(compareSum([1, 2, 3, 4], [2, 2, 2, 2], 1), { cur: 3, prev: 4, pct: -25 }, 'the same days only');
  assert.equal(costFromPrice({ 0: 2, 3600000: 1 }, { 0: 0.3 }, 0.1), 0.7);
  assert.equal(costFromPrice({ 0: 2 }, {}, null), null);
  // Month's start day: this month's, or last month's while it is still ahead; a short month starts on its last day
  const ms = (y, m, d, day) => { const r = monthStart(new Date(y, m, d, 12), day); return [r.getFullYear(), r.getMonth(), r.getDate(), r.getHours()]; };
  assert.deepEqual(ms(2026, 11, 21, 1), [2026, 11, 1, 0], 'the 1st (default)');
  assert.deepEqual(ms(2026, 11, 21, undefined), [2026, 11, 1, 0], 'not set: the 1st');
  assert.deepEqual(ms(2026, 11, 21, 15), [2026, 11, 15, 0], 'the 15th, passed this month');
  assert.deepEqual(ms(2026, 11, 15, 15), [2026, 11, 15, 0], 'on the day itself');
  assert.deepEqual(ms(2026, 11, 10, 15), [2026, 10, 15, 0], 'before the 15th: last month\'s');
  assert.deepEqual(ms(2027, 0, 5, 15), [2026, 11, 15, 0], 'across the new year');
  assert.deepEqual(ms(2026, 2, 10, 31), [2026, 1, 28, 0], '31 in February: its last day');
  assert.deepEqual(ms(2026, 3, 30, 31), [2026, 3, 30, 0], '31 in April: the 30th');
  assert.deepEqual(ms(2026, 4, 1, 99), [2026, 3, 30, 0], 'out of range: 31');
});

// today's power chart. A day's 5-minute rows from functions of the step; HA off 09:03–09:37: steps 109–114 count 0, the 115th all of it
const DAY0 = +new Date(2026, 11, 31), step = (h, m) => h * 12 + m / 5, dayRows = (n, k, f) => Array.from({ length: n }, (_, i) => ({ start: DAY0 + i * 3e5, [k]: f(i) })).filter(x => x[k] !== undefined);
const homeOf = d => d.grid.map((g, i) => (g == null ? null : powerSplit(g, d.solar[i], d.bo[i], d.bi[i]).home)), near = (a, b, e = 0.5) => Math.abs(a - b) <= e;
const OFF = [step(9, 5), step(9, 35)], outage = (each, lump) => i => (i >= OFF[0] && i < OFF[1] ? 0 : i === OFF[1] ? lump : each);
const kwhOf = a => a.reduce((x, y) => x + (y || 0), 0) / 12000;

test('Energy chart: no false peak after Home Assistant was off (energy meters only); the energy stays the same', () => {
  const S = energySources({ energy_sources: [{ type: 'grid', stat_energy_from: 'gi', stat_energy_to: 'go' }, { type: 'solar', stat_energy_from: 'pv' }] });
  assert.deepEqual(S.chart, { grid: [], solar: [], bat: [] });
  const n = step(12, 0), rows = { gi: dayRows(n, 'change', outage(0.125, 0.911)), go: dayRows(n, 'change', () => 0), pv: dayRows(n, 'change', outage(0.14, 1.02)) };
  const d = dayPower(rows, S, DAY0, n), H = homeOf(d);
  assert.ok(near(H[OFF[1]], 1931 * 12 / 7), 'the 23.17 kW step is now its average over the 35 minutes: 3.3 kW'); assert.ok(Math.max(...H) < 3400);
  assert.ok(H.slice(OFF[0], OFF[1] + 1).every(v => near(v, H[OFF[1]])), 'evenly');
  assert.ok(near(kwhOf(d.grid.slice(0, n)), rows.gi.reduce((a, r) => a + r.change, 0), 1e-6) && near(kwhOf(d.solar.slice(0, n)), rows.pv.reduce((a, r) => a + r.change, 0), 1e-6), 'the same kWh');
  assert.equal(d.grid[n], d.grid[n - 1], 'the step not compiled yet holds the last one'); assert.equal(d.grid[n + 1], null, 'the hours ahead are empty');
  // solar comes back 10 minutes after the grid; and right after the outage, before the next step is known
  rows.pv = dayRows(n, 'change', i => (i >= OFF[0] && i < OFF[1] + 2 ? 0 : i === OFF[1] + 2 ? 1.3 : 0.14));
  assert.ok(Math.max(...homeOf(dayPower(rows, S, DAY0, n))) < 3700, 'a meter that comes back later');
  const now = { gi: rows.gi.slice(0, OFF[1] + 1), go: rows.go.slice(0, OFF[1] + 1) }; assert.ok(Math.max(...homeOf(dayPower(now, S, DAY0, OFF[1] + 1))) < 1600, 'as soon as it is back');
});

test('Energy chart: gaps in the meters: missing rows, a power cut, coarse meters, a long outage, real peaks', () => {
  const at = (o, n = 12) => Array.from({ length: n }, (_, i) => (i in o ? o[i] : 0.1)), r = a => a.map(v => (v == null ? null : +v.toFixed(4)));
  assert.deepEqual(r(fillGaps([at({ 3: null, 4: null, 5: 0.6 }), at({})], 11)[0]).slice(2, 7), [0.1, 0.2, 0.2, 0.2, 0.1], 'one meter without rows: over that time');
  assert.deepEqual(r(fillGaps([at({ 3: 0, 4: 0, 5: 0.1 })], 11)[0]).slice(2, 7), [0.1, 0, 0, 0.1, 0.1], 'a power cut: nothing was used');
  assert.deepEqual(r(fillGaps([[0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0]], 11)[0]).slice(1), [0.125, 0.125, 0.125, 0.125, ...new Array(5).fill(0.1), 0, 0], 'a meter that counts in steps of 0.5 kWh');
  assert.deepEqual(r(fillGaps([at({ 3: 0, 4: 0, 5: 0.6 }), at({})], 11)[0]), at({ 3: 0, 4: 0, 5: 0.6 }), 'another meter counted: exporting, then an oven');
  assert.deepEqual(r(fillGaps([at({ 5: 0.9 })], 11)[0]), at({ 5: 0.9 }), 'a real peak stays');
  const long = fillGaps([Array.from({ length: 100 }, (_, i) => (i < 20 || i > 60 ? 0.3 : i < 60 ? 0 : 12.3))], 99)[0]; assert.ok(near(long[40], 0.3, 1e-9), 'more than one step can hold (12.3 kWh), over 3.4 hours');
  assert.equal(fillGaps([at({ 5: 9000 })], 11)[0][5], 0, 'a meter that started over'); assert.equal(fillGaps([at({ 3: 0, 4: 0, 5: 9000 })], 11)[0][5], 0);
});

test('Energy chart: drawn from the power sensors of HA\'s Energy settings: the signs, solar at night, home use, no peak', () => {
  const src = (g, s = 'pv_w', b) => energySources({ energy_sources: [{ type: 'grid', stat_energy_from: 'gi', stat_energy_to: 'go', stat_rate: g }, { type: 'solar', stat_energy_from: 'pv', stat_rate: s }, ...(b ? [{ type: 'battery', stat_energy_from: 'bo', stat_energy_to: 'bi', stat_rate: b }] : [])] });
  const n = step(14, 0), S = src('grid_w', 'pv_w', 'bat_w');
  assert.deepEqual(S.chart, { grid: ['grid_w'], solar: ['pv_w'], bat: ['bat_w'] });
  const rows = { gi: dayRows(n, 'change', outage(0.125, 0.911)), go: dayRows(n, 'change', () => 0), pv: dayRows(n, 'change', outage(0.14, 1.02)),
    grid_w: dayRows(n, 'mean', i => (i < 72 ? 400 : i >= 150 ? -800 : 1500)), pv_w: dayRows(n, 'mean', i => (i < 72 ? -9 : 1700)), bat_w: dayRows(n, 'mean', i => (i < 72 ? 300 : -200)) };
  const d = dayPower(rows, S, DAY0, n), H = homeOf(d);
  assert.deepEqual([d.solar[10], d.solar[100]], [0, 1700], '−9 W at night is 0'); assert.deepEqual([d.grid[10], d.grid[160]], [400, -800], '+ import, − export');
  assert.deepEqual([d.bo[10], d.bi[10], d.bo[100], d.bi[100]], [300, 0, 0, 200], '+ discharging, − charging');
  assert.deepEqual([H[10], H[100], H[160]], [700, 3000, 700], 'solar + import − export + out of the battery − into it'); assert.equal(Math.max(...H), 3000, 'no false peak');
  // no reading during the outage: from the energy meters, spread
  const gone = i => i >= OFF[0] && i <= OFF[1]; rows.grid_w = rows.grid_w.filter((_, i) => !gone(i)); rows.pv_w = rows.pv_w.filter((_, i) => !gone(i));
  assert.ok(near(dayPower(rows, S, DAY0, n).grid[112], 911 * 12 / 7), 'a power sensor without readings: its meter');
  // only some have a power sensor: each from what it has
  assert.deepEqual(src('grid_w', null).chart, { grid: ['grid_w'], solar: [], bat: [] });
  assert.ok(near(dayPower(rows, src('grid_w', null), DAY0, n).solar[100], 1680), 'solar from its meter');
  assert.deepEqual(energySources({ energy_sources: [{ type: 'solar', stat_energy_from: 'a', stat_rate: 'a_w' }, { type: 'solar', stat_energy_from: 'b' }] }).chart.solar, [], 'one of two solar sources: the meters');
  // a sensor that only reads the import: the export would be lost
  const X = { gi: dayRows(n, 'change', () => 0), go: dayRows(n, 'change', () => 0.05), grid_w: dayRows(n, 'mean', () => 0), pv: dayRows(n, 'change', () => 0.1) };
  assert.ok(near(dayPower(X, src('grid_w', null), DAY0, n).grid[100], -600), 'the export from its meter');
  // power sensors alone (no energy meter), and nothing at all
  const P = dayPower({ g: dayRows(n, 'mean', () => 250) }, energySources({ energy_sources: [{ type: 'grid', stat_rate: 'g' }] }), DAY0, n); assert.deepEqual([P.grid[5], P.solar[5]], [250, 0]);
  assert.ok(dayPower({}, S, DAY0, n).grid.every(v => v == null));
  assert.deepEqual(['W', 'kW', 'MW', undefined].map(wattsPer), [1, 1000, 1e6, 1]);
});

test('Energy chart: which power sensors with sensors picked in the card', () => {
  const P = { energy_sources: [{ type: 'grid', flow_from: [{ stat_energy_from: 'gi' }], flow_to: [], power: [{ stat_rate: 'g1' }, { stat_rate: 'g2' }] }, { type: 'solar', stat_energy_from: 'pv', stat_rate: 'pv_w' }] };
  assert.deepEqual(energySources(P).chart, { grid: ['g1', 'g2'], solar: ['pv_w'], bat: [] }, 'the older form, two of them');
  assert.deepEqual(energySources(P, { grid_power: 'mine' }).chart, { grid: ['mine'], solar: ['pv_w'], bat: [] });
  assert.deepEqual(energySources(P, { solar_energy: 'mine_kwh' }).chart, { grid: ['g1', 'g2'], solar: [], bat: [] }, 'an energy meter picked: that meter');
  assert.deepEqual(energySources(P, { energy_settings: false, grid_import: 'i', solar_power: 'a_w', solar_energy: ['a', 'b'] }).chart, { grid: [], solar: [], bat: [] }, 'fewer power sensors than meters');
  assert.deepEqual(energySources(P, { energy_settings: false, grid_power: 'w', solar_power: ['a_w', 'b_w'] }).chart, { grid: ['w'], solar: ['a_w', 'b_w'], bat: [] });
});

test('Energy: the solar forecasts of HA\'s Energy settings added up; the battery level found on its device', () => {
  const now = new Date(2026, 11, 21, 12, 30), h = (d, hr) => new Date(2026, 11, d, hr).toISOString();
  const fc = { a: { wh_hours: { [h(21, 9)]: 1000, [h(21, 12)]: 3000, [h(21, 15)]: 2000, [h(22, 12)]: 5000 } }, b: { wh_hours: { [h(21, 12)]: 1000 } }, c: { wh_hours: { [h(21, 13)]: 9999 } } };
  const F = forecastSum(fc, ['a', 'b'], now);
  assert.deepEqual([F.today, F.tomorrow, F.remaining, F.peak.getHours()], [7, 5, 4, 12]);
  assert.equal(forecastSum(fc, [], now), null);
  const hass = { entities: { 'sensor.bat_w': { device_id: 'D' }, 'sensor.soc': { device_id: 'D' }, 'sensor.other': { device_id: 'X' } },
    states: { 'sensor.soc': { state: '82', attributes: { device_class: 'battery' } }, 'sensor.other': { state: '5', attributes: { device_class: 'battery' } } } };
  assert.equal(findBatteryLevel(hass, ['sensor.nope', 'sensor.bat_w']), 'sensor.soc');
  assert.equal(findBatteryLevel(hass, []), null);
});

test("Energy: the power chart's hidden legend items are kept as text", () => {
  const h = spkHideRead('home,export,nonsense');
  assert.deepEqual([...h].sort(), ['export', 'home']);
  assert.equal(spkHideWrite(h), 'export,home');
  assert.equal(spkHideWrite(new Set()), null, 'nothing hidden: nothing kept');
  assert.equal(spkHideRead(null).size, 0);
});

test('appliances: when one runs, and when its door is open', () => {
  const S = (state, unit, device_class) => ({ state: String(state), attributes: { unit_of_measurement: unit, device_class } });
  for (const [id, s, want] of [['switch.a', S('on'), true], ['switch.a', S('off'), false], ['sensor.a', S('Run'), true], ['sensor.a', S('In use'), true], ['sensor.a', S('ready'), false], ['sensor.a', S('unavailable'), false],
    ['sensor.w', S(900, 'W'), true], ['sensor.w', S(2, 'W'), false], ['sensor.w', S(1.2, 'kW'), true], ['sensor.w', S(12), true], ['sensor.e', S(320, 'kWh'), false], ['sensor.t', S(180, '°C'), false], ['sensor.m', S(3, 'min'), true], ['sensor.m', S(0, 'min'), false],
    ['water_heater.k', S('eco'), true], ['water_heater.k', S('off'), false], ['switch.gone', undefined, false]]) assert.equal(runs(id, s), want, `${id} ${s?.state} ${s?.attributes.unit_of_measurement || ''}`);
  assert.equal(doorOpen('binary_sensor.d', S('on', undefined, 'door')), true);
  assert.equal(doorOpen('binary_sensor.d', S('off', undefined, 'door')), false);
  assert.equal(doorOpen('binary_sensor.p', S('on', undefined, 'problem')), false);
  assert.equal(doorOpen('switch.d', S('on')), false);
});

// device cards (devcard.js): each brand's devices as its integration gives them (brands.mjs)
{
  const now = Date.parse('2026-12-24T10:00:00Z'), H = brands(now), all = appliancesIn(H), by = Object.fromEntries(all.map(a => [a.device, a])), rd = d => readDevice(H, by[d], now);
  const ends = (x, s) => assert.ok(String(x).endsWith(s), `${x} ends with ${s}`), tail = l => l.map(x => (x.id || x).split('.')[1]);
  test('device cards: every brand is recognised, by its keys or its name; a plug, a contact sensor, an AC… are not appliances', () => {
    assert.deepEqual(Object.fromEntries(all.map(a => [a.device, a.kind])), { sam_fridge: 'fridge', sam_washer: 'washer', bosch_dw: 'dishwasher', siemens_coffee: 'coffee', lg_dryer: 'dryer', miele_oven: 'oven', miele_fridge: 'fridge', miele_hood: 'hood', aeg_oven: 'oven', whirl_washer: 'washer',
      cosori: 'airfryer', marzocco: 'coffee', tuya_kettle: 'kettle', midea_dw: 'dishwasher', matter_dw: 'dishwasher', lgw: 'washer', xiaomi_cn_123_maf65: 'airfryer', xiaomi_kettle: 'kettle', ge_dw: 'dishwasher', roomba: 'vacuum', purifier: 'purifier', dehum: 'dehumidifier', intelli: 'fireplace', proflame: 'fireplace', electric: 'fireplace', pellet: 'fireplace' });
    for (const d of ['plug_fire', 'boiler', 'vent', 'plug_kettle', 'door_fridge', 'thermo', 'ac_unit', 'ceiling_fan', 'charger']) assert.equal(by[d], undefined, d);
    for (const [n, k] of [['U6 Long Range', null], ['Placas solares', null], ['Neighbourhood', null], ['Range Rover Evoque', null], ['Coven lamp', null], ['ثلاجة المطبخ', 'fridge'], ['غسالة الصحون', 'dishwasher'], ['غسالة', 'washer'], ['غلاية الماء', 'kettle'], ['Lave-vaisselle', 'dishwasher'], ['Sèche-linge', 'dryer'], ['Kühlschrank', 'fridge'], ['RC90V9 (DRYER)', 'dryer'], ['Air Fryer 5L', 'airfryer'], ['Dehumidifier', 'dehumidifier'], ['Living room fireplace', 'fireplace'], ['Cheminée du salon', 'fireplace'], ['Pellet stove', 'fireplace'], ['Gas stove', 'oven']]) assert.equal(nameKind(n), k, n);
  });
  test('device cards: what each is doing, the program, the time left in any unit, how far it is', () => {
    const w = {}; for (const a of all) { const d = rd(a.device); w[a.device] = [d.stage, d.left, d.progress]; }
    assert.deepEqual(w, { sam_fridge: [null, null, null], sam_washer: ['run', 42, null], bosch_dw: ['run', 85, 34], siemens_coffee: ['idle', null, null], lg_dryer: ['run', 12, 90], miele_oven: ['run', 25, 17], miele_fridge: [null, null, null], miele_hood: ['on', null, null], aeg_oven: ['run', 25, 38], whirl_washer: ['done', null, 100],
      cosori: ['run', 9, 40], marzocco: ['on', null, null], tuya_kettle: ['on', null, null], midea_dw: ['run', 18, null], matter_dw: ['pause', 30, null], lgw: ['run', 8, 90], xiaomi_cn_123_maf65: ['run', 11, null], xiaomi_kettle: ['run', null, null], ge_dw: ['run', 72, null], roomba: ['run', null, null], purifier: ['on', null, null], dehum: ['on', null, null], intelli: ['run', 45, null], proflame: ['run', null, null], electric: ['run', null, null], pellet: ['run', null, null] });
    ends(rd('sam_washer').phase, 'etat_du_travail'); ends(rd('bosch_dw').program.id, 'aktives_programm'); assert.equal(rd('lgw').program.text, 'Cotton'); assert.equal(rd('lgw').word.text, 'Spinning'); ends(rd('ge_dw').program.id, 'cycle_name');
    assert.equal(rd('matter_dw').end, null, 'paused: no end time'); assert.equal(rd('bosch_dw').end, now + 85 * 6e4);
    for (const [v, u, m] of [[90, 's', 1.5], [1.5, 'h', 90], [12, 'min', 12], ['1:05', '', 65], ['0:42:30', '', 42.5], ['unavailable', 'min', null], ['-', '', null]]) assert.equal(toMinutes({ state: String(v), attributes: { unit_of_measurement: u } }), m, `${v} ${u}`);
  });
  test('device cards: temperatures by compartment, doors, warnings, start / pause / stop, options and care', () => {
    const f = rd('sam_fridge'); assert.deepEqual(f.temps.map(z => z.zone), ['fridge', 'freezer']); ends(f.temps[1].cur, 'freezer_temperature'); assert.ok(f.temps[1].set.startsWith('number.')); assert.deepEqual(f.doors.map(d => d.open), [false, true]);
    assert.deepEqual(tail(f.options), ['sam_fridge_power_cool', 'sam_fridge_power_freeze', 'sam_fridge_ice_maker', 'sam_fridge_sabbath_mode']); assert.deepEqual(tail(f.care), ['sam_fridge_water_filter_usage']); assert.deepEqual(tail(f.usage), ['sam_fridge_power', 'sam_fridge_energy']); assert.deepEqual(f.alerts, []);
    const m = rd('miele_fridge'); assert.ok(m.temps.every(z => z.set.startsWith('climate.') && z.own === z.set)); assert.equal(m.word, null);
    const b = rd('bosch_dw'); ends(b.ctl.pause.id, 'programm_pausieren'); ends(b.ctl.stop.id, 'programm_stoppen'); assert.equal(b.ctl.start, undefined); assert.deepEqual(b.alerts, [{ id: 'sensor.bosch_dw_salzmangel', level: 'warn' }]); assert.equal(b.doors[0].open, false); assert.equal(b.remoteOff, false);
    const w = rd('sam_washer'); assert.deepEqual([w.ctl.pause.opt, w.ctl.stop.opt], ['pause', 'stop']); assert.ok(!w.options.some(id => id.includes('operating_state')), 'the select that starts and stops it is not an option too'); assert.equal(w.remoteOff, true);
    const x = rd('matter_dw'); ends(x.ctl.resume.id, 'resume'); assert.equal(x.ctl.pause, undefined);
    for (const [d, z] of [['siemens_coffee', 'bean_container_empty'], ['marzocco', 'water_tank'], ['midea_dw', 'rinse_aid'], ['purifier', 'filter_life_remaining'], ['dehum', 'tank']]) assert.deepEqual(rd(d).alerts.map(a => a.id.endsWith(z)), [true], d);
    // every entity of a device is on its card once, or is what the picture and the buttons show
    for (const a of all) { const r = rd(a.device), l = [...r.options, ...r.buttons, ...r.usage, ...r.care, ...r.more, ...r.alerts.map(q => q.id)]; assert.equal(new Set(l).size, l.length, a.device); }
    const off = { ...H, states: Object.fromEntries(Object.entries(H.states).map(([k, s]) => [k, k.includes('bosch_dw') ? { ...s, state: 'unavailable' } : s])) }, o = readDevice(off, by.bosch_dw, now);
    assert.equal(o.offline, true); assert.deepEqual([o.stage, o.alerts.length, o.options.length], [null, 0, 0]); assert.equal(kindOf(off, 'bosch_dw', by.bosch_dw.ids), 'dishwasher', 'still recognised while it is offline');
  });
  test('device cards: two ovens or two baskets, compartments that share a key, states that are numbers, and look-alikes', () => {
    const M = moreBrands(now), list = appliancesIn(M), of = Object.fromEntries(list.map(a => [a.device, a])), rm = d => readDevice(M, of[d], now), Z = (d, f = z => z.zone) => rm(d).temps.map(f), val = id => id && M.states[id].state;
    assert.deepEqual(Object.fromEntries(list.map(a => [a.device, a.kind])), { aeg_double: 'oven', whirl_double: 'oven', dual_fryer: 'airfryer', sam_range: 'oven', miele_probe: 'oven', matter_fridge: 'fridge', lg_fridge: 'fridge', lg_kimchi: 'fridge', miele_freezer: 'freezer', miele_combi: 'fridge', tuya_kettle2: 'kettle', tuya_dehum: 'dehumidifier', rock: 'vacuum', ge_washer: 'washer', ge_range: 'oven', hon_wm: 'washer', hon_dw: 'dishwasher' }, 'not the car with washer fluid, nor the thermostat that dries');
    // the busy part speaks for the appliance, with its own time and buttons
    const a = rm('aeg_double'); assert.deepEqual([a.stage, a.left], ['run', 20]); ends(a.word.id, 'bottom_state'); ends(a.program.id, 'bottom_program'); ends(a.ctl.stop.id, 'bottom_stop'); assert.deepEqual(Z('aeg_double'), ['top_zone', 'bottom_zone']); assert.equal(val(a.lead.cur), '205', 'not the food probe, not the other oven'); assert.ok(tail(a.more).includes('aeg_double_upper_state'));
    const q = rm('whirl_double'); ends(q.word.id, 'upper_state'); assert.deepEqual(Z('whirl_double', z => !!z.cur && !!z.set), [true, true]);
    const f = rm('dual_fryer'); assert.deepEqual([f.stage, f.left], ['run', 7]); ends(f.ctl.pause.id, 'basket_2_pause'); assert.deepEqual(Z('dual_fryer', z => [z.zone, val(z.cur)]), [['zone_1', '100'], ['zone_2', '200']]); assert.equal(val(f.lead.cur), '200');
    const g = rm('ge_range'); assert.deepEqual([g.stage, g.left, val(g.lead.cur)], ['run', 30, '350']);
    assert.deepEqual(Z('sam_range', z => [z.zone, val(z.cur)]), [['', '200'], ['zone_2', '79']]); assert.deepEqual(Z('miele_probe', z => val(z.cur)), ['190']);
    // fridges
    assert.deepEqual(Z('matter_fridge', z => [z.zone, val(z.set)]), [['fridge', '4'], ['freezer', '-18']]); assert.deepEqual(Z('lg_fridge', z => [z.zone, val(z.set)]), [['fridge', '37'], ['freezer', '0']]); assert.deepEqual(Z('lg_kimchi'), ['top_zone', 'middle_zone']);
    assert.deepEqual(Z('miele_combi'), ['fridge', 'freezer'], 'each compartment once'); assert.deepEqual(Z('miele_freezer'), ['freezer']);
    const w = {}; for (const d of ['ge_washer', 'hon_wm', 'hon_dw', 'rock', 'tuya_dehum', 'tuya_kettle2']) { const x = rm(d); w[d] = [x.stage, x.left]; }
    assert.deepEqual(w, { ge_washer: ['run', 24], hon_wm: ['run', 31], hon_dw: ['done', null], rock: ['run', null], tuya_dehum: ['off', null], tuya_kettle2: ['off', null] });
    ends(rm('ge_washer').phase, 'sub_cycle'); ends(rm('rock').word.id, 'status'); assert.deepEqual([runs('sensor.hon_wm_mode', M.states['sensor.hon_wm_mode']), runs('sensor.hon_dw_mode', M.states['sensor.hon_dw_mode'])], [true, false], 'in 3D too');
    for (const x of list) { const r = rm(x.device), l = [...r.options, ...r.buttons, ...r.usage, ...r.care, ...r.more, ...r.alerts.map(y => y.id)]; assert.equal(new Set(l).size, l.length, x.device); }
  });
  test('device cards: a piece shows its device; on a smart plug, the plug and what it uses; another room’s things are left out', () => {
    const P = (t, ...ids) => pieceDevice(H, t, ids);
    assert.deepEqual([P('fridge', 'binary_sensor.sam_fridge_fridge_door').device, P('fridge', 'binary_sensor.sam_fridge_fridge_door').ids.length], ['sam_fridge', by.sam_fridge.ids.length]);
    const k = P('kettle', 'switch.plug_kettle'); assert.equal(k.device, null); assert.equal(k.kind, 'kettle'); assert.deepEqual(k.ids.sort(), ['sensor.plug_kettle_energy', 'sensor.plug_kettle_power', 'switch.plug_kettle']); assert.equal(readDevice(H, k, now).stage, 'run');
    const lo = { ...H, states: { ...H.states, 'sensor.plug_kettle_power': { ...H.states['sensor.plug_kettle_power'], state: '0.4' } } }; assert.equal(readDevice(lo, k, now).stage, 'idle', 'a plug left on, nothing drawn');
    assert.deepEqual(P('fridge', 'binary_sensor.door_fridge_opening').ids, ['binary_sensor.door_fridge_opening']); assert.equal(P('marker', 'vacuum.roomba').kind, 'vacuum'); assert.equal(P('fridge', 'sensor.gone').ids.length, 0);
    assert.deepEqual(pieceLinks(H, by.sam_fridge), ['binary_sensor.sam_fridge_fridge_door', 'binary_sensor.sam_fridge_freezer_door']); assert.deepEqual(pieceLinks(H, by.bosch_dw), ['sensor.bosch_dw_betriebszustand', 'sensor.bosch_dw_tur']);
  });
  test('fireplaces: every setting gets its place, for each brand, and nothing is on the card twice', () => {
    const roles = d => Object.fromEntries(Object.entries(rd(d).F.R).filter(x => x[1]).map(([k, e]) => [k, e.id.replace(`.${d}_`, '.').replace(`.${d}`, '')]));
    assert.deepEqual(roles('intelli'), { pilot: 'switch.pilot_light', fan: 'fan.fan', light: 'light.lights', height: 'number.flame_control', heightS: 'sensor.flame_height', lit: 'binary_sensor.flame', power: 'switch.flame', climate: 'climate', timer: 'sensor.timer_end' });
    assert.deepEqual(roles('proflame'), { front: 'switch.front_burner', fan: 'number.fan', lightLevel: 'number.light', height: 'number.flame', power: 'switch.power' });
    assert.deepEqual(roles('electric'), { emberLight: 'light.medienlicht', color: 'select.flammenfarbe', speed: 'number.geschwindigkeit', brightness: 'select.helligkeit', light: 'light.oberlicht', power: 'switch.power' });
    assert.deepEqual(roles('pellet'), { fan: 'number.fan_speed', height: 'number.power_level', status: 'sensor.stove_status', climate: 'climate' });
    assert.deepEqual(rd('intelli').alerts, [{ id: 'binary_sensor.intelli_fan_error', level: 'bad' }]); assert.deepEqual(rd('pellet').alerts, [{ id: 'sensor.pellet_alert', level: 'bad' }]);
    assert.deepEqual(rd('proflame').options, ['switch.proflame_aux']); assert.deepEqual(rd('electric').options, ['switch.electric_signalton']); assert.equal(rd('intelli').word.text, 'Burning'); assert.equal(rd('pellet').word.text, 'Lighting up');
    assert.deepEqual(rd('pellet').temps.map(z => z.set), ['climate.pellet']); assert.ok(rd('pellet').more.includes('sensor.pellet_combustion_chamber_temperature'));
    assert.deepEqual(pieceLinks(H, by.intelli), ['switch.intelli_flame']); assert.equal(pieceDevice(H, 'fireplace', ['light.intelli_lights']).ids.length, by.intelli.ids.length, 'any of its entities brings the whole device');
    const k = pieceDevice(H, 'fireplace', ['switch.plug_fire']); assert.deepEqual([k.kind, k.device, k.ids.length], ['fireplace', null, 2]); assert.equal(readDevice(H, k, now).stage, 'run', 'a fireplace on a smart plug');
  });
  test('fireplaces: the flame, its colors, embers, light, fan, front burner and pilot follow the settings', () => {
    const at = (d, over = {}) => fireState(fireList({ ...H, states: { ...H.states, ...Object.fromEntries(Object.entries(over).map(([id, v]) => [id, { ...H.states[id], ...(typeof v === 'object' ? { ...v, attributes: { ...H.states[id].attributes, ...v.attributes } } : { state: String(v) }) }])) } }, by[d].ids), now), near = (a, b) => assert.ok(Math.abs(a - b) < 0.02, `${a} ≈ ${b}`);
    const g = at('intelli'); assert.deepEqual([g.on, g.h, g.fan, g.front, g.pilot, g.light.on, g.colors], [true, 0.5, 0.5, true, true, true, []]); near(g.light.level, 0.667); assert.equal(g.end, now + 45 * 6e4);
    assert.equal(at('intelli', { 'number.intelli_flame_control': 5 }).h, 1); assert.equal(at('intelli', { 'number.intelli_flame_control': 1 }).h, 0);
    const o = at('intelli', { 'binary_sensor.intelli_flame': 'off', 'switch.intelli_flame': 'off' }); assert.deepEqual([o.on, o.ember.on, o.light.on, o.pilot], [false, false, true, true], 'out: its light and pilot stay as they are');
    const p = at('proflame'); assert.deepEqual([p.on, p.h, p.front, p.light.on], [true, 1, false, false]); near(p.fan, 0.2); assert.equal(at('proflame', { 'number.proflame_flame': 0 }).on, false, 'flame 0: only the pilot burns');
    const e = at('electric'); assert.deepEqual([e.on, e.speed, e.colors, e.ember.color, e.ember.on, e.light.on], [true, 1, ['#ffc933', '#2f74ff'], '#ff00ff', true, false]); near(e.ember.level, 0.5); near(e.bright, 0.35);
    assert.equal(at('electric', { 'select.electric_helligkeit': 'high' }).bright, 1); assert.equal(at('electric', { 'select.electric_flammenfarbe': 'all' }).colors.length, 5); assert.equal(at('electric', { 'switch.electric_power': 'off' }).ember.on, true, 'an ember light has a switch of its own');
    const s = at('pellet'); assert.deepEqual([s.on, s.phase, s.h], [true, 'lighting', 0.5]); assert.equal(at('pellet', { 'sensor.pellet_stove_status': 'cooling' }).on, false); assert.equal(at('pellet', { 'sensor.pellet_stove_status': 'burning' }).h, 1);
    const gone = at('proflame', Object.fromEntries(by.proflame.ids.map(id => [id, 'unavailable']))); assert.deepEqual([gone.offline, gone.on, gone.light.on], [true, false, false]);
    // a colour light put in a fireplace is its flame
    const L = fireState([{ id: 'light.x', d: 'light', k: 'x', st: { state: 'on', attributes: { brightness: 255, rgb_color: [0, 80, 255], color_mode: 'rgb' } } }], now); assert.deepEqual([L.on, L.colors, L.ember.color, L.light.own], [true, ['#0050ff'], '#0050ff', false]);
    assert.deepEqual([fireColors('Orange & Blue'), fireColors('light_blue').length, fireColors('3'), fireColors('yellowblue')], [['#ff8a24', '#2f74ff'], 1, [], ['#ffc933', '#2f74ff']]); assert.deepEqual([plainFire(true).on, plainFire(false).on], [true, false]);
    // the card's picture: taller flames, no front row without the front burner, the pilot when it is out
    const svg = (st, f) => fireArt(st, f), n = x => (x.match(/class="fl"/g) || []).length; assert.ok(n(svg(p)) < n(svg({ ...p, front: true }))); assert.equal(n(svg(o)), 0); assert.ok(/class="pil"/.test(svg(o))); for (const f of [null, { style: 'linear' }, { style: 'stove', color: 0xff0000, fuel: 'stones' }]) for (const st of [g, o, e, p, s, L, gone]) assert.ok(!/NaN|undefined/.test(svg(st, f)));
  });
  test('fireplaces: a room’s climate is not its fireplace’s, but its thermometer reads the room', () => {
    const h = { ...H, areas: { den: { area_id: 'den', name: 'Den' } }, floors: {} }, k = discoverRoom(registry(h), 'den'); assert.deepEqual([k.climate, k.fan, k.lights], ['climate.vent', null, []]); assert.equal(k.temp, 'sensor.intelli_temperature'); assert.equal(k.appliances.length, 4);
    const m = buildModel({ house: { rooms: [{ name: 'Den', rects: [[0, 0, 5, 4]], furniture: [{ type: 'fireplace', x: 2, z: 0.3, entity: 'light.intelli_lights', top: '#112233' }] }] } }, h).furniture[0]; assert.equal(m.top, 0x112233); assert.deepEqual(m.entities, ['light.intelli_lights']);
  });
  test('device cards: an appliance’s own readings are not the room’s; a piece follows the only device of its kind', () => {
    const h = { ...H, areas: { kitchen: { area_id: 'kitchen', name: 'Kitchen' }, laundry: { area_id: 'laundry', name: 'Laundry' }, living: { area_id: 'living', name: 'Living' } }, floors: {} };
    const R = registry(h), k = discoverRoom(R, 'kitchen');
    assert.deepEqual([k.temp, k.hum, k.climate, k.fan], ['sensor.thermo_temperature', 'sensor.thermo_humidity', 'climate.ac_unit', null]); assert.deepEqual(k.doors, ['binary_sensor.door_fridge_opening']); assert.deepEqual(k.plugs.map(p => p.id), ['switch.plug_kettle']); assert.deepEqual(k.lights, ['light.miele_hood_licht']); assert.deepEqual(k.entities, []);
    const l = discoverRoom(R, 'living'); assert.equal(l.temp, 'sensor.purifier_temperature', 'a purifier reads the room'); assert.equal(l.fan, 'fan.ceiling_fan'); assert.deepEqual([l.entities, l.plugs.map(p => p.id)], [[], ['switch.charger_charge']]);
    const cfg = (room = {}, c = {}) => ({ ...c, house: { rooms: [{ name: 'Laundry', area: 'laundry', rects: [[0, 0, 4, 4]], furniture: [{ type: 'dryer', x: 1, z: 1 }, { type: 'washer', x: 2, z: 1 }], ...room }] } });
    const m = buildModel(cfg(), h), [dr, wa] = m.furniture; assert.deepEqual(dr.entities, ['sensor.lg_dryer_current_status']); assert.deepEqual(wa.entities, [], 'three washing machines here: none is guessed'); assert.equal(m.rooms[0].appliances.length, 5); assert.equal(m.deviceCards, true);
    assert.ok(!m.E.acs.some(a => /miele/.test(a.id)), 'a freezer is no air conditioner'); assert.deepEqual(buildModel(cfg({ appliances: false }), h).rooms[0].appliances, []);
    const ex = l => buildModel(cfg({ exclude_appliances: l }), h), n = ex(['lg_dryer']); assert.equal(n.rooms[0].appliances.length, 4); assert.ok(!n.rooms[0].appliances.some(a => a.device === 'lg_dryer')); assert.deepEqual(n.furniture[0].entities, [], 'a piece does not follow a removed appliance');
    assert.equal(ex(H.devices.lg_dryer.name).rooms[0].appliances.length, 4, 'by name'); assert.equal(ex(['gone']).rooms[0].appliances.length, 5);
    const two = buildModel(cfg({ furniture: [{ type: 'dryer', x: 1, z: 1 }, { type: 'dryer', x: 3, z: 1 }] }), h); assert.ok(two.furniture.every(f => !f.entities.length), 'two dryers drawn, one found: neither is guessed');
    const own = buildModel(cfg({ furniture: [{ type: 'dryer', x: 1, z: 1, entity: 'switch.mine' }] }), h); assert.deepEqual(own.furniture[0].entities, ['switch.mine']);
    const off = buildModel(cfg({}, { device_cards: false }), h); assert.equal(off.deviceCards, false); assert.deepEqual(off.furniture[0].entities, []); assert.deepEqual(off.rooms[0].appliances, []);
  });
  test('appliances: the brands’ own status words, a door sensor that says open', () => {
    const S = (state, a = {}) => ({ state, attributes: a });
    for (const [w, want] of [['running_maincycle', true], ['cycle_rinsing', true], ['cooking_in_progress', true], ['preheating', true], ['autocleaning', true], ['main-wash', true], ['end_of_cycle', false], ['standby', false], ['power_off', false], ['delayedstart', false], ['complete', false]]) assert.equal(runs('sensor.s', S(w)), want, w);
    assert.equal(runs('sensor.w', S('on', { run_state: 'Standby' })), false); assert.equal(runs('sensor.w', S('on', { run_state: 'Rinsing' })), true); assert.equal(runs('select.p', S('wash')), false, 'a program picked is not running');
    assert.equal(doorOpen('sensor.d', S('open')), true); assert.equal(doorOpen('sensor.d', S('locked')), false);
  });
}

test('appliances: sizes turn with the front, a style has its own, low walls keep tall ones low', () => {
  assert.deepEqual(applianceBox({ type: 'cooktop', facing: 's' }), [0.6, 0.52]);
  assert.deepEqual(applianceBox({ type: 'cooktop', facing: 'e' }), [0.52, 0.6]);
  assert.deepEqual(applianceBox({ type: 'freezer', style: 'chest' }), [1, 0.65]);
  assert.deepEqual(applianceBox({ type: 'fridge', w: 0.8, d: 0.6, facing: 'e' }), [0.8, 0.6]);
  assert.equal(applianceH({ type: 'fridge' }, 2.6), 1.8); assert.equal(applianceH({ type: 'fridge' }, 1.35), 1.5); assert.equal(applianceH({ type: 'fridge', h: 2 }, 1.35), 2);
  assert.ok(applianceY({ type: 'hood' }, 1.35) > 0.93 && applianceY({ type: 'hood' }, 1.35) < 1.35); assert.equal(applianceY({ type: 'hood' }, 2.6), 1.5);
});

test('appliances: what they stand on: a counter (with its worktop), not a wall cabinet; a dryer on its washer; a range as high as its counter', () => {
  const F = furniture => buildModel({ house: { rooms: [{ name: 'Kitchen', rects: [[0, 0, 5, 4]], furniture }] } }, hass).furniture;
  const counter = { type: 'block', from: [0.1, 0.1], to: [3, 0.7], h: 0.88 }, top = { type: 'block', from: [0.1, 0.1], to: [3, 0.7], h: 0.05, y: 0.88 }, wall = { type: 'box', x: 1, z: 0.3, w: 1, d: 0.35, h: 0.6, y: 1.4 };
  const f = F([counter, top, wall, { type: 'kettle', x: 1, z: 0.4 }, { type: 'coffee', x: 2, z: 0.4, y: 0.5 }, { type: 'kettle', x: 4, z: 3 }, { type: 'oven', x: 2.5, z: 0.4 }, { type: 'hood', x: 2.5, z: 0.35 },
    { type: 'washer', x: 4.5, z: 0.4, h: 0.85 }, { type: 'dryer', x: 4.5, z: 0.4 }, { type: 'oven', x: 4, z: 2 }]), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
  near(f[3].y, 0.93); assert.equal(f[4].y, 0.5, 'its own height is kept'); assert.equal(f[5].y, 0, 'nothing under it: on the floor');
  near(f[6].h, 0.93); near(f[7].over, 0.93); assert.equal(f[9].y, 0.85); assert.equal(f[10].h, undefined, 'a range on its own keeps its height');
  assert.equal(topUnder(0, 0, []), 0);
});

test('a suggested kitchen gets its appliances inside the room; an automatic one stays as it was', () => {
  const rc = { name: 'Kitchen', rects: [[0, 0, 4.6, 4]] }, T = (r, s) => autoFurnitureConfig(r, r.name, s).map(p => p.type);
  assert.ok(!T(rc).some(k => APPLIANCES.includes(k)));
  for (const k of ['fridge', 'oven', 'hood', 'dishwasher', 'kettle', 'coffee']) assert.ok(T(rc, true).includes(k), k);
  assert.ok(T({ name: 'Cuisine', rects: rc.rects }, true).includes('fridge'));
  assert.deepEqual(T({ name: 'Bedroom', rects: rc.rects }, true), T({ name: 'Bedroom', rects: rc.rects }));
  for (const w of [1.2, 1.6, 2.4, 2.8, 3.4, 4.6, 7]) {
    const set = autoFurnitureConfig({ name: 'Kitchen', rects: [[0, 0, w, 4]] }, 'Kitchen', true).filter(p => APPLIANCES.includes(p.type)).map(p => [p.type, p.x, applianceBox(p)[0]]);
    for (const [k, x, b] of set) assert.ok(x - b / 2 >= 0 && x + b / 2 <= w, `${k} sticks out of ${w} m`);
    const floor = set.filter(p => ['fridge', 'oven', 'dishwasher'].includes(p[0])).sort((a, b) => a[1] - b[1]);
    for (let i = 1; i < floor.length; i++) assert.ok(floor[i][1] - floor[i][2] / 2 >= floor[i - 1][1] + floor[i - 1][2] / 2 - 1e-6, `${floor[i][0]} overlaps ${floor[i - 1][0]} in ${w} m`);
  }
  assert.ok(autoFurnitureConfig({ name: 'Laundry', rects: [[0, 0, 2, 2]] }).some(p => p.type === 'dryer'));
});

test('furniture list: every piece is in a group, once under All; a room starts on its own group', () => {
  assert.deepEqual(ALL_PIECES.filter(k => !FURN_TYPES[k]), []);
  assert.deepEqual(Object.keys(FURN_TYPES).filter(k => !ALL_PIECES.includes(k)), ['cylinder', 'ball'], 'only the plain shapes are YAML-only');
  assert.deepEqual(groupsOnce().flatMap(g => g[3]).sort(), [...ALL_PIECES].sort());
  for (const k of APPLIANCES) assert.ok(groupPieces({ dryer: 'bath', fireplace: 'furniture' }[k] || 'kitchen').includes(k), k);
  for (const [rc, g] of [[{ name: 'Kitchen' }, 'kitchen'], [{ name: 'المطبخ' }, 'kitchen'], [{ name: 'Buanderie' }, 'bath'], [{ name: 'Guest WC' }, 'bath'], [{ name: 'Bedroom' }, 'furniture'], [{ name: 'Anything', outdoor: true }, 'outdoor'], [{ name: 'Box', garage: 'building' }, 'outdoor'], [{}, 'furniture']]) assert.equal(groupFor(rc), g, JSON.stringify(rc));
});

test('furniture list: the search finds a piece by its name, other words for it, and in the card language', () => {
  for (const [q, k] of [['fridge', 'fridge'], ['Refrig', 'fridge'], ['range', 'oven'], ['hob', 'cooktop'], ['extractor', 'hood'], ['espresso', 'coffee'], ['air fryer', 'airfryer'], ['couch', 'sofa'], ['tumble', 'dryer'], ['dish wash', 'dishwasher'], ['ثلاجة', 'fridge'], ['réfrig', 'fridge'], ['sensor', 'marker']]) assert.equal(findPieces(q)[0], k, q);
  assert.equal(findPieces('bouil', s => ({ Kettle: 'Bouilloire' })[s] || s)[0], 'kettle');
  assert.equal(findPieces('table')[0], 'table', 'the name first'); assert.deepEqual(findPieces('  '), []); assert.deepEqual(findPieces('zzz'), []);
  for (const l of Object.keys(DICTS)) for (const [, name] of [...PIECE_GROUPS, ...ALL_PIECES.map(k => [k, FURN_TYPES[k][0]])]) assert.ok(name in DICTS[l], `${l}: ${name}`);
});

test('TV app: Jellyfin, Moonfin or the one picked on this device; a package or source only for its own app', () => {
  assert.deepEqual([null, {}, { app: 'moonfin' }, { app: 'ask' }, { package: 'org.moonfin.androidtv.beta' }, { source: 'Moonfin' }, { app: 'jellyfin', source: 'Moonfin' }, { app: 'x' }].map(T => tvApp(T)),
    ['jellyfin', 'jellyfin', 'moonfin', 'jellyfin', 'moonfin', 'moonfin', 'jellyfin', 'jellyfin']);
  assert.equal(tvApp({ app: 'ask' }, 'moonfin'), 'moonfin'); assert.equal(tvApp({ app: 'ask' }, 'plex'), 'jellyfin'); assert.equal(tvApp({}, 'moonfin'), 'jellyfin', 'what was picked counts only with ask');
  assert.ok(isApp('jellyfin', 'Jellyfin') && !isApp('jellyfin', 'Moonfin for Android TV') && isApp('moonfin', 'org.moonfin.androidtv'));
  assert.equal(appPackage({ package: 'org.jellyfin.androidtv.debug' }, 'moonfin'), 'org.moonfin.androidtv'); assert.equal(appPackage({ package: 'org.jellyfin.androidtv.debug' }, 'jellyfin'), 'org.jellyfin.androidtv.debug');
  assert.equal(appSource({ source: 'Jellyfin (TV)' }, 'moonfin'), null);
});

test('Moonfin: the play link, the ADB command (nothing but the id gets in it) and what Android answers', () => {
  const id = 'f'.repeat(32);
  assert.equal(moonfinLink(id), `moonfin://play?id=${id}`);
  assert.equal(moonfinAdb({}, id), `am start -a android.intent.action.VIEW -d 'moonfin://play?id=${id}'`);
  assert.ok(moonfinAdb({ package: 'org.moonfin.androidtv.beta' }, id).endsWith(' -p org.moonfin.androidtv.beta')); assert.ok(!moonfinAdb({ package: 'org.jellyfin.androidtv' }, id).includes(' -p '));
  assert.equal(moonfinLink("a'; reboot; '"), 'moonfin://play?id=areboot');
  assert.ok(linkRefused('Starting: Intent { act=android.intent.action.VIEW dat=moonfin://play }\nError: Activity not started, unable to resolve Intent { … }'));
  assert.ok(!linkRefused('Starting: Intent { … }\nWarning: Activity not started, intent has been delivered to currently running top-most instance.') && !linkRefused(undefined));
  assert.ok(sameItem('0f8fad5b-d9cb-469f-a165-70867728950e', '0F8FAD5BD9CB469FA16570867728950E') && !sameItem('', undefined) && !sameItem('a', 'b'));
});

test('People in a room: the sensors that count people are found in its area, for Frigate, mmWave and people counters', () => {
  const st = (id, state = '0') => [id, { entity_id: id, state, attributes: {} }];
  const mk = (list, cfg = {}) => { const h = { states: Object.fromEntries(list.map(([id, s]) => st(id, s))), entities: Object.fromEntries(list.map(([id, , area = 'living']) => [id, { entity_id: id, area_id: area }])), devices: {}, areas: { living: { area_id: 'living', name: 'Living room' } } };
    return { R: registry(h), room: buildModel({ house: { rooms: [{ area: 'living', rects: [[0, 0, 4, 4]], ...cfg }] } }, h).rooms[0] }; };
  const yes = ['sensor.lounge_person_count', 'sensor.lounge_person_active_count', 'sensor.ld2450_presence_target_count', 'sensor.zone_1_all_target_count', 'sensor.fp2_people_counting', 'sensor.number_of_people', 'sensor.living_people', 'sensor.room_people_detected', 'sensor.hall_occupancy_count_2'];
  const no = ['sensor.lounge_car_count', 'sensor.ld2450_moving_target_count', 'sensor.ld2450_still_target_count', 'sensor.people_today', 'sensor.person_count_reset', 'binary_sensor.lounge_person_occupancy'];
  const { R } = mk([...yes, ...no].map(id => [id, '1']));
  assert.deepEqual([...yes, ...no].filter(id => isPeopleCount(R, id)), yes);
  assert.ok(!isPeopleCount(mk([['sensor.living_people', 'Sam, Lina']]).R, 'sensor.living_people'), 'names are not a count');
  assert.deepEqual(peopleSensors(mk([[yes[0], '1'], [yes[1], '1'], ['light.a', 'on']]).R, 'living'), [yes[0]], 'the count of everyone, not of those who move');
  assert.deepEqual(peopleSensors(mk([['camera.lounge', 'idle'], [yes[0], '2', null]]).R, 'living'), [yes[0]], 'a camera\'s count by the camera\'s name');
  const L = [[yes[0], '2'], ['sensor.other', '1']];
  assert.deepEqual(mk(L).room.count, [yes[0]]); assert.deepEqual(mk(L, { count: 'sensor.other' }).room.count, ['sensor.other'], 'your own first'); assert.deepEqual(mk(L, { count: false }).room.count, []); assert.deepEqual(mk(L, { count: [] }).room.count, []);
  assert.deepEqual(mk(L, { entities: [yes[0]] }).room.count, [], 'one with a row of its own is not shown twice');
  assert.equal(roleOf(R, yes[0]), 'count');
});

test('People in a room: what its sensors say together (counts, on / off, phones by room)', () => {
  const S = o => Object.fromEntries(Object.entries(o).map(([id, s]) => [id, Array.isArray(s) ? { state: s[0], attributes: s[1] } : { state: s, attributes: {} }]));
  const n = (o, places = ['Living room', 'living_room']) => peopleIn(Object.keys(o), S(o), places);
  assert.deepEqual(n({ 'sensor.a': '2', 'sensor.b': '1' }), { n: 2, exact: true }, 'two cameras see the same people');
  assert.deepEqual(n({ 'binary_sensor.a': 'on', 'binary_sensor.b': 'off' }), { n: 1, exact: false }); assert.deepEqual(n({ 'binary_sensor.a': 'off' }), { n: 0, exact: false });
  assert.deepEqual(n({ 'sensor.a': '0', 'binary_sensor.b': 'on' }), { n: 1, exact: true });
  assert.deepEqual(n({ 'sensor.sam_area': 'Living Room', 'sensor.lina_area': 'living_room', 'sensor.omar_area': 'Kitchen' }), { n: 2, exact: true }, 'each phone is another person');
  assert.deepEqual(n({ 'device_tracker.sam': ['home', { area: 'Living room' }], 'person.lina': 'not_home' }), { n: 1, exact: true });
  assert.deepEqual(n({ 'sensor.a': '2 people' }), { n: 2, exact: true }); assert.deepEqual(n({ 'sensor.a': '3.0' }), { n: 3, exact: true });
  assert.equal(n({ 'sensor.a': 'unavailable' }), null); assert.equal(peopleIn([], {}), null); assert.equal(peopleIn(['sensor.gone'], {}), null);
});

test('Apps used today: the app\'s name from each TV integration, home screens and screensavers left out', () => {
  const N = a => appOf(a);
  assert.equal(N({ app_name: 'YouTube', app_id: 'com.google.android.youtube.tv' }), 'YouTube'); assert.equal(N({ app_id: 'com.netflix.ninja', source: 'com.netflix.ninja' }), 'Netflix');
  assert.equal(N({ source: 'Netflix' }), 'Netflix'); assert.equal(N({ app_id: 'com.shahid.nettv' }), 'Shahid'); assert.equal(N({ source: 'HDMI 1' }), 'HDMI 1'); assert.equal(N({}), '');
  for (const a of [{ app_id: 'com.google.android.apps.tv.launcherx' }, { app_id: 'com.amazon.tv.launcher', app_name: 'Home' }, { app_name: 'Roku' }, { source: 'Home' }, { app_id: 'com.google.android.apps.tv.dreamx', app_name: 'Ambient' }, { app_name: 'Android TV Home' }]) assert.equal(N(a), null, JSON.stringify(a));
  assert.equal(N({ app_name: 'Home Assistant' }), 'Home Assistant');
  assert.ok(appKey('YouTube time') === appKey('youtube') && appKey('YouTube Kids') !== appKey('YouTube') && appKey('Disney+') !== appKey('Disney') && appKey('شاهد') === 'شاهد' && appKey('Time') === 'time');
});

test('Apps used today: the time of each app, and the share of its own limit, of the daily limit or of the day', () => {
  const M = 60e3, H = 60 * M, t0 = 1e12, yt = { app_name: 'YouTube' }, nf = { app_name: 'Netflix' }, at = (m, s, a) => ({ s, a, t: t0 + m * M });
  const A = appTimes([at(-30, 'playing', yt), at(20, 'paused', yt), at(30, 'idle', yt), at(60, 'on', { app_id: 'com.google.android.tvlauncher' }), at(70, 'playing', nf), at(100, 'off', {}), at(110, 'playing', yt)], t0, t0 + 2 * H);
  assert.deepEqual([...A.values()], [{ name: 'YouTube', sec: 30 * 60, now: true }, { name: 'Netflix', sec: 30 * 60, now: false }], 'from midnight, the last one until now; paused is not watched');
  assert.deepEqual([...appTimes([], t0, t0 + H)], []);
  assert.deepEqual(historyRows([{ s: 'on', a: yt, lu: 5 }, { s: 'off', lu: 9, lc: 7 }]), [{ s: 'on', a: yt, t: 5000 }, { s: 'off', a: yt, t: 9000 }]);
  const T = { tv: A, tv2: new Map([['youtube', { name: 'YouTube', sec: 20 * 60, now: false }]]) }, V = { day: 2 * 3600, yt: 3600, off: null };
  const L = (limits, used = () => null) => appList('tv', T, limits, { used, lim: id => V[id] }), pct = r => r.rows.map(x => [x.name, Math.round(x.pct), x.own]);
  const day = { app: null, name: 'Kids', timer: 'sensor.k', limit: 'day', tvs: ['tv'] }, own = { app: 'YouTube', name: null, timer: null, limit: 'yt', tvs: [] };
  assert.deepEqual(pct(L([])), [['YouTube', 50, false], ['Netflix', 50, false]]); assert.equal(L([]).lim, null); assert.equal(L([]).total, 60 * 60);
  assert.deepEqual(pct(L([day])), [['YouTube', 25, false], ['Netflix', 25, false]]);
  assert.deepEqual(pct(L([day, own])), [['YouTube', 83, true], ['Netflix', 25, false]], 'its own limit, on every TV it covers (30 + 20 min of 1 h)');
  assert.deepEqual(pct(L([day, { ...own, tvs: ['tv'] }])), [['YouTube', 50, true], ['Netflix', 25, false]]);
  assert.deepEqual(pct(L([day, { ...own, timer: 'sensor.y' }], () => 2700))[0], ['YouTube', 75, true], 'its own sensor counts');
  assert.deepEqual(pct(L([day, { ...own, app: null, name: 'YouTube time' }]))[0], ['YouTube', 83, true], 'named like the app');
  assert.deepEqual(pct(L([day, { ...own, limit: 'off' }]))[0], ['YouTube', 25, false], 'no limit picked today');
  assert.equal(L([{ ...own, app: null, name: 'Netflix', tvs: ['tv2'] }]).lim, null, 'a limit of another TV');
  assert.equal(L([{ ...day, limit: 'yt', tvs: [] }, day]).lim, 7200, 'the one linked to this TV first');
  assert.equal(L([{ ...own, app: 'Shahid' }]).lim, null, 'an app\'s limit is never the TV\'s');
  // a tracker: its sensor's number is the total, on every TV it counts; the apps left out come last, dimmed
  const trk = { app: null, name: 'Kids', timer: 'sensor.k', limit: 'day', tvs: ['tv', 'tv2'], tracker: 'binary_sensor.k', count: { how: 'except', keys: ['youtube'] } }, R = L([trk], () => 1900);
  assert.deepEqual([R.total, R.lim, R.tvs, R.rows.map(x => [x.name, x.sec, x.counted, x.pct])], [1900, 7200, ['tv', 'tv2'], [['Netflix', 1800, true, 25], ['YouTube', 3000, false, null]]]);
  assert.equal(L([trk]).total, 1800, 'its sensor unavailable: the apps that count, added up');
  assert.deepEqual(L([trk, own]).rows.map(x => [x.name, x.counted, x.own, Math.round(x.pct)]), [['Netflix', true, false, 25], ['YouTube', false, true, 83]], 'left out of the total, but with its own limit');
  assert.deepEqual([L([{ ...trk, limit: null }]).lim, L([{ ...trk, limit: null }], () => 60).total], [null, 60], 'no limit picker');
  assert.equal(L([day, trk], () => 60).total, 60, 'next to a sensor of one\'s own: the tracker');
  assert.equal(L([{ ...trk, limit: null }, day], () => 60).total, 3600, 'the screen time with a limit is the day\'s');
});

test('Apps used today: names given to apps on this dashboard; limits and trackers go on using the TV\'s', () => {
  const N = appNaming({ Nextapp: ' FX File Explorer ', Empty: '', Smarttube: 'YouTube' });
  assert.deepEqual(N.names, { Nextapp: 'FX File Explorer', Smarttube: 'YouTube' });
  assert.deepEqual([N.show('nextapp'), N.show('Netflix'), N.show(''), N.said('fx file explorer'), N.said('Nextapp'), N.said('Netflix')], ['FX File Explorer', 'Netflix', '', 'Nextapp', 'Nextapp', 'Netflix']);
  for (const bad of [null, undefined, 'x', ['a']]) assert.deepEqual(appNaming(bad).names, {});
  assert.deepEqual([setAppName(null, 'Nextapp', 'FX'), setAppName({ nextapp: 'FX', A: 'B' }, 'Nextapp', 'FX 2'), setAppName({ Nextapp: 'FX' }, 'Nextapp', ' '), setAppName({ Nextapp: 'FX' }, 'Nextapp', 'Nextapp')], [{ Nextapp: 'FX' }, { A: 'B', Nextapp: 'FX 2' }, {}, {}]);
  const media = { app_names: { Nextapp: 'FX File Explorer' }, screen_time: [{ app: 'Nextapp', watch_timer: 'sensor.a', tracker: 'binary_sensor.a' }, { app: 'Nextapp', name: 'Files', watch_timer: 'sensor.b' }] };
  const m = buildModel({ panels: { media } }, { states: {}, entities: {}, devices: {}, areas: {} }).E.media;
  assert.deepEqual([m.appNames, m.screens.map(x => x.name), m.limits[0].app, m.limits[0].count.keys], [media.app_names, ['FX File Explorer', 'Files'], 'Nextapp', ['nextapp']]);
  // a screen time named like the app's given name is the app's, not the TV's, also on a day it is not used
  const own = { app: null, name: 'FX File Explorer', timer: null, limit: 'l', tvs: [] }, G = appNaming(media.app_names), go = T => appList('tv', { tv: T }, [own], { used: () => null, lim: () => 600, known: Object.keys(G.names), said: G.said });
  const r = go(new Map([['nextapp', { name: 'Nextapp', sec: 300, now: false }]])); assert.deepEqual([r.lim, r.rows[0].own, r.rows[0].pct], [null, true, 50]); assert.equal(go(new Map()).lim, null);
});

test('Apps used today: system screens and broken names that do not count are left out; those that count stay', () => {
  const noise = a => isNoise(a, appOf(a)), M = 60e3, t0 = 1e12;
  for (const a of [{ app_id: 'ipt}', source: 'ipt}' }, { app_id: 'com.android.tv.settings', source: 'Paramètres' }, { source: 'Settings' }, { app_id: 'com.google.android.katniss' }, { app_id: 'com.tabdeveloper.tvoverlay' }, { app_id: 'android', app_name: 'Android System' }, { app_id: 'com.amazon.tv.settings.v2' }, { app_name: 'unknown' }]) assert.equal(noise(a), true, JSON.stringify(a));
  for (const a of [{ app_id: 'com.netflix.ninja' }, { app_id: 'com.android.vending', source: 'Play Store' }, { source: 'HDMI 1' }, { source: '9' }, { app_name: 'شاهد' }, { app_id: 'com.tabdeveloper.player' }, { app_name: 'Home Assistant' }, {}]) assert.equal(noise(a), false, JSON.stringify(a));
  const at = (m, a) => ({ s: 'on', a, t: t0 + m * M }), T = { tv: appTimes([at(0, { app_name: 'YouTube' }), at(10, { app_id: 'com.netflix.ninja' }), at(15, { app_id: 'ipt}', source: 'ipt}' }), at(20, { app_id: 'com.android.tv.settings', source: 'Settings' })], t0, t0 + 30 * M) };
  const day = { app: null, name: 'Kids', timer: null, limit: 'day', tvs: ['tv'], count: { how: 'only', keys: ['youtube'] } }, names = L => { const r = appList('tv', T, L, { used: () => null, lim: () => 3600 }); return [r.total, r.rows.map(x => x.name)]; };
  assert.deepEqual(names([day]), [600, ['YouTube', 'Netflix']]);
  assert.deepEqual(names([{ ...day, count: undefined }]), [1800, ['YouTube', 'Settings', 'Netflix', 'ipt}']], 'every app counts: the rows add up to the total');
  assert.deepEqual(names([day, { app: 'Settings', name: null, timer: null, limit: 'x', tvs: [] }])[1], ['YouTube', 'Settings', 'Netflix'], 'one with a limit of its own stays');
});

test('Screen time tracker: what counts, the helper\'s template, the set-up\'s answers, and its place in the config', async () => {
  const { countOf, counts, trackTemplate, trackAnswers, trackMark } = await import('../src/sttrack.js');
  assert.deepEqual([{}, { count: 'only' }, { count: 'except', count_apps: ['Disney+', 'YouTube app', 'youtube'] }, { app: 'Netflix', count: 'except', count_apps: 'YouTube' }].map(countOf),
    [{ how: 'all', keys: [] }, { how: 'all', keys: [] }, { how: 'except', keys: ['disneyplus', 'youtube'] }, { how: 'only', keys: ['netflix'] }], 'no app picked: all; one app\'s limit counts that app');
  const c = (how, k) => counts({ how, keys: ['youtube'] }, k);
  assert.deepEqual([c('all', ''), c('except', 'youtube'), c('except', ''), c('only', 'youtube'), c('only', 'netflix'), c('only', ''), counts(undefined, 'x')], [true, false, true, true, false, false, true]);
  // the template was compared with appOf / appKey in a real Home Assistant (2024.8 and 2026.12): here, what it is made of
  const T = trackTemplate(['media_player.a', 'media_player.b'], countOf({ count: 'except', count_apps: ["Kid's Time", 'YouTube'] })), all = trackTemplate(['media_player.a'], countOf({}));
  assert.ok(T.includes("in ['media_player.a', 'media_player.b'] if states(e) in ['on', 'playing', 'buffering']") && T.includes("k not in ['kids', 'youtube']") && T.endsWith('{{ on.v }}'), 'paused is not watched');
  assert.ok(T.includes("'com.google.android.youtube.tv': 'youtube'") && T.includes("'com.google.android.youtube.tvkids': 'youtube kids'") && !T.includes('com.netflix'), 'only the packages that matter, YouTube Kids kept apart');
  assert.ok(!all.includes('set k =') && all.includes('launcher|leanback')); assert.ok(trackTemplate(['a.b'], countOf({ app: 'Plex' })).includes("k in ['plex']"));
  assert.notEqual(trackMark(T), trackMark(all));
  const f = (...n) => n.map(name => ({ name })), v = { name: 'Kids', state: '{{ x }}' };
  assert.deepEqual([trackAnswers(f('name', 'state', 'device_class', 'device_id'), v), trackAnswers(f('state', 'device_id'), { state: '{{ y }}' })], [v, { state: '{{ y }}' }], 'the helper, then its options');
  const m = buildModel({ panels: { media: { watch_timer: 'sensor.a', watch_tracker: 'binary_sensor.a', watch_count: 'only', watch_count_apps: ['YouTube'], screen_time: [{ watch_timer: 'sensor.b', tv: ['media_player.x', 'media_player.y'], tracker: 'binary_sensor.b' }, { watch_timer: 'sensor.c' }] } } }, { states: {}, entities: {}, devices: {}, areas: {} }).E.media;
  assert.deepEqual(m.limits.map(x => [x.timer, x.tracker, x.count.how, x.tvs.length, x.limit]), [['sensor.a', 'binary_sensor.a', 'only', 0, null], ['sensor.b', 'binary_sensor.b', 'all', 2, null]]);
});

test('Screen time: an app\'s limit without a sensor shows no row, but counts for the Apps used today', () => {
  const E = media => buildModel({ panels: { media } }, { states: {}, entities: {}, devices: {}, areas: {} }).E.media;
  const m = E({ watch_timer: 'sensor.w', watch_app: 'Netflix', limit_select: 'select.w', screen_time: [{ app: 'YouTube', limit_select: 'select.y' }, { name: 'Kids', watch_timer: 'sensor.k', limit_select: 'select.k', tv: 'media_player.x' }, { name: 'x', watch_timer: 'sensor.z' }] });
  assert.deepEqual(m.screens.map(x => x.name), ['Netflix', 'Kids', 'x']); assert.equal(m.screens[0].icon, 'mdi:netflix');
  assert.deepEqual(m.limits.map(x => [x.app, x.name, x.timer, x.limit, x.tvs.join()]), [['Netflix', null, 'sensor.w', 'select.w', ''], ['YouTube', null, null, 'select.y', ''], [null, 'Kids', 'sensor.k', 'select.k', 'media_player.x']]);
  assert.ok(m.apps && E({}).apps && !E({ apps: false }).apps);
});

test('door, cabinet and counter materials: the list, default colors, grain that repeats and keeps its size, and the model', () => {
  assert.equal(doorColor({}), '#6b4423'); assert.equal(doorColor({ main: true }), '#5b3a1e'); assert.equal(doorColor({ material: 'Oak ', main: true }), '#c69c6d'); assert.equal(doorColor({ material: 'cheese', garage: true }), '#cbd5e1');
  assert.equal(doorMaterial('marble'), null, 'stone is for cabinets and counters'); assert.equal(pieceMaterial({ type: 'block', material: 'Marble ' })[0], 'marble'); assert.equal(pieceMaterial({ type: 'sofa', material: 'oak' }), null); assert.deepEqual([{ type: 'box' }, { type: 'box', material: 'granite' }, { type: 'block', material: 'x' }].map(pieceColor), ['#8b6b45', '#a9a7a6', '#8b6b45']);
  assert.deepEqual([{ type: 'block' }, { type: 'block', color: '#112233' }, { type: 'block', material: 'oak', top_material: 'marble' }, { type: 'block', material: 'oak' }, { type: 'table' }, { type: 'table', top_material: 'walnut', material: 'metal' }].map(topColor), ['#8b6b45', '#112233', '#efedea', '#c69c6d', '#d8ccb2', '#8a5a3a']); assert.deepEqual([{ type: 'table' }, { type: 'table', material: 'metal' }].map(pieceColor), ['#b7a684', '#b4bac2']);
  for (const [k, , c] of PIECE_MATERIALS) {
    assert.match(c, /^#[0-9a-f]{6}$/); const n = 128, g = grain(k, n); if (k === 'painted') { assert.equal(g, null); continue; }
    assert.equal(g.length, n * n); const mean = g.reduce((a, b) => a + b, 0) / g.length; assert.ok(mean > (k === 'black_granite' ? 110 : 140) && mean < 250, k + ' ' + mean); assert.ok(new Set(g).size > 10, k + ' has a grain');
    // no seam: the first and last rows differ no more than two rows next to each other (twice, for the pores)
    const diff = (a, b) => { let s = 0; for (let i = 0; i < n; i++) s += Math.abs(g[a * n + i] - g[b * n + i]); return s / n; };
    let mid = 0; for (let j = 0; j < n - 1; j++) mid = Math.max(mid, diff(j, j + 1)); assert.ok(diff(n - 1, 0) <= mid * 2 + 1, k + ' seam');
  }
  const box = Float32Array.from(Array.from({ length: 6 }, () => [0, 1, 1, 1, 0, 0, 1, 0]).flat()), face = (a, i) => [...a.slice(i * 8, i * 8 + 8)].map(v => Math.round(v * 100) / 100);
  assert.deepEqual(face(grainUV(box, 0.9, 1.3, 0.06, 'y'), 4), [0, 1.3, 0.9, 1.3, 0, 0, 0.9, 0]); // upright: metres across and up
  assert.deepEqual(face(grainUV(box, 3, 1.2, 0.05), 4), [1.2, 0, 1.2, 3, 0, 0, 0, 3]); // wide: the grain lies along it
  const M = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 4, 4]] }], doors: [{ from: [1, 4], to: [2, 4], material: 'walnut', color: '#ff0000' }, { from: [2.5, 4], to: [3.5, 4], material: 'nope', color: 'nope' }] } }, { states: {} });
  assert.deepEqual(M.doors.map(d => [d.material, d.color]), [['walnut', 0xff0000], [null, null]]);
});

console.log('3D graphics');
test('graphics: the setting for each kind of device, and the step to start on', () => {
  assert.deepEqual([gfxOf(undefined, 'pc'), gfxOf('saver', 'pc'), gfxOf({ tablet: 'saver' }, 'tablet'), gfxOf({ tablet: 'saver' }, 'pc'), gfxOf('x', 'pc')], ['auto', 'saver', 'saver', 'auto', 'auto']);
  const now = 1e12, k = (q, d) => JSON.stringify({ q, at: now - d * 864e5 });
  assert.deepEqual([gfxStart('high', k(2, 0), now), gfxStart('saver', null, now), gfxStart('auto', null, now), gfxStart('auto', k(2, 1), now), gfxStart('auto', k(2, 15), now), gfxStart('auto', k(9, 1), now), gfxStart('auto', '{', now)], [0, 3, 0, 2, 0, 0, 0]);
  assert.deepEqual([gfxDown(0, 1.5, true), gfxDown(0, 1, true), gfxDown(1, 1, true), gfxDown(0, 1, false), gfxDown(2, 1, true)], [1, 2, 2, 0, 2], 'only a step that changes something');
  assert.deepEqual([pxOf(STEPS[SAVER], true), pxOf(STEPS[SAVER], false), pxOf(STEPS[1], false)], [1, 2, 2], 'no edge smoothing: the pixels stay, or the edges turn jagged');
  for (const s of STEPS.slice(1)) assert.ok(s.fx <= 1 / 12 && frameDt(s.fx * 2, false) === s.fx * 2, 'looping effects: often enough to look smooth, and at their own speed even when a frame comes late');
  assert.deepEqual([resting(100, 95, 0, false), resting(100, 89, 0, false), resting(100, 0, 98, false), resting(100, 0, 95, false), resting(100, 0, 95, true), resting(100, 0, 89, true)], [false, true, false, true, false, true], 'Battery saver rests: 10 s after a touch, 3 s after a change, 10 s at most while a piece moves');
  assert.equal(frameDt(0.5, true), 0.1, 'a moving part does not jump after a pause');
});
test('graphics: Auto steps down for a view that is slow while it moves, not for a pause, one hitch or the first seconds', () => {
  const run = (dts, t0 = 10, r = true) => { const m = new GfxMeter(0); let t = t0, n = 0; for (const d of dts) { t += d; if (m.add(t, d, r)) n++; } return n; }, rep = (n, d) => Array(n).fill(d);
  assert.deepEqual([run(rep(60, 0.06)), run(rep(200, 0.034)), run(rep(39, 0.06)), run([...rep(20, 0.016), 0.8, 0.5, ...rep(40, 0.016)]), run(rep(60, 0.06), 0), run(rep(60, 0.06), 10, false)], [1, 0, 0, 0, 0, 0]);
  assert.equal(run([...rep(39, 0.06), 5, ...rep(39, 0.06)]), 0, 'a pause starts the count again');
});
test('lighter 3D drawing: still pieces are joined by look, moving, see-through and lit ones are left alone', () => {
  const O = o => ({ isObject3D: true, traverse(f) { f(o); } }), mat = o => ({ isMaterial: true, ...o }), a = O('a'), b = O('b'), m = mat({});
  const r = movingParts([[{ g: a, deep: { list: [[b, 2]] }, n: null }], { S: { mat: m } }, new Set([m])]);
  assert.deepEqual([[...r.objs], r.mats.has(m)], [['a', 'b'], true]);
});
console.log('safety alerts');
{
  const S = (dc, state = 'off', name, o = {}) => ({ state, last_changed: o.at || '2026-01-01T10:00:00Z', attributes: { device_class: dc, friendly_name: name, ...o.attr } });
  const ids = (st, ents, c) => safetySensors(st, ents, c).map(x => `${x.id.split('.')[1]}:${x.kind}`).join();
  test('safety: smoke, gas, CO and leak sensors are found by device class; hidden, diagnostic, rain and soil ones are not', () => {
    const st = { 'binary_sensor.a': S('smoke'), 'binary_sensor.b': S('gas'), 'binary_sensor.c': S('carbon_monoxide'), 'binary_sensor.d': S('moisture', 'off', 'Sink'), 'binary_sensor.door': S('door'), 'sensor.m': S('moisture', '40'),
      'binary_sensor.h': S('smoke'), 'binary_sensor.t': S('smoke'), 'binary_sensor.rain_outside': S('moisture'), 'binary_sensor.x1': S('moisture', 'on', 'Soil bed 2'), 'binary_sensor.drain': S('moisture', 'off', 'Drain'), 'binary_sensor.plant_room_leak': S('moisture', 'off', 'Plant room leak') };
    assert.equal(ids(st, { 'binary_sensor.h': { hidden: true }, 'binary_sensor.t': { entity_category: 'diagnostic' } }), 'a:smoke,b:gas,c:co,d:leak,drain:leak,plant_room_leak:leak');
    assert.equal(ids(st, {}, false), '', 'off');
    assert.equal(ids(st, {}, { exclude: ['binary_sensor.a', 'binary_sensor.b', 'binary_sensor.h', 'binary_sensor.t', 'binary_sensor.drain'], entities: ['binary_sensor.rain_outside', 'binary_sensor.door', 'input_boolean.gas_test'] }), 'c:co,d:leak,plant_room_leak:leak,rain_outside:leak,door:other,gas_test:gas');
  });
  test('safety: a group of sensors watched already is left out, one with another sensor is kept', () => {
    const st = { 'binary_sensor.a': S('smoke'), 'binary_sensor.b': S('smoke'), 'binary_sensor.all': S('smoke', 'off', 'All', { attr: { entity_id: ['binary_sensor.a', 'binary_sensor.b'] } }), 'binary_sensor.some': S('smoke', 'off', 'Some', { attr: { entity_id: ['binary_sensor.a', 'binary_sensor.old'] } }) };
    assert.equal(ids(st, {}), 'a:smoke,b:smoke,some:smoke');
  });
  test('safety: the most dangerous first, one alert per device and kind, and a sensor that goes offline while it warns stays', () => {
    const st = { 'binary_sensor.l1': S('moisture', 'on', 'L1', { at: '2026-01-01T09:00:00Z' }), 'binary_sensor.l2': S('moisture', 'on', 'L2'), 'binary_sensor.l3': S('moisture', 'on', 'L3', { at: '2026-01-01T08:00:00Z' }), 'binary_sensor.s': S('smoke', 'on'), 'binary_sensor.g': S('gas', 'unavailable') };
    const ents = { 'binary_sensor.l1': { device_id: 'd' }, 'binary_sensor.l2': { device_id: 'd' } }, seen = new Set(), list = safetySensors(st, ents), now = () => safetyNow(list, st, ents, seen).map(x => x.id.split('.')[1] + (x.gone ? '!' : '')).join();
    assert.equal(now(), 's,l2,l3', 'an offline sensor that never warned is not an alert');
    st['binary_sensor.s'] = S('smoke', 'unavailable'); assert.equal(now(), 's!,l2,l3');
    st['binary_sensor.s'] = S('smoke', 'off'); assert.equal(now(), 'l2,l3');
    st['binary_sensor.s'] = S('smoke', 'unknown'); assert.equal(now(), 'l2,l3', 'all was well before it went offline');
  });
  test('safety: a broken setting is read as nothing added; every kind has its texts and icon', () => {
    assert.deepEqual([safetyConfig(undefined), safetyConfig({ entities: 'binary_sensor.a', exclude: [null, 3, 'x'] }), safetyConfig(true)], [{ entities: [], exclude: [] }, { entities: ['binary_sensor.a'], exclude: [] }, { entities: [], exclude: [] }]);
    for (const [a, b, i] of Object.values(SAFETY_KINDS)) { assert.ok(a in DICTS.ar && b in DICTS.ar, a); assert.match(i, /^mdi:/); }
  });
}

test('Charging card: the car from the side, drawn from its body style and color', () => {
  const bodies = Object.keys(CAR_BODIES), d = b => /class="body" d="([^"]+)"/.exec(carSide({ body: b, color: '#dc2626' }))[1];
  assert.equal(new Set(bodies.map(d)).size, bodies.length, 'each body style has its own outline');
  const m3 = carSide(carModel('tesla_model_3'), true);
  assert.ok(m3.includes('stop-color="#e8eaec"') && m3.includes('class="roofk"') && /class="cbarf"[^>]*width="64"/.test(m3), 'the color, the glass roof, charging');
  assert.ok(!/NaN|undefined/.test(bodies.map(b => carSide({ body: b }) + carSide({ body: b, roof: 'black' })).join('')), 'every number drawn');
  assert.ok(carSide({ body: 'suv' }).includes('class="rail"') && !carSide({ body: 'sedan' }).includes('class="rail"'));
});
console.log('small graphs, hidden tabs, robot vacuums');
test('24-hour graph: readings from statistics or history → a line, its lowest and highest; too few: no graph', () => {
  const now = 1e12, at = h => now - h * 36e5;
  assert.deepEqual(fromStats([{ start: 5, mean: 20 }, { start: '1970-01-01T00:00:01Z', mean: '21.5' }, { start: 7, mean: null }]), [[5, 20], [1000, 21.5]]);
  assert.deepEqual(fromHistory([{ s: '20.5', lu: 2 }, { s: 'unavailable', lu: 3 }, { s: '21', lc: 4 }]), [[2000, 20.5], [4000, 21]]);
  const L = dayLine([[at(30), 5], [at(20), 18], [at(19.9), 20], [at(10), 24], [at(2), 21]], now, 22);
  assert.deepEqual([L.lo, L.hi, L.line.length, L.line.at(-1)], [18, 24, 4, [1, 22]], 'the reading from 30 h ago is left out, two in one half hour are one point');
  assert.equal(dayLine([[at(3), 20]], now, 20), null); assert.equal(dayLine([], now, null), null);
  const flat = sparkPath(dayLine([[at(20), 21], [at(10), 21], [at(5), 21]], now, 21), 100, 30);
  assert.ok(!/NaN/.test(flat.path + flat.area) && flat.path.split('L').every(p => p.endsWith(' 15.0')), 'a steady value is a flat line in the middle');
  assert.equal(DAY, 864e5);
});
test('hidden tabs: everyone but admins, or people by name or id; their own list wins; Home always shows', () => {
  const kid = { id: 'k1', name: 'Kids' }, me = { id: 'a1', name: 'Me', is_admin: true }, h = (c, u) => tabsHiddenFor(c, u).join();
  assert.deepEqual([h(['energy', 'home'], kid), h(['energy'], me), h(undefined, kid), h(['energy'], null)], ['energy', '', '', '']);
  assert.deepEqual([h({ non_admins: ['energy'], kids: ['system', 'car'] }, kid), h({ K1: 'system' }, kid), h({ Me: ['media'] }, me), h({ non_admins: ['energy'], kids: [] }, kid)], ['system,car', 'system', 'media', '']);
  assert.deepEqual([hideTabs('energy'), hideTabs(null), hideTabs(true)], [{ non_admins: ['energy'] }, {}, {}]);
});
test('clean this room: only vacuums that can clean by area, on the room’s floor', () => {
  const st = { 'vacuum.a': { state: 'docked', attributes: { supported_features: 16384 | 8192 } }, 'vacuum.b': { state: 'docked', attributes: { supported_features: 8192 } }, 'vacuum.up': { state: 'docked', attributes: { supported_features: 16384 } }, 'vacuum.off': { state: 'unavailable', attributes: { supported_features: 16384 } }, 'vacuum.hid': { state: 'docked', attributes: { supported_features: 16384 } } };
  const ents = { 'vacuum.a': { device_id: 'd' }, 'vacuum.up': { area_id: 'landing' }, 'vacuum.hid': { hidden: true } }, dev = { d: { area_id: 'kitchen' } }, lv = a => ({ kitchen: 0, landing: 1 })[a] ?? null, of = r => roomVacuums(st, ents, dev, r, lv).join();
  assert.deepEqual([of({ area: 'kitchen', level: 0 }), of({ area: 'landing', level: 1 }), of({ name: 'no area' }), of({ area: 'garden', outdoor: true })], ['vacuum.a', 'vacuum.up', '', '']);
});
{
  const rooms = [{ id: 'kitchen', name: 'Kitchen', rects: [[0, 0, 4, 3]] }, { id: 'hall', name: 'Hall', area: 'hall_1', rects: [[4, 0, 6, 8]] }, { id: 'bed', name: 'Main bedroom', rects: [[0, 3, 4, 8]] }];
  // a robot's own map: millimetres, turned a quarter and mirrored
  const M = (x, z) => [25000 + z * 1000, 30000 + x * 1000], box = r => { const [a, b, c, d] = r.rects[0], [x0, y0] = M(a, b), [x1, y1] = M(c, d); return { x0, y0, x1, y1, name: r.name }; };
  const st = (p, o = {}) => ({ 'camera.map': { state: 'idle', attributes: { vacuum_position: p && { x: M(...p)[0], y: M(...p)[1] }, rooms: Object.fromEntries(rooms.map((r, i) => [i + 16, box(r)])), ...o } } });
  test('robot vacuum: its own map is lined up with the house by the rooms’ names, turned and mirrored', () => {
    const W = vacWhere(st([5, 6.5]), {}, ['camera.map'], rooms);
    assert.equal(W.room, 'hall'); assert.ok(Math.hypot(W.at[0] - 5, W.at[1] - 6.5) < 0.05, JSON.stringify(W));
    assert.equal(fitMap([[0, 0, 0, 0], [1, 0, 1, 0]]), null, 'two rooms are not enough to tell the turn');
    assert.equal(fitMap([[0, 0, 0, 0], [1000, 0, 9, 0], [0, 1000, 1, 2]]), null, 'rooms that don’t line up');
    assert.equal(fitMap([[0, 0, 0, 0], [1000, 0, 1, 0], [2000, 0, 2, 0]]), null, 'rooms in a row: mirrored or not can’t be told');
  });
  test('robot vacuum: only the room when the map can’t be lined up, from the map, an attribute or a current room sensor; else nothing', () => {
    const two = st([1, 1]); delete two['camera.map'].attributes.rooms[18]; assert.deepEqual(vacWhere(two, {}, ['camera.map'], rooms), { room: 'kitchen' });
    assert.deepEqual(vacWhere({ 'vacuum.r': { state: 'cleaning', attributes: { vacuum_room_name: 'main_bedroom' } } }, {}, ['vacuum.r'], rooms), { room: 'bed' });
    const s = v => ({ 'sensor.r_current_room': { state: v, attributes: {} } });
    assert.deepEqual([vacWhere(s('hall'), {}, ['sensor.r_current_room'], rooms), vacWhere(s('unknown'), {}, ['sensor.r_current_room'], rooms), vacWhere(s('Attic'), {}, ['sensor.r_current_room'], rooms), vacWhere({}, {}, ['x.y'], rooms)], [{ room: 'hall' }, null, null, null]);
    assert.equal(roomNamed('Küche', [{ id: 'k', name: 'kuche' }]).id, 'k'); assert.deepEqual(mapRooms({ 1: { name: 'A', x0: 5, y0: 1, x1: 2, y1: 3 }, 2: { x0: 1 } }), [{ name: 'A', x0: 2, y0: 1, x1: 5, y1: 3 }]);
    assert.deepEqual(vacSources('vacuum.r', ['vacuum.r', 'camera.m'], { 'vacuum.r': { device_id: 'd' }, 'sensor.r_current_room': { device_id: 'd' }, 'switch.r': { device_id: 'd' }, 'sensor.o': { device_id: 'e' } }), ['camera.m', 'vacuum.r', 'sensor.r_current_room']);
  });
}
test('replay the day: the state at a moment, and what no longer holds then left out', () => {
  const tr = trail([{ s: 'off', lu: 20 }, { s: 'on', lu: 10 }, { s: 'off', lc: 30 }, { s: 'on', lu: 40 }]);
  assert.deepEqual(tr, [[10000, 'on'], [20000, 'off'], [40000, 'on']]);
  assert.deepEqual([5e3, 1e4, 15e3, 2e4, 39e3, 9e9].map(t => stateAt(tr, t)), ['on', 'on', 'on', 'off', 'off', 'on']); assert.equal(stateAt([], 1), null); assert.equal(stateAt(undefined, 1), null);
  const L = { entity_id: 'light.a', state: 'on', attributes: { brightness: 3, friendly_name: 'A' } };
  assert.equal(pastState(L, 'on', 0), L); assert.equal(pastState(L, null, 0), L); assert.deepEqual(pastState(L, 'off', 0), { entity_id: 'light.a', state: 'off', attributes: { friendly_name: 'A' } });
});
test('replay the day: the days and times picked → what to play', () => {
  const now = +new Date(2026, 5, 10, 21, 30), T = (d, h, m = 0) => +new Date(2026, 5, d, h, m), R = (...a) => dayRange(...a, now), one = (d, a, b) => R(d, null, a, b);
  assert.deepEqual(one('2026-06-08', '20:00', '23:00'), { start: T(8, 20), end: T(8, 23) }); assert.deepEqual(one('2026-06-08', '00:00', '00:00'), { start: T(8, 0), end: T(9, 0) });
  assert.deepEqual(one('2026-06-08', '22:00', '06:15'), { start: T(8, 22), end: T(9, 6, 15) }); assert.deepEqual(R('2026-06-10', '2026-06-10', '20:00', '23:00'), { start: T(10, 20), end: now }); // past midnight; not past now
  assert.equal(one('2026-06-10', '22:00', '23:00'), null); assert.equal(one('2026-06-11', '00:00', '00:00'), null); assert.equal(one('', '1', '2'), null); assert.deepEqual(one('2026-06-08', '', null), { start: T(8, 0), end: T(9, 0) });
  // several days: from the first at its start time to the last at its end time (00:00: all of it)
  assert.deepEqual(R('2026-06-05', '2026-06-08', '00:00', '00:00'), { start: T(5, 0), end: T(9, 0) }); assert.deepEqual(R('2026-06-05', '2026-06-08', '22:00', '06:00'), { start: T(5, 22), end: T(8, 6) });
  assert.deepEqual(R('2026-06-05', '2026-06-10', '08:00', '00:00'), { start: T(5, 8), end: now }); assert.deepEqual([SPAN / 8, SPAN, SPAN * 4, SPAN * 31].map(playTime), [60, 60, 120, 300]);
});
test('replay the day: how high the sun stood (Riyadh at noon in June and December, night)', () => {
  const at = (iso, lat, lon) => sunHeight(Date.parse(iso), lat, lon);
  assert.ok(Math.abs(at('2026-06-21T08:55:00Z', 24.7, 46.7) - 88.7) < 1); assert.ok(Math.abs(at('2026-12-21T08:51:00Z', 24.7, 46.7) - 41.9) < 1); assert.ok(at('2026-06-21T21:00:00Z', 24.7, 46.7) < -30);
  const S = pastState({ entity_id: 'sun.sun', state: 'above_horizon', attributes: { elevation: 40 } }, null, Date.parse('2026-06-21T21:00:00Z'), { latitude: 24.7, longitude: 46.7 }); assert.equal(S.state, 'below_horizon'); assert.ok(S.attributes.elevation < -30);
});
test('curtains and blinds: the window they hang on, and their usual size', () => {
  const W = [[0, 0, 1.5, 0, 'w', 0], [1.5, 0, 3.5, 0, 'win', 0, { sill: 0.4, top: 1.05 }], [3.5, 0, 6, 0, 'w', 0], [0, 0, 0, 5, 'win', 0], [1.5, 0, 3.5, 0, 'win', 1]], on = (q, l = 0) => hangsOn(W, q, l);
  assert.deepEqual(on([1.35, 0, 3.65, 0]), { win: { sill: 0.4, top: 1.05 }, wall: 0 }); assert.deepEqual(on([1.35, 0.1, 3.65, 0.1]).wall, 0.1); // its own window; 10 cm into the room
  assert.deepEqual(on([0, 1, 0, 3]).win, { sill: 0.75, top: 1.35 }); assert.deepEqual(on([1.35, 0, 3.65, 0], 1).win, { sill: 0.75, top: 1.35 }); // up to the wall's top; the floor above
  assert.deepEqual(on([4, 0, 5, 0]), { win: null, wall: 0 }); assert.deepEqual(on([2, 2, 4, 2]), { win: null, wall: null }); // a plain wall; the middle of the room
  // the rod is just above the window, at most at the wall's top, and the curtain reaches the floor
  const C = (f, win) => { const { y, h } = curtainSize(f, win); return [y, h]; }, low = { sill: 0.4, top: 1.05 }, full = { sill: 0.75, top: 1.35 };
  assert.deepEqual([C({}, full), C({}, low), C({}, null)], [[1.35, 1.35], [1.1, 1.1], [1.35, 1.35]]);
  assert.deepEqual([C({ y: 0.9 }, full), C({ h: 0.8 }, full), C({ y: 1, h: 0.5 }, full), C({ y: 2.4, h: 2.2 }, full)], [[0.9, 0.9], [1.35, 0.8], [1, 0.5], [1.35, 1.35]]);
  // a blind covers its window; with only a height it still hangs from the window's top
  const B = (f, win) => { const { y, h } = blindSize(f, win); return [y, y + h].map(v => Math.round(v * 100) / 100); };
  assert.deepEqual([B({}, full), B({}, low), B({}, null)], [[0.75, 1.31], [0.4, 1.01], [0.75, 1.31]]); assert.deepEqual([B({ h: 0.3 }, low), B({ y: 0.2 }, low), B({ y: 0.5, h: 0.4 }, low)], [[0.71, 1.01], [0.2, 1.01], [0.5, 0.9]]);
  // never inside the wall it hangs on (an outer wall is 22 cm thick); a distance of its own is from the line it is drawn on
  assert.deepEqual([curtainInset({}, { wall: 0 }), curtainInset({}, { wall: 0.1 }), curtainInset({ inset: 0.02 }, { wall: 0 }), curtainInset({ inset: 0.3 }, { wall: 0 }), curtainInset({}, null)].map(v => Math.round(v * 100) / 100), [0.16, 0.06, 0.11, 0.3, 0.05]);
  const m = buildModel({ house: { rooms: [{ name: 'A', rects: [[0, 0, 6, 5]], furniture: [{ type: 'curtain', from: [1.35, 0], to: [3.65, 0] }, { type: 'blinds', from: [1.5, 0], to: [3.5, 0] }, { type: 'box', x: 1, z: 1 }] }], windows: [[1.5, 0, 3.5, 0, 0, 0.4, 1.05]] } }, { states: {} });
  assert.deepEqual(m.furniture.map(f => f.hang?.win), [low, low, undefined]);
});
test('curtains and blinds: the editor’s sliders save only the one moved, and nothing when it is as usual', () => {
  const hang = { win: { sill: 0.75, top: 1.35 }, wall: 0 }, f = { type: 'curtain', from: [0, 0], to: [2, 0] }, own = () => { const { type, from, to, ...o } = f; return o; };
  const move = (o, h = hang) => { const now = drapeNow(f, h); drapeSet(f, now, { ...now, ...o }, h); return own(); };
  assert.deepEqual(drapeNow(f, hang), { y: 1.35, h: 1.35, inset: 0.05 });
  assert.deepEqual(move({ y: 1 }), { y: 1 }); assert.deepEqual(drapeNow(f, hang), { y: 1, h: 1, inset: 0.05 }); // a lower rod: the length shown follows, not saved
  assert.deepEqual(move({ y: 1.2 }), { y: 1.2 }); assert.deepEqual(move({ h: 0.6 }), { y: 1.2, h: 0.6 }); assert.deepEqual(move({ inset: 0.2 }), { y: 1.2, h: 0.6, inset: 0.31 }); assert.equal(drapeNow(f, hang).inset, 0.2);
  assert.deepEqual(move({ h: 1.2 }), { y: 1.2, inset: 0.31 }); assert.deepEqual(move({ y: 1.35, inset: undefined }), {}); assert.deepEqual(move({}), {}); // back as usual, or emptied
  f.type = 'blinds'; assert.deepEqual(drapeNow(f, hang), { y: 0.75, h: 0.56 }); assert.deepEqual(move({ y: 0.5 }), { y: 0.5 }); assert.equal(drapeNow(f, hang).h, 0.81); assert.deepEqual(move({ y: 0.75 }), {}); assert.deepEqual(move({ h: 0.3 }), { h: 0.3 }); assert.equal(drapeNow(f, hang).y, 1.01);
});
test('floor plan photo: its size from a wall of a known length, and only a picture is kept', () => {
  const p = photoOk({ src: 'data:image/jpeg;base64,AA==', ar: 0.5, x: 0, z: 0, w: 12 });
  assert.deepEqual([p.op, photoScale(p, [2, 1], [5, 1], 6)].map(x => (typeof x === 'object' ? [x.w, x.x, x.z] : x)), [0.5, [24, -2, -1]]);
  assert.equal(photoScale(p, [2, 1], [2, 1], 6), p); assert.equal(photoScale(p, [2, 1], [5, 1], 0), p);
  assert.deepEqual([photoOk(null), photoOk({ src: 'https://x/y.png' }), photoOk({ src: 'data:image/svg+xml;base64,AA==' }), photoOk({ src: 'data:image/png;base64,AA\"onload=' })], [null, null, null, null]);
});
/* ---------------- radiators, fans, speakers, desks, computers… and who is in bed ---------------- */
{
  const U = { p: '%', c: '°C', w: 'W', cm: 'cm', min: 'min' };
  // 'number.desk_height': ['73', { … }] → what gadgets.js reads: { id, d, k, st }
  const ents = o => Object.entries(o).map(([id, v]) => { const [state, attributes = {}] = Array.isArray(v) ? v : [v]; return { id, d: id.split('.')[0], k: id.split('.')[1], st: { state: String(state), attributes, last_changed: '2026-01-01T00:00:00Z' } }; });
  const G = (type, o, f = {}, now) => gadgetState(type, ents(o), { type, ...f }, now), role = (type, o) => Object.fromEntries(Object.entries(gadgetRoles(type, ents(o))).filter(([k]) => k !== 'presets').map(([k, e]) => [k, e.id]));
  test('radiator and thermostat: how far the valve is open, else what the thermostat does', () => {
    const cl = (mode, cur, set, a) => ({ 'climate.trv': [mode, { current_temperature: cur, temperature: set, hvac_modes: ['heat', 'off'], ...a }] });
    assert.deepEqual([G('radiator', { ...cl('heat', 20, 22), 'sensor.trv_valve_position': ['62', { unit_of_measurement: U.p }] })].map(s => [s.on, s.valve, s.heat]), [[true, 62, 0.62]]);
    assert.equal(G('radiator', { ...cl('off', 20, 22), 'sensor.trv_valve_position': ['62', { unit_of_measurement: U.p }] }).on, false, 'off is cold, whatever the valve last said');
    const h = G('radiator', cl('heat', 19, 22)); assert.ok(h.on && h.heat > 0.9 && h.valve == null); assert.equal(G('radiator', cl('heat', 22.4, 22)).on, false); assert.equal(G('radiator', cl('heat', 22.4, 22, { hvac_action: 'heating' })).on, true, 'its own word wins');
    assert.equal(G('radiator', { 'number.valve': ['30', { min: 0, max: 100, unit_of_measurement: U.p }] }).heat, 0.3); assert.equal(G('radiator', { 'switch.heater': 'on' }).heat, 1); assert.equal(G('radiator', { 'switch.heater': 'on', 'sensor.heater_power': ['1', { device_class: 'power', unit_of_measurement: U.w }] }).on, false, 'a plug that is on but draws nothing');
    const t = (mode, a) => climateState(ents({ 'climate.x': [mode, a] })[0]);
    assert.deepEqual([t('heat', { current_temperature: 19, temperature: 21 }).action, t('cool', { current_temperature: 26, temperature: 23 }).action, t('heat', { current_temperature: 21, temperature: 21 }).action, t('off', {}).action, t('dry', {}).action, t('unavailable', {}).action], ['heating', 'cooling', 'idle', 'off', 'drying', 'off']);
    const two = t('heat_cool', { current_temperature: 27, target_temp_low: 20, target_temp_high: 25 }); assert.deepEqual([two.action, two.low, two.high, two.set], ['cooling', 20, 25, null]); assert.deepEqual([t('heat', { current_temperature: 70, temperature: 72 }).min, t('heat', { current_temperature: 20, temperature: 21 }).min], [45, 7], '°F and °C');
    assert.equal(G('thermostat', { ...cl('heat', 19, 22), 'sensor.trv_humidity': ['41', { device_class: 'humidity', unit_of_measurement: U.p }] }).hum, 41);
  });
  test('fans, purifiers, humidifiers, ventilation: on, speed, swing, air and tank, whatever the brand gives', () => {
    const F = (o, t = 'pedestal') => { const s = G(t, o); return [s.on, s.speed, s.osc]; };
    assert.deepEqual(F({ 'fan.a': ['on', { percentage: 40, oscillating: true }] }), [true, 40, true]); assert.deepEqual(F({ 'fan.a': ['on', { preset_mode: 'high', preset_modes: ['low', 'mid', 'high'] }], 'switch.a_oscillation': 'on' }), [true, 100, true]);
    assert.deepEqual(F({ 'switch.fan_plug': 'on' }), [true, 60, false], 'a fan on a smart plug'); assert.equal(F({ 'switch.fan_plug': 'on', 'sensor.fan_plug_power': ['0', { device_class: 'power', unit_of_measurement: U.w }] })[0], true, 'its power comes later: the plug alone says it is on'); assert.deepEqual(F({ 'fan.a': ['on', { percentage: 0 }] }), [true, 60, false], 'just switched on, its speed not reported yet'); assert.equal(F({ 'fan.a': ['off', { percentage: 40 }] })[0], false);
    assert.deepEqual(['8', '20', '60', 'unavailable'].map(v => G('purifier', { 'fan.p': 'on', 'sensor.p_pm25': [v, { device_class: 'pm25' }] }).air), ['good', 'fair', 'poor', null]); assert.equal(airLevel(null), null);
    const h = G('humidifier', { 'humidifier.h': ['on', { humidity: 50, current_humidity: 41, mode: 'boost', available_modes: ['auto', 'boost'] }], 'sensor.h_water_level': ['70', { unit_of_measurement: U.p }] }); assert.deepEqual([h.on, h.target, h.hum, h.tank, h.level], [true, 50, 41, 70, 1]);
    assert.equal(G('humidifier', { 'humidifier.h': ['on', { action: 'idle' }] }).on, false, 'on, but at its target'); assert.equal(G('dehumidifier', { 'humidifier.d': 'on', 'binary_sensor.d_tank_full': 'on' }).tank, 100); assert.equal(G('humidifier', { 'humidifier.h': 'on', 'binary_sensor.h_water_empty': 'on' }).tank, 2);
    const v = G('ventilation', { 'fan.v': ['on', { percentage: 50, preset_mode: 'normal' }], 'sensor.v_outdoor_temperature': ['6.2', { unit_of_measurement: U.c }], 'sensor.v_supply_temperature': ['18', { unit_of_measurement: U.c }], 'sensor.v_co2': ['720', { device_class: 'carbon_dioxide' }] }); assert.deepEqual([v.on, v.speed, v.tOut, v.tIn, v.co2, v.preset], [true, 50, 6.2, 18, 720, 'normal']);
    assert.deepEqual([wordLevel('low'), wordLevel('Off'), wordLevel('2', ['1', '2', '3', '4']), wordLevel('unknown')], [0.33, 0, 0.5, null]);
    assert.equal(role('pedestal', { 'fan.a': 'on', 'switch.a_child_lock': 'on', 'switch.a_display': 'on' }).power, undefined, 'a child lock is not its power');
  });
  test('a desk’s real height: from its number, a sensor in any unit, or how far its cover is up', () => {
    const D = (o, f) => { const s = G('desk', o, f); return Math.round(s.h * 1000) / 1000; }, L = u => ({ unit_of_measurement: u });
    assert.deepEqual([D({ 'number.desk_height': ['112', { ...L('cm'), min: 62, max: 128 }] }), D({ 'sensor.desk_height': ['1120', L('mm')] }), D({ 'sensor.desk_height': ['1.12', L('m')] }), D({ 'sensor.desk_height': ['44', L('in')] }), D({ 'cover.desk': ['open', { current_position: 0 }] }), D({ 'cover.desk': ['open', { current_position: 100 }] })], [1.12, 1.12, 1.12, 1.118, 0.62, 1.27]);
    assert.equal(D({}, { h: 0.8 }), 0.8); assert.equal(D({ 'number.desk_height': ['unavailable', L('cm')] }), 0.72, 'no reading: its usual height'); assert.equal(D({ 'sensor.desk_height': ['900', L('cm')] }), 1.4, 'never through the ceiling');
    assert.equal(G('desk', { 'cover.desk': ['opening', { current_position: 40 }] }).way, 1); assert.deepEqual(Object.keys(role('desk', { 'number.desk_height': ['73', L('cm')], 'button.desk_stand': 'unknown', 'button.desk_sit': 'unknown', 'button.desk_save_memory': 'unknown' })).sort(), ['heightN', 'sit', 'stand'], 'saving a height is no way to move it');
  });
  test('speakers, computers, 3D printers and aquariums', () => {
    const s = G('speaker', { 'media_player.s': ['playing', { volume_level: 0.35, media_title: 'Song', media_artist: 'Band' }] }); assert.deepEqual([s.on, s.vol, s.title, s.who], [true, 35, 'Song', 'Band']); assert.equal(G('speaker', { 'media_player.s': ['paused', { volume_level: 0.35 }] }).on, false); assert.equal(G('speaker', { 'media_player.s': ['playing', { volume_level: 0.35, is_volume_muted: true }] }).vol, 0);
    const pc = o => G('pc', o).on; assert.deepEqual([pc({ 'switch.pc': 'on' }), pc({ 'device_tracker.pc': 'not_home' }), pc({ 'binary_sensor.pc_online': 'on' }), pc({ 'switch.pc': 'on', 'sensor.pc_power': ['4', { device_class: 'power', unit_of_measurement: U.w }] }), pc({ 'sensor.pc_cpu_usage': ['unavailable', { unit_of_measurement: U.p }] })], [true, false, true, false, false]); assert.equal(G('minipc', { 'sensor.nas_cpu_usage': ['12', { unit_of_measurement: U.p }] }).load, 12);
    const P = (status, p, o = {}) => { const x = G('printer', { ...(status ? { 'sensor.p_print_status': status } : {}), 'sensor.p_print_progress': [p, { unit_of_measurement: U.p }], ...o }); return [x.stage, x.on, x.p, x.left]; };
    assert.deepEqual(P('running', '64', { 'sensor.p_remaining_time': ['92', { unit_of_measurement: U.min }] }), ['run', true, 64, 92]); assert.deepEqual(P('paused', '64'), ['pause', false, 64, null]); assert.deepEqual(P('finish', '100'), ['done', false, 100, null]); assert.deepEqual(P('idle', '64'), ['idle', false, 0, null], 'the last print’s progress is not a print'); assert.equal(P(null, '20')[0], 'run', 'progress alone');
    const now = Date.parse('2026-01-01T10:00:10Z'), A = G('aquarium', { 'light.a': ['on', { rgb_color: [0, 80, 255], brightness: 128 }], 'switch.a_pump': 'off', 'button.a_feed': '2026-01-01T10:00:00Z', 'sensor.a_ph': ['7.2', { device_class: 'ph' }] }, {}, now); assert.deepEqual([A.on, A.color, A.pump, A.feed, Math.round(A.bri)], [true, '#0050ff', false, true, 50]); assert.equal(G('aquarium', { 'light.a': 'on', 'button.a_feed': '2026-01-01T10:00:00Z' }, {}, now + 6e4).feed, false);
  });
  test('gadgets: each integration’s own keys (Proxmox, Synology, System Bridge, Glances, printers, aquarium, ventilation)', () => {
    const p = { unit_of_measurement: U.p }, c = { unit_of_measurement: U.c, device_class: 'temperature' }, on = (t, o) => G(t, o).on;
    assert.deepEqual([on('minipc', { 'binary_sensor.node_backup_status': ['off', { device_class: 'problem' }], 'sensor.node_status': 'online', 'sensor.node_cpu': ['12', p] }), on('minipc', { 'sensor.node_status': 'offline', 'sensor.node_cpu': ['12', p] }), on('minipc', { 'sensor.container_state': 'exited' })], [true, false, false], 'a backup is not whether it is online');
    assert.deepEqual(role('minipc', { 'sensor.cpu_other_load': ['1', p], 'sensor.cpu_user_load': ['2', p], 'sensor.cpu_total_load': ['8', p], 'sensor.cpu_5min_load': ['3', p], 'sensor.memory_real_usage': ['40', p], 'sensor.volume_percentage_used': ['61', p] }), { cpu: 'sensor.cpu_total_load', mem: 'sensor.memory_real_usage', disk: 'sensor.volume_percentage_used' });
    assert.deepEqual(role('pc', { 'binary_sensor.power_ac_connected': 'on', 'binary_sensor.battery_is_charging': ['off', { device_class: 'battery_charging' }], 'sensor.gpu_memory_usage': ['9', p], 'sensor.memory_used': ['50', p], 'switch.keep_awake': 'off' }), { mem: 'sensor.memory_used' }); assert.equal(role('minipc', { 'sensor.containers_cpu_usage': ['90', p], 'sensor.cpu_usage': ['7', p] }).cpu, 'sensor.cpu_usage');
    const P = o => { const s = G('printer', o); return [s.stage, s.p]; }, R = o => { const { nozzle, bed, status } = role('printer', o); return [nozzle, bed, status]; };
    assert.deepEqual(P({ 'sensor.status': 'printing_from_sd', 'sensor.job_percentage': ['41', p], 'sensor.actual_tool0_temp': ['210', c] }), ['run', 41]); assert.deepEqual(P({ 'sensor.job_phase': 'building', 'sensor.job_status': 'building', 'sensor.progress': ['5', p] }), ['run', 5]);
    assert.deepEqual(R({ 'sensor.max_platform_temperature': ['100', c], 'sensor.max_extruder_temperature': ['280', c], 'sensor.platform_temperature': ['60', c], 'sensor.extruder': ['215', c] }), ['sensor.extruder', 'sensor.platform_temperature', undefined]);
    assert.deepEqual(P({ 'sensor.printer_state': 'ready', 'sensor.current_print_state': 'printing', 'sensor.progress': ['33', p] }), ['run', 33], 'its print before the printer'); assert.equal(R({ 'sensor.idle_timeout_state': 'Ready', 'sensor.print_state': 'printing' })[2], 'sensor.print_state');
    const key = (id, k, v) => ({ id, d: 'sensor', k, st: { state: v, attributes: c, last_changed: '' } }), M = gadgetRoles('printer', [key('sensor.voron_heater_bed_temperature', 'heater_temperature', '60'), key('sensor.voron_extruder_temperature', 'heater_temperature', '210')]); assert.deepEqual([M.bed.id, M.nozzle.id], ['sensor.voron_heater_bed_temperature', 'sensor.voron_extruder_temperature'], 'one key for every heater');
    assert.equal(G('aquarium', { 'light.tank': 'on', 'climate.heater': ['auto', { current_temperature: 24.2, temperature: 25 }] }).temp, 24.2); assert.equal(on('ventilation', { 'switch.flow_in': 'on', 'switch.flow_out': 'off' }), true); assert.equal(role('ventilation', { 'sensor.boiler_supply_temperature': ['60', c], 'sensor.supply_air_temperature': ['19', c] }).tIn, 'sensor.supply_air_temperature');
    assert.equal(role('humidifier', { 'humidifier.h': 'on', 'select.h_light_level': 'low', 'select.h_mist_level': 'high' }).levelS, 'select.h_mist_level');
  });
  test('gadgets: a state is redrawn only when what it shows changes; a device that is gone says so', () => {
    const o = { 'fan.a': ['on', { percentage: 40 }] }; assert.equal(gadgetSig(G('pedestal', o)), gadgetSig(G('pedestal', o))); assert.notEqual(gadgetSig(G('pedestal', o)), gadgetSig(G('pedestal', { 'fan.a': ['on', { percentage: 60 }] })));
    for (const t of GADGETS) { const s = G(t, { 'switch.gone': 'unavailable' }); assert.ok(!/NaN|undefined/.test(gadgetSig(s)), t); if (!['pc', 'minipc'].includes(t)) assert.equal(s.offline, true, t); assert.ok(!/NaN/.test(gadgetSig(G(t, {}))), t); }
  });
  test('who is in bed: a side each, one sensor for both, or a pressure mat above its threshold', () => {
    const st = o => { const m = Object.fromEntries(ents(o).map(e => [e.id, e.st])); return id => m[id]; }, B = (f, o) => { const r = bedState({ type: 'bed', ...f }, st(o)); return r && [r.isLeft, r.isRight, r.n]; }, occ = v => [v, { device_class: 'occupancy' }];
    assert.deepEqual(B({ left: 'binary_sensor.l', right: 'binary_sensor.r' }, { 'binary_sensor.l': occ('on'), 'binary_sensor.r': occ('off') }), [true, false, 1]); assert.deepEqual(B({ entities: ['binary_sensor.bed'] }, { 'binary_sensor.bed': occ('on') }), [true, true, 1]);
    assert.deepEqual(B({ left: 'sensor.mat', threshold: 20 }, { 'sensor.mat': '19' }), [false, false, 0]); assert.deepEqual(B({ left: 'sensor.mat', threshold: 20 }, { 'sensor.mat': '45' }), [true, false, 1]); assert.equal(B({ entities: ['light.lamp'] }, { 'light.lamp': 'on' }), null, 'its lamp is not who is in it');
    assert.deepEqual(bedSensors({ entities: ['binary_sensor.bed_left', 'binary_sensor.bed_right', 'light.lamp'] }, st({ 'binary_sensor.bed_left': occ('on'), 'binary_sensor.bed_right': occ('on'), 'light.lamp': 'on' })), { left: 'binary_sensor.bed_left', right: 'binary_sensor.bed_right', all: [] }); assert.equal(bedState({ left: 'binary_sensor.l' }, st({ 'binary_sensor.l': 'unavailable' })).isLeft, false);
  });
  test('gadgets in a house: they stand on what is under them, a desk takes its things along, and take the room’s own device', () => {
    const at = (entity_id, state, attributes = {}, device_id) => [entity_id, { entity_id, state, attributes: { friendly_name: entity_id, ...attributes }, last_changed: '', last_updated: '' }, device_id], list = [at('climate.den', 'heat', { hvac_modes: ['heat', 'off'], temperature: 21, current_temperature: 20 }), at('media_player.den', 'playing', { device_class: 'speaker' }), at('fan.pure', 'on', { percentage: 30 }, 'pure'), at('sensor.pure_pm25', '9', { device_class: 'pm25' }, 'pure')];
    const h = { states: Object.fromEntries(list.map(([id, s]) => [id, s])), entities: Object.fromEntries(list.map(([id, , d]) => [id, { entity_id: id, area_id: 'den', device_id: d, platform: 'x' }])), devices: { pure: { id: 'pure', name: 'Air Purifier', area_id: 'den' } }, areas: { den: { area_id: 'den', name: 'Den' } }, floors: {} };
    const m = buildModel({ house: { rooms: [{ name: 'Den', area: 'den', rects: [[0, 0, 6, 5]], furniture: [{ type: 'desk', x: 2, z: 1, w: 1.6, d: 0.75 }, { type: 'minipc', x: 2.4, z: 1 }, { type: 'table', x: 4, z: 3, w: 1, d: 1, h: 0.4 }, { type: 'speaker', style: 'smart', x: 4, z: 3 }, { type: 'speaker', x: 0.3, z: 4 }, { type: 'thermostat', x: 5.9, z: 1, facing: 'w' }, { type: 'radiator', x: 3, z: 4.8, facing: 'n' }, { type: 'purifier', x: 5, z: 4 }, { type: 'bed', x: 1, z: 3, left: 'binary_sensor.none' }] }] } }, h), f = m.furniture;
    assert.deepEqual([f[1].y, f[1].onDesk, f[3].y, f[3].onDesk], [0.72, 0, 0.4, undefined]); assert.deepEqual([f[5], f[6], f[3], f[4]].map(x => x.entities), [['climate.den'], ['climate.den'], ['media_player.den'], ['media_player.den']]); assert.ok(f[7].entities.length && f[7].entities.every(id => /pure/.test(id))); assert.equal(f[8].occ, false); assert.ok(!m.rooms[0].ac, 'a heating thermostat drawn on the wall is no air conditioner');
    assert.deepEqual(gadgetBox({ type: 'radiator', w: 1.4, facing: 'n' })[0], 1.4); const r = gadgetBox({ type: 'radiator', facing: 'n' }); assert.deepEqual(gadgetBox({ type: 'radiator', facing: 'e' }), [r[1], r[0]]); for (const t of GADGETS) for (const wall of [0.6, 1.35, 2.6]) { const y = gadgetY({ type: t }, wall), H = gadgetH({ type: t }, wall); assert.ok(y >= 0 && H > 0 && (y === 0 || y + H <= Math.max(wall, 0.1 + H) + 1e-9), `${t} hangs above a ${wall} m wall`); }
  });
  test('gadgets on their card: every reading in its place, and nothing twice', () => {
    const H = { states: {}, entities: {}, devices: { p: { id: 'p', name: 'Printer' } }, areas: {} }, add = o => { for (const e of ents(o)) { H.states[e.id] = { entity_id: e.id, ...e.st }; H.entities[e.id] = { entity_id: e.id, device_id: 'p', platform: 'x' }; } };
    add({ 'sensor.p_print_status': 'running', 'sensor.p_print_progress': ['64', { unit_of_measurement: '%' }], 'button.p_pause': 'unknown', 'sensor.p_wifi_signal': ['-60', { unit_of_measurement: 'dBm' }], 'sensor.p_total_usage': ['120', { unit_of_measurement: 'h' }] });
    const a = pieceDevice(H, 'printer', ['sensor.p_print_progress']); assert.deepEqual([a.kind, a.ids.length], ['printer', 5], 'any of its entities brings the whole device'); const d = readDevice(H, a); assert.equal(d.G.p, 64); const rest = [...d.options, ...d.buttons, ...d.usage, ...d.care, ...d.more], used = Object.values(d.G.R).flat().filter(Boolean).map(e => e.id); assert.equal(new Set([...rest, ...used]).size, rest.length + used.length); assert.equal(new Set([...rest, ...used]).size, 5);
  });
  test('gadget pictures: drawn for every kind, on, off and with no reading', () => {
    for (const k of [...GADGETS.filter(k => k !== 'thermostat'), 'bed']) for (const o of [{ run: true, h: 112, p: 64, fill: 50, left: true }, { off: true }, {}]) { const s = devArt(k, o); assert.ok(/^<svg/.test(s) && !/NaN|undefined|null/.test(s), k); }
  });
}
test('stairs that turn: every step inside its box, higher one after the other, and the hole over the flight that goes down', () => {
  for (const shape of STAIR_SHAPES) for (const turn of ['right', 'left']) for (const [A, B] of [[2, 3], [3, 2], [2.4, 2.4]]) for (const n of [8, 12, 15]) {
    const P = stairPlan(shape, A, B, n, turn), name = `${shape} ${turn} ${A}×${B} ${n}`; if (shape === 'spiral') { assert.deepEqual([P.R, P.sweep > 0], [Math.min(A, B) / 2, turn === 'right'], name); continue; }
    assert.deepEqual(P.steps.map(s => s.n), P.steps.map((_, i) => i + 1), name); assert.equal(P.steps.length, n, name); assert.equal(P.steps.filter(s => s.landing).length, 1, name); for (const s of P.steps) assert.ok(s.w > 0.05 && s.d > 0.05 && Math.abs(s.x) + s.w / 2 <= A / 2 + 1e-9 && Math.abs(s.z) + s.d / 2 <= B / 2 + 1e-9, `${name}: step ${s.n} sticks out`);
    const l = stairPlan(shape, A, B, n, turn === 'left' ? 'right' : 'left'); assert.ok(Math.abs(l.steps[0].x + P.steps[0].x) < 1e-9, `${name}: left is the mirror of right`);
  }
  const f = { x0: 1, z0: 2, x1: 3, z1: 5, axis: 'z', shape: 'u', steps: 12 }; assert.deepEqual(stairWell({ ...f, mode: 'down' }), [1, 2, 3, 5]); assert.equal(stairWell({ ...f, shape: 'l', mode: 'split' }), null);
  for (const axis of ['x', 'z']) for (const reverse of [true, false]) for (const turn of ['right', 'left']) { const w = stairWell({ ...f, axis, reverse, turn, mode: 'split' }); assert.ok(w[0] >= 1 - 1e-9 && w[1] >= 2 - 1e-9 && w[2] <= 3 + 1e-9 && w[3] <= 5 + 1e-9 && (w[2] - w[0]) * (w[3] - w[1]) < 3.1 && w[2] > w[0] && w[3] > w[1], `${axis} ${reverse} ${turn}: ${w}`); const L = stairLines({ ...f, axis, reverse, turn }).flat(); assert.ok(L.length > 40 && L.every(Number.isFinite)); }
  const room = s => buildModel({ house: { rooms: [{ name: 'Stairs', rects: [[0, 0, 2, 3]], stairs: s }, { name: 'Stairs', id: 'up', level: 1, rects: [[0, 0, 2, 3]], stairs: s }] } }, { states: {}, entities: {}, devices: {}, areas: {}, floors: {} }).furniture.filter(x => x.type === 'stairs');
  const [lo, up] = room({ shape: 'u', turn: 'left', rail: 'glass' }); assert.deepEqual([lo.shape, lo.turn, lo.rail, lo.mode, up.mode, lo.steps], ['u', 'left', 'glass', 'up', 'down', 12]); assert.equal(turns(room(true)[0]), false, 'a plain flight stays as it was');
});
// what hangs on a wall: its back on the wall's face (an outer wall is thicker), and an extractor's way out only where the other side is outside
test('a thermostat and an extractor on their wall: how far they come out of it, and where an extractor blows', () => {
  const M = buildModel({ house: { rooms: [{ name: 'Bath', rects: [[0, 0, 4, 3]], furniture: [{ type: 'extractor', x: 1, z: 0.1, facing: 's' }, { type: 'extractor', x: 1, z: 2.9, facing: 'n' }, { type: 'extractor', x: 3.9, z: 1.5, facing: 'w' }, { type: 'thermostat', x: 0.085, z: 1.5, facing: 'e' }, { type: 'thermostat', x: 2, z: 1.5, facing: 's' }, { type: 'extractor', x: 2, z: 1.5, style: 'ceiling' }] }, { name: 'Bedroom', rects: [[0, 3, 4, 6]] }, { name: 'Terrace', rects: [[4, 0, 7, 3]] }] } }, hass);
  const at = v => (v == null ? v : Math.round(v * 100) / 100), [outer, inner, terrace, th, loose, ceiling] = M.furniture.filter(f => ['extractor', 'thermostat'].includes(f.type)).map(f => f.mount && [at(f.mount.push), at(f.mount.out)]);
  assert.deepEqual(outer, [0.05, 0.26], 'an outer wall: on its face, its vent on the outside'); assert.deepEqual(inner, [0, null], 'a wall to another room: no way out');
  assert.deepEqual(terrace, [0, 0.16], 'a wall to a terrace: it blows out there'); assert.equal(th[0], 0.05, 'a thermostat comes out of a thick wall'); assert.deepEqual([loose, ceiling], [undefined, undefined], 'on no wall, or in the ceiling: where it is');
});
// a tap shows at once (soon.js), and a plug's power reading counts only once it has caught up with its switch (relay.js)
test('switched from the card: shown as asked until Home Assistant reports it, for lights, switches and fans only', () => {
  const st = (state, o) => ({ state, attributes: { friendly_name: 'X' }, last_changed: 'then', ...o }), H = { 'switch.fan': st('on'), 'light.a': st('off'), 'light.b': st('on'), 'light.c': st('unavailable'), 'lock.door': st('locked'), 'cover.gate': st('open') };
  assert.deepEqual(asked('toggle', ['switch.fan', 'light.a', 'light.c', 'lock.door', 'cover.gate', 'switch.gone'], H), [['switch.fan', 'off'], ['light.a', 'on']]);
  assert.deepEqual(asked('turn_off', ['light.a', 'light.b'], H), [['light.b', 'off']], 'the room\'s lights off: only those that are on'); assert.deepEqual(asked('press', ['switch.fan'], H), []);
  const S = { want: 'off', was: 'on', at: 'now', until: 1000 };
  assert.deepEqual([toCome(S, st('on'), 500), toCome(S, st('on'), 1000), toCome(S, st('off'), 500), toCome(S, st('unavailable'), 500), toCome(S, undefined, 500)], [true, false, false, false, false], 'until reported, out of time, or gone');
  const seen = soonState(H['switch.fan'], S); assert.deepEqual([seen.state, seen.last_changed, seen.attributes === H['switch.fan'].attributes, H['switch.fan'].state], ['off', 'now', true, 'on']);
});
test('a plug just switched on: believed until its power reading has had the time to follow', () => {
  const now = Date.parse('2026-06-01T12:00:00Z'), ago = s => new Date(now - s * 1000).toISOString(), sw = s => ({ state: 'on', attributes: {}, last_changed: ago(s) }), pw = (w, s) => ({ state: String(w), attributes: { device_class: 'power', unit_of_measurement: 'W' }, last_updated: ago(s) });
  assert.deepEqual([caughtUp(sw(5), pw(0, 90), now), caughtUp(sw(5), pw(0, 2), now), caughtUp(sw(70), pw(0, 90), now), caughtUp({}, {}, now)], [false, true, true, true]);
  const look = (kind, s, m) => { const H = { states: { 'switch.plug': sw(s), 'sensor.plug_power': m }, entities: {}, devices: {} }; return readDevice(H, { ids: ['switch.plug', 'sensor.plug_power'], kind, f: { type: kind, entities: ['switch.plug', 'sensor.plug_power'] } }, now).stage; };
  assert.deepEqual(['radiator', 'speaker', 'fireplace', 'kettle', 'extractor', 'wallfan'].map(k => look(k, 5, pw(0, 90))), ['run', 'run', 'run', 'on', 'run', 'run'], 'just switched on');
  assert.deepEqual(['radiator', 'speaker', 'fireplace', 'kettle', 'extractor', 'wallfan'].map(k => look(k, 70, pw(0, 90))), ['off', 'off', 'off', 'idle', 'run', 'run'], 'a minute later and it draws nothing: a fan still follows its switch');
  const off = (kind, w) => { const H = { states: { 'switch.plug': { ...sw(5), state: 'off' }, 'sensor.plug_power': pw(w, 90) }, entities: {}, devices: {} }; return readDevice(H, { ids: ['switch.plug', 'sensor.plug_power'], kind, f: { type: kind, entities: ['switch.plug', 'sensor.plug_power'] } }, now).stage; };
  assert.deepEqual(['radiator', 'speaker', 'fireplace', 'kettle', 'washer', 'pc', 'extractor'].map(k => off(k, 900)), Array(7).fill('off'), 'switched off: off at once, whatever its last power reading');
  assert.equal(look('washer', 9000, pw(300, 2)), 'run'); assert.equal(look('washer', 9000, pw(1, 2)), 'idle', 'a washing machine left on its plug: its power says when it washes');
});
// a relay with several channels (a Shelly 2.5: a light on one, the bathroom fan on the other): each piece follows its own channel's readings
{
  const P = { device_class: 'power', unit_of_measurement: 'W' }, J = { device_class: 'energy', unit_of_measurement: 'kWh' }, N = 'Shelly 2.5 master room', o = 'shelly_2_5_master_room';
  const mk = (list, devs = { d: N }) => { const H = { states: {}, entities: {}, areas: { bath: { area_id: 'bath', name: 'Bath' } }, devices: Object.fromEntries(Object.entries(devs).map(([id, name]) => [id, { id, name, area_id: 'bath', ...(id !== 'd' ? { parent_device_id: 'd' } : {}) }])) };
    for (const [id, state, name, a = {}, dev = 'd', platform = 'shelly'] of list) { H.states[id] = { entity_id: id, state: String(state), attributes: { friendly_name: name, ...a } }; H.entities[id] = { entity_id: id, device_id: dev, platform }; } return H; };
  const usage = (p, f) => [[`sensor.${o}_power`, p, `${N} Power`, P], [`sensor.${o}_energy`, 0, `${N} Energy`, J], [`sensor.${o}_fan_power`, f, `${N} Fan power`, P], [`sensor.${o}_fan_energy`, 0.17, `${N} Fan energy`, J], [`button.${o}_restart`, 'unknown', `${N} Restart`]];
  const see = (H, type, id) => { const f = { type, entities: [id] }, a = pieceDevice(H, type, [id], deviceIndex(H)), d = readDevice(H, { ids: a.ids, kind: a.kind, f }); return [d.stage === 'run', ...a.ids.slice(1).map(x => x.split('.')[1].replace(`${o}_`, ''))]; };
  const fan = (state, p, f, sw = [`switch.${o}_fan`, state, `${N} Fan`]) => see(mk([sw, ...usage(p, f)]), 'extractor', sw[0]), mine = ['fan_power', 'fan_energy'];
  test('a relay with two channels: a fan on one is on whatever the other one draws, and shows its own power only', () => {
    assert.deepEqual(fan('on', 0, 11.2), [true, ...mine], 'the fan runs, the other channel is at 0 W'); assert.deepEqual(fan('off', 40, 0), [false, ...mine], 'off, while the light is on');
    assert.deepEqual(fan('on', 40, 0), [true, ...mine], 'switched on, its power not reported yet: its switch alone counts'); assert.deepEqual(fan('off', 40, 11.2), [false, ...mine], 'switched off, its last reading still there'); assert.deepEqual(fan('on', 0, 11.2, ['switch.bathroom_fan', 'on', 'Bathroom fan']), [true, ...mine], 'the switch renamed');
    assert.deepEqual(fan('on', 0, 11.2, ['switch.exhaust', 'on', 'Exhaust']), [true], 'nothing tells the channels apart: the switch is believed');
    for (const other of [[`switch.${o}`, 'off', N], [`light.${o}`, 'off', N, {}, 'd', 'switch_as_x']]) assert.deepEqual(see(mk([other, [`switch.${o}_fan`, 'on', `${N} Fan`], ...usage(0, 11.2)]), 'extractor', `switch.${o}_fan`), [true, ...mine], other[0]);
    assert.deepEqual(see(mk([['fan.bathroom', 'on', 'Bathroom fan', {}, 'd', 'switch_as_x'], ...usage(0, 11.2)]), 'extractor', 'fan.bathroom'), [true, ...mine], 'the switch shown as a fan');
  });
  test('…the other pieces too; channels told apart by a number, or by a device of their own; a single plug as before', () => {
    for (const t of ['radiator', 'pc', 'speaker', 'printer', 'kettle', 'coffee', 'fireplace', 'wallfan']) assert.deepEqual(see(mk([[`switch.${o}_fan`, 'on', `${N} Fan`], ...usage(0, 1500)]), t, `switch.${o}_fan`), [true, ...mine], t);
    const ch = [1, 2].flatMap(n => [[`switch.relay_2_5_channel_${n}`, 'on', `Relay 2.5 channel ${n}`], [`sensor.relay_2_5_channel_${n}_power`, n === 2 ? 30 : 0, `Relay 2.5 channel ${n} power`, P]]);
    assert.deepEqual([1, 2].map(n => see(mk(ch), 'radiator', `switch.relay_2_5_channel_${n}`)), [[false, 'relay_2_5_channel_1_power'], [true, 'relay_2_5_channel_2_power']]);
    assert.deepEqual(see(mk([['switch.a', 'on', 'Fan', {}, 'c2'], ['sensor.p1', 0, 'Power', P, 'c1'], ['sensor.p2', 11, 'Power', P, 'c2']].concat([['sensor.e1', 0, 'Energy', J, 'c1'], ['sensor.e2', 1, 'Energy', J, 'c2']]), { d: 'Shelly', c1: 'Light', c2: 'Fan' }), 'extractor', 'switch.a'), [true, 'p2', 'e2']);
    const plug = (w, t = 'radiator', on = 'switch.plug') => see(mk([['switch.plug', 'on', 'Plug'], ['sensor.plug_power', w, 'Plug Power', P], ['sensor.plug_energy', 1, 'Plug Energy', J]], { d: 'Plug' }), t, on); assert.deepEqual([plug(0), plug(9)], [[false, 'plug_power', 'plug_energy'], [true, 'plug_power', 'plug_energy']]);
  });
  test('…and a room\'s plug shows the power of its own channel', () => {
    const M = buildModel({ house: { rooms: [{ area: 'bath', rects: [[0, 0, 3, 3]], plugs: [`switch.${o}_fan`] }] } }, mk([[`switch.${o}`, 'off', N], [`switch.${o}_fan`, 'on', `${N} Fan`], ...usage(0, 11.2)]));
    assert.equal(M.rooms[0].plugs[0].power, `sensor.${o}_fan_power`);
  });
}
test('names given on this dashboard: the entity that stands for a row, and the devices they name', () => {
  const H = brands(Date.parse('2026-12-24T10:00:00Z')), all = appliancesIn(H), by = Object.fromEntries(all.map(a => [a.device, a])), lead = d => standsFor(H, by[d]);
  assert.deepEqual([lead('bosch_dw'), lead('purifier'), lead('sam_fridge')], ['sensor.bosch_dw_betriebszustand', 'fan.purifier', null], 'what it is doing; its main entity; none for a fridge');
  assert.equal(standsFor(H, { kind: 'kettle', device: null, ids: [] }, ['sensor.miele_oven', 'switch.marzocco']), 'switch.marzocco', 'a plug: what switches it');
  const bed = l => standsFor({ states: { 'binary_sensor.l': {}, 'binary_sensor.r': {} } }, { kind: 'bed', ids: l }, l); assert.deepEqual([bed(['binary_sensor.l']), bed(['binary_sensor.l', 'binary_sensor.r'])], ['binary_sensor.l', null], 'a bed: only its single sensor');
  assert.deepEqual(deviceNames(H, { 'sensor.bosch_dw_betriebszustand': 'Dishes', 'fan.purifier': 'Clean air', sam_fridge: 'Fridge', 'sensor.nothing': 'x' }), { bosch_dw: 'Dishes', purifier: 'Clean air', sam_fridge: 'Fridge' });
  // a Shelly 2.5 whose first channel has the relay's own name: that name is the channel's, not the relay's; a battery sensor names its device
  const st = (id, n, a = {}) => ({ entity_id: id, state: 'on', attributes: { friendly_name: n, ...a } }), S = { 'switch.sh': st('switch.sh', 'Shelly'), 'switch.sh_fan': st('switch.sh_fan', 'Shelly Fan'), 'lock.door': st('lock.door', 'Front lock'), 'sensor.ph': st('sensor.ph', 'Pixel Battery', { device_class: 'battery' }), 'sensor.lk': st('sensor.lk', 'Front lock Battery', { device_class: 'battery' }) };
  const h = { states: S, devices: { sh: { name: 'Shelly' }, lk: { name: 'Front lock' }, ph: { name: 'Pixel' } }, entities: { 'switch.sh': { device_id: 'sh' }, 'switch.sh_fan': { device_id: 'sh' }, 'lock.door': { device_id: 'lk' }, 'sensor.lk': { device_id: 'lk' }, 'sensor.ph': { device_id: 'ph' } } };
  assert.deepEqual(deviceNames(h, { 'switch.sh': 'Light', 'switch.sh_fan': 'Fan', 'sensor.lk': 'Door battery', 'lock.door': 'Main door', 'sensor.ph': 'Phone' }), { lk: 'Main door', ph: 'Phone' }); assert.deepEqual(deviceNames(h, {}), {});
  const M = buildModel({ names: { 'lock.door': 'Main door' } }, h); assert.equal(M.devNames.lk, 'Main door');
});
test('the phone\'s status bar: the color the app is told makes it draw readable icons, on Android and on iPhone', () => {
  const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const android = h => L(rgb(h)) >= 0.5, iphone = h => { const [r, g, b] = rgb(h); return (r * 299 + g * 587 + b * 114) / 255000 > 0.875; }; // dark icons? (each app's own rule)
  assert.deepEqual(rgbOf('rgb(238, 242, 247)'), [238, 242, 247]); assert.equal(rgbOf('rgba(0, 0, 0, 0.4)'), null, 'a dimmed backdrop'); assert.equal(rgbOf(''), null); assert.equal(barColor(null), null);
  // the themes: dark, then light looks
  for (const h of ['#060a14', '#19212d', '#08182a', '#3d5a73', '#0b1429', '#4a6b7c', '#131418']) { assert.equal(barColor(rgb(h)), h); assert.ok(!android(h) && !iphone(h), h); }
  for (const h of ['#eef2f7', '#efe4d3', '#e9eaed', '#ffffff']) { assert.equal(barColor(rgb(h)), h); assert.ok(android(h) && iphone(h), h); }
  // any color of a Home Assistant theme: both apps pick the same icons, and these read well
  for (let r = 0; r < 256; r += 15) for (let g = 0; g < 256; g += 15) for (let b = 0; b < 256; b += 15) {
    const h = barColor([r, g, b]), dark = android(h), l = L([r, g, b]); assert.equal(iphone(h), dark, `${[r, g, b]} told as ${h}`);
    assert.ok((dark ? (l + 0.05) / 0.05 : 1.05 / (l + 0.05)) >= 4.2, `${[r, g, b]}: ${dark ? 'dark' : 'white'} icons`);
  }
});
/* ---------- the cameras' recordings (Frigate) ---------- */
test('recordings: which cameras have some, and Frigate’s answers as text or as a list', () => {
  const S = { 'camera.front_door': { attributes: { client_id: 'frigate', camera_name: 'front_door' } }, 'camera.front_door_fluent': { attributes: {} }, 'camera.yard': { attributes: {} } };
  assert.deepEqual(recordOf('camera.front_door', S), { inst: 'frigate', cam: 'front_door' });
  assert.deepEqual(recordOf('camera.front_door_fluent', S), { inst: 'frigate', cam: 'front_door' }, 'another integration’s picture of the same camera');
  assert.equal(recordOf('camera.yard', S), null); assert.equal(recordOf('camera.gone', S), null);
  assert.deepEqual(rowsOf('[1,2]'), [1, 2]); assert.deepEqual(rowsOf([3]), [3]); assert.deepEqual(rowsOf('oops'), []); assert.deepEqual(rowsOf('{"message":"no"}'), []);
  assert.deepEqual(['person', 'Car', 'license_plate', 'dog', 'package', null].map(seenKind), ['p', 'c', 'c', 'a', null, null]);
});
test('recordings: events, what was seen at a moment, the marks on the bar, the event before and after, a tap near one', () => {
  const ev = eventsOf(JSON.stringify([{ id: 'b', camera: 'gate', label: 'car', start_time: 200, end_time: null }, { id: 'a', camera: 'door', label: 'person', sub_label: ['Alex', 0.9], start_time: 100, end_time: 130 }, { id: 'x' }]));
  assert.deepEqual(ev.map(e => [e.id, e.kind, e.name, e.s, e.e]), [['a', 'p', 'Alex', 1e5, 1.3e5], ['b', 'c', null, 2e5, null]]);
  assert.deepEqual(seenAt(ev, 'door', 11e4).map(e => e.id), ['a']); assert.deepEqual(seenAt(ev, 'gate', 11e4), []); assert.equal(seenAt(ev, 'gate', 9e5, 9e5).length, 1, 'one that goes on');
  const M = marks(ev, 0, 1e6); assert.deepEqual(M.map(m => [m.kind, m.x, m.w]), [['c', 20, 80], ['p', 10, 3]], 'people are drawn last');
  const near = marks(eventsOf([{ id: '1', camera: 'c', label: 'person', start_time: 10, end_time: 11 }, { id: '2', camera: 'd', label: 'person', start_time: 12, end_time: 13 }]), 0, 1e6); assert.equal(near.length, 1, 'two that touch are one');
  assert.ok(marks(eventsOf([{ id: '1', camera: 'c', label: 'person', start_time: 999, end_time: 1000 }]), 0, 1e6).every(m => m.x + m.w <= 100), 'inside the bar'); assert.deepEqual(marks(ev, 5, 5), []);
  assert.equal(nextEvent(ev, 0, 1), 1e5 - LEAD); assert.equal(nextEvent(ev, 1e5 - LEAD, 1), 2e5 - LEAD, 'not the one it is at'); assert.equal(nextEvent(ev, 2e5, 1), null); assert.equal(nextEvent(ev, 2e5 - LEAD, -1), 1e5 - LEAD); assert.equal(nextEvent(ev, 5, -1), null);
  assert.equal(snap(ev, 9e4, 2e4), 1e5 - LEAD, 'just before it'); assert.equal(snap(ev, 5e4, 2e4), 5e4, 'nothing near'); assert.equal(snap(ev, 9e5, 2e4), 9e5, 'inside a long one: as tapped');
});
test('recordings: a moment’s place in the video, which leaves out what was not recorded', () => {
  const P = pieces([{ start_time: 110, end_time: 120 }, { start_time: 95, end_time: 110 }, { start_time: 119, end_time: 130 }, { start_time: 200, end_time: 210 }], 1e5, 2.05e5);
  assert.deepEqual(P, [{ s: 1e5, e: 1.1e5, o: 0 }, { s: 1.1e5, e: 1.2e5, o: 1e4 }, { s: 1.2e5, e: 1.3e5, o: 2.1e4 }, { s: 2e5, e: 2.05e5, o: 3.1e4 }], 'the second that overlaps is in the video twice');
  assert.equal(toVideo(P, 1.05e5), 5e3); assert.equal(toVideo(P, 2.02e5), 3.3e4, 'after the gap'); assert.equal(toVideo(P, 1.6e5), null, 'in the gap'); assert.equal(toVideo(P, 1.99e5), 3.1e4, 'a seam'); assert.equal(toVideo(P, 9e5), null); assert.equal(toVideo([], 5), null);
  { // as Frigate records: pieces of 10.02 s that start on whole seconds. The end of the hour is the end of the video, not 8 seconds before it
    const R = []; for (let t = 0; t < 3600; t += 10.02) R.push({ start_time: Math.floor(t), end_time: Math.floor(t) + 10.02 }); const sum = R.reduce((n, r) => n + Math.min(r.end_time, 3600) - r.start_time, 0) * 1000, Q = pieces(R, 0, 36e5);
    assert.ok(Math.abs(toVideo(Q, 3599e3) - (sum - 1000)) < 1100); assert.ok(Math.abs(toTime(Q, toVideo(Q, 1234567)) - 1234567) < 50); }
  assert.equal(nextPiece(P, 1.6e5), 2e5); assert.equal(nextPiece(P, 2.01e5), null);
});
test('recordings: the hours recorded, the hour asked for, and Frigate’s addresses', () => {
  const t = +new Date(2026, 4, 3, 14, 20), h = hourOf(t, t + 6e5); assert.equal(new Date(h.a).getMinutes(), 0); assert.equal(h.b, t + 6e5, 'not past now');
  const H = hoursOf([{ day: '2026-05-03', hours: [{ hour: '14', duration: 3600 }, { hour: '17', duration: 20 }, { hour: '18', duration: 0 }] }]); assert.equal(hourKey(t), '2026-05-03 14'); assert.ok(H.has(hourKey(t)) && !H.has('2026-05-03 18'));
  { // Frigate's previews: the page that lists a camera's folder
    const L = previewsOf('<a href="../">../</a>\n<a href="1767343200.2-1767346800.1.mp4">1767343200.2-1767346800.1.mp4</a> 02-Jan\n<a href="1767339600.123-1767343200.2.mp4">1767339600.123-1767343200..&gt;</a>\n<a href="old.mp4">');
    assert.deepEqual(L.map(f => f.n), ['1767339600.123-1767343200.2.mp4', '1767343200.2-1767346800.1.mp4']); assert.equal(L[0].a, 1767339600123);
    assert.equal(previewAt(L, 1767340000e3), L[0]); assert.equal(previewAt(L, 1767343201e3), L[1]); assert.equal(previewAt(L, 1767339597e3), L[0], 'a few seconds before its first picture'); assert.equal(previewAt(L, 1767350000e3), null); assert.equal(previewAt([{ ...L[0], bad: true }], 1767340000e3), null); assert.equal(previewAt(null, 1), null); assert.deepEqual(previewsOf(''), []);
    assert.equal(previewPath({ inst: 'fri gate', cam: 'front' }, L[0]), '/api/frigate/fri%20gate/clips/previews/front/1767339600.123-1767343200.2.mp4'); assert.equal(previewDir({ inst: 'f', cam: 'front' }), '/api/frigate/f/clips/previews/front/');
  }
  assert.equal(nextHour([H], t, t + 864e5), +new Date(2026, 4, 3, 17)); assert.equal(nextHour([H], t, t + 36e5), null); assert.equal(nextHour([H, null], t, t + 864e5), +new Date(2026, 4, 3, 15), 'a camera whose hours are not known');
  const r = { inst: 'frigate', cam: 'front door' };
  assert.equal(vodPath(r, 1000, 9000), '/api/frigate/frigate/vod/front%20door/start/1/end/9/index.m3u8'); assert.equal(mp4Path(r, 1000, 9000), '/api/frigate/frigate/recording/front%20door/start/1/end/9'); assert.equal(picPath(r, { id: '1.2-a' }), '/api/frigate/frigate/thumbnail/1.2-a');
  assert.deepEqual(clipOf(1e6, 1.02e6, 9e9), { a: 992e3, b: 1028e3 }); assert.equal(clipOf(1e6, 9e6, 9e9).b, 1128e3, 'two minutes of a door left open'); assert.equal(clipOf(1e6, null, 1.01e6).b, 1.01e6, 'not past now');
});
test('recordings: the camera that sees a door', () => {
  const C = [{ id: 'camera.front_door', name: 'Front Door' }, { id: 'camera.driveway', name: 'Driveway' }, { id: 'camera.hall', name: 'Hall', door: 'binary_sensor.safe' }], d = (id, name) => ({ id, name });
  const on = (...x) => doorCamera(...x)?.id ?? null;
  assert.equal(on(d('binary_sensor.front_door_contact', 'Front door'), C), 'camera.front_door'); assert.equal(on(d('binary_sensor.terrace', 'Terrace door'), C), null, '“door” alone is no match');
  assert.equal(on(d('binary_sensor.safe', 'Safe'), C), 'camera.hall', 'the camera names it'); assert.equal(on(d('binary_sensor.terrace', 'Terrace'), C, { 'binary_sensor.terrace': 'camera.driveway' }), 'camera.driveway', 'picked');
  assert.equal(on(d('binary_sensor.front_door', 'Front door'), C, { 'binary_sensor.front_door': false }), null, 'none, as asked');
  const area = id => ({ 'binary_sensor.b1': 'garage', 'camera.driveway': 'garage' })[id] || null; assert.equal(on(d('binary_sensor.b1', 'Side'), C, {}, area), 'camera.driveway', 'the only one in its area');
  assert.equal(on(d('binary_sensor.g', 'Garden gate'), [{ id: 'camera.garden_a', name: 'Garden A' }, { id: 'camera.garden_b', name: 'Garden B' }]), null, 'two that fit as well: none');
  assert.equal(on(d('binary_sensor.x', 'باب المطبخ'), [{ id: 'camera.cam1', name: 'كاميرا المطبخ' }, { id: 'camera.cam2', name: 'باب الحديقة' }]), 'camera.cam1');
});
test('recordings: the option, and the model carries it', () => {
  // one that goes on ends now, not at the end of the day; what stays for long is faint and under the rest
  assert.deepEqual(marks([{ kind: 'p', s: 1e6, e: null }], 0, 1e7, 0.35, 1.5e6), [{ kind: 'p', x: 10, w: 5 }]);
  assert.deepEqual(marks([{ kind: 'c', s: 0, e: 6e6 }, { kind: 'c', s: 2e6, e: 2.1e6 }], 0, 1e7, 0.35, 9e6), [{ kind: 'c', x: 0, w: 60, st: true }, { kind: 'c', x: 20, w: 1 }]);
  // the player: a place in the video back to its moment, the part of the day shown, what Save clip saves, what nobody has looked at
  { const P = [{ s: 1000, e: 5000, o: 0 }, { s: 9000, e: 12000, o: 4000 }];
    assert.deepEqual([0, 3999, 4000, 6500, 9999].map(o => toTime(P, o)), [1000, 4999, 9000, 11500, 12000]); assert.equal(toTime([], 5), null);
    const H = 36e5; assert.deepEqual([[2.5, 1], [2.5, 6], [7, 6], [23.99, 24], [24.5, 1], [-1, 6]].map(([h, z]) => windowOf(h * H, 0, z).map(x => x / H).join('–')), ['2–3', '0–6', '6–12', '0–24', '23–24', '0–6']);
    const now = 1e9, e = { s: 5e8, e: 5e8 + 2e4 };
    assert.deepEqual(saveRange(5e8 + 1000, e, null, now), [5e8 - 5000, 5e8 + 25e3], 'the event, with a little around it');
    assert.deepEqual(saveRange(5e8 + 7e5, { s: 5e8, e: 5e8 + 9e5 }, null, now), [5e8 + 7e5 - 15e3, 5e8 + 7e5 + 15e3], 'far into a long one: the moment shown');
    assert.deepEqual(saveRange(150, null, { a: 100, b: 200 }, now), [100, 200], 'the door’s clip'); assert.deepEqual(saveRange(now - 5000, null, null, now), [now - 20e3, now], 'never past now');
    assert.deepEqual([...unseenOf([{ id: 'r1', has_been_reviewed: false, data: { detections: ['a', 'b'] } }, { id: 'r2', has_been_reviewed: true, data: { detections: ['c'] } }, { id: 'r3' }])], [['a', 'r1'], ['b', 'r1']]);
    const [x] = eventsOf([{ id: 'z', camera: 'c', label: 'car', start_time: 1, end_time: 2, zones: ['street'], data: { top_score: 0.9 }, retain_indefinitely: true }]); assert.deepEqual([x.zones, x.score, x.keep], [['street'], 0.9, true]); }
  assert.deepEqual([undefined, 'switch', 'doors', false, 'off'].map(v => Object.values(playbackMode(v)).map(Number).join('')), ['11', '10', '01', '00', '00']);
});
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nall model tests passed');
