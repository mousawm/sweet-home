// Sweet Home — the cameras' recordings (Frigate): the Cameras card's Live / Playback switch, where every camera shows the same moment
// with one time bar under them, and the clip of a door being opened in the Openings list. Frigate's integration in Home Assistant
// gives the events, what was recorded and the videos; src/playback.js reads its answers. View only can lock it: every way in goes
// through _gate('playback').
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, esc, ic } from '../core.js';
import { ymd } from '../calendar.js';
import { dayRange } from '../replay.js';
import { pickMonth } from '../daterange.js';
import { recordOf, rowsOf, eventsOf, seenAt, marks, nextEvent, snap, pieces, toVideo, toTime, nextPiece, hourOf, hoursOf, hourKey, nextHour, vodPath, mp4Path, picPath, clipOf, doorCamera } from '../playback.js';

const DAY = 864e5, STEP = 250, IDLE = 180e3, FRESH = 5 * 60e3; // left paused for 3 minutes: back to live; what was read is good for 5 minutes
const PAGE = 1000;
const TAG = { p: ['p', 'mdi:walk', 'Person'], c: ['c', 'mdi:car', 'Car'], a: ['a', 'mdi:paw', 'Animal'] };

export class PlaybackPanels {
  /* ---------- what can be played, and by whom ---------- */
  // the cameras with recordings: [{ id, name, door, r }]
  _pbCams() { return (E.cameras || []).map(c => ({ id: c.id, name: c.name, door: c.door, r: recordOf(c.id, this._hass?.states || {}) })).filter(c => c.r); }
  // locked for this person with no PIN to open it: not offered at all
  _pbHidden(ids, card) { return !this._mayAct('playback', ids, { tab: 'security', card }) && !this._viewPin(); }
  _pbLocked(ids, card) { return !this._mayAct('playback', ids, { tab: 'security', card }); }
  _pbOffer() { const L = E.playback?.grid && !this._cardHidden('playback') ? this._pbCams() : []; return L.length > 0 && !this._pbHidden(L.map(c => c.id), 'cams'); }
  _pbWs(type, r, more = {}) { return this._hass.callWS({ type: `frigate/${type}`, instance_id: r.inst, ...more }).then(rowsOf); }
  // an address of Home Assistant's that a picture or a video can open by itself
  async _pbSign(path) {
    const c = (this._pbUrl ||= {}), x = c[path]; if (x && Date.now() - x.at < 50 * 60e3) return x.url;
    const r = await this._hass.callWS({ type: 'auth/sign_path', path, expires: 4 * 3600 }), url = this._hass.hassUrl ? this._hass.hassUrl(r.path) : new URL(r.path, location.origin).href;
    c[path] = { at: Date.now(), url }; return url;
  }
  // the events of these cameras between two moments, oldest first (each Frigate asked once)
  async _pbEvents(cams, a, b) {
    const by = {}; for (const c of cams) (by[c.r.inst] ||= new Set()).add(c.r.cam);
    const L = await Promise.all(Object.entries(by).map(([inst, S]) => this._pbAllEvents(inst, [...S], a, b)));
    return L.flat().sort((x, y) => x.s - y.s);
  }
  // Frigate gives the newest 1000 at a time: a busy street has more in a day, so the older ones are asked for until there are none left
  async _pbAllEvents(inst, cameras, a, b) {
    const out = new Map();
    for (let i = 0, before = Math.ceil(b / 1000); i < 10; i++) {
      const rows = await this._pbWs('events/get', { inst }, { cameras, after: Math.floor(a / 1000), before, limit: PAGE }), n = out.size; for (const e of eventsOf(rows)) out.set(e.id, { ...e, inst });
      if (rows.length < PAGE || out.size === n) break; before = Math.ceil(Math.min(...rows.map(r => r.start_time)));
    }
    return [...out.values()];
  }
  // the hours each camera has recordings of: { <camera entity>: Set, or null when not known }
  async _pbHours(cams) {
    const H = this._pbHrs; if (H && Date.now() - H.at < FRESH && cams.every(c => c.id in H.by)) return H.by;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, by = { ...H?.by };
    await Promise.all(cams.map(async c => { try { by[c.id] = hoursOf(await this._pbWs('recordings/summary', c.r, { camera: c.r.cam, ...(tz ? { timezone: tz } : {}) })); } catch (e) { by[c.id] = null; } }));
    this._pbHrs = { at: Date.now(), by }; return by;
  }
  // what was recorded in a range, and the signed addresses of its video (none: nothing recorded)
  async _pbPart(c, a, b) {
    const P = pieces(await this._pbWs('recordings/get', c.r, { camera: c.r.cam, after: Math.floor(a / 1000), before: Math.ceil(b / 1000) }), a, b);
    if (!P.length) return { P };
    return { P, src: await this._pbSrc(c, a, b) };
  }
  // Home Assistant's own player plays Frigate's stream everywhere; without it, a browser that can (Safari), else the same part as one file
  async _pbSrc(c, a, b) {
    if (!customElements.get('ha-hls-player')) { // it comes with Home Assistant's live camera view
      try { (await (this._helpers ||= window.loadCardHelpers ? window.loadCardHelpers() : Promise.resolve(null)))?.createCardElement({ type: 'picture-entity', entity: c.id, camera_view: 'live' }); } catch (e) { /* not there */ }
      if (window.loadCardHelpers) await Promise.race([customElements.whenDefined('ha-hls-player'), new Promise(r => setTimeout(r, 2500))]);
    }
    const ha = !!customElements.get('ha-hls-player'), hls = ha || !!document.createElement('video').canPlayType('application/vnd.apple.mpegurl');
    return { ha, url: await this._pbSign(hls ? vodPath(c.r, a, b) : mp4Path(c.r, a, b)) };
  }
  _pbPlayer(src, P) {
    const v = document.createElement(src.ha ? 'ha-hls-player' : 'video'); v.playsInline = true;
    if (src.ha) { v.hass = this._hass; v.fitMode = P.pre ? 'contain' : 'cover'; v.autoPlay = false; v.controls = false; v.url = src.url; }
    else { v.preload = 'auto'; v.setAttribute('playsinline', ''); v.src = src.url; }
    this._pbMute(v, P.mute !== false); return v;
  }
  _pbMute(el, on) { if (el) { el.muted = on; const v = this._pbVideo(el); if (v) v.muted = on; } }
  _pbVideo(el) { return !el ? null : el.tagName === 'VIDEO' ? el : el.videoElement || el.shadowRoot?.querySelector('video') || null; }

