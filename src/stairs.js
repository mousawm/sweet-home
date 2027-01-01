/*
 * Sweet Home — stairs that turn: L, U and spiral. `stairPlan` puts their steps in the box they stand in (pure, unit-tested; also the
 * editor's plan), `buildStairs` draws them. A straight flight is drawn by `_stairs` in scene.js.
 */
const num = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));

export const STAIR_SHAPES = ['l', 'u', 'spiral'], RAILS = ['metal', 'glass', 'none'];
export const turns = f => STAIR_SHAPES.includes(f?.shape);

// The steps of an L or a U in a box, drawn as if they climbed away from the viewer: A across, B along; `turn` right or left.
// { steps: [{ x, z (its middle), w, d, n (which step, from the floor), face (the side it is climbed from), landing, back }], back:
// the box of a U's second flight }. A spiral: { spiral, R, start, sweep, count }.
export function stairPlan(shape, A, B, count, turn = 'right') {
  const m = turn === 'left' ? -1 : 1, n = Math.max(4, Math.round(num(count, 12)));
  if (shape === 'spiral') return { spiral: true, R: Math.min(A, B) / 2, start: Math.PI / 2, sweep: m * Math.PI * 1.6, m, count: n };
  const steps = [];
  if (shape === 'l') {
    const w = Math.min(1, A * 0.48, B * 0.48), L1 = B - w, L2 = A - w, c = Math.max(1, Math.min(n - 2, Math.round((n - 1) * L1 / (L1 + L2)))), r = n - 1 - c, x0 = -m * (A - w) / 2;
    for (let i = 0; i < c; i++) steps.push({ x: x0, z: B / 2 - L1 / c * (i + 0.5), w, d: L1 / c, n: i + 1, face: 'z' });
    steps.push({ x: x0, z: -B / 2 + w / 2, w, d: w, n: c + 1, landing: true });
    for (let i = 0; i < r; i++) steps.push({ x: x0 + m * (w / 2 + L2 / r * (i + 0.5)), z: -B / 2 + w / 2, w: L2 / r, d: w, n: c + 2 + i, face: m > 0 ? '-x' : 'x' });
    return { steps, w, m, count: n };
  }
  const gap = Math.min(0.1, A * 0.06), w = (A - gap) / 2, ld = Math.min(w, B * 0.38), L = B - ld, c = Math.max(1, Math.floor((n - 1) / 2)), r = n - 1 - c, x1 = -m * (w + gap) / 2;
  for (let i = 0; i < c; i++) steps.push({ x: x1, z: B / 2 - L / c * (i + 0.5), w, d: L / c, n: i + 1, face: 'z' });
  steps.push({ x: 0, z: -B / 2 + ld / 2, w: A, d: ld, n: c + 1, landing: true });
  for (let i = 0; i < r; i++) steps.push({ x: -x1, z: -B / 2 + ld + L / r * (i + 0.5), w, d: L / r, n: c + 2 + i, face: '-z', back: true });
  return { steps, w, m, count: n, back: [-x1 - w / 2, -B / 2 + ld, -x1 + w / 2, B / 2] };
}
// which way the stairs stand: the turn about the vertical that takes the plan above (climbing toward −z) to `axis` and `reverse`
export const stairAngle = f => { const x = (f.axis || 'x') === 'x', r = f.reverse === true || f.reverse === 'true'; return x ? (r ? Math.PI / 2 : -Math.PI / 2) : r ? 0 : Math.PI; };
export const stairPoint = (a, x, z) => { const c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); return [x * c + z * s, z * c - x * s]; };
// the box they stand in: its middle, its size across and along the first flight
export function stairBox(f) {
  const x0 = num(f.x0, 0), z0 = num(f.z0, 0), x1 = num(f.x1, 2), z1 = num(f.z1, 2), w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), x = (f.axis || 'x') === 'x';
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, A: x ? d : w, B: x ? w : d };
}
// The hole in the floor of stairs that go down: their whole box, or (a U that goes both ways) its second flight. None for an L or a
// spiral that goes both ways: what goes down is under what goes up.
export function stairWell(f) {
  const { cx, cz, A, B } = stairBox(f), box = [cx, cz, cx, cz];
  if (f.mode === 'down') { const x = (f.axis || 'x') === 'x', w = x ? B : A, d = x ? A : B; return [cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]; }
  if (f.shape !== 'u') return null;
  const [a, b, c, d] = stairPlan('u', A, B, f.steps, f.turn).back, an = stairAngle(f), p = stairPoint(an, a, b), q = stairPoint(an, c, d);
  return [box[0] + Math.min(p[0], q[0]), box[1] + Math.min(p[1], q[1]), box[2] + Math.max(p[0], q[0]), box[3] + Math.max(p[1], q[1])];
}
// the stairs' plan as lines and boxes, for the editor: [[x0, z0, x1, z1]] in the plan's metres
export function stairLines(f) {
  const { cx, cz, A, B } = stairBox(f), P = stairPlan(f.shape, A, B, f.steps, f.turn), an = stairAngle(f), at = (x, z) => { const p = stairPoint(an, x, z); return [cx + p[0], cz + p[1]]; };
  if (P.spiral) return Array.from({ length: P.count + 1 }, (_, i) => { const a = P.start - P.sweep * i / P.count; return [...at(Math.cos(a) * P.R * 0.12, Math.sin(a) * P.R * 0.12), ...at(Math.cos(a) * P.R, Math.sin(a) * P.R)]; });
  return P.steps.flatMap(s => { const a = s.w / 2, b = s.d / 2, l = (x0, z0, x1, z1) => [...at(s.x + x0, s.z + z0), ...at(s.x + x1, s.z + z1)]; return s.landing ? [l(-a, -b, a, -b), l(-a, b, a, b), l(-a, -b, -a, b), l(a, -b, a, b)] : [s.face === 'z' ? l(-a, b, a, b) : s.face === '-z' ? l(-a, -b, a, -b) : s.face === 'x' ? l(a, -b, a, b) : l(-a, -b, -a, b)]; });
}

