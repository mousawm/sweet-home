// How many people are in a room ("People Detected" in its panel): which sensors tell, and what they say together. Pure,
// unit-tested. Any of these works as it is, no template sensor needed:
// - a count: Frigate's <camera or zone>_person_count, an mmWave sensor's target count, a people counter
// - on / off: a person, occupancy or presence sensor (someone is there, not how many)
// - where a phone or a person is, by room: Bermuda's "Area" sensor, ESPresense, room presence (the state is the room's name)
import { camBase } from './cameras.js';

// matched against the end of the entity's ID, or its integration's translation key
const COUNT = [/(^|_)(person|people|persons|human|humans|occupants?|occupancy)(_active)?_(count|counter|counting|number)(_\d+)?$/,
  /(^|_)number_of_(people|persons|humans|occupants)(_\d+)?$/, /(^|_)(people|persons|occupants)(_(detected|present|inside|in_room))?(_\d+)?$/, /(^|_)target_count(_\d+)?$/];
// a part of the targets (LD2450: moving + still = all of them)
const PART = /(moving|still|static|stationary)_target_count/;
const ACTIVE = /_active_count(_\d+)?$/; // Frigate: only those who move; the same without "active" counts everyone
const BAD = /^(unknown|unavailable|)$/i, NUM = /^\d+(\.\d+)?$/;
const obj = id => id.split('.')[1];

// does this sensor count the people in a place? (R: the registry, model.js)
export function isPeopleCount(R, id) {
  if (!/^sensor\./.test(id)) return false;
  const st = String(R.states[id]?.state ?? '').trim(); if (!BAD.test(st) && !NUM.test(st)) return false;
  return [obj(id), R.ents[id]?.translation_key || ''].some(x => COUNT.some(re => re.test(x)) && !PART.test(x));
}
// the counts found in an area: its own sensors, and those of its cameras by the camera's name
export function peopleSensors(R, areaId) {
  const all = R.byArea[areaId] || [];
  const cams = all.filter(id => id.startsWith('camera.')).map(id => `sensor.${camBase(id)}_person_count`).filter(id => R.visible(id) && !R.areaOf(id));
  const ids = [...new Set([...all, ...cams])].filter(id => isPeopleCount(R, id)), full = ids.filter(id => !ACTIVE.test(id));
  return full.length ? full : ids;
}

const key = s => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
// what a room's sensors say together. places: the room's names (its own, its area's, its ID).
// → { n, exact } (exact: false when only on / off sensors tell: someone or no one), or null when none of them answers.
// Two cameras in one room see the same people, so counts are not added up: the highest one wins. Phones are different
// people: each one in the room counts.
export function peopleIn(ids, states, places = []) {
  const P = new Set(places.map(key).filter(Boolean)); let max = null, some = null, here = null;
  for (const id of ids || []) {
    const st = states[id], v = String(st?.state ?? '').trim(); if (!st || BAD.test(v)) continue;
    const d = id.split('.')[0], n = /^\d+/.exec(v);
    if (d === 'binary_sensor' || d === 'input_boolean') some = some || v === 'on';
    else if (d === 'person' || d === 'device_tracker' || !n) here = (here || 0) + (P.has(key(v)) || P.has(key(st.attributes?.area)) ? 1 : 0);
    else max = Math.max(max ?? 0, Math.round(Number(NUM.test(v) ? v : n[0])));
  }
  if (max == null && here == null) return some == null ? null : { n: some ? 1 : 0, exact: false };
  return { n: Math.max(max ?? 0, here ?? 0, some ? 1 : 0), exact: true };
}
