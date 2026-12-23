// Sweet Home — Christmas decorations (optional, `christmas` in the config): when they show, where the house's string
// lights and the tree go. Pure (no DOM, no three.js), unit-tested in test/model.test.mjs; drawn by `setXmas` in
// scene.js (the house) and by the `xmas` attribute in styles.js (the cards).
import { roomWords, inPoly } from './model.js';

// `christmas`: true / 'on' (always), 'season' (1 December to 6 January), anything else off
// on (`true`), off (`false` / 'off') or, by default (not set), only in the season
export const xmasMode = v => (v === true || v === 'on' ? 'on' : v === false || v === 'off' ? '' : 'season');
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
    if (o || ['fence', 'rail', 'kerb', 'half', 'glass'].includes(type)) continue;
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

/* ------------------------------------------------------------------ */
/* The cards' decorations: small SVG pictures (drawn here, no image files), used as CSS backgrounds by styles.js     */
/* ------------------------------------------------------------------ */
const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f = n => (Math.round(n * 10) / 10).toString();
const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
// as a CSS url(): only the characters a data: URL needs escaped (" → ', and % # < > { }), so it stays small
export const svgUrl = s => `url("data:image/svg+xml,${s.replace(/"/g, "'").replace(/[%#<>{}]/g, encodeURIComponent)}")`;
const GREENS = ['#0f5132', '#166534', '#15803d', '#1b6b3a', '#2f8a4c'];

// pine needles along a quadratic curve (x0,y0) → (x1,y1) bent through (cx,cy)
function branch(r, [x0, y0], [cx, cy], [x1, y1], len = 13, dens = 1) {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3 * dens), p = GREENS.map(() => '');
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1;
    const a = Math.atan2(2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)), L = len * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)));
    for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      const b = a + side * (0.55 + r() * 0.5) - 0.25, l = L * (0.7 + r() * 0.4);
      const c = Math.floor(r() * GREENS.length); p[c] += `M${f(x)} ${f(y)}l${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}`;
    }
  }
  return `<g stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#5b3a1e" stroke-width="2"/>${p.map((d, i) => `<path d="${d}" stroke="${GREENS[i]}"/>`).join('')}</g>`;
}
// a holly leaf from (x,y), `len` long, pointing at angle a (radians): sharp points with hollow curves between them
function hollyLeaf(x, y, len, a, w = len * 0.36) {
  const k = 4, pt = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  let d = `M${pt(0, 0).map(f).join(' ')}`;
  for (const s of [-1, 1]) {
    const idx = s < 0 ? [...Array(k + 1).keys()].slice(1) : [...Array(k).keys()].reverse();
    for (const i of idx) {
      const u = len * i / k, v = s * w * Math.sin(Math.PI * Math.min(i / k, 0.92)) * (i === k ? 0 : 1), pu = len * (i - (s < 0 ? 0.5 : -0.5)) / k, pv = s * w * 0.45 * Math.sin(Math.PI * pu / len);
      d += `Q${pt(pu, pv).map(f).join(' ')} ${pt(u, v).map(f).join(' ')}`;
    }
  }
  const [mx, my] = pt(len * 0.92, 0);
  return `<path d="${d}Z" fill="url(#hl)" stroke="#0b3d1f" stroke-width=".6"/><path d="M${pt(0, 0).map(f).join(' ')}L${f(mx)} ${f(my)}" stroke="#4ade80" stroke-opacity=".45" stroke-width=".7"/>`;
}
const berry = (x, y, r = 3) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#hb)"/><circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.3)}" fill="#fff" fill-opacity=".7"/>`;
const HOLLY_DEFS = '<linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f9e57"/><stop offset="1" stop-color="#14532d"/></linearGradient><radialGradient id="hb" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".6" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>';
// a holly sprig for a top-left corner (two or three leaves and berries); `rot` turns it for the other corners
export function holly(rot = 0, size = 48) {
  const body = `<g transform="rotate(${rot} 24 24)">${hollyLeaf(17, 15, 24, 0.12)}${hollyLeaf(15, 17, 22, 1.42)}${hollyLeaf(16, 16, 15, 0.78, 5)}${berry(15, 14, 3.4)}${berry(20, 17.5, 3)}${berry(13, 20, 2.8)}</g>`;
  return svg(48, 48, body, HOLLY_DEFS).replace('width="48" height="48"', `width="${size}" height="${size}"`);
}
const bauble = (x, y, r, c1, c2, id) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>` +
  `<path d="M${f(x)} ${f(y - r - 9)}V${f(y - r)}" stroke="#d4af37" stroke-width=".8"/><rect x="${f(x - r * 0.3)}" y="${f(y - r - 2.4)}" width="${f(r * 0.6)}" height="3" rx=".8" fill="#d4af37"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${id})"/>`;
