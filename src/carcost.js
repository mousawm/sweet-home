// Sweet Home — what charging the car took and cost, from Home Assistant's own statistics: the charger's energy meter (or its
// power) by the hour, and by 5 minutes for the last days → the charges, each month (from any day) and each year, every hour's
// energy at that hour's price. Pure, unit-tested; src/panels/car.js loads the statistics and draws them.
import { monthStart } from './energysrc.js';

export const HOUR = 3600e3, MIN5 = 300e3;
const obj = id => String(id || '').split('.')[1] || '';
const isTotal = c => c === 'total' || c === 'total_increasing';

// The charger's energy meter among the entities of its device: a sensor of energy that only counts up.
// list: [{ id, dc, sc (state class), text }]; near: the charger's switch / power sensor: with a meter per channel, the one
// whose id starts like it wins, then a lifetime total over a session or a day. car: the car's own device, which also counts
// what it drives on: only a meter that says it is for charging.
export function chargeMeter(list, near = [], car = false) {
  const toks = near.filter(Boolean).map(id => obj(id).split('_'));
  const like = id => Math.max(0, ...toks.map(t => { const o = obj(id).split('_'); let i = 0; while (i < t.length && t[i] === o[i]) i++; return i; }));
  const kind = k => (/life_?time|total|import/.test(k) ? 2 : /session|today|dai?ly|week|month|year|last|cost/.test(k) ? 0 : 1);
  return (list || []).filter(e => e.id.startsWith('sensor.') && e.dc === 'energy' && isTotal(e.sc))
    .map(e => ({ ...e, k: `${obj(e.id)}_${e.text || ''}`.toLowerCase().replace(/[^a-z0-9]+/g, '_') }))
    .filter(e => !/return|export|regen|recuper|discharg|produc|solar|(^|_)pv(_|$)|v2[hgl]|remaining|capacity/.test(e.k) && (!car || /charg|added/.test(e.k)))
    .sort((a, b) => like(b.id) - like(a.id) || kind(b.k) - kind(a.k) || a.id.length - b.id.length)[0]?.id || null;
}

// The price of what comes from the grid in Home Assistant's Energy settings: { id } (a price sensor), { num } (a fixed price),
// { cost, energy } (its cost statistics over what came in: a cost sensor, or several meters, each with its price), or null
export function gridPrice(prefs, info = null) {
  const cs = info?.cost_sensors || {}, F = (prefs?.energy_sources || []).filter(x => x.type === 'grid')
    .flatMap(g => [...(g.stat_energy_from ? [g] : []), ...(Array.isArray(g.flow_from) ? g.flow_from : [])]).filter(f => f.stat_energy_from);
  const num = f => (f.number_energy_price != null && f.number_energy_price !== '' && isFinite(Number(f.number_energy_price)) ? Number(f.number_energy_price) : null);
  const withCost = F.map(f => [f.stat_cost || cs[f.stat_energy_from], f.stat_energy_from]).filter(x => x[0]);
  if (withCost.length && (F.length > 1 || F[0].stat_cost)) return { cost: withCost.map(x => x[0]), energy: withCost.map(x => x[1]) };
  for (const f of F) { if (f.entity_energy_price) return { id: f.entity_energy_price }; if (num(f) != null) return { num: num(f) }; }
  return null;
}
// a price set by hand: a sensor's id, or a number
export const pricePicked = p => (p == null || p === '' ? null : isFinite(Number(p)) ? { num: Number(p) } : { id: String(p) });
// a price sensor's unit → per kWh (EUR/MWh, as some market integrations give it)
export const priceFactor = unit => (/\/\s*MWh$/i.test(unit || '') ? 1e-3 : /\/\s*Wh$/i.test(unit || '') ? 1e3 : 1);
// a power sensor's unit → kW
export const powerFactor = unit => (/^MW$/.test(unit || '') ? 1e3 : /^kW$/i.test(unit || '') ? 1 : 1e-3);

