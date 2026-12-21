// Home Assistant's Energy settings (energy/get_prefs) + the card's Energy options → the meters the Energy tab reads
// (pure, unit-tested; src/panels/energy.js uses it)
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const uniq = a => [...new Set(a.filter(Boolean))];

// grid in / out energy meters, every solar energy meter (all of HA's solar sources, as its Energy dashboard sums them;
// or the card's own `solar_energy`, which wins) and every solar power sensor (stat_rate)
export const energySources = (prefs, opts = {}, fallback = {}) => {
  const P = prefs?.energy_sources || [], g = P.find(x => x.type === 'grid'), sol = P.filter(x => x.type === 'solar');
  const own = uniq(arr(opts.solar_energy));
  return {
    gridIn: g?.stat_energy_from || g?.flow_from?.[0]?.stat_energy_from || fallback.gridIn || null,
    gridOut: g?.stat_energy_to || g?.flow_to?.[0]?.stat_energy_to || fallback.gridOut || null,
    solar: own.length ? own : (s => s.length ? s : uniq(arr(fallback.solar)))(uniq(sol.map(s => s.stat_energy_from))),
    solarRates: uniq(sol.map(s => s.stat_rate)),
  };
};

// several series of the same length → one, added up per step; a step stays null only when every series is null there
export const sumSeries = list => {
  if (!list.length) return [];
  return list[0].map((_, i) => { let v = null; for (const a of list) if (a[i] != null) v = (v ?? 0) + a[i]; return v; });
};

// the power chart's hidden legend items, as kept on this device ("home,export") → a Set of the known keys
export const SPK_KEYS = ['solar', 'import', 'export', 'home'];
export const spkHideRead = s => new Set(String(s || '').split(',').filter(k => SPK_KEYS.includes(k)));
export const spkHideWrite = set => SPK_KEYS.filter(k => set.has(k)).join(',') || null;
