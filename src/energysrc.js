// Home Assistant's Energy settings (energy/get_prefs) + the card's Energy options → the meters the Energy tab reads,
// and the numbers worked out from them (pure, unit-tested; src/panels/energy.js uses it)
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const uniq = a => [...new Set(a.filter(Boolean))];
const clamp01 = v => Math.max(0, Math.min(1, v));

// Where the Energy tab's data comes from: 'ha' (Home Assistant's Energy settings), 'own' (only the sensors picked in the
// card: the editor's switch off) or 'fill' (switch not set, some sensors named: Home Assistant's Energy settings, each
// sensor picked in the card used in place of HA's; as dashboards worked before the switch).
// Current, Meters to leave out and Battery level are not sensors of their own: HA's Energy settings can't hold them.
export const OWN_KEYS = ['grid_power', 'grid_import', 'grid_export', 'price', 'solar_power', 'solar_energy', 'battery_power', 'battery_energy_in', 'battery_energy_out', 'consumers', 'gas_meter', 'water_meter'];
export const energyOwnPicked = o => OWN_KEYS.some(k => arr(o?.[k]).filter(x => x !== '' && x != null).length);
export const energyMode = (o = {}) => {
  o = o || {};
  // switched off with no sensor picked: nothing to read, so Home Assistant's Energy settings (hiding the Energy tab is its
  // own switch); the editor shows it on again the next time it opens
  if (o.energy_settings === true || !energyOwnPicked(o)) return 'ha';
  return o.energy_settings === false ? 'own' : 'fill';
};

// what the Energy tab shows (`show`: one switch each, stored only when off); `solar_forecast: false` is the older way to hide
// the forecast
export const SHOW_KEYS = ['flow', 'chart', 'battery', 'cost', 'gauges', 'compare', 'gas_water', 'low_carbon', 'forecast', 'devices', 'device_cost'];
export const energyShow = (o = {}) => {
  const s = o?.show && typeof o.show === 'object' ? o.show : {};
  const r = Object.fromEntries(SHOW_KEYS.map(k => [k, s[k] !== false]));
  if (o?.solar_forecast === false) r.forecast = false;
  return r;
};

// a grid source's flows, in Home Assistant's older form (flow_from / flow_to lists, one per tariff) and its newer one
// (the meters on the source itself)
const flows = (g, k) => [...(g?.[k === 'from' ? 'stat_energy_from' : 'stat_energy_to'] ? [g] : []), ...arr(g?.[k === 'from' ? 'flow_from' : 'flow_to'])];
// a source's power sensors (stat_rate; Home Assistant makes one, + in / − out, when two sensors or an inverted one are set)
const ratesOf = s => (s?.stat_rate ? [s.stat_rate] : arr(s?.power).map(x => x?.stat_rate).filter(Boolean));
// the power sensors to draw a kind of source from: only when every source of it has one, else its energy meters are read
const allRates = list => (list.length && list.every(s => ratesOf(s).length) ? uniq(list.flatMap(ratesOf)) : []);
const hasPrice = f => !!(f?.stat_cost || f?.stat_compensation || f?.entity_energy_price || f?.number_energy_price != null && f?.number_energy_price !== ''
  || f?.entity_energy_price_export || f?.number_energy_price_export != null && f?.number_energy_price_export !== '');

