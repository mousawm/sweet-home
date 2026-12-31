/*
 * Sweet Home — the 3D shapes of the devices in gadgets.js, and how each one moves with its state (`gadgetState`).
 *
 * `gadgetArt(T, { few, calm, say })` gives the builders of one scene (T: three.js; few: less moving air, for phones; calm: reduced
 * motion, nothing loops; say: the card's words for a thermostat's face). `build(f, { wallH, color, box })` makes a group that stands on
 * the floor at 0,0 with its front to +z: { g, meshes (what a tap finds), top (where its badge floats), parts (what moves, for batch.js),
 * step(state, t, dt) }. `step` returns { mv: how much it is still changing, alive: it loops, slow: it loops slowly, cast: its shadow moved }.
 */
import { batch } from './batch.js';
import { gadgetH, deskH, AIR_COLOR } from './gadgets.js';

const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const num = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));
const FONT = 'Inter,system-ui,sans-serif';

export function gadgetArt(T, { few = false, calm = false, say = x => x } = {}) {
  const mats = {}, M = (c, o = {}) => (mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.75, metalness: o.m ?? 0, transparent: o.op != null, opacity: o.op ?? 1, depthWrite: o.op == null, side: o.two ? T.DoubleSide : T.FrontSide }));
  const lit = (c, e, o = {}) => new T.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: o.i ?? 0, roughness: o.r ?? 0.35, metalness: o.m ?? 0 });
  const chrome = M(0xdbe2ea, { r: 0.22, m: 0.35 }), dark = M(0x1b212b, { r: 0.5 }), black = M(0x0c0f14, { r: 0.2, m: 0.2 }), white = M(0xf4f6f9, { r: 0.4 });

  /* ---------------- shared ways to draw ---------------- */
  // k: one piece being built. `keep`: its materials and shapes that change; the rest is joined into a few shapes at the end
  function kit() {
    const g = new T.Group(), meshes = [], keep = [];
    const put = (geo, mat, x, y, z, to = g, tap = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.transparent; if (tap && !mat.isMeshBasicMaterial) meshes.push(m); to.add(m); return m; };
    const shape = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
    const k = {
      g, meshes, keep, put, mv: 0,
      // toward `to`, softly; `mv` is how far everything still has to go
      ease(v, to, dt, sp = 4) { const d = to - v; if (calm || Math.abs(d) < 0.003) return to; k.mv += Math.abs(d); return mix(v, to, 1 - Math.exp(-dt * sp)); },
      box: (x, y, z, w, h, d, mat, to) => put(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, to),
      cyl: (x, y, z, r, h, mat, r2 = r, to, n = 28) => put(new T.CylinderGeometry(r2, r, h, n), mat, x, y + h / 2, z, to),
      ball: (x, y, z, r, mat, to) => put(new T.SphereGeometry(r, 20, 14), mat, x, y, z, to),
      // a box with round corners, seen from the front (`up`: seen from above)
      soft(x, y, z, w, h, d, r, mat, to, up) { const e = Math.min(0.008, d / 4, h / 4), q = Math.min(r, (w - 2 * e) / 2.01, ((up ? d : h) - 2 * e) / 2.01), geo = new T.ExtrudeGeometry(up ? shape(w - 2 * e, d - 2 * e, q) : shape(w - 2 * e, h - 2 * e, q), { depth: (up ? h : d) - 2 * e, bevelThickness: e, bevelSize: e, bevelSegments: 2, curveSegments: 6 }); geo.translate(0, 0, -(up ? h : d) / 2 + e); if (up) geo.rotateX(-Math.PI / 2); return put(geo, mat, x, y + h / 2, z, to); },
      ring: (x, y, z, r, th, mat, to) => put(new T.TorusGeometry(r, th, 8, 40), mat, x, y, z, to),
      disc(x, y, z, r, len, mat, to) { const m = put(new T.CylinderGeometry(r, r, len, 32), mat, x, y, z, to); m.rotation.x = Math.PI / 2; return m; }, // facing the front
      group(x, y, z, to = g) { const o = new T.Group(); o.position.set(x, y, z); to.add(o); return o; },
      lit(...a) { const m = lit(...a); keep.push(m); return m; }, // a material that lights up
      hold(o) { keep.push(o); return o; }, // a shape that changes by itself
    };
    return k;
  }
  // the end of a build: what never changes on its own is drawn as a few joined shapes (batch.js), group by group
  const done = (k, o) => {
    const groups = [], { step } = o; k.g.traverse(x => { if (x.isGroup) groups.push(x); }); batch(T, groups, [k.keep]);
    return Object.assign(o, { g: k.g, meshes: k.meshes, step: (s, t, dt) => { k.mv = 0; const r = step(s, t, dt) || {}; return { mv: k.mv + (r.mv || 0), alive: !!r.alive, slow: !!r.slow, cast: !!r.cast }; } });
  };

  let dot, soft;
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const radial = stops => canvas(96, 96, g => { const r = g.createRadialGradient(48, 48, 0, 48, 48, 48); stops.forEach(([o, a]) => r.addColorStop(o, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 96, 96); });
  // light on the floor (or, with `wall`, on the wall behind)
  function pool(g, x, y, z, w, d, color, wall) {
    soft ||= radial([[0, 1], [0.45, 0.42], [1, 0]]);
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: soft, color, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    if (!wall) m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); return m;
  }
  // moving air, mist or bubbles: soft dots that start at from() and go with vel(where, how long it lasts); step(dt, k, speed): k (0..1) is how much there is
  function flow(g, count, { color = 0xffffff, size = 0.07, life = 1.6, from, vel, curl = 0, peak = 0.7 }) {
    dot ||= radial([[0, 1], [0.35, 0.75], [1, 0]]);
    const n = Math.max(4, Math.round(count * (few ? 0.55 : 1))), P = new Float32Array(n * 3), C = new Float32Array(n * 3), a = Array.from({ length: n }, (_, i) => ({ t: 1 + i / n, v: [0, 0, 0], l: life, s: Math.random() * 9 })), base = new T.Color(color), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: dot, size, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false; pts.visible = false; g.add(pts); let warm = false;
    return { tint: c => base.set(c), step(dt, k, speed = 1) {
      if (calm) return false; if (k <= 0 && !pts.visible) return false;
      const d = Math.min(dt, 0.12); let left = false;
      for (let i = 0; i < n; i++) {
        const p = a[i], j = i * 3; p.t += (d / p.l) * speed;
        if (p.t >= 1 && i < n * k) { const f = from(); P[j] = f[0]; P[j + 1] = f[1]; P[j + 2] = f[2]; p.l = life * rnd(0.7, 1.3); p.v = vel(f, p.l); p.t = p.t > 2 ? 0 : (p.t - 1) % 1; if (!warm) { p.t = Math.random(); for (let q = 0; q < 3; q++) P[j + q] += p.v[q] * p.t * p.l; } }
        if (p.t < 1) { left = true; const w = curl * Math.sin(p.s + p.t * 6); P[j] += (p.v[0] + w) * d * speed; P[j + 1] += p.v[1] * d * speed; P[j + 2] += p.v[2] * d * speed; }
        const al = p.t < 1 ? Math.sin(Math.PI * clamp(p.t)) * peak : 0; C[j] = base.r * al; C[j + 1] = base.g * al; C[j + 2] = base.b * al;
      }
      warm = left; pts.visible = left; geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; return left;
    } };
  }
  // a screen that is drawn again only when what it says changes
  function screen(w, h, draw) { let last; const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return { tex, set(...v) { const q = v.join('|'); if (q === last) return; last = q; const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, ...v); tex.needsUpdate = true; } }; }
  const face = (tex, clear) => new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: !!clear });
  // rings of sound; a beat for what is playing
  const waves = (k, z, y, n = 3) => Array.from({ length: n }, (_, i) => { const m = new T.Mesh(new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.position.set(0, y, z); k.g.add(m); m.userData.o = i / n; return m; });
  const beat = t => 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(t * 6.2)), 6) * (0.7 + 0.3 * Math.sin(t * 1.7));
  const around = (r0, r1) => { const a = rnd(0, 6.3), q = rnd(r0, r1); return [Math.cos(a) * q, Math.sin(a) * q]; };
  // a fan's blades, turned by the group they are in
  const blades = (k, to, n, r, mat, z = 0) => { const g = k.group(0, 0, z, to); for (let i = 0; i < n; i++) { const s = new T.Shape(); s.moveTo(0.02, -0.012); s.quadraticCurveTo(r * 0.55, -r * 0.34, r, -r * 0.1); s.quadraticCurveTo(r * 1.03, r * 0.22, r * 0.72, r * 0.2); s.quadraticCurveTo(r * 0.35, r * 0.1, 0.02, 0.02); const m = k.put(new T.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 6 }), mat, 0, 0, 0, g); m.rotation.z = i * Math.PI * 2 / n; m.rotation.y = 0.12; m.castShadow = false; } return g; };

  /* ---------------- heating ---------------- */
  const B = {};
  B.radiator = (f, { color, box: [W0], wallH }) => {
    const k = kit(), H = Math.min(gadgetH(f, wallH), wallH - 0.1) - 0.1, W = Math.max(0.3, W0 - 0.1), y0 = 0.1, body = k.lit(color, 0xff4a00, { r: 0.4 }), cool = new T.Color(color), hot = new T.Color(0xf0600c), n = Math.max(3, Math.round(W / 0.08)), z = -0.025, s = W / n;
    k.soft(0, y0 + 0.02, z, W, H - 0.04, 0.035, 0.015, body);
    for (let i = 0; i < n; i++) k.soft((i - (n - 1) / 2) * s, y0, z + 0.035, s * 0.73, H, 0.05, 0.018, body);
    k.box(0, y0 + H - 0.005, z + 0.01, W, 0.02, 0.1, body); // the grille on top
    for (const a of [-1, 1]) k.cyl(a * (W / 2 - 0.05), 0, z, 0.012, y0, chrome);
    const v = k.disc(W / 2 + 0.03, y0 + H - 0.08, z + 0.02, 0.032, 0.05, white); v.rotation.set(0, 0, Math.PI / 2); // its valve
    const led = k.lit(0x334155, 0xff8a3d); k.box(W / 2 + 0.03, y0 + H - 0.047, z + 0.015, 0.024, 0.004, 0.02, led);
    const fl = pool(k.g, 0, 0.012, 0.42, W * 1.6, 1.2, 0xff6a2a), wl = pool(k.g, 0, y0 + H + 0.15, -0.066, W * 1.5, 1.1, 0xff7a35, true);
    const air = flow(k.g, 50 * clamp(W / 1.2, 0.5, 1.6), { color: 0xff9a5c, size: 0.075, life: 2.4, curl: 0.12, peak: 0.5, from: () => [rnd(-W / 2, W / 2), y0 + H, z + rnd(0, 0.08)], vel: () => [0, rnd(0.25, 0.42), 0.03] });
    let h = 0;
    return done(k, { top: y0 + H, step(s2, t, dt) { h = k.ease(h, s2.heat, dt, 1.6); body.color.lerpColors(cool, hot, h); body.emissiveIntensity = h * 0.4; led.emissiveIntensity = h > 0.02 ? 1.4 : 0; fl.material.opacity = h * 0.55; wl.material.opacity = h * 0.4; return { slow: air.step(dt, h > 0.03 ? 0.35 + h * 0.65 : 0, 0.8 + h * 0.5) }; } });
  };
  const TONE = { heating: '#ff8a3d', cooling: '#60a5fa', drying: '#fbbf24', fan: '#38bdf8' };
  B.thermostat = (f, { color, box: [W, D], wallH }) => {
    const k = kit(), R = Math.min(W, gadgetH(f, wallH)) / 2, c = k.group(0, R, -D / 2), blk = M(color, { r: 0.2, m: 0.2 });
    k.disc(0, 0, 0.012, R, 0.024, chrome, c); k.disc(0, 0, 0.026, R * 0.92, 0.012, blk, c);
    const ringM = new T.MeshBasicMaterial({ color: 0x64748b, toneMapped: false }); k.hold(k.ring(0, 0, 0.032, R * 0.89, R * 0.045, ringM, c)).castShadow = false;
    const scr = screen(256, 256, (g, w, h, set, cur, a, b, col, word, off) => {
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, at = v => a0 + (a1 - a0) * clamp(v);
      g.lineCap = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(148,163,184,.28)'; g.beginPath(); g.arc(128, 128, 100, a0, a1); g.stroke();
      if (!off && a !== '' && b !== '') { g.strokeStyle = col; g.beginPath(); g.arc(128, 128, 100, Math.min(at(a), at(b)), Math.max(at(a), at(b)) + 0.01); g.stroke(); }
      g.fillStyle = off ? '#a9b4c8' : '#fff'; g.textAlign = 'center'; g.font = `700 ${set.length > 5 ? 46 : set.length > 3 ? 64 : 82}px ${FONT}`; g.fillText(set, 128, set.length > 5 ? 144 : 150); g.font = `600 24px ${FONT}`; g.fillStyle = '#a9b4c8'; g.fillText(word, 128, 188); g.fillText(cur, 128, 72);
    });
    k.hold(k.put(new T.CircleGeometry(R * 0.82, 40), face(scr.tex, true), 0, 0, 0.034, c)).castShadow = false;
    const gl = pool(c, 0, 0, 0.002, R * 5.6, R * 5.6, 0xffffff, true), n = v => (v == null ? '' : String(Math.round(v * 10) / 10)); let o = 0;
    return done(k, { top: R * 2, step(s, t, dt) {
      const c2 = TONE[s.action] || '#8b97b2', on = !!TONE[s.action], p = v => (v == null ? '' : (v - s.min) / (s.max - s.min)), off = s.mode === 'off' || !s.mode, set = s.set != null ? n(s.set) : s.low != null && s.high != null ? `${n(s.low)}–${n(s.high)}` : '';
      ringM.color.set(on ? c2 : '#64748b'); gl.material.color.set(c2); o = k.ease(o, on ? 0.5 : 0, dt); gl.material.opacity = o;
      scr.set(off ? say('Off') : set || (s.cur == null ? '—' : n(s.cur)), s.cur == null || (!off && !set) ? '' : n(s.cur) + '°', p(s.cur), p(s.set ?? (s.action === 'cooling' ? s.high : s.low)), c2, off ? '' : say({ heating: 'Heating', cooling: 'Cooling', drying: 'Drying', fan: 'Fan' }[s.action] || 'Idle'), off ? 1 : '');
    } });
  };

  /* ---------------- sound ---------------- */
  B.speaker = (f, { color, wallH }) => (f.style === 'smart' ? smart : tower)(f, color, gadgetH(f, wallH));
  function tower(f, color, H) {
    const k = kit(), body = M(color, { r: 0.45 }), cones = [], s = clamp((H - 0.03) / 0.95, 0.3, 1.3), q = Math.min(1, s * 1.15); // a low one has smaller cones
    k.box(0, 0, 0, 0.3, 0.025, 0.32, dark); k.soft(0, 0.03, 0, 0.23, H - 0.03, 0.27, 0.02, body);
    for (const [y, r] of [[0.24, 0.085], [0.47, 0.085], [0.7, 0.06], [0.86, 0.028]]) { k.ring(0, 0.03 + (y - 0.03) * s, 0.14, r * q, 0.007, chrome); const c = k.group(0, 0.03 + (y - 0.03) * s, 0.135); k.disc(0, 0, 0, (r - 0.004) * q, 0.012, M(r < 0.05 ? 0xcbd5e1 : 0x11151d, { r: 0.6 }), c); if (r > 0.05) k.ball(0, 0, 0, r * 0.38 * q, M(0x475569, { r: 0.3, m: 0.3 }), c); cones.push(c); }
    const w = waves(k, 0.16, 0.03 + 0.44 * s); let on = 0;
    return done(k, { top: H, step(S, t, dt) { on = k.ease(on, S.on ? 1 : 0, dt); const b = calm ? 0 : beat(t) * on * (0.4 + S.vol / 100); cones.forEach((c, i) => { c.position.z = 0.135 + (i < 3 ? b * 0.014 : 0); }); for (const m of w) { const p = calm ? 0.35 + m.userData.o * 0.6 : (t * 0.7 + m.userData.o) % 1; m.scale.setScalar(0.1 + p * (0.25 + S.vol / 160)); m.position.z = 0.16 + p * 0.28; m.material.opacity = on * (1 - p) * 0.75; } return { alive: on > 0 }; } });
  }
  function smart(f, color, H) {
    const k = kit(), led = k.lit(0x1e293b, 0x2dd4bf), cloth = M(color, { r: 1 });
    k.cyl(0, 0, 0, 0.066, 0.01, dark); k.cyl(0, 0.01, 0, 0.072, H - 0.02, cloth, 0.068); k.cyl(0, H - 0.01, 0, 0.066, 0.008, black, 0.062); const r = k.ring(0, H - 0.004, 0, 0.058, 0.006, led); r.rotation.x = Math.PI / 2;
    const w = waves(k, 0, H + 0.02); w.forEach(m => { m.rotation.x = -Math.PI / 2; }); let on = 0;
    return done(k, { top: H, step(S, t, dt) { on = k.ease(on, S.on ? 1 : 0, dt); led.emissiveIntensity = on * (calm ? 1.2 : 0.8 + beat(t) * 1.4); for (const m of w) { const p = calm ? 0.35 + m.userData.o * 0.6 : (t * 0.6 + m.userData.o) % 1; m.scale.setScalar(0.08 + p * (0.14 + S.vol / 300)); m.position.y = H + 0.02 + p * 0.1; m.material.opacity = on * (1 - p) * 0.8; } return { alive: on > 0 }; } });
  }

  /* ---------------- air ---------------- */
  B.purifier = (f, { color, box: [W, D], wallH }) => {
    const k = kit(), led = k.lit(0x1e293b, 0x34d399), H = gadgetH(f, wallH) - 0.06, r = Math.min(W, D) / 2, holes = M(0xc3ccd8, { r: 0.8 }), body = M(color, { r: 0.4 });
    k.cyl(0, 0, 0, r * 0.92, 0.03, dark); k.cyl(0, 0.03, 0, r, H, body); for (let j = 0; j < 9; j++) { const m = k.ring(0, 0.07 + j * H * 0.055, 0, r + 0.001, 0.005, holes); m.rotation.x = Math.PI / 2; }
    k.cyl(0, H + 0.03, 0, r * 0.98, 0.03, dark, r * 0.9); const o = k.ring(0, H + 0.055, 0, r * 0.82, 0.011, led); o.rotation.x = Math.PI / 2;
    const fan = k.group(0, H + 0.062, 0); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7, b = k.box(Math.cos(a) * r * 0.4, 0, -Math.sin(a) * r * 0.4, r * 0.7, 0.006, 0.03, chrome, fan); b.rotation.y = a; b.castShadow = false; }
    const up = flow(k.g, 60, { color: 0xbfe8ff, size: 0.055, life: 1.5, peak: 0.6, from: () => { const [x, z] = around(0.02, r * 0.75); return [x, H + 0.08, z]; }, vel: p => [p[0] * 1.6, rnd(0.45, 0.75), p[2] * 1.6] });
    const inn = flow(k.g, 45, { color: 0xfbbf24, size: 0.04, life: 1.4, peak: 0.6, from: () => { const [x, z] = around(r + 0.49, r + 0.49); return [x, rnd(0.05, H * 0.65), z]; }, vel: p => [-p[0] * 0.75, 0.02, -p[2] * 0.75] });
    const fl = pool(k.g, 0, 0.012, 0, 1.3, 1.3, 0x34d399); let on = 0;
    return done(k, { top: H + 0.06, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt); const c = AIR_COLOR[s.air] || '#60a5fa', bad = s.pm ?? { good: 6, fair: 25, poor: 60 }[s.air] ?? 10, sp = 0.6 + s.speed / 80; led.emissive.set(c); led.emissiveIntensity = on * 1.7; fl.material.color.set(c); fl.material.opacity = on * 0.4; inn.tint(c); if (!calm) fan.rotation.y += dt * on * (4 + s.speed * 0.18); const a = up.step(dt, s.on ? 0.25 + s.speed / 133 : 0, sp), b = inn.step(dt, s.on ? clamp(bad / 60, 0.08) : 0, sp); return { alive: a || b || (!calm && on > 0) }; } });
  };
  B.humidifier = (f, { color, wallH }) => {
    const k = kit(), led = k.lit(0x1e293b, 0x60a5fa), body = M(color, { r: 0.4 }), q = gadgetH(f, wallH) / 0.38, water = M(0x38bdf8, { r: 0.15, op: 0.6 }); k.g.scale.setScalar(q);
    k.cyl(0, 0, 0, 0.13, 0.09, body, 0.125); const o = k.ring(0, 0.092, 0, 0.122, 0.007, led); o.rotation.x = Math.PI / 2;
    const w = k.hold(k.cyl(0, 0.1, 0, 0.115, 0.2, water, 0.1)); k.cyl(0, 0.1, 0, 0.125, 0.22, M(0xdbeafe, { r: 0.1, op: 0.25 }), 0.108); k.cyl(0, 0.32, 0, 0.11, 0.03, body, 0.08); k.cyl(0, 0.35, 0, 0.03, 0.03, dark, 0.022);
    const mist = flow(k.g, 90, { color: 0xdcefff, size: 0.2, life: 2.4, curl: 0.16, peak: 0.11, from: () => [rnd(-0.01, 0.01), 0.39, rnd(-0.01, 0.01)], vel: () => [rnd(-0.06, 0.12), rnd(0.24, 0.42), rnd(0, 0.14)] }); let on = 0, lv = 0;
    return done(k, { top: 0.38 * q, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt); lv = k.ease(lv, s.tank / 100, dt); led.emissiveIntensity = on * 1.6; led.emissive.set(s.tankBad ? 0xfb7185 : 0x60a5fa); if (s.tankBad) led.emissiveIntensity = 1.6; w.scale.y = clamp(lv, 0.02); w.position.y = 0.1 + 0.1 * w.scale.y; return { slow: mist.step(dt, s.on ? 0.3 + s.level * 0.7 : 0, 0.85 + s.level * 0.36) }; } });
  };
  B.dehumidifier = (f, { color, box: [W, D], wallH }) => {
    const k = kit(), led = k.lit(0x1e293b, 0x34d399), H = gadgetH(f, wallH) - 0.03, q = H / 0.62, water = M(0x38bdf8, { r: 0.15, op: 0.75 });
    k.soft(0, 0.03, 0, W, H, D, 0.03, M(color, { r: 0.4 })); for (const s of [-1, 1]) for (const z of [-1, 1]) k.cyl(s * W * 0.37, 0, z * D * 0.31, 0.018, 0.03, dark);
    for (let i = 0; i < 6; i++) k.box(0, (0.4 + i * 0.028) * q, D / 2 + 0.002, W * 0.76, 0.01, 0.006, M(0x94a3b8)); k.box(0, 0.6 * q, D / 2 + 0.002, W * 0.24, 0.012, 0.006, led);
    k.box(0, 0.08 * q, D / 2 - 0.01, W * 0.74, 0.27 * q, 0.024, M(0x0f172a, { r: 0.15 })); const w = k.hold(k.box(0, 0.09 * q, D / 2 + 0.006, W * 0.7, 0.25 * q, 0.006, water)); // its tank, seen through a window
    const inn = flow(k.g, 45, { color: 0x7dd3fc, size: 0.05, life: 1.5, curl: 0.05, peak: 0.6, from: () => [rnd(-0.45, 0.45), rnd(0.2, 0.75) * q, D / 2 + 0.75], vel: p => [-p[0] * 0.5, (0.47 * q - p[1]) * 0.5, -0.46] });
    const out = flow(k.g, 30, { color: 0xffe7c2, size: 0.05, life: 1.2, peak: 0.5, from: () => [rnd(-0.3, 0.3) * W, H + 0.05, rnd(-0.2, 0.2) * D], vel: () => [0, rnd(0.3, 0.5), 0] });
    const drop = flow(k.g, 8, { color: 0x7dd3fc, size: 0.05, life: 0.7, peak: 1, from: () => [rnd(-0.08, 0.08), 0.33 * q, D / 2 + 0.012], vel: () => [0, -0.3, 0] }); let on = 0, lv = 0;
    return done(k, { top: H + 0.03, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt); lv = k.ease(lv, s.tank / 100, dt); led.emissive.set(s.tankBad ? 0xfb7185 : 0x34d399); led.emissiveIntensity = s.tankBad ? 1.6 : on * 1.6; w.scale.y = clamp(lv, 0.02); w.position.y = (0.09 + 0.125 * w.scale.y) * q; const g = s.on ? 1 : 0, a = inn.step(dt, g), b = out.step(dt, g), c = drop.step(dt, g); return { slow: a || b || c }; } });
  };
  B.extractor = (f, { color, box: [W0, D], wallH }) => { // in the wall, or lying in the ceiling: it draws the steam in, and blows it out behind
    const k = kit(), up = f.style === 'ceiling', W = up ? W0 : gadgetH(f, wallH), R = W * 0.36, q = W / 0.42, body = M(color, { r: 0.4 }), led = k.lit(0x1e293b, 0x34d399), c = k.group(0, up ? 0 : W / 2, up ? 0 : -D / 2); if (up) c.rotation.x = -Math.PI / 2;
    k.soft(0, -W / 2, 0.02, W, W, 0.045, 0.04 * q, body, c); k.disc(0, 0, 0.042, R + 0.012, 0.012, M(0x0b1020, { r: 0.9 }), c); k.ring(0, 0, 0.05, R + 0.012, 0.013, chrome, c);
    const b = blades(k, c, 7, R - 0.01, M(0xb8c4d3, { r: 0.35, m: 0.2 }), 0.054); k.disc(0, 0, 0.062, 0.035 * q, 0.02, body, c); for (const a of [0, Math.PI / 2]) { const m = k.box(0, -0.003, 0.075, R * 2, 0.006, 0.006, body, c); m.rotation.z = a; }
    k.box(W * 0.38, -W * 0.44, 0.045, 0.02, 0.01, 0.004, led, c);
    // its other side, seen from behind: a vent with the same blades, on the outside of an outer wall (`mount.out`: how far that is), a duct between the two
    let b2 = null; const out = f.mount?.out, far = out != null ? Math.max(0.02, out - D / 2) : 0;
    if (!up) {
      const o = k.group(0, 0, -far, c), S = W * 0.94; o.rotation.y = Math.PI; if (far > 0.03) k.soft(0, -S * 0.45, -far / 2, S * 0.9, S * 0.9, far, 0.03 * q, M(0xaeb9c7, { r: 0.35, m: 0.15 }), o);
      k.soft(0, -S / 2, 0.012, S, S, 0.022, 0.04 * q, body, o); k.disc(0, 0, 0.02, R + 0.004, 0.012, M(0x0b1020, { r: 0.9 }), o); k.ring(0, 0, 0.026, R + 0.004, 0.011, chrome, o);
      b2 = blades(k, o, 7, R - 0.014, M(0xb8c4d3, { r: 0.35, m: 0.2 }), 0.03); k.disc(0, 0, 0.038, 0.035 * q, 0.016, body, o); for (const a of [0, Math.PI / 2]) { const m = k.box(0, -0.003, 0.048, R * 2, 0.006, 0.006, body, o); m.rotation.z = a; }
    }
    // the air comes from the room: in front of a wall's, from below for one in the ceiling
    const side = up ? -1 : 1, air = flow(c, 60, { color: 0xcfe9ff, size: 0.06, life: 1.5, peak: 0.62, from: () => { const [x, y] = around(0.1, 0.55); return [x, y - (up ? 0 : 0.12), side * rnd(0.6, 0.95)]; }, vel: (p, l) => [-p[0] * 0.92 / l, -p[1] * 0.92 / l, (side * 0.05 - p[2]) / l] }); let on = 0; // each dot ends at the blades
    // …and it leaves behind: outside for a fan in an outer wall, above for one in the ceiling; into another room, nothing (it goes in a duct)
    const gone = up || out != null ? flow(c, 45, { color: 0xe6f2ff, size: 0.07, life: 1.5, curl: 0.05, peak: 0.6, from: () => { const [x, y] = around(0.02, R * 0.85); return [x, y, up ? 0.08 : -far - 0.06]; }, vel: p => [p[0] * 1.1, p[1] * 0.8 + (up ? 0 : 0.1), -side * rnd(0.45, 0.8)] }) : null;
    return done(k, { top: up ? 0.08 : W, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt, 2); if (!calm) b.rotation.z -= dt * on * (6 + s.speed * 0.16); if (b2) b2.rotation.z = -b.rotation.z; led.emissiveIntensity = on * 1.8; const n = s.on ? 0.35 + s.speed / 150 : 0, v = 0.6 + s.speed / 80, a = air.step(dt, n, v), e = gone?.step(dt, n, v); return { alive: a || e || (!calm && on > 0) }; } });
  };
  B.ventilation = (f, { color, box: [W, D], y = 0, wallH }) => { // a heat recovery unit: stale air out, fresh air in, through one exchanger
    const k = kit(), H = gadgetH(f, wallH), q = W / 0.72, led = k.lit(0x1e293b, 0x34d399), tube = M(0xaeb9c7, { r: 0.35, m: 0.15 }), warm = k.lit(0x7c3f1d, 0xff8a3d), cold = k.lit(0x1d4a7c, 0x60a5fa), up = Math.max(0.12, wallH - y - H);
    k.soft(0, 0, 0, W, H, D, 0.025, M(color, { r: 0.4 })); k.soft(0, H * 0.11, D / 2 - 0.002, W * 0.88, H * 0.66, 0.012, 0.02, M(0x111827, { r: 0.12 })); // a window on its inside
    const s0 = Math.min(0.17 * q, H * 0.3), core = k.box(0, H * 0.44 - s0 / 2, D / 2 + 0.006, s0, s0, 0.006, M(0x94a3b8, { r: 0.4, m: 0.4 })); core.rotation.z = Math.PI / 4;
    for (let i = -2; i <= 2; i++) { const h = s0 * (0.76 - Math.abs(i) * 0.29); k.box(i * s0 * 0.18, H * 0.44 - h / 2, D / 2 + 0.01, 0.006, h, 0.003, dark); }
    const fans = [[-0.22, warm], [0.22, cold]].map(([x, m]) => { k.disc(x * q, H * 0.44, D / 2 + 0.005, 0.082 * q, 0.004, M(0x1e293b)); const g = k.group(x * q, H * 0.44, D / 2 + 0.01); blades(k, g, 6, 0.072 * q, m); return g; });
    for (const [x, m] of [[-0.26, warm], [-0.09, warm], [0.09, cold], [0.26, cold]]) { k.cyl(x * q, H, 0, 0.065 * q, up, tube); const r = k.ring(x * q, H + 0.03, 0, 0.068 * q, 0.011, m); r.rotation.x = Math.PI / 2; }
    k.box(0.28 * q, H * 0.9, D / 2 + 0.002, 0.05, 0.01, 0.004, led);
    const line = (c, a, b) => flow(k.g, 26, { color: c, size: 0.055, life: 1.3, peak: 0.95, from: () => [a[0], a[1] + rnd(-0.02, 0.02), D / 2 + 0.03], vel: () => [(b[0] - a[0]) / 1.3, (b[1] - a[1]) / 1.3, 0] });
    const f1 = line(0xff8a3d, [-0.3 * q, H * 0.68], [0.24 * q, H * 0.2]), f2 = line(0x60a5fa, [0.3 * q, H * 0.68], [-0.24 * q, H * 0.2]); let on = 0;
    return done(k, { top: H, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt, 2); const v = s.speed / 100; if (!calm) fans.forEach((g, i) => { g.rotation.z += dt * on * (5 + v * 16) * (i ? 1 : -1); }); warm.emissiveIntensity = cold.emissiveIntensity = on * 1.1; led.emissiveIntensity = on * 1.7; const n = s.on ? 0.4 + v * 0.6 : 0, a = f1.step(dt, n, 0.6 + v), b = f2.step(dt, n, 0.6 + v); return { alive: a || b || (!calm && on > 0) }; } });
  };
  function fanHead(k, to, R, col) {
    const h = k.group(0, 0, 0, to), cage = M(col, { r: 0.35, m: 0.5 });
    k.disc(0, 0, -0.07, 0.05, 0.13, dark, h); const b = blades(k, h, 5, R * 0.86, M(0x7dd3fc, { r: 0.2, op: 0.72, two: true }), 0.02); k.disc(0, 0, 0.03, 0.03, 0.05, dark, h);
    for (const [z, r] of [[-0.035, 0.6], [0, 1], [0.075, 0.72], [0.085, 0.36]]) k.ring(0, 0, z, R * r, z ? 0.0035 : 0.008, cage, h);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, at = (r, z, l, tilt) => { const m = k.box(Math.cos(a) * r, Math.sin(a) * r - 0.002, z, l, 0.004, 0.004, cage, h); m.rotation.order = 'ZYX'; m.rotation.set(0, tilt, a); }; at(R * 0.36, 0.085, R * 0.72, 0); at(R * 0.86, 0.043, R * 0.31, 1.0); }
    h.traverse(o => { o.castShadow = false; }); // it turns: its shadow would stay behind
    const air = flow(h, 65, { color: 0xd6efff, size: 0.05, life: 1.5, curl: 0.05, peak: 0.6, from: () => { const [x, y] = around(0.05, R * 0.85); return [x, y, 0.12]; }, vel: p => [p[0] * 0.5, p[1] * 0.35, rnd(0.8, 1.2)] });
    let on = 0, a = 0; return (s, dt, turn) => { on = k.ease(on, s.on ? 1 : 0, dt, 1.5); if (!calm) { b.rotation.z -= dt * on * (6 + s.speed * 0.2); if (s.osc) a += dt * on * 0.8; } to.rotation.y = Math.sin(a) * turn; const f = air.step(dt, s.on ? 0.25 + s.speed / 133 : 0, 0.5 + s.speed / 70); return { alive: f || (!calm && on > 0) }; };
  }
  B.pedestal = (f, { color, wallH }) => {
    const k = kit(), H = gadgetH(f, wallH), pole = M(0xcbd5e1, { r: 0.3, m: 0.5 }), y = H - 0.24; k.cyl(0, 0, 0, 0.2, 0.025, dark, 0.19); k.cyl(0, 0.02, 0, 0.016, y - 0.12, pole); k.box(0, y - 0.38, 0.01, 0.045, 0.1, 0.04, dark);
    const p = k.group(0, y, 0), step = fanHead(k, p, 0.24, color); p.rotation.x = -0.06; return done(k, { top: H, step: (s, t, dt) => step(s, dt, 0.75) });
  };
  B.wallfan = (f, { color, box: [, D], wallH }) => {
    const k = kit(), R = gadgetH(f, wallH) / 2 - 0.01, c = k.group(0, R + 0.01, -D / 2), body = M(color, { r: 0.4 }); k.soft(0, -0.09, 0.015, 0.13, 0.18, 0.03, 0.03, body, c); const arm = k.cyl(0, -0.08, 0.1, 0.016, 0.16, body, 0.016, c); arm.rotation.x = Math.PI / 2;
    const p = k.group(0, 0, 0.24, c), step = fanHead(k, p, R, color); p.rotation.x = 0.22; return done(k, { top: R * 2, step: (s, t, dt) => step(s, dt, 0.6) });
  };

  /* ---------------- office ---------------- */
  // what a PC shows on its screen: a picture of windows, never anything of the home's
  const desktop = (g, w, h, on) => {
    if (!on) { g.fillStyle = '#070a12'; g.fillRect(0, 0, w, h); return; } const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#0f3d5c'); b.addColorStop(0.5, '#1d4ed8'); b.addColorStop(1, '#0d9488'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(8,12,24,.82)'; g.fillRect(28, 22, 270, 172); g.fillRect(316, 52, 168, 116); [[60, '#2dd4bf'], [120, '#e7ecf6'], [90, '#fbbf24'], [150, '#8b97b2'], [70, '#60a5fa'], [130, '#e7ecf6'], [100, '#2dd4bf']].forEach(([l, c], i) => { g.fillStyle = c; g.fillRect(46 + (i % 3) * 14, 44 + i * 20, l, 7); });
    g.strokeStyle = '#34d399'; g.lineWidth = 4; g.beginPath(); [130, 110, 120, 86, 98, 74].forEach((y, i) => g[i ? 'lineTo' : 'moveTo'](332 + i * 27, y)); g.stroke(); g.fillStyle = 'rgba(8,12,24,.7)'; g.fillRect(0, h - 18, w, 18);
  };
  B.desk = (f, { color, box: [W, D] }) => { // `now`: how high its top is; what stands on it goes along (scene.js)
    const k = kit(), h0 = deskH(f), metal = M(0x2a303b, { r: 0.4, m: 0.5 }), led = k.lit(0x1e293b, 0x2dd4bf), wood = M(color, { r: 0.6 }), x1 = W / 2 - Math.min(0.18, W * 0.12), legs = [];
    for (const s of [-1, 1]) { k.soft(s * x1, 0, 0, 0.08, 0.03, D * 0.88, 0.01, metal); k.box(s * x1, 0.03, 0, 0.085, 0.42, 0.06, metal); legs.push(k.hold(k.box(s * x1, 0.1, 0, 0.062, 1, 0.042, chrome))); }
    const top = k.group(0, h0, 0), e = D / 2; k.soft(0, -0.035, 0, W, 0.035, D, 0.03, wood, top, true); k.box(0, -0.075, 0, Math.max(0.2, x1 * 2 - 0.04), 0.04, 0.05, metal, top);
    k.box(W / 2 - 0.2, -0.055, e - 0.03, 0.12, 0.02, 0.05, dark, top); k.box(W / 2 - 0.2, -0.052, e - 0.003, 0.05, 0.012, 0.003, led, top); // its up / down keys
    let scr = null, gl = null;
    if (f.monitor !== false && f.monitor !== 'false') { // the PC's screen, a keyboard and a mouse
      const m = k.group(0, 0, -e + 0.16, top), w = Math.min(0.82, W * 0.75), h = w * 0.45; k.soft(0, 0, 0, 0.26, 0.012, 0.18, 0.02, dark, m, true); k.box(0, 0.01, -0.03, 0.05, 0.2, 0.025, dark, m); k.soft(0, 0.13, 0, w, h, 0.03, 0.012, black, m);
      scr = screen(512, 224, desktop); k.hold(k.put(new T.PlaneGeometry(w - 0.025, h - 0.025), face(scr.tex), 0, 0.13 + h / 2, 0.0165, m)); gl = pool(m, 0, 0.018, 0.22, w * 1.45, 0.6, 0x60a5fa);
      k.soft(0, 0.001, e - 0.2, Math.min(0.42, W * 0.5), 0.012, 0.13, 0.01, dark, top, true); if (W > 0.9) k.soft(0.3, 0.001, e - 0.2, 0.055, 0.02, 0.09, 0.02, dark, top, true);
    }
    const set = h => { top.position.y = h; for (const l of legs) { l.scale.y = Math.max(0.1, h - 0.14); l.position.y = 0.1 + l.scale.y / 2; } }; let h = h0, first = true; set(h);
    const o = done(k, { top: h0 + (scr ? 0.5 : 0.05), now: h0, step(s, t, dt) { const to = s.h, d = to - h; let mv = 0; if (first || calm || Math.abs(d) < 0.002) h = to; else { mv = 1; h += Math.sign(d) * Math.min(Math.abs(d), Math.min(dt, 0.2) * 0.16); } const cast = first || Math.abs(h - o.now) > 1e-5; first = false; if (cast) set(h); o.now = h; led.emissiveIntensity = mv || s.moving ? 2 : 0.3; if (scr) { scr.set(s.screen ? 1 : ''); gl.material.opacity = s.screen ? 0.35 : 0; } return { mv, cast }; } });
    return o;
  };
  B.pc = (f, { color, wallH }) => {
    const k = kit(), H = gadgetH(f, wallH) - 0.02, W = 0.21, D = 0.44, rgb = [0, 1, 2].map(() => k.lit(0x1e293b, 0x22d3ee)), q = H / 0.45;
    k.box(0, 0, 0, W - 0.03, 0.02, D - 0.04, dark); k.box(0.006, 0.02, 0, W - 0.012, H, D, M(color, { r: 0.45 })); k.box(-W / 2 + 0.002, 0.04, 0, 0.004, H - 0.04, D - 0.04, M(0x94a3b8, { r: 0.05, op: 0.16 })); // a glass side
    const fans = rgb.map((m, i) => { const y = (0.1 + i * 0.145) * q, r = Math.min(0.058, 0.066 * q); k.ring(0, y, D / 2 + 0.004, r, 0.0065, m); const g = k.group(0, y, D / 2 + 0.002); blades(k, g, 7, r - 0.006, M(0x475569, { r: 0.4 })); return g; });
    const side = k.lit(0x111827, 0x8b5cf6); k.box(-W / 2 + 0.004, 0.24 * q, 0.02, 0.002, 0.06, 0.26, side); k.box(-W / 2 + 0.004, 0.12 * q, 0.02, 0.002, 0.012, 0.3, rgb[0]); const btn = k.lit(0x334155, 0xffffff); k.cyl(0.05, H + 0.02, 0.15, 0.012, 0.004, btn);
    const fl = pool(k.g, -0.08, 0.012, 0.2, 1.0, 0.9, 0x22d3ee), c = new T.Color(); let on = 0;
    return done(k, { top: H + 0.02, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt); const u = calm ? 0 : t; rgb.forEach((m, i) => { m.emissive.setHSL((0.5 + 0.18 * Math.sin(u * 0.5 + i * 0.7) + 1) % 1, 0.9, 0.55); m.emissiveIntensity = on * 1.7; }); c.copy(rgb[1].emissive); side.emissive.copy(c); side.emissiveIntensity = on * 0.9; fl.material.color.copy(c); fl.material.opacity = on * 0.42; btn.emissiveIntensity = on; if (!calm) fans.forEach(g => { g.rotation.z -= dt * on * (5 + (s.load ?? 20) * 0.1); }); return { slow: !calm && on > 0 }; } });
  };
  B.minipc = (f, { color }) => {
    const k = kit(), led = k.lit(0x334155, 0xffffff); k.soft(0, 0.004, 0, 0.17, 0.05, 0.17, 0.035, M(color, { r: 0.32, m: 0.55 }), k.g, true); k.cyl(0, 0, 0, 0.07, 0.005, dark);
    for (const x of [-0.05, -0.03]) k.box(x, 0.026, 0.0855, 0.011, 0.005, 0.002, black); k.box(0.06, 0.026, 0.0855, 0.006, 0.006, 0.002, led); k.cyl(0, 0.0545, 0, 0.022, 0.001, M(0x94a3b8, { r: 0.3, m: 0.5 })).castShadow = false; const gl = pool(k.g, 0.05, 0.006, 0.14, 0.3, 0.2, 0x9fe8ff); let on = 0;
    return done(k, { top: 0.06, step(s, t, dt) { on = k.ease(on, s.on ? 1 : 0, dt); led.emissiveIntensity = on * 1.6; gl.material.opacity = on * 0.5; } }); // a steady light: a computer that is always on must not keep the 3D view drawing
  };
  B.printer = (f, { color, wallH }) => {
    const k = kit(), S = 0.44, H = 0.48, q = gadgetH(f, wallH) / H, fr = M(color, { r: 0.45 }), led = k.lit(0xf8fafc, 0xfff3d6), hot = k.lit(0x7c2d12, 0xff5a1f), run0 = k.lit(0x1e293b, 0x2dd4bf); k.g.scale.setScalar(q);
    k.soft(0, 0, 0, S, 0.07, S, 0.02, fr, k.g, true); k.soft(0, H - 0.03, 0, S, 0.03, S, 0.02, fr, k.g, true); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * (S / 2 - 0.018), 0.07, b * (S / 2 - 0.018), 0.026, H - 0.1, 0.026, fr);
    k.box(0, 0.07, -S / 2 + 0.01, S - 0.04, H - 0.1, 0.01, M(0x0f172a)); k.box(0, H - 0.036, S / 2 - 0.05, S - 0.1, 0.006, 0.014, led); k.box(0, 0.1, 0, 0.3, 0.01, 0.3, M(0x3b4453, { r: 0.6 })); k.box(0.16, 0.03, S / 2 + 0.001, 0.03, 0.008, 0.004, run0);
    const gantry = k.group(0, 0, 0), head = k.group(0, 0, 0, gantry); k.box(0, 0, 0, S - 0.05, 0.014, 0.014, chrome, gantry); k.box(0, -0.02, 0.01, 0.055, 0.06, 0.05, M(0xf97316, { r: 0.4 }), head); k.cyl(0, -0.036, 0.01, 0.004, 0.018, hot, 0.012, head, 12); gantry.traverse(o => { o.castShadow = false; });
    // a vase, layer by layer: one shape, of which only the printed layers are drawn
    const N = 34, Q = 40, R = i => { const u = i / N; return 0.036 + 0.036 * Math.sin(u * 3.6 + 0.35) + 0.008 * u; }, P = [], at = (i, a, y) => { const r = R(i) * (1 + 0.09 * Math.cos(a * 8)), b = a + i * 0.035; return [Math.cos(b) * r, 0.11 + y * 0.0068, Math.sin(b) * r]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < Q; j++) { const a = j / Q * Math.PI * 2, b = (j + 1) / Q * Math.PI * 2, A = at(i, a, i), Z = at(i, b, i), A1 = at(i, a, i + 1), Z1 = at(i, b, i + 1), c = [0, 0.11 + (i + 1) * 0.0068, 0]; P.push(...A, ...A1, ...Z1, ...A, ...Z1, ...Z, ...c, ...Z1, ...A1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.computeVertexNormals(); const vase = k.hold(k.put(geo, M(0x2dd4bf, { r: 0.45, two: true }), 0, 0, 0)); vase.castShadow = false;
    const scr = screen(256, 96, (g, w, h, txt, p, on) => { g.fillStyle = '#0b1220'; g.fillRect(0, 0, w, h); g.fillStyle = on ? '#2dd4bf' : '#8b97b2'; g.font = `700 46px ${FONT}`; g.fillText(txt, 20, 54); g.fillStyle = '#233047'; g.fillRect(20, 70, 216, 10); g.fillStyle = '#2dd4bf'; g.fillRect(20, 70, 2.16 * p, 10); });
    k.hold(k.put(new T.PlaneGeometry(0.15, 0.056), face(scr.tex), -0.05, 0.036, S / 2 + 0.0035)); const gl = pool(k.g, 0, 0.115, 0, 0.36, 0.36, 0xfff3d6); let ph = 0, lt = 0;
    return done(k, { top: H * q, step(s, t, dt) { const n = Math.round(s.p / 100 * N), run = s.on; geo.setDrawRange(0, n * Q * 9); vase.visible = n > 0; if (run && !calm) ph += Math.min(dt, 0.2) * 3.2; const y = 0.11 + n * 0.0068, r = R(Math.min(n, N - 1)); gantry.position.y = Math.min(y + 0.038, H - 0.06); head.position.x = run ? Math.cos(ph) * r : -0.15; gantry.position.z = run ? Math.sin(ph) * r - 0.01 : 0.12; hot.emissiveIntensity = run ? 2 : 0; run0.emissive.set(s.stage === 'error' ? 0xfb7185 : s.stage === 'pause' ? 0xfbbf24 : 0x2dd4bf); run0.emissiveIntensity = s.stage === 'idle' ? 0 : 1.6; lt = k.ease(lt, s.light ? 1 : 0, dt); led.emissiveIntensity = lt * 1.6; gl.material.opacity = lt * 0.45; scr.set(s.stage === 'idle' ? '—' : s.known || s.stage === 'done' ? `${Math.round(s.p)}%` : '…', s.known ? Math.round(s.p) : s.stage === 'done' ? 100 : 0, run ? 1 : ''); return { alive: run && !calm }; } });
  };

  /* ---------------- living things ---------------- */
  B.aquarium = (f, { color, box: [W, D], y = 0, wallH }) => { // on the floor it has its cabinet; on a table or a cabinet of yours, the tank alone
    const k = kit(), Ht = gadgetH(f, wallH), stand = y < 0.05 && Ht > 0.62, y0 = stand ? Ht * 0.52 : 0, H = Math.min(stand ? Ht - y0 - 0.03 : num(f.h, 0.44), Math.max(0.2, wallH - y - y0)), u = W / 1.1, v = D / 0.38;
    const bar = k.lit(0x111827, 0xffffff), water = k.hold(new T.MeshStandardMaterial({ color: 0x2aa7d8, emissive: 0x1c7fd6, emissiveIntensity: 0.1, transparent: true, opacity: 0.34, roughness: 0.1, depthWrite: false }));
    if (stand) { k.soft(0, 0, 0, W, y0 - 0.01, D, 0.012, M(color, { r: 0.6 })); k.box(0, 0.03, D / 2 + 0.0005, 0.006, y0 - 0.08, 0.004, dark); for (const s of [-1, 1]) k.box(s * 0.05, y0 / 2, D / 2 + 0.01, 0.012, 0.09, 0.012, chrome); }
    const W1 = W - 0.04, D1 = D - 0.04; k.box(0, y0, 0, W1, 0.012, D1, dark); k.box(0, y0 + 0.012, 0, W1 - 0.02, 0.045, D1 - 0.02, M(0xd9b98a, { r: 1 })); k.box(0, y0 + H, 0, W1, 0.012, D1, dark); k.box(0, y0 + H + 0.012, 0, W1 * 0.86, 0.022, 0.13 * v, black); k.box(0, y0 + H - 0.004, 0, W1 * 0.82, 0.006, 0.1 * v, bar);
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * (W1 / 2 - 0.004), y0, b * (D1 / 2 - 0.004), 0.008, H, 0.008, dark); k.box(0, y0 + 0.01, -D1 / 2 + 0.006, W1 - 0.02, H - 0.02, 0.004, M(0x0b3a5c, { r: 0.9 }));
    for (const [x, z, r] of [[-0.32, -0.04, 0.07], [-0.22, 0.03, 0.045], [0.3, -0.05, 0.085], [0.12, 0.06, 0.035]]) k.ball(x * u, y0 + 0.05, z * v, r, M(0x64707f, { r: 0.95 })).scale.set(1.2, 0.85, 1);
    const reeds = [[-0.44, -0.05, 5, 0.3, 0x3f9d4a], [-0.08, -0.08, 4, 0.24, 0x65b741], [0.43, 0, 5, 0.28, 0x2f8f57], [0.2, -0.09, 3, 0.18, 0xc2445b]].map(([x, z, n, h, c], j) => { const g = k.group(x * u, y0 + 0.05, z * v); for (let i = 0; i < n; i++) { const l = Math.min(h, H - 0.1) * (0.7 + 0.3 * ((i * 0.37 + j * 0.21) % 1)), m = k.put(new T.ConeGeometry(0.014, l, 5), M(c, { r: 0.8 }), ((i * 0.61) % 1 - 0.5) * 0.1, l / 2, ((i * 0.83) % 1 - 0.5) * 0.08, g); m.castShadow = false; m.scale.z = 0.4; } return g; });
    k.hold(k.put(new T.BoxGeometry(W1 - 0.012, H - 0.045, D1 - 0.012), water, 0, y0 + H / 2 - 0.01, 0)).renderOrder = 3;
    const fish = [[0xff7a1a, 1], [0xff7a1a, 0.85], [0x38bdf8, 0.7], [0x38bdf8, 0.65], [0xfacc15, 0.95], [0xf43f5e, 0.8]].map(([c, s], i) => {
      const g = k.group(0, 0, 0), m = k.lit(c, c, { r: 0.5, i: 0.35 }); k.keep.pop(); // (its light never changes: joined)
      k.ball(0, 0, 0, 0.034, m, g).scale.set(1.45, 0.85, 0.5); const tl = k.put(new T.ConeGeometry(0.024, 0.04, 4), m, -0.058, 0, 0, g); tl.rotation.z = -Math.PI / 2; tl.scale.z = 0.3; for (const e of [-1, 1]) k.ball(0.03, 0.007, e * 0.014, 0.005, black, g); g.scale.setScalar(s); g.traverse(o => { o.castShadow = false; });
      return { g, o: i * 1.7, v: 0.28 + (i % 3) * 0.07, a: (0.24 + (i % 4) * 0.06) * u, y: y0 + H * (0.3 + (i * 0.37 % 1) * 0.5), z: ((i * 0.61 % 1) - 0.5) * 0.18 * v };
    });
    const bub = flow(k.g, 22, { color: 0xe0f6ff, size: 0.026, life: (H - 0.12) / 0.23 * 0.75, curl: 0.03, peak: 0.95, from: () => [0.38 * u + rnd(-0.015, 0.015), y0 + 0.07, -0.05 * v + rnd(-0.01, 0.01)], vel: () => [0, 0.23, 0] }), fl = stand ? pool(k.g, 0, 0.012, D / 2 + 0.31, W * 1.9, 1.3, 0x38bdf8) : null, wl = pool(k.g, 0, y0 + H * 0.8, -D / 2 + 0.004, W * 1.8, 1.3, 0x38bdf8, true); let on = 0, feed = 0, q = 0, first = true;
    return done(k, { top: y0 + H + 0.03, step(s, t, dt) {
      on = k.ease(on, s.on ? clamp(s.bri / 100, 0.15) : 0, dt); feed = k.ease(feed, s.feed ? 1 : 0, dt, 1.5); const c = s.color, swim = !calm && (s.on || s.feed); bar.emissive.set(c); bar.emissiveIntensity = on * 2; water.emissive.set(c); water.emissiveIntensity = 0.05 + on * 1.1; water.opacity = 0.34 + on * 0.12; wl.material.color.set(c); wl.material.opacity = on * 0.4; if (fl) { fl.material.color.set(c); fl.material.opacity = on * 0.42; }
      if (swim) q += Math.min(dt, 0.2); // its light off: the fish rest, and the 3D view may rest too
      if (swim || first || k.mv) for (const f2 of fish) { const p = q * f2.v + f2.o, x = Math.sin(p) * f2.a * 1.08; f2.g.position.set(mix(x, x * 0.4, feed), mix(f2.y + Math.sin(p * 2.1) * 0.02, y0 + H - 0.08, feed), f2.z + Math.sin(p * 1.7) * 0.05 * v); f2.g.rotation.y = (first ? (Math.cos(p) > 0 ? 0 : Math.PI) : mix(f2.g.rotation.y, Math.cos(p) > 0 ? 0 : Math.PI, clamp(dt * 5))); f2.g.rotation.z = Math.sin(q * 6 + f2.o) * 0.05; }
      if (swim) reeds.forEach((r, i) => { r.rotation.z = Math.sin(q * 0.9 + i) * 0.1; }); first = false; return { slow: bub.step(dt, s.pump && s.on ? 1 : 0) || swim };
    } });
  };

  const build = (f, o) => B[f.type]?.(f, o) || null;

  // Who is in a bed: a shape under the duvet, its breath, and a light on that side. Built with the head to −x, turned by the scene.
  // `sides`: ['left', 'right'] as seen from the bed's foot, or ['all'] when one sensor is for the whole bed
  function sleepers({ W, L, duvet, sides }) {
    const k = kit(), duv = M(duvet, { r: 1 }), skin = M(0xe0ac84, { r: 0.7 }), list = sides.map((name, i) => {
      const s = name === 'left' ? 1 : name === 'right' ? -1 : 0, z = s * W * 0.25, wide = s ? 1 : Math.min(1.5, W / 0.8), w = Math.min(1, W * (s ? 0.5 : 0.8) / 0.62), b = k.group(0, 0.5, z), body = k.group(0, 0, 0, b);
      const mk = (x, y, r, sx, sy, sz, m, to = body) => { const o = k.ball(x, y, 0, r, m, to); o.scale.set(sx, sy, sz * w); o.castShadow = false; return o; }, h = L / 2.05;
      const chest = k.group(-0.12 * h, 0.02, 0, body); mk(0, 0, 0.2, 1.5, 0.75, 1.15, duv, chest); mk(0.42 * h, 0, 0.16, 2.6, 0.7, 1.05, duv); mk(L / 2 - 0.16, 0.02, 0.08, 1, 1, 1.4, duv); mk(-L / 2 + 0.3, 0.15, 0.1, 1.08, 1, 0.92, skin); mk(-L / 2 + 0.255, 0.165, 0.105, 0.95, 1.02, 1, M(i ? 0x3b2a1e : 0x6b4423, { r: 1 }));
      const top = pool(k.g, 0.05, 0.56, z, L * 1.12, W * 0.7 * wide, 0x2dd4bf), line = k.lit(0x334155, 0x2dd4bf), lines = (s ? [s] : [-1, 1]).map(q => { k.box(0, 0.255, q * (W / 2 + 0.006), L * 0.96, 0.018, 0.008, line); return pool(k.g, 0, 0.012, q * (W / 2 + 0.22), L * 1.12, 0.8, 0x2dd4bf); });
      return { name, b, chest, top, line, lines, on: 0 };
    });
    return done(k, { step(S, t, dt) { let any = false; for (const [i, q] of list.entries()) { const v = q.name === 'left' ? S?.isLeft : q.name === 'right' ? S?.isRight : S?.on, br = calm ? 0 : Math.sin(t * 1.5 + i * 1.3); q.on = k.ease(q.on, v ? 1 : 0, dt, 3); q.b.visible = q.on > 0.03; q.b.scale.y = Math.max(0.02, q.on); q.b.position.y = 0.5 - (1 - q.on) * 0.06; q.chest.scale.y = 1 + br * 0.05; q.top.material.opacity = q.on * (0.4 + br * 0.09); q.line.emissiveIntensity = q.on * 1.6; for (const p of q.lines) p.material.opacity = q.on * 0.45; any ||= q.on > 0.03; } return { slow: any && !calm }; } });
  }
  return { build, sleepers };
}
