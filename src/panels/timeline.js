// Sweet Home — Online / Offline timeline (System tab): when each device dropped off the network and when it came back,
// from Home Assistant's history. Offline on one side of the line, back online on the other (or one column: `layout: list`).
// A device counts as offline while every entity of it that is watched is unavailable; tap an event to follow that device.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, tc, esc, ic, bidi } from '../core.js';

// Pure: the history of each group's entities → its offline / online events in [from, now], newest first.
// hist: { entity_id: [{ s, lu, lc? }] } (history/history_during_period, minimal_response); groups: [{ key, ents }];
// minOff (s): an offline spell shorter than this, and the "back" after it, are left out (Wi-Fi blips, restarts).
// Each event: { key, kind: 'off' | 'on', t, dur (ms offline, null while it lasts or when it began before `from`), open, cut }
export function tlEvents(hist, groups, from, now, minOff = 0) {
  const out = [];
  for (const g of groups) {
    const pts = [];
    for (const id of g.ents) for (const p of hist?.[id] || []) pts.push({ id, t: Math.max(from, Number(p.lc ?? p.lu ?? 0) * 1000), s: p.s });
    if (!pts.length) continue;
    pts.sort((a, b) => a.t - b.t);
    const cur = {}, evs = []; let off = null, offEv = null;
    for (let i = 0; i < pts.length;) {
      const t = pts[i].t;
      while (i < pts.length && pts[i].t === t) { cur[pts[i].id] = pts[i].s; i++; }
      const known = g.ents.filter(e => cur[e] !== undefined), isOff = known.length > 0 && known.every(e => cur[e] === 'unavailable');
      if (off === null) { off = isOff; if (isOff) offEv = { key: g.key, kind: 'off', t: from, cut: true, dur: null, open: true, hidden: true }; continue; } // the state when the window began
      if (isOff === off) continue;
      off = isOff;
      if (isOff) evs.push(offEv = { key: g.key, kind: 'off', t, cut: false, dur: null, open: true });
      else {
        const dur = offEv && !offEv.cut ? t - offEv.t : null;
        if (offEv) { offEv.open = false; offEv.dur = dur; }
        evs.push({ key: g.key, kind: 'on', t, dur, cut: !!offEv?.cut, open: false, pair: offEv });
        offEv = null;
      }
    }
    // short drops: the offline event and its "back" both go
    const drop = new Set(evs.filter(e => e.kind === 'on' && e.dur != null && e.dur < minOff * 1000).flatMap(e => [e, e.pair]));
    for (const e of evs) if (!drop.has(e)) { const o = { ...e }; delete o.pair; out.push(o); }
    // still offline but shorter than minOff so far: not shown yet
    const last = out[out.length - 1];
    if (last && last.key === g.key && last.open && last.kind === 'off' && now - last.t < minOff * 1000) out.pop();
  }
  return out.sort((a, b) => b.t - a.t);
}