// grid in / out energy meters, every solar energy meter (all of HA's solar sources, as its Energy dashboard sums them),
// every solar power sensor (stat_rate), batteries, the cost statistics, gas, water and the solar forecasts linked to the
// solar sources. `info` is energy/info (the cost statistics HA makes for a price). 'own': only the card's own sensors.
export const energySources = (prefs, opts = {}, fallback = {}, info = null) => {
  opts = opts || {};
  const mode = energyMode(opts);
  if (mode === 'fill') { // Home Assistant's, with each sensor picked in the card in its place
    const H = energySources(prefs, { ...opts, energy_settings: true }, fallback, info), O = energySources(null, { ...opts, energy_settings: false });
    const pick = (k, ...keys) => (keys.some(x => arr(opts[x]).filter(Boolean).length) ? O[k] : H[k]);
    const ownPrice = O.priced;
    // today's chart: a power sensor picked in the card, else (only an energy meter picked) that meter, else Home Assistant's
    const has = (...keys) => keys.some(k => arr(opts[k]).filter(Boolean).length);
    const draw = (k, power, ...energy) => (has(power) ? O.chart[k] : has(...energy) ? [] : H.chart[k]);
    return { ...H, mode: 'fill',
      gridIn: pick('gridIn', 'grid_import'), gridIns: pick('gridIns', 'grid_import'), gridOut: pick('gridOut', 'grid_export'), gridOuts: pick('gridOuts', 'grid_export'),
      solar: pick('solar', 'solar_energy'), solarRates: pick('solarRates', 'solar_power'), gridRate: pick('gridRate', 'grid_power'),
      batIn: pick('batIn', 'battery_energy_in'), batOut: pick('batOut', 'battery_energy_out'), batRates: pick('batRates', 'battery_power'),
      // a price picked in the card: the import × that price, in place of HA's cost statistics
      costIn: ownPrice ? [] : H.costIn, costOut: ownPrice ? [] : H.costOut, price: ownPrice ? O.price : null, priced: ownPrice || H.priced,
      gas: pick('gas', 'gas_meter'), water: pick('water', 'water_meter'),
      chart: { grid: draw('grid', 'grid_power', 'grid_import', 'grid_export'), solar: draw('solar', 'solar_power', 'solar_energy'), bat: draw('bat', 'battery_power', 'battery_energy_in', 'battery_energy_out') } };
  }
  if (mode === 'own') {
    const gi = uniq(arr(opts.grid_import)), go = uniq(arr(opts.grid_export)), price = opts.price ?? null;
    const so = uniq(arr(opts.solar_energy)), sw = uniq(arr(opts.solar_power)), bi = uniq(arr(opts.battery_energy_in)), bo = uniq(arr(opts.battery_energy_out)), bw = uniq(arr(opts.battery_power));
    return {
      mode: 'own', gridIn: gi[0] || null, gridOut: go[0] || null, gridIns: gi, gridOuts: go,
      solar: so, solarRates: sw, gridRate: opts.grid_power || null,
      batIn: bi, batOut: bo, batRates: bw,
      chart: { grid: uniq([opts.grid_power]), solar: sw.length >= so.length ? sw : [], bat: bw.length >= Math.max(bi.length, bo.length) ? bw : [] }, // fewer than the meters: one is missing
      costIn: [], costOut: [], price: price === '' ? null : price, priced: price != null && price !== '',
      gas: uniq(arr(opts.gas_meter)).map(stat => ({ stat, cost: null })), water: uniq(arr(opts.water_meter)).map(stat => ({ stat, cost: null })),
      forecasts: [], devices: null,
    };
  }
  const P = prefs?.energy_sources || [], G = P.filter(x => x.type === 'grid'), sol = P.filter(x => x.type === 'solar'), bat = P.filter(x => x.type === 'battery');
  const cs = info?.cost_sensors || {};
  const fFrom = G.flatMap(g => flows(g, 'from')).filter(f => f.stat_energy_from), fTo = G.flatMap(g => flows(g, 'to')).filter(f => f.stat_energy_to);
  const gi = uniq(fFrom.map(f => f.stat_energy_from)), go = uniq(fTo.map(f => f.stat_energy_to));
  const rate = s => ratesOf(s)[0] || null;
  const meter = type => P.filter(x => x.type === type && x.stat_energy_from).map(x => ({ stat: x.stat_energy_from, cost: x.stat_cost || cs[x.stat_energy_from] || null }));
  return {
    mode: 'ha',
    gridIn: gi[0] || fallback.gridIn || null, gridOut: go[0] || fallback.gridOut || null,
    gridIns: gi.length ? gi : uniq([fallback.gridIn]), gridOuts: go.length ? go : uniq([fallback.gridOut]),
    solar: (s => s.length ? s : uniq(arr(fallback.solar)))(uniq(sol.map(s => s.stat_energy_from))),
    solarRates: uniq(sol.map(rate)), gridRate: rate(G[0]),
    batIn: uniq(bat.map(b => b.stat_energy_to)), batOut: uniq(bat.map(b => b.stat_energy_from)), batRates: uniq(bat.map(rate)),
    chart: { grid: allRates(G), solar: allRates(sol), bat: allRates(bat) }, // today's power chart: what it is drawn from
    // cost of what came from the grid, and what the export paid: a cost statistic of its own, or the one HA keeps for a price
    costIn: uniq(fFrom.map(f => f.stat_cost || cs[f.stat_energy_from])), costOut: uniq(fTo.map(f => f.stat_compensation || cs[f.stat_energy_to])),
    price: null, priced: fFrom.some(hasPrice) || fTo.some(hasPrice),
    gas: meter('gas'), water: meter('water'),
    forecasts: uniq(sol.flatMap(s => arr(s.config_entry_solar_forecast))),
    devices: prefs?.device_consumption || null,
  };
};

