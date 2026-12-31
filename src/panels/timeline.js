// Sweet Home — Online / Offline timeline (System tab): when each device dropped off the network and when it came back,
// from Home Assistant's history. Offline on one side of the line, back online on the other (or one column: `layout: list`;
// `auto`: two sides, one column on a phone-sized card).
// A device counts as offline while every entity of it that is watched is unavailable; tap an event to follow that device.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, tc, esc, ic, bidi, mainDevice } from '../core.js';

// Is this state "offline" for the group? Devices: unavailable. Cloudflare tunnels: anything but healthy. Device Pulse
// (ping) sensors: off (the pings failed) or unavailable.
export const tlIsOff = (g, s) => (g.kind === 'tunnel' ? s !== 'healthy' : g.kind === 'pulse' ? s === 'off' || s === 'unavailable' : s === 'unavailable');
// a Device Pulse ping sensor (one per watched device; its network summary sensor is left out)
export const tlIsPulse = (id, ent, st) => id.startsWith('binary_sensor.') && ent?.platform === 'device_pulse' && (st?.attributes?.tag === 'ping_status' || !!st?.attributes?.host);
// "03:00-03:30, 23:50-00:10" → [[180, 210], [1430, 10]] (minutes of the day; a window may run past midnight)
export function tlWindows(v) {
  const m = x => { const r = String(x).trim().match(/^(\d{1,2})(?::(\d{2}))?$/); return r && +r[1] < 24 && +(r[2] || 0) < 60 ? +r[1] * 60 + +(r[2] || 0) : null; };
  return (Array.isArray(v) ? v : String(v || '').split(/[,;\n]+/)).map(w => String(w).split(/\s*[-–]\s*/)).filter(p => p.length === 2)
    .map(([a, b]) => [m(a), m(b)]).filter(([a, b]) => a != null && b != null && a !== b);
}
// t (ms) inside one of the windows (local time)?
const inWin = (t, W) => { const d = new Date(t), x = d.getHours() * 60 + d.getMinutes(); return W.some(([a, b]) => (a < b ? x >= a && x < b : x >= a || x < b)); };
// the end (ms) of the window that holds t
const winEnd = (t, W) => { const d = new Date(t), x = d.getHours() * 60 + d.getMinutes();
  for (const [a, b] of W) if (a < b ? x >= a && x < b : x >= a || x < b) { const e = new Date(d); e.setHours(0, b, 0, 0); if (e <= d) e.setDate(e.getDate() + 1); return +e; } return t; };

// Pure: the history of each group's entities → its offline / online events in [from, now], newest first.
// hist: { entity_id: [{ s, lu, lc? }] } (history/history_during_period, minimal_response); groups: [{ key, ents, kind? }];
// minOff (s): an offline spell shorter than this, and the "back" after it, are left out (Wi-Fi blips, restarts).
// W: ignore windows (tlWindows): a drop that starts inside one and is back before it ends (+ minOff) is left out.
// Each event: { key, kind: 'off' | 'on', t, dur (ms offline, null while it lasts or when it began before `from`), open, cut };
// `hidden` marks a device already offline when the window began (no event to show, but its downtime counts)
export function tlEvents(hist, groups, from, now, minOff = 0, W = []) {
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
      const known = g.ents.filter(e => cur[e] !== undefined), isOff = known.length > 0 && known.every(e => tlIsOff(g, cur[e]));
      if (off === null) { off = isOff; if (isOff) evs.push(offEv = { key: g.key, kind: 'off', t: from, cut: true, dur: null, open: true, hidden: true }); continue; } // the state when the window began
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
    // short drops, and drops in an ignore window that were over by its end: the offline event and its "back" both go
    const quiet = e => W.length && e.pair && !e.pair.cut && inWin(e.pair.t, W) && e.t <= winEnd(e.pair.t, W) + minOff * 1000;
    const drop = new Set(evs.filter(e => e.kind === 'on' && ((e.dur != null && e.dur < minOff * 1000) || quiet(e))).flatMap(e => [e, e.pair]));
    // still offline, but for less than minOff so far, or still inside the ignore window it began in: not shown yet
    for (const e of evs) if (e.kind === 'off' && e.open && !e.cut && (now - e.t < minOff * 1000 || (W.length && inWin(e.t, W) && now <= winEnd(e.t, W) + minOff * 1000))) drop.add(e);
    for (const e of evs) if (!drop.has(e)) { const o = { ...e }; delete o.pair; out.push(o); }
  }
  return out.sort((a, b) => b.t - a.t);
}

