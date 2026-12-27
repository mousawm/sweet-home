/*
 * Sweet Home — how a fireplace is drawn: its 3D piece (`buildFireplace`, moved each frame by `tendFire`) and the picture on its
 * card (`fireArt`, SVG). Both take the state src/fireplace.js reads: flame height, speed, brightness and colours, the front
 * burner, the pilot, the ember bed and the light.
 */
import { applianceBox, applianceH, applianceY, DEFAULT_STYLE } from './appliances.js';
import { FLAME, EMBERS, LAMP_COLOR } from './fireplace.js';

// what lies in the fire, and the colours of each type when none is picked
export const FUELS = [['logs', 'Logs'], ['crystals', 'Crystals'], ['stones', 'Stones']];
export const fuelOf = f => (FUELS.some(x => x[0] === f?.fuel) ? f.fuel : f?.style === 'linear' ? 'crystals' : 'logs');
export const FIRE_COLOR = { mantel: 0xe9e3d8, linear: 0x171a20, stove: 0x262a31 }, FIRE_TOP = 0x8a6a4b;
const styleOf = f => (FIRE_COLOR[f?.style] != null ? f.style : DEFAULT_STYLE.fireplace);

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
// a flame's three colours, from its edge to its heart
export function flameTones(c = FLAME) {
  if (c === FLAME) return ['#ff4a0c', '#ff9d2b', '#ffeab0'];
  const v = rgb(c), hi = Math.max(...v, 1), pure = toHex(v.map(x => (x / hi) ** 1.5 * 235));
  return [pure, mix(c, '#ffffff', 0.12), mix(c, '#ffffff', 0.7)];
}

/* ---------------- 3D ---------------- */
// flames on an upright card: noise that rises, cut to tongues; two colours side by side when the setting names two
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAG = `varying vec2 vUv; uniform float t, h, a, asp, seed, two; uniform vec3 c1, c2, c3, d1, d2, d3;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return ns(p) * 0.55 + ns(p * 2.1 + 7.3) * 0.3 + ns(p * 4.3 + 1.7) * 0.15; }
void main(){
  float x = vUv.x * asp, y = vUv.y / max(h, 0.03);
  float side = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
  x += (fb(vec2(x * 2.4 + seed, vUv.y * 2.2 - t * 0.9)) - 0.5) * 0.34 * min(y, 1.0);
  float lick = 0.42 + 0.95 * pow(ns(vec2(x * 4.6 + seed, t * 0.55)), 1.25);
  float n = fb(vec2(x * 7.0 + seed, vUv.y * 4.2 - t * 1.9));
  float d = side * lick - y * 0.92 + (n - 0.5) * (0.35 + 0.7 * min(y, 1.0));
  float f = smoothstep(0.02, 0.3, d) * side;
  float m = two * smoothstep(0.35, 0.65, ns(vec2(x * 2.3 + seed * 1.7, t * 0.12)));
  vec3 c = mix(mix(c1, d1, m), mix(c2, d2, m), smoothstep(0.08, 0.42, d));
  c = mix(c, mix(c3, d3, m), smoothstep(0.42, 0.95, d) * 0.9);
  gl_FragColor = vec4(c, f * a);
}`;

