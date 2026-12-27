// What a door, a cabinet or a counter is made of (`material`): the list (stone only for cabinets and counters), its default colour, how it shines, and its
// grain. The grain is grey (white = the door's own colour), so any colour can be given to any material. Pure, unit-tested;
// scene.js puts the grain on them.

// [value, name, default colour, roughness, metalness]
export const DOOR_MATERIALS = [
  ['oak', 'Oak', '#c69c6d', 0.6, 0], ['pine', 'Pine', '#ddb67f', 0.65, 0], ['walnut', 'Walnut', '#8a5a3a', 0.5, 0], ['dark', 'Dark wood', '#5a3d2e', 0.45, 0],
  ['planks', 'Wood planks', '#9a7048', 0.75, 0], ['painted', 'Painted', '#f1f1ee', 0.35, 0], ['metal', 'Metal', '#b4bac2', 0.3, 0.4]];
// a cabinet's, a counter's (furniture `box` and `block`) and a table's: the same, and stone. `material`: the body, or a table's legs;
// `top_material`: the top (none on a cabinet or counter: as its body)
export const PIECE_MATERIALS = [...DOOR_MATERIALS, ['marble', 'Marble', '#efedea', 0.2, 0], ['granite', 'Granite', '#a9a7a6', 0.3, 0], ['black_granite', 'Black granite', '#505157', 0.12, 0]];
const find = (list, v) => list.find(m => m[0] === String(v ?? '').trim().toLowerCase()) || null;
export const doorMaterial = v => find(DOOR_MATERIALS, v);
export const TOPPED = ['box', 'block', 'table'];
export const pieceMaterial = (f, key = 'material') => (TOPPED.includes(f?.type) ? find(PIECE_MATERIALS, f[key]) : null);
export const wallTable = f => f?.type === 'table' && f.style === 'wall'; // a table fixed to the wall, on one leg
// their colors when none is given: the body's (a table's legs'), and the top's
export const pieceColor = f => pieceMaterial(f)?.[2] || (f.type === 'table' ? '#b7a684' : '#8b6b45');
export const topColor = f => pieceMaterial(f, 'top_material')?.[2] || (f.type === 'table' ? '#d8ccb2' : f.color ?? pieceColor(f));
export const isStone = kind => ['marble', 'granite', 'black_granite'].includes(kind); // no grain to run along

// a door's colour when none is given (`color`): its material's, else a glass door's is its frame's, a garage door's its curtain's
export const doorColor = d => doorMaterial(d.material)?.[2] || (!d.gate && d.garage ? '#cbd5e1' : !d.gate && (d.style === 'glass' || d.style === 'sliding') ? '#3f4752' : d.main ? '#5b3a1e' : '#6b4423');

// Texture coordinates for a box of w × h × d metres, one repeat a metre (two along the grain: `repeat` of the picture), so the grain has the same size on every part of a
// door and runs along its length (`along`: 'x' or 'y'; left out: the box's longest side). In the order of three.js's
// BoxGeometry: its uv (0…1) in, metres out. ox / oy: where on the board this part was cut, so two doors differ.
export function grainUV(uv, w, h, d, along, ox = 0, oy = 0) {
  const ax = along || (w > h ? 'x' : 'y'), out = new Float32Array(uv.length);
  const F = [['z', d, 'y', h], ['z', d, 'y', h], ['x', w, 'z', d], ['x', w, 'z', d], ['x', w, 'y', h], ['x', w, 'y', h]];
  for (let i = 0; i < uv.length / 2; i++) {
    const [ua, ul, , vl] = F[i >> 2], u = uv[i * 2] * ul, v = uv[i * 2 + 1] * vl, turn = ua === ax;
    out[i * 2] = (turn ? v : u) + ox; out[i * 2 + 1] = (turn ? u : v) + oy;
  }
  return out;
}

