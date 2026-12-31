// Sweet Home — Needs Attention, Home Lab, Devices.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { configEntities, brokenEntities, repairsPlan, issueOf, similarEntity } from '../repairs.js';
import { E, tc, ago, agoShort, esc, ic, clamp, BAD, guestInfo, pretty, bidi, viaParent, mainDevice } from '../core.js';
import { SAFETY_KINDS } from '../safety.js';

export class SystemPanels {
  // Swap sheet: double tap the Home Lab Swap ring → the 10 LXC containers using the most swap, each with
  // a two-tap Reboot (its Proxmox VE `button.<guest>_reboot`). Only guests whose `sensor.<guest>_swap_used` is enabled
  // are listed; Proxmox reports no swap for VMs.
  _swapHTML(head) {
    const h = this._hass, L = E.lab, all = Object.keys(h.states);
    const ids = all.map(id => id.match(/^sensor\.((?:lxc|qemu)_.+)_swap_used$/)).filter(Boolean).map(m => m[1]);
    const name = g => {
      const fn = h.states[`sensor.${g}_status`]?.attributes.friendly_name || h.states[`binary_sensor.${g}_status`]?.attributes.friendly_name || g;
      const m = fn.match(/^(LXC|QEMU)\s+(.+?)\s*\((\d+)\)/i);
      return m ? { n: tc(m[2].replace(/[-_]+/g, ' ')), id: m[3], vm: /qemu/i.test(m[1]) } : { n: tc(g.replace(/_/g, ' ')), id: '', vm: g.startsWith('qemu') };
    };
    const rows = ids.map(g => ({ g, mb: this.n(`sensor.${g}_swap_used`), pct: this.n(`sensor.${g}_swap_used_percentage`), tot: this.n(`sensor.${g}_swap_total`) }))
      .filter(r => r.mb != null).sort((a, b) => b.mb - a.mb);
    const top = rows.slice(0, 10), max = Math.max(1, ...top.map(r => r.mb));
    const sz = mb => mb >= 1024 ? `${(mb / 1024).toFixed(2)}<small>GB</small>` : `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)}<small>MB</small>`;
    const used = this.n(L.swapUsed), tot = this.n(L.swapTotal), np = this.n(L.swap);
    const list = top.map((r, i) => {
      const nm = name(r.g), up = this.v(`sensor.${r.g}_status`) === 'running' || this.on(`binary_sensor.${r.g}_status`);
      const rb = h.states[`button.${r.g}_reboot`] ? `button.${r.g}_reboot` : null;
      const col = r.pct != null && r.pct > 80 ? '#f43f5e' : r.pct != null && r.pct > 50 ? '#fbbf24' : '#f472b6';
      return `<div class="swr" data-act="more" data-id="sensor.${r.g}_swap_used">
        <em>${i + 1}</em>${ic(nm.vm ? 'mdi:monitor' : 'mdi:cube-outline')}
        <div class="swn"><b>${esc(nm.n)}</b><span>${nm.id ? `${nm.vm ? 'VM' : 'CT'} ${nm.id}` : ''}${up ? '' : ` · ${tr('stopped')}`}${r.pct != null ? ` · ${tr('{0}% of its swap', Math.round(r.pct))}` : ''}</span>
          <div class="bar"><i style="width:${(r.mb / max * 100).toFixed(1)}%;background:${col}"></i></div></div>
        <strong>${sz(r.mb)}</strong>
        ${rb ? (Date.now() - (this._rbAt?.[rb] || 0) < 20e3 ? `<button class="rbtn busy" disabled>${ic('mdi:loading', 'spin')}${tr("Rebooting…")}</button>` : `<button class="rbtn" data-act="reboot" data-id="${rb}">${ic('mdi:restart')}${tr("Reboot")}</button>`) : '<span class="swnr"></span>'}</div>`;
    }).join('');
    const sumTop = rows.reduce((a, r) => a + r.mb, 0);
    return head('mdi:swap-horizontal-bold', tr("Swap Usage"), np != null ? `${tr('Node {0}% used', Math.round(np))}${used != null && tot ? ` · ${tr('{0} of {1} GB', (used / 1024).toFixed(1), (tot / 1024).toFixed(1))}` : ''}` : '')
      + (np != null ? `<div class="swnode" data-act="more" data-id="${L.swap}"><div class="bar"><i style="width:${clamp(np, 0, 100)}%;background:${np > 90 ? '#f43f5e' : np > 70 ? '#fbbf24' : '#f472b6'}"></i></div></div>` : '')
      + `<div class="dsec">${tr('Top {0} containers', top.length)} · ${bidi((sumTop / 1024).toFixed(2))} ${tr("GB listed")}</div>`
      + (list || `<div class="wxwait">${tr('No container reports swap yet')}</div>`)
      + (ids.length < 20 ? `<div class="swnote">${ic('mdi:information-outline')}Only ${ids.length} container${ids.length === 1 ? '' : 's'} report swap. The rest have their Proxmox VE "Swap used" sensor disabled in Home Assistant.</div>` : '');
  }
  // Leaves a device out of "Needs Attention" (or only out of the low-battery list): saved in the card config
  // (dev: the device to hide, when the row stands for another one than its entity's: a Shelly whose channel is listed)
  async _excludeDevice(id, kind, devId) {
    const dev = devId || this._hass.entities?.[id]?.device_id;
    const cfg = JSON.parse(JSON.stringify(this._config || {}));
    const P = (cfg.panels ||= {}), A = (P.attention = typeof P.attention === 'object' && P.attention ? P.attention : {});
    const key = dev ? (kind === 'battery' ? 'battery_exclude_devices' : 'exclude_devices') : (kind === 'battery' ? 'battery_exclude' : 'exclude_entities');
    const list = A[key] = [...(A[key] || [])]; if (!list.includes(dev || id)) list.push(dev || id);
    if (await this._applyConfig(cfg)) { this.haptic('success'); this._toast(tr('Hidden. Show it again in the card editor (Tabs & panels → System → Needs Attention).')); }
  }
  // sections in priority order; each holds pre-rendered rows. Shared by the card and the System-tab badge.
  _alertSections() {
    const h = this._hass; if (!h) return [];
    // repairs are part of the count, so the System tab's counter needs them too, not only the Needs Attention card:
    // loaded from here (whichever renders first) so the counter is right on load, without opening the System tab
    if (!this._repAt || Date.now() - this._repAt > 30e3) setTimeout(() => this._loadRepairs(), 0);
    const A = E.alerts, lang = this._loc();
    const devName = id => { const d = h.devices?.[h.entities?.[id]?.device_id]; return d ? (d.name_by_user || d.name || '') : ''; };
    // excluded devices: by device ID (what the card editor writes) or by name
    const exDev = (id, extra = []) => { const l = [...A.excludeDevices, ...extra]; return l.includes(devName(id)) || l.includes(h.entities?.[id]?.device_id); };
    // admins get a button on each row to leave that device (or the entity, when it has none) out from now on
    // hiding a device from this list is part of editing the dashboard: the eye only shows in edit mode
    const hide = (id, kind = '', dev = '') => (h.user?.is_admin && this._editing ? `<button class="hbtn edit-only" data-act="exclude" data-id="${id}" data-kind="${kind}"${dev ? ` data-dev="${esc(dev)}"` : ''} title="${esc(tr('Hide this device here'))}" aria-label="${esc(tr('Hide this device here'))}">${ic('mdi:eye-off-outline')}</button>` : '');
    const nm = st => tc(st.attributes.friendly_name || st.entity_id);
    // label = the main device (bold) with the entity under it; just the entity when it has no device. One named on this
    // dashboard: that name, with its device under it
    const given = id => this._nameMap?.[id], shown = d => tc(d ? this._dvName(d) : '');
    const lab = (st, name = nm(st)) => {
      const dv = shown(h.entities?.[st.entity_id]?.device_id), mine = given(st.entity_id), dn = mine || dv; if (!dn) return `<span>${esc(name)}</span>`;
      const rest = mine ? dv : name.toLowerCase().startsWith(dn.toLowerCase()) ? name.slice(dn.length).replace(/^[\s:·-]+/, '') : name;
      const e = h.entities?.[st.entity_id], ar = h.areas?.[e?.area_id || h.devices?.[e?.device_id]?.area_id]?.name;
      const sub = [rest && rest.toLowerCase() !== dn.toLowerCase() ? tc(rest) : '', ar ? tc(ar) : ''].filter(Boolean).join(' · ');
      return `<span class="m2">${esc(dn)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    };
    const num = st => parseFloat(st.state);
    const all = Object.values(h.states);
    // every entity that could add, change or drop a row (whatever its state now): watched on each Home Assistant update,
    // so the list and the System tab's counter follow within a second instead of on the 30 s refresh (_update / _tick)
    this._alDeps = all.filter(st => { const id = st.entity_id, d = id.split('.')[0], dc = st.attributes.device_class;
      return d === 'update' || /^sensor\..*tunnel/.test(id) || (d === 'sensor' && (dc === 'battery' || dc === 'signal_strength')) || A.batteryExtra[id]
        || A.unavailDomains.includes(d) || A.unavailPlatforms.includes(h.entities?.[id]?.platform); }).map(st => st.entity_id).concat(this._zbEnts(), (this._safe || []).map(x => x.id));
    // smoke, gas and leak alerts first (panels/safety.js); one of these sensors that is offline is listed with the unavailable ones
    const safe = (this._safeOn || []).map(x => { const [, short, icon] = SAFETY_KINDS[x.kind], pre = tr(x.gone ? 'Offline' : short);
      return `<div class="mrow open" data-act="more" data-id="${x.id}">${ic(icon)}${lab(h.states[x.id])}<b data-ago="${x.since}" data-pre="${esc(pre)}" data-short="1">${esc(pre)} · ${agoShort(x.since, lang)}</b></div>`; });
    const safeIds = new Set((this._safe || []).map(x => x.id)); for (const x of this._safeOn || []) safeIds.delete(x.id);
    // Zigbee: offline and weak devices in their own sections (panels/zigbee.js); with Zigbee Offline on, its devices
    // are left out of the plain Unavailable list below so they don't show twice
    const [zbOff, zbWeak, zbCov] = this._zbAlerts(hide);
    // CloudFlare tunnels that are not healthy — named by the tunnel only ("Cloudflare Tunnels Cloudflare Tunnel pbs" → "PBS")
    const tunName = st => (st.attributes.friendly_name || st.entity_id).replace(/^(\s*cloudflare\s+tunnels?\b)+\s*/i, '').replace(/[-_]+/g, ' ').trim()
      .split(/\s+/).map((w, i, a) => a.length === 1 && w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ') || nm(st);
    const tun = !A.tunnels ? [] : all.filter(st => /^sensor\..*tunnel/.test(st.entity_id) && h.entities?.[st.entity_id]?.platform === 'cloudflare_tunnel_monitor' || (/^sensor\..*cloudflare.*tunnel/.test(st.entity_id))).filter(st => st.state !== 'healthy' && !BAD.includes(st.state))
      .map(st => `<div class="mrow open" data-act="more" data-id="${st.entity_id}">${ic('mdi:cloud-alert')}<span>${esc(tunName(st))}</span><b>${esc(tc(pretty(st.state)))}</b></div>`);
    // unavailable switches / lights + entities of the watched integrations
    const DI = { switch: 'mdi:toggle-switch-off-outline', light: 'mdi:lightbulb-off-outline' };
    // a sub-device (a Shelly's "Channel 1", a hub's port) hangs off its main device through via_device_id, in the same
    // integration entry: its parent, or none
    const DV = h.devices || {}, dName = d => DV[d]?.name_by_user || DV[d]?.name || '';
    const ups = d => { const l = []; for (let p = viaParent(DV, d); p && !l.includes(p) && l.length < 5; p = viaParent(DV, p)) l.push(p); return l; };
    const unRaw = all.filter(st => st.state === 'unavailable' && !A.excludeEntities.includes(st.entity_id) && !exDev(st.entity_id) && !zbCov.has(h.entities?.[st.entity_id]?.device_id)
      && !ups(h.entities?.[st.entity_id]?.device_id).some(p => A.excludeDevices.includes(p) || A.excludeDevices.includes(dName(p))) // its main device is hidden
      && (safeIds.has(st.entity_id) || A.unavailDomains.includes(st.entity_id.split('.')[0]) || A.unavailPlatforms.includes(h.entities?.[st.entity_id]?.platform)))
      .sort((a, b) => a.entity_id.localeCompare(b.entity_id));
    // one row per device: "Front Door Lock" with "Auto Lock, Lock Sound" under it, not a row per entity. A part of a
    // physical device (a Shelly's "Channel 1") goes into that device's row, and so does a device whose hub (same
    // integration entry) is offline too: "Channel 1, Channel 2" under the Shelly.
    const unDev = new Set(unRaw.map(st => mainDevice(DV, h.entities?.[st.entity_id]?.device_id)).filter(Boolean));
    const rootOf = d => { let r = mainDevice(DV, d); for (const p of ups(r)) if (unDev.has(p)) r = p; return r; };
    const unG = new Map();
    for (const st of unRaw) { const dev = h.entities?.[st.entity_id]?.device_id, k = dev ? rootOf(dev) : st.entity_id; (unG.get(k) || unG.set(k, []).get(k)).push(st); }
    const un = [...unG.entries()].map(([k, g]) => {
      // the main device's own entity leads the row (its name, area; tapping it opens it, hiding it hides the device)
      const st = g.find(x => h.entities?.[x.entity_id]?.device_id === k) || g[0], devOf = x => h.entities?.[x.entity_id]?.device_id;
      if (g.length === 1 && (devOf(st) || k) === k) return `<div class="mrow" data-act="more" data-id="${st.entity_id}">${ic(DI[st.entity_id.split('.')[0]] || 'mdi:lan-disconnect')}${lab(st)}<b data-ago="${st.last_changed}" data-pre="${tr('Offline')}" data-short="1">${tr('Offline')} · ${agoShort(st.last_changed, lang)}</b>${hide(st.entity_id)}</div>`;
      // named after the main device, even when only its channels are listed (its own entities may not be watched)
      const dn = shown(k) || tc(devName(st.entity_id)), hn = tc(dName(k)), e = h.entities?.[st.entity_id], ar = h.areas?.[(devOf(st) === k && e?.area_id) || DV[k]?.area_id || e?.area_id]?.name;
      const cut = n => { const l = [dn, hn].find(x => x && n.toLowerCase().startsWith(x.toLowerCase())); return tc(l ? n.slice(l.length).replace(/^[\s:·-]+/, '') || n : n); };
      // the main device's entities by name, then each sub-device once, by its own name
      const own = g.filter(x => (h.entities?.[x.entity_id]?.device_id || k) === k), subs = [...new Set(g.map(x => h.entities?.[x.entity_id]?.device_id).filter(d => d && d !== k))];
      const parts = [...own.map(x => given(x.entity_id) || cut(nm(x))), ...subs.map(d => cut(shown(d)))];
      const sub = [parts.length <= 3 ? parts.join(', ') : tr('{0} parts offline', parts.length), ar ? tc(ar) : ''].filter(Boolean).join(' · ');
      const since = g.map(x => x.last_changed).sort()[0];
      return `<div class="mrow" data-act="more" data-id="${st.entity_id}">${ic('mdi:lan-disconnect')}<span class="m2">${esc(dn)}<small>${esc(sub)}</small></span><b data-ago="${since}" data-pre="${tr('Offline')}" data-short="1">${tr('Offline')} · ${agoShort(since, lang)}</b>${hide(st.entity_id, '', DV[k] ? k : '')}</div>`;
    });
    // low batteries
    const seenDev = new Set();
    const bat = all.filter(st => ((st.entity_id.startsWith('sensor.') && st.attributes.device_class === 'battery' && st.attributes.unit_of_measurement === '%' && !h.entities?.[st.entity_id]?.hidden && h.entities?.[st.entity_id]?.platform !== 'mobile_app') || A.batteryExtra[st.entity_id]) && !isNaN(num(st)) && num(st) <= A.batteryMax
      && (() => { const dv = h.entities?.[st.entity_id]?.device_id; if (!dv) return true; if (seenDev.has(dv)) return false; seenDev.add(dv); return true; })()
      && !A.batteryExclude.includes(st.entity_id) && !exDev(st.entity_id, A.batteryExcludeDevices)).sort((a, b) => num(a) - num(b))
      .map(st => `<div class="mrow open" data-act="more" data-id="${st.entity_id}">${ic('mdi:battery-alert-variant-outline')}${A.batteryExtra[st.entity_id] ? `<span>${esc(A.batteryExtra[st.entity_id])}</span>` : lab(st, nm(st).replace(/\s*Battery\+?$/i, ''))}<b>${Math.round(num(st))}%</b>${hide(st.entity_id, 'battery')}</div>`);
    // devices with a weak Wi-Fi signal, with their restart button
    const weak = all.filter(st => st.entity_id.startsWith('sensor.') && st.attributes.device_class === 'signal_strength' && /dBm/i.test(st.attributes.unit_of_measurement || '') && !isNaN(num(st)) && num(st) < A.rssiMin && !A.excludeEntities.includes(st.entity_id) && !exDev(st.entity_id))
      .sort((a, b) => num(a) - num(b)).map(st => {
        const dev = h.entities?.[st.entity_id]?.device_id, rb = dev && Object.keys(h.entities || {}).find(e => e.startsWith('button.') && h.entities[e].device_id === dev && h.states[e] && (h.states[e].attributes.device_class === 'restart' || /reboot|restart/.test(e)));
        return `<div class="mrow open wrow" data-act="more" data-id="${st.entity_id}">${ic('mdi:wifi-strength-1-alert')}${lab(st, nm(st).replace(/\s*(rssi|signal strength)$/i, ''))}<b>${bidi(`${Math.round(num(st))} dBm`)}</b>${rb ? (Date.now() - (this._rbAt?.[rb] || 0) < 20e3 ? `<button class="rbtn busy" disabled>${ic('mdi:loading', 'spin')}${tr("Rebooting…")}</button>` : `<button class="rbtn" data-act="reboot" data-id="${rb}">${ic('mdi:restart')}${tr("Reboot")}</button>`) : ''}${hide(st.entity_id)}</div>`;
      });
    // pending updates, as on HA's Settings page: update entities that are on, can be installed and are not skipped
    const upd = all.filter(st => st.entity_id.startsWith('update.') && st.state === 'on' && (st.attributes.supported_features & 1)
      && st.attributes.skipped_version !== st.attributes.latest_version)
      .sort((a, b) => nm(a).localeCompare(nm(b))).map(st => {
        const a = st.attributes, name = given(st.entity_id) || tc(a.title || (a.friendly_name || st.entity_id).replace(/\s*update$/i, ''));
        // installing: HA's update_percentage (2024.12+), or a number in in_progress (older); none: a moving bar
        const busy = a.in_progress !== false && a.in_progress != null;
        const pct = !busy ? null : typeof a.update_percentage === 'number' ? a.update_percentage : typeof a.in_progress === 'number' ? a.in_progress : null;
        const ver = busy ? `${tr('Updating to {0}', a.latest_version || '?')}` : `${a.installed_version || '?'} → ${a.latest_version || '?'}`;
        const bar = busy ? `<i class="upbar ${pct == null ? 'ind' : ''}"><i style="width:${pct == null ? 35 : Math.max(2, Math.min(100, pct))}%"></i></i>` : '';
        // the row opens the update's popup (changelog, Update button, progress): panels/system.js _updSheet
        return `<div class="mrow open wrow" data-act="info" data-kind="upd:${st.entity_id}" data-id="${st.entity_id}">${ic(busy ? 'mdi:progress-download' : 'mdi:package-up')}<span class="m2">${esc(name)}<small>${bidi(esc(ver))}</small>${bar}</span>${busy ? (pct != null ? `<b class="uppct">${bidi(`${Math.round(pct)}%`)}</b>` : '') : `<button class="rbtn ubtn" data-act="install" data-id="${st.entity_id}">${ic('mdi:download')}${tr("Update")}</button>`}</div>`;
      });
    // HA Repairs: the same list as Settings → Repairs (ignored ones left out), loaded by _loadRepairs every 30 s;
    // "restart required" issues share one two-tap Restart Home Assistant button
    const reps = (this._repairs || []).filter(i => !i.ignored);
    const needRestart = reps.some(i => /restart_required/.test(i.translation_key || ''));
    const rep = reps.map(i => {
      const nm = i.translation_placeholders?.name || tc(pretty(i.issue_domain || i.domain || ''));
      const restart = /restart_required/.test(i.translation_key || '');
      const what = restart ? tr("Restart required") : tc(pretty(String(i.translation_key || i.issue_id).replace(/_/g, ' ')));
      return `<div class="mrow ${i.severity === 'error' || i.severity === 'critical' ? 'open' : ''}" data-act="repairs">${ic(restart ? 'mdi:restart-alert' : 'mdi:wrench-outline')}<span class="m2">${esc(nm)}<small>${esc(what)}${i.domain && i.domain !== i.issue_domain ? ` · ${esc(tc(i.domain))}` : ''}</small></span></div>`;
    });
    if (needRestart && rep.length) rep[rep.length - 1] += (`<div class="mrow wrow"><span class="m2">${tr("Restart Home Assistant")}<small>${tr('to apply the changes above')}</small></span><button class="rbtn" data-act="harestart" data-id="homeassistant.restart">${ic('mdi:restart')}${tr("Restart")}</button></div>`); // attached to the last row so the count is the number of repairs
    return [['safe', 'Safety alerts', 'mdi:shield-alert', safe], ['tun', 'Tunnels', 'mdi:cloud-alert', tun], ['rep', 'Repairs', 'mdi:wrench', rep], ['un', 'Unavailable', 'mdi:lan-disconnect', un], ['zboff', 'Zigbee Offline', 'mdi:zigbee', zbOff], ['zbweak', 'Weak Zigbee', 'mdi:signal-cellular-1', zbWeak], ['upd', 'Updates', 'mdi:package-up', upd], ['bat', 'Low Batteries', 'mdi:battery-alert', bat], ['wifi', 'Weak WiFi', 'mdi:wifi-alert', weak]].filter(x => x[3].length);
  }
  // Update popup (a Needs Attention update row tapped): versions, the changelog (HA's update/release_notes, else the
  // release summary), a link to the full notes, and an Update button that turns into a progress bar once tapped
  // (HA's update_percentage; a moving bar when the integration gives none). Refreshed live while open (_update).
  _updSheet(head, id) {
    const st = this.s(id);
    if (!st) return head('mdi:package-up', tr('Update'), tr('Not found'));
    const a = st.attributes, name = this._nameMap?.[id] || tc(a.title || (a.friendly_name || id).replace(/\s*update$/i, ''));
    const U = (this._updS ||= {}), u = (U[id] ||= {});
    // the changelog: asked once per version (only from integrations that have release notes: feature 16)
    const key = a.latest_version || '';
    if ((a.supported_features & 16) && u.key !== key && !u.busy) {
      u.busy = true; u.key = key; u.notes = undefined;
      // Home Assistant ≥ 2026.12 answers { release_notes, messages } (messages: translated notices, e.g. a firmware warning);
      // older versions answer the notes as a plain string
      const ask = { type: 'update/release_notes', entity_id: id }, lang = this._hass.locale?.language;
      (lang ? this._hass.callWS({ ...ask, language: lang }).catch(() => this._hass.callWS(ask)) : this._hass.callWS(ask)) // older HA: no language field
        .then(r => { const o = r && typeof r === 'object'; u.notes = (o ? r.release_notes : r) || ''; u.msgs = o && Array.isArray(r.messages) ? r.messages : []; })
        .catch(() => { u.notes = ''; u.msgs = []; })
        .finally(() => { u.busy = false; if (this._info === 'upd:' + id) this._renderInfo(); });
    }
    const busy = a.in_progress !== false && a.in_progress != null;
    const pct = !busy ? null : typeof a.update_percentage === 'number' ? a.update_percentage : typeof a.in_progress === 'number' ? a.in_progress : null;
    // tapped here: shows "Starting…" until Home Assistant reports the install (or 2 min pass); done: installed = latest
    const started = u.at && Date.now() - u.at < 120e3, done = u.at && st.state === 'off';
    const working = !done && (busy || started);
    const ver = `<div class="upv"><div><span>${tr('Installed')}</span><b>${bidi(esc(a.installed_version || '?'))}</b></div>${ic('mdi:arrow-right')}<div><span>${tr('Latest')}</span><b>${bidi(esc(a.latest_version || '?'))}</b></div></div>`;
    const prog = done ? `<div class="upprog ok">${ic('mdi:check-circle')}<span>${tr('Updated to {0}', bidi(esc(a.installed_version || a.latest_version || '')))}</span></div>`
      : working ? `<div class="upprog"><div class="upprog-t">${ic('mdi:progress-download', 'spin')}<span>${busy ? tr('Downloading and installing…') : tr('Starting the update…')}</span>${pct != null ? `<b>${bidi(`${Math.round(pct)}%`)}</b>` : ''}</div>
          <i class="upbar ${pct == null ? 'ind' : ''}"><i style="width:${pct == null ? 35 : Math.max(2, Math.min(100, pct))}%"></i></i></div>`
      : `<button class="upgo" data-act="updgo" data-id="${id}">${ic('mdi:download')}${tr('Update to {0}', bidi(esc(a.latest_version || '')))}</button>`;
    const txt = (typeof u.notes === 'string' && u.notes) || (typeof a.release_summary === 'string' && a.release_summary) || '';
    const msgs = (u.msgs || []).filter(m => m && typeof m.message === 'string' && m.message)
      .map(m => `<div class="upmsg ${m.severity === 'error' ? 'err' : m.severity === 'warning' ? 'warn' : ''}">${ic(m.severity === 'info' ? 'mdi:information' : 'mdi:alert')}<span>${esc(m.message)}</span></div>`).join('');
    const notes = (a.supported_features & 16) && u.notes === undefined ? `<div class="upnotes ld">${ic('mdi:loading', 'spin')}<span>${tr('Loading the changelog…')}</span></div>`
      : txt ? `<div class="upnotes">${mdLite(txt)}</div>` : `<div class="upnotes none">${tr('No changelog for this update.')}</div>`;
    const link = /^https?:\/\//.test(a.release_url || '') ? `<a class="uplink" href="${esc(a.release_url)}" target="_blank" rel="noopener noreferrer">${ic('mdi:open-in-new')}${tr('Full release notes')}</a>` : '';
    return head('mdi:package-up', name, a.in_progress ? tr('Updating') : tr('Update available'))
      + ver + prog + msgs + `<div class="dsec">${tr('Changelog')}</div>` + notes + link;
  }
  async _loadRepairs() {
    if (this._repBusy || !this._hass) return; this._repBusy = true;
    try { const r = await this._hass.callWS({ type: 'repairs/list_issues' }); this._repairs = r?.issues || []; } catch (e) { /* not an admin: no repairs */ }
    // a repair raised or fixed: reload right away (Home Assistant's own event; admins only), not on the next 30 s refresh
    if (!this._repSub && this._hass.connection?.subscribeEvents) {
      this._repSub = this._hass.connection.subscribeEvents(() => { this._repAt = 0; this._loadRepairs(); }, 'repairs_issue_registry_updated').catch(() => null);
    }
    this._repBusy = false; this._repAt = Date.now(); this._alertCount = null; this._rerender('alerts', 'tabs'); // count again with the repairs
  }
  // Home Assistant Repairs, always on: the entities the card's config names that no longer exist or are disabled are listed
  // in Settings → Repairs through Spook's repairs.create (unavailable ones are not: Needs Attention lists them), one issue
  // per dashboard and kind like Spook's own ("Unknown entities used in: Home"), each entity
  // with where the card uses it; an issue goes (repairs.remove) once its entities are back or no longer used. Only with Spook installed
  // and an admin's dashboard open: a card can't raise a repair itself (repairs.js). Run from _tick: at once, then every 30 s.
  async _syncHaRepairs() {
    const h = this._hass;
    if (!h?.user?.is_admin || !h.callWS || this._hrBusy) return;
    if (!h.services?.repairs?.create) return; // Spook is not installed (the editor says so)
    if (!h.states || !Object.keys(h.entities || {}).length) return; // the entity registry not here yet
    this._hrBusy = true; this._hrDone = true;
    try {
      if (this._hrCfg !== this._config) { this._hrCfg = this._config; this._hrUsed = configEntities(this._config, h.areas || {}); }
      const broken = brokenEntities(this._hrUsed, h.states, h.entities);
      const { issues = [] } = await h.callWS({ type: 'repairs/list_issues' });
      // the dashboard this card is on (its URL's first part) and its name in the sidebar (the default one: Overview)
      const dash = (typeof location !== 'undefined' && decodeURIComponent(location.pathname.split('/')[1] || '')) || 'lovelace';
      const dashName = h.panels?.[dash]?.title || (dash === 'lovelace' ? tr('Overview') : dash);
      // entities Spook's own dashboard check already lists as unknown ("Unknown entities used in: …"): not listed twice
      const others = issues.filter(i => !issueOf(i.issue_id)).map(i => JSON.stringify(i.translation_placeholders || {})).join(' ');
      const skip = new Set(broken.filter(b => b.why === 'missing' && new RegExp(`(^|[^a-z0-9_.])${b.id.replace('.', '\\.')}($|[^a-z0-9_])`).test(others)).map(b => b.id));
      const plan = repairsPlan(broken, issues, dash, { skip, sent: (this._hrSent ||= {}) });
      const name = id => h.states[id]?.attributes?.friendly_name || h.entities?.[id]?.name || h.entities?.[id]?.original_name || '';
      const place = p => { const [a, ...b] = p.split(': '); return b.length ? b.join(': ') : tr(p); }; // "Room: Kitchen" → Kitchen
      const TITLE = { unknown: 'Unknown entities used in: {0}', disabled: 'Disabled entities used in: {0}' };
      const WHAT = { unknown: 'uses the following entities, which are unknown to Home Assistant:', disabled: 'uses the following entities, which are disabled:' };
      const FIX = { unknown: 'To fix this, [edit the dashboard]({0}) and pick the new entity in the Sweet Home card, or remove it there.',
        disabled: 'To fix this, enable them in Settings → Entities, or [edit the dashboard]({0}) and remove them from the Sweet Home card.' };
      const link = `/${encodeURIComponent(dash)}`, edit = `${link}/0?edit=1`, md = x => String(x).replace(/[[\]*_`]/g, '\\$&');
      for (const id of plan.remove) await h.callService('repairs', 'remove', { issue_id: id }).catch(() => {});
      for (const g of plan.create) {
        const rows = g.items.map(b => {
          const nm = name(b.id), alt = b.why === 'missing' ? similarEntity(b.id, h.states) : null;
          return `- \`${b.id}\`${nm ? ` ${md(nm)}` : ''} · ${b.places.map(p => md(place(p))).join(', ')}${alt ? ` (${tr('did you mean {0}?', '`' + alt + '`')})` : ''}`;
        });
        const description = [tr('Sweet Home has found a problem in your dashboards 🏠'), tr('The Sweet Home card on this dashboard:'), `[${md(dashName)}](${link})`,
          tr(WHAT[g.kind]), rows.join('\n'), tr(FIX[g.kind], edit), tr('This issue clears by itself once every entity is back.')].join('\n\n');
        const ok = await h.callService('repairs', 'create', { issue_id: g.issue_id, domain: 'lovelace', title: tr(TITLE[g.kind], dashName), description,
          severity: 'error', persistent: false }).then(() => true, () => false);
        if (ok) this._hrSent[g.issue_id] = g.sig;
      }
    } catch (e) { /* not an admin, or Spook refused: try again on the next run */ }
    this._hrBusy = false;
  }
  _rAlerts() {
    const secs = this._alertSections(); this._alertCount = secs.reduce((n, x) => n + x[3].length, 0);
    if (!secs.length) return '';
    this._alOpen = this._alOpen || new Set();
    const LIM = 5;
    const body = secs.map(([k, title, icon, rows]) => {
      const open = this._alOpen.has(k), shown = open ? rows : rows.slice(0, LIM);
      const more = rows.length > LIM ? `<button class="almore" data-act="alexp" data-k="${k}">${open ? tr("Show less") : tr('+{0} more', rows.length - LIM)}</button>` : '';
      return `<div class="dsec alsec">${ic(icon)}${tr(title)}<i>${rows.length}</i></div>${shown.join('')}${more}`;
    }).join('');
    return `<div class="card acard"><div class="ch">${ic('mdi:alert-circle-outline')}<h3>${tr("Needs Attention")}</h3><span class="pill cnt" style="--c:#f43f5e">${this._alertCount}</span></div>${body}</div>`;
  }

  /* ---------- energy history (long-term statistics) ---------- */
  _rLab() {
    // several Proxmox nodes: the gauges of the node picked with the chips (the first one, or homelab.node, by default)
    const sel = this._labNode && E.lab.byNode?.[this._labNode] ? this._labNode : E.lab.node;
    const L = sel !== E.lab.node ? { ...E.lab, ...E.lab.byNode[sel] } : E.lab;
    const nodes = E.lab.nodes?.length > 1 ? `<div class="labnodes" role="tablist">${E.lab.nodes.map(n => `<button data-act="labnode" data-node="${esc(n)}" role="tab" aria-selected="${n === sel}" class="${n === sel ? 'on' : ''}">${ic('mdi:server')}${esc(n)}</button>`).join('')}</div>` : '';
    const ring = (id, label, col, id2, dt) => {
      label = tr(label);
      const v = clamp(this.n(id) ?? 0, 0, 100); const C = 2 * Math.PI * 26;
      return `<div class="ring" data-act="more" data-id="${id}"${id2 ? ` data-id2="${id2}"` : ''}${dt ? ` data-dt="${dt}"` : ''}><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="rb"/><circle cx="32" cy="32" r="26" class="rf" style="stroke:${col};stroke-dasharray:${C};stroke-dashoffset:${C * (1 - v / 100)}"/></svg><b>${v.toFixed(0)}<small>%</small></b><span>${label}</span></div>`;
    };
    const h = this._hass;
    // a guest can have entities under two ids (renamed in Proxmox): read status / CPU / RAM from whichever key has them
    const row = (keys, n, i, gid) => {
      keys = [].concat(keys);
      const pick = suf => keys.map(k => `sensor.${k}_${suf}`).find(id => h.states[id] && !BAD.includes(h.states[id].state));
      const stId = pick('status'), up = stId ? this.v(stId) === 'running' : keys.some(k => this.on(`binary_sensor.${k}_status`));
      const cpuId = pick('cpu_used'), memId = pick('memory_used_percentage'), cpu = cpuId ? this.n(cpuId) : null, mem = memId ? this.n(memId) : null;
      const id1 = cpuId || stId || `binary_sensor.${keys[0]}_status`;
      const grip = this._editing && this._hass?.user?.is_admin ? `<b class="vmg" data-act="labgrip" title="${tr('Drag to reorder')}" aria-label="${tr('Drag to reorder')}">${ic('mdi:drag')}</b>` : ic(i);
      return `<div class="vm ${up ? '' : 'off'}" data-act="more" data-id="${id1}" data-gid="${esc(gid)}"${memId ? ` data-id2="${memId}"` : ''}>${grip}<span>${esc(n)}</span><i class="dot ${up ? 'green' : 'red'}"></i>${up ? `<em>CPU ${cpu != null ? cpu.toFixed(1) : '—'}%</em><em>RAM ${mem != null ? mem.toFixed(0) : '—'}%</em>` : `<em></em><em>${tr('Stopped')}</em>`}</div>`;
    };
    // every other Proxmox guest behind "Show more": running ones first, busiest memory first, stopped ones last
    // group every guest key by its Proxmox id; the pinned ones (by id) are left out
    const byId = new Map();
    for (const g of this._labGuestIds()) { const gi = guestInfo(h.states, g), k = gi.id || g, e = byId.get(k); if (!e) byId.set(k, { keys: [g], gi }); else { e.keys.push(g); if (h.states[`sensor.${g}_status`]) e.gi = gi; } }
    const pinnedIds = new Set(L.guests.map(g => guestInfo(h.states, g[0]).id || g[0]));
    // auto_guests off: only the pinned (chosen) guests
    const others = (L.auto ? [...byId.entries()] : []).filter(([k]) => !pinnedIds.has(k)).map(([, e]) => {
      const st = e.keys.map(k => this.v(`sensor.${k}_status`)).find(v => v && !BAD.includes(v)), up = st ? st === 'running' : e.keys.some(k => this.on(`binary_sensor.${k}_status`));
      const mem = e.keys.map(k => this.n(`sensor.${k}_memory_used_percentage`)).find(v => v != null) ?? -1;
      return { ...e, up, mem };
    }).sort((a, b) => (b.up - a.up) || (b.mem - a.mem) || a.gi.name.localeCompare(b.gi.name));
    // one list: pinned guests first, then the others; an order set by dragging the rows (panels.homelab.order, Proxmox
    // ids) comes before both, guests it doesn't name keep their place after it. The first rows are shown (as many as
    // are pinned, else 5), the rest behind "Show more".
    let list = [
      ...L.guests.map(([k, n, i]) => { const gi = guestInfo(h.states, k); return { gid: String(gi.id || k), keys: [k], name: n || gi.name, icon: i || gi.icon }; }),
      ...others.map(o => ({ gid: String(o.gi.id || o.keys[0]), keys: o.keys, name: o.gi.name, icon: o.gi.icon })),
    ];
    if (L.order.length) { const at = g => { const i = L.order.indexOf(g.gid); return i < 0 ? Infinity : i; }; list = list.map((g, i) => [g, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(x => x[0]); }
    this._labAll = list.map(g => g.gid);
    const shown = L.guests.length || 5, head = list.slice(0, shown), rest = list.slice(shown);
    const edit = this._editing && h.user?.is_admin;
    const more = head.map(g => row(g.keys, g.name, g.icon, g.gid)).join('') + (rest.length ? (this._labMore ? rest.map(g => row(g.keys, g.name, g.icon, g.gid)).join('') : '')
      + `<button class="vmmore" data-act="labmore">${this._labMore ? tr("Show less") : tr('Show more · {0} servers', rest.length)}${ic(this._labMore ? 'mdi:chevron-up' : 'mdi:chevron-down')}</button>` : '')
      + (edit && L.order.length ? `<button class="vmmore edit-only" data-act="labreset">${ic('mdi:sort')}${tr('Reset the order')}</button>` : '');
    const upd = this.n(L.updates);
    return `<div class="ch">${ic('mdi:server')}<h3>${tr("Home Lab")}</h3>${L.status ? `<span class="pill" style="--c:${this.on(L.status) ? '#34d399' : '#f43f5e'}">${this.on(L.status) ? tr("Online") : tr("Offline")}</span>` : ''}</div>
      ${nodes}<div class="rings r4">${ring(L.cpu, 'CPU', '#22d3ee')}${ring(L.mem, 'Memory', '#a78bfa')}${ring(L.disk, 'Disk', '#fbbf24')}${ring(L.swap, 'Swap', '#f472b6', L.swapUsed, 'swap')}</div>
      <div class="stats3 ${L.temp ? 's4' : ''}">
        ${L.temp ? `<div data-act="more" data-id="${L.temp}">${ic('mdi:thermometer')}<b>${this.f(L.temp, 0)}</b><span>${tr('temperature')}</span></div>` : ''}
        <div data-act="more" data-id="${L.cts}">${ic('mdi:docker')}<b>${esc(this.v(L.cts) || '—')}</b><span>${tr('containers')}</span></div>
        <div data-act="more" data-id="${L.vms}">${ic('mdi:monitor-multiple')}<b>${esc(this.v(L.vms) || '—')}</b><span>${tr('VMs')}</span></div>
        <div data-act="more" data-id="${L.updates}" data-id2="${L.update}"${upd > 0 ? ' style="color:#fbbf24"' : ''}>${ic('mdi:package-up')}<b>${upd != null ? upd.toFixed(0) : '—'}</b><span>${tr('updates')}</span></div>
      </div>
      <div class="vms">${more}</div>`;
  }
  // Home Lab rows: while the dashboard is edited, drag a row by its grip to move it; the new order is saved in the card's
  // config (panels.homelab.order, every guest's Proxmox id), through the card editor when it is open.
  _labDragSetup(R) {
    R.addEventListener('pointerdown', e => {
      const g = e.target.closest?.('[data-act="labgrip"]'); if (!g || !this._editing || e.button > 0) return;
      const row = g.closest('.vm'), box = row?.parentElement; if (!box) return;
      e.preventDefault(); e.stopPropagation();
      const rows = () => [...box.querySelectorAll('.vm[data-gid]')], start = rows().map(r => r.dataset.gid);
      this._labDrag = true; row.classList.add('drag'); this.haptic('medium');
      // followed on the window: moving the row in the page would drop a pointer capture on its grip
      const pid = e.pointerId;
      const move = ev => {
        if (ev.pointerId !== pid) return; ev.preventDefault();
        const others = rows().filter(r => r !== row);
        const over = others.find(r => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; });
        const ref = over || others[others.length - 1]?.nextElementSibling || null; // past the last row: before "Show more"
        if (ref !== row && row.nextElementSibling !== ref) { box.insertBefore(row, ref); this.haptic('selection'); }
      };
      const end = ev => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
        row.classList.remove('drag'); this._labDrag = false;
        const now = rows().map(r => r.dataset.gid);
        if (now.join() === start.join()) { this._rerender('lab'); return; }
        // the shown rows in their new order, then every hidden guest as it was
        this._labSaveOrder([...now, ...(this._labAll || []).filter(x => !now.includes(x))]);
      };
      window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    });
  }
  async _labSaveOrder(order) {
    const cfg = JSON.parse(JSON.stringify(this._config || {}));
    const P = cfg.panels = cfg.panels || {}, hl = P.homelab && typeof P.homelab === 'object' ? P.homelab : {};
    if (order) P.homelab = { ...hl, order }; else if (P.homelab && typeof P.homelab === 'object') delete P.homelab.order;
    E.lab.order = order || []; // shown at once, also while the save is on its way
    this._rerender('lab');
    if (await this._applyConfig(cfg)) this.haptic('success');
  }
  _labGuestIds() {
    const set = new Set();
    for (const id of Object.keys(this._hass?.states || {})) { const m = id.match(/^(?:binary_)?sensor\.((?:lxc|qemu)_.+)_status$/); if (m) set.add(m[1]); }
    return [...set];
  }

  _rDevices() {
    const rows = E.devices.filter(d => this.s(d.bat)).map(d => {
      const b = clamp(this.n(d.bat) ?? 0, 0, 100);
      const chg = d.chg ? this.on(d.chg) : d.chgState ? /^charging|full/i.test(this.v(d.chgState) || '') : false;
      const col = b < 20 ? 'var(--bt-low,#f43f5e)' : b < 40 ? 'var(--bt-mid,#fbbf24)' : 'var(--bt-ok,#34d399)'; // a theme can recolour them (Winter)
      const where = d.trk ? this.v(d.trk) : null;
      return `<div class="dev" data-act="more" data-id="${d.bat}"${d.trk || d.chg || d.chgState ? ` data-id2="${d.trk || d.chg || d.chgState}"` : ''}>${ic(d.icon)}<div class="dn"><b>${esc(d.name)}</b><span>${where ? esc(where === 'home' ? tr('At home') : where === 'not_home' ? tr('Away') : where) + ' · ' : ''}${chg ? tr('charging') : tr('on battery')}</span></div>
        <div class="batt" style="--b:${b}%;--c:${col}"><i></i>${chg ? ic('mdi:lightning-bolt') : ''}</div><em>${b.toFixed(0)}%</em></div>`;
    }).join('');
    return `<div class="ch">${ic('mdi:devices')}<h3>${tr("Devices")}</h3></div><div class="devs">${rows}</div>`;
  }
}

// The changelog's Markdown, drawn safely: everything is escaped (HTML tags dropped first); then headings, lists,
// **bold**, `code` and http(s) links. Enough for GitHub / HACS / add-on release notes.
export function mdLite(src) {
  const inl = x => esc(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
  const out = []; let list = false;
  const close = () => { if (list) { out.push('</ul>'); list = false; } };
  for (const raw of String(src).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').split(/\r?\n/)) {
    const l = raw.trim(); let m;
    if (!l) { close(); continue; }
    if ((m = l.match(/^#{1,6}\s+(.*)$/))) { close(); out.push(`<h4>${inl(m[1])}</h4>`); }
    else if ((m = l.match(/^[-*+]\s+(.*)$/))) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${inl(m[1])}</li>`); }
    else { close(); out.push(`<p>${inl(l)}</p>`); }
  }
  close(); return out.join('');
}
