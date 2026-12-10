// Home Assistant Repairs (Settings → System → Repairs) for the entities the card uses: pure, unit-tested.
// A card runs in the browser and Home Assistant gives the browser no way to raise a repair, so this goes through
// Spook's `repairs.create` / `repairs.remove` actions (panels/system.js calls them). Spook stores each issue with
// a `user_` prefix: "sweet_home_light__desk" comes back from repairs/list_issues as "user_sweet_home_light__desk".

// the domains an entity ID can have (a string like "file.glb" or "notify.mobile_app_x", a notify action, is not one)
const DOMAINS = new Set(['ai_task', 'air_quality', 'alarm_control_panel', 'assist_satellite', 'automation', 'binary_sensor', 'button', 'calendar',
  'camera', 'climate', 'counter', 'cover', 'date', 'datetime', 'device_tracker', 'event', 'fan', 'group', 'humidifier', 'image', 'input_boolean',
  'input_button', 'input_datetime', 'input_number', 'input_select', 'input_text', 'lawn_mower', 'light', 'lock', 'media_player', 'number',
  'person', 'remote', 'scene', 'schedule', 'script', 'select', 'sensor', 'siren', 'sun', 'switch', 'text', 'time', 'timer', 'todo', 'update',
  'vacuum', 'valve', 'water_heater', 'weather', 'zone']);
const ENT = /^([a-z][a-z0-9_]*)\.([a-z0-9_]+)$/;
export const isEntityId = s => { const m = typeof s === 'string' && ENT.exec(s); return !!m && DOMAINS.has(m[1]); };
// settings that name entities without the card showing them: lists of things to leave out or hide, names given on this
// dashboard (`names`, `light_names`… a name kept for an entity no longer on the card), how a light is drawn or placed
// (`light_fx`, `light_place`, `color_lights`, `simple_lights`: for the room's lights, listed or found in its area), and the
// order of rows / cards / tabs. An entity only named there is not reported.
const SKIP_KEY = /exclude|ignore|hidden|names$|^light_fx$|^lightfx$|^light_place$|^color_?lights$|^simple_?lights$|^order$|^room_order$|^card_order$|^tab_order$/i;
const PANEL_NAMES = { security: 'Security', climate: 'Climate', energy: 'Energy', car: 'Car', water: 'Water', irrigation: 'Irrigation',
  media: 'Media', music: 'Music', tv_light: 'TV light', media_server: 'Media Server', homelab: 'Home Lab', attention: 'Needs Attention', timeline: 'Online / offline timeline',
  zigbee: 'Zigbee', modes: 'Modes', calendar: 'Calendar & To-do', devices: 'Devices', people: 'People', kiosk: 'Kiosk mode', access: 'View only' };
const cap = s => String(s || '').replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

