// Sweet Home — kiosk mode: hides Home Assistant's own top bar (header) and/or sidebar around the card, so a wall tablet
// shows the card alone. Who gets what is set per admin / everyone else / named people, optionally only on some kinds of
// device or while an entity is on.
//
// The kiosk-mode plugin (HACS, NemesisRE/kiosk-mode) does the same for a whole dashboard. When it is installed and the
// dashboard's raw configuration has its `kiosk_mode:` block, that block decides and the card hides nothing itself (raw
// YAML wins over the card's settings). Without that block, the card's own setting applies, plugin or not.
//
// `kioskDecide` is pure (unit-tested); `kioskApply` writes the styles into Home Assistant's page.

export const KIOSK_HIDE = ['none', 'header', 'sidebar', 'both'];
export const KIOSK_DEVICES = ['phone', 'tablet', 'pc'];
const hideOf = v => (v === true ? 'both' : v === false ? 'none' : KIOSK_HIDE.includes(v) ? v : null);
const lc = s => String(s ?? '').trim().toLowerCase();

// the card's `kiosk` option in one shape: { admins, others, users: {name or id: hide}, devices, entity, tile } or null (off).
// `tile: false`: the entity is not shown in the Modes card (for admins) — see kioskTile.
// Shorthands: `kiosk: true` (everyone: header and sidebar), `kiosk: non_admins` (everyone but the admins),
// `kiosk: header` / `sidebar` / `both` (everyone, that part).
export function kioskConfig(v) {
  if (v == null || v === false || v === 'off' || v === 'none' || v === '') return null;
  if (v === true || v === 'all' || v === 'on') return { admins: 'both', others: 'both', users: {}, devices: [], entity: '', tile: true };
  if (v === 'non_admins') return { admins: 'none', others: 'both', users: {}, devices: [], entity: '', tile: true };
  if (typeof v === 'string' && hideOf(v)) return { admins: hideOf(v), others: hideOf(v), users: {}, devices: [], entity: '', tile: true };
  if (typeof v !== 'object' || Array.isArray(v)) return null;
  const users = {};
  // `users` as a map ({ Wall tablet: both }) or a list ([{ user: Wall tablet, hide: both }] / [Wall tablet] = both)
  if (Array.isArray(v.users)) {
    for (const u of v.users) {
      if (typeof u === 'string' && u.trim()) users[u.trim()] = 'both';
      else if (u && typeof u === 'object' && (u.user ?? u.name ?? u.id)) users[String(u.user ?? u.name ?? u.id).trim()] = hideOf(u.hide) || 'both';
    }
  } else if (v.users && typeof v.users === 'object') for (const [k, h] of Object.entries(v.users)) if (k.trim() && hideOf(h)) users[k.trim()] = hideOf(h);
  const devices = (Array.isArray(v.devices) ? v.devices : v.devices ? [v.devices] : []).map(lc).filter(d => KIOSK_DEVICES.includes(d));
  return { admins: hideOf(v.admins) || 'none', others: hideOf(v.others) || 'both', users, devices, entity: typeof v.entity === 'string' ? v.entity.trim() : '', tile: v.tile !== false };
}

// the entities the card can switch on and off itself (a binary_sensor or a schedule follows something else)
export const KIOSK_TOGGLE = ['input_boolean', 'switch'];
// the kiosk entity shown as a tile in the Modes card (to admins: a one-tap way back), or '' (none, not switchable, tile: false)
export function kioskTile(v) {
  const K = kioskConfig(v);
  return K && K.tile && KIOSK_TOGGLE.includes(K.entity.split('.')[0]) && K.entity.includes('.') ? K.entity : '';
}
// do admins get something hidden (by the admins setting, or a person's own setting that names an admin)?
export const kioskHidesAdmins = (v, admins = []) => {
  const K = kioskConfig(v); if (!K) return false;
  const keys = new Set(admins.flatMap(u => [lc(u.id), lc(u.name)]).filter(Boolean));
  return K.admins !== 'none' || Object.entries(K.users).some(([k, h]) => h !== 'none' && keys.has(lc(k)));
};