/* ---------------- 3D ---------------- */
// mats: { stone, edge, tread, rail, glass, down(material): the same, drawn only in the stairwell }. Returns { g, meshes (to tap), at: [the
// height of the way at t (0–1) and where] } built climbing toward −z; the scene turns it.
export function buildStairs(T, f, rise, mats) {
  const { A, B } = stairBox(f), n = Math.max(4, Math.round(num(f.steps, 12))), P = stairPlan(f.shape, A, B, n, f.turn), mode = f.mode || 'up', open = f.open === true || f.open === 'true', g = new T.Group(), meshes = [], way = [], m = P.m;
  const inWell = new Map(), mat = (x, down) => { if (!down) return x; if (!inWell.has(x)) inWell.set(x, mats.down(x.clone())); return inWell.get(x); };
  const put = (geo, x, y, z, base, down, tap = true) => { const o = new T.Mesh(geo, mat(base, down)); o.position.set(x, y, z); if (down) o.renderOrder = 2; o.castShadow = o.receiveShadow = !base.transparent && !down; if (tap) meshes.push(o); g.add(o); return o; };
  const posts = [];
  // a U in "both ways": its first flight and its landing go up, its second flight goes down from the floor
  const both = f.shape === 'u' && mode === 'split', upTo = both ? P.steps.filter(s => !s.back) : P.steps || [], under = both ? P.steps.filter(s => s.back) : [];
  const flight = (list, down, first = 1) => list.forEach((s, i) => {
    const k = down && both ? list.length - i : s.n - first + 1, y = down ? -rise * k : rise * k, h = open || down ? Math.min(0.12, Math.max(0.045, rise)) : y, solid = open ? mats.tread : mats.stone;
    put(new T.BoxGeometry(s.w - 0.004, h, s.d - 0.004), s.x, y - h / 2, s.z, solid, down);
    if (!open && !s.landing) { const e = 0.024, fx = s.face === 'x' ? 1 : s.face === '-x' ? -1 : 0, fz = s.face === 'z' ? 1 : s.face === '-z' ? -1 : 0, dir = down ? -1 : 1; put(new T.BoxGeometry(fx ? e : s.w, 0.036, fz ? e : s.d), s.x + dir * fx * (s.w - e) / 2, y - 0.017, s.z + dir * fz * (s.d - e) / 2, mats.edge, down, false); }
    way.push({ x: s.x, y, z: s.z, down, landing: !!s.landing, a: s.face === 'z' ? 0 : s.face === '-z' ? Math.PI : s.face === '-x' ? -Math.PI / 2 : Math.PI / 2 });
    if (!down) { const q = 0.045; posts.push(s.landing ? (f.shape === 'l' ? [s.x + m * (s.w / 2 - q), y, s.z + s.d / 2 - q] : [0, y, s.z + s.d / 2 - q]) : s.face === 'z' ? [s.x + m * (s.w / 2 - q), y, s.z] : s.face === '-z' ? [s.x - m * (s.w / 2 - q), y, s.z] : [s.x, y, s.z + s.d / 2 - q]); }
  });
  if (P.spiral) {
    const R = P.R, down = mode === 'down', da = Math.abs(P.sweep) / n * 0.56, top = rise * n, sh = new T.Shape(), th = Math.max(0.045, open || down ? 0.05 : rise * 1.05);
    sh.moveTo(Math.cos(-da) * 0.05, Math.sin(-da) * 0.05); for (let q = -4; q <= 4; q++) sh.lineTo(Math.cos(da * q / 4) * R, Math.sin(da * q / 4) * R); sh.lineTo(Math.cos(da) * 0.05, Math.sin(da) * 0.05);
    put(new T.CylinderGeometry(0.05, 0.05, top + (down ? 0.1 : 0.45), 20), 0, down ? -top / 2 : (top + 0.45) / 2, 0, mats.rail, down); if (!down) put(new T.SphereGeometry(0.065, 20, 14), 0, top + 0.47, 0, mats.rail, false);
    for (let i = 0; i < n; i++) {
      const a = P.start - P.sweep * (i + 0.5) / n, y = down ? -rise * (i + 1) : rise * (i + 1), geo = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
      const o = put(geo, 0, y - th, 0, open ? mats.tread : mats.stone, down); o.rotation.y = -a;
      way.push({ x: Math.cos(a) * R * 0.62, y, z: Math.sin(a) * R * 0.62, down, a: Math.PI / 2 - a + (m > 0 ? 0 : Math.PI) + Math.PI / 2 }); if (!down) posts.push([Math.cos(a) * (R - 0.05), y, Math.sin(a) * (R - 0.05)]);
    }
  } else { flight(upTo, mode === 'down'); if (under.length) flight(under, true); }

  // the rail on the open side (a spiral: outside), of round bars or of glass
  const rail = f.rail === 'none' ? null : f.rail === 'glass' ? 'glass' : 'metal', hh = 0.42;
  if (rail) posts.forEach((p, i) => {
    const q = posts[i + 1];
    if (rail === 'metal') put(new T.CylinderGeometry(0.01, 0.01, hh, 8), p[0], p[1] + hh / 2, p[2], mats.rail, false);
    if (!q) return;
    const v = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), d = v.length(), o = put(new T.CylinderGeometry(0.02, 0.02, d + 0.02, 8), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + hh, (p[2] + q[2]) / 2, mats.rail, false); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    if (rail !== 'glass') return;
    const geo = new T.BufferGeometry(), b = 0.03; geo.setAttribute('position', new T.Float32BufferAttribute([p[0], p[1] + b, p[2], q[0], q[1] + b, q[2], q[0], q[1] + hh, q[2], p[0], p[1] + b, p[2], q[0], q[1] + hh, q[2], p[0], p[1] + hh, p[2]], 3)); geo.computeVertexNormals(); put(geo, 0, 0, 0, mats.glass, false, false);
  });
  // arrows on the way: teal up, amber down
  const arrow = new T.Shape(); arrow.moveTo(-0.13, 0); arrow.lineTo(0, 0.12); arrow.lineTo(0.13, 0); arrow.lineTo(0.13, -0.05); arrow.lineTo(0, 0.07); arrow.lineTo(-0.13, -0.05); arrow.closePath();
  const ag = new T.ShapeGeometry(arrow); ag.rotateX(-Math.PI / 2); // flat, pointing toward −z
  const marks = down => { const l = way.filter(w => !!w.down === down && !w.landing), pick = new Set(l.length ? [1, l.length - 2, ...(l.length > 9 ? [Math.round(l.length / 2)] : [])].map(i => l[Math.max(0, Math.min(l.length - 1, i))]) : []); for (const w of pick) { const o = new T.Mesh(ag, mat(down ? mats.down1 : mats.up1, down)); o.position.set(w.x, w.y + 0.014, w.z); o.rotation.y = w.a + (down && both ? Math.PI : 0); o.renderOrder = down ? 3 : 2; g.add(o); } };
  marks(false); marks(true);
  // an L or a spiral that goes both ways: the flight down lies under the one drawn; an amber arrow at its foot says so
  if (mode === 'split' && !both) { const o = new T.Mesh(ag, mats.down1); const w = way[0]; o.position.set(P.spiral ? 0 : w.x, 0.02, B / 2 + 0.16); o.rotation.y = Math.PI; o.renderOrder = 2; g.add(o); }
  return { g, meshes, way, depth: (both ? under.length : n) * rise };
}
