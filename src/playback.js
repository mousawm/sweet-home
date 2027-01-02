// Camera recordings (Frigate): which cameras have some, what its answers say, and where a moment is in a recording's video.
// Pure, unit-tested; src/panels/playback.js asks Home Assistant's Frigate integration and plays them. All times here are in
// milliseconds (Frigate's are in seconds).
import { camBase } from './cameras.js';

const HOUR = 36e5;
// what the integration answers: a list, or the same as text (it passes Frigate's answer on as it is)
export const rowsOf = r => { if (typeof r === 'string') { try { r = JSON.parse(r); } catch (e) { return []; } } return Array.isArray(r) ? r : []; };

// where a camera's recordings are: { inst, cam } (Frigate's instance and its name for the camera), or null. The camera is Frigate's
// own, or another integration's picture of the same camera (camera.front_door_sub: Frigate's camera "front_door")
export function recordOf(id, states) {
  const of = s => (s?.attributes?.client_id && s.attributes.camera_name ? { inst: String(s.attributes.client_id), cam: String(s.attributes.camera_name) } : null);
  const own = of(states[id]); if (own) return own;
  const base = camBase(id), L = Object.keys(states).filter(k => k.startsWith('camera.')).map(k => of(states[k])).filter(x => x && x.cam.toLowerCase().replace(/-/g, '_') === base);
  return L[0] || null;
}

// what Frigate saw → person (p), vehicle (c), animal (a), anything else (null)
const KIND = { p: ['person', 'face'], c: ['car', 'license_plate', 'motorcycle', 'bicycle', 'bus', 'truck', 'boat', 'train', 'vehicle'], a: ['dog', 'cat', 'bird', 'horse', 'sheep', 'cow', 'bear', 'animal', 'deer', 'fox', 'rabbit', 'raccoon', 'squirrel'] };
export const kindOf = label => Object.keys(KIND).find(k => KIND[k].includes(String(label || '').toLowerCase())) || null;
// Frigate's events → { id, cam, kind, label, name (the face or the plate it recognised), s, e, zones, score (0–1), keep }, oldest first;
// e: null while it goes on, keep: Frigate never deletes it
export function eventsOf(rows) {
  return rowsOf(rows).filter(x => x?.id && x.camera && x.start_time).map(x => {
    const sub = Array.isArray(x.sub_label) ? x.sub_label[0] : x.sub_label;
    return { id: String(x.id), cam: x.camera, kind: kindOf(x.label), label: x.label, name: sub ? String(sub) : null, s: x.start_time * 1000, e: x.end_time ? x.end_time * 1000 : null,
      zones: Array.isArray(x.zones) ? x.zones : [], score: x.data?.top_score ?? x.top_score ?? x.data?.score ?? null, keep: !!x.retain_indefinitely };
  }).sort((a, b) => a.s - b.s);
}
// what a camera saw at a moment
export const seenAt = (events, cam, t, now = Date.now()) => events.filter(x => x.cam === cam && x.s - 1000 <= t && (x.e ?? now) + 1000 >= t);

// the events on the bar: [{ kind, x, w }] in % of the range; ones of a kind that touch on the bar are one mark. One that goes on ends now, and what
// stays for long (a parked car) is under the rest, marked `st`: drawn faint, or it would hide everything else that day
export const STAYS = 10 * 60e3;
export function marks(events, from, to, min = 0.35, now = Date.now()) {
  const span = to - from, out = []; if (!(span > 0)) return out;
  for (const st of [true, false]) for (const k of [null, 'a', 'c', 'p']) { // people last: drawn over the rest
    let cur = null;
    for (const e of events) {
      const end = e.e ?? Math.max(e.s, now); if (e.kind !== k || (end - e.s >= STAYS) !== st || e.s > to || end < from) continue;
      const a = Math.max(0, (e.s - from) / span * 100), b = Math.min(100, (end - from) / span * 100);
      if (cur && a <= cur.x + cur.w + min) cur.w = Math.max(cur.w, b - cur.x); else out.push(cur = { kind: k, x: a, w: Math.max(min, b - a), ...(st ? { st } : {}) });
    }
  }
  return out.map(m => ({ ...m, x: Math.min(m.x, 100 - m.w) }));
}
export const LEAD = 3000; // an event plays from a little before it
// the event before (-1) or after (1) a moment: where to go, or null
export function nextEvent(events, t, dir) {
  const S = events.map(e => e.s - LEAD);
  return (dir > 0 ? S.find(s => s > t + 1000) : S.filter(s => s < t - 2000).pop()) ?? null;
}
// a tap on the bar close to an event goes to it (slack: how close, in ms, as the bar is small); inside a long event the moment stays
export function snap(events, t, slack) {
  let best = null, d = slack;
  for (const e of events) { const z = e.e ?? Infinity, k = t < e.s ? e.s - t : t > z ? t - z : 0; if (k === 0 && z - e.s > slack * 2) return t; if (k < d) { d = k; best = e; } }
  return best ? best.s - LEAD : t;
}

