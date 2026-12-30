// Where a robot vacuum really is, from what its integration tells: its position on its own map (`vacuum_position` with the
// map's `rooms`, as the vacuum map integrations give), or only the room it is in (a "current room" sensor or attribute).
// The map is lined up with the house by the rooms both have, by name: no calibration. Pure, unit-tested; scene.js drives it there.
const norm = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const num = v => (v == null || v === '' ? NaN : Number(v));

// a name the robot uses → a room of the house: its name, id, or Home Assistant area (and the area's name)
export function roomNamed(name, rooms, areas) {
  const n = norm(name); if (!n || ['unknown', 'unavailable', 'none'].includes(n)) return null;
  const words = r => [r.name, r.id, r.area, areas?.[r.area]?.name].map(norm).filter(Boolean);
  return rooms.find(r => words(r).includes(n)) || null;
}
// the map's rooms → [{ name, x0, y0, x1, y1 }]; the integrations give them by number, or as a list
export const mapRooms = R => Object.values(R && typeof R === 'object' ? R : {}).map(r => {
  const [x0, y0, x1, y1] = [r?.x0, r?.y0, r?.x1, r?.y1].map(num);
  return { name: r?.name ?? r?.custom_name, x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) };
}).filter(r => r.name && [r.x0, r.y0, r.x1, r.y1].every(Number.isFinite));

const TURNS = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0], [1, 0, 0, -1], [0, 1, 1, 0], [-1, 0, 0, 1], [0, -1, -1, 0]]; // the 4 quarter turns, plain and mirrored
// the map → plan metres, from pairs of the same room's middle on both ([[mapX, mapY, planX, planZ]]): one scale, a quarter turn
// (mirrored or not) and a shift. null with fewer than 3 rooms, when they don't line up (over 1.2 m off), or when two turns fit about as well
export function fitMap(pairs) {
  if (pairs.length < 3) return null;
  const mean = k => pairs.reduce((a, p) => a + p[k], 0) / pairs.length, m = [0, 1, 2, 3].map(mean);
  const fits = TURNS.map(([a, b, c, d]) => {
    let up = 0, down = 0;
    for (const p of pairs) { const x = p[0] - m[0], y = p[1] - m[1], u = a * x + b * y, v = c * x + d * y; up += u * (p[2] - m[2]) + v * (p[3] - m[3]); down += u * u + v * v; }
    const s = down ? up / down : 0, to = (x, y) => [m[2] + s * (a * (x - m[0]) + b * (y - m[1])), m[3] + s * (c * (x - m[0]) + d * (y - m[1]))];
    const err = Math.sqrt(pairs.reduce((e, p) => { const [u, v] = to(p[0], p[1]); return e + (u - p[2]) ** 2 + (v - p[3]) ** 2; }, 0) / pairs.length);
    return { s, to, err };
  }).filter(f => f.s > 0).sort((a, b) => a.err - b.err);
  return !fits.length || fits[0].err > 1.2 || (fits[1] && fits[1].err < fits[0].err * 1.5 + 0.2) ? null : fits[0].to;
}
const middle = rects => { let a = 0, x = 0, z = 0; for (const q of rects || []) { const w = Math.abs((q[2] - q[0]) * (q[3] - q[1])); a += w; x += w * (q[0] + q[2]) / 2; z += w * (q[1] + q[3]) / 2; } return a ? [x / a, z / a] : null; };
const inside = (rects, x, z, by = 0) => (rects || []).some(q => x >= Math.min(q[0], q[2]) - by && x <= Math.max(q[0], q[2]) + by && z >= Math.min(q[1], q[3]) - by && z <= Math.max(q[1], q[3]) + by);

// the entities that may tell where a vacuum is: the ones given on its piece, then its device's own
export function vacSources(vac, given, ents) {
  const dev = ents?.[vac]?.device_id, own = dev ? Object.keys(ents).filter(id => ents[id]?.device_id === dev && /^(camera|image|sensor|select|vacuum)\./.test(id)) : [];
  return [...new Set([...(given || []).filter(id => id !== vac), vac, ...own])];
}
// { room, at: [x, z] } in plan metres, { room } alone, or null when nothing tells. rooms: those of the vacuum's floor
export function vacWhere(states, ents, sources, rooms, areas) {
  let room = null;
  for (const id of sources) {
    const st = states[id], a = st?.attributes || {}; if (!st) continue;
    const P = a.vacuum_position, x = num(P?.x), y = num(P?.y);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      const M = mapRooms(a.rooms), hit = M.map(m => [m, roomNamed(m.name, rooms, areas)]).filter(h => h[1]);
      const to = fitMap(hit.map(([m, r]) => { const c = middle(r.rects); return c && [(m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2, ...c]; }).filter(Boolean));
      if (to) { const at = to(x, y), r = rooms.find(q => inside(q.rects, ...at)) || rooms.find(q => inside(q.rects, ...at, 0.4)); if (r) return { room: r.id, at }; }
      room ||= hit.find(([m]) => x >= m.x0 && x <= m.x1 && y >= m.y0 && y <= m.y1)?.[1] || null;
    }
    room ||= roomNamed(a.vacuum_room_name ?? a.current_room, rooms, areas);
    if (/^(sensor|select)\./.test(id) && (ents?.[id]?.translation_key === 'current_room' || /current_room/.test(id))) room ||= roomNamed(st.state, rooms, areas);
  }
  return room ? { room: room.id } : null;
}
