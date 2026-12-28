// Face recognition: sensors whose state is the name of the face a camera recognised (Frigate's
// sensor.<camera>_last_recognized_face, or any other NVR's) → the last face recognised. Pure, unit-tested.
// Such a sensor often goes back to "None" shortly after, so the last name is read from its history too.

// the name in a sensor's state, or null when it says nobody (None, unknown, "No face", a count…)
const NOBODY = /^(none|null|unknown|unavailable|unrecogni[sz]ed|n\/?a|on|off|-+|no[\s_-]?(faces?|one|body|match|person)|\d+([.,]\d+)?)?$/i;
export const faceName = s => { const n = String(s ?? '').trim(); return NOBODY.test(n) ? null : n; };

// sensors that look like face recognition, suggested in the editor
const LOOKS = /^sensor\..*(recogni[sz]ed_face|last_face(_name)?|face_name|person_name|identity_last_person)(_\d+)?$/;
export const faceSensors = states => Object.keys(states || {}).filter(id => LOOKS.test(id)).sort();

// points: { entity_id: [{ s: state, t: ms }] }, from the history and as seen live (in any order; the same change may be in both)
// read: what a state says (faceName, or plateText for number plates)
// → { id, name, at }: the newest name any of them gave and when it began, or null. A gap while a sensor was unavailable
// (a restart) does not make the name after it a new one.
export function lastFace(points, read = faceName) {
  let best = null;
  for (const [id, list] of Object.entries(points || {})) {
    let prev = null, seen = null;
    for (const p of [...list].sort((a, b) => a.t - b.t)) {
      if (p.s === 'unavailable') continue;
      const name = read(p.s);
      if (name && name !== prev) seen = { id, name, at: p.t };
      prev = name;
    }
    if (seen && (!best || seen.at > best.at)) best = seen;
  }
  return best;
}
