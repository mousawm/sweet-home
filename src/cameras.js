// What a camera sees: its person, car, motion, face and number plate sensors, found from the camera entity. Pure, unit-tested.
// Every integration names them its own way (Frigate: person_occupancy, last_recognized_plate; Reolink: person, vehicle; UniFi
// Protect: person_detected…), so they are looked for by the camera's name (binary_sensor.<camera>_…, also when the picture
// comes from another integration than Frigate) and on the camera's own device, by entity ID or the integration's translation key.

// the camera's name in its entity ID, without the stream it shows (camera.door_sub, camera.door_fluent, camera.door_high_resolution_channel)
const STREAM = /_(rtsps?|(main_?|sub_?)?stream|main|sub|high|medium|low|fluent|balanced|clear|hd|sd|autotrack|insecure|live|live_view|(high|medium|low|package)_resolution_channel|profile_?\d+)$/;
export const camBase = id => { let b = String(id).split('.')[1] || ''; while (STREAM.test(b)) b = b.replace(STREAM, ''); return b; };

const SEEN = '(_(occupancy|detected|detection|detector|alarm))?';
// the best match first; matched against the whole of what follows the camera's name, or the end of the ID on its device
const ROLE = {
  person: ['binary_sensor', ['person_occupancy', `(smart_motion_)?(person|people|human)${SEEN}`]],
  car: ['binary_sensor', ['car_occupancy', `(smart_motion_)?(car|vehicle)${SEEN}`]],
  motion: ['binary_sensor', ['motion', `(cell_)?motion${SEEN}`]],
  face: ['sensor', ['last_recogni[sz]ed_face', '(last_)?recogni[sz]ed_face', 'last_face(_name)?', 'face_name', 'person_name']],
  plate: ['sensor', ['last_recogni[sz]ed_(license_)?plate', '(last_)?(recogni[sz]ed_)?(license|licence|number)_plate(_(number|text|detected|recogni[sz]ed))?', '(last_)?recogni[sz]ed_plate', 'last_plate']],
};
const RE = Object.fromEntries(Object.entries(ROLE).map(([k, [dom, L]]) => [k, { dom, whole: L.map(x => new RegExp(`^${x}$`)), end: L.map(x => new RegExp(`(^|_)${x}(_\\d+)?$`)) }]));
// not a camera's motion: what it recognised (person_motion, pet_motion…)
const AI = /person|people|human|vehicle|car_|animal|pet|face|package|plate|baby|cry|sound/;

const obj = id => id.split('.')[1];

// R: the registry (model.js). → { person, car, motion, face, plate }, each an entity_id or null
export function cameraSensors(id, R) {
  const base = camBase(id), names = [...new Set([obj(id), base])]; // a camera may really be called street_main
  const key = e => R.ents[e]?.translation_key || '';
  // what follows the camera's name in a sensor's ID ("person_occupancy"), or null
  const rest = e => { const n = names.find(x => obj(e).startsWith(x + '_')); return n ? obj(e).slice(n.length + 1) : null; };
  // on its device. A recorder can be one device with several cameras: then only what carries this camera's name is its own
  const near = R.sameDevice(id, e => /^(binary_)?sensor\./.test(e) && !R.ents[e]?.entity_category);
  const others = [...new Set(R.sameDevice(id, e => e.startsWith('camera.')).map(camBase))].filter(b => b !== base);
  const theirs = e => others.some(b => obj(e).startsWith(b + '_') && (rest(e) == null || b.length > base.length));
  const device = near.some(theirs) ? near.filter(e => rest(e) != null && !theirs(e)) : near;
  const named = Object.keys(R.states).filter(e => /^(binary_)?sensor\./.test(e) && rest(e) != null);
  const find = (role, not = () => false) => {
    const { dom, whole, end } = RE[role], in_ = L => L.filter(e => e.startsWith(dom + '.') && !not(e)), N = in_(named), D = in_(device);
    for (let i = 0; i < whole.length; i++) {
      const n = N.find(e => whole[i].test(rest(e))); if (n) return n;
      const d = D.filter(e => whole[i].test(key(e)) || end[i].test(obj(e)));
      if (d.length) return d.length === 1 ? d[0] : null; // several: no telling which one is this camera's
    }
    return null;
  };
  const out = { person: find('person'), car: find('car'), face: find('face'), plate: find('plate') };
  const seen = e => e === out.person || e === out.car || AI.test(key(e)) || AI.test(rest(e) ?? obj(e));
  const byClass = device.filter(e => e.startsWith('binary_sensor.') && R.dc(e) === 'motion' && !seen(e));
  out.motion = find('motion', seen) || (byClass.length === 1 ? byClass[0] : null);
  return out;
}

// the plate in a sensor's state, or null when it has none (a plate can be digits only, unlike a name: faces.js)
export const plateText = s => { const n = String(s ?? '').trim(); return /^(none|null|unknown|unavailable|unrecogni[sz]ed|n\/?a|on|off|0|-+|no[\s_-]?(license[\s_-]?)?plates?|not[\s_-]?detected)?$/i.test(n) ? null : n; };