// M(colour, {r, m}) gives a shared material. Built facing the viewer, like the appliances. Returns { g, meshes (to tap), parts: what
// tendFire moves }.
export function buildFireplace(T, M, f, { wallH = 1.35, color, top }) {
  const st = styleOf(f), fuel = fuelOf(f), ew = f.facing === 'e' || f.facing === 'w', [bw, bd] = applianceBox({ ...f, style: st }), W = ew ? bd : bw, D = ew ? bw : bd;
  const H = applianceH({ ...f, style: st }, wallH), y0 = applianceY({ ...f, style: st }, wallH), fz = D / 2;
  const g = new T.Group(), meshes = [], tone = (c, k) => { const o = new T.Color(c); if (k > 1) o.lerp(new T.Color(0xffffff), k - 1); else o.multiplyScalar(k); return o.getHex(); };
  const put = (geo, mat, x, y, z, solid = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (solid) { m.castShadow = m.receiveShadow = true; meshes.push(m); } g.add(m); return m; };
  const bx = (x, y, z, w, h, d, mat, solid) => put(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, solid);
  const body = M(color, { r: st === 'mantel' ? 0.7 : 0.45, m: st === 'mantel' ? 0 : 0.35 }), shelf = M(top, { r: 0.6 }), iron = M(0x15171b, { r: 0.6, m: 0.4 });
  // the firebox: what of it is open to the front (its middle, its bottom, width, height) and how deep it is
  let O;
  if (st === 'linear') {
    const e = Math.min(0.05, H * 0.12); O = { x: 0, y: y0 + e, w: W - e * 2, h: H - e * 2, d: D - 0.05, z: fz };
    bx(0, y0, 0, W, e, D, body); bx(0, y0 + H - e, 0, W, e, D, body); for (const s of [-1, 1]) bx(s * (W - e) / 2, y0 + e, 0, e, H - e * 2, D, body);
  } else if (st === 'stove') {
    const leg = Math.min(0.12, H * 0.16), b = H - leg - 0.03, ow = W * 0.72, oh = b * 0.56, oy = y0 + leg + b * 0.3, s = (W - ow) / 2;
    O = { x: 0, y: oy, w: ow, h: oh, d: D - 0.06, z: fz };
    for (const i of [-1, 1]) for (const j of [-1, 1]) put(new T.CylinderGeometry(0.018, 0.012, leg, 10), iron, i * (W / 2 - 0.05), y0 + leg / 2, j * (D / 2 - 0.05));
    bx(0, y0 + leg, 0, W, oy - y0 - leg, D, body); bx(0, oy + oh, 0, W, y0 + leg + b - oy - oh, D, body); for (const i of [-1, 1]) bx(i * (W - s) / 2, oy, 0, s, oh, D, body);
    bx(0, y0 + H - 0.03, 0, W + 0.04, 0.03, D + 0.04, f.top == null ? body : shelf);
    const chrome = M(0xc9d1da, { r: 0.25, m: 0.75 }); bx(ow / 2 + s * 0.45, oy + oh * 0.3, fz + 0.018, 0.016, oh * 0.4, 0.02, chrome); bx(0, y0 + leg + b * 0.1, fz + 0.002, ow * 0.9, 0.012, 0.012, chrome); // the door's handle, the ash drawer
    const up = Math.max(0.12, wallH - y0 - H); put(new T.CylinderGeometry(0.065, 0.065, up, 20), body, 0, y0 + H + up / 2, -D * 0.18);
  } else { // a mantelpiece: hearth, two legs, the frieze and the shelf
    const hearth = 0.05, sh = 0.05, depth = D - 0.1, z = -0.05, ow = W * 0.58, oh = (H - hearth - sh) * 0.72, s = (W - 0.1 - ow) / 2, y = y0 + hearth;
    O = { x: 0, y, w: ow, h: oh, d: depth - 0.03, z: fz - 0.1 };
    bx(0, y0, 0, W, hearth, D, M(tone(color, 0.62), { r: 0.5 }));
    for (const i of [-1, 1]) { bx(i * (ow + s) / 2, y, z, s, H - hearth - sh, depth, body); bx(i * (ow + s) / 2, y, fz - 0.09, s * 0.62, oh, 0.03, M(tone(color, 0.93), { r: 0.7 })); }
    bx(0, y + oh, z, ow, H - hearth - sh - oh, depth, body); bx(0, y + oh + 0.03, fz - 0.09, ow * 0.86, Math.max(0.03, H - hearth - sh - oh - 0.06), 0.02, M(tone(color, 0.93), { r: 0.7 }));
    bx(0, y0 + H - sh, 0.01, W, sh, D - 0.02, shelf);
  }
  // inside: dark walls that take the fire's light, open at the front
  const back = new T.MeshStandardMaterial({ color: 0x2a221e, roughness: 0.95, emissive: 0xff7a1a, emissiveIntensity: 0 }), zb = O.z - O.d, zm = O.z - O.d / 2, dark = M(0x1d1917, { r: 0.95 });
  bx(O.x, O.y, zb, O.w, O.h, 0.02, back); if (st !== 'mantel') bx(O.x, O.y - 0.005, zm, O.w, 0.01, O.d, dark); if (st !== 'linear') bx(O.x, O.y + O.h - 0.012, zm, O.w, 0.012, O.d, dark);
  if (st !== 'linear') for (const i of [-1, 1]) bx(O.x + i * (O.w / 2 - 0.004), O.y, zm + 0.01, 0.01, O.h, O.d - 0.02, dark);
  // the fuel bed: embers that glow, under logs, crystals or stones
  const bedW = O.w * (st === 'linear' ? 0.96 : 0.74), bedD = O.d * 0.62, bz = O.z - O.d * 0.52, n = Math.round(Math.min(90, Math.max(26, bedW * 62)));
  const rnd = (s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(4711);
  const ember = new T.MeshStandardMaterial({ color: fuel === 'crystals' ? 0x7d8a9b : fuel === 'stones' ? 0x6d7177 : 0x33241d, roughness: fuel === 'crystals' ? 0.12 : 0.85, metalness: fuel === 'crystals' ? 0.1 : 0, emissive: 0xff5a1a, emissiveIntensity: 0 });
  const bed = put(new T.BoxGeometry(bedW, 0.02, bedD), ember, O.x, O.y + 0.012, bz, false), r = fuel === 'stones' ? 0.03 : 0.021;
  const bits = new T.InstancedMesh(fuel === 'stones' ? new T.SphereGeometry(r, 10, 8) : new T.OctahedronGeometry(r), ember, n), mx = new T.Matrix4(), sc = new T.Matrix4();
  for (let i = 0; i < n; i++) { const k = 0.7 + rnd() * 0.7; mx.makeRotationY(rnd() * 6.3); sc.makeScale(k * 1.2, k * (fuel === 'logs' ? 0.6 : 0.85), k); mx.multiply(sc); mx.setPosition(O.x + (rnd() - 0.5) * (bedW - r * 2), O.y + 0.022 + rnd() * 0.012, bz + (rnd() - 0.5) * (bedD - r * 2)); bits.setMatrixAt(i, mx); }
  g.add(bits);
  const logs = new T.MeshStandardMaterial({ color: 0x6b4a34, roughness: 0.95, emissive: 0xff5a1a, emissiveIntensity: 0 });
  if (fuel === 'logs') {
    const L = Math.min(bedW * 0.86, 0.75), q = Math.min(0.042, O.h * 0.09);
    for (const [dx, dy, dz, ry, k] of [[0, 1, -0.28, 0.06, 1], [0, 1, 0.26, -0.08, 0.92], [-0.06, 2.6, -0.02, 0.42, 0.78], [0.1, 2.7, 0.03, -0.5, 0.7]]) { const m = put(new T.CylinderGeometry(q * k, q * 0.92 * k, L * k, 12), logs, O.x + dx * L, O.y + 0.03 + q * dy, bz + dz * bedD); m.rotation.set(0, ry, Math.PI / 2, 'YXZ'); }
  }
  // the flames: a row at the back and one at the front (the front burner)
  const col = () => ({ value: new T.Color(1, 1, 1) }), fw = O.w * (st === 'linear' ? 0.94 : 0.8), fh = O.h * 1.04;
  const flames = [[-0.68, 3.1], [-0.36, 11.7]].map(([k, seed], i) => {
    const mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: seed }, h: { value: 0.5 }, a: { value: 0 }, asp: { value: fw / fh }, seed: { value: seed }, two: { value: 0 }, c1: col(), c2: col(), c3: col(), d1: col(), d2: col(), d3: col() } });
    const m = put(new T.PlaneGeometry(fw, fh), mat, O.x, O.y + 0.02 + fh / 2, O.z + O.d * k, false); m.visible = false; m.renderOrder = 3 + i; return { m, mat };
  });
  // the light in its top, what it pours down, and the pilot's blue flame
  const lampMat = new T.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.4, emissive: 0xffd9a0, emissiveIntensity: 0 }); bx(O.x, O.y + O.h - 0.022, O.z - O.d * 0.35, O.w * 0.8, 0.012, 0.03, lampMat, false);
  const wash = put(new T.PlaneGeometry(O.w * 0.96, O.h * 0.98), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: washTex(T) }), O.x, O.y + O.h / 2, zb + 0.014, false); wash.visible = false; wash.renderOrder = 2;
  const pilot = put(new T.ConeGeometry(0.011, 0.045, 10), new T.MeshBasicMaterial({ color: 0x4f9bff, toneMapped: false }), O.x - O.w * 0.12, O.y + 0.055, O.z - O.d * 0.34, false); pilot.visible = false;
  return { g, meshes, y0, O, parts: { bright: fuel === 'logs' ? 1.5 : 0.6, back, ember, bed, logs, flames, lampMat, wash, pilot } };
}
let WASH = null;
function washTex(T) {
  if (WASH) return WASH;
  const c = document.createElement('canvas'), x = (c.width = 8, c.height = 64, c.getContext('2d')), g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#555'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 8, 64); return (WASH = new T.CanvasTexture(c));
}

