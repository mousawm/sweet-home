// Replay the day: the last 24 hours, or chosen days and times, from Home Assistant's history → what each entity was at a moment. Pure, unit-tested;
// src/panels/replay.js loads the history and moves the 3D view through it.
export const SPAN = 864e5;
export const MAX_DAYS = 31; // at most this long at a time: more is too much history to ask for at once
// the days picked (first, last: YYYY-MM-DD) and the times it starts and ends (HH:MM) → { start, end } in ms. One day: an end that isn't after the start is
// the next day's (00:00 to 00:00: the whole day); several: it ends on the last one (00:00: at its very end). Never past now; null when nothing of it has happened yet
export function dayRange(first, last, from, to, now = Date.now()) {
  const day = v => String(v || '').split('-').map(Number), hm = v => (/^\d{2}:\d{2}/.test(v || '') ? v.split(':').map(Number) : [0, 0]), one = !last || last <= first;
  const [y, m, d] = day(first), [Y, M, D] = one ? [y, m, d] : day(last), [a, b] = hm(from), [c, e] = hm(to); if (!y || !m || !d) return null;
  const start = +new Date(y, m - 1, d, a, b), end = Math.min(now, +new Date(Y, M - 1, D + ((one ? c * 60 + e <= a * 60 + b : !c && !e) ? 1 : 0), c, e));
  return end - start >= 6e4 ? { start, end } : null;
}
// how long a range takes to play, in seconds: a minute up to a day, 20 more for each further day, 5 minutes at most
export const playTime = span => Math.min(300, 60 + 20 * Math.max(0, span / SPAN - 1));
// history rows ({ s, lu, lc }, seconds) → [[time ms, state]], oldest first; the same state again is left out
export function trail(rows) {
  const out = [];
  for (const r of [...(rows || [])].sort((a, b) => (a.lu ?? a.lc ?? 0) - (b.lu ?? b.lc ?? 0))) { const t = (r.lu ?? r.lc ?? 0) * 1000; if (t && r.s != null && out.at(-1)?.[1] !== r.s) out.push([t, r.s]); }
  return out;
}
// the state at a moment: the last change before it; before the first one, that first one (its oldest known state)
export function stateAt(tr, t) {
  if (!tr?.length) return null;
  let a = 0, b = tr.length - 1; if (t < tr[0][0]) return tr[0][1];
  while (a < b) { const m = (a + b + 1) >> 1; if (tr[m][0] <= t) a = m; else b = m - 1; }
  return tr[a][1];
}
// how high the sun stood (degrees), for daylight in the 3D view: Home Assistant keeps no history of it
export function sunHeight(t, lat, lon) {
  const R = Math.PI / 180, d = t / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * R, L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), h = (280.46061837 + 360.98564736629 * d + lon) * R - ra;
  return Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(h)) / R;
}
// an entity as it was: its state then, with what is still true of it now (its name, class, colour) and nothing that isn't
const GONE = /^(entity_picture|media_|app_name|source$|brightness$|current_position$|current_tilt_position$|percentage$|hvac_action$|vacuum_|current_room$)/;
export function pastState(st, was, t, home) {
  if (!st) return st;
  if (st.entity_id?.startsWith('sun.') || 'elevation' in (st.attributes || {})) { const el = home?.latitude != null ? sunHeight(t, home.latitude, home.longitude) : null; return el == null ? st : { ...st, state: el > -0.83 ? 'above_horizon' : 'below_horizon', attributes: { ...st.attributes, elevation: el } }; }
  if (was == null || was === st.state) return st;
  const attributes = Object.fromEntries(Object.entries(st.attributes || {}).filter(([k]) => !GONE.test(k)));
  return { ...st, state: was, attributes };
}
