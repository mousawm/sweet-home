// The online demo's made-up house: two floors, a garage, a terrace and a garden, and the devices in it.
// demo/build.mjs puts it into the test page in place of the tests' small home (whose other devices it keeps).
// Metres: x to the east, z to the south. The house is 12 × 9.5, the garage beside it, the garden in front.
const TEMP = { device_class: 'temperature', unit_of_measurement: '°C' }, HUM = { device_class: 'humidity', unit_of_measurement: '%' }, WATT = { device_class: 'power', unit_of_measurement: 'W' };
const DIM = { supported_color_modes: ['brightness'], color_mode: 'brightness' };

const AREAS = { living_room: ['Living Room', 'ground'], kitchen: ['Kitchen', 'ground'], hallway: ['Hallway', 'ground'], bathroom: ['Guest Bathroom', 'ground'], laundry: ['Laundry', 'ground'], garage: ['Garage', 'ground'], balcony: ['Terrace', 'ground'], garden: ['Garden', 'ground'],
  bedroom: ['Bedroom', 'first'], kids_room: ['Kids Room', 'first'], ensuite: ['Bathroom', 'first'], office: ['Office', 'first'] };

// [entity, state, name, area, attributes]
const DEVICES = [
  ['light.kitchen', 'on', 'Kitchen Spots', 'kitchen', { ...DIM, brightness: 210 }], ['light.dining', 'on', 'Dining Pendant', 'kitchen', { ...DIM, brightness: 190 }],
  ['light.living_room', 'on', 'Living Room Lights', 'living_room', { ...DIM, brightness: 200 }], ['light.reading_lamp', 'on', 'Reading Lamp', 'living_room', { ...DIM, brightness: 170 }],
  ['switch.fireplace', 'on', 'Fireplace', 'living_room'], ['light.hallway', 'on', 'Hallway Light', 'hallway', { ...DIM, brightness: 70 }],
  ['light.bathroom', 'off', 'Guest Bathroom Light', 'bathroom', DIM], ['light.laundry', 'off', 'Laundry Light', 'laundry', DIM], ['light.garage', 'off', 'Garage Light', 'garage', DIM],
  ['light.terrace', 'on', 'Terrace Lights', 'balcony', { ...DIM, brightness: 200 }], ['light.garden', 'off', 'Garden Lights', 'garden', { ...DIM, brightness: 200 }],
  ['light.bedroom', 'off', 'Bedroom Light', 'bedroom', DIM], ['light.bedside_lamp', 'on', 'Bedside Lamp', 'bedroom'], ['fan.bedroom_fan', 'off', 'Bedroom Fan', 'bedroom'], ['light.kids_room', 'on', 'Kids Room Light', 'kids_room', { rgb_color: [140, 170, 255], brightness: 180, supported_color_modes: ['rgb'], color_mode: 'rgb' }],
  ['light.ensuite', 'off', 'Bathroom Light', 'ensuite', DIM], ['light.office', 'on', 'Office Light', 'office', { ...DIM, brightness: 220 }],
  ['sensor.kitchen_temperature', '22.6', 'Kitchen Temperature', 'kitchen', TEMP], ['sensor.living_room_humidity', '44', 'Living Room Humidity', 'living_room', HUM], ['sensor.hallway_temperature', '20.4', 'Hallway Temperature', 'hallway', TEMP],
  ['sensor.bathroom_temperature', '22.9', 'Guest Bathroom Temperature', 'bathroom', TEMP], ['sensor.kids_room_temperature', '21.7', 'Kids Room Temperature', 'kids_room', TEMP], ['sensor.kids_room_humidity', '46', 'Kids Room Humidity', 'kids_room', HUM],
  ['sensor.ensuite_temperature', '23.2', 'Bathroom Temperature', 'ensuite', TEMP], ['sensor.ensuite_humidity', '58', 'Bathroom Humidity', 'ensuite', HUM], ['sensor.office_temperature', '22.1', 'Office Temperature', 'office', TEMP],
  ['binary_sensor.hallway_motion', 'off', 'Hallway Motion', 'hallway', { device_class: 'motion' }], ['binary_sensor.office_motion', 'on', 'Office Motion', 'office', { device_class: 'motion' }],
  ['cover.bedroom_curtains', 'open', 'Bedroom Curtains', 'bedroom', { device_class: 'curtain', current_position: 70 }], ['switch.towel_warmer', 'on', 'Towel Warmer', 'ensuite'],
  ['switch.kettle', 'off', 'Kettle', 'kitchen'], ['switch.coffee_machine', 'on', 'Coffee Machine', 'kitchen'], ['sensor.oven_power', '0', 'Oven Power', 'kitchen', WATT], ['sensor.dishwasher_power', '820', 'Dishwasher Power', 'kitchen', WATT],
  ['sensor.washer_power', '460', 'Washing Machine Power', 'laundry', WATT], ['sensor.dryer_power', '0', 'Dryer Power', 'laundry', WATT],
  ['valve.garden', 'open', 'Garden Valve', 'garden'], ['binary_sensor.balcony_door', 'off', 'Terrace Door', 'balcony'], ['cover.garage_door', 'closed', 'Garage Door', 'garage'],
];

