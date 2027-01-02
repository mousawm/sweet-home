// Sweet Home — Media, Music and Media Server (Jellyfin, Plex, Sonarr, Radarr, qBittorrent), TV light.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr, uiLang } from '../i18n.js';
import { TV_APPS, LINK_MS, tvApp, isApp, isMoonfin, appSource, appPackage, moonfinLink, moonfinAdb, linkRefused, sameItem } from '../tvapp.js';
import { durSec, textSec, fmtDur, stStatus } from '../screentime.js';
import { appIcon, appList, appNaming, appTimes, historyRows } from '../appuse.js';
import { E, tc, esc, ic, clamp, BAD, skl, skPill, pretty, bidi, ago, domIcon, devGet, devSet, lightCss } from '../core.js';

export class MediaPanels {
  // ---------- Jellyfin library browser ----------
  // Shows / Movies tiles → poster grid (media_source/browse_media on media-source://jellyfin); a movie or an episode
  // plays on the TV (panels.media_server.jellyfin_tv) through the Jellyfin app's session player; a show opens its seasons and episodes.
  _jfBrowse(id) {
    const c = this._jfc || (this._jfc = {}); if (!this._jfcAt || !Object.keys(c).length) this._jfcAt = Date.now();
    if (c[id]) return c[id].data;
    c[id] = { data: null };
    // the same tree as Home Assistant's Media browser (media-source://jellyfin, or JellyHA's media-source://jellyha)
    this._hass.callWS({ type: 'media_source/browse_media', media_content_id: id })
      .then(r => { c[id].data = r; }, () => { c[id].data = { children: [], error: true }; })
      .then(() => { if (this._info?.startsWith('jf')) this._renderInfo(); if (this._jfCountOn) this._rerender('mserver'); });
    return null;
  }
  // the Jellyfin libraries of movies or of shows (browse nodes), as the Shows / Movies sheets list them; null while loading.
  // JellyHA: JellyHA → a folder per server ("JellyHA (name)") → 📽️ Movies / 📺 TV Series (also Recently Added, Favorites…)
  _jfLibs(movies) {
    const isLib = c => movies ? /movie|film/i.test(c.title) : /series|shows?\b|\btv\b/i.test(c.title) && !/live/i.test(c.title);
    if (E.mserver.jellyfin.view === 'jellyha') {
      const top = this._jfBrowse('media-source://jellyha'); if (!top) return null;
      const kids = top.children || []; if (kids.some(isLib)) return kids.filter(isLib);
      const out = []; let busy = false;
      for (const e of kids.filter(c => c.can_expand)) { const d = this._jfBrowse(e.media_content_id); if (!d) busy = true; else out.push(...(d.children || []).filter(isLib)); }
      return busy ? null : out;
    }
    const root = this._jfBrowse('media-source://jellyfin'); if (!root) return null;
    // shows: every library that is not movies, music, books or photos
    return (root.children || []).filter(l => movies ? /movie/i.test(l.title) : !/movie|music|audio|book|photo|playlist/i.test(l.title));
  }
  // an opened show's poster: JellyHA sends the show without one, so it is taken from the list the show was tapped in, else
  // from the season shown
  _jfPoster(show, id, season) {
    if (show.thumbnail) return show.thumbnail;
    const libs = this._jfLibs(false), lists = (libs || []).map(l => this._jfBrowse(l.media_content_id));
    const hit = lists.flatMap(d => d?.children || []).find(c => c.media_content_id === id)?.thumbnail;
    return hit || (libs && lists.every(Boolean) ? season?.thumbnail : null) || null; // still loading: no picture that would change
  }
  // how many movies / shows Jellyfin (or JellyHA) has: what can be watched now; null while loading
  _jfCount(movies) {
    this._jfCountOn = true;
    if (this._jfc && Date.now() - (this._jfcAt || 0) > 10 * 60e3 && !this._info?.startsWith('jf')) this._jfc = null; // refreshed every 10 min
    const libs = this._jfLibs(movies); if (!libs) return null;
    let n = 0;
    for (const l of libs) { const d = this._jfBrowse(l.media_content_id); if (!d) return null; n += (d.children || []).length; }
    return n;
  }
  // ---- playing on the TV: works with no setup ----
  // 1. The TV: `jellyfin_tv.app_player` if set, else any media player (not Jellyfin's own) whose source list has
  //    Jellyfin — Android TV / Google TV / Fire TV over ADB first, then Android TV Remote, then webOS, Tizen, Roku ….
  // 2. The Jellyfin app is opened there. Over ADB it is force-stopped first: the Jellyfin Android TV app crashes when
  //    play_media reaches it while it sits idle after a video was closed, and plays fine right after a fresh start.
  // 3. The TV's Jellyfin session is the one that becomes playable after that (Jellyfin's session entity ids change
  //    with every app start, so they are never stored). A configured name (`jellyfin_tv.session`) and TV-type clients
  //    (device model "Jellyfin for Android TV", Roku, webOS …) only rank the candidates.
  // Moonfin (`jellyfin_tv.app`: moonfin, or ask and picked in the sheet) goes the same way, with its own source, package and
  // sessions, except on an Android TV: there the video goes to it as a link (_mfPlay), which also gets past its PIN.
  // 4. While waiting, Jellyfin's session list is refreshed every 4 s; after 15 s the sheet shows what is going on,
  //    with Reconnect (reloads the Jellyfin integration — admins) for when Home Assistant has stopped seeing sessions.
  _jfApp() { return tvApp(E.mserver.jellyfin.tv, devGet('jfapp')); }
  _jfLauncher() {
    const T = E.mserver.jellyfin.tv || {}, ents = this._hass?.entities || {}, app = this._jfApp();
    const plat = id => ents[id]?.platform || '';
    const src = st => (st?.attributes.source_list || []).find(s => isApp(app, s));
    if (T.app_player) { const st = this.s(T.app_player); return st ? { id: T.app_player, plat: plat(T.app_player), source: appSource(T, app) || src(st) || TV_APPS[app] } : null; }
    const rank = p => p === 'androidtv' ? 0 : p === 'androidtv_remote' ? 1 : 2;
    const c = Object.keys(this._hass?.states || {}).filter(id => id.startsWith('media_player.') && !['jellyfin', 'jellyha'].includes(plat(id)))
      .map(id => this.s(id)).filter(st => !BAD.includes(st.state) && src(st))
      .sort((a, b) => rank(plat(a.entity_id)) - rank(plat(b.entity_id)) || (a.state === 'off') - (b.state === 'off'));
    if (c[0]) return { id: c[0].entity_id, plat: plat(c[0].entity_id), source: src(c[0]) };
    // Moonfin needs no source to be opened, and Android TV lists only the apps that are running: the home's only Android TV
    if (app === 'moonfin') for (const p of ['androidtv', 'androidtv_remote']) {
      const tvs = Object.keys(this._hass?.states || {}).filter(id => id.startsWith('media_player.') && plat(id) === p && !BAD.includes(this.v(id)));
      if (tvs.length) return tvs.length === 1 ? { id: tvs[0], plat: p, source: TV_APPS[app] } : null;
    }
    return null;
  }
  // Jellyfin players that can be sent a video now (available + PLAY_MEDIA, bit 512), best first:
  // configured name, then TV apps, then the most recently updated. Playing always goes through the official Jellyfin
  // integration (also with "Jellyfin + JellyHA", where JellyHA only shows Now Watching, the clients and the library).
  _jfSessions() {
    const h = this._hass, ents = h?.entities || {}, T = E.mserver.jellyfin.tv || {};
    const re = T.session ? new RegExp(T.session.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
    return this._jfPlayers('jellyfin')
      .map(id => this.s(id)).filter(st => st && !BAD.includes(st.state) && (st.attributes.supported_features & 512))
      .map(st => {
        const dev = h.devices?.[ents[st.entity_id]?.device_id] || {}, a = st.attributes;
        const what = `${dev.model || ''} ${a.client || ''} ${a.device_name || ''}`;
        const tv = /\btv\b|android ?tv|google ?tv|roku|webos|tizen|kodi|xbox|playstation|fire|shield|nvidia|chromecast|apple ?tv|tvos/i.test(what);
        // a phone or tablet app (Jellyfin Android / iOS / mobile web): never the TV
        const mobile = !tv && /\bios\b|iphone|ipad|android|mobile|phone|tablet/i.test(what);
        return { st, mobile, app: isMoonfin(what) ? 'moonfin' : 'jellyfin', score: (re && re.test(a.friendly_name || st.entity_id) ? 4 : 0) + (tv ? 2 : 0) - (mobile ? 3 : 0) };
      })
      .sort((a, b) => b.score - a.score || new Date(b.st.last_updated) - new Date(a.st.last_updated));
  }
  // "Living Room TV" from the TV's own name, without an IP address the integration put in it
  _jfTvName(L) {
    const n = (this.s(L?.id)?.attributes.friendly_name || '').replace(/\s*\d{1,3}(\.\d{1,3}){3}\s*/g, ' ').trim();
    return n && !/^android tv$/i.test(n) ? n : tr('your TV');
  }
  _jfPlayable() { return new Set(this._jfSessions().map(x => x.st.entity_id)); }
  // where a video may go: with a TV to open the app on, only that app and never a phone or tablet; else the app's own sessions first
  _jfTargets(L) {
    const all = this._jfSessions(), app = this._jfApp(), mine = all.filter(x => x.app === app);
    return L ? mine.filter(x => !x.mobile) : [...mine, ...all.filter(x => x.app !== app)];
  }
  async _jfPlay(item, kind, title) {
    if (!item || this._jfBusy) return;
    this._jfBusy = true; this._jfCancel = false;
    if (this._jfRun) { this._jfRun = this._jfWait = this._jfAgain = null; this._renderInfo(); } // a video Moonfin was still waiting to play: this one replaces it
    const T = E.mserver.jellyfin.tv || {}, name = title || tr('the video'), app = this._jfApp(), appName = TV_APPS[app];
    let tvName = T.name ? tc(T.name) : tr('your TV');
    const send = async st => {
      if (await this.call('media_player', 'play_media', { entity_id: st.entity_id, media_content_id: item, media_content_type: kind || 'video' })) {
        this.haptic('success'); this._toast(tr('Playing {0} on {1}', name, tvName)); this._closeSheet();
      }
    };
    try {
      const L = this._jfLauncher(), all = this._jfTargets(L);
      if (L && !T.name) tvName = this._jfTvName(L);
      const best = all[0], live = all.find(x => x.score > 0 && ['playing', 'paused'].includes(x.st.state));
      // something already plays on the TV's app: send it straight there
      if (live) return await send(live.st);
      // no TV to open it on: use an app that is open now
      if (!L) {
        if (best) return await send(best.st);
        this.haptic('failure'); this._toast(tr('Open {0} on {1} first', appName, tvName), true); return;
      }
      if (app === 'moonfin' && ['androidtv', 'androidtv_remote'].includes(L.plat)) return await this._mfPlay(L, item, name, tvName);
      // a TV we can't restart the app on, with the app already open: play there
      if (L.plat !== 'androidtv' && best && best.score > 0) return await send(best.st);
      const before = this._jfPlayable();
      this._toast(tr('Starting {0} on {1}…', appName, tvName));
      let t0 = Date.now();
      if (this.v(L.id) === 'off' && !(await this.call('media_player', 'turn_on', { entity_id: L.id }))) return;
      if (L.plat === 'androidtv') {
        await this.call('androidtv', 'adb_command', { entity_id: L.id, command: `am force-stop ${appPackage(T, app)}` });
        await new Promise(r => setTimeout(r, 800));
      }
      const listed = (this.s(L.id)?.attributes.source_list || []).includes(L.source);
      const opened = L.plat === 'androidtv_remote' && !listed
        ? await this.call('media_player', 'play_media', { entity_id: L.id, media_content_type: 'app', media_content_id: appPackage(T, app) })
        : await this.call('media_player', 'select_source', { entity_id: L.id, source: L.source });
      if (!opened) return;
      // Quick Connect: the TV's Jellyfin starts on its sign-in screen with a code to approve; wait until the user says
      // they are signed in (tap Play in the banner), then look for the TV's session and send the video as below
      if (T.quick_connect && app === 'jellyfin') {
        this._jfQcDone = false;
        this._jfWait = { qc: true, msg: tr('Sign in to Jellyfin on {0} with Quick Connect, then tap Play to start {1}.', tvName, name) }; this._renderInfo();
        await this._waitFn(() => this._jfQcDone || this._jfCancel, 900e3);
        this._jfWait = null; this._renderInfo();
        if (this._jfCancel) { this._toast(tr("Stopped")); return; }
        if (!this._jfQcDone) { this._toast(tr('{0} did not connect on {1}', appName, tvName), true); return; }
        this._toast(tr('Opening {0} on {1}…', name, tvName));
      }
      // the TV's session: one that became playable after the app was opened (or after a reconnect)
      let ses = null, after = t0;
      const fresh = () => {
        if (this._jfCancel) return true;
        const c = this._jfTargets(L).filter(x => !before.has(x.st.entity_id) || new Date(x.st.last_updated) > after && x.score > 0);
        ses = c[0]?.st || null; return !!ses;
      };
      const ref = E.mserver.jellyfin.playClients || this._jfPlayers('jellyfin')[0];
      const nudge = setInterval(() => { if (ref) this._hass.callService('homeassistant', 'update_entity', { entity_id: ref }).catch(() => {}); }, 4e3);
      this._jfReconnect = async () => {
        this._jfWait = { msg: tr('Reconnecting Home Assistant to Jellyfin…'), busy: true }; this._renderInfo();
        try {
          const [entry] = await this._hass.callWS({ type: 'config_entries/get', domain: 'jellyfin' });
          if (entry) { after = Date.now(); before.clear(); await this._hass.callService('homeassistant', 'reload_config_entry', { entry_id: entry.entry_id }); }
        } catch (e) { this._toast(e?.message || tr('Reconnect failed'), true); }
        this._jfWait = { msg: tr('Reconnected. Waiting for {0} on the TV…', appName), busy: true }; this._renderInfo();
      };
      let ok;
      try {
        ok = await this._waitFn(fresh, 15e3);
        if (!ok) {
          const front = isApp(app, `${this.s(L.id)?.attributes.app_id || ''} ${this.s(L.id)?.attributes.source || ''}`);
          this._jfWait = { msg: front
            ? tr("{0} is open on {1}, but Home Assistant can't see it yet. If it asks who's watching, pick a user there: {2} starts after that.", appName, tvName, name)
            : tr("Waiting for {0} on {1}… If it asks who's watching, pick a user there: {2} starts after that.", appName, tvName, name) };
          this._renderInfo();
          ok = await this._waitFn(fresh, 180e3);
        }
      } finally { clearInterval(nudge); this._jfWait = null; this._jfReconnect = null; this._renderInfo(); }
      if (this._jfCancel) { this._toast(tr("Stopped")); return; }
      if (!ok) { this.haptic('failure'); this._toast(tr('{0} did not connect on {1}', appName, tvName), true); return; }
      this._toast(tr('Opening {0} on {1}…', name, tvName));
      await new Promise(r => setTimeout(r, 2500)); // let the app finish loading its home screen
      await send(ses);
    } finally { this._jfBusy = false; }
  }
  // Moonfin on an Android TV: the video goes to it as a link (src/tvapp.js), over ADB or the Android TV Remote. The app is not
  // restarted, so an open one plays at once with no PIN; one that starts on its PIN, "who's watching" or sign-in screen keeps
  // the link and plays the video after it. The banner says so and goes away when the video plays; another video can be
  // tapped meanwhile.
  async _mfPlay(L, item, name, tvName) {
    const T = E.mserver.jellyfin.tv || {}, adb = L.plat === 'androidtv', run = this._jfRun = {};
    const resp = () => this.s(L.id)?.attributes.adb_response;
    const playsIt = () => [...new Set([...this._jfPlayers('jellyfin'), ...this._jfPlayers()])].filter(id => { const st = this.s(id); return ['playing', 'paused', 'buffering'].includes(st?.state) && sameItem(st.attributes.media_content_id, item); });
    const onTv = () => { const st = this.s(L.id); return st?.state === 'playing' && isMoonfin(`${st.attributes.app_id || ''} ${st.attributes.source || ''}`); };
    const had = new Set(playsIt()), wasOn = onTv(); // a phone playing the same film, or the TV playing another one
    if (this.v(L.id) === 'off') {
      if (!(await this.call('media_player', 'turn_on', { entity_id: L.id }))) return;
      await this._waitFn(() => this.v(L.id) !== 'off', 10e3);
    }
    let until = 0;
    const send = async () => {
      const was = resp();
      if (!(await (adb ? this.call('androidtv', 'adb_command', { entity_id: L.id, command: moonfinAdb(T, item) })
        : this.call('media_player', 'play_media', { entity_id: L.id, media_content_type: 'url', media_content_id: moonfinLink(item) })))) return false;
      until = Date.now() + LINK_MS;
      if (!adb) return true;
      await this._waitFn(() => resp() !== was, 1500); // Android's answer comes back as the TV's adb_response
      if (!linkRefused(resp())) return true;
      this.haptic('failure'); this._toast(tr('Moonfin could not open the video: install Moonfin 2.5 or newer on {0}', tvName), true, 6000); return false;
    };
    if (!(await send())) return;
    this.haptic('success'); this._jfBusy = false;
    this._jfAgain = async () => { this._toast(tr('Opening {0} on {1}…', name, tvName)); if (!(await send())) this._jfCancel = true; };
    this._jfWait = { app: 'moonfin', msg: tr('Opening {0} in Moonfin on {1}…', name, tvName) }; this._renderInfo();
    const over = () => this._jfRun !== run, played = () => playsIt().some(id => !had.has(id)) || (!wasOn && onTv());
    await this._waitFn(() => over() || this._jfCancel || played() || Date.now() > until, 60 * 60e3);
    if (over()) return; // another video was tapped: its own banner is up
    this._jfWait = this._jfAgain = this._jfRun = null;
    if (!this._jfCancel && played()) { this._toast(tr('Playing {0} on {1}', name, tvName)); if (this._info?.startsWith('jf')) this._closeSheet(); return; }
    this._renderInfo();
  }
  // `app: ask`: which app the videos open in, at the top of the Shows / Movies sheets; kept on this device
  _jfAppHTML() {
    if (E.mserver.jellyfin.tv?.app !== 'ask') return '';
    const cur = this._jfApp();
    return `<div class="jfseas mtabs jfapps" role="group" aria-label="${tr('Open videos on the TV with')}">${Object.entries(TV_APPS).map(([k, n]) =>
      `<button class="${k === cur ? 'on' : ''}" aria-pressed="${k === cur}" data-act="jfapp" data-k="${k}">${ic(k === 'moonfin' ? 'mdi:moon-waning-crescent' : 'mdi:jellyfish')}${tr('Play in {0}', n)}</button>`).join('')}</div>`;
  }
  // the waiting banner at the top of the Jellyfin sheets
  _jfWaitHTML() {
    const w = this._jfWait; if (!w) return '';
    // Moonfin has the video: what to do if it asks for something first, and Send again (it keeps the video for 5 minutes)
    if (w.app === 'moonfin') return `<div class="jfwait jfmf" role="status"><div class="jfwm">${ic('mdi:loading', 'spin')}<span>${esc(w.msg)}</span></div>
      <div class="jfwh">${tr("If Moonfin asks for a PIN, who's watching or to sign in, answer on the TV: the video starts by itself after that.")}</div>
      <div class="jfwb"><button class="pill" data-act="jfagain">${ic('mdi:refresh')}<span>${tr('Send again')}</span></button><button class="pill" data-act="jfcancel"><span>${tr('Close')}</span></button></div></div>`;
    const admin = this._hass?.user?.is_admin;
    // Quick Connect (jellyfin_tv.quick_connect): the TV's Jellyfin asks for a code; Play once it is signed in
    if (w.qc) return `<div class="jfwait jfqc" role="status"><div class="jfwm">${ic('mdi:account-key')}<span>${esc(w.msg)}</span></div>
      <div class="jfwb"><button class="pill on" data-act="jfqc">${ic('mdi:play')}<span>${tr("I've signed in · Play")}</span></button><button class="pill" data-act="jfcancel"><span>${tr('Cancel')}</span></button></div>
      <div class="jfwh">${tr('Approve the code shown on the TV in Jellyfin on your phone or in a browser: Settings → Quick Connect.')}</div></div>`;
    return `<div class="jfwait" role="status"><div class="jfwm">${ic('mdi:loading', 'spin')}<span>${esc(w.msg)}</span></div>
      ${w.busy ? '' : `<div class="jfwb">${admin && this._jfReconnect ? `<button class="pill" data-act="jfreconnect">${ic('mdi:refresh')}<span>${tr("Reconnect")}</span></button>` : ''}<button class="pill" data-act="jfcancel"><span>${tr("Cancel")}</span></button></div>
      <div class="jfwh">${admin ? tr('Reconnect reloads the Jellyfin integration, for when Home Assistant has stopped seeing Jellyfin apps.') : tr("Still nothing? Ask an admin to reload the Jellyfin integration.")}</div>`}</div>`;
  }
  _waitFn(pred, ms) {
    return new Promise(res => { const t0 = Date.now(); const chk = () => { if (pred()) return res(true); if (Date.now() - t0 > ms) return res(false); setTimeout(chk, 300); }; chk(); });
  }
  _jfHTML(head) {
    // ids in data-item: the Jellyfin item id to play; in data-kind (jfshow:): the show to open.
    // JellyHA's media source ids (media-source://jellyha/<entry>/item/<id> …): the item id is the Jellyfin GUID in it,
    // a show is kept as its whole id (encoded)
    const ha = E.mserver.jellyfin.view === 'jellyha'; // Jellyfin + JellyHA: the library comes from JellyHA
    const guid = x => (String(x || '').match(/[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/gi) || []).pop() || String(x || '');
    const k = this._info, id8 = x => ha ? guid(x) : String(x || '').replace('media-source://jellyfin/', '');
    const showKey = x => ha ? encodeURIComponent(x) : id8(x);
    const tt = x => ha ? String(x || '').replace(/\s*\(\)$/, '') : x; // JellyHA titles: "Name (2020)", "Name ()" with no year
    const wait = `<div class="jfgrid">${Array.from({ length: 9 }, () => `<div class="jfpo"><div class="jfimg skl"></div>${skl('75%', 10)}</div>`).join('')}</div>`;
    const img = (src, icon) => `<div class="jfimg">${ic(icon)}${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}</div>`;
    if (k === 'jflib:movies' || k === 'jflib:shows') {
      const movies = k.endsWith('movies');
      const libs = this._jfLibs(movies);
      const H = t => head(movies ? 'mdi:movie-open' : 'mdi:television-classic', movies ? tr("Movies") : tr("Shows"), t);
      if (!libs) return H('Jellyfin') + wait;
      let n = 0, loading = false;
      const secs = libs.map(l => {
        const d = this._jfBrowse(l.media_content_id); if (!d) { loading = true; return ''; }
        const items = (d.children || []).slice().sort((a, b) => a.title.localeCompare(b.title)); n += items.length;
        const grid = items.map(c => {
          const play = c.can_play && !c.can_expand;
          return `<button class="jfpo" ${play ? `data-act="jfplay" data-mk="${c.media_class === 'episode' ? 'episode' : 'movie'}"` : `data-act="info" data-kind="jfshow:${showKey(c.media_content_id)}"`} data-item="${id8(c.media_content_id)}" data-title="${esc(tt(c.title))}">
            ${img(c.thumbnail, movies ? 'mdi:movie-open' : 'mdi:television-classic')}${play ? `<i class="jfplayi">${ic('mdi:play')}</i>` : ''}<span>${esc(tt(c.title))}</span></button>`;
        }).join('');
        return `${libs.length > 1 ? `<div class="dsec">${esc(tc(l.title))} · ${items.length}</div>` : ''}<div class="jfgrid">${grid}</div>`;
      }).join('');
      return H(`${loading ? tr("Loading…") : tr('{0} in Jellyfin', n)} · ${movies ? tr('tap to play on {0}', E.mserver.jellyfin.tv?.name ? tc(E.mserver.jellyfin.tv.name) : this._jfTvName(this._jfLauncher())) : tr('tap a show for its episodes')}`) + (secs || wait);
    }
    if (k.startsWith('jfshow:')) {
      const sid = k.slice(7), id = ha ? decodeURIComponent(sid) : 'media-source://jellyfin/' + sid, show = this._jfBrowse(id);
      const back = `<button class="jfback" data-act="info" data-kind="jflib:shows">${ic('mdi:chevron-left')}${tr("Shows")}</button>`;
      if (!show) return head('mdi:television-classic', tr("Show"), 'Loading…') + back + wait;
      const kids = show.children || [];
      const direct = kids.filter(c => c.can_play && !c.can_expand), seasons = kids.filter(c => c.can_expand);
      const si = clamp(this._jfSeason?.[sid] ?? 0, 0, Math.max(0, seasons.length - 1));
      let eps = direct, loading = false;
      if (!direct.length && seasons.length) { const d = this._jfBrowse(seasons[si].media_content_id); if (d) eps = d.children || []; else loading = true; }
      const top = `<div class="jfshowh">${img(this._jfPoster(show, id, seasons[si]), 'mdi:television-classic')}<div><b>${esc(tt(show.title))}</b><span>${seasons.length ? `${seasons.length} season${seasons.length > 1 ? 's' : ''}` : ''}${eps.length ? `${seasons.length ? ' · ' : ''}${eps.length} episodes${seasons.length > 1 ? ' in this season' : ''}` : ''}</span><em>${tr("Tap an episode to play it on")} ${esc(E.mserver.jellyfin.tv?.name ? tc(E.mserver.jellyfin.tv.name) : this._jfTvName(this._jfLauncher()))}</em></div></div>`;
      const chips = seasons.length > 1 ? `<div class="jfseas">${seasons.map((c, i) => `<button class="${i === si ? 'on' : ''}" data-act="jfseason" data-show="${sid}" data-i="${i}">${esc(c.title)}</button>`).join('')}</div>` : '';
      const epT = c => ha ? String(c.title || '').replace(/^\d+\.\s*/, '') : c.title; // JellyHA numbers its episodes itself ("3. Name")
      const list = eps.map((c, i) => `<button class="jfep" data-act="jfplay" data-mk="episode" data-item="${id8(c.media_content_id)}" data-title="${esc(epT(c))}">
          ${img(c.thumbnail, 'mdi:play-circle-outline')}<div><b>${i + 1}. ${esc(epT(c))}</b></div>${ic('mdi:play', 'jfepp')}</button>`).join('');
      return head('mdi:television-classic', tt(show.title), 'Jellyfin') + back + top + chips + (loading ? wait : list || '<div class="wxwait">No episodes</div>');
    }
    return head('mdi:jellyfish', 'Jellyfin', '') + wait;
  }
  // every loaded config entry of Sonarr / Radarr (one per server), and a service of each, with its response
  async _arrEntries(d) {
    const c = this._arrE || (this._arrE = {}); if (c[d]?.length) return c[d];
    try { const r = await this._hass.callWS({ type: 'config_entries/get', domain: d }); c[d] = (r || []).filter(e => e.state === 'loaded').map(e => e.entry_id); } catch (e) { c[d] = []; }
    return c[d];
  }
  async _arrAll(d, sv, data = {}) {
    const ids = await this._arrEntries(d); if (!ids.length) return null;
    const out = await Promise.all(ids.map(id => this._hass.callService(d, sv, { entry_id: id, ...data }, undefined, false, true).then(r => r?.response || null).catch(() => null)));
    return out.some(Boolean) ? out.filter(Boolean) : null;
  }
  // the items of a service's response: { shows: { key: {…} } } / { movies: {…} } / { episodes: {…} }, whatever its key
  _arrItems(res) {
    const lists = r => { const k = ['episodes', 'movies', 'shows', 'queue', 'items'].find(x => r?.[x] && typeof r[x] === 'object'); return k ? [r[k]] : Object.values(r || {}).filter(v => v && typeof v === 'object'); };
    return (res || []).flatMap(r => lists(r)
      .flatMap(v => Array.isArray(v) ? v : Object.entries(v).map(([k, x]) => (x && typeof x === 'object' ? { _key: k, ...x } : { _key: k, progress: x }))));
  }
  // Radarr's wanted (missing) movies: monitored, out (released, or available as Radarr says) and with no file yet
  _radarrWanted(movies) {
    return Object.values(movies || {}).filter(m => m && m.monitored !== false && !m.has_file && (m.is_available ?? m.isAvailable ?? /^released$/i.test(String(m.status || ''))));
  }
  // the Wanted tile: Sonarr's wanted sensor and Radarr's missing movies (from radarr.get_movies), together
  _wantedCount() {
    const S = E.mserver, so = [S.sonarr.wanted, ...(S.sonarr.more || []).map(m => m.wanted)].filter(Boolean).map(id => this.n(id)).filter(x => x != null);
    const tv = so.length ? so.reduce((a, b) => a + b, 0) : null;
    // Radarr's part: the newest good answer, from the background load (_loadRadarrWanted) or the Wanted sheet's own load
    const got = [this._rWanted, this._wanted].filter(x => x?.mv && !x.err?.mv).sort((a, b) => b.at - a.at)[0];
    const mv = S.radarr.movies && got ? got.mv.length : null;
    return { tv, mv, all: tv == null && mv == null ? null : (tv || 0) + (mv || 0) };
  }
  // the Wanted tile's Radarr count, loaded in the background (no need to open the sheet): radarr.get_movies of every
  // Radarr server, again every 15 minutes or when a Radarr movies sensor changes; a failed load counts as unknown
  _radarrKey() { const R = E.mserver.radarr; return [R.movies, ...(R.more || []).map(m => m.movies)].filter(Boolean).map(id => this.s(id)?.state).join(); }
  _radarrWantedDue() {
    const R = this._rWanted; return !!E.mserver.radarr.movies && !this._rWantedBusy && !!this._hass && (!R || Date.now() - R.at > 15 * 60e3 || R.key !== this._radarrKey());
  }
  async _loadRadarrWanted() {
    if (!this._radarrWantedDue()) return; this._rWantedBusy = true;
    const key = this._radarrKey(), mv = await this._arrAll('radarr', 'get_movies');
    this._rWanted = { at: Date.now(), key, mv: mv ? this._radarrWanted(Object.assign({}, ...mv.map(r => r.movies || {}))) : null, err: { mv: !mv } };
    this._rWantedBusy = false; this._rerender('mserver');
  }
  // Wanted sheet: the Library "Wanted ›" tile → Shows (Sonarr's missing episodes, from sonarr.get_wanted, by show) and
  // Movies (Radarr's missing movies, from radarr.get_movies); a tab only shows when it has something
  async _loadWanted() {
    if (this._wantedBusy) return; this._wantedBusy = true;
    const S = E.mserver, n = String(this._wantedCount().tv);
    this._wanted = { at: Date.now(), n, eps: this._wanted?.eps || null, mv: this._wanted?.mv || null };
    const [tv, mv] = await Promise.all([
      S.sonarr.wanted ? this._arrAll('sonarr', 'get_wanted', { max_items: 100 }) : Promise.resolve([]),
      S.radarr.movies ? this._arrAll('radarr', 'get_movies') : Promise.resolve([]),
    ]);
    this._wanted = { at: Date.now(), n, eps: tv ? this._arrItems(tv) : [], mv: mv ? this._radarrWanted(Object.assign({}, ...mv.map(r => r.movies || {}))) : [], err: { tv: !tv && !!S.sonarr.wanted, mv: !mv && !!S.radarr.movies } };
    this._wantedBusy = false;
    if (this._info?.startsWith('wanted')) this._renderInfo();
    this._rerender('mserver');
  }
  // the Shows / Movies tabs of the Wanted and Queue sheets: only the kinds that have something; none when only one does
  _mTabs(sheet, counts, pick) {
    const ks = ['tv', 'mv'].filter(k => counts[k] > 0);
    const cur = ks.includes(this._mTab?.[sheet]) ? this._mTab[sheet] : ks.includes(pick) ? pick : ks[0] || 'tv';
    const bar = ks.length > 1 ? `<div class="jfseas mtabs" role="tablist">${ks.map(k => `<button class="${k === cur ? 'on' : ''}" role="tab" aria-selected="${k === cur}" data-act="mtab" data-s="${sheet}" data-k="${k}">${ic(k === 'tv' ? 'mdi:television-classic' : 'mdi:movie-open')}${k === 'tv' ? tr('Shows') : tr('Movies')} <b>${counts[k]}</b></button>`).join('')}</div>` : '';
    return { cur, bar, ks };
  }
  _wantedHTML(head) {
    const W = this._wanted, lang = this._loc(), pick = this._info.split(':')[1];
    const H = sub => head('mdi:magnify', tr("Wanted"), sub);
    const wait = `<div class="wtg"><div class="wth"><div class="muppo jfimg skl"></div><div class="mupt">${skl('70%', 16)}${skl('45%', 11, 'margin-top:6px')}</div></div>${Array.from({ length: 2 }, () => `<div class="wte">${skl('60%', 12)}${skl('100%', 10, 'margin-top:8px')}${skl('85%', 10, 'margin-top:5px')}</div>`).join('')}</div>`;
    if (!W?.eps || !W?.mv) return H(tr('Loading…')) + wait;
    const groups = new Map();
    for (const e of W.eps) { const k = e.series_title || 'Unknown'; (groups.get(k) || groups.set(k, []).get(k)).push(e); }
    const nTv = W.eps.length, nMv = W.mv.length;
    if (!nTv && !nMv) {
      const err = W.err?.tv || W.err?.mv;
      return H(err ? tr("Couldn't reach Sonarr / Radarr") : tr("Nothing missing")) + `<div class="mempty">${ic('mdi:check-circle-outline')}${err ? tr("Sonarr / Radarr did not answer.") : tr("Everything monitored that is out is downloaded.")}</div>`;
    }
    const { cur, bar } = this._mTabs('wanted', { tv: nTv, mv: nMv }, pick);
    const day = d => { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }); };
    const sub = [nTv ? (nTv === 1 ? tr('1 episode') : tr('{0} episodes', nTv)) : '', nMv ? (nMv === 1 ? tr('1 movie') : tr('{0} movies', nMv)) : ''].filter(Boolean).join(' · ');
    if (cur === 'mv') {
      const body = W.mv.slice().sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title))).map(m => {
        const po = m.images?.poster, rel = m.digital_release || m.physical_release || m.in_cinemas;
        return `<div class="wtg wmv"><div class="wth">${m.images?.fanart ? `<div class="mupbg" style="background-image:url('${esc(this._img(m.images.fanart, 780))}')"></div>` : ''}
          <div class="muppo jfimg">${ic('mdi:movie-open')}${po ? `<img src="${esc(this._img(po, 342))}" alt="" loading="lazy">` : ''}</div>
          <div class="mupt"><b>${esc(m.title || '')}</b><span>${tr('Not downloaded yet')}</span><em>${esc([m.year, m.studio, rel ? day(rel) : '', m.runtime ? tr('{0} min', m.runtime) : ''].filter(Boolean).join(' · '))}</em></div></div>
          ${m.overview ? `<div class="wte"><p>${esc(m.overview)}</p></div>` : ''}</div>`;
      }).join('');
      return H(sub) + bar + body + `<div class="swnote">${ic('mdi:information-outline')}${tr("Released, monitored movies Radarr hasn't downloaded yet. Radarr keeps searching for them automatically.")}</div>`;
    }
    const body = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([show, eps]) => {
      const f = eps[0], po = f.images?.poster;
      eps.sort((a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number);
      return `<div class="wtg">
        <div class="wth">${f.images?.fanart ? `<div class="mupbg" style="background-image:url('${esc(this._img(f.images.fanart, 780))}')"></div>` : ''}
          <div class="muppo jfimg">${ic('mdi:television-classic')}${po ? `<img src="${esc(this._img(po, 342))}" alt="" loading="lazy">` : ''}</div>
          <div class="mupt"><b>${esc(show)}</b><span>${eps.length === 1 ? tr('1 missing episode') : tr('{0} missing episodes', eps.length)}</span><em>${esc([f.network, f.series_year, f.series_status ? tc(f.series_status) : ''].filter(Boolean).join(' · '))}</em></div></div>
        ${eps.map(e => `<div class="wte"><div class="wtei"><b>${esc(e.episode_identifier || '')}</b><span>${esc(e.title || 'TBA')}</span><em>${e.air_date ? tr('Aired {0}', esc(day(e.air_date_utc || e.air_date))) : ''}${e.runtime ? ` · ${bidi(tr('{0} min', e.runtime))}` : ''}${e.monitored === false ? ` · ${tr('not monitored')}` : ''}</em></div>
          ${e.overview ? `<p>${esc(e.overview)}</p>` : ''}</div>`).join('')}
      </div>`;
    }).join('');
    return H(sub) + bar + body + `<div class="swnote">${ic('mdi:information-outline')}${tr("Aired, monitored episodes Sonarr hasn't downloaded yet. Sonarr keeps searching for them automatically.")}</div>`;
  }
  // Download queue sheet: the queue rows → what Sonarr (Shows) and Radarr (Movies) are downloading, from
  // sonarr.get_queue / radarr.get_queue (each server); the queue sensors' own list when those aren't there
  async _loadQueue() {
    if (this._mqBusy) return; this._mqBusy = true;
    const S = E.mserver, each = (o, k) => [o[k], ...(o.more || []).map(m => m[k])].filter(Boolean);
    const fromSensor = o => each(o, 'queue').flatMap(id => Object.entries(this.s(id)?.attributes || {})
      .filter(([k]) => !['unit_of_measurement', 'friendly_name', 'icon', 'state_class', 'device_class'].includes(k)).map(([k, v]) => ({ _key: k, progress: v })));
    const [tv, mv] = await Promise.all([
      S.sonarr.queue ? this._arrAll('sonarr', 'get_queue') : Promise.resolve(null),
      S.radarr.queue ? this._arrAll('radarr', 'get_queue') : Promise.resolve(null),
    ]);
    this._mq = { at: Date.now(), tv: tv ? this._arrItems(tv) : fromSensor(S.sonarr), mv: mv ? this._arrItems(mv) : fromSensor(S.radarr), live: { tv: !!tv, mv: !!mv } };
    this._mqBusy = false;
    this._rerender('mserver'); // the card's queue rows show each download's state from it
    if (this._info?.startsWith('queue')) this._renderInfo();
  }
  // a Sonarr / Radarr queue item's state → [label, colour]: tracked_download_state (downloading, importPending, importing,
  // imported, failedPending, failed) first, then status (queued, paused, delay, completed, warning…); with no item, from the bar
  _qState(x, pct) {
    const td = String(x?.tracked_download_state || '').toLowerCase(), st = String(x?.status || '').toLowerCase(), ts = String(x?.tracked_download_status || '').toLowerCase();
    if (/fail/.test(td) || /fail|error/.test(st) || ts === 'error') return ['Failed', '#f87171'];
    if (td === 'importpending') return [ts === 'warning' ? 'Needs attention' : 'Waiting to import', '#fbbf24'];
    if (td === 'importing') return ['Importing', '#a78bfa'];
    if (td === 'imported') return ['Imported', '#34d399'];
    if (/warn/.test(st) || ts === 'warning') return ['Needs attention', '#fbbf24'];
    if (st === 'paused') return ['Paused', '#94a3b8'];
    if (/queued|delay|downloadclientunavailable/.test(st)) return ['Queued', '#94a3b8'];
    if (st === 'completed' || (!x && pct != null && pct >= 100)) return ['Downloaded', '#34d399'];
    return ['Downloading', '#60a5fa'];
  }
  _queueHTML(head) {
    const S = E.mserver, Q = this._mq, pick = this._info.split(':')[1];
    if (!Q || Date.now() - Q.at > 30e3) setTimeout(() => this._loadQueue());
    const H = sub => head('mdi:download', tr('Download queue'), sub);
    if (!Q) return H(tr('Loading…')) + Array.from({ length: 3 }, () => `<div class="mqi"><div class="muppo jfimg skl"></div><div>${skl('70%', 13)}${skl('45%', 10, 'margin-top:6px')}${skl('100%', 5, 'margin-top:10px')}</div></div>`).join('');
    const sum = o => [o.queue, ...(o.more || []).map(m => m.queue)].filter(Boolean).map(id => this.n(id)).filter(x => x != null).reduce((a, b) => a + b, 0);
    // a queue sensor counts more than its list shows (the list can be empty): the count stands for the tab
    const nTv = Math.max(Q.tv.length, Q.live.tv ? 0 : sum(S.sonarr)), nMv = Math.max(Q.mv.length, Q.live.mv ? 0 : sum(S.radarr));
    if (!nTv && !nMv) return H(tr('Nothing downloading')) + `<div class="mempty">${ic('mdi:check-circle-outline')}${tr('The Sonarr and Radarr queues are empty.')}</div>`;
    const { cur, bar } = this._mTabs('queue', { tv: nTv, mv: nMv }, pick);
    const list = cur === 'mv' ? Q.mv : Q.tv;
    const pct = x => { const p = parseFloat(x.progress); if (!isNaN(p)) return clamp(p, 0, 100); const sz = +x.size, sl = +(x.size_left ?? x.sizeleft); return sz > 0 && !isNaN(sl) ? clamp((1 - sl / sz) * 100, 0, 100) : null; };
    const left = v => { const m = /^(?:(\d+)\.)?(\d+):(\d+)(?::(\d+))?/.exec(String(v || '')); if (!m) return ''; const min = (+(m[1] || 0)) * 1440 + (+m[2]) * 60 + (+m[3]);
      return min < 1 ? tr('{0} min left', '<1') : min < 60 ? tr('{0} min left', min) : tr('{0} left', `${tr('{0} h', Math.floor(min / 60))}${min % 60 ? ` ${tr('{0} min', min % 60)}` : ''}`); };
    const gb = b => { b = +b; return !b ? '' : b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.round(b / 1e6)} MB`; };
    const ep = x => x.episode_identifier || (x.season_number != null && x.episode_number != null ? `S${String(x.season_number).padStart(2, '0')}E${String(x.episode_number).padStart(2, '0')}` : '');
    const rows = list.map(x => ({ x, p: pct(x) })).sort((a, b) => (b.p ?? -1) - (a.p ?? -1)).map(({ x, p }) => {
      const tv = cur === 'tv', po = x.images?.poster;
      const title = tv ? (x.series_title || x.series?.title || x.title || x._key) : (x.title || x.movie?.title || x._key);
      const sub = tv ? [ep(x), x.episode_title || x.episode?.title].filter(Boolean).join(' · ') : [x.year, x.quality?.name || x.quality].filter(v => v && typeof v !== 'object').join(' · ');
      // Sonarr / Radarr name states in camelCase (importPending): keep the case so pretty() splits the words
      const raw = String(x.tracked_download_state || x.status || ''), st = raw.toLowerCase(), warn = /warn|fail|error|stalled/.test(`${st} ${x.tracked_download_status || ''}`);
      const info = [p != null ? `${p.toFixed(0)}%` : '', raw ? pretty(raw.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()) : '', left(x.time_left || x.timeleft), x.size ? gb(x.size) : ''].filter(Boolean).join(' · ');
      return `<div class="mqi ${warn ? 'warn' : ''}"><div class="muppo jfimg">${ic(tv ? 'mdi:television-classic' : 'mdi:movie-open')}${po ? `<img src="${esc(this._img(po, 154))}" alt="" loading="lazy">` : ''}</div>
        <div><b>${esc(title || '')}</b>${sub ? `<span>${esc(sub)}</span>` : ''}<div class="jfbar"><i style="width:${(p ?? 0).toFixed(1)}%"></i></div><em>${esc(info)}</em></div></div>`;
    }).join('') || `<div class="mempty">${ic('mdi:information-outline')}${tr('{0} in the queue, but Home Assistant does not list them.', cur === 'mv' ? nMv : nTv)}</div>`;
    const sub = [nTv ? (nTv === 1 ? tr('1 episode') : tr('{0} episodes', nTv)) : '', nMv ? (nMv === 1 ? tr('1 movie') : tr('{0} movies', nMv)) : ''].filter(Boolean).join(' · ');
    return H(sub) + bar + rows;
  }
  // Torrents sheet (tap Active torrents on the Media Server card): qBittorrent's torrents from Home Assistant's
  // qbittorrent.get_torrents action (2024.8+), one call per qBittorrent server, Active and All; read again every 10 s while open
  _qbtDevices() {
    const Q = E.mserver.qbt, ents = this._hass?.entities || {};
    return [Q, ...(Q.more || [])].map(o => { const id = o.active || o.all || o.down, d = ents[id]?.device_id, dv = this._hass?.devices?.[d];
      return d ? { id: d, name: tc((dv && this._dvName(d)) || 'qBittorrent') } : null; }).filter(Boolean);
  }
  async _loadTorrents() {
    if (this._qtBusy || !this._hass) return; this._qtBusy = true;
    const devs = this._qbtDevices(), has = !!this._hass.services?.qbittorrent?.get_torrents;
    const list = r => { const t = r?.torrents && typeof r.torrents === 'object' ? r.torrents : r || {}; return Object.entries(t).filter(([, v]) => v && typeof v === 'object').map(([name, v]) => ({ name, ...v })); };
    const get = (d, f) => this._hass.callService('qbittorrent', 'get_torrents', { device_id: d.id, torrent_filter: f }, undefined, false, true)
      .then(r => list(r?.response).map(x => ({ ...x, server: d.name })), () => null);
    let active = [], all = [], failed = false;
    if (has && devs.length) {
      const res = await Promise.all(devs.flatMap(d => [get(d, 'active'), get(d, 'all')]));
      failed = res.every(r => r == null);
      res.forEach((r, i) => (i % 2 ? all : active).push(...(r || [])));
    }
    this._qt = { at: Date.now(), active, all, none: !has || !devs.length, failed, multi: devs.length > 1 };
    this._qtBusy = false;
    this._rerender('mserver'); // the card's Active torrents tile counts from the same list
    if (this._info?.startsWith('torrents')) this._renderInfo();
  }
  _torrentsHTML(head) {
    const T = this._qt, Q = E.mserver.qbt, lang = this._loc();
    if (!T || Date.now() - T.at > 10e3) setTimeout(() => this._loadTorrents());
    const each = k => [Q[k], ...(Q.more || []).map(m => m[k])].filter(Boolean).map(id => this.n(id)).filter(x => x != null);
    const mbs = k => { const v = each(k); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    const dn = mbs('down'), up = mbs('up'), ratio = each('ratio')[0];
    const speeds = [dn != null ? `↓ ${dn.toFixed(1)} MB/s` : '', up != null ? `↑ ${up.toFixed(1)} MB/s` : '', ratio != null ? tr('ratio {0}', ratio.toFixed(2)) : ''].filter(Boolean).join(' · ');
    const H = sub => head('mdi:magnet', tr('Torrents'), sub);
    if (!T) return H(tr('Loading…')) + Array.from({ length: 3 }, () => `<div class="mqi"><div class="muppo jfimg skl"></div><div>${skl('70%', 13)}${skl('45%', 10, 'margin-top:6px')}${skl('100%', 5, 'margin-top:10px')}</div></div>`).join('');
    if (T.none || T.failed) return H(speeds) + `<div class="mempty">${ic('mdi:information-outline')}${tr(T.none ? 'The torrent list needs the qBittorrent integration of Home Assistant 2024.8 or newer.' : 'qBittorrent did not answer. Try again in a moment.')}</div>`;
    // qBittorrent's states → what the row says, its colour and icon
    const ST = s => { s = String(s || '');
      if (s === 'missingFiles') return ['Files missing', '#f87171', 'mdi:file-alert', 0];
      if (s === 'error') return ['Error', '#f87171', 'mdi:alert-circle', 0];
      if (/^(downloading|forcedDL|metaDL|forcedMetaDL|allocating)$/.test(s)) return [/meta/i.test(s) ? 'Getting info' : 'Downloading', '#60a5fa', 'mdi:arrow-down-bold-circle', 1];
      if (s === 'stalledDL') return ['Stalled', '#fbbf24', 'mdi:timer-sand', 2];
      if (/^(uploading|forcedUP)$/.test(s)) return ['Seeding', '#34d399', 'mdi:arrow-up-bold-circle', 3];
      if (/^(checking|moving)/.test(s) || /^checking/.test(s)) return ['Checking', '#a78bfa', 'mdi:progress-check', 4];
      if (/^queued/.test(s)) return ['Queued', '#94a3b8', 'mdi:tray-full', 5];
      if (s === 'stalledUP') return ['Seeding (idle)', '#6ee7b7', 'mdi:check-circle-outline', 6];
      if (/^(paused|stopped)UP$/.test(s)) return ['Completed', '#94a3b8', 'mdi:check-circle', 7];
      if (/^(paused|stopped)DL$/.test(s)) return ['Paused', '#94a3b8', 'mdi:pause-circle', 8];
      return [tc(pretty(s || 'unknown')), '#94a3b8', 'mdi:help-circle-outline', 9]; };
    const eta = v => { const m = /^(\d+):(\d+):(\d+)$/.exec(String(v || '')); if (!m) return ''; const min = +m[1] * 60 + +m[2] + (+m[3] > 0 ? 1 : 0); if (!min || +m[1] >= 2400) return '';
      return min < 60 ? tr('{0} min left', min) : min < 1440 ? tr('{0} left', `${tr('{0} h', Math.floor(min / 60))}${min % 60 ? ` ${tr('{0} min', min % 60)}` : ''}`) : tr('{0} left', tr('{0} days', Math.round(min / 1440))); };
    const added = v => { const t = Date.parse(String(v || '').replace(' ', 'T')); return isNaN(t) ? '' : tr('added {0}', ago(new Date(t).toISOString(), lang)); };
    const pick = this._mTab?.torrents || (T.active.length ? 'active' : 'all');
    const tabs = `<div class="jfseas mtabs" role="tablist">${[['active', 'Active', 'mdi:swap-vertical-bold', T.active.length], ['all', 'All', 'mdi:format-list-bulleted', T.all.length]].map(([k, n, i, c]) => `<button class="${k === pick ? 'on' : ''}" role="tab" aria-selected="${k === pick}" data-act="mtab" data-s="torrents" data-k="${k}">${ic(i)}${tr(n)} <b>${c}</b></button>`).join('')}</div>`;
    const list = (pick === 'active' ? T.active : T.all).map(x => ({ x, st: ST(x.status ?? x.state), p: Math.max(0, Math.min(100, parseFloat(x.percent_done ?? x.progress) || 0)) }))
      .sort((a, b) => a.st[3] - b.st[3] || b.p - a.p || String(b.x.added_date || '').localeCompare(String(a.x.added_date || '')));
    const rows = list.map(({ x, st: [label, col, icon], p }) => {
      const info = [p < 100 ? `${p.toFixed(p >= 10 ? 0 : 1)}%` : '', p < 100 ? eta(x.eta) : '', x.ratio != null && x.ratio !== '' ? tr('ratio {0}', x.ratio) : '', added(x.added_date), T.multi ? x.server : ''].filter(Boolean).join(' · ');
      return `<div class="mqi qti"><div class="muppo jfimg" style="--c:${col}">${ic(icon)}</div>
        <div><b>${esc(x.name)}</b><span class="qts" style="--c:${col}">${tr(label)}</span><div class="jfbar"><i style="width:${p.toFixed(1)}%;background:${col}"></i></div><em>${esc(info)}</em></div></div>`;
    }).join('') || `<div class="mempty">${ic('mdi:sleep')}${tr(pick === 'active' ? 'Nothing is downloading or seeding right now.' : 'No torrents in qBittorrent.')}</div>`;
    return H(speeds || (T.all.length === 1 ? tr('1 torrent') : tr('{0} torrents', T.all.length))) + tabs + rows;
  }
  // the Media card's own buttons (panels.media.buttons): a tile each, with the name and icon given in the editor (else the
  // entity's). A switch, light or fan turns on / off (lit while on); a button is pressed; a script or scene runs.
  // Set to two presses (data-confirm), the first tap only asks to tap again (turning off stays one tap), as the pumps.
  _mediaButtons(tv) {
    const list = E.media.buttons.filter(b => this.s(b.id) && this._forTv(b.tvs, tv)); if (!list.length) return '';
    return `<div class="tiles mbtns">${list.map(b => {
      const st = this.s(b.id), d = b.id.split('.')[0], a = st.attributes;
      const act = d === 'button' || d === 'input_button' ? 'press' : d === 'script' || d === 'scene' ? 'run' : 'toggle', on = act === 'toggle' && this.on(b.id);
      const bad = act === 'toggle' ? BAD.includes(st.state) : st.state === 'unavailable'; // a button or scene never pressed reads "unknown": it still works
      const icon = b.icon || a.icon || domIcon(d, st.state, a);
      const lc = d === 'light' && lightCss(st); // a light's button in its real colour
      return `<button class="tile ${on ? 'on' : ''} ${bad ? 'na' : ''}${lc ? ` tint" style="--lc:${lc}` : ''}" data-act="${act}" data-id="${b.id}"${b.confirm ? ' data-confirm="1"' : ''}>${ic(icon)}<span>${esc(b.name || tc(a.friendly_name || b.id))}</span></button>`;
    }).join('')}</div>`;
  }
  // ---------- Screen time (E.media.screens): one row each on the Media card; a tap opens its sheet ----------
  // what one screen time shows: its name (the one given in the editor; with several and none given, the watched-today
  // entity's name, so the Rename sheet lists it; with one and none given, "Watched today"), the time watched and the
  // day's limit (read from its Daily limit picker's option), and its status (screentime.js)
  _stInfo(x, several) {
    const used = durSec(this.s(x.timer)), def = x.selects.find(o => o.def);
    const lim = def ? textSec(this.v(def.id)) : null;
    const has = id => !!id && !!this.s(id);
    const st = stStatus({ used, lim, blocked: has(x.block) && this.on(x.block), allowed: has(x.force) && this.on(x.force) });
    const name = x.name || (several ? tc(this.s(x.timer)?.attributes.friendly_name || x.timer) : tr('Watched today'));
    const col = { blocked: '#fb7185', allowed: '#2dd4bf', over: '#f43f5e', low: '#fb7185', some: '#fbbf24', ok: '#f472b6' }[st.kind] || '#94a3b8';
    const pill = { blocked: `${ic('mdi:lock')}${tr('Blocked')}`, allowed: `${ic('mdi:lock-open-variant')}${tr('Allowed')}`, over: tr('Time is up') }[st.kind]
      ?? (st.left != null ? esc(tr('{0} left', fmtDur(st.left, tr))) : '');
    const detail = used == null ? '—' : lim ? tr('{0} of {1}', fmtDur(used, tr), fmtDur(lim, tr)) : fmtDur(used, tr);
    const face = x.icon ? ic(x.icon) : x.name ? esc(Array.from(x.name)[0].toUpperCase()) : ic('mdi:youtube');
    return { used, lim, st, name, col, pill, detail, face, has };
  }
  // the Screen time section: a heading with what needs a look (blocked, almost out), then one row per screen time
  // tv: the TV shown on the card; a screen time linked to another TV is left out (its index k stays the one in the list)
  _stRows(tv) {
    const L = E.media.screens, K = L.map((x, k) => k).filter(k => this._forTv(L[k].tvs, tv)); if (!K.length) return '';
    const I = L.map(x => this._stInfo(x, L.length > 1));
    const nb = K.filter(k => I[k].st.kind === 'blocked').length, nl = K.filter(k => ['low', 'over'].includes(I[k].st.kind)).length;
    const sum = [nb ? tr('{0} blocked', nb) : '', nl ? tr('{0} almost out', nl) : ''].filter(Boolean).join(' · ');
    return `<div class="yt"><div class="ysh"><b>${tr('Screen time')}</b>${sum ? `<span>${esc(sum)}</span>` : ''}</div>
      ${K.map(k => { const x = L[k], i = I[k]; return `<button class="yrow ${i.st.kind}" data-act="stopen" data-k="${k}" data-id="${x.timer}" style="--c:${i.col}">
        <span class="yav">${i.face}</span>
        <span class="ymid"><span class="ytop"><b>${esc(i.name)}</b><em>${esc(i.detail)}</em></span><span class="bar"><i style="width:${i.st.pct.toFixed(1)}%"></i></span></span>
        ${i.pill ? `<span class="pill">${i.pill}</span>` : ''}${ic('mdi:chevron-right', 'ychev')}</button>`; }).join('')}
    </div>`;
  }
  // a screen time's sheet: today's time against the limit, Access (By limit / Block now / Allow anyway: one choice for
  // its Block and Force Unblock switches, the options it has switches for), its limit pickers, its history
  _stSheet(head, k) {
    const L = E.media.screens, x = L[k]; if (!x) return head('mdi:timer-sand', tr('Screen time'), '');
    const i = this._stInfo(x, L.length > 1), mode = i.st.kind === 'blocked' ? 'block' : i.st.kind === 'allowed' ? 'allow' : 'limit';
    const modes = [['limit', 'By limit', true], ['block', 'Block now', i.has(x.block)], ['allow', 'Allow anyway', i.has(x.force)]].filter(m => m[2]);
    const picks = x.selects.map(o => this.pickChip(o.id, 'select', o.name || (o.def ? 'Daily limit' : this.s(o.id)?.attributes.friendly_name || o.id), o.icon || 'mdi:timer-sand', !!o.name)).join('');
    return head(x.icon || 'mdi:timer-sand', i.name, tr('Screen time today'))
      + `<div class="ysum" style="--c:${i.col}"><div><b>${esc(i.used == null ? '—' : fmtDur(i.used, tr))}</b><span>${i.lim ? esc(tr('of {0}', fmtDur(i.lim, tr))) : ''}</span>${i.pill ? `<em>${i.pill}</em>` : ''}</div><div class="bar"><i style="width:${i.st.pct.toFixed(1)}%"></i></div></div>`
      + (modes.length > 1 ? `<div class="ysec">${tr('Access')}</div><div class="yseg" role="group" aria-label="${tr('Access')}">${modes.map(([m, n]) => `<button class="${m === mode ? 'on' : ''}" aria-pressed="${m === mode}" data-act="stacc" data-k="${k}" data-mode="${m}">${tr(n)}</button>`).join('')}</div>` : '')
      + (picks ? `<div class="ysec">${tr('Limits')}</div><div class="picks col">${picks}</div>` : '')
      + `<button class="lrow" data-act="more" data-id="${x.timer}">${ic('mdi:chart-timeline-variant')}<span>${tr('History')}</span>${ic('mdi:chevron-right')}</button>`;
  }
  // ---------- Apps used today (appuse.js): a button on the Media card; its popup lists the shown TV's apps, how long each
  // was on screen since midnight, and how much of a limit that is. Read from the TVs' history when it opens, then every minute.
  async _apuLoad(ids) {
    if (this._apuBusy) return; this._apuBusy = true;
    const now = Date.now(), from = new Date().setHours(0, 0, 0, 0), key = ids.join(); let rows = this._apu?.key === key && this._apu.from === from ? this._apu.rows : {}, err = false;
    try { // with attributes: the app is one
      const r = await this._hass.callWS({ type: 'history/history_during_period', start_time: new Date(from).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: false, no_attributes: false, significant_changes_only: false });
      rows = Object.fromEntries(ids.map(id => [id, historyRows(r?.[id])]));
    } catch (e) { err = true; console.warn('sweet-home apps used today', e); }
    this._apu = { at: now, from, key, rows, err }; this._apuBusy = false;
    if (this._info?.startsWith('apps:')) this._renderInfo();
  }
  _appsSheet(head, tv) {
    const tvs = [...new Set([tv, ...this._tvList().map(x => x.id)])], ids = [...new Set([...tvs, ...E.media.limits.map(x => x.tracker).filter(Boolean)])], from = new Date().setHours(0, 0, 0, 0), now = Date.now(), key = ids.join();
    const A = this._apu?.key === key && this._apu.from === from ? this._apu : null, nameOf = id => (E.media.tvs || []).find(x => x.id === id)?.name || tc(this.s(id)?.attributes.friendly_name || id);
    let name = nameOf(tv);
    if (!A || now - A.at > 60e3) setTimeout(() => this._apuLoad(ids));
    const H = sub => head('mdi:apps', tr('Apps used today'), sub);
    if (!A) return H(name) + `<div class="mempty">${ic('mdi:timer-sand')}${tr('Loading…')}</div>`;
    // the history, then what the TV does now (the recorder writes a few seconds late)
    const T = Object.fromEntries(tvs.map(id => { const L = A.rows[id] || [], st = this.s(id), t = Date.parse(st?.last_updated || st?.last_changed) || 0;
      return [id, appTimes(st && t > (L[L.length - 1]?.t ?? 0) + 500 ? [...L, { s: st.state, a: st.attributes, t }] : L, from, now)]; }));
    const names = appNaming(E.media.appNames); // the apps' names given on this dashboard
    const D = appList(tv, T, E.media.limits, { used: id => durSec(this.s(id)), lim: id => textSec(this.v(id)), known: [...(this.s(tv)?.attributes.source_list || []), ...Object.keys(names.names)], said: names.said });
    name = D.tvs.map(nameOf).join(', ');
    if (!D.rows.length) return H(name) + `<div class="mempty">${ic(A.err ? 'mdi:alert-circle-outline' : 'mdi:television-off')}${tr(A.err ? 'Couldn’t read the TV’s history.' : 'No apps used on this TV today.')}</div>`;
    const col = (pct, limited) => (!limited ? '#f472b6' : pct >= 100 ? '#f43f5e' : pct >= 80 ? '#fbbf24' : '#f472b6'), all = D.lim ? D.total / D.lim * 100 : 0;
    // a tracker made today has counted since then only: the apps, read from the history, show more
    const born = D.day?.tracker ? A.rows[D.day.tracker]?.[0]?.t : null, since = born > from + 60e3 ? new Date(born).toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' }) : null;
    const row = x => {
      const nm = names.show(x.name) || tr('Other'), icon = appIcon(x.name) || appIcon(nm);
      const of = x.own ? tr('of its own limit: {0} of {1}', fmtDur(x.used, tr), fmtDur(x.lim, tr)) + (x.counted ? '' : ` · ${tr('Not in the total')}`) : !x.counted ? tr('Not counted') : x.lim != null ? tr('of the daily limit') : tr('of today’s time');
      return `<div class="yrow apu${x.pct == null ? ' off' : ''}" style="--c:${col(x.pct, x.lim != null)}"><span class="yav">${icon ? ic(icon) : x.name ? esc(Array.from(nm)[0].toUpperCase()) : ic('mdi:application-outline')}</span>
        <span class="ymid"><span class="ytop"><b><bdi>${esc(nm)}</bdi></b><em>${esc(fmtDur(x.sec, tr))}</em></span>${x.pct == null ? '' : `<span class="bar"><i style="width:${Math.min(100, x.pct).toFixed(1)}%"></i></span>`}<small>${x.now ? `<u>${tr('On now')}</u> · ` : ''}${esc(of)}</small></span>
        ${x.pct == null ? '' : `<b class="apct">${Math.round(x.pct)}%</b>`}</div>`;
    };
    // the apps that don't count: folded under one button, closed each time the popup opens
    const off = D.rows.filter(x => x.pct == null), open = !!this._apuMore;
    const fold = off.length ? `<button class="almore" data-act="apumore" aria-expanded="${open}">${open ? tr('Show less') : tr('Not counted ({0})', off.length)}</button>${open ? `<div class="yt">${off.map(row).join('')}</div>` : ''}` : '';
    return H(name)
      + `<div class="ysum" style="--c:${col(all, D.lim)}"><div><b>${esc(fmtDur(D.total, tr))}</b><span>${D.lim ? esc(tr('of {0}', fmtDur(D.lim, tr))) : ''}</span>${D.lim ? `<em>${Math.round(all)}%</em>` : ''}</div>${D.lim ? `<div class="bar"><i style="width:${Math.min(100, all).toFixed(1)}%"></i></div>` : ''}</div>`
      + `<div class="yt">${D.rows.filter(x => x.pct != null).map(row).join('')}</div>` + fold
      + (since ? `<div class="cchn">${ic('mdi:information-outline')}<span>${esc(tr('The tracker was made today and has counted since {0}: the total is complete from tomorrow.', since))}</span></div>` : '')
      + (D.lim == null && !D.rows.some(x => x.own) ? `<div class="cchn">${ic('mdi:information-outline')}<span>${tr('No daily limit is set for this TV: the percentages are shares of today’s time.')}</span></div>` : '');
  }
  // Access chosen in the sheet: By limit turns both switches off, Block now the Block switch on (and Force Unblock off),
  // Allow anyway Force Unblock on (and Block off)
  _stAccess(k, mode) {
    const x = E.media.screens[k]; if (!x) return;
    const set = (id, on) => { if (id && this.s(id) && this.on(id) !== on) this.call('homeassistant', on ? 'turn_on' : 'turn_off', { entity_id: id }); };
    set(x.block, mode === 'block'); set(x.force, mode === 'allow');
  }
  // ---------- the TVs (E.media.tvs): one tab each ----------
  // the TV shown: the one picked (a tab, or a TV tapped in 3D) while it is still there; else one that plays, then one
  // paused, then the one last picked on this device, then the first
  _tvList() { return (E.media.tvs || []).filter(t => this.s(t.id)); }
  _tvSel() {
    const L = this._tvList(), has = id => id && L.some(t => t.id === id); if (has(this._tvId)) return this._tvId;
    const v = t => this.v(t.id), last = devGet('tv');
    return (L.find(t => v(t) === 'playing') || L.find(t => v(t) === 'paused') || (has(last) && L.find(t => t.id === last)) || L[0])?.id || E.media.tv;
  }
  // something linked to TVs (a screen time, a button) shows on the tab of the TV shown: linked to none, or to TVs the card
  // doesn't have, it shows on every tab
  _forTv(tvs, tv) { return !tvs?.length || tvs.includes(tv) || !tvs.some(id => (E.media.tvs || []).some(t => t.id === id)); }
  // a TV's screen time, for the dot on its tab: 'out' (blocked or time is up), 'low' (almost out) or ''
  _tvSt(id) {
    const ks = E.media.screens.filter(x => x.tvs?.includes(id)).map(x => this._stInfo(x, true).st.kind);
    return ks.some(k => k === 'blocked' || k === 'over') ? 'out' : ks.includes('low') ? 'low' : '';
  }
  _tvPick(id, keep = true) { this._tvId = id; if (keep) devSet('tv', id); this._rerender('media'); }
  _tvTabs(sel) {
    const L = this._tvList(); if (L.length < 2) return '';
    const dot = v => (v === 'playing' ? 'play' : v === 'paused' ? 'pause' : BAD.includes(v) || ['off', 'standby'].includes(v) ? 'off' : 'idle');
    return `<div class="tvt${L.length > 4 ? ' many' : ''}" role="tablist" aria-label="${tr('TVs')}">${L.map(t => { const v = this.v(t.id), on = t.id === sel;
      const st = this._tvSt(t.id), say = st === 'out' ? tr('Screen time is up') : st === 'low' ? tr('Screen time almost out') : '';
      return `<button class="${on ? 'on' : ''} ${dot(v)}" role="tab" aria-selected="${on}" data-act="tvsel" data-id="${esc(t.id)}" title="${esc(t.name + (say ? ' · ' + say : ''))}"><b><i aria-hidden="true"></i><span>${esc(t.name)}</span>${st ? `<u class="std ${st}" aria-label="${esc(say)}"></u>` : ''}</b><em>${esc(v ? tr(pretty(v)) : '—')}</em></button>`; }).join('')}</div>`;
  }
  _rMedia() {
    const M = { ...E.media, tv: this._tvSel() }; const tv = this.s(M.tv);
    const L = this._tvList(), nPlay = L.filter(t => this.v(t.id) === 'playing').length;
    const playing = tv?.state === 'playing';
    const a = tv?.attributes || {};
    const pic = a.entity_picture;
    const title = a.media_title || a.app_name || tc(a.friendly_name || 'TV');
    const sub = [a.media_artist, a.app_name].filter(x => x && x !== (a.media_title || a.app_name)).join(' · ') || tc(a.friendly_name || 'TV');
    const btn = (svc, icon, label, big = false) => `<button class="ibtn${big ? ' big' : ''}" data-act="media" data-svc="${svc}" data-id="${M.tv}" aria-label="${tr(label)}">${ic(icon)}</button>`;
    const btns = this._mediaButtons(M.tv);
    const pill = L.length > 1 ? (nPlay ? tr('{0} of {1} playing', nPlay, L.length) : tr('{0} TVs', L.length)) : tv?.state ? tr(pretty(tv.state)) : '—';
    return `<div class="ch">${ic('mdi:television-classic')}<h3>${tr("Media")}</h3><span class="pill" style="--c:${(L.length > 1 ? nPlay : playing) ? '#f472b6' : '#94a3b8'}">${esc(pill)}</span></div>
      ${this._tvTabs(M.tv)}
      <div class="mplay ${playing ? 'playing' : ''}">
        <div class="art" data-act="more" data-id="${M.tv}">${pic ? `<img src="${esc(pic)}" alt="">` : ic(a.app_name === 'YouTube' ? 'mdi:youtube' : 'mdi:television-play')}</div>
        <div class="npt" data-act="more" data-id="${M.tv}"><b>${esc(title)}</b><span>${esc(sub)}</span></div>
        ${btn('media_previous_track', 'mdi:skip-previous', 'Previous')}${btn('media_play_pause', playing ? 'mdi:pause' : 'mdi:play', playing ? 'Pause' : 'Play', true)}${btn('media_next_track', 'mdi:skip-next', 'Next')}
      </div>
      ${a.volume_level != null ? `<div class="mvol"><button class="ibtn ${a.is_volume_muted ? 'on' : ''}" data-act="mus" data-op="mute" data-id="${M.tv}" aria-label="${tr(a.is_volume_muted ? 'Unmute' : 'Mute')}">${ic(a.is_volume_muted ? 'mdi:volume-off' : 'mdi:volume-high')}</button>${this.slider(M.tv, 'vol', Math.max(1, Math.round(a.volume_level * 100)), '#f472b6')}</div>` : ''}
      <div class="picks col">${this.pickChip(M.tv, 'source', 'Source', 'mdi:import')}</div>
      ${E.media.apps && tv ? `<button class="lrow" data-act="info" data-kind="apps:${esc(M.tv)}">${ic('mdi:apps')}<span>${tr('Apps used today')}</span>${ic('mdi:chevron-right')}</button>` : ''}
      ${this._stRows(M.tv)}
      ${btns ? `<div class="ysh"><b>${tr('Quick actions')}</b></div>${btns}` : ''}
`;
  }

  // ---------- Music: Music Assistant, Spotify, Sonos, speakers… (E.music.players) ----------
  // the player shown: the one picked on the card (while it is still there), else one that plays, then one paused
  _musPlayers() { return E.music.players.filter(id => this.s(id) && !BAD.includes(this.v(id))); }
  _musSel() {
    const L = this._musPlayers(); if (this._musId && L.includes(this._musId)) return this._musId;
    return L.find(id => this.v(id) === 'playing') || L.find(id => this.v(id) === 'paused') || L[0] || null;
  }
  // m:ss (h:mm:ss from an hour)
  _mTime(sec) { sec = Math.max(0, Math.round(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = String(sec % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; }
  // where the track is now: the reported position plus the time since it was reported, while it plays
  _musPos(st) {
    const a = st?.attributes || {}; if (a.media_position == null) return null;
    const at = Date.parse(a.media_position_updated_at || '') || Date.now();
    return Math.min(a.media_duration || Infinity, a.media_position + (st.state === 'playing' ? (Date.now() - at) / 1000 : 0));
  }
  _rMusic() {
    const L = this._musPlayers(), id = this._musSel(), st = this.s(id), a = st?.attributes || {}, F = a.supported_features || 0;
    const playing = st?.state === 'playing', idle = !st || ['off', 'idle', 'standby', 'on'].includes(st.state) && !a.media_title;
    const has = bit => (F & bit) === bit;
    const name = x => tc(this.s(x)?.attributes.friendly_name || x);
    const head = `<div class="ch">${ic('mdi:music-circle')}<h3>${tr('Music')}</h3><span class="pill" style="--c:${playing ? '#a78bfa' : '#94a3b8'}">${esc(st ? tr(pretty(st.state)) : '—')}</span></div>`;
    if (!st) return head + `<div class="mempty">${ic('mdi:speaker-off')}<span>${tr('No music player is available right now')}</span></div>`;
    const players = L.length > 1 ? `<div class="mpl" role="tablist">${L.map(x => { const v = this.v(x); return `<button class="${x === id ? 'on' : ''} ${v === 'playing' ? 'playing' : ''}" data-act="mus" data-op="sel" data-k="${x}" role="tab" aria-selected="${x === id}">${ic(v === 'playing' ? 'mdi:music' : /group|all|everywhere/i.test(name(x)) ? 'mdi:speaker-multiple' : 'mdi:speaker')}<span>${esc(name(x))}</span></button>`; }).join('')}</div>` : '';
    const pic = a.entity_picture_local || a.entity_picture;
    const dur = Number(a.media_duration) || 0, pos = this._musPos(st);
    const sub = [a.media_artist || a.media_album_artist, a.media_album_name].filter(Boolean);
    const now = `<div class="mnp ${playing ? 'playing' : ''}"${pic ? ` style="--art:url('${esc(pic).replace(/'/g, '%27')}')"` : ''}>
        <div class="mart" data-act="more" data-id="${id}">${pic ? `<img src="${esc(pic)}" alt="">` : ic(idle ? 'mdi:music-note-off' : 'mdi:music-note')}</div>
        <div class="mtx"><b>${esc(idle ? tr('Nothing playing') : a.media_title || a.app_name || name(id))}</b><span>${esc(idle ? name(id) : sub[0] || a.app_name || name(id))}</span>${!idle && sub[1] ? `<em>${esc(sub[1])}</em>` : ''}
          <div class="eq"><i></i><i></i><i></i><i></i></div></div>
      </div>`;
    const prog = !idle && dur > 0 && pos != null ? `<div class="mprog${has(2) ? ' seek' : ''}" data-mpos="${a.media_position}" data-at="${Date.parse(a.media_position_updated_at || '') || Date.now()}" data-dur="${dur}" data-play="${playing ? 1 : 0}"${has(2) ? ` data-act="mus" data-op="seek" data-id="${id}" role="slider" aria-label="${tr('Position')}" aria-valuemin="0" aria-valuemax="${Math.round(dur)}" aria-valuenow="${Math.round(pos)}"` : ''}>
        <div class="bar"><i style="width:${(pos / dur * 100).toFixed(2)}%"></i></div><div class="mtime"><span class="mel">${this._mTime(pos)}</span><span>${this._mTime(dur)}</span></div></div>` : '';
    const btn = (op, icon, label, on = false, big = false) => `<button class="ibtn ${big ? 'big' : ''} ${on ? 'on' : ''}" data-act="mus" data-op="${op}" data-id="${id}" aria-label="${tr(label)}" title="${tr(label)}">${ic(icon)}</button>`;
    const rep = a.repeat || 'off';
    const ctl = `<div class="mctl">
        ${has(32768) ? btn('shuffle', a.shuffle ? 'mdi:shuffle' : 'mdi:shuffle-disabled', 'Shuffle', !!a.shuffle) : ''}
        ${has(16) ? btn('prev', 'mdi:skip-previous', 'Previous') : ''}
        ${has(1) || has(16384) ? btn('play', playing ? 'mdi:pause' : 'mdi:play', playing ? 'Pause' : 'Play', false, true) : ''}
        ${has(32) ? btn('next', 'mdi:skip-next', 'Next') : ''}
        ${has(262144) ? btn('repeat', rep === 'one' ? 'mdi:repeat-once' : rep === 'all' ? 'mdi:repeat' : 'mdi:repeat-off', 'Repeat', rep !== 'off') : ''}
      </div>`;
    const vol = a.volume_level != null && has(4) ? `<div class="mvol">${has(8) ? btn('mute', a.is_volume_muted ? 'mdi:volume-off' : 'mdi:volume-high', a.is_volume_muted ? 'Unmute' : 'Mute', !!a.is_volume_muted) : ''}${this.slider(id, 'vol', Math.max(1, Math.round(a.volume_level * 100)), '#a78bfa')}</div>` : '';
    const picks = `${has(2048) ? this.pickChip(id, 'source', 'Source', 'mdi:import') : ''}${has(65536) ? this.pickChip(id, 'sound', 'Sound mode', 'mdi:equalizer') : ''}`;
    const foot = [
      has(131072) ? `<button class="mbtn" data-act="mus" data-op="lib" data-id="${id}">${ic('mdi:music-box-multiple-outline')}<span>${tr('Browse library')}</span></button>` : '',
      st.state === 'off' && has(128) ? `<button class="mbtn" data-act="mus" data-op="on" data-id="${id}">${ic('mdi:power')}<span>${tr('Turn on')}</span></button>` : '',
      st.state !== 'off' && has(256) ? `<button class="mbtn" data-act="mus" data-op="off" data-id="${id}">${ic('mdi:power')}<span>${tr('Turn off')}</span></button>` : '',
    ].filter(Boolean).join('');
    return `${head}${players}${now}${prog}${idle && !has(16384) ? '' : ctl}${vol}${picks ? `<div class="picks col">${picks}</div>` : ''}${foot ? `<div class="mfoot">${foot}</div>` : ''}`;
  }
  // the progress bars move every second (from _tick)
  _musTick() {
    const now = Date.now();
    this.shadowRoot?.querySelectorAll('.mprog[data-dur]').forEach(el => {
      const d = el.dataset, dur = Number(d.dur), p = Math.min(dur, Number(d.mpos) + (d.play === '1' ? (now - Number(d.at)) / 1000 : 0));
      const bar = el.querySelector('.bar i'), t = el.querySelector('.mel'), w = `${(p / dur * 100).toFixed(2)}%`;
      if (bar && bar.style.width !== w) bar.style.width = w; const s = this._mTime(p); if (t && t.textContent !== s) t.textContent = s;
    });
  }
  _musAct(t, e) {
    const op = t.dataset.op, id = t.dataset.id, st = this.s(id), a = st?.attributes || {};
    const M = (svc, data = {}) => this.call('media_player', svc, { entity_id: id, ...data });
    switch (op) {
      case 'sel': this._musId = t.dataset.k; this._rerender('music'); break;
      case 'play': M('media_play_pause'); break;
      case 'prev': M('media_previous_track'); break;
      case 'next': M('media_next_track'); break;
      case 'shuffle': M('shuffle_set', { shuffle: !a.shuffle }); break;
      case 'repeat': M('repeat_set', { repeat: { off: 'all', all: 'one', one: 'off' }[a.repeat || 'off'] || 'off' }); break;
      case 'mute': M('volume_mute', { is_volume_muted: !a.is_volume_muted }); break;
      case 'on': M('turn_on'); break;
      case 'off': M('turn_off'); break;
      case 'seek': { // where the bar was tapped (from the right in a right-to-left layout)
        const b = t.querySelector('.bar')?.getBoundingClientRect(), dur = Number(t.dataset.dur); if (!b || !dur || e?.clientX == null) break;
        let f = clamp((e.clientX - b.left) / b.width, 0, 1); if (getComputedStyle(t).direction === 'rtl') f = 1 - f;
        M('media_seek', { seek_position: Math.round(f * dur) }); t.dataset.mpos = String(f * dur); t.dataset.at = String(Date.now()); this._musTick(); break;
      }
      case 'lib': this._openInfo('mlib:' + id); this._mlib = { id, stack: [{ cid: null, type: null, title: tr('Library') }] }; this._renderInfo(); break; // (opening a sheet clears the last one's state)
      case 'lopen': this._mlib?.stack.push({ cid: t.dataset.cid, type: t.dataset.ctype, title: t.dataset.title }); this._renderInfo(); { const sh = this.$('sheet')?.querySelector('.sheet'); if (sh) sh.scrollTop = 0; } break;
      case 'lback': if (this._mlib?.stack.length > 1) this._mlib.stack.pop(); this._renderInfo(); break;
      case 'lplay': M('play_media', { media_content_id: t.dataset.cid, media_content_type: t.dataset.ctype }).then(ok => { if (ok) { this._toast(tr('Playing {0}', t.dataset.title || '')); this._closeSheet(); } }); break;
    }
  }
  // the library (media_player/browse_media): a folder at a time, cached while the sheet is open
  _mlibBrowse(id, cid, type) {
    const c = this._mlibC || (this._mlibC = {}), k = `${id}|${cid || ''}|${type || ''}`;
    if (c[k]) return c[k].data;
    c[k] = { data: null };
    this._hass.callWS({ type: 'media_player/browse_media', entity_id: id, ...(cid ? { media_content_id: cid, media_content_type: type } : {}) })
      .then(r => { c[k].data = r || { children: [] }; }, () => { c[k].data = { children: [], error: true }; })
      .then(() => { if (this._info?.startsWith('mlib:')) this._renderInfo(); });
    return null;
  }
  // a thumbnail Home Assistant serves itself (/api/…) needs a signed address
  _mlibThumb(u) {
    if (!u) return ''; if (!u.startsWith('/api/')) return u;
    const c = this._mthumb || (this._mthumb = {}); if (c[u] !== undefined) return c[u] || '';
    c[u] = null; this._hass.callWS({ type: 'auth/sign_path', path: u, expires: 3600 }).then(r => { c[u] = r?.path || ''; }, () => { c[u] = ''; }).then(() => { if (this._info?.startsWith('mlib:')) this._renderInfo(); });
    return '';
  }
  _mlibHTML(head) {
    const L = this._mlib; if (!L) return head('mdi:music-box-multiple-outline', tr('Library'), '');
    const cur = L.stack[L.stack.length - 1], d = this._mlibBrowse(L.id, cur.cid, cur.type);
    const back = L.stack.length > 1 ? `<button class="mlback" data-act="mus" data-op="lback" data-id="${L.id}">${ic('mdi:chevron-left')}<span>${esc(L.stack[L.stack.length - 2].title)}</span></button>` : '';
    const top = head('mdi:music-box-multiple-outline', cur.title, tc(this.s(L.id)?.attributes.friendly_name || L.id)) + back;
    if (!d) return top + `<div class="mlwait"><div class="spinner"></div></div>`;
    if (d.error) return top + `<div class="mempty">${ic('mdi:alert-circle-outline')}<span>${tr('The library could not be opened')}</span></div>`;
    const kids = d.children || [];
    if (!kids.length) return top + `<div class="mempty">${ic('mdi:folder-outline')}<span>${tr('Nothing here')}</span></div>`;
    const ICON = { album: 'mdi:album', artist: 'mdi:account-music', playlist: 'mdi:playlist-music', track: 'mdi:music-note', podcast: 'mdi:podcast', radio: 'mdi:radio', genre: 'mdi:tag-music', directory: 'mdi:folder-music' };
    const grid = kids.map(x => {
      const th = this._mlibThumb(x.thumbnail), attrs = `data-act="mus" data-id="${L.id}" data-cid="${esc(x.media_content_id)}" data-ctype="${esc(x.media_content_type)}" data-title="${esc(x.title)}"`;
      return `<div class="mli"><button class="mlt" ${attrs} data-op="${x.can_expand ? 'lopen' : 'lplay'}">${th ? `<img src="${esc(th)}" alt="" loading="lazy">` : ic(ICON[x.media_class] || (x.can_expand ? 'mdi:folder-music' : 'mdi:music-note'))}</button>
        ${x.can_play && x.can_expand ? `<button class="mlp" ${attrs} data-op="lplay" aria-label="${tr('Play')}">${ic('mdi:play')}</button>` : ''}<span>${esc(x.title)}</span></div>`;
    }).join('');
    return top + `<div class="mlgrid">${grid}</div>`;
  }

  // ---------- Media Server card: Jellyfin now watching, downloads, coming up, library ----------
  // the Jellyfin media players of one integration: 'jellyfin' (official: playing on the TV) or, by default, the one the
  // Media Server card shows (Now Watching): JellyHA with "Jellyfin + JellyHA"
  _jfPlayers(platform) {
    const ents = this._hass?.entities || {}, p = platform || E.mserver.jellyfin.view || 'jellyfin';
    return Object.keys(ents).filter(id => id.startsWith('media_player.') && ents[id].platform === p);
  }
  async _loadMCal() {
    if (this._mcalBusy) return; this._mcalBusy = true;
    try {
      const S = E.mserver, start = new Date(), end = new Date(Date.now() + 14 * 864e5);
      const q = `?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      const get = id => this.s(id) ? this._hass.callApi('GET', `calendars/${id}${q}`).catch(() => []) : Promise.resolve([]);
      const cals = o => [o.cal, ...(o.more || []).map(m => m.cal)].filter(Boolean); // every Sonarr / Radarr instance
      const [tv, mv] = (await Promise.all([cals(S.sonarr), cals(S.radarr)].map(ids => Promise.all(ids.map(get))))).map(r => r.flat());
      const when = ev => new Date(ev.start?.dateTime || (ev.start?.date + 'T00:00:00'));
      const items = [
        ...tv.map(ev => { const [show, ep, ...t] = String(ev.summary || '').split(' - '); return { k: 'tv', t: when(ev), show: show || ev.summary, ep: ep || '', title: t.join(' - ') }; }),
        ...mv.map(ev => ({ k: 'mv', t: when(ev), show: ev.summary, ep: '', title: '', rel: ev.release_type || '', allDay: !ev.start?.dateTime, desc: ev.description || '' })),
      ].filter(x => !isNaN(x.t) && x.t >= new Date(new Date().setHours(0, 0, 0, 0))).sort((a, b) => a.t - b.t); // HA can hand back older all-day releases
      this._mcal = { at: Date.now(), items };
    } catch (e) { this._mcal = { at: Date.now(), items: [] }; }
    this._mcalBusy = false; this._rerender('mserver');
    this._loadMMeta();
  }
  // posters / details for Coming Up from HA's own Sonarr / Radarr integrations (they hold the API keys):
  // sonarr.get_upcoming (series poster + fanart, episode overview, network, runtime) and radarr.get_movies (TMDB poster)
  async _loadMMeta() {
    if (this._mmetaBusy || !this._hass) return; this._mmetaBusy = true;
    const entry = async d => {
      const c = this._mEntry || (this._mEntry = {}); if (d in c) return c[d];
      try { const r = await this._hass.callWS({ type: 'config_entries/get', domain: d }); c[d] = (r || []).find(e => e.state === 'loaded')?.entry_id || null; } catch (e) { c[d] = null; }
      return c[d];
    };
    const svc = async (d, sv, data) => { const id = await entry(d); if (!id) return null; try { const r = await this._hass.callService(d, sv, { entry_id: id, ...data }, undefined, false, true); return r?.response || null; } catch (e) { return null; } };
    const [up, mv] = await Promise.all([svc('sonarr', 'get_upcoming', { days: 15 }), svc('radarr', 'get_movies', {})]);
    this._mmeta = { eps: up?.episodes || {}, movies: mv?.movies || {} };
    this._mmetaBusy = false; this._rerender('mserver'); if (this._info?.startsWith('mup:')) this._renderInfo();
  }
  _mupMeta(x) {
    const M = this._mmeta; if (!M || !x) return null;
    if (x.k === 'tv') {
      const eps = Object.values(M.eps), lc = String(x.show).toLowerCase();
      const ep = M.eps[`${x.show} ${x.ep}`] || eps.find(e => String(e.series_title).toLowerCase() === lc && e.episode_identifier === x.ep);
      const any = ep || eps.find(e => String(e.series_title).toLowerCase() === lc);
      return any ? { poster: any.images?.poster, fanart: any.images?.fanart, overview: ep?.overview, network: any.network, runtime: ep?.runtime || any.runtime, has: ep?.has_file, year: any.series_year, status: any.series_status } : null;
    }
    const lc = String(x.show).toLowerCase(), mv = M.movies[x.show] || Object.values(M.movies).find(m => String(m.title).toLowerCase() === lc);
    return mv ? { poster: mv.images?.poster, fanart: mv.images?.fanart, overview: x.desc, has: mv.has_file, year: mv.year, status: mv.status } : (x.desc ? { overview: x.desc } : null);
  }
  // smaller TMDB sizes for thumbnails (TVDB has one size)
  _img(u, w) { return u ? String(u).replace('/t/p/original/', `/t/p/w${w}/`) : ''; }
  _mupHTML(head) {
    const i = Number(this._info.slice(4)), x = this._mcal?.items?.[i];
    if (!x) return head('mdi:calendar', tr("Coming Up"), '') + '<div class="wxwait">Not found</div>';
    const lang = this._loc(), m = this._mupMeta(x) || {};
    const REL = { inCinemas: 'In cinemas', digitalRelease: 'Digital release', physicalRelease: 'Blu-ray release' };
    const when = x.t.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }) + (x.k === 'tv' ? ' · ' + x.t.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }) : '');
    const chips = [x.k === 'mv' ? REL[x.rel] || 'Movie' : x.ep, m.network, m.year, m.runtime ? tr('{0} min', m.runtime) : '', m.has ? `✓ ${tr('Downloaded')}` : x.k === 'tv' || m.status ? tr("Not downloaded yet") : ''].filter(Boolean);
    const sub = x.k === 'tv' && x.title && x.title !== 'TBA' ? x.title : '';
    return `<div class="sh-h mup-h"><div></div><button class="ibtn" data-act="sheetclose" aria-label="Close">${ic('mdi:close')}</button></div>
      <div class="muph">${m.fanart ? `<div class="mupbg" style="background-image:url('${esc(this._img(m.fanart, 780))}')"></div>` : ''}
        <div class="muppo jfimg">${ic(x.k === 'tv' ? 'mdi:television-classic' : 'mdi:movie-open')}${m.poster ? `<img src="${esc(this._img(m.poster, 500))}" alt="">` : ''}</div>
        <div class="mupt"><b>${esc(x.show)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}<em>${ic('mdi:calendar-clock')}${esc(when)}</em></div></div>
      <div class="mupchips">${chips.map(c => `<span>${esc(String(c))}</span>`).join('')}</div>
      ${m.overview ? `<p class="mupov">${esc(m.overview)}</p>` : (this._mmeta ? `<p class="mupov mu">${tr("No description yet.")}</p>` : `<p class="mupov">${skl('100%', 10)}${skl('92%', 10, 'margin-top:6px')}${skl('60%', 10, 'margin-top:6px')}</p>`)}`;
  }
  _rMServer() {
    const S = E.mserver, J = S.jellyfin, PX = S.plex, Q = S.qbt, SO = S.sonarr, RA = S.radarr, lang = this._loc();
    if (!this._mcal || Date.now() - this._mcal.at > 30 * 60e3) setTimeout(() => this._loadMCal(), 0);
    if (this._radarrWantedDue()) setTimeout(() => this._loadRadarrWanted(), 0);
    // --- now watching: jellyfin players that are playing / paused
    const haJ = J.view === 'jellyha', seen = new Set();
    // JellyHA has a player per user and per device for the same session: one row per session (the device's), no library browser
    const sessions = (J.off ? [] : this._jfPlayers()).filter(id => !haJ || !/library_browser/.test(id))
      .sort((a, b) => haJ ? /jellyha_device_/.test(b) - /jellyha_device_/.test(a) : 0)
      .map(id => [id, this.s(id)]).filter(([, st]) => st && ['playing', 'paused'].includes(st.state) && st.attributes.media_title)
      .filter(([id, st]) => { const k = haJ ? st.attributes.session_id || id : id; if (seen.has(k)) return false; seen.add(k); return true; });
    // Plex: one player per client that is playing (the official integration names them "Plex (<app> - <device>)")
    const ents = this._hass?.entities || {};
    const plex = PX.off ? [] : Object.keys(ents).filter(id => id.startsWith('media_player.') && ents[id].platform === 'plex')
      .map(id => [id, this.s(id)]).filter(([, st]) => st && ['playing', 'paused'].includes(st.state) && st.attributes.media_title);
    // Jellyfin counts as there unless Plex is and Jellyfin has no entities (a Plex-only home: no Jellyfin labels or browser)
    const jfOn = !J.off && (PX.off || !!(J.clients || this._jfPlayers().length || this._jfPlayers('jellyfin').length)), both = jfOn && !PX.off;
    sessions.push(...plex.map(([id, st]) => [id, st, 'Plex']));
    const watch = sessions.map(([id, st, from]) => {
      const a = st.attributes, play = st.state === 'playing';
      const dur = +a.media_duration || 0;
      let pos = +a.media_position || 0; if (play && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at)) / 1000;
      const pct = dur ? clamp(pos / dur * 100, 0, 100) : 0, left = dur ? Math.max(0, Math.round((dur - pos) / 60)) : null;
      const series = a.media_series_title, se = a.media_season != null && a.media_episode != null ? `S${String(a.media_season).padStart(2, '0')}E${String(a.media_episode).padStart(2, '0')}` : '';
      const title = series || a.media_title, sub = series ? [se, a.media_title].filter(Boolean).join(' · ') : (a.media_content_type === 'movie' ? tr("Movie") : tc(pretty(a.media_content_type || '')));
      return `<div class="jfs ${play ? 'play' : ''}" data-act="more" data-id="${id}">
        <div class="jfp">${a.entity_picture ? `<img src="${esc(a.entity_picture)}" alt="" loading="lazy">` : ic(series ? 'mdi:television-classic' : 'mdi:movie-open')}</div>
        <div class="jfi"><b>${esc(title)}</b><span>${esc(sub)}</span>
          <em>${ic(play ? 'mdi:play' : 'mdi:pause')}${esc(this._nameMap?.[id] || tc(String(a.friendly_name || id).replace(/^JellyHA (Device|User)\s+/i, '').replace(/^Plex \((.*)\)$/, '$1')))}${both ? ` · ${from || 'Jellyfin'}` : ''}${left != null ? ` · ${tr('{0} min left', left)}` : ''}</em>
          <div class="jfbar"><i style="width:${pct.toFixed(1)}%"></i></div></div></div>`;
    }).join('');
    const clients = this.n(J.clients);
    // --- downloads
    // several Sonarr / Radarr / qBittorrent instances (one per config entry): their numbers add up
    const each = (o, k) => [o[k], ...(o.more || []).map(m => m[k])].filter(Boolean);
    const sum = (o, k) => { const v = each(o, k).map(id => this.n(id)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    const down = sum(Q, 'down') ?? 0, up = sum(Q, 'up') ?? 0, alt = this.on(Q.alt), err = sum(Q, 'errored') ?? 0;
    const qOK = each(Q, 'conn').some(id => this.v(id) === 'connected');
    // Active torrents: Home Assistant's active sensor counts only torrents in the downloading / uploading states, polled every
    // 30 s, while qBittorrent's own Active list (the Torrents sheet) also has those that moved data a moment ago. The tile
    // counts from that list (read again every 30 s while the card shows, every 10 s while the sheet is open), so both agree;
    // the sensors stand in until it loads or when it can't be read (no qbittorrent.get_torrents).
    const qtOK = !!Q.active && !!this._hass?.services?.qbittorrent?.get_torrents;
    if (qtOK && !this._qtBusy && (!this._qt || Date.now() - this._qt.at > 30e3)) setTimeout(() => this._loadTorrents());
    const QT = qtOK && this._qt && !this._qt.none && !this._qt.failed && Date.now() - this._qt.at < 120e3 ? this._qt : null;
    const nAct = QT ? QT.active.length : sum(Q, 'active'), nAll = QT ? QT.all.length : sum(Q, 'all');
    // the queue row: one summary row for Sonarr and Radarr together ("1 episode · 2 movies"), opening the Download queue
    // sheet, which lists every download with its state (Shows and Movies tabs); the queue is read every 60 s while there is one
    const sq0 = sum(SO, 'queue') ?? 0, rq0 = sum(RA, 'queue') ?? 0;
    const listed = o => each(o, 'queue').reduce((n, qid) => n + Object.keys(this.s(qid)?.attributes || {}).filter(k => !['unit_of_measurement', 'friendly_name', 'icon', 'state_class', 'device_class'].includes(k)).length, 0);
    const sq = Math.max(sq0, listed(SO), this._mq?.live?.tv ? this._mq.tv.length : 0), rq = Math.max(rq0, listed(RA), this._mq?.live?.mv ? this._mq.mv.length : 0);
    if ((sq > 0 || rq > 0) && !this._mqBusy && (!this._mq || Date.now() - this._mq.at > 60e3)) setTimeout(() => this._loadQueue());
    const queue = [];
    if (sq > 0 || rq > 0) queue.push(`<div class="mqr" data-act="info" data-kind="queue" data-id="${SO.queue || RA.queue}">${ic('mdi:download')}<span>${[sq ? (sq === 1 ? tr('1 episode') : tr('{0} episodes', sq)) : '', rq ? (rq === 1 ? tr('1 movie') : tr('{0} movies', rq)) : ''].filter(Boolean).join(' · ')}</span><b>${ic('mdi:chevron-right')}</b></div>`);
    // --- coming up
    const items = (this._mcal?.items || []).slice(0, 6);
    const day = t => { const d0 = new Date(); d0.setHours(0, 0, 0, 0); const d = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - d0) / 864e5);
      return d === 0 ? tr("Today") : d === 1 ? tr("Tomorrow") : d < 7 ? t.toLocaleDateString(lang, { weekday: 'long' }) : t.toLocaleDateString(lang, { day: 'numeric', month: 'short' }); };
    const REL = { inCinemas: 'In cinemas', digitalRelease: 'Digital', physicalRelease: 'Blu-ray' };
    const upcoming = items.map((x, n) => `<div class="mup m${x.k}" data-act="info" data-kind="mup:${n}" data-id="${x.k === 'tv' ? SO.cal : RA.cal}">
        <div class="mud"><b>${esc(day(x.t))}</b>${x.k === 'tv' ? `<span>${esc(x.t.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' }))}</span>` : ''}</div>
        ${(() => { const po = this._mupMeta(x)?.poster; return po ? `<div class="mupth"><img src="${esc(this._img(po, 154))}" alt="" loading="lazy"></div>` : ic(x.k === 'tv' ? 'mdi:television-classic' : 'mdi:movie-open'); })()}
        <div class="mut"><b>${esc(x.show)}</b><span>${x.k === 'tv' ? esc([x.ep, x.title && x.title !== 'TBA' ? x.title : ''].filter(Boolean).join(' · ')) : esc(REL[x.rel] || 'Movie')}</span></div></div>`).join('');
    // --- library + disks
    const disks = [], byDisk = new Map();
    for (const did of each(SO, 'disk')) for (const [k, v] of Object.entries(this.s(did)?.attributes || {})) {
      const m = String(v).match(/^([\d.]+)\/([\d.]+)\s*([A-Za-z]+)/); if (!m || k === '/') continue;
      const key = m[1] + '/' + m[2], nm = k.replace(/^\//, ''), cur = byDisk.get(key);
      if (!cur || nm.length < cur.nm.length) byDisk.set(key, { nm, free: +m[1], tot: +m[2] });
    }
    for (const { nm: k, free, tot } of byDisk.values()) {
      const used = clamp(100 - free / tot * 100, 0, 100);
      const tb = x => x >= 1000 ? `${(x / 1000).toFixed(1)} TB` : `${Math.round(x)} GB`;
      disks.push(`<div class="mdk" data-act="more" data-id="${SO.disk}">${ic('mdi:harddisk')}<span>${esc(tc(k))}</span><div class="bar"><i style="width:${used.toFixed(1)}%;background:${used > 90 ? '#f43f5e' : used > 75 ? '#fbbf24' : '#a78bfa'}"></i></div><b>${tb(free)} free</b></div>`);
    }
    // the library tiles: Shows / Movies open the Jellyfin library (counts from Sonarr / Radarr); each one shows when its
    // integration is on (the "Found from" switches in the editor)
    const tile = (kind, id, icon, label, cls = '', val) => `<div class="go ${cls}" data-act="${kind ? 'info' : 'more'}"${kind ? ` data-kind="${kind}"` : ''} data-id="${id || ''}">${ic(icon)}<b>${val?.html ?? esc(val ?? this.v(id) ?? '—')}</b><span>${label} ›</span></div>`;
    // with no Sonarr / Radarr, Plex's library sensors give the counts, but only with no Jellyfin: with Jellyfin the
    // tiles open Jellyfin's library, so a Plex number would not match what they open
    const pxn = ids => { const v = ids.map(id => this.n(id)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    const pxS = PX.off || jfOn ? [] : PX.shows, pxM = PX.off || jfOn ? [] : PX.movies;
    // what the media server has (library_count library / both): Jellyfin or JellyHA (what the tiles open), else Plex's
    // library sensors, else (movies only) Radarr's downloaded movies; the total is Sonarr's / Radarr's (unreleased ones too)
    // (null: still loading, shown as "…"; undefined: nothing to count it from, so the total)
    const owned = movies => {
      if (jfOn) return this._jfCount(movies);
      const px = PX.off ? [] : movies ? PX.movies : PX.shows; if (px.length) return pxn(px) ?? undefined;
      if (movies && RA.movies) return this._mmeta ? Object.values(this._mmeta.movies).filter(m => m?.has_file).length : null;
      return undefined;
    };
    const count = (movies, total) => {
      if (S.count === 'total' || total == null) return total;
      const have = owned(movies); if (have === undefined) return total;
      if (S.count === 'library') return have ?? '…';
      return { html: `${have == null ? '…' : esc(have)}<small>/${esc(total)}</small>` };
    };
    const lib = [(SO.shows || jfOn || pxS.length) && tile(jfOn ? 'jflib:shows' : null, SO.shows || pxS[0], 'mdi:television-classic', tr('Shows'), '', count(false, sum(SO, 'shows')) ?? pxn(pxS)),
      (RA.movies || jfOn || pxM.length) && tile(jfOn ? 'jflib:movies' : null, RA.movies || pxM[0], 'mdi:movie-open', tr('Movies'), '', count(true, sum(RA, 'movies')) ?? pxn(pxM)),
      (SO.wanted || RA.movies) && (() => { const w = this._wantedCount(); return tile('wanted', SO.wanted || RA.movies, 'mdi:magnify', tr('Wanted'), (w.all ?? 0) > 0 ? 'warn' : '', w.all); })()].filter(Boolean);
    const pill = sessions.length ? [tr('{0} watching', sessions.length), '#a78bfa'] : down > 0.05 ? [tr("Downloading"), '#60a5fa'] : [tr("Idle"), '#94a3b8'];
    return `<div class="ch">${ic('mdi:server-network')}<h3>${tr("Media Server")}</h3><span class="pill" style="--c:${pill[1]}">${pill[0]}</span></div>
      ${!jfOn && PX.off ? '' : `<div class="dsec">${tr("Now Watching")}${clients != null && jfOn ? ` · ${both ? (clients === 1 ? tr('1 Jellyfin client') : tr('{0} Jellyfin clients', clients)) : clients === 1 ? tr('1 client') : tr('{0} clients', clients)}` : ''}</div>
      ${watch || `<div class="mempty">${ic('mdi:sofa-outline')}${tr(both ? "Nobody is watching" : !jfOn ? "Nobody is watching on Plex" : "Nobody is watching on Jellyfin")}</div>`}`}
      ${lib.length ? `<div class="dsec">${tr("Library")}</div><div class="mlib">${lib.join('')}</div>` : ''}
      ${!SO.cal && !RA.cal ? '' : `<div class="dsec">${tr("Coming Up")}</div>
      ${upcoming || (this._mcal ? `<div class="mempty">${ic('mdi:calendar-blank')}${tr("Nothing in the next two weeks")}</div>`
        : '<div class="mupskel">' + Array.from({ length: 6 }, () => `<div class="mup">${'<div class="mud">' + skl('70%', 12) + skl('45%', 9, 'margin-top:5px') + '</div>'}<div class="mupth skl"></div><div class="mut">${skl('80%', 13)}${skl('50%', 10, 'margin-top:6px')}</div></div>`).join('') + skPill('Loading the calendar…') + '</div>')}`}
      ${!Q.down ? '' : `<div class="dsec">${tr("Downloads")}</div>
      <div class="mdl">
        <div data-act="more" data-id="${Q.down}" class="${down > 0.05 ? 'act' : ''}">${ic('mdi:arrow-down-bold')}<b>${down.toFixed(1)}<small>MB/s</small></b><span>${tr("Download")}</span></div>
        <div data-act="more" data-id="${Q.up}" class="${up > 0.05 ? 'act up' : ''}">${ic('mdi:arrow-up-bold')}<b>${up.toFixed(1)}<small>MB/s</small></b><span>${tr("Upload")}</span></div>
        <div data-act="info" data-kind="torrents" data-id="${Q.active}" role="button" aria-label="${tr('Torrents')}">${ic(err ? 'mdi:alert-circle' : 'mdi:magnet')}<b>${esc(nAct ?? '—')}<small>/ ${esc(nAll ?? '—')}</small></b><span>${err ? tr('{0} errored', err) : tr('Active torrents')}</span></div>
        ${!(Q.alt && this.s(Q.alt)) ? '' : `<button class="${alt ? 'on' : ''}" data-act="toggle" data-id="${Q.alt}">${ic(alt ? 'mdi:speedometer-slow' : 'mdi:speedometer')}<b>${alt ? tr("Slow") : tr("Full")}</b><span>${tr("Speed limit")}</span></button>`}
      </div>`}
      ${queue.length ? `<div class="dsec">${tr('Download queue')} · ${[sq ? 'Sonarr' : '', rq ? 'Radarr' : ''].filter(Boolean).join(' &amp; ')}</div><div class="mq">${queue.join('')}</div>` : ''}
      ${disks.length ? `<div class="dsec">${tr("Storage")}</div><div class="mdks">${disks.join('')}</div>` : ''}`;
  }

  _rTvLight() {
    const T = E.tvLight; const st = this.s(T.light); const on = st?.state === 'on';
    const dim = st && (st.attributes.supported_color_modes || []).some(m => m !== 'onoff');
    const pct = st?.attributes.brightness ? Math.max(1, Math.round(st.attributes.brightness / 2.55)) : 100;
    const lc = lightCss(st), tint = lc ? ` tint" style="--lc:${lc}` : ''; // the row, its slider and the pill in the light's real colour, as in the room pop-up
    const echoes = E.media.echoes.filter(e => this.s(e)).map(e => {
      const es = this.s(e); const vol = es.attributes.volume_level;
      return `<div class="echo"><div class="mini" data-act="more" data-id="${e}">${ic('mdi:speaker')}<span>${esc(tc(es.attributes.friendly_name))}</span><b>${esc(pretty(es.state))}</b></div>
        ${vol != null ? this.slider(e, 'vol', Math.max(1, Math.round(vol * 100)), '#60a5fa') : ''}</div>`;
    }).join('');
    return `<div class="ch">${ic('mdi:television-ambient-light')}<h3>${!T.light ? tr("Speakers") : echoes ? tr("TV Light &amp; Speakers") : tr("TV Light")}</h3>${st ? `<span class="pill${lc ? ' tint' : ''}" style="--c:${on ? (lc ? `color-mix(in srgb,${lc} 70%,#fff)` : '#fbbf24') : '#94a3b8'}">${on ? tr("Light on") : tr("Light off")}</span>` : ''}</div>
      ${st ? `<div class="lwrap ${on ? 'on' : ''}${tint}"><button class="lrow ${on ? 'on' : ''}${tint}" data-act="toggle" data-id="${T.light}">${ic(on ? 'mdi:led-strip-variant' : 'mdi:led-strip-variant-off')}<span>${tr("TV Backlight")}</span><b>${on ? 'On' : tr("Off")}</b></button>
        ${on && dim ? this.slider(T.light, 'bright', pct, lc || '#fbbf24') : ''}</div>` : ''}
      <div class="picks col">${T.selects.map(([id, n, i]) => this.pickChip(id, 'select', n, i)).join('')}${on ? this.pickChip(T.light, 'effect', 'Effect', 'mdi:auto-fix') : ''}</div>
      ${echoes ? `<div class="dsec">${tr("Speakers")}</div>${echoes}` : ''}`;
  }
}