// One frame of a fire. F: { parts, S (its state now), rl / rl2 (the light it throws on the room: flames, lamp), pool (on the floor) }.
// dt 0: straight to where it is going. Returns how much is still changing, and whether it goes on moving (the flames).
export function tendFire(T, F, dt, still = false) {
  const S = F.S, P = F.parts, A = F.now ||= { a: 0, h: 0, b: 1, fr: 1, e: 0, l: 0, s: 0.5, t: 0, c: [0, 1].map(() => flameTones().map(x => new T.Color(x))), ec: new T.Color(EMBERS), lc: new T.Color(LAMP_COLOR), two: 0, glow: new T.Color(FLAME) }, tmp = F.tmp ||= new T.Color();
  const k = dt ? Math.min(1, dt * 2.6) : 1; let mv = 0; const to = (n, v) => { const d = v - A[n]; A[n] += d * k; if (Math.abs(d) < 0.003) A[n] = v; else mv += Math.abs(d); };
  to('a', S.on ? 1 : 0); to('h', S.on ? 0.32 + 0.63 * S.h : 0.12); to('b', S.bright); to('fr', S.front ? 1 : 0); to('e', S.ember.on ? 0.25 + 0.75 * S.ember.level : 0); to('l', S.light.on ? 0.25 + 0.75 * S.light.level : 0); to('s', S.speed);
  A.t += (still ? 0 : dt) * (0.45 + 1.15 * A.s);
  // more than two colours go round, a pair at a time
  const C = S.colors.length ? S.colors : [FLAME], n = C.length, i = n > 2 ? Math.floor(A.t / 6) % n : 0, pair = [C[i], C[(i + 1) % n]];
  pair.forEach((c, j) => flameTones(c).forEach((x, q) => A.c[j][q].lerp(tmp.set(x), k)));
  to('two', n > 1 ? 1 : 0); A.ec.lerp(tmp.set(S.ember.color), k); A.lc.lerp(tmp.set(S.light.color), k);
  A.glow.copy(A.c[0][1]).lerp(A.c[1][1], A.two * 0.5);
  // the light flickers with the flames: calmer when they are low or slow
  const q = A.t * 5.2, fl = still ? 1 : 1 - (0.05 + 0.1 * A.h) * (0.5 + 0.5 * (Math.sin(q) * 0.5 + Math.sin(q * 2.3 + 1) * 0.3 + Math.sin(q * 4.1 + 2) * 0.2)) * 1.6, shine = A.a * A.b * (0.3 + 0.7 * A.h) * (0.8 + 0.2 * A.fr) * fl;
  P.flames.forEach(({ m, mat }, j) => {
    const U = mat.uniforms, a = A.a * A.b * (j ? A.fr : 1); m.visible = a > 0.01; if (!m.visible) return;
    U.t.value = A.t + U.seed.value; U.h.value = A.h * (j ? 0.72 : 1) * (0.35 + 0.65 * A.a); U.a.value = a; U.two.value = A.two;
    ['c1', 'c2', 'c3'].forEach((x, z) => { U[x].value.copy(A.c[0][z]).convertLinearToSRGB(); }); ['d1', 'd2', 'd3'].forEach((x, z) => { U[x].value.copy(A.c[1][z]).convertLinearToSRGB(); });
  });
  const beat = still ? 1 : 0.86 + 0.14 * Math.sin(A.t * 1.9);
  P.ember.emissive.copy(A.ec); P.ember.emissiveIntensity = A.e * beat * P.bright; P.logs.emissive.copy(A.ec); P.logs.emissiveIntensity = A.e * beat * 0.16;
  P.back.emissive.copy(A.glow); P.back.emissiveIntensity = shine * 0.13;
  P.lampMat.emissive.copy(A.lc); P.lampMat.emissiveIntensity = A.l * 2; P.wash.material.color.copy(A.lc); P.wash.material.opacity = A.l * 0.55; P.wash.visible = A.l > 0.01;
  P.pilot.visible = S.pilot && A.a < 0.4;
  if (F.rl) { F.rl.color.copy(A.glow); F.rl.intensity = shine * 4.4 * (F.k ?? 1); F.rl.distance = F.far * (0.55 + 0.45 * A.h); }
  if (F.rl2) { const w = A.l * 1.1, e = S.ember.own ? A.e * 0.7 : 0; F.rl2.color.copy(A.lc).multiplyScalar(w).add(tmp.copy(A.ec).multiplyScalar(e)); F.rl2.intensity = w + e > 0.01 ? F.k ?? 1 : 0; }
  if (F.pool) { F.pool.material.color.copy(A.glow); F.pool.material.opacity = shine * 0.34 * (F.k ?? 1); F.pool.scale.setScalar(0.65 + 0.45 * A.h); F.pool.visible = shine > 0.01; }
  return { mv, alive: !still && (A.a > 0.01 || (A.e > 0.01 && S.ember.own)) };
}

