// The apps used today on a TV: how long each one was on screen, and which limit it counts against. Pure, unit-tested;
// src/panels/media.js reads the TV's history and draws the popup, src/editor.js offers the app names.
// The app is in the media player's attributes (app_name, else source, else app_id), so no template sensor is needed.
import { WATCHED } from './stsetup.js';
import { counts } from './sttrack.js';

// packages that say nothing readable; the others are read from the package itself (com.shahid.nettv → Shahid)
export const PKG = { 'com.google.android.youtube.tv': 'YouTube', 'com.google.android.youtube.tvkids': 'YouTube Kids', 'com.google.android.youtube.tvmusic': 'YouTube Music', 'com.google.android.youtube.tvunplugged': 'YouTube TV',
  'com.netflix.ninja': 'Netflix', 'com.netflix.mediaclient': 'Netflix', 'com.amazon.avod': 'Prime Video', 'com.amazon.amazonvideo.livingroom': 'Prime Video', 'com.amazon.firebat': 'Prime Video', 'com.amazon.avod.thirdpartyclient': 'Prime Video',
  'com.disney.disneyplus': 'Disney+', 'com.apple.atve.androidtv.appletv': 'Apple TV', 'com.apple.atve.amazon.appletv': 'Apple TV', 'com.apple.tvwatchlist': 'Apple TV', 'com.wbd.stream': 'HBO Max', 'com.hbo.hbonow': 'HBO Max', 'com.plexapp.android': 'Plex',
  'com.spotify.tv.android': 'Spotify', 'tv.twitch.android.app': 'Twitch', 'org.xbmc.kodi': 'Kodi', 'org.jellyfin.androidtv': 'Jellyfin', 'org.moonfin.androidtv': 'Moonfin', 'org.videolan.vlc': 'VLC', 'com.android.vending': 'Google Play Store',
  'com.google.ios.youtube': 'YouTube', 'com.google.ios.youtubekids': 'YouTube Kids', 'com.netflix.netflix': 'Netflix', 'com.disney.disneyplus.tvos': 'Disney+' };
// offered in the card editor besides the TV's own list
export const COMMON_APPS = ['YouTube', 'YouTube Kids', 'Netflix', 'Prime Video', 'Disney+', 'Apple TV', 'HBO Max', 'Shahid', 'Plex', 'Jellyfin', 'Kodi', 'Spotify', 'Twitch'];
// not an app: the home screen, a screensaver
export const HOME = /launcher|leanback|screensaver|daydream|dreamx|backdrop|ambient/i, HOME_NAME = /^((android|google|fire) ?tv )?(home( screen)?|roku)$/i;
export const PKG_RE = /^[a-z][\w-]*(\.[\w-]+)+$/i, PKG_SKIP = /^(com|org|net|tv|io|co|app|apps|android|androidtv|google|amazon|ios|tvos|firetv|mobile|nettv|main|live|livingroom)$/i;
const isPkg = s => PKG_RE.test(s);
export const pkgName = p => {
  const w = p.split('.').filter(x => !PKG_SKIP.test(x))[0] || p;
  return w[0].toUpperCase() + w.slice(1);
};

// not something watched: the TV's settings and system screens, its voice search (katniss), notification overlays (TvOverlay, PiPup);
// and what is not a name: ADB can read a window's title as the app ("ipt}")
const SYS = /(^|\.)(tv)?settings(\.|$)|\.(systemui|katniss|packageinstaller|permissioncontroller|setupwraith|inputmethod|notificationcenter|tvoverlay|pipup)(\.|$)/i;
const SYS_NAME = /^((android|google|fire|tv|system) ?(tv )?)?settings$|^(system ?ui|katniss|tvoverlay|pipup|null|none|undefined|unknown)$/i;
export const isNoise = (a, name) => !!name && (/[{}]/.test(name) || !/[\p{L}\p{N}]/u.test(name) || SYS_NAME.test(name) || [a?.app_id, a?.app_name, a?.source].some(x => { const p = String(x ?? '').trim(); return p === 'android' || (isPkg(p) && SYS.test(p)); }));