const box = (x, z, w, d, h, o) => ({ type: 'box', x, z, w, d, h, ...o }), chair = (x, z, face) => ({ type: 'chair', x, z, face, color: '#8a6a4a', seat: '#e8e2d6' }), plant = (x, z, kind, size = 1, o) => ({ type: 'plant', x, z, kind, size, ...o });

const ROOMS = [
  { area: 'kitchen', rects: [[0, 0, 7.5, 4.5]], floor: 'wood', light_fx: { 'light.kitchen': 'spots', 'light.dining': 'pendant' }, light_place: { 'light.kitchen': 'w' }, anchor: [4.4, 2.4], furniture: [
    { type: 'block', from: [0.05, 0.05], to: [4.3, 0.7], h: 0.9, material: 'painted', color: '#3f4a4a', top_material: 'marble' },
    { type: 'fridge', x: 4.8, z: 0.4, w: 0.9, facing: 's', style: 'side', color: '#c7ccd1', entity: 'sensor.fridge_temperature' },
    { type: 'oven', x: 2.6, z: 0.38, facing: 's', entity: 'sensor.oven_power' }, { type: 'hood', x: 2.6, z: 0.3, facing: 's' }, { type: 'dishwasher', x: 1.4, z: 0.38, facing: 's', entity: 'sensor.dishwasher_power' },
    { type: 'coffee', x: 3.7, z: 0.35, facing: 's', entity: 'switch.coffee_machine' }, { type: 'kettle', x: 0.45, z: 0.35, entity: 'switch.kettle' },
    { type: 'block', from: [1.3, 2.1], to: [3.7, 3], h: 0.92, material: 'oak', top_material: 'marble' }, chair(1.8, 3.35, 'n'), chair(2.5, 3.35, 'n'), chair(3.2, 3.35, 'n'),
    { type: 'table', x: 5.9, z: 2.5, w: 1, d: 1.9, top_material: 'walnut', leg: '#2b2b2b' }, chair(5.1, 2, 'e'), chair(5.1, 3, 'e'), chair(6.7, 2, 'w'), chair(6.7, 3, 'w'), plant(7.1, 0.45, 'palm', 0.9)] },
  { area: 'living_room', rects: [[0, 4.5, 7.5, 9.5]], floor: 'wood', light_fx: { 'light.living_room': 'strip' }, strip_mode: 'walls', simple_lights: [], anchor: [4.4, 6.9], entities: ['script.movie_night', 'cover.living_room_blinds'], names: { 'sensor.living_room_temperature': 'Temperature' }, furniture: [
    { type: 'rug', x: 3.1, z: 7, w: 3.4, d: 2.4, color: '#8f8a80' }, { type: 'sofa', from: [4.2, 5.7], to: [5.2, 8.4], back: 'e', color: '#6b7f86', cushion: '#7f949b', pillow: '#e6b566' },
    { type: 'sofa', from: [2, 8.35], to: [3.8, 9.2], back: 's', color: '#6b7f86', cushion: '#7f949b', pillow: '#d98e73' }, { type: 'table', x: 3, z: 7, w: 1.1, d: 0.7, h: 0.38, top_material: 'walnut', leg: '#2b2b2b' },
    box(0.3, 7, 0.42, 2.4, 0.45, { material: 'walnut' }), { type: 'tv', x: 0.12, z: 7, w: 1.7, h: 0.95, y: 0.55, facing: 'e', entity: 'media_player.living_room_tv' },
    { type: 'fireplace', x: 0.3, z: 5.15, w: 1, facing: 'e', style: 'mantel', color: '#e9e4da', entity: 'switch.fireplace' }, { type: 'lamp', x: 5.6, z: 9, h: 1.45, entity: 'light.reading_lamp' }, plant(0.5, 9, 'palm', 1), plant(7.1, 9.05, 'pot', 1.1),
    { type: 'vacuum', x: 7.15, z: 5, entity: 'vacuum.robo' }, { type: 'blinds', from: [0, 5.9], to: [0, 6], entity: 'cover.living_room_blinds' }] },
  { area: 'hallway', rects: [[7.5, 3.2, 10, 9.5], [10, 3.2, 12, 4.2], [10, 7.2, 12, 9.5]], floor: 'tile', light_fx: { 'light.hallway': 'center' }, anchor: [8.8, 6.2], furniture: [
    box(11.75, 8.4, 0.4, 1.4, 0.85, { material: 'oak' }), { type: 'rug', x: 8.7, z: 8.6, w: 1.3, d: 0.8, color: '#7a6f62' }, plant(7.85, 9.1, 'fern', 0.8), { type: 'bench', from: [10.2, 7.3], to: [11.4, 7.7], h: 0.45, back: 'none' }] },
  { name: 'Stairs', stairs: true, rects: [[10, 4.2, 12, 7.2]], floor: 'wood', label: false },
  { area: 'bathroom', rects: [[7.5, 0, 10, 3.2]], floor: 'tile', anchor: [8.7, 1.8], furniture: [{ type: 'shower', x: 8, z: 0.55, w: 0.95, d: 0.95, facing: 's' }, { type: 'toilet', x: 9.65, z: 0.9, facing: 'w' }, { type: 'sink', x: 9.7, z: 2.1, facing: 'w', entity: 'light.bathroom' }] },
  { area: 'laundry', rects: [[10, 0, 12, 3.2]], floor: 'tile', furniture: [{ type: 'washer', x: 10.45, z: 0.4, facing: 's', entity: 'sensor.washer_power' }, { type: 'dryer', x: 11.15, z: 0.4, facing: 's', entity: 'sensor.dryer_power' }, box(11.75, 0.4, 0.4, 0.6, 1.1, { material: 'painted', color: '#e5e7eb' })] },
  { area: 'garage', rects: [[12, 0, 16.5, 6]], floor: 'stone', garage: 'building', furniture: [box(16.2, 1.6, 0.45, 2.4, 0.95, { material: 'planks', top_material: 'dark' }), { type: 'freezer', x: 12.45, z: 3.4, facing: 'e', style: 'chest' }, box(13.6, 0.3, 1.8, 0.45, 1.2, { material: 'metal' }), { type: 'marker', name: 'EV charger', x: 16.35, z: 5.2, y: 0.9, entity: 'switch.ev_charger' }] },
  { name: 'Driveway', rects: [[12, 6, 16.5, 13]], outdoor: true, floor: 'asphalt', walls: false, furniture: [{ type: 'car', name: 'Model Y', x: 14.25, z: 9.4, facing: 'n', color: '#dc2626', entity: 'binary_sensor.car_parked' }] },
  { area: 'balcony', rects: [[0, 9.5, 7.5, 12.6]], outdoor: true, floor: 'decking', walls: false, light_fx: { 'light.terrace': 'wall' }, anchor: [5.9, 11.8], furniture: [
    { type: 'picnic', x: 2.2, z: 11.2, w: 1.9, d: 1.6, color: '#a9825a' }, { type: 'bbq', x: 6.9, z: 10.2, color: '#1f2937' }, { type: 'sofa', from: [4.3, 11.5], to: [6.3, 12.3], back: 's', color: '#b7aa94', cushion: '#efe9dc', pillow: '#5eada5' }, plant(0.45, 10, 'palm', 1), plant(7.1, 12.2, 'grass', 1)] },
  { area: 'garden', rects: [[0, 12.6, 12, 18.6], [7.5, 9.5, 12, 12.6]], outdoor: true, floor: 'grass', walls: false, light_fx: { 'light.garden': 'pedestal' }, light_place: { 'light.garden': [[7.9, 10.4], [9.8, 10.4], [7.9, 12.2], [7.3, 17.2], [0.7, 13.2]] }, anchor: [9.4, 15.2], furniture: [
    { type: 'pool', from: [1.4, 13.9], to: [6.4, 16.9] }, { type: 'path', from: [0.9, 13.4], to: [6.9, 17.4], surface: 'slabs' }, { type: 'path', from: [8.1, 9.5], to: [9.3, 11.9], surface: 'slabs' }, { type: 'path', from: [8.1, 11.9], to: [12, 12.6], surface: 'slabs' },
    { type: 'hedge', from: [0.05, 18.15], to: [11.95, 18.55], h: 0.8 }, { type: 'hedge', from: [0.05, 12.9], to: [0.45, 18.1], h: 0.8 }, { type: 'tree', x: 10.8, z: 14, size: 1.15 }, { type: 'tree', x: 8.2, z: 17.2, size: 0.9, color: '#5f8f3f' }, { type: 'shed', from: [10, 16.2], to: [11.6, 17.7], facing: 'w' },
    { type: 'planter', from: [10.2, 9.7], to: [11.8, 10.5] }, plant(10.6, 10.1, 'shrub', 0.7), plant(11.4, 10.1, 'grass', 0.8), { type: 'sprinkler', x: 9, z: 14.6, radius: 1.6, entity: 'valve.garden' }] },

  // upstairs
  { area: 'bedroom', level: 1, rects: [[0, 0, 7.5, 4.8]], floor: 'wood', light_fx: { 'light.bedroom': 'strip' }, anchor: [3.4, 2.8], furniture: [
    { type: 'rug', x: 3.2, z: 2.4, w: 3.2, d: 2.2, color: '#cfc6ba' }, { type: 'bed', x: 3.2, z: 1.2, width: 1.8, length: 2.1, head: 'n', frame: '#7a5a3c', duvet: '#eef1f4', pillow: '#ffffff' },
    { type: 'nightstand', x: 1.95, z: 0.35, facing: 's', entity: 'light.bedside_lamp', plug: 'switch.phone_charger' }, { type: 'nightstand', x: 4.45, z: 0.35, facing: 's' }, box(7.15, 1.5, 0.6, 2.6, 1.3, { material: 'oak' }),
    { type: 'ac', x: 0.17, z: 3.7, facing: 'e' }, { type: 'fan', x: 3.2, z: 2.6, entity: 'fan.bedroom_fan' }, { type: 'curtain', from: [0, 1], to: [0, 3], entity: 'cover.bedroom_curtains' }, { type: 'sofa', from: [2.4, 4], to: [4, 4.65], back: 's', color: '#9aa7a0', cushion: '#b4c0b9', arms: 'none' }, plant(0.5, 4.4, 'pot', 1)] },
  { area: 'kids_room', level: 1, rects: [[0, 4.8, 7.5, 9.5]], floor: 'carpet', light_fx: { 'light.kids_room': 'center' }, anchor: [3.4, 7.4], furniture: [
    { type: 'bed', x: 1.2, z: 8.1, width: 1, length: 2, head: 's', house_headboard: true, duvet: '#7fb3d5' }, { type: 'bed', x: 3, z: 8.1, width: 1, length: 2, head: 's', house_headboard: true, duvet: '#f2a7a0' }, { type: 'rug', x: 3.9, z: 6.2, w: 2.2, d: 1.5, color: '#f3d27a' },
    { type: 'table', x: 6.9, z: 7.4, w: 0.7, d: 1.4, h: 0.6, top_material: 'pine' }, chair(6.2, 7.4, 'e'), box(0.3, 5.7, 0.4, 1.4, 0.7, { material: 'painted', color: '#f8fafc' }), { type: 'ball', x: 5.1, z: 6.8, radius: 0.16, color: '#ef4444' }] },
  { area: 'ensuite', level: 1, rects: [[7.5, 0, 12, 3.2]], floor: 'marble', anchor: [9.8, 1.9], furniture: [{ type: 'bathtub', x: 11.45, z: 1.3, w: 0.8, d: 1.7, facing: 'w' }, { type: 'shower', x: 8.05, z: 0.55, w: 1, d: 1, facing: 's' }, { type: 'sink', x: 9.7, z: 0.35, w: 1.2, facing: 's', entity: 'light.ensuite' }, { type: 'toilet', x: 7.95, z: 2.5, facing: 'e' }, { type: 'towel', x: 10.9, z: 3.12, facing: 'n', entity: 'switch.towel_warmer' }] },
  { name: 'Landing', level: 1, rects: [[7.5, 3.2, 10, 7.2], [10, 3.2, 12, 4.2]], floor: 'wood', label: false, furniture: [plant(7.9, 6.8, 'fern', 0.8)] },
  { name: 'Stairs', id: 'stairs_up', stairs: true, level: 1, rects: [[10, 4.2, 12, 7.2]], label: false },
  { area: 'office', level: 1, rects: [[7.5, 7.2, 12, 9.5]], floor: 'wood', anchor: [9.4, 8.4], light_fx: { 'light.office': 'spots' }, furniture: [{ type: 'table', x: 11.2, z: 8.5, w: 0.75, d: 1.6, top_material: 'walnut', leg: '#2b2b2b' }, chair(10.5, 8.5, 'e'), { type: 'tv', x: 11.4, z: 8.5, w: 0.8, h: 0.42, y: 0.85, facing: 'w' }, box(7.75, 8.5, 0.35, 1.6, 1.25, { material: 'oak' }), plant(11.7, 7.6, 'pot', 0.8)] },
];

