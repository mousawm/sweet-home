// Sweet Home — Replay the day: a bar at the bottom of the 3D view that plays today so far, or the days and times picked in its sheet (lights, doors, motion, temperatures,
// ACs…) from Home Assistant's history. Only the 3D view goes back in time: while it is drawn (scene.js sync), the card's s()
// gives the past states; the rest of the card, and every control, stays live. src/replay.js does the reading.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { esc, ic } from '../core.js';
import { SPAN, MAX_DAYS, dayRange, playTime, trail, stateAt, pastState } from '../replay.js';
import { pickMonth } from '../daterange.js';
import { ymd } from '../calendar.js';

const STEP = 200, IDLE = 180e3; // a step every 200 ms; left alone for 3 minutes, back to now

export class ReplayPanels {
  _rpToggle() { if (this._rp) this._rpStop(); else this._rpStart(this._rpToday(0), false); }
  _rpToday(back) { const n = new Date(); return dayRange(ymd(new Date(n.getFullYear(), n.getMonth(), n.getDate() - back))); } // null in the first minute of today
  // range: { start, end }, else the last 24 hours; picked: it was chosen in the sheet
  async _rpStart(range, picked = !!range) {
    const h = this._hass, scene = this._three; if (!h?.callWS || !scene?.clock) return;
    const old = this._rp, now = Date.now(); clearInterval(old?.timer);
    const R = this._rp = { start: now - SPAN, end: now, ...range, at: 0, trails: null, play: false, last: now }; R.span = R.end - R.start; this._rpDraw();
    // the entities the 3D view reads: noted while it reads them once
    const seen = this._seen3d = new Set(); try { scene.sync(); } finally { this._seen3d = null; }
    const ids = [...seen].filter(id => h.states[id] && !/^(sun|camera|image|weather|update)\./.test(id));
    try {
      const got = {}, n = Math.max(5, Math.floor(60 / Math.max(1, R.span / SPAN))); // asked in parts, so a large home's (or a long range's) answer stays small
      for (let i = 0; i < ids.length && this._rp === R; i += n) { this._rpLoad(i / ids.length); Object.assign(got, await h.callWS({ type: 'history/history_during_period', start_time: new Date(R.start).toISOString(), end_time: new Date(R.end).toISOString(), entity_ids: ids.slice(i, i + n), minimal_response: true, no_attributes: true, significant_changes_only: false }) || {}); }
      if (this._rp !== R) return; // closed meanwhile
      R.trails = new Map(Object.entries(got).map(([id, rows]) => [id, trail(rows)]).filter(x => x[1].length));
    } catch (e) { /* no history: said below */ }
    if (this._rp !== R) return;
    const run = X => { X.timer = setInterval(() => this._rpStep(), STEP); this._rpDraw(); this._rpShow(); };
    if (!R.trails?.size) {
      if (old?.trails) { this._rp = old; old.last = Date.now(); run(old); } else this._rpStop(); // back to what was playing, else to now
      this._toast(tr(picked ? 'No history for this time: Home Assistant’s recorder keeps 10 days unless set otherwise.' : 'No history to replay: Home Assistant’s recorder has none for these devices.'), true, 5000); return;
    }
    R.play = true; run(R);
  }
  _rpLoad(k) { const w = this.$?.('replay')?.querySelector('.rpw'); if (w && k) w.textContent = `${tr('Loading the history…')} ${Math.round(k * 100)}%`; }
  _rpStop() {
    const R = this._rp; if (!R) return; clearInterval(R.timer); this._rp = null; this._rpDraw();
    if (this._three) { this._three.sync(); this._three._dirty = true; }
  }
  _rpStep() {
    const R = this._rp; if (!R) return;
    if (!this.isConnected || Date.now() - R.last > IDLE && !R.play) return this._rpStop();
    if (!R.play || document.hidden || this._tab !== 'home') return;
    R.at = Math.min(R.span, R.at + R.span / playTime(R.span) * STEP / 1000); if (R.at >= R.span) { R.play = false; R.last = Date.now(); this._rpDraw(); }
    this._rpShow();
  }
  // the past, for the 3D view only (see s() in card.js)
  _rpState(id) { const R = this._rp, st = this._hass?.states[id], t = R.start + R.at; return pastState(st, stateAt(R.trails.get(id), t), t, this._hass.config); }
  _rpDay(d) { const n = new Date(), k = d.toDateString(); return k === n.toDateString() ? tr('Today') : k === new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1).toDateString() ? tr('Yesterday') : d.toLocaleDateString(this._loc(), { weekday: 'short', day: 'numeric', month: 'short' }); }
  _rpHour(d) { return d.toLocaleTimeString(this._loc(), { hour: 'numeric', minute: '2-digit' }); }
  // every day of a range with a long time in the morning and the evening, a line each: the time beside a bar keeps the room of the longest (.rpt b::after), so the bar never changes its width
  _rpFit(from, to) { const L = new Set(); for (let d = new Date(from); ; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { if (d >= to || L.size > 90) break; for (const h of [10, 22]) L.add(`${this._rpDay(d)} ${this._rpHour(new Date(2024, 0, 1, h, 0))}`); } return [...L].join('\n'); }
  _rpTime() { const d = new Date(this._rp.start + this._rp.at); return `${this._rpDay(d)} ${this._rpHour(d)}`; }
  // the moment shown: the 3D view, the time and the slider
  _rpShow() {
    const R = this._rp, el = this.$?.('replay'); if (!R?.trails || !el) return;
    this._three?.sync(); const r = el.querySelector('input'), b = el.querySelector('b'), tx = this._rpTime();
    if (b) b.textContent = tx; if (r) { if (this._dragging !== r) r.value = String(Math.round(R.at / 6e4)); r.setAttribute('aria-valuetext', tx); }
  }
  _rpSlide(v) { const R = this._rp; if (!R?.trails) return; R.at = Math.min(R.span, Math.max(0, Number(v) * 6e4)); R.play = false; R.last = Date.now(); this._rpBtn(); this._rpShow(); }
  _rpPlay() { const R = this._rp; if (!R?.trails) return; if (!R.play && R.at >= R.span) R.at = 0; R.play = !R.play; R.last = Date.now(); this._rpBtn(); this._rpShow(); }
  _rpBtn() { const R = this._rp, b = this.$?.('replay')?.querySelector('[data-act=rpplay]'); if (!b) return; const n = tr(R.play ? 'Pause' : 'Play'); b.innerHTML = ic(R.play ? 'mdi:pause' : 'mdi:play'); b.title = n; b.setAttribute('aria-label', n); }
  // the time in the bar: a sheet to pick a day or several, and the times (the calendar is Energy History's, energy.js _pickCal), or a quick pick
  _rpPickOpen() {
    const R = this._rp; if (!R?.trails) return; R.play = false; R.last = Date.now(); this._rpBtn();
    this._ehPick = R.pick && !R.pick.last ? { ...R.pick, e: R.pick.e || R.pick.s, m: pickMonth(R.pick) } : this._rpPreset(R.pick ? 'last' : 'today'); this._openInfo('rprange');
  }
  // a quick pick as days and times: today, yesterday (whole), or yesterday at this time to today at this time (last: played up to the moment Play is tapped)
  _rpPreset(k) {
    const n = new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1), hm = k === 'last' ? [n.getHours(), n.getMinutes()].map(x => String(x).padStart(2, '0')).join(':') : '00:00';
    const P = { s: ymd(k === 'today' ? n : y), e: ymd(k === 'yesterday' ? y : n), from: hm, to: hm, last: k === 'last' }; return { ...P, m: pickMonth(P) };
  }
  _rpPickSheet(head) {
    const P = this._ehPick, n = new Date(), many = !!P.e && P.e !== P.s, r = dayRange(P.s, P.e, P.from, P.to), long = r && r.end - r.start > (MAX_DAYS + 0.1) * SPAN; // 0.1: a clock change
    const all = (P.from || '00:00') === '00:00' && (P.to || '00:00') === '00:00', Q = P.last ? 'last' : !all || many ? null : P.s === ymd(n) ? 'today' : P.s === ymd(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)) ? 'yesterday' : null; // the quick pick this is
    const a = r && new Date(r.start), b = r && new Date(r.end), z = r && new Date(r.end - 1), fmt = (d, o) => d.toLocaleDateString(this._loc(), o), dm = { day: 'numeric', month: 'short' };
    const sub = !r ? tr('Choose a time before now') : long ? tr('{0} days at most', MAX_DAYS)
      : many ? (all ? `${fmt(a, dm)} – ${fmt(z, dm)}` : `${fmt(a, dm)} ${this._rpHour(a)} – ${fmt(b, dm)} ${this._rpHour(b)}`)
        : `${this._rpDay(a)} · ${all ? tr('All day') : `${this._rpHour(a)} – ${z.toDateString() !== a.toDateString() ? fmt(b, { weekday: 'short' }) + ' ' : ''}${this._rpHour(b)}`}`;
    const field = (k, n) => `<label class="cfl"><span>${tr(n)}</span><input type="time" data-rpt="${k}" value="${esc(P[k])}"></label>`;
    return head('mdi:calendar-clock', tr('Replay the day'), sub)
      + `<div class="seg rpq">${[['today', 'Today'], ['yesterday', 'Yesterday'], ['last', 'Last 24 hours']].map(([k, n]) => `<button class="${k === Q ? 'on' : ''}" aria-pressed="${k === Q}" data-act="rpq" data-k="${k}">${tr(n)}</button>`).join('')}</div>`
      + this._pickCal(P)
      + `<div class="rphint">${tr('Tap the first day, then the last')}</div><div class="rptimes">${field('from', 'Starts')}${field('to', 'Ends')}</div>
      <div class="drpfoot"><button class="drpcancel" data-act="sheetclose">${tr('Cancel')}</button><button class="drpok" data-act="rpok"${r && !long ? '' : ' disabled'}>${ic('mdi:play')}${tr('Play')}</button></div>`;
  }
  _rpPickTime(k, v) { const P = this._ehPick; if (!P || !['rprange', 'pbpick'].includes(this._info)) return; P[k] = v; P.last = false; this._renderInfo(); }
  _rpPickOk() {
    const { s, e, from, to, last } = this._ehPick || {}, r = last ? { pick: { last } } : dayRange(s, e, from, to); if (!r) return;
    this._closeSheet(); this._rpStart(last ? r : { ...r, pick: { s, e, from, to } }, !last);
  }
  _rpQuick(k) { this._ehPick = this._rpPreset(k); this._renderInfo(); }
  // the room the bar takes at the bottom of the 3D view: the house is drawn above it (scene.js _lens), the camera itself stays as the user set it
  _rpRoom(el) {
    const px = el.offsetHeight ? el.offsetHeight + 12 : 0; if (px === (this._rpPx || 0)) return;
    this._rpPx = px; this.$('viewport')?.style.setProperty('--rp', px + 'px'); if (this._three) this._three._dirty = true;
  }
  _rpDraw() {
    const el = this.$?.('replay'), R = this._rp; if (!el) return;
    if (this._rpEl !== el) { this._rpRO?.disconnect(); this._rpEl = el; (this._rpRO = new ResizeObserver(() => this._rpRoom(el))).observe(el); } // hidden (a room is open): no room taken
    el.hidden = !R; this.$('rpBtn')?.classList.toggle('on', !!R); this.$('viewport')?.classList.toggle('replaying', !!R); if (!R) { el.innerHTML = ''; return; }
    const x = `<button class="ibtn" data-act="replay" title="${tr('Back to now')}" aria-label="${tr('Back to now')}">${ic('mdi:close')}</button>`;
    const step = R.span > 216e5 ? 5 : 1, max = Math.ceil(R.span / 6e4 / step) * step; // minutes; the end stays reachable
    el.innerHTML = !R.trails ? `<span class="rpw">${esc(tr('Loading the history…'))}</span>${x}`
      : `<button class="ibtn" data-act="rpplay"></button><button class="rpt" data-act="rprange" aria-haspopup="dialog" title="${tr('Choose day and time')}"><b data-w="${esc(this._rpFit(R.start, R.start + R.span))}">${esc(this._rpTime())}</b>${ic('mdi:calendar-clock')}</button><input type="range" min="0" max="${max}" step="${step}" value="${Math.round(R.at / 6e4)}" data-replay aria-label="${tr('Time of day')}">${x}`;
    this._rpBtn();
  }
}