// a media player's attributes → the app's name, '' when it doesn't say, or null for a home screen or screensaver
export function appOf(a = {}) {
  const id = String(a.app_id ?? '').trim(), names = [a.app_name, a.source].map(x => String(x ?? '').trim()).filter(Boolean);
  if ([id, ...names].some(x => HOME.test(x)) || HOME_NAME.test(names[0] || '')) return null;
  const said = names.find(x => !isPkg(x)); if (said) return said;
  const p = [id, ...names].find(isPkg); return p ? PKG[p.toLowerCase()] || pkgName(p) : '';
}
// the same app, however it is written ("YouTube", "youtube tv app"); a screen time may be called "YouTube time"
export const FILL = /\b(apps?|time|limit|today|daily|screen|watched)\b/g;
export const appKey = s => { const n = String(s ?? '').toLowerCase(), k = x => x.replace(/\+/g, 'plus').replace(/[^\p{L}\p{N}]+/gu, ''); return k(n.replace(FILL, ' ')) || k(n); };
export const appIcon = name => ({ youtube: 'mdi:youtube', youtubekids: 'mdi:youtube', youtubemusic: 'mdi:youtube', youtubetv: 'mdi:youtube-tv', netflix: 'mdi:netflix', plex: 'mdi:plex', spotify: 'mdi:spotify', twitch: 'mdi:twitch', kodi: 'mdi:kodi', appletv: 'mdi:apple', hulu: 'mdi:hulu' })[appKey(name)] || null;

// names given to apps on this dashboard (`panels.media.app_names`: { the name the TV gives: yours }), for an app the TV names badly
// ("Nextapp"). Only what is shown changes: the settings, the limits and the tracker go on using the TV's name.
// → { show(TV's name) → the name to show, said(name) → the TV's name of an app called that here, else the name as it is }
export function appNaming(names) {
  const L = Object.entries(names && typeof names === 'object' && !Array.isArray(names) ? names : {}).map(([k, v]) => [k, String(v ?? '').trim()]).filter(([k, v]) => appKey(k) && v);
  const by = new Map(L.map(([k, v]) => [appKey(k), v])), back = new Map(L.map(([k, v]) => [appKey(v), k]).reverse());
  return { names: Object.fromEntries(L), show: n => by.get(appKey(n)) || n, said: n => (by.has(appKey(n)) ? n : back.get(appKey(n)) ?? n) };
}
// names with one app's changed ('' or the TV's own name: back to it)
export function setAppName(names, app, name) {
  const out = Object.fromEntries(Object.entries(appNaming(names).names).filter(([k]) => appKey(k) !== appKey(app))), v = String(name ?? '').trim();
  if (v && v !== app) out[app] = v;
  return out;
}

// one TV's states, oldest first ([{ s: state, a: attributes, t: ms }]) → Map(app key → { name, sec, now }, and sys: true for
// isNoise) between from and to; the last state runs until `to`. Paused time is not watched time (as for a tracker, sttrack.js)
export function appTimes(rows, from, to) {
  const out = new Map(), L = (rows || []).filter(r => r.t < to);
  L.forEach((r, i) => {
    const last = i === L.length - 1, ms = Math.min(last ? to : L[i + 1].t, to) - Math.max(r.t, from);
    if (!WATCHED.includes(r.s) || ms <= 0) return;
    const name = appOf(r.a); if (name === null) return;
    const k = name && appKey(name), o = out.get(k) || out.set(k, { name, sec: 0, now: false }).get(k);
    if (!o.sec) { if (isNoise(r.a, name)) o.sys = true; } else if (o.sys && !isNoise(r.a, name)) { delete o.sys; o.name = name; }
    o.sec += ms / 1000; if (last) o.now = true;
  });
  return out;
}
// the history call's rows (compressed: s, a, lu, lc) → appTimes' rows
export const historyRows = list => { let a = {}; return (list || []).map(p => ({ s: p.s, a: (a = p.a || a), t: (p.lu ?? p.lc) * 1000 })).filter(r => isFinite(r.t)); };