const HOUSE = {
  auto_furniture: false, rooms: ROOMS, open_plan: [['kitchen', 'living_room']], levels: [{ level: 0, name: 'Ground floor' }, { level: 1, name: 'First floor' }],
  doors: [
    { entity: 'binary_sensor.front_door', from: [8.2, 9.5], to: [9.2, 9.5], main: true, color: '#7c2d12' }, { entity: 'binary_sensor.balcony_door', from: [2, 9.5], to: [5, 9.5], style: 'sliding' }, { entity: 'cover.garage_door', from: [12.8, 6], to: [15.7, 6], garage: true, color: '#e5e7eb' },
    { from: [8.3, 3.2], to: [9.1, 3.2] }, { from: [10.6, 3.2], to: [11.4, 3.2] }, { from: [12, 1.6], to: [12, 2.5] },
    { from: [7.5, 3.6], to: [7.5, 4.4], level: 1 }, { from: [7.5, 5.4], to: [7.5, 6.2], level: 1 }, { from: [8.4, 3.2], to: [9.2, 3.2], level: 1 }, { from: [8.4, 7.2], to: [9.2, 7.2], level: 1 }],
  openings: [[7.5, 5.6, 7.5, 7.6], [10, 4.2, 12, 4.2], [10, 3.2, 10, 4.2, 1]],
  windows: [[1.6, 0, 3.6, 0, 0, 0.95], [5.4, 0, 6.9, 0, 0], [0, 1.4, 0, 3.6, 0], [0, 8.2, 0, 9.2, 0, 0.2], [6, 9.5, 7, 9.5, 0, 0.2], [8.4, 0, 9.2, 0, 0, 0.9], [10.8, 9.5, 11.6, 9.5, 0], [16.5, 3, 16.5, 4.4, 0],
    [2, 0, 4.4, 0, 1, 0.9], [0, 1, 0, 3, 1, 0.2], [0, 6.2, 0, 8, 1], [1.8, 9.5, 5.4, 9.5, 1, 0.6], [9, 0, 10.4, 0, 1, 0.9], [8.8, 9.5, 11, 9.5, 1, 0.6], [12, 5, 12, 6.4, 1]],
  lock_badges: [{ lock: 'lock.front_door', x: 9.45, z: 9.4 }],
};

// the test page's config and its made-up Home Assistant → the demo's
export function demoHome(config, hass, st) {
  for (const k in hass.areas) delete hass.areas[k];
  for (const [area_id, [name, floor_id]] of Object.entries(AREAS)) hass.areas[area_id] = { area_id, name, floor_id };
  for (const [id, state, friendly_name, area_id, attrs = {}] of DEVICES) {
    hass.states[id] = st(id, state, { ...hass.states[id]?.attributes, friendly_name, ...attrs });
    hass.entities[id] = { platform: 'demo', ...hass.entities[id], entity_id: id, area_id };
  }
  const set = (id, state, attrs = {}) => { const s = hass.states[id]; hass.states[id] = { ...s, state: state ?? s.state, attributes: { ...s.attributes, ...attrs } }; };
  set('weather.home', 'partlycloudy', { temperature: 13 }); set('climate.bedroom_ac', 'heat'); set('cover.driveway_gate', 'closed'); set('binary_sensor.gate', 'off');
  return { ...config, title: 'Sweet Home', christmas: false, house: HOUSE };
}
