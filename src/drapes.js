// Curtains and blinds: the window they hang on, and their size when none is set (pure, unit-tested; used by the model, the 3D
// view and the card editor, so the three agree)
const num = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));
const r2 = v => Math.round(v * 100) / 100;
const REACH = 0.6; // how far from a window or a wall a piece still belongs to it
const WALL_FACE = 0.11; // from the line a wall is drawn on to its face (an outer wall is 22 cm thick)

// a window's glass (`opt`: its own { sill, top }) in walls `wallH` high: where it starts and ends above the floor
export function glassOf(opt, wallH = 1.35) {
  const sill = Math.min(wallH - 0.15, num(opt?.sill, 0.75));
  return { sill, top: opt?.top != null ? Math.min(wallH, Math.max(sill + 0.1, opt.top)) : wallH };
}

// what a piece drawn as a line [x0, z0, x1, z1] hangs on, in walls [x1, z1, x2, z2, type, (level), ({ sill, top })]:
// { win: the window's glass (two windows under one curtain: both), wall: how far the line is from the wall }; null each when none
export function hangsOn(walls, [x0, z0, x1, z1], level, wallH = 1.35) {
  let win = null, wall = null;
  for (const w of walls || []) {
    if (!Array.isArray(w) || (level != null && typeof w[5] === 'number' && w[5] !== level)) continue;
    const dx = w[2] - w[0], dz = w[3] - w[1], L = Math.hypot(dx, dz); if (L < 0.1) continue;
    const at = (x, z) => [((x - w[0]) * dx + (z - w[1]) * dz) / L, Math.abs((x - w[0]) * dz - (z - w[1]) * dx) / L];
    const [t0, d0] = at(x0, z0), [t1, d1] = at(x1, z1), d = Math.max(d0, d1);
    if (d > REACH || Math.min(Math.max(t0, t1), L) - Math.max(Math.min(t0, t1), 0) < 0.1) continue; // too far, across it, or past its ends
    wall = Math.min(wall ?? d, d);
    if (w[4] !== 'win') continue;
    const g = glassOf(w.slice(5).find(o => o && typeof o === 'object'), wallH);
    win = win ? { sill: Math.min(win.sill, g.sill), top: Math.max(win.top, g.top) } : g;
  }
  return { win, wall };
}

// a curtain's rod (`y`, above the floor) and its height from the rod down (`h`, at most to the floor). None set: the rod just
// above its window (at the top of the wall for a window as high as the wall, or with no window), the curtain down to the floor
export function curtainSize(f, win, wallH = 1.35) {
  const auto = r2(Math.min(wallH, win ? win.top + 0.05 : wallH));
  const y = Math.max(0.35, Math.min(wallH, num(f.y, auto)));
  return { y, h: Math.max(0.3, Math.min(y, num(f.h, y))), auto };
}
// a blind's bottom edge (`y`) and height (`h`). None set: it covers its window's glass; one of the two set: it still hangs from the top
export function blindSize(f, win, wallH = 1.35) {
  const { sill, top } = win || glassOf(null, wallH), hang = top - 0.04; // its box covers the last 4 cm
  if (f.y != null && f.y !== '' && f.h != null && f.h !== '') return { y: num(f.y, sill), h: Math.max(0.1, num(f.h, 0.3)) };
  if (f.h != null && f.h !== '') { const h = Math.max(0.1, Math.min(hang, num(f.h, 0.3))); return { y: hang - h, h }; }
  const y = Math.max(0, Math.min(hang - 0.1, num(f.y, sill)));
  return { y, h: hang - y };
}

// how far into the room a curtain hangs from the line it is drawn on (`inset`): never inside its wall; none set: 5 cm in front of it
const wallFace = hang => (hang?.wall != null ? Math.max(0, WALL_FACE - hang.wall) : 0);
export const curtainInset = (f, hang) => Math.max(wallFace(hang), num(f.inset, wallFace(hang) + 0.05));

// the card editor's sliders for one: what they show now (a curtain's distance is counted from the wall)…
export const isDrape = f => f?.type === 'curtain' || f?.type === 'blinds';
export function drapeNow(f, hang, wallH = 1.35) {
  if (f.type === 'blinds') { const { y, h } = blindSize(f, hang?.win, wallH); return { y: r2(y), h: r2(h) }; }
  const { y, h } = curtainSize(f, hang?.win, wallH);
  return { y: r2(y), h: r2(h), inset: r2(curtainInset(f, hang) - wallFace(hang)) };
}
// …and one of them moved (`was`: what they showed, `v`: what they give): only that one is saved, and only when it isn't as usual
export function drapeSet(f, was, v, hang, wallH = 1.35) {
  for (const k of Object.keys(was)) {
    const n = num(v[k], null); if (n != null && Math.abs(n - was[k]) < 0.001) continue;
    delete f[k];
    if (n != null && Math.abs(n - drapeNow(f, hang, wallH)[k]) >= 0.005) f[k] = r2(k === 'inset' ? n + wallFace(hang) : n);
  }
}