// every entity the card's config names, with where: Map entity_id → ['Room: Kitchen', 'Security', …] (in the order found).
// areas: Home Assistant's areas ({ area_id: { name } }), to name a room by its area.
export function configEntities(config, areas = {}) {
  const out = new Map();
  const add = (id, place) => { const l = out.get(id) || out.set(id, []).get(id); if (!l.includes(place)) l.push(place); };
  const walk = (v, place, depth) => {
    if (depth > 12 || v == null) return;
    if (typeof v === 'string') { if (isEntityId(v)) add(v, place); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, place, depth + 1); return; }
    if (typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      if (SKIP_KEY.test(k)) continue;
      if (isEntityId(k)) add(k, place); // { light.desk: strip }, { sensor.phone_battery: 20 }
      walk(x, place, depth + 1);
    }
  };
  const C = config || {};
  for (const [k, v] of Object.entries(C)) {
    if (SKIP_KEY.test(k)) continue;
    if (k === 'house' && v && typeof v === 'object') {
      for (const [hk, hv] of Object.entries(v)) {
        if (SKIP_KEY.test(hk)) continue;
        if (hk === 'rooms' && Array.isArray(hv)) {
          hv.forEach((r, i) => walk(r, `Room: ${r?.name || areas[r?.area]?.name || cap(r?.area) || `#${i + 1}`}`, 1));
        } else walk(hv, hk === 'doors' ? 'Doors' : hk === 'windows' ? 'Windows' : hk === 'lock_badges' || hk === 'badges' ? 'Badges' : `House: ${cap(hk)}`, 1);
      }
    } else if (k === 'panels' && v && typeof v === 'object') {
      for (const [pk, pv] of Object.entries(v)) if (!SKIP_KEY.test(pk)) walk(pv, PANEL_NAMES[pk] || cap(pk), 1);
    } else walk(v, PANEL_NAMES[k] || cap(k), 1);
  }
  return out;
}

// which of them are broken now: [{ id, places, why, since, ready }]. why: 'missing' (Home Assistant has no such entity:
// removed or renamed), 'disabled', 'not_loaded' (in the entity registry but its integration has not set it up) or
// 'unavailable'. ready: time to raise it. A missing or disabled one is ready at once (it is not in the registry, or switched
// off: a restart does not bring it back). An unavailable one waits `delay` ms from its last change (Home Assistant's own
// time, so a reload of the page does not start it again); a not-loaded one waits `delay` ms from `seen[id]` (when this card
// first found it; filled in here, kept by the caller), as an integration can still be setting up after a restart.
// Nothing is reported before both the states and the entity registry have arrived (everything would look missing).
export function brokenEntities(used, states, registry, { now = Date.now(), delay = 10 * 60e3, seen = {} } = {}) {
  const out = [];
  if (!states || !Object.keys(states).length || !registry || !Object.keys(registry).length) return out; // not connected yet
  for (const id of Object.keys(seen)) if (states[id] || !used.has(id)) delete seen[id];
  for (const [id, places] of used) {
    const st = states[id], reg = registry?.[id];
    let why = null, since = null;
    if (st) { if (st.state === 'unavailable') { why = 'unavailable'; since = Date.parse(st.last_changed) || now; } }
    else {
      why = !reg ? 'missing' : reg.disabled_by ? 'disabled' : 'not_loaded';
      since = seen[id] ??= now;
    }
    if (why) out.push({ id, places, why, since: new Date(since).toISOString(), ready: why === 'missing' || why === 'disabled' || now - since >= delay });
  }
  return out;
}

// One issue per dashboard and kind, the way Spook reports unknown entities in dashboards ("Unknown entities used in: Home"):
// unknown (no such entity: removed or renamed), disabled, and unavailable (with the ones their integration has not loaded).
export const KINDS = { missing: 'unknown', disabled: 'disabled', not_loaded: 'unavailable', unavailable: 'unavailable' };
export const KIND_ORDER = ['unknown', 'disabled', 'unavailable'];
export const dashKey = path => String(path || 'lovelace').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'lovelace';
// the issue ID given to Spook (it adds "user_"): "sweet_home_4_<dashboard>___<kind>". The dashboard keeps each dashboard's
// issues apart: a card clears only its own dashboard's. Issues raised in older formats (one per entity: "sweet_home_…__…",
// "sweet_home_2_…", "sweet_home_3_<dashboard>___<entity>") are removed, the new ones take their place.
const FORMAT = 4;
export const issueIdOf = (kind, dash) => `sweet_home_${FORMAT}_${dashKey(dash)}___${kind}`;
// what an issue ID from repairs/list_issues is: { dash, kind } (this format), { old: true } (an older one of ours) or null
export const issueOf = issueId => {
  const id = String(issueId || '').replace(/^user_/, ''); if (!id.startsWith('sweet_home_')) return null;
  const m = new RegExp(`^sweet_home_${FORMAT}_([a-z0-9_]+?)___(${KIND_ORDER.join('|')})$`).exec(id);
  return m ? { dash: m[1], kind: m[2] } : { old: true };
};

// an entity that is probably the one meant, for an unknown one ("did you mean light.desk_lamp?"): same domain, the longest
// shared start of the name (at least 60% of the shorter one), else null
export function similarEntity(id, states) {
  const [d, o] = id.split('.'); let best = null, bestN = 0;
  for (const x of Object.keys(states || {})) {
    if (!x.startsWith(d + '.') || x === id) continue;
    const p = x.slice(d.length + 1); let n = 0; while (n < p.length && n < o.length && p[n] === o[n]) n++;
    if (n >= Math.ceil(Math.min(p.length, o.length) * 0.6) && n > bestN) { best = x; bestN = n; }
  }
  return best;
}

// what to send for the card on dashboard `dash`: { create: [{ issue_id, kind, items: [broken…] }] the issues to raise or
// bring up to date (sent only when their list changed, see `sent`), remove: [issue IDs (without user_)] of this dashboard
// with nothing left, and any older ones of ours }. issues: repairs/list_issues (one the user ignored is left as it is).
// skip: entity IDs another issue (Spook's own dashboard check) already lists as unknown, so they are not listed twice.
// sent: { issue_id: signature } of what this card sent before (kept by the caller), so an unchanged issue is not sent again.
export function repairsPlan(broken, issues, dash, { skip = new Set(), sent = {} } = {}) {
  const key = dashKey(dash), have = new Map(), old = [];
  for (const i of issues || []) {
    const e = issueOf(i.issue_id); if (!e) continue;
    if (e.old) old.push(String(i.issue_id).replace(/^user_/, ''));
    else if (e.dash === key) have.set(issueIdOf(e.kind, dash), i);
  }
  const groups = new Map();
  for (const b of broken) { // a not-loaded one (its wait counted by this page) stays on an issue already raised after a reload
    if ((!b.ready && !(b.why === 'not_loaded' && have.has(issueIdOf(KINDS[b.why], dash)))) || (b.why === 'missing' && skip.has(b.id))) continue;
    const k = KINDS[b.why]; (groups.get(k) || groups.set(k, []).get(k)).push(b);
  }
  const create = [];
  for (const kind of KIND_ORDER) {
    const items = groups.get(kind); if (!items) continue;
    const issue_id = issueIdOf(kind, dash), sig = items.map(b => `${b.id}:${b.why}:${b.places.join('|')}`).join(',');
    if (have.get(issue_id)?.ignored || (have.has(issue_id) && sent[issue_id] === sig)) continue;
    create.push({ issue_id, kind, items, sig });
  }
  const want = new Set(KIND_ORDER.filter(k => groups.has(k)).map(k => issueIdOf(k, dash)));
  return { create, remove: [...old, ...[...have.keys()].filter(id => !want.has(id))] };
}