const bow = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M0 0C-4 -8 -15 -9 -14 -2C-13 3 -5 2 0 0Z M0 0C4 -8 15 -9 14 -2C13 3 5 2 0 0Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/><path d="M-1 1L-7 12L-3 11L-1 14Z M1 1L7 12L3 11L1 14Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width=".6"/><circle r="2.8" fill="#991b1b"/><path d="M-9 -4C-7 -6 -4 -5 -2 -2M9 -4C7 -6 4 -5 2 -2" stroke="#fca5a5" stroke-opacity=".6" fill="none" stroke-width=".8"/></g>`;
const cone = (x, y, a) => { let p = ''; for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) p += `<path d="M${f(j * 2.6 - 2)} ${f(i * 3.4 - 5)}q2 2.6 4 0" stroke="#3b2210" fill="none" stroke-width=".7"/>`; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})"><ellipse rx="5.5" ry="8" fill="#8b5a2b"/>${p}</g>`; };
const fairy = (x, y, r = 2) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 3)}" fill="url(#fg)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff6d5"/>`;
const FAIRY_DEF = '<radialGradient id="fg"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc94a" stop-opacity=".45"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>';

// the header's top corner: pine branches with pine cones, baubles, a bow and fairy lights
export function garland() {
  const r = rng(7), W = 320, H = 170;
  let body = branch(r, [W + 6, -4], [250, 30], [150, 6], 15) + branch(r, [W + 4, 10], [300, 70], [292, 150], 14) + branch(r, [W, 0], [255, 50], [205, 62], 13) + branch(r, [270, 12], [230, 40], [180, 34], 11, 0.9);
  let defs = FAIRY_DEF;
  const balls = [[232, 52, 11, '#ff4d4d', '#7f1d1d'], [182, 46, 8.5, '#ffe08a', '#a16207'], [278, 88, 9, '#ffe08a', '#a16207'], [300, 128, 10, '#ff4d4d', '#7f1d1d'], [258, 40, 6.5, '#ff4d4d', '#7f1d1d']];
  balls.forEach(([x, y, rr, c1, c2], i) => { const s = bauble(x, y, rr, c1, c2, 'b' + i); const g = s.match(/^<radialGradient[\s\S]*?<\/radialGradient>/)[0]; defs += g; body += s.slice(g.length); });
  body += cone(206, 30, -20) + cone(296, 52, 15) + cone(160, 18, 30) + bow(236, 22, 1.15);
  body += '<path d="M120 2C150 30 185 26 205 14S250 38 270 30 305 50 318 44" stroke="#3b3b3b" stroke-width=".8" fill="none"/>';
  for (const [x, y] of [[124, 6], [140, 17], [158, 23], [176, 22], [194, 18], [214, 14], [232, 25], [250, 33], [268, 31], [288, 38], [306, 46]]) body += fairy(x, y + 2, 1.6);
  return svg(W, H, body, defs);
}
// a Santa hat, tilted, for the last person's photo in the header
export function santaHat() {
  return svg(40, 34, '<defs><linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#991b1b"/></linearGradient></defs>' +
    '<path d="M5 26C7 14 15 5 25 4C32 3 36 8 37 15L33 14C31 10 28 9 26 11C24 17 26 23 27 27Z" fill="url(#sh)"/><circle cx="35" cy="16" r="4.2" fill="#fff"/><circle cx="34" cy="15" r="2" fill="#e2e8f0"/>' +
    '<rect x="2" y="23" width="28" height="8" rx="4" fill="#fff"/><path d="M5 27h22" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round"/>');
}
// a wreath of pine and holly berries (round the open tab's icon)
export function wreath() {
  const r = rng(3), p = GREENS.map(() => '');
  for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, rr = 14 + (r() - 0.5) * 3, x = 20 + Math.cos(a) * rr, y = 20 + Math.sin(a) * rr, b = a + Math.PI / 2 + (r() - 0.5) * 1.4, l = 4 + r() * 3; p[Math.floor(r() * GREENS.length)] += `M${f(x)} ${f(y)}l${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}`; }
  let body = `<g stroke-width="1.8" stroke-linecap="round">${p.map((d, i) => `<path d="${d}" stroke="${GREENS[i]}"/>`).join('')}</g>`;
  for (const a of [0.4, 1.3, 2.4, 3.5, 4.4, 5.5]) body += berry(20 + Math.cos(a) * 14, 20 + Math.sin(a) * 14, 1.6);
  return svg(40, 40, body, HOLLY_DEFS);
}
// a few holly leaves and berries (on the Energy card's Home circle)
export const hollyBadge = () => svg(40, 30, `${hollyLeaf(18, 18, 15, -2.6)}${hollyLeaf(20, 18, 15, -0.5)}${berry(18, 16, 3)}${berry(23, 19, 2.6)}${berry(15, 20, 2.4)}`, HOLLY_DEFS);
// a card's top-left corner: pine along the top and down the side, holly, berries and a pine cone (`flip`: the top-right one)
export function cornerSprig(flip = false) {
  const r = rng(11);
  let body = branch(r, [14, 16], [50, 12], [104, 20], 9) + branch(r, [14, 16], [12, 50], [16, 92], 9) + branch(r, [16, 18], [38, 26], [60, 36], 7, 0.8);
  body += hollyLeaf(24, 24, 17, 0.25) + hollyLeaf(22, 26, 16, 1.35) + berry(22, 23, 3) + berry(27, 26, 2.6) + berry(19, 28, 2.6) + cone(50, 28, -35);
  return svg(110, 96, flip ? `<g transform="translate(110 0) scale(-1 1)">${body}</g>` : body, HOLLY_DEFS);
}
// warm-white fairy lights hanging in loops (a 90 px tile, repeated along a card's top or under the header).
// `bright`: only the bulbs, glowing more (faded in and out over the first, they twinkle)
export function warmStrand(bright = false) {
  const y = x => { const t = x / 90; return (1 - t) ** 2 * 3 + 2 * t * (1 - t) * 19 + t * t * 3; };
  let body = bright ? '' : '<path d="M0 3Q45 19 90 3" stroke="#3f3a2a" stroke-width=".9" fill="none"/>';
  for (const x of [9, 27, 45, 63, 81]) body += fairy(x, y(x) + 2.2, bright ? 2.4 : 1.9);
  return svg(90, 26, body, FAIRY_DEF);
}
// the same lights hanging down a card's side, two loops, the wire through every bulb (`flip`: the right side)
export function sideStrand(flip = false) {
  const x = y => { const t = (y % 90) / 90; return 2 * t * (1 - t) * 14 + 3; };
  let body = '<path d="M3 0Q17 45 3 90Q17 135 3 180" stroke="#3f3a2a" stroke-width=".9" fill="none"/>';
  for (let y = 9; y < 180; y += 18) body += fairy(x(y) + 2, y, 1.9);
  return svg(26, 180, flip ? `<g transform="translate(26 0) scale(-1 1)">${body}</g>` : body, FAIRY_DEF);
}
// the swag at the top middle of each tab's main card: pine both ways, a big bow, red and gold baubles, lights
export function swag() {
  const r = rng(5);
  let body = branch(r, [120, 14], [80, 30], [18, 10], 12) + branch(r, [120, 14], [160, 30], [222, 10], 12) + branch(r, [120, 16], [100, 24], [70, 20], 10, 0.8) + branch(r, [120, 16], [140, 24], [170, 20], 10, 0.8);
  let defs = FAIRY_DEF + HOLLY_DEFS;
  [[78, 38, 7.5, '#ff4d4d', '#7f1d1d'], [166, 38, 7.5, '#ffe08a', '#a16207'], [40, 26, 5.5, '#ffe08a', '#a16207'], [200, 26, 5.5, '#ff4d4d', '#7f1d1d']].forEach(([x, y, rr, c1, c2], i) => { const s = bauble(x, y, rr, c1, c2, 'w' + i); const g = s.match(/^<radialGradient[\s\S]*?<\/radialGradient>/)[0]; defs += g; body += s.slice(g.length); });
  for (const [x, y] of [[30, 16], [56, 24], [96, 26], [144, 26], [184, 24], [210, 16]]) body += fairy(x, y, 1.8);
  return svg(240, 78, body + bow(120, 20, 1.9), defs);
}
const SNOW_DEF = '<linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eef4fb"/><stop offset="1" stop-color="#c7d6ea"/></linearGradient>';
export function snowCorner(flip = false) {
  const body = '<path d="M0 34C-1 18 9 6 24 4C34 2 44 5 52 3C58 2 63 6 70 8L70 12C56 10 40 11 26 12C13 13 4 21 4 32C4 37 2 40 1 38Z" fill="url(#sn)"/><path d="M8 20C12 12 20 9 28 8" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"/>';
  return svg(70, 42, flip ? `<g transform="translate(70 0) scale(-1 1)">${body}</g>` : body, SNOW_DEF);
}
export function snowStrip() {
  return svg(200, 12, '<path d="M0 8C14 3 28 6 44 4S80 2 98 5 138 3 160 6 186 3 200 7V12H0Z" fill="url(#sn)"/>', SNOW_DEF).replace('<svg ', '<svg preserveAspectRatio="none" ');
}
// a thick snow cap for chips and tiles: heavier at both ends, a few sparkles (stretched to the width)
export function snowCap() {
  let s = '<path d="M0 16C0 6 6 2 16 3C30 4 44 6 60 5S100 4 130 5 170 4 184 3C194 2 200 6 200 16C196 12 192 10 186 10C150 11 50 11 14 10C8 10 4 12 0 16Z" fill="url(#sn)"/>';
  for (const [x, y] of [[22, 6], [70, 6.5], [118, 6], [160, 5.5], [188, 7]]) s += `<circle cx="${x}" cy="${y}" r=".8" fill="#fff"/><path d="M${x - 2.2} ${y}h4.4M${x} ${y - 2.2}v4.4" stroke="#fff" stroke-width=".4"/>`;
  return svg(200, 16, s, SNOW_DEF).replace('<svg ', '<svg preserveAspectRatio="none" ');
}