// several series of the same length → one, added up per step; a step stays null only when every series is null there
export const sumSeries = list => {
  if (!list.length) return [];
  return list[0].map((_, i) => { let v = null; for (const a of list) if (a[i] != null) v = (v ?? 0) + a[i]; return v; });
};

// ---- today's power chart: the day's 5-minute statistics → W per step ----
export const STEPS = 288; // 5-minute steps in a day
// Home Assistant was off, or a meter was away: what was counted meanwhile arrives in one step when it is back, which would
// draw as a peak. That energy is spread evenly over the time it was missing (its total stays the same).
// meters: kWh per step, one list per energy meter (null: no row); `last`: the last step Home Assistant has compiled.
//  1. a meter without rows (it was unavailable): over the steps without one;
//  2. every meter at 0 at once (a home always uses something, so nothing was read), then together far more than in the
//     next step: over that time. Not known yet what comes next: compared with the step before. As much as next: a power cut.
const LATE = 3; // steps (15 min) a meter may come back after the first one
export const fillGaps = (meters, last) => {
  const M = meters.map(a => a.slice()), on = v => v > 0;
  const spread = (a, from, at) => { const n = at - from + 1, v = a[at]; if (!inMeter(v, n / 12)) return; for (let j = from; j <= at; j++) a[j] = v / n; };
  for (const a of M) {
    let seen = -1; // its last step with a row
    for (let i = 0; i <= last; i++) { if (a[i] == null) continue; if (seen >= 0 && i - seen > 1 && on(a[i])) spread(a, seen + 1, i); seen = i; }
  }
  const quiet = i => M.every(a => !on(a[i]));
  for (let i = 1; i <= last; i++) {
    if (!quiet(i)) continue;
    const from = i; while (i <= last && quiet(i)) i++;
    if (i > last) break;
    // each meter's first count after it
    const back = M.map(a => { for (let j = i; j <= Math.min(last, i + LATE); j++) if (on(a[j])) return j; return -1; });
    const sum = f => back.reduce((t, at, m) => t + (at < 0 ? 0 : Math.max(0, f(M[m], at) || 0)), 0);
    const nextKnown = Math.max(...back) < last;
    const lump = sum((a, at) => (inMeter(a[at], (at - from + 1) / 12) ? a[at] : 0)), usual = sum((a, at) => a[nextKnown ? at + 1 : from - 1]);
    if (lump > 1.5 * usual && (nextKnown || usual > 0)) back.forEach((at, m) => { if (at >= 0) spread(M[m], from, at); });
  }
  return M.map(a => a.map(v => (v == null ? null : inMeter(v, 1 / 12) ? v : 0))); // more than a meter can count: it started over
};
// the day's rows (each: start, change in kWh for a meter, mean in W for a power sensor) → { grid (+ in, − out), solar, bo, bi }.
// Drawn from the power sensors (S.chart); a step without their reading, or a source without one, from the energy meters.
export const dayPower = (rows, S, day0, nowI) => {
  const B = STEPS, none = () => new Array(B).fill(null);
  let last = -1; // the last step compiled, of any of them
  const read = (id, k) => {
    const a = none();
    for (const row of rows?.[id] || []) {
      const i = Math.floor(((typeof row.start === 'number' ? row.start : Date.parse(row.start)) - day0) / 3e5);
      if (i < 0 || i >= B || row[k] == null) continue;
      a[i] = k === 'change' ? Math.max(0, row[k]) : row[k]; if (i <= nowI) last = Math.max(last, i);
    }
    return a;
  };
  const W = Object.fromEntries(Object.entries(S.chart || {}).map(([k, ids]) => [k, ids.map(id => read(id, 'mean'))]));
  const ids = uniq([...S.gridIns, ...S.gridOuts, ...S.solar, ...S.batIn, ...S.batOut]), raw = ids.map(id => read(id, 'change'));
  const meter = {};
  fillGaps(raw, last).forEach((a, m) => {
    let own = -1; for (let i = 0; i <= last; i++) if (raw[m][i] != null) own = i;
    // W; no row inside the day = nothing counted; not compiled yet = as the last one
    meter[ids[m]] = a.map((v, i) => (own < 0 || i > last ? null : i > own ? a[own] : v ?? 0)).map(v => (v == null ? null : v * 12000));
  });
  const many = list => (list.length ? sumSeries(list.map(id => meter[id])) : none());
  // the power sensors added up, each through `f`; a step where one has no reading stays null
  const watts = (list, f = v => v) => none().map((_, i) => (list?.length && i <= last && list.every(a => a[i] != null) ? list.reduce((t, a) => t + f(a[i]), 0) : null));
  const plus = v => Math.max(0, v), minus = v => Math.max(0, -v);
  // a sensor that never goes below 0 though the meter for that way counted: it reads one way only, so the meters are used
  const oneWay = (list, back) => { let kwh = 0; for (let i = 0; i <= last; i++) if (list.every(a => a[i] != null)) { if (list.some(a => a[i] < 0)) return false; kwh += (back[i] || 0) / 12000; } return kwh > 0.2; };
  const gi = many(S.gridIns), go = many(S.gridOuts), so = many(S.solar), bo = many(S.batOut), bi = many(S.batIn);
  const gW = W.grid?.length && !oneWay(W.grid, go) ? W.grid : [], bW = W.bat?.length && !oneWay(W.bat, bi) ? W.bat : [];
  const net = gi.map((v, i) => (v == null || (S.gridOuts.length && go[i] == null) ? null : v - (go[i] || 0)));
  const or = (a, b) => a.map((v, i) => v ?? b[i]);
  // steps not compiled yet hold the last one
  const hold = a => a.map((v, i) => (i > last && i <= nowI && last >= 0 ? a[last] : v));
  const zero = a => a.map(v => v ?? 0);
  return { grid: hold(or(watts(gW), net)), solar: zero(hold(or(watts(W.solar, plus), so))), bo: zero(hold(or(watts(bW, plus), bo))), bi: zero(hold(or(watts(bW, minus), bi))) };
};
// a power sensor's unit → how many W one of it is
export const wattsPer = unit => ({ kW: 1e3, MW: 1e6, mW: 1e-3 }[unit] || 1);