// the URL's say for this page load: ?disable_km or ?kiosk=off (nothing hidden: the way back for an admin);
// ?kiosk (both), ?hide_header, ?hide_sidebar (the same names as the plugin's)
export function kioskUrl(search) {
  const p = new URLSearchParams(search || '');
  if (p.has('disable_km') || ['off', '0', 'false', 'no'].includes(lc(p.get('kiosk')))) return 'off';
  const k = p.has('kiosk'), h = k || p.has('hide_header'), s = k || p.has('hide_sidebar');
  return h && s ? 'both' : h ? 'header' : s ? 'sidebar' : null;
}

/**
 * What to hide for the person looking now.
 * ctx: { user: {id, name, is_admin}, device: 'phone'|'tablet'|'pc', entityState: the `entity`'s state (string),
 *        search: location.search, editing: the dashboard / card is being edited, plugin: the kiosk-mode plugin is loaded,
 *        dashKiosk: the dashboard's raw config has `kiosk_mode`, peek: the bars are shown for a while (held title) }
 * → { header, sidebar, why } — `why` says which rule decided (shown in the card editor).
 */
export function kioskDecide(value, ctx = {}) {
  const out = (h, why) => ({ header: h === 'header' || h === 'both', sidebar: h === 'sidebar' || h === 'both', why });
  if (ctx.editing) return out('none', 'editing');
  const url = kioskUrl(ctx.search);
  if (url === 'off') return out('none', 'url-off');
  if (ctx.plugin && ctx.dashKiosk) return out('none', 'plugin'); // the dashboard's own kiosk_mode block decides
  if (ctx.peek) return out('none', 'peek');
  if (url) return out(url, 'url');
  const K = kioskConfig(value); if (!K) return out('none', 'off');
  if (K.entity && !['on', 'true', 'home', 'open', 'unlocked', 'active'].includes(lc(ctx.entityState))) return out('none', 'entity');
  if (K.devices.length && !K.devices.includes(ctx.device)) return out('none', 'device');
  const u = ctx.user || {}, keys = [lc(u.id), lc(u.name)].filter(Boolean);
  const own = Object.entries(K.users).find(([k]) => keys.includes(lc(k)));
  if (own) return out(own[1], 'user');
  return u.is_admin ? out(K.admins, 'admin') : out(K.others, 'other');
}

// the kiosk part of the card's config as stored: the defaults left out; nothing set → null (the key is removed)
export function kioskStore(K) {
  if (!K) return null;
  const o = {};
  if (K.admins && K.admins !== 'none') o.admins = K.admins;
  if (K.others && K.others !== 'both') o.others = K.others;
  if (K.users && Object.keys(K.users).length) o.users = { ...K.users };
  if (K.devices?.length && K.devices.length < KIOSK_DEVICES.length) o.devices = [...K.devices];
  if (K.entity) o.entity = K.entity;
  if (K.entity && K.tile === false) o.tile = false;
  // the plain cases keep their short forms
  if (Object.keys(o).length === 0) return 'non_admins';
  if (Object.keys(o).length === 1 && o.admins === 'both') return true;
  return o;
}

/* ---------- Home Assistant's page ---------- */

// the CSS that hides each part, by the shadow root it goes into (kept in line with the kiosk-mode plugin's own)
const CSS_HEADER = `.header{display:none!important}
:host{--header-height:0px!important}
#view,hui-view-container{padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;min-height:100vh!important;min-height:100dvh!important}`;
// home-assistant-main's shadow root: the drawer takes no room and the sidebar is gone (older and newer Home Assistant)
const CSS_SIDEBAR = `ha-drawer{--mdc-drawer-width:0px!important;--ha-sidebar-width:0px!important;--app-drawer-width:0px!important;--mdc-top-app-bar-width:100%!important}
ha-sidebar{display:none!important}`;
// ha-drawer's own shadow root: its drawer box (mwc: .mdc-drawer; newer: wa-drawer / .sidebar-shell) and the page's margin
const CSS_DRAWER = `.mdc-drawer,wa-drawer,.sidebar-shell{display:none!important}
.mdc-drawer-app-content{margin-left:0!important;margin-right:0!important;margin-inline-start:0!important;width:100%!important}`;
// with the sidebar hidden but the header shown, its menu button would open an empty drawer
const CSS_MENU = `ha-menu-button{display:none!important}`;
const STYLE_ID = 'sweet-home-kiosk';

