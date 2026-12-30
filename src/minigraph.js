// The small 24-hour graphs behind a room's temperature and humidity: readings → a line (SVG) with the lowest and highest.
// Pure, unit-tested; src/panels/home.js loads the readings and draws them.
export const DAY = 864e5;

const num = v => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) ? n : null; };
// Home Assistant's statistics rows ({ start, mean }, 5 minutes each) and history rows ({ s, lu, lc }) → [[time, value]]
export const fromStats = rows => (rows || []).map(r => [typeof r.start === 'number' ? r.start : Date.parse(r.start), num(r.mean)]).filter(p => p[1] != null && p[0] > 0);
export const fromHistory = rows => (rows || []).map(r => [(r.lu ?? r.lc ?? 0) * 1000, num(r.s)]).filter(p => p[1] != null && p[0] > 0);

// the last 24 hours as at most `n` points (the mean of each part of the day; a part with no reading is left out), with the
// lowest and highest; null with too little to draw. `now`: the time, `cur`: the value now
export function dayLine(pts, now, cur, n = 48) {
  const from = now - DAY, box = Array.from({ length: n }, () => []);
  let lo = Infinity, hi = -Infinity;
  for (const [t, v] of pts) { if (t < from || t > now) continue; box[Math.min(n - 1, Math.floor((t - from) / DAY * n))].push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const line = box.map((b, i) => (b.length ? [(i + 0.5) / n, b.reduce((a, x) => a + x, 0) / b.length] : null)).filter(Boolean);
  if (cur != null) { line.push([1, cur]); lo = Math.min(lo, cur); hi = Math.max(hi, cur); }
  return line.length < 4 ? null : { line, lo, hi };
}
// the line in a w × h box; a steady value is a flat line in the middle (`span`: the least difference the height stands for)
export function sparkPath({ line, lo, hi }, w, h, span = 1) {
  const mid = (lo + hi) / 2, half = Math.max(hi - lo, span) / 2, y = v => (h - 2) - (v - (mid - half)) / (2 * half) * (h - 4);
  const p = line.map(([x, v]) => `${(x * w).toFixed(1)} ${y(v).toFixed(1)}`);
  return { path: `M${p.join('L')}`, area: `M${(line[0][0] * w).toFixed(1)} ${h}L${p.join('L')}L${(line[line.length - 1][0] * w).toFixed(1)} ${h}Z` };
}
