// Sweet Home — Energy and Energy History.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, tc, esc, ic, clamp, skl, skPill, pretty, fmtW, bidi } from '../core.js';
import { pickGrid, stepMonth, pickMonths, pickYears } from '../daterange.js';
import { firstWeekday } from '../calendar.js';
import { energySources, sumSeries, spkHideRead, spkHideWrite } from '../energysrc.js';
import { devGet, devSet } from '../myview.js';

export class EnergyPanels {
  // Power sheet: from the header "… now" chip, instead of HA's more-info of the grid sensor
  // (long press still opens that; double tap = solar). Live split, today's chart (same as the Energy tab), top devices.
  _powerHTML(head) {
    const g = this.n(E.energy.grid) ?? 0, sol = this._solW() ?? 0, home = Math.max(0, g + sol), exp = g < 0, sun = this._hasSolar();
    const selfUse = home > 0 ? Math.round(Math.min(sol, home) / home * 100) : 0;
    const cons = this._eConsumers().map(([id, n, i]) => [n, i, this.n(id), id]).filter(c => c[2] != null && c[2] >= 6).sort((a, b) => b[2] - a[2]).slice(0, 6);
    const max = Math.max(1, ...cons.map(c => c[2]));
    const big = (id, icon, label, w, col, sub) => `<div class="pwb" data-act="more" data-id="${id}" style="--c:${col}">${ic(icon)}<span>${label}</span><b>${fmtW(w)}</b><small>${sub}</small></div>`;
    return head('mdi:flash', tr("Power Now"), exp ? `Sending ${fmtW(-g).replace(/<\/?small>/g, ' ').replace(/<[^>]+>/g, '').trim()} to the grid` : sol > 1 ? `Solar covers ${selfUse}% of the home` : tr("All from the grid"))
      + `<div class="pwbig${sun ? '' : ' two'}">
          ${big(E.energy.current, 'mdi:home-lightning-bolt', 'Home', home, '#e7ecf6', this.ok(E.energy.current) ? this.f(E.energy.current, 1) : 'using now')}
          ${sun ? big(this._solId() || E.energy.solar, 'mdi:solar-panel-large', 'Solar', sol, '#fbbf24', sol > 1 ? 'producing' : 'idle') : ''}
          ${big(E.energy.grid, 'mdi:transmission-tower', exp ? tr("To Grid") : tr("From Grid"), Math.abs(g), exp ? '#34d399' : '#60a5fa', exp ? 'exporting' : 'importing')}
        </div>
        ${home > 0 && sun ? `<div class="pwmix"><i style="width:${selfUse}%;background:#fbbf24"></i><i style="width:${100 - selfUse}%;background:#60a5fa"></i></div>
          <div class="pwmixl"><span><i style="background:#fbbf24"></i>${tr("Solar")} ${selfUse}%</span><span><i style="background:#60a5fa"></i>${tr("Grid")} ${100 - selfUse}%</span></div>` : ''}
        <div class="dsec">${tr("Today")}</div>
        <div class="spark pwspark" id="spark2">${this._sparkSVG()}</div>
        ${this._eCardKpis()}
        ${cons.length ? `<div class="dsec">${tr("Using Power Now")}</div><div class="cons">${cons.map(([n, i, w, id]) => `<div class="crow" data-act="more" data-id="${id}">${ic(i)}<span>${esc(n)}</span><div class="bar"><i style="width:${(w / max * 100).toFixed(1)}%"></i></div><b>${fmtW(w)}</b></div>`).join('')}</div>` : ''}
        <button class="pwgo" data-act="tab" data-tab="energy" data-to="energy">${ic('mdi:lightning-bolt')}${tr("Open Energy Tab")}${ic('mdi:chevron-right')}</button>`;
  }
  _rEnergy() {
    const g = this.n(E.energy.grid) ?? 0, s = this._solW() ?? 0;
    const home = Math.max(0, g + s);
    const exporting = g < 0;
    const spd = w => w <= 1 ? 0 : clamp(Math.round(4 - Math.log10(w)), 1, 4); // smaller = faster
    const flowS = exporting ? home : s;
    const cons = this._eConsumers().map(([id, n, i]) => [n, i, this.n(id), id]).filter(c => c[2] != null && c[2] >= 6).sort((a, b) => b[2] - a[2]); // HA energy devices (no car); under 6 W hidden
    const max = Math.max(1, ...cons.map(c => c[2]));
    // top 3 devices drawing power right now, branching off the Home node
    // no solar: Grid → Home only, moved up into the Solar bubble's place (OY)
    const sun = this._hasSolar(), OY = sun ? 0 : 96, top = cons.slice(0, 3), FH = (top.length ? 292 : 170) - OY;
    const DX = [246, 150, 54];
    const devPaths = top.map((c, k) => `<path class="fl act dev s${spd(c[2])}" d="${k === 0 ? 'M246 186 L246 212' : `M246 186 C246 200, ${DX[k]} 196, ${DX[k]} 212`}"/>`).join('');
    // a bubble glows while power flows through it (Solar producing, Grid importing or exporting, Home and devices using)
    const on = w => (Math.abs(w) > 5 ? 'on' : '');
    const devNodes = top.map(([n, i, w, id], k) => `<div class="node n-dev ${on(w)}" style="left:${(DX[k] / 300 * 100).toFixed(2)}%" data-act="more" data-id="${id}">${ic(i)}<b>${fmtW(w)}</b><span>${esc(n)}</span></div>`).join('');
    return `<div class="ch">${ic('mdi:solar-power-variant')}<h3>${tr("Energy")}</h3><span class="pill" style="--c:${exporting ? '#34d399' : '#fbbf24'}">${exporting ? tr("Exporting") : tr("Importing")}</span></div>
      <div class="flow${sun ? '' : ' nosun'}" style="height:${FH}px">
        <svg viewBox="0 0 300 ${FH}" class="flowsvg"><g transform="translate(0 ${-OY})">
          <defs>
            <linearGradient id="gS" x1="0" x2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f472b6"/></linearGradient>
          </defs>
          ${sun ? `<path class="fl ${flowS > 1 ? 'act s' + spd(flowS) : ''} sun" d="M176 22 C222 22, 246 48, 246 94"/>` : ''}
          <path class="fl ${!exporting && g > 1 ? 'act s' + spd(g) : ''} grid" d="M82 120 L218 120"/>
          ${sun ? `<path class="fl ${exporting ? 'act s' + spd(-g) : ''} exp" d="M124 22 C78 22, 54 48, 54 94"/>` : ''}
          ${devPaths}
        </g></svg>
        ${sun ? `<div class="node n-sun ${on(s)}" ${this._solId() ? `data-act="more" data-id="${this._solId()}"` : ''}>${ic('mdi:solar-panel-large')}<b>${fmtW(s)}</b><span>${tr("Solar")}</span></div>` : ''}
        <div class="node n-grid ${exporting ? 'exp' : ''} ${on(g)}" ${this.s(E.energy.grid) ? `data-act="more" data-id="${E.energy.grid}"` : ''}>${ic('mdi:transmission-tower')}<b>${fmtW(Math.abs(g))}</b><span>${exporting ? tr("To Grid") : tr("From Grid")}</span></div>
        <div class="node n-home ${on(home)}" ${this.s(E.energy.current) ? `data-act="more" data-id="${E.energy.current}"` : ''}>${ic('mdi:home-lightning-bolt')}<b>${fmtW(home)}</b><span>${tr("Home")}${E.energy.current ? ` · ${this.f(E.energy.current, 1)}` : ''}</span></div>
        ${devNodes}
      </div>
      <div class="spark" id="spark">${this._sparkSVG()}</div>
      ${this._eCardKpis()}
      ${this.s(E.forecast.today) ? `<div class="fc" data-act="more" data-id="${E.forecast.today}" data-id2="${E.forecast.tomorrow}">${ic('mdi:weather-sunny-alert')}
        <div><span>${tr("Solar Forecast")}</span><b>${tr("Today")} ${this.f(E.forecast.today, 1)} · ${tr('Tomorrow')} ${this.f(E.forecast.tomorrow, 1)}</b>
        <em>${this.ok(E.forecast.remaining) ? `${tr('{0} still to come today', this.f(E.forecast.remaining, 1))}` : ''}${this.ok(E.forecast.peak) ? ` · ${tr('peak at {0}', '')}${new Date(this.v(E.forecast.peak)).toLocaleTimeString(this._hass?.locale?.language || 'en', { hour: '2-digit', minute: '2-digit' })}` : ''}</em></div></div>` : ''}
      <div class="cons">${cons.map(([n, i, w, id]) => `<div class="crow" data-act="more" data-id="${id}">${ic(i)}<span>${esc(n)}</span><div class="bar"><i style="width:${(w / max * 100).toFixed(1)}%"></i></div><b>${fmtW(w)}</b></div>`).join('')}
        ${E.energy.extra.filter(x => this.s(x.id)).map(x => `<div class="crow" data-act="more" data-id="${x.id}">${ic(x.icon)}<span>${esc(x.name)}</span><div class="bar"><i style="width:0"></i></div><b>${this.f(x.id, 2)}</b></div>`).join('')}
      </div>`;
  }
  _afterEnergy() {}