/* ---------------- the card's picture ---------------- */
const num2 = v => Math.round(v * 10) / 10;
const css = c => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
const shade = (c, k) => (k > 1 ? mix(css(c), '#ffffff', k - 1) : mix('#000000', css(c), k));
// one flame: its base's middle, its width and height; `lean` tilts its tip
const tongue = (x, y, w, h, lean) => `M${num2(x - w / 2)} ${y}C${num2(x - w * 0.7)} ${num2(y - h * 0.4)} ${num2(x - w * 0.12 + lean * 0.4)} ${num2(y - h * 0.52)} ${num2(x + lean)} ${num2(y - h)}C${num2(x + w * 0.16 + lean * 0.5)} ${num2(y - h * 0.62)} ${num2(x + w * 0.72)} ${num2(y - h * 0.42)} ${num2(x + w / 2)} ${y}Q${x} ${y + 3} ${num2(x - w / 2)} ${y}Z`;
// f: the 3D piece (its type and colours) or null. Its movement is CSS (styles.js, .firesvg), at the flames' speed.
export function fireArt(S, f = null) {
  const st = styleOf(f), fuel = fuelOf({ ...f, style: st }), color = css(f?.color ?? FIRE_COLOR[st]), top = css(f?.top ?? (st === 'stove' ? color : FIRE_TOP));
  const [x, y, w, h] = { mantel: [72, 52, 96, 78], linear: [18, 38, 204, 80], stove: [84, 62, 72, 52] }[st], base = y + h - 7, mid = x + w / 2;
  const R = (a, b, c, d, r, fill, more = '') => `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="${r}" fill="${fill}" ${more}/>`;
  const shell = st === 'linear' ? R(x - 8, y - 8, w + 16, h + 16, 6, color, `stroke="${shade(color, 1.3)}"`)
    : st === 'stove' ? `${R(111, 0, 18, 40, 1, shade(color, 1.08))}<path d="M80 134l-5 12M160 134l5 12" stroke="${shade(color, 0.7)}" stroke-width="6" stroke-linecap="round"/>${R(68, 38, 104, 98, 7, color, `stroke="${shade(color, 1.25)}"`)}${R(62, 34, 116, 8, 3, top)}${R(162, 78, 4, 22, 2, '#c9d1da')}${R(92, 124, 56, 4, 2, '#c9d1da')}`
      : `${R(38, 26, 164, 106, 2, color, `stroke="${shade(color, 0.8)}"`)}${R(47, 52, 16, 78, 2, shade(color, 0.93))}${R(177, 52, 16, 78, 2, shade(color, 0.93))}${R(72, 35, 96, 10, 2, shade(color, 0.93))}${R(28, 17, 184, 10, 3, top)}${R(24, 130, 192, 11, 2, shade(color, 0.62))}`;
  // the flames, back row then front row: a middle taller than its sides
  const C = S.colors.length ? S.colors : [FLAME], tones = C.map(c => flameTones(c)), tall = (h - 12) * (0.3 + 0.7 * S.h) * (S.on ? 1 : 0), many = Math.max(4, Math.round(w / 17)), span = w * (st === 'linear' ? 0.9 : 0.72);
  const row = (n, k, wide, o) => [...Array(n).keys()].map(i => {
    const u = n > 1 ? i / (n - 1) : 0.5, wob = 0.72 + 0.28 * Math.abs(Math.sin(i * 2.4 + k * 7)), arch = st === 'linear' ? 1 : 1 - Math.abs(u - 0.5) * 0.75, H = Math.max(5, tall * k * wob * arch), cx = num2(mid + (u - 0.5) * span), t = tones[(i + o) % tones.length], lean = (i % 2 ? 1 : -1) * wide * 0.16;
    return `<g class="fl" style="animation-delay:${num2(-((i * 0.37 + o * 0.21) % 1.6))}s"><path d="${tongue(cx, base, wide, H, lean)}" fill="${t[0]}" opacity=".8"/><path d="${tongue(cx, base, wide * 0.68, H * 0.72, lean * 0.6)}" fill="${t[1]}"/><path d="${tongue(cx, base, wide * 0.36, H * 0.42, 0)}" fill="${t[2]}"/></g>`;
  }).join('');
  const fw = span / many * 1.75, ec = S.ember.on ? S.ember.color : null, lit = ec ? (fuel === 'logs' ? ec : mix(ec, '#ffffff', 0.25)) : fuel === 'logs' ? '#3a2a22' : fuel === 'stones' ? '#5b6068' : '#8593a5';
  const count = Math.round(span / 7), bits = [...Array(count).keys()].map(i => { const cx = num2(mid + (i / (count - 1) - 0.5) * span * 1.06), o = ec ? num2(0.35 + 0.65 * S.ember.level) : 1; return fuel === 'crystals' ? `<path d="M${cx - 4} ${base + 4}l4-${5 + (i % 3) * 1.6} 4 ${5 + (i % 3) * 1.6}z" fill="${lit}" opacity="${o}"/>` : `<ellipse cx="${cx}" cy="${base + 3 - (i % 2)}" rx="${fuel === 'stones' ? 5 : 4.4}" ry="${fuel === 'stones' ? 3.6 : 2.4}" fill="${lit}" opacity="${o}"/>`; }).join('');
  const logs = fuel === 'logs' ? `<g stroke-linecap="round" stroke-width="7"><path d="M${num2(mid - span * 0.42)} ${base + 1}H${num2(mid + span * 0.42)}" stroke="#4b3426"/><path d="M${num2(mid - span * 0.3)} ${base - 1}L${num2(mid + span * 0.2)} ${base - 8}" stroke="#5d4130"/><path d="M${num2(mid + span * 0.32)} ${base - 1}L${num2(mid - span * 0.12)} ${base - 9}" stroke="#6b4a34"/></g>` : '';
  const lamp = S.light.on ? `<path d="M${x + w * 0.1} ${y}h${w * 0.8}l${w * 0.1} ${h}h${-w}z" fill="url(#fpl)" opacity="${num2(0.35 + 0.6 * S.light.level)}"/>${R(x + w * 0.1, y + 1, w * 0.8, 2.5, 1, S.light.color)}` : '';
  const shine = S.on ? num2(S.bright * (0.3 + 0.7 * S.h)) : 0, glow = tones[0][1], glow2 = tones[1]?.[1] || glow;
  return `<svg class="firesvg${S.on ? ' on' : ''}${S.offline ? ' off' : ''}" viewBox="0 0 240 150" aria-hidden="true" style="--fd:${num2(2.1 - 1.4 * S.speed)}s">
    <defs><radialGradient id="fpg" cx=".5" cy=".8" r=".75"><stop offset="0" stop-color="${mix(glow, glow2, 0.5)}"/><stop offset="1" stop-color="${mix(glow, glow2, 0.5)}" stop-opacity="0"/></radialGradient><linearGradient id="fpl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.light.color}" stop-opacity=".75"/><stop offset="1" stop-color="${S.light.color}" stop-opacity="0"/></linearGradient>
      <clipPath id="fpc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/></clipPath><filter id="fpb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter></defs>
    ${shell}${R(x, y, w, h, 3, '#15110f')}<g clip-path="url(#fpc)">${shine ? R(x, y, w, h, 3, 'url(#fpg)', `class="glo" style="--go:${num2(0.25 + 0.5 * shine)}"`) : ''}${lamp}
      ${S.on ? `<g filter="url(#fpb)" class="fls" opacity="${num2(0.35 + 0.65 * S.bright)}">${row(many, 1, fw, 0)}</g>` : ''}${logs}<g class="bed">${bits}</g>${S.on && S.front ? `<g filter="url(#fpb)" class="fls" opacity="${num2(0.35 + 0.65 * S.bright)}">${row(many - 1, 0.6, fw * 0.85, 1)}</g>` : ''}
      ${S.pilot && !S.on ? `<path class="pil" d="${tongue(mid - w * 0.14, base - 2, 6, 12, 0)}" fill="#4f9bff"/><path d="${tongue(mid - w * 0.14, base - 2, 2.6, 6, 0)}" fill="#cfe5ff"/>` : ''}</g>
    ${shine && st !== 'linear' ? `<ellipse class="glo" style="--go:${num2(0.55 * shine)}" cx="120" cy="143" rx="${w * 0.55 + 20}" ry="7" fill="url(#fpg)"/>` : ''}</svg>`;
}