// the card's Home Assistant ancestors: hui-root (the dashboard: its header) and home-assistant-main (the sidebar)
export function kioskHosts(el) {
  let root = null, main = null, panel = null;
  for (let n = el, i = 0; n && i < 80; i++) {
    const tag = (n.localName || '').toLowerCase();
    if (tag === 'hui-root' && !root) root = n;
    if (tag === 'ha-panel-lovelace' && !panel) panel = n;
    if (tag === 'home-assistant-main') { main = n; break; }
    n = n.parentNode || n.host;
  }
  return { root, main, panel };
}
// the dashboard's raw config, where the plugin reads its `kiosk_mode` block (ha-panel-lovelace → lovelace.config)
export const dashConfig = ({ panel, root } = {}) => panel?.lovelace?.config || root?.lovelace?.config || null;
// the kiosk-mode plugin is loaded on this page: it sets window.KioskMode once Home Assistant's views are defined; its
// script (a dashboard resource or extra_module_url) is also among the page's scripts from the start
export const kioskPlugin = () => typeof window !== 'undefined' && (!!window.KioskMode
  || [...document.querySelectorAll('script[src]')].some(s => /kiosk[-_]mode/i.test(s.src)));

// every card that hides something, with what it hides and where (several cards on one page add up)
const ACTIVE = new Map();
const put = (sr, css) => {
  if (!sr) return;
  let st = sr.getElementById?.(STYLE_ID) || sr.querySelector?.(`#${STYLE_ID}`);
  if (!css) { st?.remove(); return; }
  if (!st) { st = document.createElement('style'); st.id = STYLE_ID; sr.appendChild(st); }
  if (st.textContent !== css) st.textContent = css;
};
function paint(hosts) {
  for (const { root, main } of hosts) {
    const here = [...ACTIVE.values()];
    const header = here.some(a => a.root === root && root && a.header), sidebar = here.some(a => a.main === main && main && a.sidebar);
    if (root) put(root.shadowRoot, [header && CSS_HEADER, sidebar && !header && CSS_MENU].filter(Boolean).join('\n'));
    if (main) {
      put(main.shadowRoot, sidebar ? CSS_SIDEBAR : '');
      put(main.shadowRoot?.querySelector('ha-drawer')?.shadowRoot, sidebar ? CSS_DRAWER : '');
    }
  }
}
// card: the element; d: kioskDecide's answer (null: the card is gone). Returns true when something was changed.
export function kioskApply(card, d) {
  const was = ACTIVE.get(card);
  if (!d || (!d.header && !d.sidebar)) {
    if (!was) return false;
    ACTIVE.delete(card); paint([was]); return true;
  }
  const { root, main } = was?.root?.isConnected && was?.main?.isConnected ? was : kioskHosts(card);
  if (!root && !main) return false;
  const now = { root, main, header: !!d.header && !!root, sidebar: !!d.sidebar && !!main };
  const same = was && was.root === now.root && was.main === now.main && was.header === now.header && was.sidebar === now.sidebar
    && (!now.header || root.shadowRoot?.getElementById?.(STYLE_ID)) && (!now.sidebar || main.shadowRoot?.getElementById?.(STYLE_ID));
  if (same) return false;
  ACTIVE.set(card, now); paint(was && (was.root !== root || was.main !== main) ? [was, now] : [now]);
  return true;
}

// the same, seen from the card editor (it sits in a dialog, outside the dashboard): the page's dashboard
export function kioskPageEnv() {
  const main = document.querySelector('home-assistant')?.shadowRoot?.querySelector('home-assistant-main');
  const panel = main?.shadowRoot?.querySelector('ha-panel-lovelace'), root = panel?.shadowRoot?.querySelector('hui-root');
  return { plugin: kioskPlugin(), dashKiosk: !!dashConfig({ panel, root })?.kiosk_mode };
}