  /* ---------- Live / Playback on the Cameras card ---------- */
  // the switch; names beside its icons where there is room for them (styles.js)
  _pbSeg() {
    if (!this._pbOffer()) return '';
    const on = !!this._pb, b = (v, icon, n, act) => `<button class="${act ? 'on' : ''}" aria-pressed="${act}" data-act="pbmode" data-v="${v}" title="${tr(n)}" aria-label="${tr(n)}">${ic(icon)}<span>${tr(n)}</span></button>`;
    return `<div class="seg camseg" role="group" aria-label="${tr('Cameras')}">${b('live', 'mdi:access-point', 'Live', !on)}${b('past', 'mdi:history', 'Playback', on)}</div>`;
  }
  _pbMode(past) {
    if (!past) return this._pbStop();
    if (this._pb) return;
    this._gate('playback', () => this._pbStart(), this._pbCams().map(c => c.id));
  }
  // range: { from, to } picked in the sheet, else the last 24 hours; at: the moment, else the last thing the cameras saw
  async _pbStart(at = null, range = null) {
    const cams = this._pbCams(); if (!cams.length || !this._hass?.callWS) return;
    clearInterval(this._pb?.timer); this._psStop(this._pb);
    const now = Date.now(), P = this._pb = { from: now - DAY, to: now, ...range, picked: !!range, at, cams, ev: null, hours: {}, part: null, got: {}, sk: {}, lag: 0, play: true, last: now, t0: performance.now() };
    this._unmountCams(); this._rerender('cams'); this._psList(P);
    const [ev, hours] = await Promise.all([this._pbEvents(cams, P.from, P.to).catch(e => { console.warn('sweet-home recordings', e); P.noEv = true; return []; }), this._pbHours(cams)]);
    if (this._pb !== P) return; // closed meanwhile
    P.ev = ev; P.hours = hours;
    if (P.at == null) P.at = nextEvent(ev, now, -1) ?? now - FRESH;
    P.at = Math.min(Math.max(P.at, P.from), P.to - 1000); P.t0 = performance.now();
    P.timer = setInterval(() => this._pbStep(), STEP);
    this._pbLoad(); this._rerender('cams');
  }
  _pbStop() {
    const P = this._pb; if (!P) return; clearInterval(P.timer); this._psStop(P); this._pb = null;
    if (!this.isConnected || !this._sections?.length) return;
    this._rerender('cams'); if (this._tab === 'security') this._refreshCams(true);
  }
  /* the players: what moves the grid (this._pb) moves the one camera of the pop-up too (this._pp, panels/camplayer.js) */
  _pbOn(P) { return !!P && (P === this._pb || P === this._pp); }
  // the hour around the moment shown, for every camera at once
  async _pbLoad(P = this._pb) {
    if (!P || P.at == null) return;
    const h = hourOf(P.at), K = P.part = { ...h }; P.got = {}; P.sk = {}; P.lag = 0;
    await Promise.all(P.cams.map(async c => {
      let g; try { g = P.hours[c.id] && !P.hours[c.id].has(hourKey(h.a)) && h.b < Date.now() - 36e5 ? { P: [] } : await this._pbPart(c, h.a, h.b); } catch (e) { console.warn('sweet-home recordings', c.id, e); g = { P: [], error: true }; }
      if (this._pbOn(P) && P.part === K) { P.got[c.id] = g; this._pbSync(P); }
    }));
  }
  // each camera's video at the moment shown: 'wait' (on its way), 'ok', 'none' (not recorded then), 'error'
  _pbStateOf(id, P = this._pb) {
    const g = P.got[id]; if (!P.cams.some(c => c.id === id)) return 'never'; if (P.scrub === 1 && P.sv?.[id]?.f) return 'ok'; if (!g || P.at < P.part?.a || P.at >= P.part?.b) return 'wait'; if (g.error) return 'error';
    return toVideo(g.P, P.at) == null ? 'none' : P.ok?.[id] || P.scrub === 1 ? 'ok' : 'wait';
  }
  _pbSync(P = this._pb) {
    if (!P?.part) return; const sp = P.sp || 1, play = P.play && !P.hold, ok = {}, was = P.ok || {}; let need = 0, ready = 0;
    for (const c of P.cams) {
      const g = P.got[c.id], box = this.shadowRoot.querySelector(`[data-live="${P.pre || 'pb'}:${CSS.escape(c.id)}"]`), at = g && toVideo(g.P, P.at);
      if (box && box._src !== g?.src) { box._src = g?.src; box.replaceChildren(...(g?.src ? [this._pbPlayer(g.src, P)] : [])); }
      const v = this._pbVideo(box?.firstChild); if (!g || at == null) { if (v && !v.paused) v.pause(); if (!g) need++; continue; }
      need++; if (!v) continue; if (P.scrub === 1 && P.sv?.[c.id]?.f) { if (!v.paused) v.pause(); continue; } // its preview shows the moment (panels/scrub.js)
      if (v.webkitDisplayingFullscreen) { P.at = toTime(g.P, v.currentTime * 1000) ?? P.at; P.play = !v.paused; ready++; ok[c.id] = true; continue; } // an iPhone's own full screen player leads
      if (v.playbackRate !== sp) v.playbackRate = sp;
      // one clock for all of them: a video that is off by more than a little is put right (while it plays not again at once: it may be loading still)
      if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - at / 1000) > (play ? 1.5 * sp : 0.2) && !(play && Date.now() - (P.sk[c.id] || 0) < 5000)) { v.currentTime = at / 1000; P.sk[c.id] = Date.now(); }
      if (play && v.paused) v.play()?.catch?.(e => { if (e?.name === 'NotAllowedError' && P.mute === false) { P.mute = true; this._pbMute(box.firstChild, true); } }); else if (!play && !v.paused) v.pause(); // an iPhone loads a video only once it plays
      if (v.readyState >= (play ? 3 : 2) && !v.seeking) { ready++; ok[c.id] = true; } else if (was[c.id] && v.readyState >= 2) ok[c.id] = true; // a short jump keeps the picture
    }
    P.ok = ok; P.need = need; P.ready = ready; this._psSee(P);
    if (P === this._pp) this._ppShow(); else this._pbShow();
  }
  // four times a second: the clock moves while a camera plays, over what nobody recorded to the next moment somebody did
  _pbStep() {
    const P = this._pb; if (!P) return; const t = performance.now(), dt = Math.min(1000, t - P.t0); P.t0 = t;
    if (!this.isConnected || this._tab !== 'security' || (!P.play && Date.now() - P.last > IDLE)) return this._pbStop();
    P.hold = document.hidden || !!this.$('sheet')?.classList.contains('open') || (!!this._dragging?.matches?.('[data-pb]') && Date.now() - P.last < 2000);
    if (this.$('sheet')?.classList.contains('open')) P.last = Date.now();
    this._pbTick(P, dt);
  }
  _pbTick(P, dt) {
    if (P.scrub === 1 && !P.hold) { P.scrub = 2; P.rel = Date.now(); } // the finger rests: the recording itself
    if (P.scrub === 1) this._psMove(P); // a preview that hung, or a list that came meanwhile
    if (P.part && P.play && !P.hold) {
      P.lag = P.ready < P.need ? P.lag + dt : 0; // wait for a slow camera, 4 seconds at most
      if (P.ready && (!P.lag || P.lag > 4000)) P.at += dt * (P.sp || 1);
      else if (!P.need && P.cams.every(c => P.got[c.id])) this._pbSkip(P);
      if (P.at >= P.to && !(P === this._pp && this._ppOn())) { P.at = P.to - 1000; P.play = false; P.last = Date.now(); }
      if (P.at >= P.part.b || P.at < P.part.a) this._pbLoad(P);
    }
    this._pbSync(P);
  }
  _pbSkip(P) {
    const L = P.cams.map(c => nextPiece(P.got[c.id]?.P, P.at)).filter(Boolean);
    const t = L.length ? Math.min(...L) : nextHour(P.cams.map(c => P.hours[c.id] || null), P.at, P === this._pp ? Date.now() : P.to);
    if (t != null && t < P.to) P.at = t; else if (t != null && P === this._pp) this._ppDay(t); else { P.play = false; P.last = Date.now(); }
  }
  _pbTime(t) { const d = new Date(t); return `${this._rpDay(d)} ${this._rpHour(d)}`; }
  // the moment shown: the time and the bar at every step, the card itself only when a minute or a camera's state changed
  _pbShow() {
    const P = this._pb, bar = this.shadowRoot.querySelector('.pbbar'), r = bar?.querySelector('input'); if (!P) return;
    if (r && P.at != null && this._dragging !== r) { r.value = String(Math.round((P.at - P.from) / 1000)); r.setAttribute('aria-valuetext', this._pbTime(P.at)); }
    const key = [Math.floor(P.at / 6e4), P.play, ...P.cams.map(c => this._pbStateOf(c.id) + seenAt(P.ev || [], c.r.cam, P.at).map(e => e.id).join())].join('|');
    if (key !== P.key) { P.key = key; this._rerender('cams'); }
  }
  // a moment chosen: on the bar (while it is dragged the previews follow: panels/scrub.js; scrub: 2 when it is let go), by an event button or in the sheet
  _pbGo(t, P = this._pb, scrub = 0) {
    if (!P?.ev) return; P.at = Math.min(Math.max(t, P.from), P.to - 1000); P.last = P.rel = Date.now(); P.scrub = scrub; if (!P.part || P.at < P.part.a || P.at >= P.part.b) this._pbLoad(P); P.ok = {}; P.sk = {}; P.lag = 0; if (scrub) this._psMove(P); this._pbSync(P);
  }
  _pbSlide(v, commit) {
    const P = this._pb; if (!P?.ev) return; const t = P.from + v * 1000; P.last = Date.now();
    if (commit) { this._dragging = null; const r = this.shadowRoot.querySelector('.pbbar input'); this._pbGo(r?.matches(':focus-visible') ? t : snap(P.ev, t, (P.to - P.from) / Math.max(80, r?.offsetWidth || 300) * 5), P, P.scrub && 2); return; }
    P.at = Math.min(Math.max(t, P.from), P.to - 1000); this._psDrag(P);
    const b = this.shadowRoot.querySelector('.pbbar .rpt b'); if (b) b.textContent = this._pbTime(t);
  }
  _pbPlay() { const P = this._pb; if (!P?.ev) return; if (!P.play && P.at >= P.to - 1500) { P.play = true; return this._pbGo(P.from); } P.play = !P.play; P.last = Date.now(); this._pbSync(); }
  _pbEvent(dir) { const P = this._pb; if (!P?.ev) return; const t = nextEvent(P.ev, P.at, dir); if (t != null) this._pbGo(t); }

  // what was seen, on the picture: each kind (or each name) once
  _pbTags(seen) { return [...new Map(seen.filter(e => e.kind).map(e => [e.kind + (e.name || ''), e])).values()].slice(0, 3).map(e => { const [cls, icon, n] = TAG[e.kind]; return `<i class="tag ${cls}">${ic(icon)}${e.name ? `<bdi>${esc(e.name)}</bdi>` : tr(n)}</i>`; }).join(''); }
  // one camera in Playback: its video, what it saw then, or why there is no picture
  _pbTileHTML(c) {
    const P = this._pb, r = P.cams.find(x => x.id === c.id)?.r, st = P.at == null ? 'wait' : this._pbStateOf(c.id), tm = P.at == null ? '' : this._rpHour(new Date(P.at));
    const seen = r && P.at != null ? seenAt(P.ev || [], r.cam, P.at).filter(e => e.kind) : [], tags = this._pbTags(seen);
    const no = { none: tr('No recording at {0}', tm), never: tr('No recordings'), error: tr('The recordings could not be loaded') }[st];
    return `<div class="cam past"${no ? '' : ` data-act="pbcam" data-id="${c.id}"`}>
        <img data-cam="${c.id}" alt="">
        <div class="camlive" data-live="pb:${c.id}"></div><div class="pbscr" data-live="pbs:${c.id}"></div>
        <div class="cam-ov${no ? ' none' : ''}">
          <div class="cam-top"><span class="live">${ic('mdi:history')}${esc(tm) || '…'}</span>
            <span class="tags">${tags}</span></div>
          ${no ? `<div class="camno">${ic('mdi:video-off-outline')}<span>${esc(no)}</span></div>` : st === 'wait' ? `<div class="camno">${ic('mdi:loading', 'spin')}</div>` : ''}
          <div class="cam-bot"><b>${esc(c.name)}</b>${no ? '' : ic('mdi:arrow-expand')}</div>
        </div></div>`;
  }
  _pbBarHTML() {
    const P = this._pb, span = P.to - P.from, off = P.ev ? '' : ' disabled', b = (act, icon, n, extra = '', dis = off) => `<button class="ibtn${act === 'pbplay' ? ' go' : ''}" data-act="${act}"${extra}${dis} title="${tr(n)}" aria-label="${tr(n)}">${ic(icon)}</button>`;
    const M = P.ev ? marks(P.ev, P.from, P.to) : [], can = d => (P.ev && nextEvent(P.ev, P.at, d) != null ? '' : ' disabled');
    return `<div class="pbbar">${b('pbplay', P.play ? 'mdi:pause' : 'mdi:play', P.play ? 'Pause' : 'Play')}
      <button class="rpt" data-act="pbpick" aria-haspopup="dialog" title="${tr('Choose day and time')}"${off}><b data-w="${esc(this._rpFit(P.from, P.to))}">${esc(P.at == null ? tr('Loading the recordings…') : this._pbTime(P.at))}</b>${ic('mdi:calendar-clock')}</button>
      <div class="pbtrk"><div class="dtrack">${M.map(m => `<i class="${m.kind || ''}${m.st ? ' st' : ''}" style="inset-inline-start:${m.x.toFixed(2)}%;width:${m.w.toFixed(2)}%"></i>`).join('')}</div><input type="range" data-pb min="0" max="${Math.floor(span / 1000)}" step="10" value="${P.at == null ? 0 : Math.round((P.at - P.from) / 1000)}"${off} aria-label="${tr('Time of day')}"></div>
      ${b('pbstep', 'mdi:skip-previous', 'The event before', ' data-d="-1"', can(-1))}${b('pbstep', 'mdi:skip-next', 'The next event', ' data-d="1"', can(1))}</div>`;
  }

  /* ---------- the day and time to play: a sheet like Replay the day's ---------- */
  _pbPickOpen() {
    const P = this._pb; if (!P?.ev) return; const d = new Date(P.at), s = ymd(d);
    this._ehPick = { s, e: s, one: true, from: [d.getHours(), d.getMinutes()].map(x => String(x).padStart(2, '0')).join(':'), m: pickMonth({ s }) };
    this._openInfo('pbpick');
  }
  _pbQuick(k) { const n = new Date(), s = ymd(k === 'today' ? n : new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)); this._ehPick = { ...this._ehPick, s, e: s, m: pickMonth({ s }), v: 'days', last: k === 'last' }; this._renderInfo(); }
  // the moment picked, or null when it is still to come
  _pbPicked() { const { s, from } = this._ehPick || {}; if (!s) return null; const t = +new Date(`${s}T${from || '00:00'}`); return t && t < Date.now() ? t : null; }
  _pbPickSheet(head) {
    const P = this._ehPick, t = P.last ? Date.now() : this._pbPicked(), n = new Date(), y = ymd(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)), Q = P.last ? 'last' : P.s === ymd(n) ? 'today' : P.s === y ? 'yesterday' : null;
    return head('mdi:calendar-clock', tr('Playback'), P.last ? tr('Last 24 hours') : t ? this._pbTime(t) : tr('Choose a time before now'))
      + `<div class="seg rpq">${[['today', 'Today'], ['yesterday', 'Yesterday'], ['last', 'Last 24 hours']].map(([k, l]) => `<button class="${k === Q ? 'on' : ''}" aria-pressed="${k === Q}" data-act="pbq" data-k="${k}">${tr(l)}</button>`).join('')}</div>`
      + this._pickCal(P.last ? { ...P, s: null, e: null } : P)
      + `<div class="rptimes one"><label class="cfl"><span>${tr('Time')}</span><input type="time" data-rpt="from" value="${esc(P.from)}"></label></div>
      <div class="drpfoot"><button class="drpcancel" data-act="sheetclose">${tr('Cancel')}</button><button class="drpok" data-act="pbok"${t ? '' : ' disabled'}>${ic('mdi:play')}${tr('Play')}</button></div>`;
  }
  _pbPickOk() {
    const P = this._ehPick, t = this._pbPicked(); if (!P?.last && !t) return; this._closeSheet();
    if (P.last) { this._pbStart(); return; }
    const r = dayRange(P.s); this._pbStart(t, r ? { from: r.start, to: Math.min(r.end, Date.now()) } : null);
  }

  // a camera tapped in Playback: the player (panels/camplayer.js), from this moment
  _pbTile(id) { const P = this._pb, c = P?.cams.find(x => x.id === id); if (!c || P.at == null) return; P.last = Date.now(); this._ppOpen(c, { at: P.at }); }

  /* ---------- the door openings' clips (the Openings list, panels/security.js) ---------- */
  // the camera of each door, for the doors that have one this person may see: Map(door id → { id, name, r, lock })
  _pbDoors(doors) {
    const out = new Map(); if (!E.playback?.doors || this._cardHidden('playback')) return out;
    const L = this._pbCams(), H = this._hass, area = id => H.entities?.[id]?.area_id || H.devices?.[H.entities?.[id]?.device_id]?.area_id || null;
    for (const d of doors) { const c = L.length && doorCamera(d, L, E.doorCams, area); if (c && !this._pbHidden([c.id], 'security')) out.set(d.id, { ...c, lock: this._pbLocked([c.id], 'security') }); }
    return out;
  }
  // what the cameras saw and recorded while the doors opened; the list is drawn again once it is here
  async _pbDoorLoad(cams, from) {
    if (this._pbDl) return; this._pbDl = true; const at = Date.now();
    const [ev] = await Promise.all([this._pbEvents(cams, from, at).catch(() => []), this._pbHours(cams)]);
    this._pbDe = { at, ev, pics: this._pbDe?.pics || {} }; this._pbDl = false; this._doorLogAgain();
  }
  // an opening's clip: its picture (what the camera saw then, when it saw something) with a play sign; no recording: a crossed-out camera
  _pbClipCell(list, i, cams) {
    const { d, e } = list[i], c = cams.get(d.id); if (!c) return '<span class="dclip"></span>';
    const R = clipOf(e.t, e.end), D = this._pbDe, H = this._pbHrs?.by[c.id], none = H && !H.has(hourKey(R.a)) && !H.has(hourKey(R.b));
    if (none) return `<span class="dclip no" title="${tr('No recordings')}" aria-label="${tr('No recordings')}">${ic('mdi:video-off-outline')}</span>`;
    const ev = !c.lock && D?.ev.filter(x => x.inst === c.r.inst && x.cam === c.r.cam && x.s < R.b && (x.e ?? Infinity) > R.a).sort((a, b) => (b.kind === 'p') - (a.kind === 'p') || Math.abs(a.s - e.t) - Math.abs(b.s - e.t))[0];
    let pic = ''; if (ev) { const p = picPath(c.r, ev); pic = D.pics[p]; if (pic === undefined) { D.pics[p] = ''; this._pbSign(p).then(u => { D.pics[p] = u; clearTimeout(this._pbPicT); this._pbPicT = setTimeout(() => this._doorLogAgain(), 60); }, () => {}); } }
    const n = `${tr('Play the clip')}: ${d.name}, ${this._pbTime(e.t)}`;
    return `<button class="dclip" data-act="dclip" data-i="${i}" title="${esc(tr('Play the clip'))}" aria-label="${esc(n)}">${pic ? `<img src="${esc(pic)}" alt="" loading="lazy">` : ''}<i>${ic(c.lock ? 'mdi:lock-outline' : 'mdi:play')}</i></button>`;
  }
  _pbDoor(i) {
    const x = this._dl?.list[i], c = x && this._pbDoors([x.d]).get(x.d.id), back = this._dl; if (!c) return;
    const R = clipOf(x.e.t, x.e.end);
    const go = () => { this._dl = back; this._ppOpen(c, { at: R.a, clip: R, door: x.d.name }); return true; };
    this._gate('playback', go, [c.id]).then(ok => { if (ok === false && this._viewPin()) this._pbBack(back); }); // the PIN pad closed: the list again
  }
  _pbBack(L = this._dl) { if (L) this._doorLog(L.f, L.door); }
  // from a door's clip to every camera at that time
  _pbAll() {
    const X = this._pp; if (!X) return; const t = X.at;
    this._gate('playback', () => { this._closeSheet(); this._pbStart(t, t < Date.now() - DAY + 6e4 ? { from: t - 36e5, to: t - 36e5 + DAY } : null); this._goCard('cams'); }, this._pbCams().map(c => c.id));
  }
}
