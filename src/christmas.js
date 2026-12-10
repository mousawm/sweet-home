// Sweet Home — Christmas decorations (optional, `christmas` in the config): when they show, where the house's string
// lights and the tree go. Pure (no DOM, no three.js), unit-tested in test/model.test.mjs; drawn by `setXmas` in
// scene.js (the house) and by the `xmas` attribute in styles.js (the cards).
import { roomWords, inPoly } from './model.js';

// `christmas`: true / 'on' (always), 'season' (1 December to 6 January), anything else off
export const xmasMode = v => (v === true || v === 'on' ? 'on' : v === 'season' ? 'season' : '');
export const inSeason = (d = new Date()) => (d.getMonth() === 11) || (d.getMonth() === 0 && d.getDate() <= 6);
export const xmasOn = (cfg, d = new Date()) => { const m = xmasMode(cfg?.christmas); return m === 'on' || (m === 'season' && inSeason(d)); };

// the bulb colours of the string lights (red, gold, green, blue, warm white), in turn along each wall
export const BULB_COLORS = [0xff3b3b, 0xffc94a, 0x3ee87a, 0x4aa8ff, 0xfff1d6];

// the outside of the house: wall pieces with no indoor room on one of their sides (a garden, balcony or driveway counts
// as outside; fences, rails, low and glass walls left out)
const OUTDOOR = /garden|yard|patio|terrace|balcony|outside|outdoor|driveway|carport|parking/;
const inRoom = (rooms, x, z, lvl) => rooms.some(r => (r.level ?? 0) === lvl && (r.poly ? inPoly(x, z, r.poly) : (r.rects || []).some(([a, b, c, d]) => x > a && x < c && z > b && z < d)));
export function outerWalls(walls, rooms) {
  const out = []; rooms = (rooms || []).filter(r => !OUTDOOR.test(roomWords(r.name)));
  for (const [x1, z1, x2, z2, type, lvl, o] of walls || []) {
    if (o || ['fence', 'rail', 'half', 'glass'].includes(type)) continue;
    const len = Math.hypot(x2 - x1, z2 - z1); if (len < 0.3) continue;
    const nx = -(z2 - z1) / len * 0.3, nz = (x2 - x1) / len * 0.3, mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, l = lvl ?? 0;
    const a = inRoom(rooms, mx + nx, mz + nz, l), b = inRoom(rooms, mx - nx, mz - nz, l);
    if (a !== b) out.push({ x1, z1, x2, z2, level: l, ox: (a ? -nx : nx) / 0.3, oz: (a ? -nz : nz) / 0.3 }); // (ox, oz): towards the outside
  }
  return out;
}

// bulbs about every `gap` metres along each wall, just outside it; each with its colour and a twinkle phase
export function bulbsAlong(segs, gap = 0.32) {
  const out = []; let k = 0;
  for (const s of segs) {
    const len = Math.hypot(s.x2 - s.x1, s.z2 - s.z1), n = Math.max(1, Math.round(len / gap));
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      out.push({ x: s.x1 + (s.x2 - s.x1) * f + s.ox * 0.14, z: s.z1 + (s.z2 - s.z1) * f + s.oz * 0.14, level: s.level, c: BULB_COLORS[k % BULB_COLORS.length], phase: (k * 2.399) % (Math.PI * 2) });
      k++;
    }
  }
  return out;
}

// where the tree stands: in the living room (else the largest indoor room), in the corner of its largest part that is
// furthest from the room's furniture, 0.45 m from the walls. null without a room big enough.
export function treeSpot(rooms, furniture = []) {
  const area = rs => (rs || []).reduce((a, [x1, z1, x2, z2]) => a + Math.abs((x2 - x1) * (z2 - z1)), 0);
  const indoor = (rooms || []).filter(r => (r.rects || []).length && !OUTDOOR.test(roomWords(r.name)) && !/garage|stair|bath|toilet|wc|shower/.test(roomWords(r.name)));
  const pick = indoor.filter(r => /living|lounge|family|salon/.test(roomWords(r.name))).sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || area(b.rects) - area(a.rects))[0]
    || indoor.slice().sort((a, b) => area(b.rects) - area(a.rects))[0];
  if (!pick) return null;
  const [a, b, c, d] = pick.rects.slice().sort((p, q) => area([q]) - area([p]))[0], x1 = Math.min(a, c), x2 = Math.max(a, c), z1 = Math.min(b, d), z2 = Math.max(b, d);
  if (x2 - x1 < 1.2 || z2 - z1 < 1.2) return null;
  const pad = 0.45, mine = furniture.filter(f => f.room === pick.id && Number.isFinite(f.x) && Number.isFinite(f.z));
  const corners = [[x1 + pad, z1 + pad], [x2 - pad, z1 + pad], [x1 + pad, z2 - pad], [x2 - pad, z2 - pad]].filter(([x, z]) => !pick.poly || inPoly(x, z, pick.poly));
  if (!corners.length) return null;
  const room = p => Math.min(Infinity, ...mine.map(f => Math.hypot(f.x - p[0], f.z - p[1])));
  const best = corners.reduce((p, q) => (room(q) > room(p) + 1e-9 ? q : p));
  return { room: pick.id, level: pick.level ?? 0, x: best[0], z: best[1] };
}
