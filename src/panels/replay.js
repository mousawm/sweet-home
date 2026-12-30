// Sweet Home — Replay the day: a bar at the bottom of the 3D view that plays its last 24 hours (lights, doors, motion, temperatures,
// ACs…) from Home Assistant's history. Only the 3D view goes back in time: while it is drawn (scene.js sync), the card's s()
// gives the past states; the rest of the card, and every control, stays live. src/replay.js does the reading.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { esc, ic } from '../core.js';
import { SPAN, trail, stateAt, pastState } from '../replay.js';

const DAY_IN = 60, STEP = 200, IDLE = 180e3; // the whole day in 60 s, a step every 200 ms; left alone for 3 minutes, back to now

export class ReplayPanels {
  _rpToggle() { if (this._rp) this._rpStop(); else this._rpStart(); }
  async _rpStart() {
    const h = this._hass, scene = this._three; if (!h?.callWS || !scene?.clock) return;
    const R = this._rp = { end: Date.now(), at: 0, trails: null, play: false, last: Date.now() }; R.start = R.end - SPAN; this._rpDraw();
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
    if (!R.trails?.size) { this._rpStop(); this._toast(tr('No history to replay: Home Assistant’s recorder has none for these devices.'), true, 5000); return; }
    R.play = true; this._rpDraw(); this._rpShow(); R.timer = setInterval(() => this._rpStep(), STEP);
  }
  _rpStop() {
    const R = this._rp; if (!R) return; clearInterval(R.timer); this._rp = null; this._rpDraw();
    if (this._three) { this._three.sync(); this._three._dirty = true; }
  }
  _rpStep() {
    const R = this._rp; if (!R) return;
    if (!this.isConnected || Date.now() - R.last > IDLE && !R.play) return this._rpStop();
    if (!R.play || document.hidden || this._tab !== 'home') return;
    R.at = Math.min(SPAN, R.at + SPAN / DAY_IN * STEP / 1000); if (R.at >= SPAN) { R.play = false; R.last = Date.now(); this._rpDraw(); }
    this._rpShow();
  }
  // the past, for the 3D view only (see s() in card.js)
  _rpState(id) { const R = this._rp, st = this._hass?.states[id], t = R.start + R.at; return pastState(st, stateAt(R.trails.get(id), t), t, this._hass.config); }
  _rpTime() { const d = new Date(this._rp.start + this._rp.at), now = new Date(), day = d.toDateString() === now.toDateString() ? tr('Today') : tr('Yesterday'); return `${day} ${d.toLocaleTimeString(this._loc(), { hour: 'numeric', minute: '2-digit' })}`; }
  // the moment shown: the 3D view, the time and the slider
  _rpShow() {
    const R = this._rp, el = this.$?.('replay'); if (!R?.trails || !el) return;
    this._three?.sync(); const r = el.querySelector('input'), b = el.querySelector('b'), tx = this._rpTime();
    if (b) b.textContent = tx; if (r) { if (this._dragging !== r) r.value = String(Math.round(R.at / 6e4)); r.setAttribute('aria-valuetext', tx); }
  }
  _rpSlide(v) { const R = this._rp; if (!R?.trails) return; R.at = Math.min(SPAN, Math.max(0, Number(v) * 6e4)); R.play = false; R.last = Date.now(); this._rpBtn(); this._rpShow(); }
  _rpPlay() { const R = this._rp; if (!R?.trails) return; if (!R.play && R.at >= SPAN) R.at = 0; R.play = !R.play; R.last = Date.now(); this._rpBtn(); this._rpShow(); }
  _rpBtn() { const R = this._rp, b = this.$?.('replay')?.querySelector('[data-act=rpplay]'); if (!b) return; const n = tr(R.play ? 'Pause' : 'Play'); b.innerHTML = ic(R.play ? 'mdi:pause' : 'mdi:play'); b.title = n; b.setAttribute('aria-label', n); }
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
    el.innerHTML = !R.trails ? `<span class="rpw">${esc(tr('Loading the history…'))}</span>${x}`
      : `<button class="ibtn" data-act="rpplay"></button><b>${esc(this._rpTime())}</b><input type="range" min="0" max="1440" step="5" value="${Math.round(R.at / 6e4)}" data-replay aria-label="${tr('Time of day')}">${x}`;
    this._rpBtn();
  }
}