// the CSS that puts these pictures on the cards (with `xmas` on the card); styles.js has the rest (snow, twinkling).
// Built the first time the decorations show, then kept.
let XCSS = '';
export function xmasCss() {
  if (XCSS) return XCSS;
  const A = { garland: svgUrl(garland()), hat: svgUrl(santaHat()), wreath: svgUrl(wreath()), badge: svgUrl(hollyBadge()),
    holly0: svgUrl(holly(0)), holly90: svgUrl(holly(90)), holly180: svgUrl(holly(180)), holly270: svgUrl(holly(270)),
    sprigL: svgUrl(cornerSprig()), sprigR: svgUrl(cornerSprig(true)), snowL: svgUrl(snowCorner()), snowR: svgUrl(snowCorner(true)), snowS: svgUrl(snowStrip()), cap: svgUrl(snowCap()),
    strand: svgUrl(warmStrand()), glow: svgUrl(warmStrand(true)), sideL: svgUrl(sideStrand()), sideR: svgUrl(sideStrand(true)), swag: svgUrl(swag()) };
  // pictures used more than once: each is written once, as a variable on the card
  const V = { sprigL: A.sprigL, sprigR: A.sprigR, cap: A.cap, strand: A.strand };
  const vars = Object.entries(V).map(([k, v]) => `--x-${k}:${v}`).join(';');
  for (const k in V) A[k] = `var(--x-${k})`;
  // a card's ::before box reaches 16 px past its top and sides: the corners' pine, the snow, the lights along the top
  // (between the corners: content-box) and down both sides; the main card of each tab gets the swag on top of them
  const layers = `${A.sprigL} left top/110px 96px no-repeat border-box,${A.sprigR} right top/110px 96px no-repeat border-box,
    ${A.snowL} left 14px top 6px/70px 42px no-repeat border-box,${A.snowR} right 14px top 6px/70px 42px no-repeat border-box,${A.snowS} center top 8px/calc(100% - 160px) 12px no-repeat border-box,
    ${A.strand} left top 16px/90px 26px repeat-x content-box,${A.sideL} left 6px top 76px/26px 180px no-repeat border-box,${A.sideR} right 6px top 76px/26px 180px no-repeat border-box`;
  const clip = 'border-box,border-box,border-box,border-box,border-box,content-box,border-box,border-box';
  return (XCSS = `/* every card: pine and holly over its top corners under snow, warm fairy lights looping along its top and down
   its sides (::after: brighter bulbs fading in and out over them, so they twinkle; in 4 steps, as each step makes every
   card's frosted glass draw again) */
:host([xmas]){${vars};--xmas-card:${layers}}
:host([xmas]) .card{margin-top:6px}
:host([xmas]) .card::before{content:'';position:absolute;top:-16px;left:-16px;right:-16px;height:min(272px,calc(100% + 16px));padding:0 56px;pointer-events:none;z-index:2;background:var(--xmas-card);background-clip:${clip}}
:host([xmas]) :is(.tab>.card:first-child,.tab>div>.card:first-child)::before{background:${A.swag} center top/240px 78px no-repeat border-box,var(--xmas-card);background-clip:border-box,${clip}}
:host([xmas]) .card::after{content:'';position:absolute;top:0;left:40px;right:40px;height:26px;pointer-events:none;z-index:1;background:${A.glow} left top/90px 26px repeat-x;opacity:0;animation:xblink 2.6s steps(4) infinite alternate}
/* the header: a pine garland in its top corner (behind the chips), fairy lights along its bottom, a Santa hat on the
   last person, snow on the chips, a tree after the greeting */
:host([xmas]) .top{isolation:isolate}
:host([xmas]) .top::after{content:'';position:absolute;top:-16px;inset-inline-end:-18px;width:380px;height:202px;background:${A.garland} right top/contain no-repeat;pointer-events:none;z-index:-1}
:host([xmas]) .app[dir=rtl] .top::after{transform:scaleX(-1)}
@media (max-width:640px){:host([xmas]) .top::after{width:250px;height:133px;top:-12px;inset-inline-end:-14px}}
:host([xmas]) .top::before{content:'';position:absolute;left:-14px;right:-14px;bottom:-20px;height:26px;background:${A.strand} left top/90px 26px repeat-x;pointer-events:none;z-index:-1}
:host([xmas]) .greet::after{content:' 🎄'}
:host([xmas]) .persons .person:last-child::before{content:'';position:absolute;top:-17px;inset-inline-end:-11px;width:34px;height:29px;background:${A.hat} center/contain no-repeat;transform:rotate(16deg);pointer-events:none;z-index:2}
:host([xmas]) .chip{position:relative}
:host([xmas]) .chip::before{content:'';position:absolute;top:-7px;left:6%;right:6%;height:13px;background:${A.cap} center/100% 100% no-repeat;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(15,23,42,.35))}
/* the open tab: a wreath round its icon */
:host([xmas]) .tb .ti{isolation:isolate}
:host([xmas]) .tb.on .ti::before{content:'';position:absolute;inset:-10px;background:${A.wreath} center/contain no-repeat;z-index:-1;pointer-events:none}
/* status pills (Disarmed, Importing…): a gold outline with a soft glow */
:host([xmas]) .ch .pill{border-color:rgba(212,175,55,.85);box-shadow:0 0 10px -2px rgba(255,196,77,.45),inset 0 0 6px -2px rgba(255,196,77,.35)}
/* Energy: the flow lines turn into strings of round bulbs, holly on the Home circle, snow on the totals */
:host([xmas]) .fl.act{stroke-dasharray:.1 12;stroke-width:6.5}
:host([xmas]) .n-home::after{content:'';position:absolute;top:30px;left:calc(50% + 6px);width:30px;height:22px;background:${A.badge} center/contain no-repeat;pointer-events:none}
:host([xmas]) .kpis>div{position:relative}
:host([xmas]) .kpis>div::before{content:'';position:absolute;top:-6px;left:4%;right:4%;height:12px;background:${A.cap} center/100% 100% no-repeat;pointer-events:none}
/* popups (room details, info sheets, the PIN pad): a lighter touch inside their top edge (they scroll, so nothing can
   hang outside them): snow along the top and small pine and holly sprigs in the two top corners; no lights */
:host([xmas]) .sheet{position:relative;padding-top:26px}
:host([xmas]) .drawer{padding-top:26px}
:host([xmas]) :is(.sheet,.drawer)::before{content:'';position:absolute;top:0;left:0;right:0;height:80px;pointer-events:none;z-index:5;
  background:${A.sprigL} left -6px top -6px/88px 77px no-repeat,${A.sprigR} right -6px top -6px/88px 77px no-repeat,${A.cap} center top -3px/calc(100% - 96px) 12px no-repeat}
/* the 3D view: a gold frame with holly in its corners and small lights along it */
:host([xmas]) .viewport::after{content:'';position:absolute;inset:6px;border-radius:14px;pointer-events:none;z-index:3;
  box-shadow:inset 0 0 0 2px rgba(212,175,55,.85),inset 0 0 0 3.5px rgba(127,29,29,.55),0 0 16px -4px rgba(255,196,77,.4);
  background:${A.holly0} left -4px top -4px/44px 44px no-repeat,${A.holly90} right -4px top -4px/44px 44px no-repeat,${A.holly180} right -3px bottom -3px/32px 32px no-repeat,${A.holly270} left -3px bottom -3px/32px 32px no-repeat,
    radial-gradient(circle,#fff6d5 0 1.5px,rgba(255,201,74,.5) 2.4px,transparent 4px) left 40px top -3px/36px 8px repeat-x,
    radial-gradient(circle,#fff6d5 0 1.5px,rgba(255,201,74,.5) 2.4px,transparent 4px) left 40px bottom -3px/36px 8px repeat-x,
    radial-gradient(circle,#fff6d5 0 1.5px,rgba(255,201,74,.5) 2.4px,transparent 4px) left -3px top 40px/8px 36px repeat-y,
    radial-gradient(circle,#fff6d5 0 1.5px,rgba(255,201,74,.5) 2.4px,transparent 4px) right -3px top 40px/8px 36px repeat-y}
`);
}