  /* ---------- System-tab "Needs Attention" card ---------- */
  // Energy History → Custom: the range picker sheet (daterange.js), like Home Assistant's Energy one: the month with the
  // range drawn across it (Day / Week / Month / Year above the chart are the quick ranges) (‹ › months, the calendar button: this month), Cancel / Select.
  // `_ehPick`: { s, e } being picked and the month shown (m); nothing changes until Select.
  _ehPickSheet(head) {
    const P = this._ehPick, loc = this._hass?.locale, lang = loc?.language || 'en', first = firstWeekday(loc);
    const d0 = new Date(), today = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const pd = v => { const [a, b, c] = v.split('-').map(Number); return new Date(a, b - 1, c); };
    const fd = v => pd(v).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
    const sub = P.s ? (P.e && P.e !== P.s ? `${fd(P.s)} – ${fd(P.e)}` : fd(P.s)) : tr('Tap the first day, then the last');
    const mon = pd(P.m), v = P.v || 'days', Y = d0.getFullYear();
    let title, body, nextOff, prevOff = false;
    if (v === 'months') {
      // the year's months (tap one: its days)
      title = String(P.y); nextOff = P.y >= Y;
      body = `<div class="drpgrid">${pickMonths(P.y, P, today, P.m).map(x => `<button class="drpc${x.cur ? ' pk' : ''}${x.sel ? ' rg' : ''}" data-act="ehpickm" data-d="${x.d}"${x.future ? ' disabled' : ''}${x.cur ? ' aria-pressed="true"' : ''}>${esc(pd(x.d).toLocaleDateString(lang, { month: 'short' }))}</button>`).join('')}</div>`;
    } else if (v === 'years') {
      // a page of 12 years (tap one: its months)
      const L = pickYears(P.y, P, Y);
      title = `${L[0].y} – ${L[11].y}`; nextOff = L[11].y >= Y; prevOff = L[0].y <= 1970;
      body = `<div class="drpgrid">${L.map(x => `<button class="drpc${x.cur ? ' pk' : ''}${x.sel ? ' rg' : ''}" data-act="ehpicky" data-d="${x.y}"${x.future ? ' disabled' : ''}${x.cur ? ' aria-pressed="true"' : ''}>${x.y}</button>`).join('')}</div>`;
    } else {
      const W = pickGrid(P.m, P, today, first);
      const wd = W[0].map(x => `<span>${esc(pd(x.d).toLocaleDateString(lang, { weekday: 'narrow' }))}</span>`).join('');
      const label = x => pd(x.d).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const cells = W.map(w => `<div class="drpwk">${w.map(x => `<button class="drpd ${x.cls}${x.out ? ' out' : ''}${x.today ? ' today' : ''}" data-act="ehday" data-d="${x.d}" aria-label="${esc(label(x))}"${x.cls ? ' aria-pressed="true"' : ''}${x.future ? ' disabled' : ''}><span>${x.n}</span></button>`).join('')}</div>`).join('');
      title = mon.toLocaleDateString(lang, { month: 'long', year: 'numeric' }); nextOff = stepMonth(P.m, 1) > today;
      body = `<div class="drpcal"><div class="drpwd">${wd}</div>${cells}</div>`;
    }
    const tip = v === 'days' ? tr('Choose month and year') : v === 'months' ? tr('Choose year') : tr('Back to days');
    return head('mdi:calendar-range', tr('Date range'), sub)
      + `<div class="drpm"><button class="ibtn" data-act="ehmon" data-d="-1" aria-label="${tr("Previous")}"${prevOff ? ' disabled' : ''}>${ic('mdi:chevron-left')}</button>
        <button class="drpt" data-act="ehview" aria-label="${esc(title)}: ${esc(tip)}" title="${esc(tip)}">${esc(title)}${ic(v === 'years' ? 'mdi:menu-up' : 'mdi:menu-down')}</button>
        <button class="ibtn" data-act="ehmon" data-d="0" aria-label="${tr("Today")}" title="${tr("Today")}">${ic('mdi:calendar-today')}</button>
        <button class="ibtn" data-act="ehmon" data-d="1" aria-label="${tr("Next")}"${nextOff ? ' disabled' : ''}>${ic('mdi:chevron-right')}</button></div>
      ${body}
      <div class="drpfoot"><button class="drpcancel" data-act="sheetclose">${tr('Cancel')}</button><button class="drpok" data-act="ehok"${P.s ? '' : ' disabled'}>${tr('Select')}</button></div>`;
  }
  // Energy History → Custom: the last `k` days, today included
  _ehDays(k) {
    const d = new Date(), f = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    this._eh = { ...this._eh, p: 'custom', cs: f(new Date(d.getFullYear(), d.getMonth(), d.getDate() - k + 1)), ce: f(d) };
  }
  // the shown period: start / end, bucket size (g: h = hours, d = days, m = months), bar count, labels.
  // custom: from `_eh.cs` to `_eh.ce` (YYYY-MM-DD, both days included); one day in hours, up to 92 days in days, else months
  _ehRange(p, off) {
    const now = new Date(), Y = now.getFullYear(), M = now.getMonth(), D = now.getDate();
    const lang = this._hass?.locale?.language || 'en';
    const fd = (d, o) => d.toLocaleDateString(lang, o);
    const dm = { day: 'numeric', month: 'short' };
    let s, e, g, n, label, sub = '';
    if (p === 'day') { s = new Date(Y, M, D + off); e = new Date(Y, M, D + off + 1); g = 'h'; label = off === 0 ? tr("Today") : off === -1 ? tr("Yesterday") : fd(s, { weekday: 'short', day: 'numeric', month: 'short' }); if (off >= -1) sub = fd(s, { weekday: 'long', day: 'numeric', month: 'long' }); }
    else if (p === 'week') { const dow = (now.getDay() + 6) % 7; s = new Date(Y, M, D - dow + 7 * off); e = new Date(Y, M, D - dow + 7 * off + 7); g = 'd'; const rg = `${fd(s, dm)} – ${fd(new Date(e - 864e5), dm)}`; label = off === 0 ? tr("This Week") : off === -1 ? tr("Last Week") : rg; if (off >= -1) sub = rg; }
    else if (p === 'month') { s = new Date(Y, M + off, 1); e = new Date(Y, M + off + 1, 1); g = 'd'; label = fd(s, { month: 'long', year: 'numeric' }); }
    else if (p === 'custom') {
      const pd = v => { const [a, b, c] = String(v || '').split('-').map(Number); return a && b && c ? new Date(a, b - 1, c) : null; };
      s = pd(this._eh?.cs) || new Date(Y, M, D - 6); const l = pd(this._eh?.ce) || new Date(Y, M, D);
      e = new Date(l.getFullYear(), l.getMonth(), l.getDate() + 1);
      const days = Math.round((e - s) / 864e5); g = days <= 1 ? 'h' : days <= 92 ? 'd' : 'm';
      label = days <= 1 ? fd(s, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : `${fd(s, s.getFullYear() === l.getFullYear() ? dm : { ...dm, year: 'numeric' })} – ${fd(l, { ...dm, year: 'numeric' })}`;
    }
    else { s = new Date(Y + off, 0, 1); e = new Date(Y + off + 1, 0, 1); g = 'm'; label = String(Y + off); }
    const last = new Date(e - 864e5);
    n = g === 'h' ? 24 : g === 'd' ? Math.round((e - s) / 864e5) : (last.getFullYear() - s.getFullYear()) * 12 + last.getMonth() - s.getMonth() + 1;
    const period = g === 'h' ? 'hour' : g === 'd' ? 'day' : 'month';
    const dayAt = i => new Date(s.getFullYear(), s.getMonth(), s.getDate() + i), monAt = i => new Date(s.getFullYear(), s.getMonth() + i, 1);
    const idx = t => g === 'h' ? t.getHours() : g === 'd' ? Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - s) / 864e5) : (t.getFullYear() - s.getFullYear()) * 12 + t.getMonth() - s.getMonth();
    const step = Math.ceil(n / 7);
    const xl = i => {
      if (g === 'h') return i % 3 === 0 ? String(i).padStart(2, '0') : '';
      if (p === 'week' || (g === 'd' && n <= 7)) return fd(dayAt(i), { weekday: 'short' });
      if (p === 'month') return i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : '';
      if (g === 'd') return i % step === 0 ? fd(dayAt(i), n > 31 ? dm : { day: 'numeric' }) : '';
      return n <= 12 || i % step === 0 ? fd(monAt(i), n > 12 ? { month: 'short', year: '2-digit' } : { month: 'short' }) : '';
    };
    const bl = i => g === 'h' ? `${String(i).padStart(2, '0')}:00–${String(i + 1).padStart(2, '0')}:00` : g === 'm' ? fd(monAt(i), p === 'year' ? { month: 'long' } : { month: 'long', year: 'numeric' }) : fd(dayAt(i), { weekday: 'short', day: 'numeric', month: 'short' });
    return { s, e, period, n, label, sub, idx, xl, bl };
  }
  // ---------- HA Energy settings: devices, meters and totals come from energy/get_prefs ----------
  // Whether the Energy tab will show, known before Home Assistant's Energy settings arrive: power sensors named in the card,
  // or it showed last time on this device. So the tab bar starts with Energy in it, instead of Energy appearing a moment
  // later and moving every tab along (and a Start tab of Energy opening on Home).
  _eOnSoon() {
    if (this._config?.panels?.energy === false) return false;
    if (E.energy.grid || E.energy.solar || E.ehist.gridIn) return true;
    try { return localStorage.getItem('sweet-home-energy-tab') === '1'; } catch (e) { return false; }
  }
  async _loadEPrefs() {
    let ok = true;
    try { this._eprefs = await this._hass.callWS({ type: 'energy/get_prefs' }); } catch (e) { this._eprefs = null; ok = false; }
    // live power = the power sensors (stat_rate) of HA's Energy settings, unless the card config names others
    const P = this._eprefs?.energy_sources || [], g = P.find(x => x.type === 'grid');
    // live power: picked in the card (grid and / or solar) — then only those — else Home Assistant's Energy settings
    const own = !!(this._config?.panels?.energy?.grid_power || [].concat(this._config?.panels?.energy?.solar_power || []).length);
    if (!E.energy.grid && !own) E.energy.grid = g?.stat_rate || g?.power?.[0]?.stat_rate || null;
    // solar: every solar source's power sensor, added up (several inverters, strings or battery PV inputs)
    if (!E.energy.solar && !own) { const sr = this._eSrc().solarRates; E.energy.solars = sr; E.energy.solar = sr[0] || null; }
    const on = this._config?.panels?.energy !== false && !!(E.energy.grid || E.energy.solar || this._eSrc().gridIn);
    if (ok) try { if (on) localStorage.setItem('sweet-home-energy-tab', '1'); else localStorage.removeItem('sweet-home-energy-tab'); } catch (e) { /* storage blocked */ }
    for (const sec of this._sections || []) {
      if (['energy', 'ehist'].includes(sec.el.id)) { sec.off = !on; sec.el.style.display = on ? '' : 'none'; }
      if (['energy', 'hdr', 'glance', 'tabs'].includes(sec.el.id)) sec.deps.push(...[E.energy.grid, E.energy.solar, ...(E.energy.solars || [])].filter(Boolean));
    }
    this._ehCache = {}; this._loadETotals(); this._rerender('energy', 'ehist', 'tabs'); // the tab bar: Energy in or out
    if (!on && this._tab === 'energy') this._setTab('home'); // shown early (last time it had cards), but none now
  }
  // grid in / out and solar energy meters (HA energy sources, else E.ehist)
  // solar: a list, every solar source (or the card's own solar_energy)
  _eSrc() { return energySources(this._eprefs, this._config?.panels?.energy || {}, E.ehist); }
  // live solar power (W): every solar power sensor added up; null when none reads
  _solW() {
    const ids = E.energy.solars?.length ? E.energy.solars : [E.energy.solar];
    let w = null; for (const id of ids) { const v = this.n(id); if (v != null) w = (w ?? 0) + Math.max(0, v); }
    return w;
  }
  // does this home have solar? Not known until HA's Energy settings arrive (then: shown); no solar source there and none in the
  // card (solar_power / solar_energy): no Solar bubble, legend item or history box (a grid-only home)
  _hasSolar() { return this._eprefs === undefined || !!(E.energy.solar || E.energy.solars?.length || this._eSrc().solar.length); }
  // the solar power sensor a tap on Solar opens: the one producing most now (with several sources)
  _solId() { const ids = (E.energy.solars?.length ? E.energy.solars : [E.energy.solar]).filter(id => this.s(id)); return ids.sort((a, b) => (this.n(b) ?? 0) - (this.n(a) ?? 0))[0] || null; }
  // the power chart's legend items hidden on this device (kept across reloads)
  _spkHidden() { return this._spkHide || (this._spkHide = spkHideRead(devGet('spk_hide'))); }
  _spkToggle(k) { const h = this._spkHidden(); h.has(k) ? h.delete(k) : h.add(k); devSet('spk_hide', spkHideWrite(h)); this._spkPaint(); }
  // devices = HA energy "Individual devices" (the car charger is not one of them); names / icons / colours from E.ehist
  // when the meter is known there. The car is always left out (it is not behind the house meter).
  _eDevs() {
    const isCar = id => !!id && E.energy.exclude.includes(id); // left out of the energy card (e.g. a charger not behind the house meter)
    const pal = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#22d3ee', '#fb923c', '#60a5fa', '#2dd4bf', '#a3e635', '#fde047', '#e879f9'];
    const guess = n => /\bac\b|air.?con/i.test(n) ? 'mdi:air-conditioner' : /heater|boiler/i.test(n) ? 'mdi:water-boiler' : /pump/i.test(n) ? 'mdi:water-pump' : /server|pc\b/i.test(n) ? 'mdi:server' : /light/i.test(n) ? 'mdi:lightbulb' : /router/i.test(n) ? 'mdi:router-wireless' : 'mdi:power-plug';
    const D = this._eprefs?.device_consumption;
    if (!D) return E.ehist.devices.filter(d => !isCar(d[0])).map(([stat, n, i, c, cap]) => ({ stat, rate: null, n, i, c, cap }));
    return D.filter(d => !isCar(d.stat_consumption) && !isCar(d.stat_rate)).map((d, k) => {
      const m = E.ehist.devices.find(x => x[0] === d.stat_consumption);
      return { stat: d.stat_consumption, rate: d.stat_rate || null, n: m ? m[1] : tc(d.name || this.s(d.stat_consumption)?.attributes.friendly_name || d.stat_consumption), i: m ? m[2] : guess(d.name || ''), c: m ? m[3] : pal[k % pal.length], cap: m?.[4] };
    });
  }
  // live consumers (power sensors) for the Energy card / Power sheet: HA energy devices with a power sensor
  _eConsumers() {
    const devs = this._eDevs().filter(d => d.rate);
    if (devs.length) return devs.map(d => [d.rate, d.n, d.i]);
    return E.energy.consumers;
  }
  // statistics only for the meters that are set: Home Assistant rejects a null id, and an empty list; with none set, no call
  _stats(m) { return m.statistic_ids?.length ? this._hass.callWS(m) : Promise.resolve({}); }
  // Today / Month / Year net grid energy (in − out) from the same statistics as HA's Energy dashboard
  async _loadETotals() {
    if (!this._hass || this._etotBusy) return; this._etotBusy = true;
    try {
      const S = this._eSrc(), now = new Date(), y0 = new Date(now.getFullYear(), 0, 1), m0 = new Date(now.getFullYear(), now.getMonth(), 1), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const ids = [S.gridIn, S.gridOut], q = (start, period) => this._stats({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: now.toISOString(), statistic_ids: ids.filter(Boolean), period, types: ['change'], units: { energy: 'kWh' } });
      const r = await q(y0, 'hour');
      // hourly rows lag up to an hour: add the 5-minute rows after the last compiled hour so Today stays live
      const ts = row => typeof row.start === 'number' ? row.start : Date.parse(row.start);
      const lastH = Math.max(0, ...ids.flatMap(id => (r[id] || []).map(ts))) + 3600e3;
      const r5 = await q(new Date(Math.max(+d0, lastH)), '5minute').catch(() => ({}));
      const tot = from => { let v = 0; for (const [id, sg] of [[S.gridIn, 1], [S.gridOut, -1]]) {
        for (const row of r[id] || []) { const c = row.change || 0; if (c > 0 && c <= 25 && ts(row) >= +from) v += sg * c; }
        for (const row of r5[id] || []) { const c = row.change || 0; if (c > 0 && c <= 5 && ts(row) >= Math.max(+from, lastH)) v += sg * c; } } return v; };
      this._etot = { d: tot(d0), m: tot(m0), y: tot(y0), at: Date.now() };
    } catch (e) { console.warn('sweet-home energy totals', e); }
    this._etotBusy = false; this._rerender('energy', 'glance');
    if (this._info === 'power') this._renderInfo();
  }
  // Energy card + Power popup totals: Today, Month and Year from Home Assistant's Energy statistics (net grid, like
  // Energy History); Month / Year from the user's own sensors only with energy_dashboard_totals off. Stored = stored_sensor
  _eCardKpis() {
    const S = this._eSrc(), T = this._etot || {}, g = v => v != null && v < 0 ? 'green' : '';
    const tpl = (id, k, dp) => id ? `<b class="${g(this.n(id))}">${this.f(id, dp)}</b>` : `<b class="${g(T[k])}">${this._eKwh(k, dp)}</b>`;
    const st = this.s(E.energy.stored) ? E.energy.stored : null; // Stored: only with a stored-energy sensor that exists
    return `<div class="kpis ${st ? 'four e4' : ''}">
          <div data-act="more" data-id="${S.gridIn}" data-id2="${S.gridOut}"><span>${tr("Today")}</span><b class="${g(T.d)}">${this._eKwh('d', 2)}</b></div>
          <div data-act="more" data-id="${E.energy.monthly || S.gridIn}"><span>${tr("Month")}</span>${tpl(E.energy.monthly, 'm', 1)}</div>
          <div data-act="more" data-id="${E.energy.yearly || S.gridIn}"><span>${tr("Year")}</span>${tpl(E.energy.yearly, 'y', 0)}</div>
          ${st ? `<div data-act="more" data-id="${st}"><span>${tr("Stored")}</span><b class="${g(this.n(st))}">${this.f(st, 0)}</b></div>` : ''}
        </div>`;
  }
  _eKwh(k, dp) { const v = this._etot?.[k]; return v == null ? '—' : bidi(`${v.toFixed(dp)}<small>kWh</small>`); }

  async _ehLoad(key, R) {
    const H = this._eSrc(), DV = this._eDevs(), ids = [H.gridIn, H.gridOut, ...H.solar, ...DV.map(d => d.stat)];
    this._ehCache[key] = { loading: true };
    try {
      // year view reads daily rows (summed into months) so meter-reset spikes can be dropped per day
      const fp = R.period === 'month' ? 'day' : R.period, hrs = fp === 'hour' ? 1 : 24;
      const r = await this._stats({ type: 'recorder/statistics_during_period', start_time: R.s.toISOString(), end_time: R.e.toISOString(), statistic_ids: ids.filter(Boolean), period: fp, types: ['change'], units: { energy: 'kWh' } });
      // kWh-per-hour ceiling: anything above it is a counter reset, not real use
      const cap = id => (id === H.gridIn || id === H.gridOut ? 25 : H.solar.includes(id) ? 15 : DV.find(d => d.stat === id)?.cap || 5) * hrs;
      const ser = id => { const a = new Array(R.n).fill(0), c = cap(id); for (const row of r[id] || []) { const v = row.change || 0; if (v <= 0 || v > c) continue; const t = new Date(typeof row.start === 'number' ? row.start : Date.parse(row.start)); if (t < R.s || t >= R.e) continue; /* HA also returns the row that starts at end_time (next day / month) */ const i = R.idx(t); if (i >= 0 && i < R.n) a[i] += v; } return a; };
      const gi = ser(H.gridIn), go = ser(H.gridOut), sos = H.solar.map(ser), so = sos.length ? sumSeries(sos) : new Array(R.n).fill(0);
      const tot = a => a.reduce((x, y) => x + y, 0), soTop = H.solar[sos.reduce((b, a, i) => tot(a) > tot(sos[b]) ? i : b, 0)] || null; // Solar opens the meter that made most
      const dev = {}; for (const d of DV) dev[d.stat] = ser(d.stat);
      this._ehCache[key] = { gi, go, so, soTop, home: gi.map((v, i) => Math.max(0, v + so[i] - go[i])), dev };
    } catch (err) { console.warn('sweet-home energy history', err); this._ehCache[key] = { error: true }; }
    this._rerender('ehist');
  }
  // every device with use in the shown period
  _ehAll() {
    const d = this._ehCur; if (!d?.dev) return [];
    return this._eDevs().map(x => x.stat).filter(id => d.dev[id] && d.dev[id].reduce((a, b) => a + b, 0) > 0.005);
  }
  _ehTop3() {
    const d = this._ehCur; if (!d?.dev) return [];
    return this._eDevs().map(x => x.stat).filter(id => d.dev[id]).map(id => [id, d.dev[id].reduce((a, b) => a + b, 0)]).filter(x => x[1] > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  }
  _rEHist() {
    this._eh = this._eh || { p: 'day', off: 0, sel: null, bar: null };
    this._ehCache = this._ehCache || {};
    const { p, off } = this._eh, R = this._ehRange(p, off), key = p === 'custom' ? `custom|${R.s.getTime()}|${R.e.getTime()}` : `${p}|${off}`;
    const d = this._ehCache[key];
    if (!d && this._hass) this._ehLoad(key, R);
    this._ehCur = d;
    const kwh = v => v == null ? '—' : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
    const kU = v => v == null ? '—' : bidi(`${kwh(v)}<small>kWh</small>`); // a number with its small grey unit
    const seg = ['day', 'week', 'month', 'year', 'custom'].map(k => `<button class="${p === k ? 'on' : ''}" data-act="ehp" data-p="${k}">${k === 'custom' ? ic('mdi:calendar-range') : ''}<span>${tr(tc(k))}</span></button>`).join('');
    // the period: ‹ label › with the dates (or a way back to the current one) under it; custom: two dates and quick picks
    const ymd = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const today = ymd(new Date()), back = { day: 'Today', week: 'This Week', month: 'This Month', year: 'This Year' }[p];
    // custom: ‹ the range › (‹ › move it by its own length, as Home Assistant's Energy does); a tap on it opens the picker
    const days = Math.round((R.e - R.s) / 864e5);
    const nav = p === 'custom'
      ? `<div class="ehnav"><button class="ibtn" data-act="ehshift" data-d="-1" aria-label="${tr("Previous")}">${ic('mdi:chevron-left')}</button>
        <button class="ehrange" data-act="ehrange" aria-haspopup="dialog"><span><b>${esc(R.label)}</b><small>${days === 1 ? tr('1 day') : tr('{0} days', days)}</small></span></button>
        <button class="ibtn" data-act="ehshift" data-d="1" aria-label="${tr("Next")}" ${ymd(new Date(R.e - 864e5)) >= today ? 'disabled' : ''}>${ic('mdi:chevron-right')}</button></div>`
      : `<div class="ehnav"><button class="ibtn" data-act="ehnav" data-d="-1" aria-label="${tr("Previous")}">${ic('mdi:chevron-left')}</button>
        <div class="ehlbl"><b>${esc(R.label)}</b>${off < 0 ? `<button class="ehnow" data-act="ehnow">${ic('mdi:calendar-today')}${tr(back)}</button>` : R.sub ? `<small>${esc(R.sub)}</small>` : ''}</div>
        <button class="ibtn" data-act="ehnav" data-d="1" aria-label="${tr("Next")}" ${off >= 0 ? 'disabled' : ''}>${ic('mdi:chevron-right')}</button></div>`;
    const head = `<div class="ch">${ic('mdi:chart-bar-stacked')}<h3>${tr("Energy History")}</h3><span class="pill" style="--c:#fbbf24">kWh</span></div>
      <div class="ehtop"><div class="seg ehseg">${seg}</div>${nav}</div>`;
    // while loading: keep the card's size — the last period's content stays, dimmed, under a spinner;
    // the first time there is nothing yet, a same-sized skeleton is shown instead
    if (!d || d.loading) {
      const sk = `<div class="kpis four">${'<div><span class="skl" style="width:60%"></span><b class="skl" style="width:45%;height:15px"></b></div>'.repeat(4)}</div>
        <div class="ehbal skel"><span class="skl" style="width:40%;height:16px"></span><span class="skl" style="width:100%;height:8px;margin-top:10px"></span></div>
        <div class="ehchart skel">${Array.from({ length: 16 }, (_, i) => `<i style="height:${25 + ((i * 37) % 60)}%"></i>`).join('')}</div>
        <div class="ehlg"><span class="skl" style="width:70%;height:22px"></span></div>
        <div class="dsec">${tr("Devices")}</div><div class="cons">${'<div class="crow ehrow skrow"><span class="skl" style="width:16px;height:16px"></span><span class="skl"></span><span class="skl" style="height:6px"></span><span class="skl"></span><span class="skl"></span></div>'.repeat(7)}</div>`;
      return head + `<div class="ehwrap ehbusy">${this._ehBody || sk}<div class="ehspin">${ic('mdi:loading', 'spin')}<span>${tr("Loading")} ${esc((p === 'day' || p === 'week') && off >= -1 ? R.label.toLowerCase() : R.label)}…</span></div></div>`;
    }
    if (d.error) return head + `<div class="sk-empty eh-msg">${tr("Couldn't load energy history")}</div>`;
    const b = this._eh.bar != null && this._eh.bar < R.n ? this._eh.bar : null;
    const sum = a => a.reduce((x, y) => x + y, 0);
    // a grid-only home: no Solar box; no Exported box either unless it has an export meter
    const used = sum(d.home), H = this._eSrc(), sun = this._hasSolar(), showOut = sun || !!H.gridOut;
    const devs = this._eDevs().filter(x => d.dev[x.stat]).map(({ stat: id, n, i, c }) => ({ id, n: tc(n), i, c, a: d.dev[id], t: sum(d.dev[id]) })).filter(x => x.t > 0.005).sort((a, b) => b.t - a.t);
    const sel = (this._eh.sel || devs.map(x => x.id)).filter(id => devs.some(x => x.id === id));
    const series = sel.map(id => devs.find(x => x.id === id));
    const other = d.home.map((v, i) => Math.max(0, v - series.reduce((a, x) => a + x.a[i], 0)));
    const stacks = d.home.map((v, i) => Math.max(v, series.reduce((a, x) => a + x.a[i], 0)));
    const raw = Math.max(0.1, ...stacks), mag = Math.pow(10, Math.floor(Math.log10(raw))), ymax = [1, 2, 2.5, 5, 10].map(m => m * mag).find(m => m >= raw);
    const bw = 10, y = v => 100 - v / ymax * 100;
    const bars = d.home.map((_, i) => {
      let acc = 0; const parts = [...series.map(x => [x.a[i], x.c]), [other[i], '#475569']].map(([v, c]) => {
        if (v <= 0) return ''; const r = `<rect x="${i * bw + 1.5}" y="${y(acc + v).toFixed(2)}" width="${bw - 3}" height="${(v / ymax * 100).toFixed(2)}" fill="${c}"/>`; acc += v; return r;
      }).join('');
      return `<g class="${b === i ? 'sel' : b != null ? 'dim' : ''}">${parts}<rect class="hit" x="${i * bw}" y="0" width="${bw}" height="100" data-act="ehbar" data-i="${i}"/></g>`;
    }).join('');
    const yl = [ymax, ymax / 2, 0].map(v => `<i style="top:${y(v)}%">${v ? kwh(v) : 0}</i>`).join('');
    const xl = Array.from({ length: R.n }, (_, i) => `<i>${esc(R.xl(i))}</i>`).join('');
    // "Show all" (only while some devices are picked) comes first: always on the top row, never wrapped onto a line of its own
    const legend = (this._eh.sel ? `<button class="lg rst" data-act="ehreset">${ic('mdi:restore')}${tr("Show all")}</button>` : '')
      + [...series.map(x => `<span class="lg" data-act="ehdev" data-id="${x.id}"><i style="background:${x.c}"></i>${esc(x.n)}</span>`), `<span class="lg"><i style="background:#475569"></i>${tr("Other")}</span>`].join('');
    // the device list: the whole period, or (a bar picked) that hour / day / month only
    const at = x => b == null ? x.t : x.a[b], usedB = b == null ? used : d.home[b];
    const list = b == null ? devs : [...devs].sort((u, v) => at(v) - at(u));
    const mx = Math.max(0.01, ...list.map(at)), tracked = sum(list.map(at)), den = Math.max(usedB, tracked, 0.01), un = usedB - tracked;
    const rows = list.map(x => { const on = sel.includes(x.id), v = at(x); return `<div class="crow ehrow ${on ? 'on' : ''}${v < 0.005 ? ' zero' : ''}" data-act="ehdev" data-id="${x.id}" style="--c:${x.c}">${ic(x.i)}<span>${esc(x.n)}</span><div class="bar"><i style="width:${(v / mx * 100).toFixed(1)}%;background:${x.c}"></i></div><b>${kU(v)}</b><em>${Math.round(v / den * 100)}%</em></div>`; }).join('')
      + (un > (b == null ? 0.05 : 0.005) ? `<div class="crow ehrow untr">${ic('mdi:home-outline')}<span>${tr("Untracked")}</span><div class="bar"><i style="width:${(un / Math.max(mx, un) * 100).toFixed(1)}%;background:#475569"></i></div><b>${kU(un)}</b><em>${Math.round(un / den * 100)}%</em></div>` : '');
    const net = b == null ? 0 : d.gi[b] - d.go[b];
    const dhead = b == null
      ? `<div class="ehdh"><div class="dsec">${tr("Devices · tap to show in chart")}</div><span class="mu">${tr("Tap a bar to see its use")}</span></div>`
      : `<div class="ehdh on"><div><b>${esc(R.bl(b))}</b><span>${tr('{0} kWh used', kwh(d.home[b]))} · ${net < 0 ? `<i class="green">${tr('net exported {0}', kU(-net))}</i>` : `<i class="blue">${tr('net imported {0}', kU(net))}</i>`}</span></div>
        <button class="ehx0" data-act="ehbar" data-i="${b}" aria-label="${tr("Show the whole period")}">${ic('mdi:close')}${tr("Whole period")}</button></div>`;
    this._ehBody = `
      <div class="kpis ${['', 'one', 'two', '', 'four'][2 + !!sun + !!showOut]} eh4">
        <div data-act="more" data-id="${E.energy.current}"><span>${tr("Used")}</span><b>${kU(used)}</b></div>
        <div data-act="more" data-id="${H.gridIn}"><span>${tr("From Grid")}</span><b>${kU(sum(d.gi))}</b></div>
        ${sun ? `<div data-act="more" data-id="${d.soTop || H.solar[0] || ''}"><span>${tr("Solar")}</span><b class="amber">${kU(sum(d.so))}</b></div>` : ''}
        ${showOut ? `<div data-act="more" data-id="${H.gridOut}"><span>${tr("Exported")}</span><b class="green">${kU(sum(d.go))}</b></div>` : ''}
      </div>
      ${(() => { // grid balance, as HA's "Grid energy balance": imported − exported
        const gi = sum(d.gi), go = sum(d.go), net = gi - go, exp = net < 0, tot = Math.max(0.01, gi + go);
        return `<div class="ehbal ${exp ? 'exp' : 'imp'}" data-act="more" data-id="${exp ? H.gridOut : H.gridIn}">
          <div class="ehbal-t">${ic(exp ? 'mdi:transmission-tower-export' : 'mdi:transmission-tower-import')}<span>${exp ? tr("Net Exported") : tr("Net Imported")}</span><b>${kwh(Math.abs(net))}<small>kWh</small></b></div>
          <div class="ehbal-bar"><i class="in" style="width:${(gi / tot * 100).toFixed(1)}%"></i><i class="out" style="width:${(go / tot * 100).toFixed(1)}%"></i></div>
          <div class="ehbal-l"><span>${ic('mdi:arrow-down')}${tr("Imported")} ${kU(gi)}</span><span>${tr("Exported")} ${kU(go)}${ic('mdi:arrow-up')}</span></div></div>`;
      })()}
      <div class="ehchart"><div class="ehy">${yl}</div><svg viewBox="0 0 ${R.n * bw} 100" preserveAspectRatio="none">
        ${[0, 50, 100].map(v => `<line x1="0" x2="${R.n * bw}" y1="${v}" y2="${v}" class="gl"/>`).join('')}${bars}</svg>
        <div class="ehx" style="grid-template-columns:repeat(${R.n},1fr)">${xl}</div></div>
      <div class="ehlg">${legend}</div>
      ${dhead}
      <div class="cons">${rows || `<div class="sk-empty">${tr("No device data for this period")}</div>`}</div>`;
    return head + `<div class="ehwrap">${this._ehBody}</div>`;
  }
  // Power chart under the live flow (Energy tab): today from midnight in 5-minute steps.
  // Above zero: solar used at home (amber) + grid import (blue), their top = home use (dashed line);
  // below zero: exported solar (green). Drag / hover to read values, tap a legend item to hide it.
  _sparkSVG() {
    const H = this._hist;
    if (!H) return `<div class="spk-load"><div class="spk-wrap"><div class="spk-y"></div><div class="spk skelchart">${Array.from({ length: 24 }, (_, i) => `<i style="height:${18 + ((i * 29) % 55)}%"></i>`).join('')}</div><div class="spk-x"></div></div>
      <div class="sk-lg">${skl('62%', 12)}</div>${skPill("Loading today's power…")}</div>`;
    const hide = this._spkHidden(), sun = this._hasSolar();
    const B = H.grid.length, now = new Date(), day0 = H.day0;
    const nowI = clamp(Math.floor((now - day0) / 3e5), 0, B - 1);
    // series (W); the bucket for "now" follows the live sensors
    const gr = H.grid.slice(), so = H.solar.slice();
    const lg = this.n(E.energy.grid), ls = this._solW();
    if (lg != null) gr[nowI] = lg; if (ls != null) so[nowI] = Math.max(0, ls);
    const S = [], I = [], X = [], Hm = [];
    for (let i = 0; i < B; i++) {
      if (i > nowI || gr[i] == null || so[i] == null) { S.push(null); I.push(null); X.push(null); Hm.push(null); continue; }
      const g = gr[i], sol = Math.max(0, so[i]), exp = Math.max(0, -g), imp = Math.max(0, g);
      S.push(Math.max(0, sol - exp)); I.push(imp); X.push(exp); Hm.push(Math.max(0, g + sol));
    }
    const vis = k => !hide.has(k);
    const top = i => (vis('solar') ? S[i] : 0) + (vis('import') ? I[i] : 0);
    let maxP = 0, minN = 0, pk = -1;
    for (let i = 0; i <= nowI; i++) {
      if (S[i] == null) continue;
      maxP = Math.max(maxP, top(i), vis('home') ? Hm[i] : 0);
      if (vis('export')) minN = Math.max(minN, X[i]);
      if (pk < 0 || Hm[i] > Hm[pk]) pk = i;
    }
    const nice = v => { const st = [250, 500, 1000, 2000, 2500, 5000, 10000]; return st.find(x => v / x <= 4) || 10000; };
    const step = nice(Math.max(maxP, minN, 500)), yMax = Math.max(step, Math.ceil(maxP / step) * step), yMin = minN > 0 ? Math.ceil(minN / step) * step : 0;
    const W = 1000, Ht = 120, y = v => Ht * (yMax - v) / (yMax + yMin), x = i => (i + 0.5) / B * W;
    // area between two edges for the drawn range, split at gaps
    const band = (lo, hi) => {
      let d = '', run = [];
      const flush = () => { if (run.length) { d += 'M' + run.map(i => `${x(i).toFixed(1)},${y(hi(i)).toFixed(1)}`).join('L') + 'L' + run.slice().reverse().map(i => `${x(i).toFixed(1)},${y(lo(i)).toFixed(1)}`).join('L') + 'Z'; run = []; } };
      for (let i = 0; i <= nowI; i++) { if (S[i] == null) flush(); else run.push(i); }
      flush(); return d;
    };
    const line = f => { let d = '', pen = false; for (let i = 0; i <= nowI; i++) { if (S[i] == null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(f(i)).toFixed(1)}`; pen = true; } return d; };
    const sBase = () => 0, sTop = i => vis('solar') ? S[i] : 0;
    const grid = [];
    for (let v = -yMin; v <= yMax; v += step) grid.push(`<line x1="0" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="${v === 0 ? 'z' : ''}"/>`);
    const kw = v => v === 0 ? '0' : String(+(v / 1000).toFixed(2));
    const homeL = (x => x === 'Home use' ? 'Home' : x)(tr('Home use')); // the house's own use (not the Home tab)
    const yl = []; for (let v = -yMin; v <= yMax; v += step) yl.push(`<span style="top:${(y(v) / Ht * 100).toFixed(2)}%">${kw(v)}</span>`);
    const hh = h => `<span style="left:${(h / 24 * 100).toFixed(2)}%">${String(h).padStart(2, '0')}</span>`;
    const fmt = i => { const t = new Date(+day0 + i * 3e5); return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`; };
    const pct = i => ((i + 0.5) / B * 100).toFixed(2);
    // inspected point
    const ci = this._spkI != null && this._spkI <= nowI && S[this._spkI] != null ? this._spkI : null;
    const tip = ci == null ? '' : `<div class="spk-cur" style="left:${pct(ci)}%"></div>
      <div class="spk-tip ${ci > B * 0.6 ? 'l' : ''}" style="left:${pct(ci)}%"><b>${ci === nowI ? tr("Now") : fmt(ci)}</b>
        <span><i style="background:#fbbf24"></i>${tr("Solar")} ${fmtW(S[ci] + X[ci])}</span><span><i style="background:#60a5fa"></i>${tr("Grid")} ${fmtW(I[ci])}</span>
        <span><i style="background:#34d399"></i>${tr("Exported")} ${fmtW(X[ci])}</span><span><i class="dash"></i>${homeL} ${fmtW(Hm[ci])}</span></div>`;
    const leg = (k, col, name, cls = '') => `<button class="${hide.has(k) ? 'off' : ''}" data-act="spk" data-k="${k}"><i class="${cls}" style="background:${col}"></i>${name}</button>`;
    return `<div class="spk-wrap">
      <div class="spk-y"><i>${yl.map(t => t.replace(/<[^>]+>/g, '')).sort((a, b) => b.length - a.length)[0] || ''}</i>${yl.join('')}</div>
      <div class="spk" data-spk="1">
        <svg viewBox="0 0 ${W} ${Ht}" preserveAspectRatio="none">
          <g class="spk-g">${grid.join('')}</g>
          ${[6, 12, 18].map(h => `<line class="spk-v" x1="${h / 24 * W}" x2="${h / 24 * W}" y1="0" y2="${Ht}"/>`).join('')}
          ${vis('solar') ? `<path d="${band(sBase, sTop)}" fill="#fbbf24" fill-opacity=".8"/>` : ''}
          ${vis('import') ? `<path d="${band(sTop, i => sTop(i) + I[i])}" fill="#60a5fa" fill-opacity=".7"/>` : ''}
          ${vis('export') ? `<path d="${band(i => -X[i], sBase)}" fill="#34d399" fill-opacity=".65"/>` : ''}
          ${vis('home') ? `<path d="${line(i => Hm[i])}" fill="none" stroke="#e7ecf6" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>` : ''}
          <line class="spk-now" x1="${x(nowI)}" x2="${x(nowI)}" y1="0" y2="${Ht}"/>
        </svg>
        ${pk >= 0 && vis('home') ? `<div class="spk-pk" style="left:${pct(pk)}%;top:${(y(Hm[pk]) / Ht * 100).toFixed(2)}%"><em>${fmtW(Hm[pk])}</em></div>` : ''}
        ${tip}
      </div>
      <div class="spk-x">${[0, 6, 12, 18, 24].map(hh).join('')}</div>
    </div>
    <div class="sk-lg">${sun ? leg('solar', '#fbbf24', tr('Solar')) : ''}${leg('import', '#60a5fa', tr('Grid'))}${sun || X.some(v => v > 0) ? leg('export', '#34d399', tr('Exported')) : ''}${leg('home', 'transparent', homeL, 'dash')}
      <span>${pk >= 0 ? `${tr('Peak')} ${fmtW(Hm[pk])} · ${bidi(fmt(pk))}` : ''}</span></div>`;
  }
  // Today's power chart from the SAME data as HA's Energy dashboard: the grid in / out and solar energy
  // meters' 5-minute statistics (kWh per 5 min × 12 = average kW). The live sensors fill the current step.
  async _loadHistory() {
    if (!this._hass) return;
    try {
      if (this._eprefs === undefined) { try { this._eprefs = await this._hass.callWS({ type: 'energy/get_prefs' }); } catch (e) { this._eprefs = null; } }
      const S = this._eSrc(), end = new Date(), day0 = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      const ids = [S.gridIn, S.gridOut, ...S.solar];
      const r = await this._stats({ type: 'recorder/statistics_during_period', start_time: day0.toISOString(), end_time: end.toISOString(), statistic_ids: ids.filter(Boolean), period: '5minute', types: ['change'], units: { energy: 'kWh' } });
      const B = 288, nowI = Math.min(B - 1, Math.floor((end - day0) / 3e5));
      const ser = id => {
        const a = new Array(B).fill(null); let last = -1;
        for (const row of r[id] || []) {
          const t = typeof row.start === 'number' ? row.start : Date.parse(row.start), i = Math.floor((t - day0) / 3e5);
          if (i < 0 || i >= B) continue; const c = row.change || 0;
          a[i] = c < 0 || c > 3 ? 0 : c * 12000; last = Math.max(last, i); // W; >3 kWh in 5 min = meter reset
        }
        for (let i = 0; i <= last; i++) if (a[i] == null) a[i] = 0;  // no row inside the day = nothing counted
        for (let i = last + 1; i <= nowI; i++) a[i] = last >= 0 ? a[last] : null; // steps not compiled yet: hold the last one
        return a;
      };
      const gi = ser(S.gridIn), go = ser(S.gridOut), so = S.solar.length ? sumSeries(S.solar.map(ser)) : new Array(B).fill(null);
      this._hist = { day0, grid: gi.map((v, i) => v == null || go[i] == null ? null : v - go[i]), solar: so.map(v => v == null ? 0 : v) };
      this._spkPaint();
    } catch (e) { console.warn('sweet-home power chart', e); }
  }
  // the chart appears on the Energy tab (#spark) and in the Power sheet (#spark2)
  _spkPaint() { const h = this._sparkSVG(); for (const id of ['spark', 'spark2']) { const sp = this.$?.(id); if (sp) sp.innerHTML = h; } }
  // drag / hover on the power chart → values at that time
  _spkInput() {
    const R = this.shadowRoot; let hideT = null;
    const at = e => {
      const el = e.target.closest?.('[data-spk]'); if (!el || !this._hist) return false;
      const b = el.getBoundingClientRect(), B = this._hist.grid.length;
      this._spkI = clamp(Math.floor((e.clientX - b.left) / b.width * B), 0, B - 1);
      clearTimeout(hideT); this._spkPaint(); return true;
    };
    const clear = ms => { clearTimeout(hideT); hideT = setTimeout(() => { this._spkI = null; this._spkPaint(); }, ms); };
    R.addEventListener('pointerdown', e => { if (at(e) && e.pointerType !== 'mouse') this._spkTouch = true; });
    R.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || this._spkTouch) { if (!at(e) && e.pointerType === 'mouse' && this._spkI != null) clear(0); } });
    for (const ev of ['pointerup', 'pointercancel']) R.addEventListener(ev, () => { if (this._spkTouch) { this._spkTouch = false; clear(2500); } });
  }
}
