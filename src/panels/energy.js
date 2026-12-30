// Sweet Home — Energy and Energy History.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, tc, esc, ic, clamp, skl, skPill, pretty, fmtW, bidi } from '../core.js';
import { pickGrid, stepMonth, pickMonths, pickYears } from '../daterange.js';
import { firstWeekday } from '../calendar.js';
import { energySources, sumSeries, spkHideRead, spkHideWrite, powerSplit, nestDevices, meterMax, inMeter, devLimit, ownPart, gauges, lowCarbon, compareSum, forecastSum, costFromPrice, findBatteryLevel, monthStart } from '../energysrc.js';
import { devGet, devSet } from '../myview.js';

const BAT_C = '#2dd4bf'; // the battery's colour (flow, chart, gauges)

export class EnergyPanels {
  // Power sheet: from the header "… now" chip, instead of HA's more-info of the grid sensor
  // (long press still opens that; double tap = solar). Live split, today's chart (same as the Energy tab), top devices.
  _powerHTML(head) {
    const g = this.n(E.energy.grid) ?? 0, sol = this._solW() ?? 0, b = this._batShown() ? this._batW() ?? 0 : 0, home = this._homeW(), exp = g < 0, sun = this._hasSolar(), bat = this._batShown();
    const selfUse = home > 0 ? Math.round(Math.min(sol, home) / home * 100) : 0;
    const cons = this._eConsumers().map(([id, n, i]) => [n, i, this.n(id), id]).filter(c => c[2] != null && c[2] >= 6).sort((a, b) => b[2] - a[2]).slice(0, 6);
    const max = Math.max(1, ...cons.map(c => c[2]));
    const big = (id, icon, label, w, col, sub) => `<div class="pwb" ${id ? `data-act="more" data-id="${id}"` : ''} style="--c:${col}">${ic(icon)}<span>${label}</span><b>${fmtW(w)}</b><small>${sub}</small></div>`;
    const lvl = this._batLevel();
    return head('mdi:flash', tr("Power Now"), exp ? `Sending ${fmtW(-g).replace(/<\/?small>/g, ' ').replace(/<[^>]+>/g, '').trim()} to the grid` : sol > 1 ? `Solar covers ${selfUse}% of the home` : tr("All from the grid"))
      + `<div class="pwbig${['', '', ' two', '', ' four'][2 + !!sun + !!bat]}">
          ${big(E.energy.current, 'mdi:home-lightning-bolt', 'Home', home, '#e7ecf6', this.ok(E.energy.current) ? this.f(E.energy.current, 1) : 'using now')}
          ${sun ? big(this._solId() || E.energy.solar, 'mdi:solar-panel-large', 'Solar', sol, '#fbbf24', sol > 1 ? 'producing' : 'idle') : ''}
          ${big(E.energy.grid, 'mdi:transmission-tower', exp ? tr("To Grid") : tr("From Grid"), Math.abs(g), exp ? '#34d399' : '#60a5fa', exp ? 'exporting' : 'importing')}
          ${bat ? big(this._batId(), 'mdi:home-battery', tr('Battery'), Math.abs(b), BAT_C, `${lvl != null ? `${Math.round(lvl)} % · ` : ''}${tr(this._batState(b))}`) : ''}
        </div>
        ${home > 0 && sun ? `<div class="pwmix"><i style="width:${selfUse}%;background:#fbbf24"></i><i style="width:${100 - selfUse}%;background:#60a5fa"></i></div>
          <div class="pwmixl"><span><i style="background:#fbbf24"></i>${tr("Solar")} ${selfUse}%</span><span><i style="background:#60a5fa"></i>${tr("Grid")} ${100 - selfUse}%</span></div>` : ''}
        <div class="dsec">${tr("Today")}</div>
        <div class="spark pwspark" id="spark2">${this._sparkSVG()}</div>
        ${this._eCardKpis()}
        ${cons.length ? `<div class="dsec">${tr("Using Power Now")}</div><div class="cons">${cons.map(([n, i, w, id]) => `<div class="crow" data-act="more" data-id="${id}"><span class="cn">${ic(i)}<span>${esc(n)}</span></span><div class="bar"><i style="width:${(w / max * 100).toFixed(1)}%"></i></div><b>${fmtW(w)}</b></div>`).join('')}</div>` : ''}
        <button class="pwgo" data-act="tab" data-tab="energy" data-to="energy">${ic('mdi:lightning-bolt')}${tr("Open Energy Tab")}${ic('mdi:chevron-right')}</button>`;
  }
  // the live flow: Solar on top, Grid left, Home right, the Battery under them, the devices using most under Home
  _rEnergy() {
    const SH = E.energy.show;
    const g = this.n(E.energy.grid) ?? 0, s = this._solW() ?? 0, bat = this._batShown(), b = bat ? this._batW() ?? 0 : 0;
    const home = this._homeW();
    const exporting = g < -1, charging = b < -5, discharging = b > 5;
    const spd = w => w <= 1 ? 0 : clamp(Math.round(4 - Math.log10(w)), 1, 4); // smaller = faster
    const split = powerSplit(g, s, Math.max(0, b), Math.max(0, -b)), flowS = split.S;
    const cons = this._eConsumers().map(([id, n, i]) => [n, i, this.n(id), id]).filter(c => c[2] != null && c[2] >= 6).sort((a, b) => b[2] - a[2]); // HA energy devices (no car); under 6 W hidden
    const max = Math.max(1, ...cons.map(c => c[2]));
    // top 3 devices drawing power right now, branching off the Home node; below the Battery when there is one
    // no solar: Grid → Home only, moved up into the Solar bubble's place (OY)
    const sun = this._hasSolar(), OY = sun ? 0 : 96, top = SH.devices ? cons.slice(0, 3) : [], DT = bat ? 304 : 212;
    const FH = (bat ? (top.length ? 388 : 272) : (top.length ? 292 : 170)) - OY;
    const DX = [246, 150, 54];
    const devPaths = top.map((c, k) => `<path class="fl act dev s${spd(c[2])}" d="${k === 0 ? `M246 186 L246 ${DT}` : `M246 186 L246 ${DT - 34} C246 ${DT - 14}, ${DX[k]} ${DT - 20}, ${DX[k]} ${DT}`}"/>`).join('');
    // a bubble glows while power flows through it (Solar producing, Grid importing or exporting, Home and devices using)
    const on = w => (Math.abs(w) > 5 ? 'on' : '');
    const devNodes = top.map(([n, i, w, id], k) => `<div class="node n-dev ${on(w)}" style="left:${(DX[k] / 300 * 100).toFixed(2)}%;top:${DT - OY}px" data-act="more" data-id="${id}">${ic(i)}<b>${fmtW(w)}</b><span>${esc(n)}</span></div>`).join('');
    // the battery: charging from solar (Solar → Battery) or the grid (Grid → Battery), discharging into the home
    const fromSun = charging && s > 1;
    const batPaths = !bat ? '' : `${sun ? `<path class="fl ${fromSun ? 'act s' + spd(-b) : ''} bat" d="M150 46 L150 176"/>` : ''}
          <path class="fl ${charging && !fromSun ? 'act s' + spd(-b) : ''} bat" d="M100 120 C130 120, 150 146, 150 176"/>
          <path class="fl ${discharging ? 'act s' + spd(b) : ''} bat" d="M174 200 C214 200, 236 178, 240 146"/>`;
    const lvl = this._batLevel(), bid = this._batId();
    const batNode = !bat ? '' : `<div class="node n-bat ${on(b)}" style="top:${176 - OY}px" ${bid ? `data-act="more" data-id="${bid}"` : ''}>${ic('mdi:home-battery')}<b>${fmtW(Math.abs(b))}</b>
        <span>${tr('Battery')}${lvl != null ? ` · <em>${Math.round(lvl)} %</em>` : ''} · ${tr(this._batState(b))}</span>${lvl != null ? `<i class="batbar"><i style="width:${clamp(lvl, 0, 100)}%"></i></i>` : ''}</div>`;
    const pill = exporting ? ['#34d399', tr("Exporting")] : charging ? [BAT_C, tr('Charging battery')] : ['#fbbf24', tr("Importing")];
    const flow = !SH.flow ? '' : `<div class="flow${sun ? '' : ' nosun'}" style="height:${FH}px">
        <svg viewBox="0 0 300 ${FH}" class="flowsvg"><g transform="translate(0 ${-OY})">
          <defs>
            <linearGradient id="gS" x1="0" x2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f472b6"/></linearGradient>
          </defs>
          ${sun ? `<path class="fl ${flowS > 1 ? 'act s' + spd(flowS) : ''} sun" d="M176 22 C222 22, 246 48, 246 94"/>` : ''}
          <path class="fl ${!exporting && g > 1 ? 'act s' + spd(g) : ''} grid" d="M82 120 L218 120"/>
          ${sun ? `<path class="fl ${exporting ? 'act s' + spd(-g) : ''} exp" d="M124 22 C78 22, 54 48, 54 94"/>` : ''}
          ${batPaths}
          ${devPaths}
        </g></svg>
        ${sun ? `<div class="node n-sun ${on(s)}" ${this._solId() ? `data-act="more" data-id="${this._solId()}"` : ''}>${ic('mdi:solar-panel-large')}<b>${fmtW(s)}</b><span>${tr("Solar")}</span></div>` : ''}
        <div class="node n-grid ${exporting ? 'exp' : ''} ${on(g)}" ${this.s(E.energy.grid) ? `data-act="more" data-id="${E.energy.grid}"` : ''}>${ic('mdi:transmission-tower')}<b>${fmtW(Math.abs(g))}</b><span>${exporting ? tr("To Grid") : tr("From Grid")}</span></div>
        <div class="node n-home ${on(home)}" ${this.s(E.energy.current) ? `data-act="more" data-id="${E.energy.current}"` : ''}>${ic('mdi:home-lightning-bolt')}<b>${fmtW(home)}</b><span>${tr("Home")}${E.energy.current ? ` · ${this.f(E.energy.current, 1)}` : ''}</span></div>
        ${batNode}
        ${devNodes}
      </div>`;
    return `<div class="ch">${ic('mdi:solar-power-variant')}<h3>${tr("Energy")}</h3><span class="pill" style="--c:${pill[0]}">${pill[1]}</span></div>
      ${flow}
      ${SH.chart ? `<div class="spark" id="spark">${this._sparkSVG()}</div>` : ''}
      ${this._eCardKpis()}
      ${SH.forecast ? this._fcBox() : ''}
      <div class="cons">${SH.devices ? cons.map(([n, i, w, id]) => `<div class="crow" data-act="more" data-id="${id}"><span class="cn">${ic(i)}<span>${esc(n)}</span></span><div class="bar"><i style="width:${(w / max * 100).toFixed(1)}%"></i></div><b>${fmtW(w)}</b></div>`).join('') : ''}
        ${E.energy.extra.filter(x => this.s(x.id)).map(x => `<div class="crow" data-act="more" data-id="${x.id}"><span class="cn">${ic(x.icon)}<span>${esc(x.name)}</span></span><div class="bar"><i style="width:0"></i></div><b>${this.f(x.id, 2)}</b></div>`).join('')}
      </div>`;
  }
  _afterEnergy() {}
  // the Solar Forecast box: the forecasts linked to the solar sources in HA's Energy settings (added up), else the
  // Forecast.Solar sensors found on their own
  _fcBox() {
    const lang = this._loc(), hm = d => d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    const F = this._efc ? forecastSum(this._efc, this._eSrc().forecasts) : null;
    if (F) {
      const kwh = v => `${v.toFixed(1)} kWh`, names = (this._efcNames || []).filter(Boolean);
      return `<div class="fc">${ic('mdi:weather-sunny-alert')}
        <div><span>${tr("Solar Forecast")}</span><b>${tr("Today")} ${kwh(F.today)} · ${tr('Tomorrow')} ${kwh(F.tomorrow)}</b>
        <em>${F.remaining > 0.05 ? tr('{0} still to come today', kwh(F.remaining)) : ''}${F.peak ? `${F.remaining > 0.05 ? ' · ' : ''}${tr('peak at {0}', '')}${hm(F.peak)}` : ''}</em>
        <small class="fcsrc">${ic('mdi:home-lightning-bolt-outline')}${tr('From Energy settings')}${names.length ? ` · ${esc(names.join(' + '))}` : ''}</small></div></div>`;
    }
    if (!this.s(E.forecast.today)) return '';
    return `<div class="fc" data-act="more" data-id="${E.forecast.today}" data-id2="${E.forecast.tomorrow}">${ic('mdi:weather-sunny-alert')}
        <div><span>${tr("Solar Forecast")}</span><b>${tr("Today")} ${this.f(E.forecast.today, 1)} · ${tr('Tomorrow')} ${this.f(E.forecast.tomorrow, 1)}</b>
        <em>${this.ok(E.forecast.remaining) ? `${tr('{0} still to come today', this.f(E.forecast.remaining, 1))}` : ''}${this.ok(E.forecast.peak) ? ` · ${tr('peak at {0}', '')}${hm(new Date(this.v(E.forecast.peak)))}` : ''}</em></div></div>`;
  }
  /* ---------- System-tab "Needs Attention" card ---------- */
  // Energy History → Custom: the range picker sheet (daterange.js), like Home Assistant's Energy one: the month with the
  // range drawn across it (Day / Week / Month / Year above the chart are the quick ranges) (‹ › months, the calendar button: this month), Cancel / Select.
  // `_ehPick`: { s, e } being picked and the month shown (m); nothing changes until Select.
  _ehPickSheet(head) {
    const P = this._ehPick, lang = this._hass?.locale?.language || 'en';
    const pd = v => { const [a, b, c] = v.split('-').map(Number); return new Date(a, b - 1, c); };
    const fd = v => pd(v).toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
    const sub = P.s ? (P.e && P.e !== P.s ? `${fd(P.s)} – ${fd(P.e)}` : fd(P.s)) : tr('Tap the first day, then the last');
    return head('mdi:calendar-range', tr('Date range'), sub) + this._pickCal(P)
      + `<div class="drpfoot"><button class="drpcancel" data-act="sheetclose">${tr('Cancel')}</button><button class="drpok" data-act="ehok"${P.s ? '' : ' disabled'}>${tr('Select')}</button></div>`;
  }
  // its calendar: ‹ month ›, the days (or a year's months, a page of years); also in Replay the day's sheet
  _pickCal(P) {
    const loc = this._hass?.locale, lang = loc?.language || 'en', first = firstWeekday(loc);
    const d0 = new Date(), today = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const pd = v => { const [a, b, c] = v.split('-').map(Number); return new Date(a, b - 1, c); };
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
    return `<div class="drpm"><button class="ibtn" data-act="ehmon" data-d="-1" aria-label="${tr("Previous")}"${prevOff ? ' disabled' : ''}>${ic('mdi:chevron-left')}</button>
        <button class="drpt" data-act="ehview" aria-label="${esc(title)}: ${esc(tip)}" title="${esc(tip)}">${esc(title)}${ic(v === 'years' ? 'mdi:menu-up' : 'mdi:menu-down')}</button>
        <button class="ibtn" data-act="ehmon" data-d="0" aria-label="${tr("Today")}" title="${tr("Today")}">${ic('mdi:calendar-today')}</button>
        <button class="ibtn" data-act="ehmon" data-d="1" aria-label="${tr("Next")}"${nextOff ? ' disabled' : ''}>${ic('mdi:chevron-right')}</button></div>
      ${body}`;
  }
  // Energy History → Custom: the last `k` days, today included
  _ehDays(k) {
    const d = new Date(), f = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    this._eh = { ...this._eh, p: 'custom', cs: f(new Date(d.getFullYear(), d.getMonth(), d.getDate() - k + 1)), ce: f(d) };
  }
  // the shown period: start / end, bucket size (g: h = hours, d = days, m = months), bar count, labels.
  // custom: from `_eh.cs` to `_eh.ce` (YYYY-MM-DD, both days included); one day in hours, up to 92 days in days, else months
  _ehRange(p, off, cust = this._eh) {
    const now = new Date(), Y = now.getFullYear(), M = now.getMonth(), D = now.getDate();
    const lang = this._loc();
    const fd = (d, o) => d.toLocaleDateString(lang, o);
    const dm = { day: 'numeric', month: 'short' };
    let s, e, g, n, label, sub = '';
    if (p === 'day') { s = new Date(Y, M, D + off); e = new Date(Y, M, D + off + 1); g = 'h'; label = off === 0 ? tr("Today") : off === -1 ? tr("Yesterday") : fd(s, { weekday: 'short', day: 'numeric', month: 'short' }); if (off >= -1) sub = fd(s, { weekday: 'long', day: 'numeric', month: 'long' }); }
    else if (p === 'week') { const dow = (now.getDay() + 6) % 7; s = new Date(Y, M, D - dow + 7 * off); e = new Date(Y, M, D - dow + 7 * off + 7); g = 'd'; const rg = `${fd(s, dm)} – ${fd(new Date(e - 864e5), dm)}`; label = off === 0 ? tr("This Week") : off === -1 ? tr("Last Week") : rg; if (off >= -1) sub = rg; }
    else if (p === 'month') { s = new Date(Y, M + off, 1); e = new Date(Y, M + off + 1, 1); g = 'd'; label = fd(s, { month: 'long', year: 'numeric' }); }
    else if (p === 'custom') {
      const pd = v => { const [a, b, c] = String(v || '').split('-').map(Number); return a && b && c ? new Date(a, b - 1, c) : null; };
      s = pd(cust?.cs) || new Date(Y, M, D - 6); const l = pd(cust?.ce) || new Date(Y, M, D);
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
  // the period before the shown one (Compare, gas & water's change): the one before it, or a custom range moved back by its length
  _ehPrev(p, off) {
    if (p !== 'custom') return this._ehRange(p, off - 1);
    const R = this._ehRange('custom', 0), days = Math.round((R.e - R.s) / 864e5);
    const f = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const s = new Date(R.s.getFullYear(), R.s.getMonth(), R.s.getDate() - days), l = new Date(R.s.getFullYear(), R.s.getMonth(), R.s.getDate() - 1);
    return this._ehRange('custom', 0, { cs: f(s), ce: f(l) });
  }
  // ---------- HA Energy settings: devices, meters and totals come from energy/get_prefs ----------
  // Whether the Energy tab will show, known before Home Assistant's Energy settings arrive: power sensors named in the card,
  // or it showed last time on this device. So the tab bar starts with Energy in it, instead of Energy appearing a moment
  // later and moving every tab along (and a Start tab of Energy opening on Home).
  _eOnSoon() {
    if (this._config?.panels?.energy === false) return false;
    if (E.energy.grid || E.energy.solar || E.energy.batteries?.length || E.ehist.gridIn || (E.energy.mode !== 'ha' && this._eSrc().gridIn)) return true;
    try { return localStorage.getItem('sweet-home-energy-tab') === '1'; } catch (e) { return false; }
  }
  async _loadEPrefs() {
    let ok = true;
    const own = E.energy.mode === 'own';
    // 'own': only the sensors picked in the card; else Home Assistant's Energy settings (and energy/info: the cost
    // statistics HA keeps for a price)
    if (own) { this._eprefs = null; this._einfo = null; }
    else {
      try { this._eprefs = await this._hass.callWS({ type: 'energy/get_prefs' }); } catch (e) { this._eprefs = null; ok = false; }
      try { this._einfo = await this._hass.callWS({ type: 'energy/info' }); } catch (e) { this._einfo = null; }
    }
    const S = this._eSrc();
    if (!own) { // live power: the power sensors (stat_rate) of HA's Energy settings; solar and batteries: every one, added up
      E.energy.grid = S.gridRate; E.energy.solars = S.solarRates; E.energy.solar = S.solarRates[0] || null; E.energy.batteries = S.batRates;
    }
    this._batLvlId = undefined;
    const on = this._config?.panels?.energy !== false && !!(E.energy.grid || E.energy.solar || S.gridIn || S.batRates.length || S.gas.length || S.water.length);
    if (ok) try { if (on) localStorage.setItem('sweet-home-energy-tab', '1'); else localStorage.removeItem('sweet-home-energy-tab'); } catch (e) { /* storage blocked */ }
    for (const sec of this._sections || []) {
      if (['energy', 'ehist'].includes(sec.el.id)) { sec.off = !on; sec.el.style.display = on ? '' : 'none'; }
      if (['energy', 'hdr', 'glance', 'tabs'].includes(sec.el.id)) sec.deps.push(...[E.energy.grid, E.energy.solar, ...(E.energy.solars || []), ...(E.energy.batteries || []), this._batLevelId()].filter(Boolean));
    }
    this._ehCache = {}; this._loadETotals(); this._loadForecast(true); this._rerender('energy', 'ehist', 'car', 'tabs'); // the tab bar: Energy in or out; the car's cost takes its price
    if (!on && this._tab === 'energy') this._setTab('home'); // shown early (last time it had cards), but none now
  }
  // the solar forecasts linked in HA's Energy settings (energy/solar_forecast), at most every 30 minutes; their names
  // (Forecast.Solar's "South roof") from the config entries, when this user may read them
  async _loadForecast(force) {
    const ids = this._eSrc().forecasts;
    if (!this._hass || !ids.length || !E.energy.show.forecast || (!force && this._efcAt && Date.now() - this._efcAt < 30 * 60e3)) return;
    this._efcAt = Date.now();
    try { this._efc = await this._hass.callWS({ type: 'energy/solar_forecast' }); } catch (e) { this._efc = null; }
    if (!this._efcNames) try {
      const L = await this._hass.callWS({ type: 'config_entries/get' });
      this._efcNames = ids.map(id => (L || []).find(x => x.entry_id === id)?.title).filter(Boolean);
    } catch (e) { this._efcNames = []; }
    this._rerender('energy');
  }
  // grid in / out, solar, battery, cost, gas and water meters (HA energy sources, or the card's own sensors)
  _eSrc() { return energySources(this._eprefs, this._config?.panels?.energy || {}, E.ehist, this._einfo); }
  // live solar power (W): every solar power sensor added up; null when none reads
  _solW() {
    const ids = E.energy.solars?.length ? E.energy.solars : [E.energy.solar];
    let w = null; for (const id of ids) { const v = this.n(id); if (v != null) w = (w ?? 0) + Math.max(0, v); }
    return w;
  }
  // live battery power (W): every battery's power sensor added up, + while discharging, − while charging (as Home
  // Assistant's Energy settings take it); null when none reads
  _batW() {
    let w = null; for (const id of E.energy.batteries || []) { const v = this.n(id); if (v != null) w = (w ?? 0) + v; }
    return w;
  }
  // the home's use now: grid + solar + battery out − battery in
  _homeW() { return Math.max(0, (this.n(E.energy.grid) ?? 0) + (this._solW() ?? 0) + (this._batShown() ? this._batW() ?? 0 : 0)); }
  _hasBattery() { const S = this._eSrc(); return !!(E.energy.batteries?.length || S.batIn.length || S.batOut.length); }
  _batShown() { return E.energy.show.battery && this._hasBattery(); }
  // the battery's charge level sensor: battery_level, else a battery sensor on the device of one of its meters
  _batLevelId() {
    if (E.energy.batteryLevel) return E.energy.batteryLevel;
    if (this._batLvlId === undefined && this._hass) { const S = this._eSrc(); this._batLvlId = findBatteryLevel(this._hass, [...(E.energy.batteries || []), ...S.batOut, ...S.batIn]); }
    return this._batLvlId || null;
  }
  _batLevel() { const id = this._batLevelId(); return id ? this.n(id) : null; }
  _batId() { return this._batLevelId() || E.energy.batteries?.[0] || null; }
  _batState(b) { return b == null || Math.abs(b) <= 5 ? 'idle' : b < 0 ? 'charging' : 'discharging'; }
  // does this home have solar? Not known until HA's Energy settings arrive (then: shown); no solar source there and none in the
  // card (solar_power / solar_energy): no Solar bubble, legend item or history box (a grid-only home)
  _hasSolar() { return (E.energy.mode !== 'own' && this._eprefs === undefined) || !!(E.energy.solar || E.energy.solars?.length || this._eSrc().solar.length); }
  // the solar power sensor a tap on Solar opens: the one producing most now (with several sources)
  _solId() { const ids = (E.energy.solars?.length ? E.energy.solars : [E.energy.solar]).filter(id => this.s(id)); return ids.sort((a, b) => (this.n(b) ?? 0) - (this.n(a) ?? 0))[0] || null; }
  // the power chart's legend items hidden on this device (kept across reloads)
  _spkHidden() { return this._spkHide || (this._spkHide = spkHideRead(devGet('spk_hide'))); }
  _spkToggle(k) { const h = this._spkHidden(); h.has(k) ? h.delete(k) : h.add(k); devSet('spk_hide', spkHideWrite(h)); this._spkPaint(); }
  // devices = HA energy "Individual devices" (the car charger is not one of them); names / icons / colours from E.ehist
  // when the meter is known there. The car is always left out (it is not behind the house meter). `parent`: the device
  // HA marks it as inside (included_in_stat), or `included_in` in the card's own list.
  _eDevs() {
    const isCar = id => !!id && E.energy.exclude.includes(id); // left out of the energy card (e.g. a charger not behind the house meter)
    const pal = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#22d3ee', '#fb923c', '#60a5fa', '#2dd4bf', '#a3e635', '#fde047', '#e879f9'];
    const guess = n => /\bac\b|air.?con/i.test(n) ? 'mdi:air-conditioner' : /heater|boiler/i.test(n) ? 'mdi:water-boiler' : /pump/i.test(n) ? 'mdi:water-pump' : /server|pc\b/i.test(n) ? 'mdi:server' : /light/i.test(n) ? 'mdi:lightbulb' : /router/i.test(n) ? 'mdi:router-wireless' : /fridge|freezer/i.test(n) ? 'mdi:fridge' : /dish/i.test(n) ? 'mdi:dishwasher' : /wash/i.test(n) ? 'mdi:washing-machine' : 'mdi:power-plug';
    const D = this._eSrc().devices, fn = id => this.s(id)?.attributes.friendly_name || id;
    if (!D) return E.ehist.devices.filter(d => !isCar(d[0])).map(([stat, n, i, c, cap, parent], k) => ({ stat, rate: null, n: n || fn(stat), i: i || guess(n || fn(stat)), c: c || pal[k % pal.length], cap, parent: parent || null }));
    return D.filter(d => !isCar(d.stat_consumption) && !isCar(d.stat_rate)).map((d, k) => {
      const m = E.ehist.devices.find(x => x[0] === d.stat_consumption);
      return { stat: d.stat_consumption, rate: d.stat_rate || null, n: m?.[1] || this._nameMap?.[d.stat_consumption] || tc(d.name || fn(d.stat_consumption)), i: m ? m[2] : guess(d.name || fn(d.stat_consumption)), c: m ? m[3] : pal[k % pal.length], cap: m?.[4], parent: d.included_in_stat || null };
    });
  }
  // live consumers (power sensors) for the Energy card / Power sheet: HA energy devices with a power sensor
  _eConsumers() {
    const devs = this._eDevs().filter(d => d.rate);
    if (devs.length) return devs.map(d => [d.rate, this._nameMap?.[d.rate] || d.n, d.i]);
    return E.energy.consumers;
  }
  // statistics only for the meters that are set: Home Assistant rejects a null id, and an empty list; with none set, no call
  _stats(m) { return m.statistic_ids?.length ? this._hass.callWS(m) : Promise.resolve({}); }
  // money in Home Assistant's currency (Settings → System → General)
  _money(v) {
    if (v == null || !isFinite(v)) return '—';
    const cur = this._hass?.config?.currency || 'EUR', dp = Math.abs(v) >= 100 ? 0 : 2;
    try { return bidi(new Intl.NumberFormat(this._loc(), { style: 'currency', currency: cur, minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v)); }
    catch (e) { return bidi(`${v.toFixed(dp)} ${esc(cur)}`); }
  }
  // the price per kWh picked in the card ('own'): a sensor (its statistics' hourly mean, else its state) or a number
  _priceNow() { const p = this._eSrc().price; if (p == null || p === '') return null; if (typeof p === 'number') return p; return isFinite(Number(p)) ? Number(p) : this.n(p); }
  _priceId() { const p = this._eSrc().price; return typeof p === 'string' && !isFinite(Number(p)) ? p : null; }
  // Today / Month / Year net grid energy (in − out) from the same statistics as HA's Energy dashboard, and its cost
  async _loadETotals() {
    if (!this._hass || this._etotBusy) return; this._etotBusy = true;
    try {
      const S = this._eSrc(), now = new Date(), y0 = new Date(now.getFullYear(), 0, 1), m0 = monthStart(now, E.energy.monthStartDay), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const ids = [...S.gridIns, ...S.gridOuts], cids = [...S.costIn, ...S.costOut], pid = this._priceId();
      const q = (start, period, list, types = ['change']) => this._stats({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: now.toISOString(), statistic_ids: list.filter(Boolean), period, types, units: { energy: 'kWh' } });
      const from0 = m0 < y0 ? m0 : y0, r = await q(from0, 'hour', [...ids, ...cids]); // a Month from last December reads from there
      // hourly rows lag up to an hour: add the 5-minute rows after the last compiled hour so Today stays live
      const ts = row => typeof row.start === 'number' ? row.start : Date.parse(row.start);
      const lastH = Math.max(0, ...ids.flatMap(id => (r[id] || []).map(ts))) + 3600e3;
      const r5 = await q(new Date(Math.max(+d0, lastH)), '5minute', [...ids, ...cids]).catch(() => ({}));
      // cap: leave out what a meter can't have counted (not for money)
      const m5 = 5 / 60, sumOf = (list, from, cap) => { let v = 0; for (const [id, sg] of list) {
        for (const row of r[id] || []) { const c = row.change || 0; if ((cap ? inMeter(c, 1) : c) && ts(row) >= +from) v += sg * c; }
        for (const row of r5[id] || []) { const c = row.change || 0; if ((cap ? inMeter(c, m5) : c) && ts(row) >= Math.max(+from, lastH)) v += sg * c; } } return v; };
      const en = [...S.gridIns.map(id => [id, 1]), ...S.gridOuts.map(id => [id, -1])];
      const tot = from => sumOf(en, from, true);
      // cost: HA's cost statistics (what came in − what the export paid); 'own': each hour's import × that hour's price
      let cost = null;
      if (cids.length) { const cl = [...S.costIn.map(id => [id, 1]), ...S.costOut.map(id => [id, -1])]; cost = from => sumOf(cl, from, false); }
      else if (S.priced) {
        const pr = pid ? await q(from0, 'hour', [pid], ['mean']).catch(() => ({})) : {}, byH = {}; for (const row of pr[pid] || []) if (row.mean != null) byH[ts(row)] = row.mean;
        const pNow = this._priceNow();
        cost = from => { const gi = {}; for (const id of S.gridIns) { for (const row of r[id] || []) { const c = row.change || 0; if (inMeter(c, 1) && ts(row) >= +from) gi[ts(row)] = (gi[ts(row)] || 0) + c; }
          for (const row of r5[id] || []) { const c = row.change || 0; if (inMeter(c, m5) && ts(row) >= Math.max(+from, lastH)) { const h = Math.floor(ts(row) / 3600e3) * 3600e3; gi[h] = (gi[h] || 0) + c; } } }
          return costFromPrice(gi, byH, pNow); };
      }
      this._etot = { m0: +m0, d: tot(d0), m: tot(m0), y: tot(y0), cd: cost?.(d0), cm: cost?.(m0), cy: cost?.(y0), at: Date.now() };
    } catch (e) { console.warn('sweet-home energy totals', e); }
    this._etotBusy = false; this._rerender('energy', 'glance');
    this._loadForecast();
    if (this._info === 'power') this._renderInfo();
  }
  // Energy card + Power popup totals: Today, Month and Year from Home Assistant's Energy statistics (net grid, like
  // Energy History) with their cost under them (from HA's statistics, also when Month / Year are the user's own sensors);
  // Month / Year from the user's own sensors only with energy_dashboard_totals
  // off. Stored = stored_sensor
  _eCardKpis() {
    const S = this._eSrc(), T = this._etot || {}, g = v => v != null && v < 0 ? 'green' : '';
    const tpl = (id, k, dp) => id ? `<b class="${g(this.n(id))}">${this.f(id, dp)}</b>` : `<b class="${g(T[k])}">${this._eKwh(k, dp)}</b>`;
    const cost = k => (E.energy.show.cost && T['c' + k] != null ? `<em class="ecost">${this._money(T['c' + k])}</em>` : '');
    // Month from a start day other than the 1st: the date it counts from, under it
    const from = E.energy.monthStartDay > 1 && T.m0 && !E.energy.monthly ? `<small class="efrom">${esc(tr('from {0}', new Date(T.m0).toLocaleDateString(this._loc(), { day: 'numeric', month: 'short' })))}</small>` : '';
    const st = this.s(E.energy.stored) ? E.energy.stored : null; // Stored: only with a stored-energy sensor that exists
    return `<div class="kpis ${st ? 'four e4' : ''}">
          <div data-act="more" data-id="${S.gridIn}" data-id2="${S.gridOut}"><span>${tr("Today")}</span><b class="${g(T.d)}">${this._eKwh('d', 2)}</b>${cost('d')}</div>
          <div data-act="more" data-id="${E.energy.monthly || S.gridIn}"><span>${tr("Month")}</span>${tpl(E.energy.monthly, 'm', 1)}${cost('m')}${from}</div>
          <div data-act="more" data-id="${E.energy.yearly || S.gridIn}"><span>${tr("Year")}</span>${tpl(E.energy.yearly, 'y', 0)}${cost('y')}</div>
          ${st ? `<div data-act="more" data-id="${st}"><span>${tr("Stored")}</span><b class="${g(this.n(st))}">${this.f(st, 0)}</b></div>` : ''}
        </div>`;
  }
  _eKwh(k, dp) { const v = this._etot?.[k]; return v == null ? '—' : bidi(`${v.toFixed(dp)}<small>kWh</small>`); }
  // the Electricity Maps (CO2 Signal) sensor with the grid's fossil fuel share (%), as HA's Energy dashboard uses it
  _co2Id() {
    const E2 = this._hass?.entities || {}, S2 = this._hass?.states || {};
    return Object.keys(E2).find(id => E2[id].platform === 'co2signal' && id.startsWith('sensor.') && (/fossil/.test(id) || S2[id]?.attributes?.unit_of_measurement === '%') && S2[id]) || null;
  }

  // one period's data: per bar (hour / day / month) the grid in / out, solar, battery in / out, home and each device;
  // the period's cost, low-carbon share, gas and water; and the period before it (Compare, gas & water's change)
  async _ehLoad(key, R) {
    const H = this._eSrc(), DV = this._eDevs(), SH = E.energy.show, cmp = SH.compare || SH.gas_water;
    const gas = SH.gas_water ? H.gas : [], water = SH.gas_water ? H.water : [];
    const eIds = [...H.gridIns, ...H.gridOuts, ...H.solar, ...H.batIn, ...H.batOut];
    const cIds = SH.cost ? [...H.costIn, ...H.costOut] : [];
    const gwIds = [...gas, ...water].flatMap(m => [m.stat, SH.cost ? m.cost : null]);
    const ids = [...eIds, ...DV.map(d => d.stat), ...cIds, ...gwIds];
    this._ehCache[key] = { loading: true };
    try {
      // year view reads daily rows (summed into months) so meter-reset spikes can be dropped per day
      const fp = R.period === 'month' ? 'day' : R.period, hrs = fp === 'hour' ? 1 : 24;
      const ask = (Rg, list) => this._stats({ type: 'recorder/statistics_during_period', start_time: Rg.s.toISOString(), end_time: Rg.e.toISOString(), statistic_ids: uniqIds(list), period: Rg.period === 'month' ? 'day' : Rg.period, types: ['change'], units: { energy: 'kWh' } });
      // kWh-per-hour ceiling: anything above it is a counter reset, not real use (none for money, gas and water); a device's also
      // looks at the home's use in the same bar (`use`, known once the meters are read)
      const free = new Set([...cIds, ...gwIds].filter(Boolean));
      let use = []; const main = new Set(eIds);
      const cap = (id, i) => free.has(id) ? Infinity : main.has(id) ? meterMax(hrs) : devLimit(DV.find(d => d.stat === id)?.cap, hrs, use[i]);
      const series = (r, Rg) => id => { const a = new Array(Rg.n).fill(0); for (const row of r[id] || []) { const v = row.change || 0; if (v <= 0) continue; const t = new Date(typeof row.start === 'number' ? row.start : Date.parse(row.start)); if (t < Rg.s || t >= Rg.e) continue; /* HA also returns the row that starts at end_time (next day / month) */ const i = Rg.idx(t); if (i >= 0 && i < Rg.n && v <= cap(id, i)) a[i] += v; } return a; };
      const sumOf = (ser, list, n) => list.length ? sumSeries(list.map(ser)) : new Array(n).fill(0);
      const PR = cmp && this._eh ? this._ehPrev(this._eh.p, this._eh.off) : null;
      // the low-carbon share and a price picked in the card need each hour: one more call, by the hour
      const co2 = SH.low_carbon ? this._co2Id() : null, pid = SH.cost && !cIds.length && H.priced ? this._priceId() : null;
      const hourly = co2 || (SH.cost && !cIds.length && H.priced) ? this._stats({ type: 'recorder/statistics_during_period', start_time: R.s.toISOString(), end_time: R.e.toISOString(), statistic_ids: uniqIds([...H.gridIns, co2, pid]), period: 'hour', types: ['change', 'mean'], units: { energy: 'kWh' } }).catch(() => ({})) : Promise.resolve(null);
      const [r, rp, rh] = await Promise.all([ask(R, ids), PR ? ask(PR, [...eIds, ...gwIds.filter((x, i) => i % 2 === 0)]).catch(() => ({})) : Promise.resolve(null), hourly]);
      const ser = series(r, R);
      const gi = sumOf(ser, H.gridIns, R.n), go = sumOf(ser, H.gridOuts, R.n), sos = H.solar.map(ser), so = sos.length ? sumSeries(sos) : new Array(R.n).fill(0);
      const bo = sumOf(ser, H.batOut, R.n), bi = sumOf(ser, H.batIn, R.n);
      const tot = a => a.reduce((x, y) => x + y, 0), soTop = H.solar[sos.reduce((b, a, i) => tot(a) > tot(sos[b]) ? i : b, 0)] || null; // Solar opens the meter that made most
      const home = gi.map((v, i) => Math.max(0, v + so[i] - go[i] + bo[i] - bi[i]));
      use = home;
      const dev = {}; for (const d of DV) dev[d.stat] = ser(d.stat);
      // the period's cost: HA's cost statistics, or the hours' import × the picked price
      let cost = null;
      if (cIds.length) cost = { in: tot(sumOf(series(r, R), H.costIn, R.n)), out: H.costOut.length ? tot(sumOf(series(r, R), H.costOut, R.n)) : null };
      else if (rh && SH.cost && H.priced) {
        const ts = row => typeof row.start === 'number' ? row.start : Date.parse(row.start), giH = {}, pH = {};
        for (const id of H.gridIns) for (const row of rh[id] || []) { const c = row.change || 0; if (inMeter(c, 1) && ts(row) >= +R.s && ts(row) < +R.e) giH[ts(row)] = (giH[ts(row)] || 0) + c; }
        for (const row of (pid && rh[pid]) || []) if (row.mean != null) pH[ts(row)] = row.mean;
        const c = costFromPrice(giH, pH, this._priceNow()); if (c != null) cost = { in: c, out: null };
      }
      // low-carbon: each hour's import × its low-carbon share, and what did not come from the grid
      let low = null;
      if (co2 && rh) {
        const ts = row => typeof row.start === 'number' ? row.start : Date.parse(row.start), hs = Math.round((R.e - R.s) / 3600e3);
        const giH = new Array(hs).fill(0), fH = new Array(hs).fill(null), at = row => Math.floor((ts(row) - R.s) / 3600e3);
        for (const id of H.gridIns) for (const row of rh[id] || []) { const i = at(row), c = row.change || 0; if (i >= 0 && i < hs && inMeter(c, 1)) giH[i] += c; }
        for (const row of rh[co2] || []) { const i = at(row); if (i >= 0 && i < hs && row.mean != null) fH[i] = row.mean; }
        low = lowCarbon(giH, fH, tot(home));
      }
      // gas & water: per bar, and what each meter's statistics cost
      const meters = list => !list.length ? null : { a: sumOf(ser, list.map(m => m.stat), R.n), cost: SH.cost && list.some(m => m.cost) ? tot(sumOf(ser, list.map(m => m.cost).filter(Boolean), R.n)) : null, id: list[0].stat };
      const prev = !rp || !PR ? null : (() => {
        const sp = series(rp, PR), g2 = sumOf(sp, H.gridIns, PR.n), s2 = sumOf(sp, H.solar, PR.n), o2 = sumOf(sp, H.gridOuts, PR.n), b2 = sumOf(sp, H.batOut, PR.n), c2 = sumOf(sp, H.batIn, PR.n);
        return { R: PR, home: g2.map((v, i) => Math.max(0, v + s2[i] - o2[i] + b2[i] - c2[i])), gas: gas.length ? sumOf(sp, gas.map(m => m.stat), PR.n) : null, water: water.length ? sumOf(sp, water.map(m => m.stat), PR.n) : null };
      })();
      this._ehCache[key] = { gi, go, so, bo, bi, soTop, home, dev, cost, low, gas: meters(gas), water: meters(water), prev };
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
  // Energy History's tab row: one per panel the period has (Summary, Cost, Solar), the picked one on
  _ehTabsHTML() {
    const T = this._ehTabs; if (!T) return '';
    const on = T.some(x => x[0] === this._ehTab) ? this._ehTab : 'sum';
    return `<div class="seg ehtabs" role="tablist" aria-label="${tr('Energy History')}">${T.map(([k, n]) => `<button role="tab" class="${k === on ? 'on' : ''}" aria-selected="${k === on}" data-act="ehtab" data-t="${k}">${esc(n)}</button>`).join('')}</div>`;
  }
  _rEHist() {
    this._eh = this._eh || { p: 'day', off: 0, sel: null, bar: null };
    this._ehCache = this._ehCache || {};
    const SH = E.energy.show, cmpOn = SH.compare && !!this._eh.cmp;
    const { p, off } = this._eh, R = this._ehRange(p, off), key = (p === 'custom' ? `custom|${R.s.getTime()}|${R.e.getTime()}` : `${p}|${off}`);  // the shown parts (E.energy.show) change only with the config, which empties this cache
    const d = this._ehCache[key];
    if (!d && this._hass) this._ehLoad(key, R);
    this._ehCur = d;
    const lang = this._loc(), fd = (x, o) => x.toLocaleDateString(lang, o);
    const kwh = v => v == null ? '—' : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
    const kU = v => v == null ? '—' : bidi(`${kwh(v)}<small>kWh</small>`); // a number with its small grey unit
    const seg = ['day', 'week', 'month', 'year', 'custom'].map(k => `<button class="${p === k ? 'on' : ''}${k === 'custom' ? ' ehcust' : ''}" data-act="ehp" data-p="${k}"${k === 'custom' ? ` title="${tr(tc(k))}" aria-label="${tr(tc(k))}"` : ''}>${k === 'custom' ? ic('mdi:calendar-range') : ''}<span>${tr(tc(k))}</span></button>`).join('')
      + (SH.compare ? `<button class="ehcmp${cmpOn ? ' on' : ''}" data-act="ehcmp" aria-pressed="${cmpOn}" title="${tr('Compare with the previous period')}" aria-label="${tr('Compare')}">${ic('mdi:compare-horizontal')}<span>${tr('Compare')}</span></button>` : '');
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
    // the header; its tab row follows the period drawn last (built after the body, so a new period's tabs show at once)
    const head = () => `<div class="ch">${ic('mdi:chart-bar-stacked')}<h3>${tr("Energy History")}</h3><span class="pill" style="--c:#fbbf24">kWh</span></div>
      <div class="ehtop"><div class="seg ehseg${SH.compare ? ' six' : ''}">${seg}</div>${nav}${this._ehTabsHTML()}</div>`;
    // while loading: keep the card's size — the last period's content stays, dimmed, under a spinner;
    // the first time there is nothing yet, a same-sized skeleton is shown instead
    if (!d || d.loading) {
      const sk = `<div class="kpis four">${'<div><span class="skl" style="width:60%"></span><b class="skl" style="width:45%;height:15px"></b></div>'.repeat(4)}</div>
        <div class="ehbal skel"><span class="skl" style="width:40%;height:16px"></span><span class="skl" style="width:100%;height:8px;margin-top:10px"></span></div>
        <div class="ehchart skel">${Array.from({ length: 16 }, (_, i) => `<i style="height:${25 + ((i * 37) % 60)}%"></i>`).join('')}</div>
        <div class="ehlg"><span class="skl" style="width:70%;height:22px"></span></div>
        <div class="dsec">${tr("Devices")}</div><div class="cons eh">${'<div class="crow ehrow skrow"><span class="skl" style="min-width:110px"></span><span class="skl" style="height:6px"></span><span class="skl" style="min-width:52px"></span><span class="skl" style="min-width:24px"></span></div>'.repeat(7)}</div>`;
      return head() + `<div class="ehwrap ehbusy">${this._ehBody || sk}<div class="ehspin">${ic('mdi:loading', 'spin')}<span>${tr("Loading")} ${esc((p === 'day' || p === 'week') && off >= -1 ? R.label.toLowerCase() : R.label)}…</span></div></div>`;
    }
    if (d.error) return head() + `<div class="sk-empty eh-msg">${tr("Couldn't load energy history")}</div>`;
    const b = this._eh.bar != null && this._eh.bar < R.n ? this._eh.bar : null;
    const sum = a => a.reduce((x, y) => x + y, 0);
    // a grid-only home: no Solar box; no Exported box either unless it has an export meter
    const used = sum(d.home), H = this._eSrc(), sun = this._hasSolar(), showOut = sun || !!H.gridOut, bat = this._batShown();
    // devices: the ones inside another (included_in_stat) under it, indented, and counted once
    const all = this._eDevs().filter(x => d.dev[x.stat]).map(({ stat: id, n, i, c, parent }) => ({ id, n: tc(n), i, c, parent, a: d.dev[id], t: sum(d.dev[id]) })).filter(x => x.t > 0.005);
    const NS = nestDevices(all), devs = NS.list, roots = new Set(NS.roots);
    const sel = SH.devices ? (this._eh.sel || devs.map(x => x.id)).filter(id => devs.some(x => x.id === id)) : [];
    const series = sel.map(id => devs.find(x => x.id === id));
    // a device's part in the stack: its use less what its picked sub-devices show on their own
    const kidsOf = id => series.filter(x => NS.parentOf[x.id] === id);
    const part = (x, i) => ownPart(x.a[i], kidsOf(x.id).map(k => k.a[i]));
    const stackAt = i => series.reduce((a, x) => a + part(x, i), 0);
    const other = d.home.map((v, i) => Math.max(0, v - stackAt(i)));
    const P = cmpOn ? d.prev : null;
    const stacks = d.home.map((v, i) => Math.max(v, stackAt(i), P?.home[i] || 0));
    const raw = Math.max(0.1, ...stacks), mag = Math.pow(10, Math.floor(Math.log10(raw))), ymax = [1, 2, 2.5, 5, 10].map(m => m * mag).find(m => m >= raw);
    const bw = 10, y = v => 100 - v / ymax * 100;
    const bars = d.home.map((_, i) => {
      // the previous period: a faded bar behind (same step)
      const pv = P?.home[i] || 0, back = P && pv > 0 ? `<rect class="ehprev" x="${i * bw + 0.5}" y="${y(pv).toFixed(2)}" width="${bw - 1}" height="${(pv / ymax * 100).toFixed(2)}"/>` : '';
      let acc = 0; const parts = [...series.map(x => [part(x, i), x.c]), [other[i], '#475569']].map(([v, c]) => {
        if (v <= 0) return ''; const r = `<rect x="${i * bw + (P ? 2.5 : 1.5)}" y="${y(acc + v).toFixed(2)}" width="${bw - (P ? 5 : 3)}" height="${(v / ymax * 100).toFixed(2)}" fill="${c}"/>`; acc += v; return r;
      }).join('');
      return `<g class="${b === i ? 'sel' : b != null ? 'dim' : ''}">${back}${parts}<rect class="hit" x="${i * bw}" y="0" width="${bw}" height="100" data-act="ehbar" data-i="${i}"/></g>`;
    }).join('');
    const yl = [ymax, ymax / 2, 0].map(v => `<i style="top:${y(v)}%">${v ? kwh(v) : 0}</i>`).join('');
    const xl = Array.from({ length: R.n }, (_, i) => `<i>${esc(R.xl(i))}</i>`).join('');
    // the previous period's name: "November", "Sun 20 Dec", "7 – 13 Dec"…
    const PRg = d.prev?.R, dm = { day: 'numeric', month: 'short' };
    const pName = !PRg ? '' : p === 'day' ? fd(PRg.s, { weekday: 'short', day: 'numeric', month: 'short' }) : p === 'week' ? `${fd(PRg.s, dm)} – ${fd(new Date(PRg.e - 864e5), dm)}`
      : p === 'month' ? fd(PRg.s, PRg.s.getFullYear() === R.s.getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' }) : PRg.label;
    // still going: compared on the same days (hours) only
    const now = new Date(), going = R.e > now && R.s <= now, upto = going ? R.idx(now) : R.n - 1;
    // "Show all" (only while some devices are picked) comes first: always on the top row, never wrapped onto a line of its own
    const legend = (this._eh.sel ? `<button class="lg rst" data-act="ehreset">${ic('mdi:restore')}${tr("Show all")}</button>` : '')
      + [...series.map(x => `<span class="lg" data-act="ehdev" data-id="${x.id}"><i style="background:${x.c}"></i>${esc(x.n)}</span>`), `<span class="lg"><i style="background:#475569"></i>${tr(SH.devices ? "Other" : "Used")}</span>`,
        ...(P ? [`<span class="lg"><i class="prev"></i>${esc(pName)}${going ? ` (${tr('same days')})` : ''}</span>`] : [])].join('');
    // the device list: the whole period, or (a bar picked) that hour / day / month only; sub-devices under their parent
    const at = x => b == null ? x.t : x.a[b], usedB = b == null ? used : d.home[b];
    const list = b == null ? devs : nestDevices(devs.map(x => ({ ...x, t: at(x) }))).list;
    const mx = Math.max(0.01, ...list.map(at)), tracked = sum(list.filter(x => roots.has(x.id)).map(at)), den = Math.max(usedB, tracked, 0.01), un = usedB - tracked;
    // what each device cost: its share of the period's grid cost (solar used at home cost nothing), so they add up to the bill
    const gC = SH.cost && SH.device_cost && b == null && d.cost?.in > 0 ? d.cost.in / Math.max(used, tracked, 0.01) : null, dC = v => (gC != null && v * gC >= 0.005 ? `<small class="ehdc">${this._money(v * gC)}</small>` : '');
    const rows = list.map(x => { const on = sel.includes(x.id), v = at(x); return `<div class="crow ehrow ${on ? 'on' : ''}${v < 0.005 ? ' zero' : ''}${x.depth ? ' sub' : ''}" data-act="ehdev" data-id="${x.id}" style="--c:${x.c}${x.depth ? `;--d:${x.depth}` : ''}"><span class="cn">${ic(x.i)}<span>${esc(x.n)}</span></span><div class="bar"><i style="width:${(v / mx * 100).toFixed(1)}%;background:${x.c}"></i></div><b>${kU(v)}${dC(v)}</b><em>${Math.round(v / den * 100)}%</em></div>`; }).join('')
      + (un > (b == null ? 0.05 : 0.005) ? `<div class="crow ehrow untr"><span class="cn">${ic('mdi:home-outline')}<span>${tr("Untracked")}</span></span><div class="bar"><i style="width:${(un / Math.max(mx, un) * 100).toFixed(1)}%;background:#475569"></i></div><b>${kU(un)}${dC(un)}</b><em>${Math.round(un / den * 100)}%</em></div>` : '');
    const net = b == null ? 0 : d.gi[b] - d.go[b];
    const dhead = b == null
      ? `<div class="ehdh"><div class="dsec">${tr("Devices · tap to show in chart")}</div><span class="mu">${tr("Tap a bar to see its use")}</span></div>`
      : `<div class="ehdh on"><div><b>${esc(R.bl(b))}</b><span>${tr('{0} kWh used', kwh(d.home[b]))} · ${net < 0 ? `<i class="green">${tr('net exported {0}', kU(-net))}</i>` : `<i class="blue">${tr('net imported {0}', kU(net))}</i>`}</span></div>
        <button class="ehx0" data-act="ehbar" data-i="${b}" aria-label="${tr("Show the whole period")}">${ic('mdi:close')}${tr("Whole period")}</button></div>`;
    // the period's cost: grid cost, what the export paid, the net, and what solar saved (solar used at home × the import price)
    const C = SH.cost ? d.cost : null, giT = sum(d.gi), goT = sum(d.go), soT = sum(d.so);
    const costRow = !C ? '' : (() => {
      const netC = C.in - (C.out || 0), price = giT > 0.01 ? C.in / giT : null, saved = price != null && soT > 0.01 ? Math.max(0, soT - goT) * price : null;
      return `<div class="ehcost${C.out != null ? '' : ' two'} ehpn">
        <div data-act="more" data-id="${H.costIn[0] || H.gridIn || ''}"><span>${tr('Grid cost')}</span><b class="red">${this._money(C.in)}</b></div>
        ${C.out != null ? `<div data-act="more" data-id="${H.costOut[0] || H.gridOut || ''}"><span>${tr('Export income')}</span><b class="green">${this._money(-C.out)}</b></div>` : ''}
        <div><span>${tr('Net cost')}</span><b class="amber">${this._money(netC)}</b>${saved != null && saved > 0.005 ? `<em>${tr('{0} saved by solar', this._money(saved))}</em>` : ''}</div></div>`;
    })();
    // the gauges: self-sufficiency and solar used at home (with solar or a battery), the low-carbon share (Electricity Maps)
    const G = gauges({ used, gi: giT, go: goT, so: soT });
    const ring = (pct, col, label, sub, id) => `<div class="gauge" ${id ? `data-act="more" data-id="${id}"` : ''}><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" pathLength="100" class="gtrack"/><circle cx="20" cy="20" r="15" pathLength="100" class="gval" style="stroke:${col};stroke-dasharray:${(pct * 0.75).toFixed(1)} 100"/></svg>
      <b>${pct}<small>%</small></b><span>${label}</span><small>${sub}</small></div>`;
    const gs = [
      ...(SH.gauges && (sun || bat) && G.self != null ? [ring(G.self, '#a78bfa', tr('Self-sufficiency'), tr('of use not from the grid'))] : []),
      ...(SH.gauges && sun && G.solar != null ? [ring(G.solar, '#fbbf24', tr('Solar used at home'), tr('not exported'))] : []),
      ...(SH.low_carbon && d.low ? [ring(d.low.pct, '#34d399', tr('Low-carbon'), tr('{0} of {1}', kwh(d.low.low), kU(used)), this._co2Id())] : []),
    ];
    // one panel at a time under the date: Summary (totals, net grid), Cost, Solar (the gauges)
    const tabs = [['sum', tr('Summary')], ...(costRow ? [['cost', tr('Cost')]] : []), ...(gs.length ? [['solar', tr(sun ? 'Solar' : gs.length === 1 && d.low && SH.low_carbon ? 'Low-carbon' : 'Self-sufficiency')]] : [])];
    this._ehTabs = tabs.length > 1 ? tabs : null;
    const tab = this._ehTabs?.some(x => x[0] === this._ehTab) ? this._ehTab : 'sum', pn = k => `ehpn${k === tab ? ' on' : ''}`;
    const gaugeRow = gs.length ? `<div class="gauges ${pn('solar')}">${gs.join('')}</div>` : '';
    // Compare: up or down, over the same days (hours) as the period so far
    const cmpLine = !P ? '' : (() => {
      const CS = compareSum(d.home, P.home, upto), dn = CS.pct != null && CS.pct < 0;
      const txt = going ? tr(p === 'day' ? '{0} so far, vs {1} by the same time on {2}' : '{0} so far, vs {1} on the same days of {2}', kU(CS.cur), `<b>${kU(CS.prev)}</b>`, esc(pName))
        : tr(p === 'day' ? '{0}, vs {1} on {2}' : '{0}, vs {1} in {2}', kU(CS.cur), `<b>${kU(CS.prev)}</b>`, esc(pName));
      // on one line ("36.4 kWh vs 37.4 kWh · Sun, Dec 20"); the long way as its tooltip
      const short = tr('{0} vs {1} · {2}', kU(CS.cur), `<b>${kU(CS.prev)}</b>`, esc(pName));
      return `<div class="ehcmpl ${dn ? 'down' : 'up'}" title="${esc(txt.replace(/<[^>]+>/g, ''))}">${ic(dn ? 'mdi:arrow-down' : 'mdi:arrow-up')}${CS.pct != null ? `<strong>${bidi(`${CS.pct > 0 ? '+' : CS.pct < 0 ? '−' : ''}${Math.abs(CS.pct)} %`)}</strong>` : ''}<span class="sht">${short}</span></div>`;
    })();
    // gas & water: the period's total, its cost, the change vs the period before, small bars
    const gw = !SH.gas_water ? '' : [['gas', 'mdi:fire', tr('Gas'), '#fb923c'], ['water', 'mdi:water', tr('Water'), '#38bdf8']].map(([k, icon, name, col]) => {
      const M = d[k]; if (!M) return '';
      const unit = this.s(M.id)?.attributes?.unit_of_measurement || 'm³', T = sum(M.a), pa = d.prev?.[k];
      const ch = pa ? compareSum(M.a, pa, upto).pct : null, mxx = Math.max(0.0001, ...M.a), fmt = v => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
      const perDay = k === 'water' && days >= 1 ? (u => { const L = /^m³|m3$/i.test(u) ? T * 1000 / days : /^l$/i.test(u) ? T / days : null; return L != null ? tr('{0} L / day', Math.round(L)) : ''; })(unit) : '';
      const subs = [M.cost != null ? this._money(M.cost) : '', ch != null ? tr('{0} vs {1}', `${ch > 0 ? '+' : ch < 0 ? '−' : ''}${Math.abs(ch)} %`, esc(pName)) : '', perDay].filter(Boolean).join(' · ');
      return `<div class="gwt" data-act="more" data-id="${M.id}" style="--c:${col}"><div class="gwh">${ic(icon)}<span>${name}</span></div><b>${bidi(`${fmt(T)}<small>${esc(unit)}</small>`)}</b><small>${subs}</small>
        <div class="gwb">${M.a.map(v => `<i style="height:${v > 0 ? Math.max(4, v / mxx * 100).toFixed(0) : 0}%"></i>`).join('')}</div></div>`;
    }).join('');
    this._ehBody = `
      <div class="kpis ${['', 'one', 'two', '', 'four'][2 + !!sun + !!showOut]} eh4 ${pn('sum')}">
        <div data-act="more" data-id="${E.energy.current}"><span>${tr("Used")}</span><b>${kU(used)}</b></div>
        <div data-act="more" data-id="${H.gridIn}"><span>${tr("From Grid")}</span><b>${kU(giT)}</b></div>
        ${sun ? `<div data-act="more" data-id="${d.soTop || H.solar[0] || ''}"><span>${tr("Solar")}</span><b class="amber">${kU(soT)}</b></div>` : ''}
        ${showOut ? `<div data-act="more" data-id="${H.gridOut}"><span>${tr("Exported")}</span><b class="green">${kU(goT)}</b></div>` : ''}
      </div>
      ${tab === 'cost' ? costRow.replace('ehpn"', 'ehpn on"') : costRow}
      ${gaugeRow}
      ${(() => { // grid balance, as HA's "Grid energy balance": imported − exported
        const gi = giT, go = goT, net = gi - go, exp = net < 0, tot = Math.max(0.01, gi + go);
        return `<div class="ehbal ${exp ? 'exp' : 'imp'} ${pn('sum')}" data-act="more" data-id="${exp ? H.gridOut : H.gridIn}" title="${esc(`${tr("Imported")} ${kwh(gi)} kWh · ${tr("Exported")} ${kwh(go)} kWh`)}">
          <div class="ehbal-t">${ic(exp ? 'mdi:transmission-tower-export' : 'mdi:transmission-tower-import')}<span>${exp ? tr("Net Exported") : tr("Net Imported")}</span><b>${kwh(Math.abs(net))}<small>kWh</small></b></div>
          <div class="ehbal-bar"><i class="in" style="width:${(gi / tot * 100).toFixed(1)}%"></i><i class="out" style="width:${(go / tot * 100).toFixed(1)}%"></i></div></div>`;
      })()}
      ${cmpLine}
      <div class="ehchart"><div class="ehy">${yl}</div><svg viewBox="0 0 ${R.n * bw} 100" preserveAspectRatio="none">
        ${[0, 50, 100].map(v => `<line x1="0" x2="${R.n * bw}" y1="${v}" y2="${v}" class="gl"/>`).join('')}${bars}</svg>
        <div class="ehx" style="grid-template-columns:repeat(${R.n},1fr)">${xl}</div></div>
      <div class="ehlg">${legend}</div>
      ${gw ? `<div class="gws">${gw}</div>` : ''}
      ${SH.devices ? `${dhead}
      <div class="cons eh">${rows || `<div class="sk-empty">${tr("No device data for this period")}</div>`}</div>` : ''}`;
    return head() + `<div class="ehwrap">${this._ehBody}</div>`;
  }
  // Power chart under the live flow (Energy tab): today from midnight in 5-minute steps.
  // Above zero: solar used at home (amber), battery out (teal) and grid import (blue), their top = home use (dashed line);
  // below zero: into the battery (teal), then exported solar (green). Drag / hover to read values, tap a legend item to hide it.
  _sparkSVG() {
    const H = this._hist;
    if (!H) return `<div class="spk-load"><div class="spk-wrap"><div class="spk-y"></div><div class="spk skelchart">${Array.from({ length: 24 }, (_, i) => `<i style="height:${18 + ((i * 29) % 55)}%"></i>`).join('')}</div><div class="spk-x"></div></div>
      <div class="sk-lg">${skl('62%', 12)}</div>${skPill("Loading today's power…")}</div>`;
    const hide = this._spkHidden(), sun = this._hasSolar(), hasBat = this._batShown();
    const B = H.grid.length, now = new Date(), day0 = H.day0;
    const nowI = clamp(Math.floor((now - day0) / 3e5), 0, B - 1);
    // series (W); the bucket for "now" follows the live sensors
    const gr = H.grid.slice(), so = H.solar.slice(), bo = (H.bo || []).slice(), bi = (H.bi || []).slice();
    const lg = this.n(E.energy.grid), ls = this._solW(), lb = hasBat ? this._batW() : null;
    if (lg != null) gr[nowI] = lg; if (ls != null) so[nowI] = Math.max(0, ls); if (lb != null) { bo[nowI] = Math.max(0, lb); bi[nowI] = Math.max(0, -lb); }
    const S = [], Bt = [], I = [], C = [], X = [], Hm = [];
    for (let i = 0; i < B; i++) {
      if (i > nowI || gr[i] == null || so[i] == null) { S.push(null); Bt.push(null); I.push(null); C.push(null); X.push(null); Hm.push(null); continue; }
      const q = powerSplit(gr[i], so[i], hasBat ? bo[i] || 0 : 0, hasBat ? bi[i] || 0 : 0);
      S.push(q.S); Bt.push(q.B); I.push(q.I); C.push(q.C); X.push(q.X); Hm.push(q.home);
    }
    const vis = k => !hide.has(k) && (k !== 'battery' || hasBat);
    const top = i => (vis('solar') ? S[i] : 0) + (vis('battery') ? Bt[i] : 0) + (vis('import') ? I[i] : 0);
    const bot = i => (vis('battery') ? C[i] : 0) + (vis('export') ? X[i] : 0);
    let maxP = 0, minN = 0, pk = -1;
    for (let i = 0; i <= nowI; i++) {
      if (S[i] == null) continue;
      maxP = Math.max(maxP, top(i), vis('home') ? Hm[i] : 0);
      minN = Math.max(minN, bot(i));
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
    const sTop = i => vis('solar') ? S[i] : 0, bTop = i => sTop(i) + (vis('battery') ? Bt[i] : 0), cBot = i => -(vis('battery') ? C[i] : 0);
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
        <span><i style="background:#fbbf24"></i>${tr("Solar")} ${fmtW(S[ci] + X[ci] + Math.min(C[ci], Math.max(0, so[ci] || 0)))}</span>
        ${hasBat ? `<span><i style="background:${BAT_C}"></i>${tr('Battery')} ${fmtW(Bt[ci] || C[ci])}${C[ci] > 5 ? ` · ${tr('charging')}` : Bt[ci] > 5 ? ` · ${tr('discharging')}` : ''}</span>` : ''}
        <span><i style="background:#60a5fa"></i>${tr("Grid")} ${fmtW(I[ci])}</span>
        <span><i style="background:#34d399"></i>${tr("Exported")} ${fmtW(X[ci])}</span><span><i class="dash"></i>${homeL} ${fmtW(Hm[ci])}</span></div>`;
    const leg = (k, col, name, cls = '') => `<button class="${hide.has(k) ? 'off' : ''}" data-act="spk" data-k="${k}"><i class="${cls}" style="background:${col}"></i>${name}</button>`;
    return `<div class="spk-wrap">
      <div class="spk-y"><i>${yl.map(t => t.replace(/<[^>]+>/g, '')).sort((a, b) => b.length - a.length)[0] || ''}</i>${yl.join('')}</div>
      <div class="spk" data-spk="1">
        <svg viewBox="0 0 ${W} ${Ht}" preserveAspectRatio="none">
          <g class="spk-g">${grid.join('')}</g>
          ${[6, 12, 18].map(h => `<line class="spk-v" x1="${h / 24 * W}" x2="${h / 24 * W}" y1="0" y2="${Ht}"/>`).join('')}
          ${vis('solar') ? `<path d="${band(() => 0, sTop)}" fill="#fbbf24" fill-opacity=".8"/>` : ''}
          ${vis('battery') ? `<path d="${band(sTop, bTop)}" fill="${BAT_C}" fill-opacity=".75"/><path d="${band(cBot, () => 0)}" fill="${BAT_C}" fill-opacity=".6"/>` : ''}
          ${vis('import') ? `<path d="${band(bTop, i => bTop(i) + I[i])}" fill="#60a5fa" fill-opacity=".7"/>` : ''}
          ${vis('export') ? `<path d="${band(i => cBot(i) - X[i], cBot)}" fill="#34d399" fill-opacity=".65"/>` : ''}
          ${vis('home') ? `<path d="${line(i => Hm[i])}" fill="none" stroke="#e7ecf6" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>` : ''}
          <line class="spk-now" x1="${x(nowI)}" x2="${x(nowI)}" y1="0" y2="${Ht}"/>
        </svg>
        ${pk >= 0 && vis('home') ? `<div class="spk-pk" style="left:${pct(pk)}%;top:${(y(Hm[pk]) / Ht * 100).toFixed(2)}%"><em>${fmtW(Hm[pk])}</em></div>` : ''}
        ${tip}
      </div>
      <div class="spk-x">${[0, 6, 12, 18, 24].map(hh).join('')}</div>
    </div>
    <div class="sk-lg">${sun ? leg('solar', '#fbbf24', tr('Solar')) : ''}${hasBat ? leg('battery', BAT_C, tr('Battery')) : ''}${leg('import', '#60a5fa', tr('Grid'))}${sun || X.some(v => v > 0) ? leg('export', '#34d399', tr('Exported')) : ''}${leg('home', 'transparent', homeL, 'dash')}
      <span>${pk >= 0 ? `${tr('Peak')} ${fmtW(Hm[pk])} · ${bidi(fmt(pk))}` : ''}</span></div>`;
  }
  // Today's power chart from the SAME data as HA's Energy dashboard: the grid in / out, solar and battery energy
  // meters' 5-minute statistics (kWh per 5 min × 12 = average kW). The live sensors fill the current step.
  async _loadHistory() {
    if (!this._hass) return;
    try {
      if (this._eprefs === undefined && E.energy.mode !== 'own') { try { this._eprefs = await this._hass.callWS({ type: 'energy/get_prefs' }); } catch (e) { this._eprefs = null; } }
      const S = this._eSrc(), end = new Date(), day0 = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      const ids = [...S.gridIns, ...S.gridOuts, ...S.solar, ...S.batIn, ...S.batOut];
      const r = await this._stats({ type: 'recorder/statistics_during_period', start_time: day0.toISOString(), end_time: end.toISOString(), statistic_ids: uniqIds(ids), period: '5minute', types: ['change'], units: { energy: 'kWh' } });
      const B = 288, nowI = Math.min(B - 1, Math.floor((end - day0) / 3e5));
      const ser = id => {
        const a = new Array(B).fill(null); let last = -1;
        for (const row of r[id] || []) {
          const t = typeof row.start === 'number' ? row.start : Date.parse(row.start), i = Math.floor((t - day0) / 3e5);
          if (i < 0 || i >= B) continue; const c = row.change || 0;
          a[i] = inMeter(c, 5 / 60) ? c * 12000 : 0; last = Math.max(last, i); // W; more than a meter can count = it started over
        }
        for (let i = 0; i <= last; i++) if (a[i] == null) a[i] = 0;  // no row inside the day = nothing counted
        for (let i = last + 1; i <= nowI; i++) a[i] = last >= 0 ? a[last] : null; // steps not compiled yet: hold the last one
        return a;
      };
      const many = list => list.length ? sumSeries(list.map(ser)) : new Array(B).fill(null);
      const gi = many(S.gridIns), go = S.gridOuts.length ? many(S.gridOuts) : new Array(B).fill(0).map((v, i) => gi[i] == null ? null : 0), so = many(S.solar);
      const bo = many(S.batOut), bi = many(S.batIn);
      this._hist = { day0, grid: gi.map((v, i) => v == null || go[i] == null ? null : v - go[i]), solar: so.map(v => v == null ? 0 : v), bo: bo.map(v => v ?? 0), bi: bi.map(v => v ?? 0) };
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
const uniqIds = a => [...new Set(a.filter(Boolean))];
