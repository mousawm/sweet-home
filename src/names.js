// Sweet Home — names given on this dashboard: one per entity, shown on every card and in every place that renames it
// (the pencil sheets and room popups in edit mode, the card editor's name fields and its Names list). Pure, unit-tested.
// They are kept in `names` (the card's, or a room's). A row of a panel can also be written as {entity, name}: that name
// counts the same way, and moves to `names` once it is changed.
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const OLD_KEYS = ['light_names', 'lightNames', 'motion_names', 'motionNames']; // a room's older lists
const holders = cfg => [cfg, ...arr(cfg?.house?.rooms)].filter(isObj);
const listed = cfg => holders(cfg).flatMap(h => (isObj(h.names) ? Object.entries(h.names) : [])).filter(([, v]) => v);

// every row that can carry a name of its own: [entity, row]
export function nameRows(cfg) {
  const P = isObj(cfg?.panels) ? cfg.panels : {}, H = isObj(cfg?.house) ? cfg.house : {}, p = k => (isObj(P[k]) ? P[k] : {});
  const S = p('security'), M = p('media'), W = p('water'), I = p('irrigation'), N = p('energy'), C = p('calendar');
  const rows = [S.locks, S.entrances, S.doors, S.cameras, M.player, M.buttons, M.limit_selects, ...arr(M.screen_time).map(x => x?.limit_selects),
    W.pumps, W.entities, I.zones, I.valves, N.devices, N.consumers, N.extra, p('tv_light').selects, C.entities, C.todo, cfg?.modes,
    ...Object.values(isObj(cfg?.people) ? cfg.people : {}).map(x => x?.buttons), H.door_info,
    ...arr(H.rooms).flatMap(r => ['lights', 'motion', 'doors', 'locks', 'plugs', 'entities'].map(k => r?.[k]))].flatMap(arr).map(x => [x?.entity || x?.id, x]);
  const devices = [p('devices').entities, cfg?.devices].flatMap(arr).map(x => [x?.battery, x]); // a device is named on its battery sensor
  return [...rows, ...devices, [S.gate?.relay, S.gate]].filter(([id, x]) => isObj(x) && typeof id === 'string');
}

// { entity: name } for this dashboard
export function dashNames(cfg) {
  const out = {};
  for (const [id, x] of nameRows(cfg)) if (x.name && !out[id]) out[id] = String(x.name);
  for (const k of ['motionNames', 'motion_names', 'lightNames', 'light_names']) for (const r of arr(cfg?.house?.rooms)) if (isObj(r?.[k])) for (const [id, v] of Object.entries(r[k])) if (v) out[id] = String(v);
  for (const [id, v] of listed(cfg).reverse()) out[id] = String(v); // the card's own `names` last: they win
  return out;
}

// gives an entity its name (empty: back to its own) in `cfg`, changed in place, and takes it off everywhere else it was
// written. Kept in `room` when given, else where it already was, else in the card's `names`.
export function setDashName(cfg, id, name, room) {
  const v = String(name ?? '').trim(), H = holders(cfg);
  const home = room || H.find(h => ['names', ...OLD_KEYS].some(k => h[k]?.[id] != null)) || cfg;
  for (const h of H) for (const k of ['names', ...OLD_KEYS]) if (h[k]?.[id] != null) { delete h[k][id]; if (!Object.keys(h[k]).length) delete h[k]; }
  for (const [x, row] of nameRows(cfg)) if (x === id) delete row.name;
  if (v) (home.names ||= {})[id] = v;
}

// a config where an entity has both a name in `names` and another on a row (renamed with the pencil, before the two were
// one): the row's is dropped, so every card shows the same. Returns the same object when there is nothing to drop.
export function oneName(cfg) {
  const has = new Set(listed(cfg).map(([id]) => id)); if (!has.size) return cfg;
  const clash = c => nameRows(c).filter(([id, x]) => x.name && has.has(id));
  const old = c => arr(c.house?.rooms).filter(isObj).flatMap(r => OLD_KEYS.filter(k => isObj(r[k])).flatMap(k => Object.keys(r[k]).filter(id => has.has(id)).map(id => [r, k, id])));
  if (!clash(cfg).length && !old(cfg).length) return cfg;
  const c = JSON.parse(JSON.stringify(cfg));
  for (const [, x] of clash(c)) delete x.name;
  for (const [r, k, id] of old(c)) { delete r[k][id]; if (!Object.keys(r[k]).length) delete r[k]; }
  return c;
}
