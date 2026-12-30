// Sweet Home — Replay the day: a bar at the bottom of the 3D view that plays its last 24 hours, or a day and time picked in its sheet (lights, doors, motion, temperatures,
// ACs…) from Home Assistant's history. Only the 3D view goes back in time: while it is drawn (scene.js sync), the card's s()
// gives the past states; the rest of the card, and every control, stays live. src/replay.js does the reading.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { esc, ic } from '../core.js';
import { SPAN, dayRange, trail, stateAt, pastState } from '../replay.js';
import { pickMonth } from '../daterange.js';
import { ymd } from '../calendar.js';

const PLAY_IN = 60, STEP = 200, IDLE = 180e3; // the whole range in 60 s (a short one in finer steps), a step every 200 ms; left alone for 3 minutes, back to now

export class ReplayPanels {
  _rpToggle() { if (this._rp) this._rpStop(); else this._rpStart(); }
  // range: { start, end } picked in the sheet, else the last 24 hours
  async _rpStart(range) {
    const h = this._hass, scene = this._three; if (!h?.callWS || !scene?.clock) return;
    const old = this._rp, now = Date.now(); clearInterval(old?.timer);
    const R = this._rp = { start: now - SPAN, end: now, ...range, at: 0, trails: null, play: false, last: now }; R.span = R.end - R.start; this._rpDraw();
    // the entities the 3D view reads: noted while it reads them once
    const seen = this._seen3d = new Set(); try { scene.sync(); } finally { this._seen3d = null; }
    const ids = [...seen].filter(id => h.states[id] && !/^(sun|camera|image|weather|update)\./.test(id));
    try {
      const got = {}; // asked in parts, so a large home's answer stays small
      for (let i = 0; i < ids.length; i += 60) Object.assign(got, await h.callWS({ type: 'history/history_during_period', start_time: new Date(R.start).toISOString(), end_time: new Date(R.end).toISOString(), entity_ids: ids.slice(i, i + 60), minimal_response: true, no_attributes: true, significant_changes_only: false }) || {});
      if (this._rp !== R) return; // closed meanwhile
      R.trails = new Map(Object.entries(got).map(([id, rows]) => [id, trail(rows)]).filter(x => x[1].length));
    } catch (e) { /* no history: said below */ }
    if (this._rp !== R) return;
    const run = X => { X.timer = setInterval(() => this._rpStep(), STEP); this._rpDraw(); this._rpShow(); };
    if (!R.trails?.size) {
      if (old?.trails) { this._rp = old; old.last = Date.now(); run(old); } else this._rpStop(); // back to what was playing, else to now
      this._toast(tr(range ? 'No history for this time: Home Assistant’s recorder keeps 10 days unless set otherwise.' : 'No history to replay: Home Assistant’s recorder has none for these devices.'), true, 5000); return;
    }
    R.play = true; run(R);
  }
  _rpStop() {
    const R = this._rp; if (!R) return; clearInterval(R.timer); this._rp = null; this._rpDraw();
    if (this._three) { this._three.sync(); this._three._dirty = true; }
  }
  _rpStep() {
    const R = this._rp; if (!R) return;
    if (!this.isConnected || Date.now() - R.last > IDLE && !R.play) return this._rpStop();
    if (!R.play || document.hidden || this._tab !== 'home') return;
    R.at = Math.min(R.span, R.at + R.span / PLAY_IN * STEP / 1000); if (R.at >= R.span) { R.play = false; R.last = Date.now(); this._rpDraw(); }
    this._rpShow();
  }
  // the past, for the 3D view only (see s() in card.js)
  _rpState(id) { const R = this._rp, st = this._hass?.states[id], t = R.start + R.at; return pastState(st, stateAt(R.trails.get(id), t), t, this._hass.config); }
  _rpDay(d) { const n = new Date(), k = d.toDateString(); return k === n.toDateString() ? tr('Today') : k === new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1).toDateString() ? tr('Yesterday') : d.toLocaleDateString(this._loc(), { weekday: 'short', day: 'numeric', month: 'short' }); }
  _rpHour(d) { return d.toLocaleTimeString(this._loc(), { hour: 'numeric', minute: '2-digit' }); }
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
  // the time in the bar: a sheet to pick a day and its times (the calendar is Energy History's, energy.js _pickCal), or a quick pick
  _rpPickOpen() {
    const R = this._rp; if (!R?.trails) return; R.play = false; R.last = Date.now(); this._rpBtn();
    const P = R.pick || { s: ymd(new Date(R.start + R.at)), from: '00:00', to: '00:00' };
    this._ehPick = { s: P.s, e: P.s, from: P.from, to: P.to, one: true, m: pickMonth({ s: P.s }) }; this._openInfo('rprange');
  }
  _rpPickSheet(head) {
    const P = this._ehPick, r = dayRange(P.s, P.from, P.to), at = x => new Date(x), n = new Date();
    const all = (P.from || '00:00') === '00:00' && (P.to || '00:00') === '00:00', Q = !all ? null : P.s === ymd(n) ? 'today' : P.s === ymd(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)) ? 'yesterday' : null; // the quick pick this is
    const a = r && at(r.start), b = r && at(r.end), far = r && at(r.end - 1).toDateString() !== a.toDateString(); // the end is on the next day
    const sub = !r ? tr('Choose a time before now') : `${this._rpDay(a)} · ${all ? tr('All day') : `${this._rpHour(a)} – ${far ? b.toLocaleDateString(this._loc(), { weekday: 'short' }) + ' ' : ''}${this._rpHour(b)}`}`;
    const field = (k, n) => `<label class="cfl"><span>${tr(n)}</span><input type="time" data-rpt="${k}" value="${esc(P[k])}"></label>`;
    return head('mdi:calendar-clock', tr('Replay the day'), sub)
      + `<div class="seg rpq">${[['last', 'Last 24 hours'], ['today', 'Today'], ['yesterday', 'Yesterday']].map(([k, n]) => `<button class="${k === Q ? 'on' : ''}" aria-pressed="${k === Q}" data-act="rpq" data-k="${k}">${tr(n)}</button>`).join('')}</div>`
      + this._pickCal(P)
      + `<div class="rptimes">${field('from', 'Starts')}${field('to', 'Ends')}</div>
      <div class="drpfoot"><button class="drpcancel" data-act="sheetclose">${tr('Cancel')}</button><button class="drpok" data-act="rpok"${r ? '' : ' disabled'}>${ic('mdi:play')}${tr('Play')}</button></div>`;
  }
  _rpPickTime(k, v) { const P = this._ehPick; if (!P?.one) return; P[k] = v; this._renderInfo(); }
  _rpPickOk() { const { s, from, to } = this._ehPick || {}, r = dayRange(s, from, to); if (!r) return; this._closeSheet(); this._rpStart({ ...r, pick: { s, from, to } }); }
  _rpQuick(k) {
    const n = new Date(), r = k === 'last' ? null : dayRange(ymd(new Date(n.getFullYear(), n.getMonth(), n.getDate() - (k === 'yesterday' ? 1 : 0))), '00:00', '00:00');
    if (k !== 'last' && !r) return; this._closeSheet(); this._rpStart(r);
  }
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
      : `<button class="ibtn" data-act="rpplay"></button><button class="rpt" data-act="rprange" aria-haspopup="dialog" title="${tr('Choose day and time')}"><b>${esc(this._rpTime())}</b>${ic('mdi:calendar-clock')}</button><input type="range" min="0" max="${max}" step="${step}" value="${Math.round(R.at / 6e4)}" data-replay aria-label="${tr('Time of day')}">${x}`;
    this._rpBtn();
  }
}