// Pure: the stability ranking from the events: per device the drops, the time offline and the share of the window it was up.
// sort: 'drops' (most drops first, then the longest downtime) or 'downtime'
export function tlStats(ev, from, now, sort = 'drops') {
  const S = new Map(), get = k => S.get(k) || S.set(k, { key: k, drops: 0, down: 0 }).get(k);
  for (const e of ev) {
    if (e.kind === 'off' && !e.hidden) get(e.key).drops++;
    if (e.kind === 'on') get(e.key).down += e.dur != null ? e.dur : e.cut ? e.t - from : 0;
    if (e.kind === 'off' && e.open) get(e.key).down += now - (e.cut ? from : e.t);
  }
  const span = Math.max(1, now - from);
  return [...S.values()].filter(x => x.drops || x.down).map(x => ({ ...x, up: Math.max(0, 1 - x.down / span) }))
    .sort((a, b) => (sort === 'downtime' ? b.down - a.down || b.drops - a.drops : b.drops - a.drops || b.down - a.down));
}

// Pure: each device's offline spells in [from, now], from the events (the drops left out stay out): key → [[start, end]]
export function tlSpans(ev, from, now) {
  const S = new Map(), add = (k, a, b) => { if (b > a) (S.get(k) || S.set(k, []).get(k)).push([Math.max(from, a), Math.min(now, b)]); };
  for (const e of ev) {
    if (e.kind === 'off' && e.open) add(e.key, e.cut ? from : e.t, now); // still offline
    else if (e.kind === 'off' && e.dur != null) add(e.key, e.t, e.t + e.dur); // offline, then back
    else if (e.kind === 'on' && e.cut) add(e.key, from, e.t); // offline since before the window, then back
  }
  for (const L of S.values()) L.sort((a, b) => a[0] - b[0]);
  return S;
}

