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
    return { ...H, mode: 'fill',
      gridIn: pick('gridIn', 'grid_import'), gridIns: pick('gridIns', 'grid_import'), gridOut: pick('gridOut', 'grid_export'), gridOuts: pick('gridOuts', 'grid_export'),
      solar: pick('solar', 'solar_energy'), solarRates: pick('solarRates', 'solar_power'), gridRate: pick('gridRate', 'grid_power'),
      batIn: pick('batIn', 'battery_energy_in'), batOut: pick('batOut', 'battery_energy_out'), batRates: pick('batRates', 'battery_power'),
      // a price picked in the card: the import × that price, in place of HA's cost statistics
      costIn: ownPrice ? [] : H.costIn, costOut: ownPrice ? [] : H.costOut, price: ownPrice ? O.price : null, priced: ownPrice || H.priced,
      gas: pick('gas', 'gas_meter'), water: pick('water', 'water_meter') };
  }
  if (mode === 'own') {
    const gi = uniq(arr(opts.grid_import)), go = uniq(arr(opts.grid_export)), price = opts.price ?? null;
    return {
      mode: 'own', gridIn: gi[0] || null, gridOut: go[0] || null, gridIns: gi, gridOuts: go,
      solar: uniq(arr(opts.solar_energy)), solarRates: uniq(arr(opts.solar_power)), gridRate: opts.grid_power || null,
      batIn: uniq(arr(opts.battery_energy_in)), batOut: uniq(arr(opts.battery_energy_out)), batRates: uniq(arr(opts.battery_power)),
      costIn: [], costOut: [], price: price === '' ? null : price, priced: price != null && price !== '',
      gas: uniq(arr(opts.gas_meter)).map(stat => ({ stat, cost: null })), water: uniq(arr(opts.water_meter)).map(stat => ({ stat, cost: null })),
      forecasts: [], devices: null,
    };
  }
  const P = prefs?.energy_sources || [], G = P.filter(x => x.type === 'grid'), sol = P.filter(x => x.type === 'solar'), bat = P.filter(x => x.type === 'battery');
  const cs = info?.cost_sensors || {};
  const fFrom = G.flatMap(g => flows(g, 'from')).filter(f => f.stat_energy_from), fTo = G.flatMap(g => flows(g, 'to')).filter(f => f.stat_energy_to);
  const gi = uniq(fFrom.map(f => f.stat_energy_from)), go = uniq(fTo.map(f => f.stat_energy_to));
  const rate = s => s?.stat_rate || arr(s?.power)[0]?.stat_rate || null;
  const meter = type => P.filter(x => x.type === type && x.stat_energy_from).map(x => ({ stat: x.stat_energy_from, cost: x.stat_cost || cs[x.stat_energy_from] || null }));
  return {
    mode: 'ha',
    gridIn: gi[0] || fallback.gridIn || null, gridOut: go[0] || fallback.gridOut || null,
    gridIns: gi.length ? gi : uniq([fallback.gridIn]), gridOuts: go.length ? go : uniq([fallback.gridOut]),
    solar: (s => s.length ? s : uniq(arr(fallback.solar)))(uniq(sol.map(s => s.stat_energy_from))),
    solarRates: uniq(sol.map(rate)), gridRate: rate(G[0]),
    batIn: uniq(bat.map(b => b.stat_energy_to)), batOut: uniq(bat.map(b => b.stat_energy_from)), batRates: uniq(bat.map(rate)),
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