// the power chart's hidden legend items, as kept on this device ("home,export") → a Set of the known keys
export const SPK_KEYS = ['solar', 'battery', 'import', 'export', 'home'];
export const spkHideRead = s => new Set(String(s || '').split(',').filter(k => SPK_KEYS.includes(k)));
export const spkHideWrite = set => SPK_KEYS.filter(k => set.has(k)).join(',') || null;

// one step of today's power chart (W): net grid g (+ import, − export), solar sol, battery bo (out) / bi (in) →
// above zero solar used at home (S), battery out (B), grid import (I); below zero battery charging (C) and export (X);
// home = what the home used. Spare solar goes into the battery first, then out to the grid.
export const powerSplit = (g, sol, bo = 0, bi = 0) => {
  sol = Math.max(0, sol || 0); bo = Math.max(0, bo || 0); bi = Math.max(0, bi || 0);
  const X = Math.max(0, -g), I = Math.max(0, g);
  return { S: Math.max(0, sol - X - bi), B: bo, I, C: bi, X, home: Math.max(0, g + sol + bo - bi) };
};

// devices that Home Assistant marks as inside another (included_in_stat: a fridge on a metered kitchen circuit): each
// parent followed by its own, indented (depth), biggest first. `roots` are the ones that add up to the home's use.
// d: [{ id, parent, t }]; a parent that is not in the list (or a loop) makes a device a root.
export const nestDevices = devs => {
  const ids = new Set(devs.map(d => d.id)), kids = {};
  const par = d => (d.parent && d.parent !== d.id && ids.has(d.parent) ? d.parent : null);
  // a loop (a inside b inside a): the first one met is a root
  const parentOf = {}; for (const d of devs) parentOf[d.id] = par(d);
  const cyclic = id => { const seen = new Set([id]); let p = parentOf[id]; while (p) { if (seen.has(p)) return true; seen.add(p); p = parentOf[p]; } return false; };
  for (const d of devs) if (parentOf[d.id] && cyclic(d.id)) parentOf[d.id] = null;
  for (const d of devs) if (parentOf[d.id]) (kids[parentOf[d.id]] ||= []).push(d);
  const by = (a, b) => b.t - a.t, out = [];
  const walk = (d, depth) => { out.push({ ...d, depth, root: parentOf[d.id] || null }); for (const k of (kids[d.id] || []).sort(by)) walk(k, depth + 1); };
  const roots = devs.filter(d => !parentOf[d.id]).sort(by);
  for (const r of roots) walk(r, 0);
  return { list: out, roots: roots.map(r => r.id), parentOf };
};
// the most a home's own meters (grid, solar, battery) can really count in a row of `hrs` hours (kWh): more is a meter starting
// over, whose whole reading arrives at once. 100 kWh an hour is more than any home's connection carries (3 × 63 A: 43, 200 A in
// the US: 48), so a car charger, a heat pump and an oven together still count.
export const meterMax = hrs => 100 * hrs;
export const inMeter = (v, hrs) => v > 0 && v <= meterMax(hrs);
// the most a device can really have used in a row of `hrs` hours (kWh): more is its meter starting over, not use. Up to 5 kWh an
// hour always counts; above that (a car charger, a big heater) only up to what the whole home used then (`home`, with a margin
// as meters report at different moments), or 25 an hour when the home's use is not known. `own` = the limit set for the device,
// which wins.
export const devLimit = (own, hrs, home) => own ? own * hrs : Math.max(5 * hrs, home > 0 ? Math.min(meterMax(hrs), home * 1.1 + 0.5 * hrs) : 25 * hrs);