export class TimelinePanels {
  // the entities watched: the ones Needs Attention lists when unavailable (its kinds and integrations, minus what it hides),
  // or every entity of the devices picked under Panels → Online / offline timeline
  _tlGroups() {
    const h = this._hass; if (!h) return [];
    const A = E.alerts, T = E.timeline, ents = h.entities || {};
    const devName = d => { const x = h.devices?.[d]; return x ? (x.name_by_user || x.name || '') : ''; };
    const ex = new Set([...A.excludeDevices, ...T.excludeDevices]);
    // a part of a physical device (a Shelly's "Channel 1") counts as that device: hidden with it, one row with it
    const main = d => mainDevice(h.devices, d);
    const exDev = id => { const d = ents[id]?.device_id, m = main(d); return d && (ex.has(d) || ex.has(devName(d)) || ex.has(m) || ex.has(devName(m))); };
    const pick = new Set(T.devices);
    // Zigbee (option): every entity of the Zigbee2MQTT / ZHA devices, whatever its kind (sensors and buttons included)
    const zb = new Set(T.zigbee ? (this._zb?.()?.devices || []).filter(d => !this._zbHidden?.(d)).flatMap(d => d.entities || []) : []);
    // Cloudflare tunnels (option): down while the tunnel is not healthy
    const isTun = id => /^sensor\..*tunnel/.test(id) && (ents[id]?.platform === 'cloudflare_tunnel_monitor' || /^sensor\..*cloudflare.*tunnel/.test(id));
    // integrations picked here: every device of theirs, on top of the rest (or instead of the Needs Attention list: integrations_only)
    const integ = new Set(T.integrations), only = T.integrationsOnly && integ.size;
    // Device Pulse (option): its ping sensor decides for the device it watches
    const isPulse = id => T.devicePulse && tlIsPulse(id, ents[id], h.states[id]);
    const pulseDev = id => ents[id]?.device_id || h.states[id]?.attributes?.device_id;
    const ids = Object.keys(h.states).filter(id => {
      const e = ents[id], d = id.split('.')[0];
      if (A.excludeEntities.includes(id) || exDev(id)) return false;
      if (T.tunnels && isTun(id)) return true;
      if (isPulse(id)) return !pick.size || pick.has(pulseDev(id)) || pick.has(devName(pulseDev(id)));
      if (e?.hidden || e?.entity_category) return false;
      if (integ.has(e?.platform)) return true;
      if (pick.size) return !!e?.device_id && [e.device_id, main(e.device_id)].some(x => pick.has(x) || pick.has(devName(x)));
      return zb.has(id) || (!only && (A.unavailDomains.includes(d) || A.unavailPlatforms.includes(e?.platform)));
    }).sort().slice(0, 600);
    const G = new Map();
    const tunName = id => this._nameMap?.[id] || (h.states[id]?.attributes?.friendly_name || id).replace(/^(\s*cloudflare\s+tunnels?\b)+\s*/i, '').replace(/[-_]+/g, ' ').trim() || id;
    for (const id of ids) {
      const tun = T.tunnels && isTun(id), d = tun ? null : isPulse(id) ? pulseDev(id) : main(ents[id]?.device_id), k = d || id; // a tunnel is its own row, even on a shared device
      if (!G.has(k)) {
        const st = h.states[id], ar = h.areas?.[(ents[id]?.device_id === d && ents[id]?.area_id) || h.devices?.[d]?.area_id || ents[id]?.area_id]?.name;
        G.set(k, { key: k, kind: tun ? 'tunnel' : zb.has(id) ? 'zigbee' : 'device', name: tc(tun ? tunName(id) : (d && this._dvName(d)) || st?.attributes?.friendly_name || id), area: ar ? tc(ar) : tun ? tr('Cloudflare tunnel') : '', ents: [] });
      }
      G.get(k).ents.push(id);
    }
    // a device Device Pulse pings: its ping sensor alone says whether it is online (its other entities can lag behind)
    for (const g of G.values()) { const p = g.ents.filter(isPulse); if (p.length && g.kind !== 'tunnel') { g.ents = p; g.kind = 'pulse'; } }
    return [...G.values()];
  }
  _tlEnts() { return this._tlGroups().flatMap(g => g.ents); }
  async _tlLoad(groups) {
    if (this._tlBusy || !this._hass?.callWS) return; this._tlBusy = true;
    const now = Date.now(), from = now - E.timeline.hours * 36e5, ids = groups.flatMap(g => g.ents);
    try {
      const r = ids.length ? await this._hass.callWS({ type: 'history/history_during_period', start_time: new Date(from).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }) : {};
      this._tl = { prevAt: this._tl?.at, at: now, from, hours: E.timeline.hours, min: E.timeline.minOffline, win: String(E.timeline.ignore), keys: groups.map(g => g.key).join(), ev: tlEvents(r, groups, from, now, E.timeline.minOffline, tlWindows(E.timeline.ignore)), sig: this._tlSig(groups) };
    } catch (e) { console.warn('sweet-home timeline', e); this._tl = { at: now, from, hours: E.timeline.hours, min: E.timeline.minOffline, win: String(E.timeline.ignore), keys: groups.map(g => g.key).join(), ev: [], error: true, sig: this._tlSig(groups) }; }
    this._tlBusy = false; this._rerender('devlog');
  }
  // which watched devices are offline right now: when it changes, the history is read again (a few seconds later,
  // once the recorder has it)
  _tlSig(groups) { const h = this._hass; return groups.filter(g => g.ents.every(id => tlIsOff(g, h.states[id]?.state))).map(g => g.key).join(','); }
  _rTimeline() {
    const T = E.timeline, groups = this._tlGroups(), now = Date.now(), lang = this._loc();
    const stale = !this._tl || now - this._tl.at > 5 * 60e3 || this._tl.hours !== T.hours || this._tl.min !== T.minOffline || this._tl.keys !== groups.map(g => g.key).join() || this._tl.win !== String(T.ignore);
    if (stale && !this._tlBusy) setTimeout(() => this._tlLoad(groups));
    else if (this._tl && this._tlSig(groups) !== this._tl.sig && !this._tlT) this._tlT = setTimeout(() => { this._tlT = null; this._tlLoad(this._tlGroups()); }, 4000);
    const span = T.hours >= 48 ? tr('Last {0} days', T.hours / 24) : tr('Last {0} hours', T.hours);
    const G = new Map(groups.map(g => [g.key, g]));
    const raw = (this._tl?.ev || []).filter(e => G.has(e.key)), all = raw.filter(e => !e.hidden);
    const drops = all.filter(e => e.kind === 'off').length;
    const head = `<div class="ch">${ic('mdi:timeline-clock-outline')}<h3>${tr('Online / Offline')}</h3>${drops ? `<span class="pill cnt" style="--c:#f43f5e">${drops}</span>` : ''}</div>`;
    if (!this._tl) return head + `<div class="tlsub">${esc(span)}</div><div class="tlempty">${ic('mdi:loading', 'spin')}<span>${tr('Loading the history…')}</span></div>`;
    if (this._tl.error) return head + `<div class="tlsub">${esc(span)}</div><div class="tlempty">${ic('mdi:alert-circle-outline')}<span>${tr('The history could not be read.')}</span></div>`;
    const dur = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? tr('{0} min', m) : m < 1440 ? tr('{0} h', +(m / 60).toFixed(m < 600 ? 1 : 0)) : tr('{0} days', +(m / 1440).toFixed(1)); };
    const f = this._tlFocus && G.has(this._tlFocus) ? this._tlFocus : null;
    // the pulse strip: the whole window, green, with each offline spell in red where it happened (a short one stays visible)
    const spans = tlSpans(raw, this._tl.from, now), W = Math.max(1, now - this._tl.from);
    const hmd = t => new Date(t).toLocaleString(lang, T.hours > 24 ? { weekday: 'short', hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' });
    const strip = (key, cls = '') => `<i class="tlps ${cls}" role="img" aria-label="${esc(tr('{0} offline', dur((spans.get(key) || []).reduce((n, [a, b]) => n + b - a, 0))))}">${(spans.get(key) || []).map(([a, b]) =>
      `<i style="inset-inline-start:${((a - this._tl.from) / W * 100).toFixed(2)}%;width:${((b - a) / W * 100).toFixed(2)}%" title="${esc(`${hmd(a)} – ${b >= now - 1000 ? tr('now') : hmd(b)} · ${dur(b - a)}`)}"></i>`).join('')}</i>`;
    const RK = T.ranking, tabs = RK === 'tabs', view = RK === 'only' ? 'ranking' : tabs ? (this._tlView || 'timeline') : 'timeline';

    // the stability ranking: the devices that dropped most (or were down longest), with their share of the window up
    const rankHTML = (rows, more) => {
      const st = tlStats(raw, this._tl.from, now, T.rankingSort);
      if (!st.length) return null;
      const open = this._tlRkOpen || !rows;
      const shown = open ? st : st.slice(0, rows);
      const list = shown.map((x, i) => {
        const g = G.get(x.key), pct = x.up * 100, col = pct < 95 ? '#f87171' : pct < 99 ? '#fbbf24' : '#4ade80';
        return `<button class="tlrk${f && f !== x.key ? ' dim' : ''}${f === x.key ? ' on' : ''}" data-act="tlfocus" data-k="${esc(x.key)}" data-view="timeline" data-id="${esc(g.ents[0])}">
          <em>${i + 1}</em><div><b>${esc(g.name)}</b><small>${esc([x.drops === 1 ? tr('1 drop') : tr('{0} drops', x.drops), tr('{0} offline', dur(x.down)), g.area].filter(Boolean).join(' · '))}</small>
          ${strip(x.key)}</div><span style="color:${col}">${bidi(`${pct >= 99.95 ? '100' : pct.toFixed(pct >= 99 ? 2 : 1)}%`)}</span></button>`;
      }).join('');
      const btn = more && rows > 0 && st.length > rows ? `<button class="almore" data-act="tlrkmore">${open ? tr('Show less') : tr('Show all {0}', st.length)}</button>` : '';
      return `<div class="tlrks">${list}</div>${btn}`;
    };
    const rankBlock = (rows, more, title = true) => { const r = rankHTML(rows, more); if (r == null) return title ? '' : `<div class="tlempty ok">${ic('mdi:shield-check-outline')}<span>${tr('Every device stayed online.')}</span></div>`; return (title ? `<div class="dsec tlrkh">${ic('mdi:podium')}${tr('Stability ranking')}<span>${tr(T.rankingSort === 'downtime' ? 'by time offline' : 'by drops')}</span></div>` : '') + r; };

    // the timeline
    const timeline = () => {
      const evAll = all.filter(e => T.show === 'both' || (T.show === 'offline') === (e.kind === 'off')).slice(0, T.max);
      // fold_events: the first few, then Show N more (the rest, up to max_events) / Show less
      const fold = T.foldEvents > 0 && evAll.length > T.foldEvents, ev = fold && !this._tlMore ? evAll.slice(0, T.foldEvents) : evAll;
      if (!evAll.length) return `<div class="tlempty ok">${ic('mdi:check-network-outline')}<span>${tr('No device went offline.')}</span></div>`;
      const hm = t => new Date(t).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
      const day = t => { const d = new Date(t), z = new Date(); z.setHours(0, 0, 0, 0); const n = Math.round((z - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
        return n === 0 ? tr('Today') : n === 1 ? tr('Yesterday') : d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'short' }); };
      const split = T.layout !== 'list', IC = { pulse: ['mdi:access-point-network-off', 'mdi:access-point-network'], tunnel: ['mdi:cloud-off-outline', 'mdi:cloud-check-outline'], zigbee: ['mdi:zigbee', 'mdi:zigbee'], device: ['mdi:lan-disconnect', 'mdi:lan-connect'] };
      let lastDay = null;
      // what happened since the history was last read slides in, once (the first drawing after that read)
      const first = this._tlAnimFor !== this._tl.at, prev = this._tl.prevAt; this._tlAnimFor = this._tl.at;
      const fresh = e => first && prev && e.t > prev;
      const rows = ev.map(e => {
        const g = G.get(e.key), off = e.kind === 'off', dd = day(e.t);
        const sep = T.hours > 24 || dd !== day(now) ? (dd !== lastDay ? `<div class="tlday"><span>${esc(dd)}</span></div>` : '') : ''; lastDay = dd;
        const note = off ? (e.open ? tr('Still offline · {0}', dur(now - e.t)) : e.dur != null ? tr('Offline for {0}', dur(e.dur)) : '') : e.dur != null ? tr('Back after {0}', dur(e.dur)) : tr('Back online');
        const card = `<button class="tlc ${off ? 'off' : 'on'}${e.open ? ' open' : ''}" data-act="tlfocus" data-k="${esc(e.key)}" data-id="${esc(g.ents[0])}">
          <em>${bidi(hm(e.t))}</em><b>${esc(g.name)}</b><small>${esc([note, g.area].filter(Boolean).join(' · '))}</small></button>`;
        const dot = `<i class="tld">${ic((IC[g.kind] || IC.device)[off ? 0 : 1])}</i>`;
        return sep + `<div class="tlr ${off ? 'off' : 'on'}${f && f !== e.key ? ' dim' : ''}${fresh(e) ? ' new' : ''}">${split ? (off ? card + dot + '<span></span>' : '<span></span>' + dot + card) : dot + card}</div>`;
      }).join('');
      const more = fold ? `<button class="almore tlmore" data-act="tlmore">${this._tlMore ? tr('Show less') : tr('Show {0} more', evAll.length - T.foldEvents)}</button>` : '';
      return `<div class="tlline ${split ? 'split' : 'list'}${T.layout === 'auto' ? ' auto' : ''}">${rows}</div>${more}`;
    };

    const split = T.layout !== 'list' && view === 'timeline';
    const sub = f && view === 'timeline' ? `<div class="tlsub">${esc(G.get(f).name)} · <button class="tlclr" data-act="tlfocus" data-k="">${tr('Show all')}</button></div>`
      + `<div class="tlfs">${strip(f, 'big')}<div class="tlax"><span>${bidi(esc(hmd(this._tl.from)))}</span><span>${tr('now')}</span></div></div>`
      : `<div class="tlsub">${esc(span)}${split ? ` · <span class="tlk off">${tr('Offline')}</span> <span class="tlk on">${tr('Online')}</span>` : ''}${T.ignore.length ? ` · <span class="tlq" title="${esc(T.ignore.join(', '))}">${ic('mdi:sleep')}${tr('Ignore windows on')}</span>` : ''}</div>`;
    const seg = tabs ? `<div class="seg ehseg tlseg">${[['timeline', 'Timeline', 'mdi:timeline-clock-outline'], ['ranking', 'Stability ranking', 'mdi:podium']].map(([k, n, i]) => `<button class="${view === k ? 'on' : ''}" data-act="tlview" data-v="${k}">${ic(i)}<span>${tr(n)}</span></button>`).join('')}</div>` : '';
    let body;
    if (view === 'ranking') body = rankBlock(T.rankingRows, true, false);
    else if (RK === 'above') body = rankBlock(T.rankingRows, true) + `<div class="dsec tlrkh">${ic('mdi:timeline-clock-outline')}${tr('Timeline')}</div>` + timeline();
    else if (RK === 'below') body = timeline() + rankBlock(T.rankingRows, true);
    else if (RK === 'collapsed') body = timeline() + rankBlock(T.rankingRows, true);
    else body = timeline();
    return head + seg + sub + body;
  }
}
