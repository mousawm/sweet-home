// Sweet Home — the player of one camera's recordings (Frigate), in a pop-up: a camera tapped in Playback, or the clip of a door being
// opened. Speed, 10 seconds back and forward, the event before and after, full screen; a timeline of what was seen (an hour, 6 hours or
// the whole day), the day; Keep, Save clip and Photo; and the day's events (beside it on a wide screen, in a tab on a phone).
// The engine that loads and plays is panels/playback.js's (_pbLoad, _pbTick, _pbSync…), which takes this player's state: this._pp.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr, isRTL } from '../i18n.js';
import { esc, ic, morph, pretty, tc, COARSE, devGet, devSet } from '../core.js';
import { ymd } from '../calendar.js';
import { dayRange } from '../replay.js';
import { seenAt, marks, nextEvent, snap, hourKey, windowOf, saveRange, unseenOf, mp4Path, picPath, LEAD } from '../playback.js';

const HOUR = 36e5, SPEEDS = [1, 2, 4, 8], PAGE = 30;
const LANES = [['p', 'mdi:walk', 'People'], ['c', 'mdi:car', 'Cars'], ['a', 'mdi:paw', 'Animals']];
const ICON = { p: 'mdi:walk', c: 'mdi:car', a: 'mdi:paw' };
const pad = n => String(n).padStart(2, '0');

export class CamPlayerPanels {
  // o: { at, clip: { a, b }, door: its name (opened from the Openings list) }
  async _ppOpen(c, o) {
    this._closeSheet(); const sh = this.$('sheet'); if (!sh) return; clearInterval(this._pp?.timer); this._psStop(this._pp);
    const X = this._pp = { pre: 'pp', cams: [c], all: this._pbCams().filter(x => x.id === c.id || !this._pbLocked([x.id], 'cams')), ev: null, hours: {}, got: {}, sk: {}, lag: 0, days: {}, pics: {},
      play: true, sp: 1, mute: true, zoom: 1, tab: 'rec', kind: '', zone: '', kept: false, n: PAGE, last: Date.now(), t0: performance.now(), ...o };
    sh.innerHTML = `<div class="sheet pbp" role="dialog" aria-label="${tr('Playback')}"></div>`; sh.classList.add('open');
    sh.firstElementChild.addEventListener('scroll', e => this._ppMore(e.currentTarget), { capture: true, passive: true });
    X.timer = setInterval(() => this._ppStep(), 250);
    await this._ppDay(X.at);
  }
  _ppBox() { return this.$?.('sheet')?.querySelector('.pbp') || null; }
  // the day of a moment: what the camera saw then and, with it, what nobody has looked at yet
  async _ppDay(at) {
    const X = this._pp, c = X?.cams[0]; if (!X) return; const r = dayRange(ymd(new Date(at))), now = Date.now();
    X.from = r ? r.start : at - HOUR; X.to = Math.min(r ? r.end : now, now); X.at = Math.min(Math.max(at, X.from), X.to - 1000); X.part = null; X.got = {}; X.ok = {}; X.n = PAGE; X.scrub = 0;
    const k = `${c.id} ${X.from}`, D = X.days[k]; X.dayKey = k; X.ev = D && now - D.at < 6e4 ? D.ev : null; X.unseen = X.ev ? D.unseen : null; this._ppDraw();
    this._pbLoad(X); this._psList(X);
    if (!X.ev) {
      const [ev, unseen, hours] = await Promise.all([this._pbEvents([c], X.from, X.to).catch(e => { console.warn('sweet-home recordings', e); return []; }),
        this._pbWs('reviews/get', c.r, { cameras: [c.r.cam], after: X.from / 1000, before: X.to / 1000, limit: 1000 }).then(unseenOf, () => new Map()), this._pbHours([c])]);
      X.days[k] = { at: Date.now(), ev, unseen }; if (this._pp !== X || X.dayKey !== k) return;
      X.ev = ev; X.unseen = unseen; X.hours = hours; X.key = null; this._ppDraw();
    }
  }
  // the list goes on by itself as its end comes near
  _ppMore(box) { const X = this._pp, b = box.querySelector('.ppmore'); if (X && b?.offsetParent && b.getBoundingClientRect().top < box.getBoundingClientRect().bottom + 500) { X.n += PAGE; this._ppDraw(); } }
  // the end of what is loaded: on into the next day, or what was recorded meanwhile today; false: there is nothing later yet
  _ppOn() { const X = this._pp; if (Date.now() - X.to < 6e4) return false; this._ppDay(X.to); return true; }
  _ppStop() { const X = this._pp; if (!X) return; clearInterval(X.timer); this._psStop(X); this._pp = null; }
  _ppStep() {
    const X = this._pp, box = this._ppBox(); if (!X) return; const t = performance.now(), dt = Math.min(1000, t - X.t0); X.t0 = t;
    if (!box || !this.isConnected) return this._ppStop(); // the pop-up was closed
    X.hold = document.hidden || !box.querySelector('.ppbox')?.offsetParent || (!!this._dragging?.matches?.('[data-pp]') && Date.now() - X.last < 2000); // on the Events tab too
    this._pbTick(X, dt); if (X.play && !X.hold && X.unseen?.size) this._ppWatched();
  }
  _ppEvent() { const X = this._pp; return X.ev ? seenAt(X.ev, X.cams[0].r.cam, X.at).sort((a, b) => (b.kind === 'p') - (a.kind === 'p') || b.s - a.s)[0] || null : null; }
  _ppClock(t) { return new Date(t).toLocaleTimeString(this._loc(), { hour: 'numeric', minute: '2-digit', second: '2-digit' }); }
  // what moves with the time at every step; the rest only when it changed
  _ppShow(draw = true) {
    const X = this._pp, box = this._ppBox(); if (!X || !box) return; const w = windowOf(X.at, X.from, X.zoom), ck = box.querySelector('.ppclock b'); if (ck) ck.textContent = this._ppClock(X.at);
    const put = (k, a, b) => { const r = box.querySelector(`input[data-pp=${k}]`), h = box.querySelector(`.pph[data-h=${k}]`); if (h) h.style.insetInlineStart = `${((X.at - a) / (b - a) * 100).toFixed(3)}%`; if (r && this._dragging !== r) { r.value = String(Math.round((X.at - a) / 1000)); r.setAttribute('aria-valuetext', this._ppClock(X.at)); } };
    put('win', ...w); put('day', X.from, X.from + 24 * HOUR);
    const key = [Math.floor(X.at / 6e4), X.play, w[0], X.mute, this._pbStateOf(X.cams[0].id, X), this._ppEvent()?.id].join('|');
    if (draw && key !== X.key) { X.key = key; this._ppDraw(); }
  }