// a device's own part in a stack (chart): its use less what its picked sub-devices show on their own
export const ownPart = (v, kidsShown) => Math.max(0, v - kidsShown.reduce((a, b) => a + b, 0));

// the self-sufficiency gauges for a period (kWh): the share of the home's use not from the grid, the share of solar not
// exported; null when it can't be said (no use, no solar)
export const gauges = ({ used, gi, go, so }) => ({
  self: used > 0.005 ? Math.round(clamp01((used - gi) / used) * 100) : null,
  solar: so > 0.005 ? Math.round(clamp01((so - go) / so) * 100) : null,
});

// the low-carbon share (Electricity Maps): each hour's grid import × (100 − that hour's fossil %), plus everything the home
// used that did not come from the grid (solar, battery). gi / fossil: per hour (fossil null: not known that hour, the
// period's average is used). Returns { low (kWh), pct } or null without any fossil reading.
export const lowCarbon = (gi, fossil, used) => {
  const known = fossil.filter(v => v != null);
  if (!known.length || !(used > 0.005)) return null;
  const avg = known.reduce((a, b) => a + b, 0) / known.length;
  let low = 0, grid = 0;
  for (let i = 0; i < gi.length; i++) { const v = gi[i] || 0; grid += v; low += v * (1 - clamp01((fossil[i] ?? avg) / 100)); }
  low += Math.max(0, used - grid);
  return { low, pct: Math.round(clamp01(low / used) * 100) };
};