// Frigate's recordings (pieces of some 10 s) in a range → [{ s, e, o }]: o is where the piece starts in the video Frigate makes of the
// range, which leaves out the time nothing was recorded. Pieces can overlap by a few hundredths of a second (their starts are whole seconds): the
// video plays each in full, so o counts the overlaps too, or the clock would run ahead of the picture by some seconds within an hour
export function pieces(rows, a, b) {
  const L = rowsOf(rows).map(r => ({ s: Math.max(a, r.start_time * 1000), e: Math.min(b, r.end_time * 1000) })).filter(p => p.e > p.s).sort((x, y) => x.s - y.s), out = [];
  let o = 0;
  for (const p of L) { const s = Math.max(p.s, out.at(-1)?.e ?? 0); if (p.e > s) out.push({ s, e: p.e, o: o + s - p.s }); o += p.e - p.s; }
  return out;
}
const SEAM = 1500; // pieces this close follow on from each other
// a moment → its place in the video (ms), or null when it was not recorded
export function toVideo(P, t) {
  for (const p of P || []) { if (t < p.s) return p.s - t <= SEAM ? p.o : null; if (t < p.e) return p.o + t - p.s; }
  const z = P?.at(-1); return z && t - z.e <= SEAM ? z.o + z.e - z.s - 100 : null;
}
// …and back: a place in the video (ms) → the moment
export function toTime(P, o) { let r = null; for (const p of P || []) { if (o >= p.o) r = Math.min(p.e, p.s + o - p.o); } return r ?? P?.[0]?.s ?? null; }
// the next moment that was recorded after t, or null
export const nextPiece = (P, t) => P?.find(p => p.s > t)?.s ?? null;
// the hour a moment is in, up to now: what is asked for at once
export function hourOf(t, now = Date.now()) { const d = new Date(t); d.setMinutes(0, 0, 0); return { a: +d, b: Math.min(+d + HOUR, now) }; }

/* the player's timeline: one day, seen an hour, 6 hours or all of it at a time */
// the part of the day (from its midnight) a moment is in, `hours` long: [from, to]
export function windowOf(t, day, hours) { const w = hours * HOUR, i = Math.min(24 / hours - 1, Math.max(0, Math.floor((t - day) / w))); return [day + i * w, day + (i + 1) * w]; }
// what Save clip saves at a moment: the event then with 5 seconds around it (5 minutes at most), the door's clip, else 15 seconds each way
export function saveRange(t, ev, clip, now = Date.now()) {
  const r = ev ? [ev.s - 5000, Math.min(ev.e ?? t + 15e3, ev.s + 3e5) + 5000] : clip && t >= clip.a && t <= clip.b ? [clip.a, clip.b] : [t - 15e3, t + 15e3];
  if (ev && t > r[1]) return [t - 15e3, Math.min(t + 15e3, now)];
  return [r[0], Math.min(r[1], now)];
}
// Frigate's review items nobody has looked at yet → the events in them: Map(event id → the item's id)
export const unseenOf = rows => new Map(rowsOf(rows).filter(r => r?.id && !r.has_been_reviewed).flatMap(r => (r.data?.detections || []).map(d => [String(d), String(r.id)])));

