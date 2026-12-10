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
// lists of things to leave out or hide: an entity named there is not one the card shows
const SKIP_KEY = /exclude|ignore|hidden/i;
const PANEL_NAMES = { security: 'Security', climate: 'Climate', energy: 'Energy', car: 'Electric car', water: 'Water', irrigation: 'Irrigation',
  media: 'Media', tv_light: 'TV light', media_server: 'Media Server', homelab: 'Home Lab', attention: 'Needs Attention', timeline: 'Online / offline timeline',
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

// the issue ID given to Spook (it adds "user_"): "sweet_home_<n>_<dashboard>___" + the entity ID with its dot as "__" (an
// entity ID never has two underscores in a row, nor does the dashboard key, so it reads back). The dashboard keeps each
// dashboard's issues apart: a card clears only the ones of its own dashboard. <n> is the issue's format: an issue raised in
// an older one (1: no number, no place in the title; 2: no dashboard) is removed and raised again, so its title follows.
// entityOfIssue: back from what repairs/list_issues gives ({ id, dash, current }), or null when it is not one of ours.
const FORMAT = 3;
export const dashKey = path => String(path || 'lovelace').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'lovelace';
export const issueIdOf = (id, dash) => `sweet_home_${FORMAT}_${dashKey(dash)}___${id.replace('.', '__')}`;
export const entityOfIssue = issueId => {
  const m = /^(?:user_)?sweet_home_(?:(\d+)_)?(?:([a-z0-9_]+?)___)?([a-z][a-z0-9_]*?)__([a-z0-9_]+)$/.exec(issueId || '');
  return m ? { id: `${m[3]}.${m[4]}`, dash: m[2] || null, current: Number(m[1]) === FORMAT && !!m[2] } : null;
};

// what to send for the card on dashboard `dash`: { create: [broken…] ready and not raised yet, remove: [issue IDs (without
// user_)] of this dashboard whose entity is fine again or no longer used by the card, and any raised in an older format }.
// issues: repairs/list_issues (ignored ones included, so one the user ignored is not raised again while still broken).
export function repairsPlan(broken, issues, dash) {
  const ours = new Map(), old = [], key = dashKey(dash);
  for (const i of issues || []) {
    const e = entityOfIssue(i.issue_id); if (!e) continue;
    if (!e.current) old.push(String(i.issue_id).replace(/^user_/, ''));
    else if (e.dash === key) ours.set(e.id, i); // another dashboard's issues are its own card's business
  }
  const bad = new Set(broken.map(b => b.id));
  return {
    create: broken.filter(b => b.ready && !ours.has(b.id)),
    remove: [...old, ...[...ours.keys()].filter(id => !bad.has(id)).map(id => issueIdOf(id, dash))],
  };
}