// Compare with the previous period: the steps up to `upto` (a period still going is compared on the same days only)
export const compareSum = (cur, prev, upto = cur.length - 1) => {
  let c = 0, p = 0;
  for (let i = 0; i <= upto && i < cur.length; i++) { c += cur[i] || 0; p += prev[i] || 0; }
  return { cur: c, prev: p, pct: p > 0.005 ? Math.round((c - p) / p * 100) : null };
};

// the solar forecasts linked in HA's Energy settings (energy/solar_forecast: { entry: { wh_hours: { iso: Wh } } }), added
// up → today and tomorrow (kWh), what is still to come today, and today's peak hour; null with none
export const forecastSum = (fc, entries, now = new Date()) => {
  const hrs = {};
  for (const id of entries || []) for (const [k, wh] of Object.entries(fc?.[id]?.wh_hours || {})) { const t = Date.parse(k); if (isFinite(t) && isFinite(wh)) hrs[t] = (hrs[t] || 0) + Number(wh); }
  const ts = Object.keys(hrs).map(Number);
  if (!ts.length) return null;
  const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), d1 = new Date(+d0 + 864e5), d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2);
  let today = 0, tomorrow = 0, rest = 0, peak = null;
  for (const t of ts) {
    const wh = hrs[t];
    if (t >= +d0 && t < +d1) { today += wh; if (t + 3600e3 > +now) rest += t >= +now ? wh : wh * (t + 3600e3 - now) / 3600e3; if (peak == null || wh > hrs[peak]) peak = t; }
    else if (t >= +d1 && t < +d2) tomorrow += wh;
  }
  return { today: today / 1000, tomorrow: tomorrow / 1000, remaining: rest / 1000, peak: peak == null || !hrs[peak] ? null : new Date(peak) };
};

// a period's grid cost from a price (own sensors): each hour's import × that hour's price (its statistics' mean); hours
// without one use `now` (the price sensor's state, or a fixed number)
// Month's start: the given day (1–31) of this month, or of last month while that day is still ahead; a month shorter
// than the day starts on its last day (31 → 30 Apr, 28 / 29 Feb)
export const monthStart = (now, day = 1) => {
  const d = Math.min(31, Math.max(1, Math.round(Number(day)) || 1)), at = (y, m) => new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));
  const c = at(now.getFullYear(), now.getMonth());
  return c > now ? at(now.getFullYear(), now.getMonth() - 1) : c;
};
export const costFromPrice = (giByHour, priceByHour, now) => {
  let c = 0, any = false;
  for (const [h, kwh] of Object.entries(giByHour)) { const p = priceByHour[h] ?? now; if (p == null || !isFinite(p)) continue; c += kwh * p; any = true; }
  return any ? c : null;
};

// the battery's charge level: the battery_level picked, else a battery sensor (%) on the device of one of the battery's
// meters or power sensors. hass: { states, entities }
export const findBatteryLevel = (hass, ids) => {
  const E = hass?.entities || {}, S = hass?.states || {};
  for (const id of ids || []) {
    const dev = E[id]?.device_id; if (!dev) continue;
    const hit = Object.keys(E).find(x => E[x].device_id === dev && x.startsWith('sensor.') && S[x]?.attributes?.device_class === 'battery');
    if (hit) return hit;
  }
  return null;
};