export class TimelinePanels {
  // the entities watched: the ones Needs Attention lists when unavailable (its kinds and integrations, minus what it hides),
  // or every entity of the devices picked under Panels → Online / offline timeline
  _tlGroups() {
    const h = this._hass; if (!h) return [];
    const A = E.alerts, T = E.timeline, ents = h.entities || {};
    const devName = d => { const x = h.devices?.[d]; return x ? (x.name_by_user || x.name || '') : ''; };
    const ex = new Set([...A.excludeDevices, ...T.excludeDevices]);
    const exDev = id => { const d = ents[id]?.device_id; return d && (ex.has(d) || ex.has(devName(d))); };
    const pick = new Set(T.devices);
    const ids = Object.keys(h.states).filter(id => {
      const e = ents[id], d = id.split('.')[0];
      if (e?.hidden || e?.entity_category || A.excludeEntities.includes(id) || exDev(id)) return false;
      if (pick.size) return !!e?.device_id && (pick.has(e.device_id) || pick.has(devName(e.device_id)));
      return A.unavailDomains.includes(d) || A.unavailPlatforms.includes(e?.platform);
    }).sort().slice(0, 500);
    const G = new Map();
    for (const id of ids) {
      const d = ents[id]?.device_id, k = d || id;
      if (!G.has(k)) {
        const st = h.states[id], ar = h.areas?.[ents[id]?.area_id || h.devices?.[d]?.area_id]?.name;
        G.set(k, { key: k, name: tc(devName(d) || st?.attributes?.friendly_name || id), area: ar ? tc(ar) : '', ents: [] });
      }
      G.get(k).ents.push(id);
    }
    return [...G.values()];
  }
  _tlEnts() { return this._tlGroups().flatMap(g => g.ents); }
  async _tlLoad(groups) {
    if (this._tlBusy || !this._hass?.callWS) return; this._tlBusy = true;
    const now = Date.now(), from = now - E.timeline.hours * 36e5, ids = groups.flatMap(g => g.ents);
    try {
      const r = ids.length ? await this._hass.callWS({ type: 'history/history_during_period', start_time: new Date(from).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }) : {};
      this._tl = { at: now, from, hours: E.timeline.hours, min: E.timeline.minOffline, keys: groups.map(g => g.key).join(), ev: tlEvents(r, groups, from, now, E.timeline.minOffline), sig: this._tlSig(groups) };
    } catch (e) { console.warn('sweet-home timeline', e); this._tl = { at: now, from, hours: E.timeline.hours, min: E.timeline.minOffline, keys: groups.map(g => g.key).join(), ev: [], error: true, sig: this._tlSig(groups) }; }
    this._tlBusy = false; this._rerender('devlog');
  }
  // which watched devices are offline right now: when it changes, the history is read again (a few seconds later,
  // once the recorder has it)
  _tlSig(groups) { const h = this._hass; return groups.filter(g => g.ents.every(id => h.states[id]?.state === 'unavailable')).map(g => g.key).join(','); }
  _rTimeline() {
    const T = E.timeline, groups = this._tlGroups(), now = Date.now(), lang = this._hass?.locale?.language || 'en';
    const stale = !this._tl || now - this._tl.at > 5 * 60e3 || this._tl.hours !== T.hours || this._tl.min !== T.minOffline || this._tl.keys !== groups.map(g => g.key).join();
    if (stale && !this._tlBusy) setTimeout(() => this._tlLoad(groups));
    else if (this._tl && this._tlSig(groups) !== this._tl.sig && !this._tlT) this._tlT = setTimeout(() => { this._tlT = null; this._tlLoad(this._tlGroups()); }, 4000);
    const span = T.hours >= 48 ? tr('Last {0} days', T.hours / 24) : tr('Last {0} hours', T.hours);
    const G = new Map(groups.map(g => [g.key, g]));
    const all = (this._tl?.ev || []).filter(e => !e.hidden && G.has(e.key));
    const drops = all.filter(e => e.kind === 'off').length;
    const head = `<div class="ch">${ic('mdi:timeline-clock-outline')}<h3>${tr('Online / Offline')}</h3>${drops ? `<span class="pill" style="--c:#f43f5e">${drops}</span>` : ''}</div>`;
    if (!this._tl) return head + `<div class="tlsub">${esc(span)}</div><div class="tlempty">${ic('mdi:loading', 'spin')}<span>${tr('Loading the history…')}</span></div>`;
    if (this._tl.error) return head + `<div class="tlsub">${esc(span)}</div><div class="tlempty">${ic('mdi:alert-circle-outline')}<span>${tr('The history could not be read.')}</span></div>`;
    const ev = all.filter(e => T.show === 'both' || (T.show === 'offline') === (e.kind === 'off')).slice(0, T.max);
    if (!ev.length) return head + `<div class="tlsub">${esc(span)}</div><div class="tlempty ok">${ic('mdi:check-network-outline')}<span>${tr('No device went offline.')}</span></div>`;
    const f = this._tlFocus && G.has(this._tlFocus) ? this._tlFocus : null;
    const hm = t => new Date(t).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    const dur = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? tr('{0} min', m) : m < 1440 ? tr('{0} h', +(m / 60).toFixed(m < 600 ? 1 : 0)) : tr('{0} days', +(m / 1440).toFixed(1)); };
    const day = t => { const d = new Date(t), z = new Date(); z.setHours(0, 0, 0, 0); const n = Math.round((z - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
      return n === 0 ? tr('Today') : n === 1 ? tr('Yesterday') : d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'short' }); };
    const split = T.layout === 'split';
    let lastDay = null;
    const rows = ev.map(e => {
      const g = G.get(e.key), off = e.kind === 'off', dd = day(e.t);
      const sep = T.hours > 24 || dd !== day(now) ? (dd !== lastDay ? `<div class="tlday"><span>${esc(dd)}</span></div>` : '') : ''; lastDay = dd;
      const note = off ? (e.open ? tr('Still offline · {0}', dur(now - e.t)) : e.dur != null ? tr('Offline for {0}', dur(e.dur)) : '') : e.dur != null ? tr('Back after {0}', dur(e.dur)) : tr('Back online');
      const card = `<button class="tlc ${off ? 'off' : 'on'}${e.open ? ' open' : ''}" data-act="tlfocus" data-k="${esc(e.key)}" data-id="${esc(g.ents[0])}">
        <em>${bidi(hm(e.t))}</em><b>${esc(g.name)}</b><small>${esc([note, g.area].filter(Boolean).join(' · '))}</small></button>`;
      const dot = `<i class="tld">${ic(off ? 'mdi:lan-disconnect' : 'mdi:lan-connect')}</i>`;
      return sep + `<div class="tlr ${off ? 'off' : 'on'}${f && f !== e.key ? ' dim' : ''}">${split ? (off ? card + dot + '<span></span>' : '<span></span>' + dot + card) : dot + card}</div>`;
    }).join('');
    const sub = f ? `<div class="tlsub">${esc(G.get(f).name)} · <button class="tlclr" data-act="tlfocus" data-k="">${tr('Show all')}</button></div>`
      : `<div class="tlsub">${esc(span)}${split ? ` · <span class="tlk off">${tr('Offline')}</span> <span class="tlk on">${tr('Online')}</span>` : ''}</div>`;
    return head + sub + `<div class="tl ${split ? 'split' : 'list'}">${rows}</div>`;
  }
}