const ts = row => (typeof row.start === 'number' ? row.start : Date.parse(row.start));
// a meter's statistics → { time: kWh }: its change, or (mean) a power sensor's average over that time. Empty steps are left
// out, and so are jumps no charger makes (a meter replaced or restored): over 300 kW
export function kwhBy(rows, len, { mean = false, factor = 1 } = {}) {
  const out = {};
  for (const r of rows || []) {
    const v = (mean ? (r.mean || 0) * len / HOUR : r.change || 0) * factor;
    if (v > 1e-6 && v <= 300 * len / HOUR) out[ts(r)] = v;
  }
  return out;
}
export const meanBy = (rows, factor = 1) => { const out = {}; for (const r of rows || []) if (r.mean != null && isFinite(r.mean)) out[ts(r)] = r.mean * factor; return out; };
// cost statistics over what came in: each hour's price; an hour with nothing from the grid (solar) keeps the last one
export function ratioBy(cost, energy, hours) {
  const c = {}, e = {}, out = {};
  for (const rows of cost) for (const r of rows || []) c[ts(r)] = (c[ts(r)] || 0) + (r.change || 0);
  for (const rows of energy) for (const r of rows || []) e[ts(r)] = (e[ts(r)] || 0) + (r.change || 0);
  let last = null;
  for (const t of [...new Set([...Object.keys(c), ...Object.keys(e), ...hours])].map(Number).sort((a, b) => a - b)) {
    if (e[t] >= 0.02 && c[t] != null) last = c[t] / e[t];
    if (last != null) out[t] = last;
  }
  return out;
}

// hours and 5-minute steps → one list [time, length, kWh], oldest first: an hour is its 5-minute steps where they are known
export function joinRows(hours, five) {
  const h5 = new Set(Object.keys(five).map(t => Math.floor(t / HOUR) * HOUR));
  return [...Object.entries(hours).filter(([t]) => !h5.has(Number(t))).map(([t, k]) => [Number(t), HOUR, k]), ...Object.entries(five).map(([t, k]) => [Number(t), MIN5, k])].sort((a, b) => a[0] - b[0]);
}

const add = (o, [t, , k], priceAt) => { o.kwh += k; const p = priceAt?.(Math.floor(t / HOUR) * HOUR); if (p != null && isFinite(p)) o.cost = (o.cost ?? 0) + k * p; };
// what was charged from s until e: { kwh, cost } (cost null with no price)
export function sumRows(rows, s, e, priceAt) {
  const o = { kwh: 0, cost: null };
  for (const r of rows) if (r[0] >= s && r[0] < e) add(o, r, priceAt);
  return o;
}
// The charges, oldest first: steps that average 100 W or more (a charger's own few watts are not a charge), with an hour or
// less between them; one under 0.2 kWh is left out. { s, e, kwh, cost, exact }: exact: known by 5 minutes, not by the hour
export function findCharges(rows, priceAt, { min = 0.1, gap = HOUR, least = 0.2 } = {}) {
  const out = []; let cur = null;
  for (const r of rows) {
    const [t, len, k] = r; if (k / (len / HOUR) < min) continue;
    if (!cur || t - cur.e > gap) out.push(cur = { s: t, e: t + len, kwh: 0, cost: null, exact: true });
    cur.e = t + len; if (len !== MIN5) cur.exact = false;
    add(cur, r, priceAt);
  }
  return out.filter(c => c.kwh >= least);
}

// The last n months (each from `day`, 1–31) or years, newest first: { s, e } in ms
export function monthsBack(now, day, n) {
  const out = []; let s = monthStart(new Date(now), day);
  const next = monthStart(new Date(s.getFullYear(), s.getMonth() + 2, 0, 23, 59), day);
  let e = +next;
  for (let i = 0; i < n; i++) { out.push({ s: +s, e }); e = +s; s = monthStart(new Date(+s - 1), day); }
  return out;
}
export const yearsBack = (now, n) => { const y = new Date(now).getFullYear(); return Array.from({ length: n }, (_, i) => ({ s: +new Date(y - i, 0, 1), e: +new Date(y - i + 1, 0, 1) })); };
