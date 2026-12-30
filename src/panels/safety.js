// Sweet Home — Safety alerts: the banner under the tab bar, on every tab, while a smoke, gas, carbon monoxide or water leak
// sensor warns (src/safety.js finds them). The room's label in the 3D view turns red too (scene.js), and Needs Attention
// lists them first (system.js). Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { ROOMS, ROOM, tc, agoShort, esc, ic } from '../core.js';
import { SAFETY_KINDS, safetySensors, safetyNow } from '../safety.js';

// shared by the cards on the page, so an edited dashboard's new card knows them too: the sensors that warned, and the
// alerts hidden with ✕ (the sensor → since when it warned: a new alert of the same sensor shows again)
const SEEN = new Set(), HIDDEN = new Map();
const MAX = 3; // alerts shown before "+2 more": the banner stays in sight while the page scrolls

export class SafetyPanels {
  // Run on each redraw (_update): the sensors to watch, looked for again when entities come or go and every 30 s; and what warns now
  _safeSync(count) {
    const h = this._hass, now = Date.now();
    if (!this._safe || this._safeCfg !== this._config || this._safeN !== count || now - this._safeAt > 30e3) {
      this._safeCfg = this._config; this._safeN = count; this._safeAt = now;
      this._safe = safetySensors(h.states, h.entities, this._config?.safety);
      const sec = this._sections.find(x => x.el.id === 'safety'); if (sec) sec.deps = this._safe.map(x => x.id);
    }
    this._safeOn = safetyNow(this._safe, h.states, h.entities, SEEN);
  }
  // the room a sensor is in: its own area, else its device's
  _safeRoom(id) {
    const h = this._hass, e = h.entities?.[id], a = e?.area_id || h.devices?.[e?.device_id]?.area_id;
    return a ? ROOMS.find(r => r.area === a) || null : null;
  }
  _safePlace(id) {
    const h = this._hass, e = h.entities?.[id], r = this._safeRoom(id);
    return r?.name || h.areas?.[e?.area_id || h.devices?.[e?.device_id]?.area_id]?.name || '';
  }
  // the kind of alert in a room, for its label in the 3D view (hidden in the banner or not: it is still there)
  _safeIn(room) { return (this._safeOn || []).find(x => this._safeRoom(x.id)?.id === room)?.kind || ''; }
  _rSafety() {
    const all = (this._safeOn || []).filter(x => HIDDEN.get(x.id) !== x.since); if (!all.length) { this._safeAll = false; return ''; }
    requestAnimationFrame(() => { const t = this.$?.('tabs'), el = this.$?.('safety'); if (t && el) el.style.setProperty('--tabh', `${t.offsetHeight}px`); }); // it stays just under the tab bar
    const rows = (this._safeAll ? all : all.slice(0, MAX)).map(x => {
      const [title, , icon] = SAFETY_KINDS[x.kind], st = this.s(x.id), place = this._safePlace(x.id), name = tc(st.attributes.friendly_name || x.id);
      const pre = x.gone ? `${name} · ${tr('Sensor offline')}` : name;
      return `<div class="sfrow ${x.kind}" role="button" tabindex="0" data-act="safety" data-id="${x.id}">${ic(icon)}<span class="m2"><b>${esc(tr(title))}${place ? ` · ${esc(place)}` : ''}</b><small data-ago="${x.since}" data-pre="${esc(pre)}" data-short="1">${esc(pre)} · ${agoShort(x.since, this._loc())}</small></span><button class="ibtn" data-act="safehide" data-id="${x.id}" title="${esc(tr('Hide until it clears'))}" aria-label="${esc(tr('Hide until it clears'))}">${ic('mdi:close')}</button></div>`;
    }).join('');
    return rows + (all.length > MAX ? `<button class="almore" data-act="safeall">${this._safeAll ? tr('Show less') : tr('+{0} more', all.length - MAX)}</button>` : '');
  }
  // a tap opens the room with the sensor (its floor, its lights, its camera…); one with no room, its details
  _safeOpen(id) {
    const r = this._safeRoom(id); if (!r || !ROOM[r.id]) { this.more(id); return; }
    if (this._tab !== 'home') this._setTab('home');
    this._select(r.id);
  }
  _safeHide(id) { const x = (this._safeOn || []).find(y => y.id === id); if (x) HIDDEN.set(id, x.since); this._rerender('safety'); }
}