// Frigate's summary (days with their hours, in the browser's time zone) → the hours with a recording
const pad = n => String(n).padStart(2, '0');
export const hourKey = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}`; };
export const hoursOf = rows => new Set(rowsOf(rows).flatMap(d => (d?.hours || []).filter(h => h.duration == null || h.duration > 0).map(h => `${d.day} ${pad(Number(h.hour))}`)));
// the next hour after this one with a recording of any of them; hours: [Set or null (not known)]
export function nextHour(hours, t, until) {
  for (let h = hourOf(t, Infinity).a + HOUR, i = 0; h < until && i < 24 * 40; i++, h += HOUR) if (!hours.length || hours.some(S => !S || S.has(hourKey(h)))) return h;
  return null;
}

// addresses in Home Assistant (its Frigate integration passes them on; each needs signing: auth/sign_path)
const E = encodeURIComponent, sec = t => Math.round(t / 1000);
export const vodPath = (r, a, b) => `/api/frigate/${E(r.inst)}/vod/${E(r.cam)}/start/${sec(a)}/end/${sec(b)}/index.m3u8`;
export const mp4Path = (r, a, b) => `/api/frigate/${E(r.inst)}/recording/${E(r.cam)}/start/${sec(a)}/end/${sec(b)}`;
export const picPath = (r, ev) => `/api/frigate/${E(r.inst)}/thumbnail/${E(ev.id)}`;

// Frigate's previews: a small video of each hour that is over, named by its first and last moment ("1767339600.1-1767343200.2.mp4"), in a folder
// for each camera. What the folder's page lists → [{ n: its name, a, b }], oldest first
export const previewDir = r => `/api/frigate/${E(r.inst)}/clips/previews/${E(r.cam)}/`;
export const previewPath = (r, f) => previewDir(r) + f.n;
export const previewsOf = text => [...new Map([...String(text || '').matchAll(/(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\.mp4/g)].map(m => [m[0], { n: m[0], a: m[1] * 1000, b: m[2] * 1000 }])).values()].filter(f => f.b > f.a).sort((x, y) => x.a - y.a);
// the preview a moment is in, or null; `bad`: it could not be played
export const previewAt = (L, t) => { const S = (L || []).filter(f => !f.bad && t >= f.a - 5000 && t <= f.b + 5000); return S.find(f => t >= f.a && t < f.b) || S[0] || null; };

// the part of a recording that shows a door being opened: a little before it, and until it closed (two minutes at most)
export const clipOf = (s, e, now = Date.now()) => ({ a: s - 8000, b: Math.min(now, Math.min(e ?? s + 6e4, s + 12e4) + 8000) });

// the camera that sees a door: the one picked (`door_cameras`; false: none), else the camera that names the door, else the one that
// shares the most words with its name ("Front Door": camera.front_door), else the only camera in its area; null when two fit as well
const COMMON = /^(the|door|doors|sensor|contact|binary|cover|camera|cam|cctv|opening|open|closed|state|status|frigate|lock|main|sub|tur|tür|porte|porta|puerta|deur|kapı|kapi|باب|الباب|كاميرا)$/;
const words = (...x) => new Set(x.join(' ').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && !COMMON.test(w)));
export function doorCamera(door, cams, picked = {}, areaOf = () => null) {
  const p = picked?.[door.id]; if (p === false || p === 'none') return null;
  if (p) return cams.find(c => c.id === p) || null;
  const own = cams.find(c => c.door === door.id); if (own) return own;
  const W = words(door.name || '', door.id.split('.')[1]);
  const fit = cams.map(c => { const C = words(c.name || '', camBase(c.id)), n = [...C].filter(w => W.has(w)).length; return { c, n, left: C.size - n }; }).filter(x => x.n).sort((x, y) => y.n - x.n || x.left - y.left);
  if (fit.length) return fit[1] && fit[1].n === fit[0].n && fit[1].left === fit[0].left ? null : fit[0].c;
  const a = areaOf(door.id), near = a ? cams.filter(c => areaOf(c.id) === a) : [];
  return near.length === 1 ? near[0] : null;
}

// the option (`panels.security.playback`): both (on, the default), only the switch, only the doors' clips, or off
export const playbackMode = v => ({ grid: v !== false && v !== 'off' && v !== 'doors', doors: v !== false && v !== 'off' && v !== 'switch' });