  /* ---------- drawing ---------- */
  _ppDraw() {
    const X = this._pp, box = this._ppBox(); if (!X || !box) return; box.dataset.tab = X.tab;
    const tpl = document.createElement('template'); tpl.innerHTML = this._ppHTML();
    if (!box.firstChild) box.replaceChildren(tpl.content); else morph(box, tpl.content, this._dragging);
    for (const s of box.querySelectorAll('select[data-ppsel]')) { const v = s.dataset.ppsel === 'cam' ? X.cams[0].id : X.zone; if (s.value !== v) s.value = v; }
  }
  // the hours under the timeline: "2:15" in an hour, "3 PM" in more
  _ppTick(t) { return X1(new Date(t), this._loc(), this._pp.zoom === 1); }
  _ppHTML() {
    const X = this._pp, c = X.cams[0], st = this._pbStateOf(c.id, X), now = Date.now(), ev = this._ppEvent(), K = (k, icon, n, extra = '', dis = false, cls = 'ibtn bare') => `<button class="${cls}" data-act="pp" data-k="${k}"${extra}${dis ? ' disabled' : ''} title="${tr(n)}" aria-label="${tr(n)}">${ic(icon)}</button>`;
    const no = { none: tr('No recording at {0}', this._rpHour(new Date(X.at))), error: tr('The recordings could not be loaded') }[st], can = d => !!X.ev && nextEvent(X.ev, X.at, d) != null, n = X.ev && this._ppFound().length;
    const camSel = X.all.length > 1 ? `<select data-ppsel="cam" aria-label="${tr('Cameras')}">${X.all.map(x => `<option value="${x.id}"${x.id === c.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : '';
    return `${X.door ? `<button class="mlback" data-act="pbback">${ic('mdi:chevron-left')}<span>${tr('Openings')}</span></button>` : ''}
      <div class="sh-h">${ic('mdi:cctv')}<div><b class="ppcam">${esc(c.name)}${camSel ? ic('mdi:chevron-down') : ''}${camSel}</b><span>${esc(this._pbTime(X.at))}${X.door && X.door !== c.name ? ` · ${esc(X.door)}` : ''}</span></div>
        ${X.all.length > 1 && X.all.length < 5 ? `<div class="seg ppcams">${X.all.map(x => `<button class="${x.id === c.id ? 'on' : ''}" aria-pressed="${x.id === c.id}" data-act="pp" data-k="cam" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : '<div class="seg ppcams" hidden></div>'}
        <button class="ibtn" data-act="sheetclose" aria-label="${tr('Close')}">${ic('mdi:close')}</button></div>
      <div class="seg pptabs">${[['rec', 'mdi:filmstrip', 'Recordings'], ['ev', 'mdi:motion-sensor', 'Events']].map(([v, icon, l]) => `<button class="${X.tab === v ? 'on' : ''}" aria-pressed="${X.tab === v}" data-act="pp" data-k="tab" data-v="${v}">${ic(icon)}${tr(l)}${v === 'ev' && n != null ? ` <em>${n}</em>` : ''}</button>`).join('')}</div>
      <div class="ppgrid"><div class="ppmain">
        <div class="ppstage${X.turn ? ' turn' : ''}"><div class="ppturn"><div class="pbvid" data-act="pp" data-k="play"><div class="ppbox" data-live="pp:${c.id}"></div><div class="pbscr" data-live="pps:${c.id}"></div>
            <div class="cam-top"><span class="live ppclock">${ic('mdi:history')}<b>${esc(this._ppClock(X.at))}</b></span><span class="tags">${no ? '' : this._pbTags(seenAt(X.ev || [], c.r.cam, X.at))}</span></div>
            <div class="camno${no ? ' none' : ''}">${no ? `${ic('mdi:video-off-outline')}<span>${esc(no)}</span>` : st === 'wait' ? ic('mdi:loading', 'spin') : ''}</div>
            ${K('mute', X.mute ? 'mdi:volume-off' : 'mdi:volume-high', X.mute ? 'Unmute' : 'Mute', '', false, 'ppmute')}${K('turn', X.turn ? 'mdi:phone-rotate-portrait' : 'mdi:phone-rotate-landscape', X.turn ? 'Upright view' : 'Horizontal view', '', false, 'ppmute ppturnb')}</div>
          <div class="pptrans"><button class="ibtn bare ppsp" data-act="pp" data-k="speed" title="${tr('Speed')}" aria-label="${tr('Speed')}: ${X.sp}×">${X.sp}×</button>${K('prev', 'mdi:skip-previous', 'The event before', '', !can(-1))}${K('back', isRTL() ? 'mdi:fast-forward-10' : 'mdi:rewind-10', 'Back 10 seconds')}${K('play', X.play ? 'mdi:pause' : 'mdi:play', X.play ? 'Pause' : 'Play', '', false, 'ibtn go')}${K('fwd', isRTL() ? 'mdi:rewind-10' : 'mdi:fast-forward-10', 'Forward 10 seconds')}${K('next', 'mdi:skip-next', 'The next event', '', !can(1))}${K('full', X.full ? 'mdi:fullscreen-exit' : 'mdi:fullscreen', 'Full screen')}</div></div></div>
        <div class="ppacts"><button class="${ev?.keep ? 'on' : ''}" aria-pressed="${!!ev?.keep}" data-act="pp" data-k="keep"${ev ? '' : ' disabled'} title="${tr('Frigate keeps this event for good')}">${ic(ev?.keep ? 'mdi:star' : 'mdi:star-outline')}${tr(ev?.keep ? 'Kept' : 'Keep')}</button><button data-act="pp" data-k="save"${no ? ' disabled' : ''}>${ic('mdi:download')}${tr('Save clip')}</button><button data-act="pp" data-k="photo"${st === 'ok' ? '' : ' disabled'}>${ic('mdi:camera-outline')}${tr('Photo')}</button></div>
        ${this._ppLanes(now)}
        ${X.door && this._pbOffer() ? `<button class="almore" data-act="pball">${ic('mdi:history')} ${tr('All cameras at this time')}</button>` : '<button class="almore" hidden></button>'}
      </div><div class="ppside"><div class="ppev">${this._ppList()}</div></div></div>`;
  }
  _ppLanes(now) {
    const X = this._pp, [a, b] = windowOf(X.at, X.from, X.zoom), ev = X.ev || [], bar = L => L.map(m => `<i class="${m.kind || ''}${m.st ? ' st' : ''}" style="inset-inline-start:${m.x.toFixed(2)}%;width:${m.w.toFixed(2)}%"></i>`).join(''), at = (t, f, e) => ((t - f) / (e - f) * 100).toFixed(2);
    const lane = ([k, icon, n]) => `<span class="ln ${k || ''}">${ic(icon)}${tr(n)}</span><div class="lane">${bar(marks(ev.filter(e => e.kind === k), a, b, 0.8))}</div>`, range = (k, f, e) => `<input type="range" data-pp="${k}" min="0" max="${Math.round((e - f) / 1000)}" step="1" value="${Math.round((X.at - f) / 1000)}" aria-label="${tr('Time of day')}">`;
    const d = new Date(X.from), next = +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), prev = +new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1), H = X.hours[X.cams[0].id], first = H?.size ? [...H].sort()[0].slice(0, 10) : null;
    const go = (k, icon, n, off) => `<button class="ibtn bare" data-act="pp" data-k="day" data-v="${k}"${off ? ' disabled' : ''} title="${tr(n)}" aria-label="${tr(n)}">${ic(icon)}</button>`;
    return `<div class="pplanes"><span></span><div class="ppticks">${[0, 1, 2, 3, 4].map(i => `<span>${esc(this._ppTick(a + (b - a) * i / 4))}</span>`).join('')}</div>
        ${[...LANES, ...(ev.some(e => !e.kind) ? [[null, 'mdi:dots-horizontal', 'Other']] : [])].map(lane).join('')}
        <div class="ppover">${range('win', a, b)}<span class="pph" data-h="win" style="inset-inline-start:${at(X.at, a, b)}%"></span></div></div>
      <div class="ppnav"><div class="ppday">${go(prev, 'mdi:chevron-left', 'Previous day', !!first && ymd(new Date(prev)) < first)}<label>${ic('mdi:calendar')}<b>${esc(this._rpDay(d))}</b><input type="date" data-ppsel="date" value="${ymd(d)}" max="${ymd(new Date(now))}"${first ? ` min="${first}"` : ''} aria-label="${tr('Choose a day')}"></label>${go(next, 'mdi:chevron-right', 'Next day', next > now)}</div>
        <div class="seg">${[1, 6, 24].map(z => `<button class="${X.zoom === z ? 'on' : ''}" aria-pressed="${X.zoom === z}" data-act="pp" data-k="zoom" data-v="${z}">${tr('{0} h', z)}</button>`).join('')}</div></div>
      <div class="ppdaybar"${X.zoom === 24 ? ' hidden' : ''}><div class="dtrack">${bar(marks(ev, X.from, X.from + 24 * HOUR))}<u style="inset-inline-start:${at(a, X.from, X.from + 24 * HOUR)}%;width:${(X.zoom / 24 * 100).toFixed(2)}%"></u></div>${range('day', X.from, X.from + 24 * HOUR)}<div class="ppticks">${[0, 6, 12, 18, 24].map(h => `<span>${esc(X1(new Date(+d + h * HOUR), this._loc(), false))}</span>`).join('')}</div></div>`;
  }
  // an event's picture, asked for once it is listed
  _ppPic(e) {
    const X = this._pp, p = picPath(X.cams[0].r, e); if (X.pics[p] === undefined) { X.pics[p] = ''; this._pbSign(p).then(u => { X.pics[p] = u; clearTimeout(X.picT); X.picT = setTimeout(() => this._pp === X && this._ppDraw(), 60); }, () => {}); }
    return X.pics[p];
  }
  _ppLabel(e) { const n = tc(pretty(e.label)); return e.name || tr(n); }
  // the day's events the filters leave: the list, and the number beside Events
  _ppFound() { const X = this._pp; return X.ev.filter(e => (!X.kind || e.kind === X.kind) && (!X.zone || e.zones.includes(X.zone)) && (!X.kept || e.keep)); }
  _ppList() {
    const X = this._pp; if (!X.ev) return `<div class="mempty">${tr('Loading the recordings…')}</div>`;
    const zones = [...new Set(X.ev.flatMap(e => e.zones))].sort(), zn = z => tc(pretty(z)), chip = (on, k, v, icon, n) => `<button class="fbtn${on ? ' on' : ''}" aria-pressed="${on}" data-act="pp" data-k="${k}" data-v="${v}">${icon ? ic(icon) : ''}${tr(n)}</button>`;
    const L = this._ppFound().reverse(), cur = this._ppEvent()?.id;
    return `<div class="ppevh"><b>${tr('Events')} <em>${L.length}</em></b></div>
      <div class="ppchips">${chip(!X.kind, 'kind', '', '', 'All')}${LANES.map(([k, icon, n]) => chip(X.kind === k, 'kind', k, icon, n)).join('')}</div>
      <div class="ppchips">${zones.length ? `<label class="fbtn${X.zone ? ' on' : ''}">${ic('mdi:map-marker-outline')}${esc(X.zone ? zn(X.zone) : tr('Any zone'))}${ic('mdi:chevron-down')}<select data-ppsel="zone" aria-label="${tr('Any zone')}"><option value="">${tr('Any zone')}</option>${zones.map(z => `<option value="${esc(z)}"${z === X.zone ? ' selected' : ''}>${esc(zn(z))}</option>`).join('')}</select></label>` : ''}${chip(X.kept, 'kept', '', 'mdi:star-outline', 'Kept')}${X.unseen?.size ? `<button class="fbtn seen" data-act="pp" data-k="seen">${ic('mdi:check-all')}${tr('Mark seen')}</button>` : ''}</div>
      ${L.slice(0, X.n).map(e => { const pic = this._ppPic(e), z = [e.zones.map(zn).join(', '), e.score ? `${Math.round(e.score * 100)}%` : ''].filter(Boolean).join(' · '), n = this._ppLabel(e), tm = this._rpHour(new Date(e.s));
        return `<div class="ppe${e.id === cur ? ' on' : ''}"><button class="ppe-go" data-act="pp" data-k="ev" data-v="${esc(e.id)}" aria-label="${esc(`${tr('Play the clip')}: ${n}, ${tm}`)}"><span class="ppth">${pic ? `<img src="${esc(pic)}" alt="" loading="lazy">` : ''}<i>${ic('mdi:play')}</i></span><span class="ppe-t"><b class="${e.kind || ''}">${ic(ICON[e.kind] || 'mdi:motion-sensor')}<bdi>${esc(n)}</bdi>${X.unseen?.has(e.id) ? `<u title="${tr('Not seen yet')}"></u>` : ''}</b><span>${esc(tm)}${e.e ? ` · ${this._ppDur(e.e - e.s)}` : ''}</span><span>${esc(z)}</span></span></button>
          <button class="ibtn bare${e.keep ? ' on' : ''}" data-act="pp" data-k="star" data-v="${esc(e.id)}" aria-pressed="${e.keep}" title="${tr(e.keep ? 'Kept' : 'Keep')}" aria-label="${tr(e.keep ? 'Kept' : 'Keep')}">${ic(e.keep ? 'mdi:star' : 'mdi:star-outline')}</button></div>`; }).join('') || `<div class="mempty">${tr('No events')}</div>`}
      ${L.length > X.n ? `<button class="almore ppmore" data-act="pp" data-k="more">${tr('Show more')}</button>` : ''}`;
  }
  _ppDur(ms) { return ms < 6e4 ? new Intl.NumberFormat(this._loc(), { style: 'unit', unit: 'second', unitDisplay: 'narrow' }).format(Math.max(1, Math.round(ms / 1000))) : this._dmDur(ms); }

  /* ---------- what a tap does ---------- */
  _ppDo(k, v) {
    const X = this._pp; if (!X) return; X.last = Date.now(); const go = t => this._pbGo(t, X), redraw = () => { X.key = null; this._ppDraw(); };
    if (k === 'play') { if (!X.play && X.at >= X.to - 1500 && !this._ppOn()) go(X.to - 6e4); X.play = !X.play; this._pbSync(X); }
    else if (k === 'speed') { X.sp = SPEEDS[(SPEEDS.indexOf(X.sp) + 1) % SPEEDS.length]; redraw(); this._pbSync(X); }
    else if (k === 'back' || k === 'fwd') { const t = X.at + (k === 'fwd' ? 1e4 : -1e4); if (t < X.from || (t >= X.to && Date.now() - X.to > 6e4)) this._ppDay(t); else go(t); } // over midnight too
    else if (k === 'prev' || k === 'next') { const t = X.ev && nextEvent(X.ev, X.at, k === 'next' ? 1 : -1); if (t != null) go(t); }
    else if (k === 'mute') { X.mute = !X.mute; this._pbMute(this._ppBox()?.querySelector('.ppbox')?.firstChild, X.mute); redraw(); }
    else if (k === 'full') this._ppFull();
    else if (k === 'turn') { X.turn = !X.turn; devSet('ppturn', X.turn ? 'on' : 'off'); redraw(); }
    else if (k === 'tab') { X.tab = v; redraw(); }
    else if (k === 'zoom') { X.zoom = Number(v); redraw(); this._ppShow(); }
    else if (k === 'kind') { X.kind = X.kind === v ? '' : v; X.n = PAGE; redraw(); }
    else if (k === 'kept') { X.kept = !X.kept; X.n = PAGE; redraw(); }
    else if (k === 'more') { X.n += PAGE; redraw(); }
    else if (k === 'ev') { const e = X.ev?.find(x => x.id === v); if (e) { X.tab = 'rec'; X.play = true; redraw(); go(e.s - LEAD); } }
    else if (k === 'cam') this._ppCam(v);
    else if (k === 'day') { const d = new Date(Number(v)), a = new Date(X.at); d.setHours(a.getHours(), a.getMinutes(), a.getSeconds()); this._ppDay(Math.min(+d, Date.now() - 6e4)); }
    else if (k === 'star' || k === 'keep') this._ppKeep(k === 'star' ? X.ev?.find(x => x.id === v) : this._ppEvent());
    else if (k === 'seen') this._ppSeen();
    else if (k === 'save') this._ppSave();
    else if (k === 'photo') this._ppPhoto();
  }
  // a list or the calendar: another camera at the same moment, a zone, another day
  _ppPick(k, v) { const X = this._pp; if (!X) return; if (k === 'cam') this._ppCam(v); else if (k === 'zone') { X.zone = v; X.n = PAGE; this._ppDraw(); } else if (k === 'date' && v) this._ppDo('day', +new Date(`${v}T00:00`)); }
  _ppCam(id) { const X = this._pp, c = X.all.find(x => x.id === id); if (!c || c.id === X.cams[0].id) return; this._psStop(X); X.cams = [c]; X.zone = ''; X.key = null; this._ppDay(X.at); }
  // the timeline: the picture follows while it is dragged, a tap near an event goes to it
  _ppSlide(k, v, commit) {
    const X = this._pp; if (!X) return; const a = k === 'win' ? windowOf(X.at, X.from, X.zoom)[0] : X.from, len = (k === 'win' ? X.zoom : 24) * HOUR, t = Math.min(a + v * 1000, X.to - 1000); X.last = Date.now();
    if (!commit) { X.at = Math.min(t, a + len - 1000); this._psDrag(X); this._ppShow(false); return; } // the rest is drawn at the next step: the picture must keep up with the finger
    this._dragging = null; const r = this._ppBox()?.querySelector(`input[data-pp=${k}]`); this._pbGo(r?.matches(':focus-visible') ? t : snap(X.ev || [], t, len / Math.max(80, r?.offsetWidth || 300) * 5), X, X.scrub && 2); // with the keyboard: that second
  }
  _ppFull() {
    const X = this._pp, el = this._ppBox()?.querySelector('.ppstage'), v = this._pbVideo(el?.querySelector('.ppbox')?.firstChild); if (!el) return;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    el.onfullscreenchange ||= () => { X.full = !!document.fullscreenElement; X.key = null; if (this._pp === X) this._ppDraw(); };
    X.turn = COARSE && devGet('ppturn') !== 'off' && (v?.videoWidth ?? 16) >= (v?.videoHeight ?? 9); this._ppDraw(); // a phone held upright: the picture lies on its side and fills the screen (styles.js)
    if (el.requestFullscreen) el.requestFullscreen().catch(() => v?.webkitEnterFullscreen?.()); else v?.webkitEnterFullscreen?.(); // an iPhone: its own player
  }
  // View only, locked again meanwhile: the PIN, then the player again where it was
  _ppGate() { const X = this._pp, c = X.cams[0]; if (!this._pbLocked([c.id], 'cams') || X.door && !this._pbLocked([c.id], 'security')) return false; this._gate('playback', () => { this._ppOpen(c, { at: X.at, clip: X.clip, door: X.door }); }, [c.id]); return true; }
  // Frigate keeps the event, whatever its settings delete
  async _ppKeep(e) {
    const X = this._pp; if (!e || this._ppGate()) return; const on = !e.keep; e.keep = on; this._ppDraw(); this.haptic('light');
    try { await this._hass.callWS({ type: 'frigate/event/retain', instance_id: X.cams[0].r.inst, event_id: e.id, retain: on }); } catch (err) { console.warn('sweet-home recordings', err); e.keep = !on; if (this._pp === X) this._ppDraw(); this._toast(tr('Frigate did not accept it'), true); }
  }
  async _ppSeen() {
    const X = this._pp, was = X.unseen; if (!was?.size || this._ppGate()) return; const D = X.days[X.dayKey]; X.unseen = new Map(); if (D) D.unseen = X.unseen; this._ppDraw();
    try { await this._hass.callWS({ type: 'frigate/reviews/viewed', instance_id: X.cams[0].r.inst, ids: [...new Set(was.values())], viewed: true }); } catch (err) { console.warn('sweet-home recordings', err); if (D) D.unseen = was; if (this._pp === X) { X.unseen = was; this._ppDraw(); } this._toast(tr('Frigate did not accept it'), true); }
  }
  // an event that plays (from a little before it) has been looked at: its dot goes, and Frigate's review item, which may hold several events, is marked there too
  async _ppWatched() {
    const X = this._pp, c = X.cams[0], now = Date.now(); if (!X.ev || this._pbStateOf(c.id, X) !== 'ok' || this._pbLocked([c.id], X.door ? 'security' : 'cams')) return;
    const ids = new Set(X.ev.filter(e => X.unseen.has(e.id) && X.at >= e.s - LEAD - 500 && X.at <= (e.e ?? now) + 1000).map(e => X.unseen.get(e.id))); if (!ids.size) return;
    for (const [k, v] of [...X.unseen]) if (ids.has(v)) X.unseen.delete(k);
    this._ppDraw(); try { await this._hass.callWS({ type: 'frigate/reviews/viewed', instance_id: c.r.inst, ids: [...ids], viewed: true }); } catch (err) { console.warn('sweet-home recordings', err); }
  }
  _ppFile(t, ext) { const d = new Date(t); return `${this._pp.cams[0].name.replace(/[\\/:*?"<>|]+/g, ' ')} ${ymd(d)} ${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}.${ext}`; }
  _ppLink(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); }
  async _ppSave() {
    const X = this._pp, [a, b] = saveRange(X.at, this._ppEvent(), X.clip), name = this._ppFile(a, 'mp4');
    try { const u = await this._pbSign(mp4Path(X.cams[0].r, a, b)); this._ppLink(u, name); this._toast(tr('Saving the clip: {0}', `${this._ppClock(a)} – ${this._ppClock(b)}`), false, 4000); } catch (e) { console.warn('sweet-home recordings', e); this._toast(tr('It could not be saved'), true); }
  }
  // the picture shown, as a file: on a phone with its share sheet where it has one
  async _ppPhoto() {
    const X = this._pp, v = this._pbVideo(this._ppBox()?.querySelector('.ppbox')?.firstChild), name = this._ppFile(X.at, 'jpg');
    try {
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      const blob = await new Promise((ok, no) => c.toBlob(x => (x ? ok(x) : no(new Error('no picture'))), 'image/jpeg', 0.92)), file = new File([blob], name, { type: 'image/jpeg' });
      if (COARSE && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
      const u = URL.createObjectURL(blob); this._ppLink(u, name); setTimeout(() => URL.revokeObjectURL(u), 6e4); this._toast(tr('Photo saved'));
    } catch (e) { console.warn('sweet-home recordings', e); this._toast(tr('It could not be saved'), true); }
  }
}
// a time for the axis, without AM / PM when the minutes say enough
function X1(d, loc, min) {
  return min ? new Intl.DateTimeFormat(loc, { hour: 'numeric', minute: '2-digit' }).formatToParts(d).filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim() : d.toLocaleTimeString(loc, { hour: 'numeric' });
}