// The popup's list for one TV. T: { tv id: Map from appTimes } for every TV; limits: E.media.limits ({ app, name, timer,
// limit, tvs, tracker, count }); used(id): a watched-today entity → seconds or null; lim(id): a limit picker → seconds or null (no
// limit); known: more names that are apps (the TV's own list); said: a name given here → the TV's (appNaming).
// A limit belongs to an app when it says so (app), or when it is named like one. The TV's own screen time (day) is any other, the
// one linked to this TV first, one with a limit set, and of those one with a tracker. It says which apps count (count: countOf); with a tracker, its sensor's
// number is the total, and the apps of every TV it counts are listed.
// → { total, lim (the TV's daily limit, or null), day, tvs (the TVs listed), rows: [{ name, sec, now, counted, own, used, lim, pct }] },
// pct: of the app's own limit (own: true; `used` is what counts against it, on every TV it covers), else of the TV's
// daily limit, else of today's total (lim null). An app that doesn't count comes last, pct null unless it has its own limit;
// then one that is noise (isNoise) is left out. Noise that counts stays: its time is in the total
export function appList(tv, T, limits, { used, lim, known = [], said = n => n }) {
  const names = new Set([...COMMON_APPS, ...known, ...Object.values(T).flatMap(m => [...m.values()].map(o => o.name))].filter(Boolean).map(appKey)); names.delete('tv'); // a source called "TV" is not an app: a screen time named "TV time" is the TV's own
  const L = (limits || []).filter(x => !x.tvs.length || x.tvs.includes(tv)).sort((a, b) => b.tvs.length && !a.tvs.length ? 1 : a.tvs.length && !b.tvs.length ? -1 : 0)
    .map(x => ({ ...x, k: x.app ? appKey(x.app) : x.name ? [x.name, said(x.name)].map(appKey).find(k => names.has(k)) ?? null : null, max: x.limit ? lim(x.limit) : null }));
  const days = L.filter(x => x.k == null), day = days.find(x => x.max != null && x.tracker) || days.find(x => x.max != null) || days.find(x => x.tracker) || days[0] || null, all = day?.max ?? null;
  const tvs = day?.tracker && day.tvs.length > 1 ? day.tvs.filter(id => T[id]) : [tv], sum = new Map();
  for (const id of tvs) for (const [k, o] of T[id] || []) { const s = sum.get(k); sum.set(k, s ? { name: s.name, sec: s.sec + o.sec, now: s.now || o.now, sys: s.sys && o.sys } : o); }
  const ownOf = k => (k ? L.find(l => l.k === k && l.max != null) : null);
  const mine = [...sum].map(([k, o]) => ({ k, ...o, counted: counts(day?.count, k) })).filter(o => o.sec >= 30 && (o.counted || !o.sys || ownOf(o.k))).sort((a, b) => b.counted - a.counted || b.sec - a.sec);
  const seen = mine.reduce((s, o) => s + (o.counted ? o.sec : 0), 0), total = (day?.tracker && day.timer ? used(day.timer) : null) ?? seen;
  const rows = mine.map(({ k, name, sec, now, counted }) => {
    const x = ownOf(k), own = !!x, max = own ? x.max : counted ? all : null;
    const n = !own ? sec : (x.timer ? used(x.timer) : null) ?? Object.entries(T).filter(([id]) => !x.tvs.length || x.tvs.includes(id)).reduce((s, [, m]) => s + (m.get(k)?.sec || 0), 0);
    return { name, sec, now, counted, own, used: n, lim: max, pct: max ? n / max * 100 : max === 0 ? 100 : !counted ? null : seen ? sec / seen * 100 : 0 };
  });
  return { total, lim: all, day, tvs, rows };
}
