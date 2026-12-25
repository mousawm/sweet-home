// The app that plays Jellyfin's videos on the TV: the official Jellyfin app or Moonfin (panels.media_server.jellyfin_tv.app).
// Pure helpers, unit-tested; src/panels/media.js plays with them, src/editor.js offers the choice.
//
// Moonfin (2.5 or newer, Android TV / Google TV / Fire TV) opens a video from a link, moonfin://play?id=<item id>. While it
// is on its PIN, "who's watching" or sign-in screen it keeps the link and plays it once someone is in, for LINK_MS. So it is
// never force-stopped first, as the Jellyfin app is: that would ask for the PIN again before every video.
export const TV_APPS = { jellyfin: 'Jellyfin', moonfin: 'Moonfin' };
export const LINK_MS = 5 * 60e3;
const PKG = { jellyfin: 'org.jellyfin.androidtv', moonfin: 'org.moonfin.androidtv' };

export const isMoonfin = x => /moonfin/i.test(String(x || ''));
// is this source / app / session name the app's?
export const isApp = (app, x) => (app === 'moonfin' ? isMoonfin(x) : /jellyfin/i.test(String(x || '')) && !isMoonfin(x));
// the app to use: the one set, the one last picked on this device with `app: ask`, or Moonfin when only its package or source is given
export function tvApp(T, last) {
  const a = T?.app;
  if (a === 'ask') return TV_APPS[last] ? last : 'jellyfin';
  if (TV_APPS[a]) return a;
  return isMoonfin(T?.package) || isMoonfin(T?.source) ? 'moonfin' : 'jellyfin';
}
// `package` / `source` name one app: used only when that is the app being opened
const own = (app, x) => (x && isMoonfin(x) === (app === 'moonfin') ? x : null);
export const appSource = (T, app) => own(app, T?.source);
export const appPackage = (T, app) => own(app, T?.package) || PKG[app];

// an item id in a link: letters, digits and dashes only (it also goes in a shell command over ADB)
export const cleanId = x => String(x || '').replace(/[^\w-]/g, '');
export const moonfinLink = item => `moonfin://play?id=${cleanId(item)}`;
// over ADB. Only Moonfin opens moonfin:// links, so its package is named only when one is set (Moonfin Beta has its own)
export function moonfinAdb(T, item) {
  const pkg = own('moonfin', T?.package);
  return `am start -a android.intent.action.VIEW -d '${moonfinLink(item)}'${pkg ? ` -p ${pkg.replace(/[^\w.]/g, '')}` : ''}`;
}
// Android's answer when nothing on the TV opens the link: Moonfin is missing, or older than 2.5
export const linkRefused = r => /unable to resolve intent|activity not started, unable|activity class .* does not exist/i.test(String(r || ''));
// the same Jellyfin item, with or without the dashes in its id
export const sameItem = (a, b) => { const n = x => cleanId(x).replace(/-/g, '').toLowerCase(); return !!n(a) && n(a) === n(b); };