// marble's veins, granite's specks
function stone(kind, n, rnd) {
  const P = 2 * Math.PI, ph = Array.from({ length: 12 }, () => rnd() * P), px = new Float32Array(n * n).fill(1);
  if (kind === 'marble') {
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / n, y = j / n, S = (a, b, k) => Math.sin(P * (a * x + b * y) + ph[k]);
      const bend = 0.8 * S(1, -1, 0) + 0.5 * S(2, 1, 1) + 0.22 * S(-3, 4, 2) + 0.1 * S(7, 5, 3) + 0.05 * S(-13, 11, 4) + 0.025 * S(23, 19, 5);
      const vein = (v, w) => Math.exp(-Math.abs(Math.sin(v / 2)) / w), main = P * (x + y) + bend * 1.45, thin = P * (3 * x + y) + bend * 3.1 + S(1, 2, 6); // thin lines the bend sends wandering
      px[j * n + i] = 0.96 + 0.02 * S(1, 1, 7) - 0.3 * vein(main, 0.022) * (0.6 + 0.4 * S(2, -1, 8)) - 0.13 * vein(thin, 0.03) * (0.5 + 0.5 * S(1, 2, 9)) - 0.09 * vein(main + 0.25 * S(3, -2, 10), 0.22);
    }
  } else {
    const dark = kind === 'black_granite'; if (dark) px.fill(0.5); // light specks on a dark stone
    for (let k = 0; k < Math.round(n * n * (dark ? 0.03 : 0.09)); k++) {
      const cx = Math.floor(rnd() * n), cy = Math.floor(rnd() * n), r = 0.6 + rnd() * rnd() * (dark ? 1.4 : 2.4) * (n / 512), v = dark ? (rnd() < 0.2 ? 0.85 + rnd() * 0.15 : 0.4 + rnd() * 0.2) : rnd() < 0.3 ? 0.25 + rnd() * 0.2 : 0.65 + rnd() * 0.5, m = Math.ceil(r);
      for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (a * a + b * b <= r * r) px[((cy + b + n) % n) * n + (cx + a + n) % n] = v;
    }
  }
  return Uint8ClampedArray.from(px, v => v * 255);
}

// The grain as n × n greys (0…255), running down the picture; it repeats without a seam both ways. null: a smooth material.
export function grain(kind, n = 512, rnd = Math.random) {
  if (!find(PIECE_MATERIALS, kind) || kind === 'painted') return null;
  if (isStone(kind)) return stone(kind, n, rnd);
  const px = new Float32Array(n * n), P = 2 * Math.PI, at = (x, y) => ((y % n + n) % n) * n + (x % n + n) % n;
  const ph = Array.from({ length: 8 }, () => rnd() * P), near = v => v - Math.round(v); // the shortest way round the repeat
  const knots = kind === 'pine' ? Array.from({ length: 3 }, (_, i) => [(i + 0.2 + rnd() * 0.6) / 3, rnd(), 0.018 + rnd() * 0.014]) : [];
  const boards = 7, tone = Array.from({ length: boards }, () => 0.8 + rnd() * 0.2), shift = Array.from({ length: boards }, () => rnd());
  // rings: how many year rings across, arch: how far they rise into arches, wave: how much they wander, deep: how dark
  const R = { oak: [17, 1.5, 0.22, 0.26], pine: [10, 1.3, 0.16, 0.24], walnut: [14, 1.9, 0.5, 0.34], dark: [30, 0.6, 0.15, 0.34], planks: [18, 0.8, 0.2, 0.26] }[kind];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let x = i / n, y = j / n, v = 1;
    if (kind === 'metal') { px[j * n + i] = 0.95; continue; }
    const b = kind === 'planks' ? Math.floor(x * boards) : 0; if (kind === 'planks') { y += shift[b]; x += shift[b]; }
    let f = R[0] * (1 - Math.cos(P * x)) / 2 + R[1] * Math.cos(P * y + ph[0]) + R[2] * (Math.sin(P * (x + 2 * y) + ph[1]) + 0.6 * Math.sin(P * (3 * y - 2 * x) + ph[2]) + 0.3 * Math.sin(P * (5 * y + 3 * x) + ph[3]));
    for (const [kx, ky, r] of knots) { const q = Math.hypot(near(x - kx), near(y - ky) * 1.3) / r; if (q < 6) f += 3 * Math.exp(-q * q / 5); if (q < 1.4) v *= 0.45 + 0.55 * Math.min(1, q / 1.4) ** 2; }
    const r = f - Math.floor(f); // one ring: slowly darker, then a sharp edge
    v *= 1 - R[3] * (r < 0.85 ? (r / 0.85) ** 2.2 : (1 - r) / 0.15);
    v *= 0.95 + 0.05 * Math.sin(P * (2 * x + y) + ph[4]); // a slow change of tone
    if (kind === 'planks') { const e = (i / n * boards) % 1, g = Math.min(e, 1 - e); v *= tone[b] * (g < 0.035 ? 0.3 : g < 0.07 ? 0.8 : 1); }
    px[j * n + i] = v;
  }
  // fine lines along the grain: pores in wood, brush marks in metal
  const [count, len, dark] = { oak: [2600, 0.07, 0.2], pine: [900, 0.12, 0.07], walnut: [1800, 0.05, 0.22], dark: [2600, 0.12, 0.25], planks: [1800, 0.08, 0.16], metal: [5200, 0.45, 0.07] }[kind];
  for (let k = 0; k < Math.round(count * (n / 512) ** 2); k++) {
    const x = Math.floor(rnd() * n), y = Math.floor(rnd() * n), l = Math.max(2, Math.round(len * n * (0.4 + rnd()))), m = kind === 'metal' ? 1 + (rnd() - 0.5) * 2 * dark : 1 - dark * rnd();
    for (let t = 0; t < l; t++) px[at(x, y + t)] *= m;
  }
  return Uint8ClampedArray.from(px, v => v * 255);
}
