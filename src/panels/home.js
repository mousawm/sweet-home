// Sweet Home — Header, tabs, At a glance, Climate, Modes, the room panel.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { peopleIn } from '../people.js';
import { roomVacuums } from '../vacroom.js';
import { isGadget } from '../gadgets.js';
import { DAY, fromStats, fromHistory, dayLine, sparkPath } from '../minigraph.js';
import { E, MODEL, ROOMS, ROOM, DOOR_INFO, FURN, tc, tcut, ago, agoShort, esc, ic, BAD, FAHR, tempRGB, rgb, skl, pretty, TOGGLE_DOMAINS, BIN_LABEL, DC_ICON, NAMED_DOMAINS, SMART, nameIcon, plugCharger, plugIcon, domIcon, furnName, furnIcon, fmtW, wxName, WEATHER_ICON, HVAC_ICON, HVAC_COLOR, ALARM, alarmInfo, bidi, lightCss } from '../core.js';

export class HomePanels {
  // Weather sheet: replaces HA's weather more-info (still on long press). Daily + hourly forecasts
  // come live from weather/subscribe_forecast while the sheet is open.
  _wxSub() {
    const conn = this._hass?.connection; if (!conn?.subscribeMessage) return;
    this._wxUnsub = [];
    for (const type of ['daily', 'hourly']) {
      conn.subscribeMessage(m => { (this._wx ||= {})[type] = m.forecast || []; if (this._info === 'weather') this._renderInfo(); },
        { type: 'weather/subscribe_forecast', entity_id: E.weather, forecast_type: type })
        .then(u => { if (this._info === 'weather' && this._wxUnsub) this._wxUnsub.push(u); else u(); }, () => {});
    }
  }
  _weatherHTML(head) {
    const w = this.s(E.weather); if (!w) return head('mdi:weather-partly-cloudy', tr("Weather"), 'Not available');
    const a = w.attributes, lang = this._loc();
    const daily = this._wx?.daily || [], hourly = (this._wx?.hourly || []).slice(0, 24);
    const icon = c => WEATHER_ICON[c] || 'mdi:weather-partly-cloudy';
    const deg = t => t == null || isNaN(t) ? '—' : `${Math.round(t)}°`;
    const col = t => t == null ? 'inherit' : rgb(tempRGB(t));
    const today = daily[0], night = w.state === 'clear-night' || this.v(E.sun) === 'below_horizon';
    const mood = /rain|pour|lightning|hail/.test(w.state) ? 'rain' : /snow/.test(w.state) ? 'snow' : /cloud|fog/.test(w.state) ? 'cloud' : night ? 'night' : 'sun';
    const compass = b => ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(b / 22.5) % 16];
    const uvLvl = u => u < 3 ? tr("Low") : u < 6 ? tr("Moderate") : u < 8 ? tr("High") : u < 11 ? tr("Very High") : tr("Extreme");
    const tm = iso => new Date(iso).toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' });
    const sun = this.s(E.sun)?.attributes || {};
    const rise = sun.next_rising, set = sun.next_setting, sunNext = rise && set ? (new Date(set) < new Date(rise) ? ['Sunset', set, 'mdi:weather-sunset-down'] : ['Sunrise', rise, 'mdi:weather-sunset-up']) : null;
    const stat = (ic_, label, val, sub, extra = '') => `<div class="wxs">${ic(ic_)}<span>${label}</span><b>${val}</b>${sub ? `<small>${sub}</small>` : ''}${extra}</div>`;
    const stats = [
      a.apparent_temperature != null ? stat('mdi:thermometer', 'Feels Like', deg(a.apparent_temperature)) : '',
      a.humidity != null ? stat('mdi:water-percent', 'Humidity', `${Math.round(a.humidity)}%`, a.dew_point != null ? `Dew point ${deg(a.dew_point)}` : '') : '',
      a.wind_speed != null ? stat('mdi:weather-windy', 'Wind', `${Math.round(a.wind_speed)}<small>${esc(a.wind_speed_unit || '')}</small>`, a.wind_bearing != null ? `from ${compass(a.wind_bearing)}` : '',
        a.wind_bearing != null ? `<i class="wxarrow" style="transform:rotate(${Math.round(a.wind_bearing + 180)}deg)">${ic('mdi:navigation')}</i>` : '') : '',
      a.uv_index != null ? stat('mdi:sun-wireless', 'UV Index', (Math.round(a.uv_index * 10) / 10).toString(), uvLvl(a.uv_index)) : '',
      a.pressure != null ? stat('mdi:gauge', 'Pressure', `${Math.round(a.pressure)}<small>${esc(a.pressure_unit || '')}</small>`) : '',
      a.cloud_coverage != null ? stat('mdi:cloud-percent-outline', 'Clouds', `${Math.round(a.cloud_coverage)}%`) : '',
      sunNext ? stat(sunNext[2], sunNext[0], tm(sunNext[1])) : '',
    ].filter(Boolean).slice(0, 6).join('');
    // hourly strip with a temperature curve behind the numbers
    let hours = '';
    if (hourly.length) {
      const ts = hourly.map(h => h.temperature), lo = Math.min(...ts), hi = Math.max(...ts), CW = 54, H = 34;
      const y = t => hi === lo ? H / 2 : 4 + (1 - (t - lo) / (hi - lo)) * (H - 8);
      const pts = hourly.map((h, i) => `${i * CW + CW / 2},${y(h.temperature).toFixed(1)}`).join(' ');
      hours = `<div class="wxh"><div class="wxhin" style="width:${hourly.length * CW}px">
        <svg class="wxcurve" width="${hourly.length * CW}" height="${H}" viewBox="0 0 ${hourly.length * CW} ${H}"><polyline points="${pts}" fill="none" stroke="rgba(251,191,36,.55)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        ${hourly.map((h, i) => `<circle cx="${i * CW + CW / 2}" cy="${y(h.temperature).toFixed(1)}" r="2.5" fill="${col(h.temperature)}"/>`).join('')}</svg>
        ${hourly.map((h, i) => `<div class="wxhc"><span>${i ? esc(new Date(h.datetime).toLocaleTimeString(lang, { hour: 'numeric' })) : tr("Now")}</span>${ic(icon(h.condition))}<b style="color:${col(h.temperature)}">${deg(h.temperature)}</b><em>${h.precipitation > 0 ? `${h.precipitation}<small>mm</small>` : ''}</em></div>`).join('')}
      </div></div>`;
    }
    // daily rows with a range bar on one shared scale
    let days = '';
    if (daily.length) {
      const lo = Math.min(...daily.map(d => d.templow ?? d.temperature)), hi = Math.max(...daily.map(d => d.temperature)), span = Math.max(1, hi - lo);
      days = daily.map((d, i) => {
        const l = d.templow ?? d.temperature, h = d.temperature, x0 = (l - lo) / span * 100, x1 = (h - lo) / span * 100;
        const now = i === 0 && a.temperature != null ? `<i class="wxnowdot" style="left:${Math.min(100, Math.max(0, (a.temperature - lo) / span * 100))}%"></i>` : '';
        return `<div class="wxd"><span>${i ? esc(new Date(d.datetime).toLocaleDateString(lang, { weekday: 'short' })) : tr("Today")}</span>${ic(icon(d.condition))}
          <em>${d.precipitation > 0 ? `${ic('mdi:water')}${d.precipitation}<small>mm</small>` : ''}</em>
          <b class="lo">${deg(l)}</b><div class="wxbar"><i style="left:${x0}%;width:${Math.max(2, x1 - x0)}%;background:linear-gradient(90deg,${col(l)},${col(h)})"></i>${now}</div><b>${deg(h)}</b></div>`;
      }).join('');
    }
    return head(icon(w.state), tr("Weather"), `${tc(a.friendly_name || 'Outside')} · now`)
      + `<div class="wxnow ${mood}" data-act="more" data-id="${E.weather}">${ic(icon(w.state), 'wxbig')}
          <div class="wxt"><b style="color:${col(a.temperature)}">${a.temperature != null ? Number(a.temperature).toFixed(1) : '—'}°</b><span>${esc(wxName(w.state))}</span></div>
          ${today ? `<div class="wxhl"><span>${ic('mdi:arrow-up')}${deg(today.temperature)}</span><span>${ic('mdi:arrow-down')}${deg(today.templow)}</span></div>` : ''}</div>`
      + `<div class="wxstats">${stats}</div>`
      + (hours ? `<div class="dsec">${tr("Next 24 Hours")}</div>${hours}` : '')
      + (days ? `<div class="dsec">${daily.length}-Day Forecast</div><div class="wxdays">${days}</div>` : (hours ? '' : `<div class="dsec">${tr("Next 24 Hours")}</div><div class="wxskh">${Array.from({ length: 6 }, () => `<div>${skl('60%', 9)}${skl('22px', 22, 'border-radius:50%;margin:6px auto')}${skl('70%', 12)}</div>`).join('')}</div>
        <div class="dsec">${tr("Forecast")}</div><div class="wxdays">${Array.from({ length: 5 }, () => `<div class="wxd">${skl('80%', 12)}${skl('20px', 20, 'border-radius:50%')}<span></span>${skl('100%', 11)}${skl('100%', 6)}${skl('100%', 11)}</div>`).join('')}</div>`))
      + (a.attribution ? `<div class="wxfoot">${esc(a.attribution)}</div>` : '');
  }
  _rHeader() {
    const w = this.s(E.weather);
    const wx = w ? `<div class="chip big" data-act="info" data-kind="weather" data-id="${E.weather}">${ic(WEATHER_ICON[w.state] || 'mdi:weather-partly-cloudy')}
      <div><b>${isFinite(parseFloat(w.attributes.temperature)) ? Math.round(w.attributes.temperature) + '°' : '—'}</b><span>${esc(wxName(w.state))}${isFinite(parseFloat(w.attributes.humidity)) ? ` · ${Math.round(w.attributes.humidity)}%` : ''}</span></div></div>` : '';
    const persons = E.persons.map(p => {
      const st = this.s(p); if (!st) return '';
      const home = st.state === 'home'; const pic = st.attributes.entity_picture;
      const nm = tc(st.attributes.friendly_name || p);
      return `<div class="person ${home ? 'home' : 'away'}" data-act="more" data-id="${p}"${E.phones[p] ? ' data-lp="phone"' : ''} title="${esc(nm)}: ${esc(st.state)}${E.phones[p] ? ' · hold for phone' : ''}">
        ${pic ? `<img src="${esc(pic)}" draggable="false" alt="">` : `<span>${esc(nm[0])}</span>`}<i></i></div>`;
    }).join('');
    const al = alarmInfo(this.v(E.alarm));
    const open = E.doors.filter(d => this.doorOpen(d));
    const unlocked = E.locks.filter(l => this.v(l.id) === 'unlocked');
    const lit = ROOMS.reduce((n, r) => n + (r.lights || []).filter(l => this.v(l) === 'on').length, 0);
    const temps = ROOMS.filter(r => r.temp && !r.outdoor).map(r => this.n(r.temp)).filter(x => x != null);
    const avg = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    // the chips picked in Look → Header chips (all by default); a chip also goes with its panel switched off in Panels:
    // alarm, doors and locks with Security, the inside temperature with Climate, power with Energy
    const P = this._config?.panels || {}, show = k => MODEL.headerChips.includes(k)
      && !(['alarm', 'doors', 'locks'].includes(k) && P.security === false) && !(k === 'temperature' && P.climate === false) && !(k === 'power' && P.energy === false);
    return `
      ${this._voChip()}
      ${show('weather') ? wx : ''}
      ${this._rCalChip()}
      ${!show('alarm') || !E.alarm || this.v(E.alarm) === 'disarmed' ? '' : `<div class="chip" style="--c:${al[2]}" data-act="more" data-id="${E.alarm}">${ic(al[1])}<span>${tr(al[0])}</span></div>`}
      ${!show('doors') || !E.doors.length ? '' : `<div class="chip ${open.length ? 'warn' : 'good'}">${ic(open.length ? 'mdi:door-open' : 'mdi:door-closed-lock')}<span>${open.length ? tr('{0} open', open.map(d => d.name).join('، ')) : tr('All doors closed')}</span></div>`}
      ${show('locks') && unlocked.length ? `<div class="chip warn">${ic('mdi:lock-open-variant')}<span>${tr('{0} unlocked', unlocked.map(l => l.name).join(', '))}</span></div>` : ''}
      ${show('lights') && lit ? `<div class="chip" style="--c:${lit ? '#fbbf24' : '#94a3b8'}" data-act="info" data-kind="lights">${ic(lit ? 'mdi:lightbulb-on' : 'mdi:lightbulb-outline')}<span>${lit === 1 ? tr('1 light on') : tr('{0} lights on', lit)}</span></div>` : ''}
      ${!show('temperature') || avg == null ? '' : `<div class="chip" style="--c:${avg != null ? rgb(tempRGB(avg)) : '#94a3b8'}" data-act="info" data-kind="temps">${ic('mdi:home-thermometer')}<span>${avg != null ? tr('{0}° inside', avg.toFixed(1)) : '—'}</span></div>`}
      ${!show('power') || !(E.energy.grid || E.energy.solar) ? '' : `<div class="chip" data-act="info" data-kind="power" data-id="${E.energy.grid || E.energy.solar}"${E.energy.solar && E.energy.grid ? ` data-id2="${this._solId() || E.energy.solar}"` : ''} style="--c:#fbbf24">${ic('mdi:flash')}<span>${tr('{0} now', fmtW(this._homeW()).replace(/<\/?small>/g, ''))}</span></div>`}
      ${show('people') ? `<div class="persons">${persons}</div>` : ''}`;
  }

  _rTabs() {
    // two kinds of signal: a counter on the icon's corner = needs attention (doors open, tank low, alerts); the icon
    // glowing in its colour = something is running (AC, car charging, TV playing). Each also goes in the tab's name for
    // screen readers and in its tooltip (the label is hidden on phones).
    const badge = {}, glow = {}, say = {};
    const open = E.doors.filter(d => this.doorOpen(d)).length + E.locks.filter(l => this.v(l.id) === 'unlocked').length + E.entrances.filter(g => this.entState(g) === 'open').length;
    if (open && !this._cardHidden('security')) { badge.security = open; say.security = tr('{0} open / unlocked', open); }
    const acOn = E.acs.filter(a => this.climOn(a.id)).length; if (acOn) { glow.climate = '#22d3ee'; say.climate = tr('{0} AC running', acOn); }
    if (this.carCharging()) { glow.car = '#34d399'; say.car = tr('Charging'); }
    { const C = E.car, n = (this.v(C.lock) === 'unlocked' ? 1 : 0) + this._carOpen().list.length; if (n && !this._secOff('vehicle')) { badge.car = n; say.car = tr('{0} open / unlocked', n); } }
    const tank = this.n(E.water.tank); if (tank != null && tank < 25 && !this._cardHidden('water')) { badge.water = '!'; say.water = tr('Water tank low'); }
    { const tvs = (E.media.tvs || []).filter(x => this.v(x.id) === 'playing').length; // every TV counts, and how many play
      if (tvs || E.music.players.some(id => this.v(id) === 'playing')) { glow.media = '#f472b6'; say.media = tvs > 1 ? tr('{0} TVs playing', tvs) : tr('Playing'); if (tvs > 1) badge.media = tvs; } }
    const today = this._calToday(); if (today) { badge.calendar = today; say.calendar = tr(today === 1 ? '1 event today' : '{0} events today', today); } // a calm counter: something is on today
    if (this._alertCount == null) this._alertCount = this._alertSections().reduce((n, x) => n + x[3].length, 0);
    if (E.lab.status && this.s(E.lab.status) && !this.on(E.lab.status) && !this._cardHidden('lab')) { badge.system = '!'; say.system = tr('Offline'); }
    else if (this._alertCount && !this._cardHidden('alerts')) { badge.system = this._alertCount; say.system = tr('{0} alerts', this._alertCount); }
    return this._tabList().map(([k, n, i]) => {
      const name = esc(tr(n) + (say[k] ? ' · ' + say[k] : ''));
      return `<button class="tb${this._tab === k ? ' on' : ''}${glow[k] ? ' glow' : ''}" data-act="tab" data-tab="${k}" role="tab" aria-selected="${this._tab === k}" aria-label="${name}" title="${name}"${glow[k] ? ` style="--g:${glow[k]}"` : ''}>
      <span class="ti">${ic(i)}${badge[k] != null ? `<i class="bd ${k === 'calendar' || k === 'media' ? 'info' : 'warn'}" aria-hidden="true">${badge[k]}</i>` : ''}</span><span class="tl">${tr(n)}</span></button>`;
    }).join('');
  }

  _rGlance() {
    const al = alarmInfo(this.v(E.alarm));
    const open = E.doors.filter(d => this.doorOpen(d)).length + E.locks.filter(l => this.v(l.id) === 'unlocked').length + E.entrances.filter(g => this.entState(g) === 'open').length;
    const temps = ROOMS.filter(r => r.temp && !r.outdoor).map(r => this.n(r.temp)).filter(x => x != null);
    const avg = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    const acOn = E.acs.filter(a => this.climOn(a.id)).length;
    const home = this._homeW();
    const tank = this.n(E.water.tank);
    const ch = this.carCharging(), soc = this.n(E.car.battery) ?? (this.s(E.car.fuel)?.attributes.unit_of_measurement === '%' ? this.n(E.car.fuel) : null);
    const det = new Set(E.cameras.map(c => c.person).filter(id => this.on(id))).size; // two streams of one camera share its sensor
    const tv = this.s(this._tvSel()); // the TV that plays (or the one picked), as on the Media card
    const cpu = this.n(E.lab.cpu);
    // each tile opens its tab and scrolls to the card it summarises (data-to = that card's id)
    const tile = (tab, icon, color, label, value, sub, to = tab) => `<button class="gl" data-act="tab" data-tab="${tab}" data-to="${to}" style="--c:${color}">
      <span class="gi">${ic(icon)}</span><div><span>${tr(tc(label))}</span><b>${value}</b><em>${sub}</em></div></button>`;
    // a tile shows only while its panel does: switched off in the card editor (Panels), its tile goes too
    const tiles = `
      ${this._secOff('security') ? '' : tile('security', al[1], al[2], 'Security', tr(al[0]), open ? tr('{0} open / unlocked', open) : esc(tr('All closed & locked')))}
      ${this._secOff('climate') ? '' : tile('climate', 'mdi:home-thermometer', '#22d3ee', 'Climate', avg != null ? avg.toFixed(1) + '°' : '—', acOn ? tr('{0} AC running', acOn) : tr('All ACs off'))}
      ${this._secOff('energy') ? '' : tile('energy', 'mdi:lightning-bolt', '#fbbf24', 'Power now', fmtW(home), tr('Today {0}', this._eKwh('d', 1)))}
      ${this._secOff('water') || !E.water.tank ? '' : tile('water', 'mdi:water', '#38bdf8', 'Water Tank', tank != null ? tank.toFixed(0) + '%' : '—', E.water.pumps.some(p => this.on(p.id)) ? tr('Pump running') : tr('Pumps idle'))}
      ${this._secOff('car') && this._secOff('vehicle') ? '' : tile('car', E.car.battery || !E.car.fuel ? 'mdi:car-electric' : 'mdi:car', '#34d399', 'Car', ch ? tr('Charging') : soc != null ? `${Math.round(soc)}%` : esc(tr(pretty(this.v(E.car.parking) || '—'))), ch ? fmtW(this.n(E.car.power) * (/^kw$/i.test(this.s(E.car.power)?.attributes.unit_of_measurement || '') ? 1000 : 1)) : this._secOff('vehicle') ? tr('Charger idle') : esc([this.v(E.car.lock) === 'unlocked' ? tr('Unlocked') : this.v(E.car.lock) === 'locked' ? tr('Locked') : '', this._carWhere() || ''].filter(Boolean).join(' · ') || tr('Charger idle')), this._secOff('vehicle') ? 'car' : 'vehicle')}
      ${this._secOff('cams') || !E.cameras.length ? '' : tile('security', 'mdi:cctv', det ? '#fb7185' : '#94a3b8', 'Cameras', det ? (det > 1 ? tr('{0} persons', det) : tr('1 person')) : tr('All quiet'), tr('{0} cameras live', E.cameras.length), 'cams')}
      ${this._secOff('media') || !tv ? '' : tile('media', 'mdi:television-play', '#f472b6', 'TV', esc(tr(pretty(tv?.state))), esc(tv?.attributes.app_name || tc(tv?.attributes.friendly_name || '')))}
      ${this._calTile()}
      ${this._secOff('lab') || !E.lab.cpu ? '' : tile('system', 'mdi:server', '#a78bfa', 'Home Lab', cpu != null ? `CPU ${cpu.toFixed(0)}%` : '—', this.on(E.lab.status) ? tr('Online') : tr('Offline'), 'lab')}`;
    // nothing to sum up yet (a new home): say what fills this card instead of an empty box
    return `<div class="ch">${ic('mdi:view-dashboard-outline')}<h3>${tr('At a glance')}</h3></div>${tiles.trim() ? `<div class="glance">${tiles}</div>` : `<div class="empty">${ic('mdi:information-outline')} ${tr('Your alarm, locks, temperatures, power, cameras and TV show up here once Home Assistant has them.')}</div>`}`;
  }

  _acControls(id) {
    const st = this.s(id); if (!st) return '';
    const a = st.attributes; const mode = st.state;
    const modes = a.hvac_modes || [];
    const obj = id.split('.')[1];
    const extras = this._acExtras(id).filter(e => this.ok(e));
    return `<div class="acctl">
      <div class="tgt"><button class="ibtn" data-act="actemp" data-id="${id}" data-d="-1" aria-label="Lower temperature">${ic('mdi:minus')}</button>
        <div class="tv ${this._acPend?.[id] ? 'pend' : ''}"><b>${this._acT(id) ?? '—'}<small>°</small></b><span>${tr('target')} · ${a.min_temp ?? (FAHR ? 61 : 16)}–${a.max_temp ?? (FAHR ? 86 : 30)}°</span></div>
        <button class="ibtn" data-act="actemp" data-id="${id}" data-d="1" aria-label="Raise temperature">${ic('mdi:plus')}</button></div>
      <div class="modes">${modes.map(m => `<button class="mbtn ${mode === m ? 'on' : ''}" style="--c:${m === 'off' ? '#94a3b8' : HVAC_COLOR[m] || '#60a5fa'}" data-act="acmode" data-id="${id}" data-mode="${m}">${ic(HVAC_ICON[m] || 'mdi:thermostat')}<em>${esc(pretty(m))}</em></button>`).join('')}</div>
      <div class="picks">${this.pickChip(id, 'fan', 'Fan', 'mdi:fan')}${this.pickChip(id, 'swing', 'Swing ↕', 'mdi:arrow-up-down')}${this.pickChip(id, 'swingh', 'Swing ↔', 'mdi:arrow-left-right')}${this.pickChip(id, 'preset', 'Preset', 'mdi:star-four-points-outline')}</div>
      ${extras.length ? `<div class="xsw">${extras.map(e => `<button class="xs ${this.on(e) ? 'on' : ''}" data-act="toggle" data-id="${e}">${ic(/jet/.test(e) ? 'mdi:weather-windy' : /display/.test(e) ? 'mdi:monitor' : 'mdi:toggle-switch-outline')}<span>${esc(pretty(e.split('.')[1].slice(obj.length + 1)))}</span><b>${this.on(e) ? 'On' : tr("Off")}</b></button>`).join('')}</div>` : ''}
    </div>`;
  }

  _rClimate() {
    const rows = E.acs.map(a => {
      const st = this.s(a.id); if (!st) return '';
      const on = this.climOn(a.id); const mode = st.state; const room = a.room ? ROOM[a.room] : null;
      const t = room?.temp ? this.n(room.temp) : st.attributes.current_temperature;
      const h = room?.hum ? this.n(room.hum) : null;
      const col = on ? (HVAC_COLOR[mode] || '#60a5fa') : '#475569';
      const p = a.power ? this.n(a.power) : null;
      const ctl = this._acControls(a.id);
      return `<div class="ac ${on ? 'on' : ''} open" style="--c:${col}">
        <div class="acrow" data-act="more" data-id="${a.id}"${a.power ? ` data-id2="${a.power}"` : ''}>
          <div class="acic ${on ? 'spin-' + mode : ''}">${ic(on ? (HVAC_ICON[mode] || 'mdi:air-conditioner') : 'mdi:air-conditioner')}</div>
          <div class="acn"><b>${esc(a.name)}</b><span>${on ? `${esc((m => { const x = tr(tc(m)); return x === tc(m) ? m : x; })(mode.replace(/_/g, ' ')))} → ${this._acT(a.id) ?? '—'}°` : tr("Off")}${p != null && p > 0 ? ` · ${Math.round(p)} W` : ''}</span></div>
          <div class="act"><b style="color:${rgb(tempRGB(t))}">${t != null ? Number(t).toFixed(1) + '°' : '—'}</b>${h != null ? `<span>${ic('mdi:water-percent')}${Math.round(h)}%</span>` : ''}</div>
          <button class="pow ${on ? 'on' : ''}" data-act="acpow" data-id="${a.id}">${ic('mdi:power')}</button>
        </div>${ctl}</div>`;
    }).join('');
    const rooms = ROOMS.filter(r => r.temp && this.s(r.temp)).map(r => {
      const t = this.n(r.temp), h = r.hum ? this.n(r.hum) : null;
      return `<button class="rtemp" data-act="more" data-id="${r.temp}"${r.hum ? ` data-id2="${r.hum}"` : ''} style="--c:${rgb(tempRGB(t))}">${ic(r.icon)}<span>${esc(r.name)}</span>${this._rgSVG(r.temp, t, 'var(--c)', 46, 20, FAHR ? 2 : 1)}<b>${t != null ? t.toFixed(1) + '°' : '—'}</b>${h != null ? `<em>${Math.round(h)}%</em>` : ''}</button>`;
    }).join('');
    return `<div class="ch">${ic('mdi:air-conditioner')}<h3>${tr("Climate")}</h3><span class="pill">${tr('{0} running', E.acs.filter(a => this.climOn(a.id)).length)}</span></div>
      <div class="rtemps">${rooms}</div>
      <div class="acs full">${rows}</div>`;
  }

  // Modes on the Home tab: on / off switches light up while on; scenes, scripts and buttons run with one tap
  _rModes() {
    const t = E.modes.filter(m => this.s(m[0])).map(([id, n, i, di]) => {
      const d = id.split('.')[0], st = this.s(id), run = ['scene', 'script', 'button', 'input_button'].includes(d), bad = BAD.includes(st.state);
      const act = d === 'scene' || d === 'script' ? 'run' : d === 'button' || d === 'input_button' ? 'press' : 'toggle', name = n || st.attributes.friendly_name || id;
      const icon = i || (SMART && nameIcon(id, name)) || st.attributes.icon || di; // its own icon, else one that suits its name, else Home Assistant's
      return `<button class="tile ${!run && this.on(id) ? 'on' : ''} ${bad ? 'na' : ''}" data-act="${act}" data-id="${id}" title="${esc(name)}">${ic(icon, icon === 'mdi:fan' && this.on(id) ? 'spin' : '')}<span>${esc(name)}</span></button>`;
    }).join('');
    // kiosk mode's own switch (admins only): on, Home Assistant's bars are hidden; off, they are back (panels/kiosk.js)
    const k = this._kioskTile(), ks = k && this.s(k);
    const kt = ks ? `<button class="tile ${this.on(k) ? 'on' : ''} ${BAD.includes(ks.state) ? 'na' : ''}" data-act="toggle" data-id="${k}" data-kiosk title="${esc(tr('Kiosk mode: on, Home Assistant’s bars are hidden'))}">${ic(this.on(k) ? 'mdi:fullscreen' : 'mdi:fullscreen-exit')}<span>${esc(tr('Kiosk mode'))}</span></button>` : '';
    return `<div class="ch">${ic('mdi:tune-variant')}<h3>${tr('Modes')}</h3></div><div class="tiles">${t}${kt}</div>`;
  }

  // The last 24 hours of a room's temperature or humidity, as a small line (src/minigraph.js). Read from Home Assistant's
  // statistics (5-minute means), or its history for a sensor that has none, when it is first drawn and every 10 minutes
  _rgLine(id, cur) {
    if (this._config?.room_graphs === false || !id) return null;
    const G = this._rg ||= {}, g = G[id], now = Date.now();
    if (!g || now - g.at > 6e5) { G[id] = { at: now, pts: g?.pts || [] }; (this._rgAsk ||= new Set()).add(id); this._rgT ||= setTimeout(() => this._rgLoad(), 0); }
    return dayLine(G[id].pts, now, cur);
  }
  async _rgLoad() {
    this._rgT = null; const ids = [...(this._rgAsk || [])], h = this._hass; this._rgAsk = null; if (!ids.length || !h?.callWS) return;
    const span = { start_time: new Date(Date.now() - DAY).toISOString(), end_time: new Date().toISOString() }, got = {};
    try { const r = await h.callWS({ type: 'recorder/statistics_during_period', ...span, statistic_ids: ids, period: '5minute', types: ['mean'] }); for (const id of ids) got[id] = fromStats(r?.[id]); } catch (e) { /* no statistics */ }
    const rest = ids.filter(id => !got[id]?.length);
    if (rest.length) try { const r = await h.callWS({ type: 'history/history_during_period', ...span, entity_ids: rest, minimal_response: true, no_attributes: true }); for (const id of rest) got[id] = fromHistory(r?.[id]); } catch (e) { /* no history: no graph */ }
    for (const id of ids) if (got[id]?.length) this._rg[id].pts = got[id];
    if (ids.some(id => got[id]?.length)) this._rerender('drawer', 'climate');
  }
  _rgSVG(id, cur, col, w, h, span) {
    const L = this._rgLine(id, cur); if (!L) return ''; const p = sparkPath(L, w, h, span);
    return `<svg class="rgl" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" style="--g:${col}"><path class="a" d="${p.area}"/><path class="l" d="${p.path}"/></svg>`;
  }
  // under a room's reading: the line, and the day's lowest and highest
  _rgTile(id, cur, col, fmt, span) {
    const L = this._rgLine(id, cur); if (!L) return '';
    return `${this._rgSVG(id, cur, col, 120, 30, span)}<em title="${esc(tr('Lowest and highest of the last 24 hours'))}"><bdi dir="ltr">${fmt(L.lo)} – ${fmt(L.hi)}</bdi> · <bdi>${esc(tr('24 h'))}</bdi></em>`;
  }
  _rDrawer() {
    const r = ROOM[this._sel]; if (!r) return '';
    if (this._naming === r.id && this._editing) return this._rRename(r);
    const t = r.temp ? this.n(r.temp) : null, h = r.hum ? this.n(r.hum) : null;
    const lights = (r.lights || []).filter(l => this.s(l)).map(l => {
      const st = this.s(l); const on = st.state === 'on';
      const simple = r.simpleLights?.includes(l);
      const br = on && st.attributes.brightness && !simple ? Math.round(st.attributes.brightness / 2.55) + '%' : on ? tr('On') : st.state === 'off' ? tr('Off') : st.state;
      const dim = l.startsWith('light.') && (st.attributes.supported_color_modes || []).some(m => m !== 'onoff');
      const pct = st.attributes.brightness ? Math.max(1, Math.round(st.attributes.brightness / 2.55)) : 100;
      const fx = r.lightFx?.[l];
      const icon = fx === 'strip' ? 'mdi:led-strip-variant' : fx === 'tv' ? 'mdi:television-ambient-light' : fx === 'spots' ? 'mdi:light-recessed' : fx === 'pendant' ? (on ? 'mdi:ceiling-light-multiple' : 'mdi:ceiling-light-multiple-outline') : on ? 'mdi:ceiling-light' : 'mdi:ceiling-light-outline';
      const lname = r.lightNames?.[l] || tcut(st.attributes.friendly_name || l, /^Shelly\s*/i);
      // a dimmable light that is on: its % shows once, on the row (the slider under it moves that number)
      const slid = !simple && dim && on;
      // the row, its icon, % and slider take the bulb's real colour
      const lc = lightCss(st), tint = lc ? ` tint" style="--lc:${lc}` : '';
      return [l, `<div class="lwrap ${on ? 'on' : ''}${tint}"><button class="lrow ${on ? 'on' : ''}${tint}" data-act="toggle" data-id="${l}">${ic(icon)}<span>${esc(lname)}</span><b${slid ? ` id="${this.sliderLabel(l, 'bright')}"` : ''}>${esc(br)}</b></button>
        ${simple ? '' : `${slid ? this.slider(l, 'bright', pct, lc || '#fbbf24', false) : ''}${on && (fx === 'strip' || r.colorLights?.includes(l)) ? this.colorRow(l) : ''}${on ? this.pickChip(l, 'effect', 'Effect', 'mdi:auto-fix') : ''}`}</div>`];
    });
    const motion = (r.motion || []).filter(m => this.s(m)).map(m => {
      const on = this.v(m) === 'on';
      return [m, `<div class="mrow ${on ? 'on' : ''}" data-act="more" data-id="${m}">${ic(on ? 'mdi:motion-sensor' : 'mdi:motion-sensor-off')}<span>${esc(r.motionNames?.[m] || tcut(this.s(m).attributes.friendly_name || m, /\s*occupancy\s*$/i))}</span><b data-ago="${this.s(m).last_changed}" data-pre="${on ? tr('Detected') : tr('Clear')}" data-short="1" title="${esc(ago(this.s(m).last_changed, this._loc()))}">${on ? tr('Detected') : tr('Clear')} · ${agoShort(this.s(m).last_changed, this._loc())}</b></div>`];
    });
    const ac = r.climate && this.s(r.climate) ? (() => {
      const st = this.s(r.climate); const on = this.climOn(r.climate);
      // compact row; tapping it reveals the full controls
      const open = this._acOpen === r.climate;
      return `<div class="dac ${on ? 'on' : ''} ${open ? 'open' : ''}" style="--c:${HVAC_COLOR[st.state] || '#60a5fa'}">
        <div class="dac-row" data-act="acexp" data-id="${r.climate}" role="button" aria-expanded="${open}">
          <div class="dac-l">${ic(on ? HVAC_ICON[st.state] || 'mdi:air-conditioner' : 'mdi:air-conditioner')}<b>${tr('AC')}</b><span class="${this._acPend?.[r.climate] ? 'pend' : ''}">${on ? esc(pretty(st.state)) + ' · ' + (this._acT(r.climate) ?? '—') + '°' : tr('Off')}</span></div>
          <div class="tgt sm"><button class="ibtn" data-act="actemp" data-id="${r.climate}" data-d="-1" aria-label="Lower temperature">${ic('mdi:minus')}</button>
            <button class="pow ${on ? 'on' : ''}" data-act="acpow" data-id="${r.climate}" aria-label="AC power">${ic('mdi:power')}</button>
            <button class="ibtn" data-act="actemp" data-id="${r.climate}" data-d="1" aria-label="Raise temperature">${ic('mdi:plus')}</button>
            ${ic(open ? 'mdi:chevron-up' : 'mdi:chevron-down', 'dac-chev')}</div></div>
        ${open ? this._acControls(r.climate) : ''}</div>`;
    })() : '';
    const extra = [];
    const entry = [
      ...(r.locks || []).filter(l => this.s(l)).map(l => {
        const s = this.v(l); const locked = s === 'locked';
        const nm = r.names?.[l] || E.locks.find(x => x.id === l)?.name || tc(this.s(l).attributes.friendly_name);
        return [l, `<button class="lrow lockrow ${locked ? 'good' : 'bad'}" data-act="lock" data-id="${l}" style="position:relative">${ic(locked ? 'mdi:lock' : s === 'unlocked' ? 'mdi:lock-open-variant' : 'mdi:lock-clock')}<span>${esc(nm)}</span><b>${locked ? tr('Locked · tap to unlock') : tr('{0} · tap to lock', esc(tr(pretty(s))))}</b></button>`];
      }),
      ...(r.doors || []).filter(d => this.s(d)).map(d => {
        const o = this.v(d) === 'on'; const info = DOOR_INFO[d] || { name: r.names?.[d] || tc(this.s(d)?.attributes.friendly_name || 'Door') };
        const long = info.timeout && this.v(info.timeout) === 'on';
        return [d, `<div class="mrow ${o ? 'open' : ''}" data-act="more" data-id="${d}"${info.timeout ? ` data-id2="${info.timeout}"` : ''}>${ic(o ? 'mdi:door-open' : 'mdi:door-closed')}<span>${esc(info.name)}</span><b>${o ? (long ? tr('Open too long') : tr('Open')) : tr('Closed')}</b></div>`];
      }),
    ];
    const apList = this._apList(r), hasRow = id => apList.some(a => a.f && isGadget(a.f) && a.main === id); // (a fan or a speaker of its own piece has its row under Appliances)
    const fanRow = id => apList.some(a => a.f && a.rn === id && ['extractor', 'ventilation', 'pedestal', 'wallfan'].includes(a.kind)); // (…and so has the plug or relay that switches a fan: its row has the button too)
    const plugs = (r.plugs || []).filter(p => this.s(p.id) && !fanRow(p.id)).map(p => {
      const on = this.on(p.id); const w = this.n(p.power); const drawing = on && (w ?? 0) > 1.5, chg = drawing && plugCharger(p);
      const val = !on ? tr('Off') : chg ? tr('Charging · {0} W', w.toFixed(1)) : drawing ? tr('On · {0} W', w < 10 ? w.toFixed(1) : Math.round(w)) : p.power ? tr('On · idle') : tr('On');
      return [p.id, `<button class="lrow ${on ? 'on cool' : ''}" data-act="toggle" data-id="${p.id}"${p.power ? ` data-id2="${p.power}"` : ''}>${ic(chg ? 'mdi:battery-charging' : plugIcon(this, p), on && SMART && nameIcon(p.id, p.name) === 'mdi:fan' ? 'spin' : '')}<span>${esc(p.name)}</span><b>${val}</b></button>`];
    });
    // on / off sensors say someone is there, not how many (people.js)
    const ppl = peopleIn(r.count, this._hass.states, [r.name, r.area, this._hass.areas?.[r.area]?.name, r.id]);
    if (ppl) extra.push([r.count[0], `<div class="mrow ${ppl.n ? 'on' : ''}" data-act="more" data-id="${r.count[0]}">${ic('mdi:account-multiple')}<span>${tr('People Detected')}</span><b>${ppl.exact ? ppl.n : tr(ppl.n ? 'Detected' : 'None')}</b></div>`]);
    const devs = [];
    if (r.fan && this.s(r.fan) && !hasRow(r.fan)) devs.push([r.fan, `<button class="lrow ${this.on(r.fan) ? 'on cool' : ''}" data-act="toggle" data-id="${r.fan}">${ic('mdi:fan', this.on(r.fan) ? 'spin' : '')}<span>${esc(r.names?.[r.fan] || tc(this.s(r.fan).attributes.friendly_name || 'Fan'))}</span><b>${this.on(r.fan) ? tr('On') : tr('Off')}</b></button>`]);
    if (r.media && this.s(r.media) && !hasRow(r.media)) devs.push([r.media, `<div class="mrow ${this.v(r.media) === 'playing' ? 'on' : ''}" data-act="more" data-id="${r.media}">${ic('mdi:television-play')}<span>${esc(tc(this.s(r.media).attributes.app_name || this.s(r.media).attributes.friendly_name || 'TV'))}</span><b>${esc(tr(pretty(this.v(r.media))))}</b></div>`]);
    // Clean this room: a robot vacuum that can clean by area (vacroom.js), sent with a second tap
    const vacs = roomVacuums(this._hass.states, this._hass.entities, this._hass.devices, r, a => ROOMS.find(x => a && x.area === a)?.level ?? null);
    for (const id of vacs) { const key = `${r.id}|${id}`, sure = this._vacAsk === key; devs.push([`clean:${id}`, `<button class="lrow${sure ? ' on' : ''}" data-act="vacroom" data-id="${id}" data-room="${r.id}">${ic('mdi:robot-vacuum')}<span>${esc(vacs.length > 1 ? tr('Clean this room · {0}', tc(this.s(id).attributes.friendly_name || id)) : tr('Clean this room'))}</span><b>${esc(tr(sure ? 'Tap again' : pretty(this.v(id))))}</b></button>`]); }
    // furniture with entities: the piece tapped in 3D comes first, highlighted
    // (an entity that already has its own row above — a light, a door, the TV… — is not repeated under Furniture / Other)
    const shown = new Set([...(r.lights || []), ...(r.locks || []), ...(r.doors || []), ...(r.motion || []), ...(r.plugs || []).map(p => p.id), r.climate, r.fan, r.media, r.temp, r.hum, ...r.count].filter(Boolean));
    // the appliances: a row each, that opens its card (panels/device.js); its entities are not repeated under Furniture
    const apIds = new Set(apList.map(a => a.f?.idx)), aps = apList.map(a => [a.main, this._apRow(a)]);
    const pieces = FURN.filter(f => f.room === r.id && f.entities?.length && !apIds.has(f.idx));
    const focus = pieces.find(f => f.idx === this._fsel);
    const carVal = (f, id) => (f.type === 'car' ? (this.carParked(id, f.parked_state) ? { val: tr('Parked'), on: true, icon: 'mdi:car' } : { val: tr('Away'), icon: 'mdi:car-off' }) : {});
    const piece = (f, ids, cls = '') => `<div class="fgrp ${cls}"><div class="fhd">${ic(furnIcon(f))}<span>${esc(furnName(f))}</span></div>${ids.map(id => this._entRow(id, { name: r.names?.[id], ...carVal(f, id) })).join('')}</div>`;
    const furn = pieces.filter(f => f !== focus).map(f => [f, f.entities.filter(id => !shown.has(id))]).filter(([, ids]) => ids.length).map(([f, ids]) => [null, piece(f, ids)]); // a piece's group keeps its place
    const inFurn = new Set([...pieces, ...apList.map(a => a.f).filter(Boolean)].flatMap(f => f.entities));
    // the rest: sensors (people counts, illuminance, power…) go with the room's other sensors, everything else under Other
    const rest = (r.entities || []).filter(e => !shown.has(e.id) && !inFurn.has(e.id)), isSensor = e => /^(binary_)?sensor\./.test(e.id);
    const row = e => [e.id, this._entRow(e.id, { ...e, name: e.name || r.names?.[e.id] })];
    const sensors = rest.filter(isSensor).map(row), other = rest.filter(e => !isSensor(e)).map(row);
    // a long list shows its first rows and a "Show more" button
    const fold = (key, rows) => {
      if (rows.length <= 6 || this._dOpen?.has(r.id + key)) return rows.join('') + (rows.length > 6 ? `<button class="dfold" data-act="dfold" data-k="${r.id + key}">${ic('mdi:chevron-up')}${tr('Show less')}</button>` : '');
      return rows.slice(0, 5).join('') + `<button class="dfold" data-act="dfold" data-k="${r.id + key}">${ic('mdi:chevron-down')}${tr('Show {0} more', rows.length - 5)}</button>`;
    };
    // each section's rows ([entity id, html]) in the room's order (Reorder in edit mode: `order`); Reorder shows each row
    // with ▲ ▼ and keeps the ids it shows, section by section, for the buttons (ordmv in card.js)
    const O = this._pendOrder?.[r.id] || r.order || [], ordering = this._ordering === r.id && this._editing;
    const sorted = pairs => (O.length ? pairs.map((p, i) => [p, p[0] ? O.indexOf(p[0]) : -1, i]).sort((a, b) => (a[1] < 0) - (b[1] < 0) || a[1] - b[1] || a[2] - b[2]).map(x => x[0]) : pairs);
    if (ordering) this._ordSecs = {};
    if (ordering) this._apOrd = Object.fromEntries(apList.map(a => [a.main, a]));
    const ordIcon = id => { if (this._apOrd?.[id]) return this._apOrd[id].icon; const st = this.s(id), d = id.split('.')[0]; return id === r.count[0] ? 'mdi:account-multiple' : d === 'lock' ? 'mdi:lock' : (r.doors || []).includes(id) ? 'mdi:door' : st?.attributes?.icon || domIcon(d, st?.state, st?.attributes || {}); };
    const ordRow = (id, i, n, key) => `<div class="mrow ordrow" data-ordk="${key}" data-ordid="${esc(id)}">${n < 2 ? '' : `<b class="ordg" data-act="ordgrip" title="${tr('Drag to reorder')}" aria-label="${tr('Drag to reorder')}">${ic('mdi:drag')}</b>`}${ic(ordIcon(id))}<span>${esc(this._ordName(r, id))}</span>${n < 2 ? '' : `<span class="ordb">`
      + `<button class="ibtn" data-act="ordmv" data-k="${key}" data-id="${id}" data-d="-1" ${i ? '' : 'disabled'} title="${tr('Move up')}" aria-label="${tr('Move up')}">${ic('mdi:chevron-up')}</button>`
      + `<button class="ibtn" data-act="ordmv" data-k="${key}" data-id="${id}" data-d="1" ${i < n - 1 ? '' : 'disabled'} title="${tr('Move down')}" aria-label="${tr('Move down')}">${ic('mdi:chevron-down')}</button></span>`}</div>`;
    const sec = (title, key, pairs) => {
      if (!pairs.length) return '';
      const list = sorted(pairs);
      if (!ordering) return `<div class="dsec">${tr(title)}</div>${fold(key, list.map(p => p[1]))}`;
      const ids = list.map(p => p[0]).filter(Boolean); if (!ids.length) return ''; this._ordSecs[key] = ids;
      return `<div class="dsec">${tr(title)}</div>${ids.map((id, i) => ordRow(id, i, ids.length, key)).join('')}`;
    };
    const empty = !lights.length && !motion.length && !ac && !extra.length && !devs.length && t == null && !entry.length && !plugs.length && !pieces.length && !other.length && !sensors.length && !aps.length;
    return `<div class="dh">${ic(r.icon)}<h3>${esc(r.name)}</h3>${this._hass?.user?.is_admin && this._editing ? `<button class="ibtn edit-only ${ordering ? 'on' : ''}" data-act="reorder" title="${tr(ordering ? 'Save the order' : 'Reorder')}" aria-label="${tr(ordering ? 'Save the order' : 'Reorder')}">${ic(ordering ? 'mdi:check' : 'mdi:swap-vertical')}</button>` : ''}${this._hass?.user?.is_admin && this._editing && !ordering && this._roomRnIds(r).length ? `<button class="ibtn edit-only" data-act="names" title="${tr('Rename devices')}" aria-label="${tr('Rename devices')}">${ic('mdi:pencil-outline')}</button>` : ''}<button class="ibtn" data-act="close">${ic('mdi:close')}</button></div>
      ${ordering ? `<div class="ordhint">${ic("mdi:information-outline")}<span>${tr('Drag rows by their grip or use the arrows, then tap ✓ to save the order.')}</span></div>` : ''}
      ${focus && !ordering ? piece(focus, focus.entities, 'focus') : ''}
      ${!ordering && (t != null || h != null) ? `<div class="dstats">
        ${t != null ? `<div data-act="more" data-id="${r.temp}"><b style="color:${rgb(tempRGB(t))}">${t.toFixed(1)}°</b><span>${tr('Temperature')}</span>${this._rgTile(r.temp, t, rgb(tempRGB(t)), v => `${v.toFixed(1)}°`, FAHR ? 2 : 1)}</div>` : ''}
        ${h != null ? `<div data-act="more" data-id="${r.hum}"><b class="blue">${Math.round(h)}%</b><span>${tr('Humidity')}</span>${this._rgTile(r.hum, h, 'var(--blue)', v => `${Math.round(v)}%`, 5)}</div>` : ''}
      </div>` : ''}
      ${ordering ? '' : ac}
      ${!ordering && lights.length > 1 && this._allLightsOn(r) ? this._allLightsHead(r) + fold('l', sorted(lights).map(p => p[1])) : sec('Lights', 'l', lights)}
      ${sec(r.locks?.length ? tr("Entrance") : tr("Doors"), 'd', entry)}
      ${sec('Appliances', 'a', aps)}
      ${sec('Plugs', 'p', plugs)}
      ${sec('Furniture', 'f', furn)}
      ${sec('Devices', 'v', devs)}
      ${sec('Sensors', 's', [...motion, ...extra, ...sensors])}
      ${sec('Other', 'o', other)}
      ${empty && !ordering ? `<div class="empty">${ic('mdi:information-outline')} ${tr('No devices mapped to this room yet. Link it to an area, or add entities in the card editor (Rooms → Devices).')}</div>` : ''}`;
  }

  // The All on / All off switch is an option (`lights_switch: true`); a room can hide it (its own `lights_switch: false`, or
  // its id in `lights_switch_hide` for a room found from an area). While the dashboard is edited, an admin sees it in every
  // room with 2+ lights, with an eye to hide or show it there.
  _allLightsHidden(r) { return !r.allLights || (Array.isArray(this._config?.lights_switch_hide) && this._config.lights_switch_hide.includes(r.id)); }
  _allLightsEdit() { return !!(this._editing && this._hass?.user?.is_admin); }
  _allLightsOn(r) { return this._config?.lights_switch === true && (this._allLightsEdit() || !this._allLightsHidden(r)); }
  // the Lights heading with one switch for the whole room: any light on → all off, else all on
  _allLightsHead(r) {
    const ids = (r.lights || []).filter(l => this.s(l) && !['unavailable', 'unknown'].includes(this.v(l))), on = ids.some(l => this.v(l) === 'on');
    const hid = this._allLightsHidden(r), eye = this._allLightsEdit()
      ? `<button class="ibtn edit-only dalleye" data-act="rlhide" data-room="${esc(r.id)}" title="${tr(hid ? 'Show the All on / All off button in this room' : 'Hide the All on / All off button in this room')}" aria-label="${tr(hid ? 'Show the All on / All off button in this room' : 'Hide the All on / All off button in this room')}">${ic(hid ? 'mdi:eye-off-outline' : 'mdi:eye-outline')}</button>` : '';
    return `<div class="dallh${hid ? ' hid' : ''}"><div class="dsec">${tr('Lights')}</div>${eye}<button class="dall ${on ? 'on' : ''}" data-act="roomlights" data-room="${esc(r.id)}" data-on="${on ? 1 : 0}" aria-label="${esc(tr(on ? 'Turn all off' : 'Turn all on'))}">${ic(on ? 'mdi:lightbulb-group-off-outline' : 'mdi:lightbulb-group-outline')}<span>${tr(on ? 'All off' : 'All on')}</span></button></div>`;
  }
  // edit mode, the eye by the switch: hide it in this room, or show it again (in the room's config, else in lights_switch_hide)
  async _allLightsToggle(id) {
    const r = ROOM[id]; if (!r) return;
    const cfg = JSON.parse(JSON.stringify(this._config || {})), rc = r.ci != null ? cfg.house?.rooms?.[r.ci] : null, hid = this._allLightsHidden(r);
    let list = Array.isArray(cfg.lights_switch_hide) ? cfg.lights_switch_hide.filter(x => x !== id) : [];
    if (rc) { if (hid) delete rc.lights_switch; else rc.lights_switch = false; }
    else if (!hid) list.push(id);
    if (list.length) cfg.lights_switch_hide = list; else delete cfg.lights_switch_hide;
    this._reselect = id; // open the room again after the card is rebuilt
    if (await this._applyConfig(cfg)) { this.haptic('success'); this._toast(tr(hid ? 'All on / All off shows in this room' : 'All on / All off hidden in this room')); } else this._reselect = null;
  }
  // the name a row shows while reordering (the room's own name for it first)
  _ordName(r, id) {
    if (id === r.count[0]) return tr('People Detected');
    if (this._apOrd?.[id]) return this._apOrd[id].name; // an appliance's row stands for the whole device
    return r.names?.[id] || (r.plugs || []).find(p => p.id === id)?.name || DOOR_INFO[id]?.name || E.locks.find(x => x.id === id)?.name || tc(this.s(id)?.attributes.friendly_name || id);
  }
  // a row moved one place up or down in its section (▲ ▼ while reordering): kept until ✓, then saved by _saveOrder
  _ordMove(id, k, d) {
    const r = ROOM[this._sel], S = this._ordSecs || {}, ids = S[k]; if (!r || !ids) return;
    const i = ids.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    (this._pendOrder ||= {})[r.id] = Object.values(S).flat(); this._rerender('drawer');
  }
  // Reorder: drag a row by its grip within its section (or use ▲ ▼); kept until ✓ like the arrows. Followed on the window, as
  // the Home Lab rows are (moving the row in the page would drop a pointer capture on its grip); the popup is not redrawn meanwhile.
  _ordDragSetup(R) {
    R.addEventListener('pointerdown', e => {
      const g = e.target.closest?.('[data-act="ordgrip"]'); if (!g || !this._editing || e.button > 0) return;
      const row = g.closest('.ordrow'), box = row?.parentElement, k = row?.dataset.ordk; if (!box || !k) return;
      e.preventDefault(); e.stopPropagation();
      const rows = () => [...box.querySelectorAll(`.ordrow[data-ordk="${k}"]`)], ids = () => rows().map(r => r.dataset.ordid), start = ids().join();
      this._ordDrag = true; row.classList.add('drag'); this.haptic('medium');
      const pid = e.pointerId;
      const move = ev => {
        if (ev.pointerId !== pid) return; ev.preventDefault();
        const others = rows().filter(r => r !== row);
        const over = others.find(r => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; });
        const ref = over || others[others.length - 1]?.nextElementSibling || null; // past the section's last row: after it
        if (ref !== row && row.nextElementSibling !== ref) { box.insertBefore(row, ref); this.haptic('selection'); }
      };
      const end = ev => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
        row.classList.remove('drag'); this._ordDrag = false;
        const r = ROOM[this._sel], S = this._ordSecs || {};
        if (r && S[k] && ids().join() !== start) { S[k] = ids(); (this._pendOrder ||= {})[r.id] = Object.values(S).flat(); }
        this._rerender('drawer'); // the arrows' on / off follow the new places
      };
      window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    });
  }
  // the order saved: in the room's own config (`order`), or for a room found from an area in the card's `room_order`
  async _saveOrder(r) {
    const list = this._pendOrder?.[r?.id]; this._pendOrder = null;
    if (!r || !list) return;
    const cfg = JSON.parse(JSON.stringify(this._config || {})), rc = r.ci != null ? cfg.house?.rooms?.[r.ci] : null;
    if (rc) rc.order = list;
    else { cfg.room_order = cfg.room_order && typeof cfg.room_order === 'object' && !Array.isArray(cfg.room_order) ? cfg.room_order : {}; cfg.room_order[r.id] = list; }
    if (JSON.stringify(cfg) === JSON.stringify(this._config)) return;
    this._reselect = r.id; // open the room again after the card is rebuilt
    if (await this._applyConfig(cfg)) { this.haptic('success'); this._toast(tr('Order saved')); } else this._reselect = null;
  }

  // One row for any entity: lights, switches, fans, covers… toggle; scripts / scenes run; buttons press; locks lock with a
  // second tap to confirm; everything else shows its state and opens more-info. Long press always opens more-info.
  _entRow(id, o = {}) {
    const st = this.s(id);
    if (!st) return `<div class="mrow na">${ic('mdi:help-circle-outline')}<span>${esc(o.name || id)}</span><b>${tr('Not found')}</b></div>`;
    const d = id.split('.')[0], a = st.attributes, v = st.state, bad = BAD.includes(v);
    const name = esc(o.name || tc(a.friendly_name || id));
    const icon = o.icon || (SMART && !(a.device_class && DC_ICON[a.device_class]) && NAMED_DOMAINS.includes(d) && nameIcon(id, o.name || a.friendly_name)) || a.icon || domIcon(d, v, a);
    if (o.val != null) return `<div class="mrow ${o.on ? 'on' : ''}" data-act="more" data-id="${id}">${ic(icon)}<span>${name}</span><b>${esc(o.val)}</b></div>`;
    if (bad) return `<div class="mrow na" data-act="more" data-id="${id}">${ic(icon)}<span>${name}</span><b>${esc(pretty(v))}</b></div>`;
    if ((d === 'cover' || d === 'valve') && (a.supported_features & 4 || a.supported_features & 8)) return this._posRow(id, d, a, v, name, icon);
    if (TOGGLE_DOMAINS.includes(d)) {
      const on = ['on', 'open', 'opening'].includes(v);
      const val = d === 'light' && on && a.brightness ? Math.round(a.brightness / 2.55) + '%' : d === 'cover' || d === 'valve' ? tr(pretty(v)) : on ? tr('On') : tr('Off');
      const lc = d === 'light' && lightCss(st); // a light in its real colour
      return `<button class="lrow ${on ? 'on' : ''} ${d === 'light' ? '' : 'cool'}${lc ? ` tint" style="--lc:${lc}` : ''}" data-act="toggle" data-id="${id}">${ic(icon, (d === 'fan' || icon === 'mdi:fan') && on ? 'spin' : '')}<span>${name}</span><b>${esc(val)}</b></button>`;
    }
    if (d === 'lock') {
      const locked = v === 'locked';
      return `<button class="lrow lockrow ${locked ? 'good' : 'bad'}" data-act="lock" data-id="${id}" style="position:relative">${ic(locked ? 'mdi:lock' : 'mdi:lock-open-variant')}<span>${name}</span><b>${locked ? tr('Locked') : esc(tr(pretty(v)))}</b></button>`;
    }
    if (d === 'script' || d === 'scene') return `<button class="lrow ${v === 'on' ? 'on cool' : ''}" data-act="run" data-id="${id}">${ic(icon)}<span>${name}</span><b>${tr(d === 'scene' ? tr("Activate") : v === 'on' ? tr("Running") : tr("Run"))}</b></button>`;
    if (d === 'button' || d === 'input_button') return `<button class="lrow" data-act="press" data-id="${id}">${ic(icon)}<span>${name}</span><b>${tr('Press')}</b></button>`;
    let val;
    if (d === 'binary_sensor') val = tr(BIN_LABEL[a.device_class]?.[v === 'on' ? 0 : 1] || (v === 'on' ? 'On' : tr("Off")));
    else if (!isNaN(parseFloat(v)) && isFinite(v)) { const x = parseFloat(v); val = `${Math.abs(x) >= 100 ? Math.round(x) : Math.round(x * 10) / 10}${a.unit_of_measurement ? ' ' + a.unit_of_measurement : ''}`; }
    else val = tr(pretty(v));
    const active = this.on(id) || (d === 'climate' && this.climOn(id));
    return `<div class="mrow ${active ? 'on' : ''}" data-act="more" data-id="${id}">${ic(icon)}<span>${name}</span><b>${bidi(esc(val))}</b></div>`; // "12.5 L/min" stays in its order in Arabic
  }
  // a cover (curtains, blinds, shutters) or valve that can be set to a position or stopped: its row opens / closes it with
  // a tap, a slider under it sets how far open it is (0 closed … 100 open), and a stop button halts it where it is
  _posRow(id, d, a, v, name, icon) {
    const canPos = !!(a.supported_features & 4), canStop = !!(a.supported_features & 8);
    const pos = a.current_position != null ? Math.max(0, Math.min(100, Math.round(Number(a.current_position)))) : null;
    const on = ['open', 'opening'].includes(v), moving = ['opening', 'closing'].includes(v);
    // the % shows on the row (the slider moves it); moving: "Opening" / "Closing" stays next to it
    const val = pos != null && canPos ? (moving ? `${esc(tr(pretty(v)))} · ` : '') + `<span id="${this.sliderLabel(id, 'pos')}">${pos}%</span>` : esc(tr(pretty(v)));
    const stop = canStop ? `<button class="ibtn posstop ${moving ? 'on' : ''}" data-act="posstop" data-id="${id}" title="${tr('Stop')}" aria-label="${tr('Stop')}">${ic('mdi:stop')}</button>` : '';
    return `<div class="lwrap posw ${on ? 'on' : ''}"><button class="lrow ${on ? 'on' : ''} cool" data-act="toggle" data-id="${id}">${ic(icon)}<span>${name}</span><b>${val}</b></button>
      ${canPos ? this.slider(id, 'pos', pos ?? (v === 'closed' ? 0 : 100), '#2dd4bf', false, stop) : stop ? `<div class="slrow posonly">${stop}</div>` : ''}</div>`;
  }
}
