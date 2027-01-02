// Sweet Home — Calendar & To-do (`panels.calendar`): the picked calendars and to-do lists, on their own tab.
// - The Calendar card: a month (with the picked day's events under it), a week or a day (hour grid), ‹ › and Today,
//   each calendar shown / hidden with its chip, an event's details in a pop-up, and new events (calendar.create_event).
// - The To-do card: a list's open items (late ones first), tick them off, add one (with a due date, and a time where the
//   list takes one), the done ones folded, Clear done.
// - Outside the tab: a header badge lit while something is on today and / or tomorrow (as picked), the Today & tomorrow
//   card on the Home tab (`home`, on by default: today's and tomorrow's events, "Put out tonight" for a bin due tomorrow,
//   and the to-do items due by then), a Next up tile (when that card is off) and a To-do tile in At a glance, and a
//   counter on the tab while something is on today.
// The events come from Home Assistant's calendar API, the items from its to-do WebSocket API; dates, sorting, the hour
// grid's layout and colours are in src/calendar.js.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr, uiLang } from '../i18n.js';
import { E, esc, ic, bidi } from '../core.js';
import { calItems, calDue, dayKey, calRange, onDay, dayLayout, monthWeeks, viewRange, viewStep, weekStart, firstWeekday, addDays, midnight, ymd, hm, eventData, todoSort, todoDue, todoLate, dayOffset } from '../calendar.js';

const FRESH = 15 * 60e3; // the events are fetched again after 15 min (and when a calendar changes, and each new day)
const TD_FRESH = 5 * 60e3; // a to-do list: after 5 min (and when its count changes, and after each change made here)
const HOUR = 44; // px per hour in the week / day grid
const HIDE_KEY = 'sweet-home-cal-hidden'; // the calendars hidden with their chip, on this device
const AG_FOLD_KEY = 'sweet-home-agenda-folded'; // the Today & tomorrow card folded with its arrow, on this device
// Home Assistant's feature bits: calendars (create, delete) and to-do lists (create, delete, update, due date, due time, description)
const CAL_CREATE = 1, CAL_DELETE = 2;
const TD_CREATE = 1, TD_DELETE = 2, TD_UPDATE = 4, TD_DUE_DATE = 16, TD_DUE_TIME = 32;
const feat = (st, bit) => !!((Number(st?.attributes?.supported_features) || 0) & bit);
// a place on a map: Apple Maps on Apple devices, Google Maps elsewhere (both open the maps app on a phone)
const mapUrl = q => (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent || '') ? 'https://maps.apple.com/?q=' : 'https://www.google.com/maps/search/?api=1&query=') + encodeURIComponent(q);
const parseYmd = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };

export class CalendarPanels {
  _calOn() { return !!E.calendar?.cal && this._config?.panels?.calendar !== false; }
  _todoOn() { return !!E.calendar?.todo && this._config?.panels?.calendar !== false; }
  // the way into the tab (header badge, tiles): the Calendar card, or the To-do card
  _calAct(to = 'calendar') { return `data-act="tab" data-tab="calendar" data-to="${to}"`; }

  /* ---------- the upcoming events: header badge, Next up tile, the tab's counter ---------- */

  // what the events were fetched for: the calendars, how far ahead, the day, and each calendar's state (it changes
  // when its next event does, or when an event is added before it)
  _calSig() { const C = E.calendar; return [C.days, dayKey(new Date()), ...C.cals.map(c => `${c.id}@${this.s(c.id)?.last_updated || ''}`)].join('|'); }
  // fetch again when what the events were fetched for has changed, or they are 15 min old
  _calFresh() {
    if (!this._calOn() || this._calBusy) return;
    if (this._cal && this._cal.sig === this._calSig() && Date.now() - this._cal.at < FRESH) return;
    this._calBusy = true; setTimeout(() => this._loadCal(), 0);
  }
  // the events of the calendars from `start` to `end`, as sources for calItems / calRange
  _calFetch(start, end) {
    const q = `?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
    return Promise.all(E.calendar.cals.map(c => (this.s(c.id) && this._hass?.callApi ? this._hass.callApi('GET', `calendars/${c.id}${q}`).catch(() => []) : Promise.resolve([]))
      .then(events => ({ ...c, events: Array.isArray(events) ? events : [] }))));
  }
  async _loadCal() {
    const C = E.calendar, sig = this._calSig(), now = new Date();
    const start = midnight(now), end = addDays(start, Math.max(2, C.days)); // tomorrow always (the Today & tomorrow card)
    try { this._cal = { at: Date.now(), sig, sources: await this._calFetch(start, end) }; } catch (e) { this._cal = { at: Date.now(), sig, sources: [] }; }
    this._calBusy = false;
    this._calPaint();
  }
  // the badge, the tiles, the tab's counter and the tab, drawn again (new events, or the clock moved on)
  _calPaint() { this._rerender('hdr', 'glance', 'agenda', 'tabs', 'calendar'); if (this._info === 'calev') this._renderInfo(); }
  // each minute: an event that is over goes; a new day fetches again (and the to-do lists' late items)
  _calTick() {
    if (this._todoOn()) { this._rerender('todo', 'glance', 'agenda'); }
    if (!this._calOn() || !this._cal) return;
    if (this._cal.sig !== this._calSig()) this._calFresh(); else this._calPaint();
  }
  // fetched events with each calendar as it is set now (a colour or name changed in the card editor shows at once; a
  // calendar no longer picked goes)
  _calSrc(sources) { const C = E.calendar.cals; return (sources || []).map(s => { const c = C.find(x => x.id === s.id); return c && { ...c, events: s.events }; }).filter(Boolean); }
  _calItems(days = E.calendar.days, opts) { return this._cal ? calItems(this._calSrc(this._cal.sources), new Date(), days, opts) : null; }
  // today's events still to come or going on (the tab's counter)
  _calToday() { if (!this._calOn()) return 0; this._calFresh(); return (this._calItems() || []).filter(x => x.day === 0).length; }
  // "Today", "Tomorrow", "Tue 8"
  _calDay(x) {
    if (x.day === 0) return tr('Today'); if (x.day === 1) return tr('Tomorrow');
    const L = uiLang(); // "Tue 8" (the browser writes "8 Tue" in English)
    return `${x.start.toLocaleDateString(L, { weekday: 'short' })} ${x.start.toLocaleDateString(L, { day: 'numeric' })}`;
  }
  _calTime(d) { return d.toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' }); }

  // the header badge: lit (in the event's colour) while something is on today / tomorrow, as picked; else the next
  // event. Either way it opens the Calendar tab.
  _rCalChip() {
    if (!this._calOn()) return '';
    this._calFresh();
    const items = this._calItems(); if (!items) return '';
    const due = calDue(items, E.calendar.badge);
    if (due.length) {
      const x = due[0], more = due.length > 1 ? ` +${due.length - 1}` : '';
      const txt = tr(x.day === 0 ? '{0} today' : '{0} tomorrow', x.name) + more;
      return `<div class="chip calchip due" style="--c:${x.color}" ${this._calAct()} title="${esc(txt)}">${ic(x.icon)}<span>${bidi(esc(txt))}</span></div>`;
    }
    const x = items[0], txt = x ? tr('Next: {0} · {1}', x.name, this._calDay(x)) : tr('Nothing coming up');
    return `<div class="chip calchip" style="--c:${x ? x.color : '#94a3b8'}" ${this._calAct()} title="${esc(txt)}">${ic('mdi:calendar-month-outline')}<span>${bidi(esc(txt))}</span></div>`;
  }
  // the At a glance tiles: the next event (one due today / tomorrow lit), and the to-do lists
  _calTile() {
    let out = ''; if (this._cardHidden('agenda')) return out; // hidden from this person: not here either
    if (this._calOn() && this._secOff('agenda')) { // the Today & tomorrow card shows it instead
      const items = this._calItems();
      if (items) {
        const x = items[0], due = x && calDue([x], E.calendar.badge).length;
        out += `<button class="gl${due ? ' due' : ''}" ${this._calAct()} data-kind="cal" style="--c:${x ? x.color : '#94a3b8'}"><span class="gi">${ic(x ? x.icon : 'mdi:calendar-month-outline')}</span><div><span>${tr('Next up')}</span><b>${x ? esc(x.name) : tr('Nothing coming up')}</b><em>${x ? esc(this._calDay(x) + (x.allDay ? '' : ' · ' + this._calTime(x.start))) : tr('Next {0} days', E.calendar.days)}</em></div></button>`;
      }
    }
    if (this._todoOn()) {
      const L = E.calendar.lists; L.forEach(l => this._tdFresh(l.id));
      const open = L.reduce((n, l) => n + (this._td?.[l.id]?.items ? todoSort(this._td[l.id].items).open.length : Number(this.v(l.id)) || 0), 0);
      const late = L.reduce((n, l) => n + (this._td?.[l.id]?.items ? todoSort(this._td[l.id].items).late : 0), 0);
      const next = L.flatMap(l => (this._td?.[l.id]?.items ? todoSort(this._td[l.id].items).open : [])).find(it => todoDue(it));
      const sub = late ? tr('{0} late', late) : next ? `${tr('Next: {0}', next.summary)}` : open ? L.map(l => l.name).join(' · ') : tr('All done');
      out += `<button class="gl${late ? ' due' : ''}" ${this._calAct('todo')} data-kind="todo" style="--c:${late ? '#fb7185' : '#34d399'}"><span class="gi">${ic(open ? 'mdi:clipboard-text-outline' : 'mdi:clipboard-check-outline')}</span><div><span>${tr('To-do')}</span><b>${open ? tr('{0} to do', open) : tr('All done')}</b><em>${esc(sub)}</em></div></button>`;
    }
    return out;
  }

  /* ---------- the Today & tomorrow card (Home tab) ---------- */

  // today's and tomorrow's events (today's finished ones greyed; a bin due tomorrow: Put out tonight) and the to-do items
  // due by tomorrow (late ones under Today); nothing more on: the next event further ahead. An event opens its details,
  // an item is ticked off here.
  _rAgenda() {
    const now = new Date(), cal = this._calOn(), todo = this._todoOn();
    if (cal) this._calFresh();
    const all = cal ? this._calItems(Math.max(2, E.calendar.days), { ended: true }) : [];
    const evs = (all || []).filter(x => x.day <= 1);
    this._agEvs = evs;
    const Ls = todo ? E.calendar.lists : [];
    Ls.forEach(l => this._tdFresh(l.id));
    const tasks = Ls.flatMap(l => (this._td?.[l.id]?.items ? todoSort(this._td[l.id].items).open : []).map(it => ({ l, it, d: todoDue(it) })))
      .filter(x => x.d && dayOffset(x.d.at, now) <= 1);
    const loading = (cal && !all) || Ls.some(l => !this._td?.[l.id]?.items);
    // its icon and name open the Calendar tab; the arrow folds / unfolds the list (remembered on this device)
    const folded = this._agFolded();
    const head = n => `<div class="ch"><button class="aglink" ${this._calAct(cal ? 'calendar' : 'todo')} title="${esc(tr('Open the calendar'))}">${ic('mdi:calendar-today-outline')}<h3>${tr('Today & tomorrow')}</h3></button>`
      + (folded && n ? `<span class="pill agcount">${n}</span>` : '')
      + `<button class="ibtn agfold" data-act="cal" data-do="agfold" aria-expanded="${!folded}" aria-label="${esc(tr(folded ? 'Show the list' : 'Hide the list'))}" title="${esc(tr(folded ? 'Show the list' : 'Hide the list'))}">${ic(folded ? 'mdi:chevron-down' : 'mdi:chevron-up')}</button></div>`;
    if (folded) return head(evs.filter(x => !x.done).length + tasks.length);
    const evRow = x => {
      const tonight = x.waste && x.day === 1; // a bin due tomorrow: the evening before is when it goes out
      const t = x.allDay ? tr('All day') : x.done ? `${this._calTime(x.start)} – ${this._calTime(x.end)}` : x.start < now ? tr('Until {0}', this._calTime(x.end)) : this._calTime(x.start);
      const sub = [E.calendar.cals.length > 1 ? x.calName : '', t, x.location].filter(Boolean).map(v => esc(v)).join(' · ');
      return `<div class="mrow calrow${tonight ? ' due' : ''}${x.done ? ' done' : ''}" style="--c:${x.color}" data-act="cal" data-do="agev" data-k="${evs.indexOf(x)}"><i class="cali">${ic(x.icon)}</i><span class="m2">${esc(x.name)}<small>${bidi(sub)}</small></span>${tonight ? `<b>${tr('Put out tonight')}</b>` : ''}</div>`;
    };
    const day = n => {
      const e = evs.filter(x => x.day === n), k = tasks.filter(x => (n === 0 ? dayOffset(x.d.at, now) <= 0 : dayOffset(x.d.at, now) === 1));
      if (!e.length && !k.length) return '';
      return `<div class="dsec">${tr(n === 0 ? 'Today' : 'Tomorrow')}</div>` + e.map(evRow).join('') + k.map(x => this._tdRow(x.l, x.it)).join('');
    };
    const body = day(0) + day(1);
    if (evs.some(x => !x.done) || tasks.length) return head() + body;
    if (loading) return head() + body + `<div class="empty">${ic('mdi:loading', 'spin')} ${tr('Loading…')}</div>`;
    const next = (all || []).find(x => x.day > 1);
    return head() + body + `<div class="empty">${ic('mdi:calendar-check-outline')} ${tr(body ? 'Nothing else on today or tomorrow.' : 'Nothing on today or tomorrow.')}</div>`
      + (next ? `<div class="mrow calrow" style="--c:${next.color}" ${this._calAct()}><i class="cali">${ic(next.icon)}</i><span class="m2">${esc(next.name)}<small>${tr('Next up')}</small></span><b>${bidi(esc(this._calDay(next)))}</b></div>` : '');
  }

  _agFolded() {
    if (this._agFold == null) { try { this._agFold = localStorage.getItem(AG_FOLD_KEY) === '1'; } catch (e) { this._agFold = false; } }
    return this._agFold;
  }

  /* ---------- the Calendar card: month, week, day ---------- */

  // the view (month / week / day), the date it shows, the day picked in the month, the hidden calendars
  _cwState() {
    const C = E.calendar;
    if (!this._cw) {
      let hidden = []; try { hidden = JSON.parse(localStorage.getItem(HIDE_KEY) || '[]'); } catch (e) { /* none */ }
      const today = midnight(new Date());
      this._cw = { cfg: C.view, view: C.view, date: today, sel: today, hidden: new Set(Array.isArray(hidden) ? hidden : []), scroll: true };
    } else if (this._cw.cfg !== C.view) Object.assign(this._cw, { cfg: C.view, view: C.view, scroll: true }); // another view picked in the card editor
    return this._cw;
  }
  _cwFirst() { return firstWeekday(this._hass?.locale); }
  _cwRange() { const W = this._cwState(); return viewRange(W.view, W.date, this._cwFirst()); }
  _cwKey() { const r = this._cwRange(); return `${ymd(r.start)}|${ymd(r.end)}`; }
  _cwSig() { return E.calendar.cals.map(c => `${c.id}@${this.s(c.id)?.last_updated || ''}`).join('|'); }
  // the events of the range shown: fetched once per range (kept for the ranges seen lately), again when a calendar changes or after 15 min
  _cwData() {
    const key = this._cwKey(), sig = this._cwSig(), C = (this._cwCache ||= new Map()), d = C.get(key);
    const fresh = d && d.sig === sig && Date.now() - d.at < FRESH;
    if (!fresh && !(this._cwBusy ||= new Set()).has(key)) {
      this._cwBusy.add(key);
      const r = this._cwRange();
      setTimeout(async () => {
        let sources = []; try { sources = await this._calFetch(r.start, r.end); } catch (e) { /* none */ }
        this._cwBusy.delete(key);
        C.set(key, { sig, at: Date.now(), sources });
        while (C.size > 12) C.delete(C.keys().next().value); // the oldest range seen goes
        if (this._cwKey() === key) this._rerender('calendar');
      }, 0);
    }
    return d || null;
  }
  // after an event is added or deleted: everything fetched again
  _cwReload() { this._cwCache = new Map(); this._cal = null; this._calFresh(); this._rerender('calendar'); }
  // the week / day grid opens scrolled to the morning (or to just before now, on today)
  _cwScroll() {
    const W = this._cw; if (!W?.scroll || W.view === 'month') return;
    const box = this.$('calendar')?.querySelector('.cwscroll'); if (!box) return;
    W.scroll = false;
    const r = this._cwRange(), now = new Date(), h = now >= r.start && now < r.end ? Math.min(16, Math.max(0, now.getHours() - 2)) : 7;
    box.scrollTop = h * HOUR;
  }
  _cwTitle() {
    const W = this._cwState(), L = uiLang();
    if (W.view === 'month') return W.date.toLocaleDateString(L, { month: 'long', year: 'numeric' });
    if (W.view === 'day') return W.date.toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' });
    const r = this._cwRange(), last = addDays(r.end, -1), o = { day: 'numeric', month: 'short', year: 'numeric' };
    try { return new Intl.DateTimeFormat(L, o).formatRange(r.start, last); } catch (e) { return `${r.start.toLocaleDateString(L, o)} – ${last.toLocaleDateString(L, o)}`; }
  }
  _rCalendar() {
    const W = this._cwState(), C = E.calendar, first = this._cwFirst();
    const d = this._cwData(), shown = C.cals.filter(c => !W.hidden.has(c.id));
    const r = this._cwRange(), evs = d ? calRange(this._calSrc(d.sources).filter(s => !W.hidden.has(s.id)), r.start, r.end) : [];
    this._cwEvs = evs;
    const VIEWS = [['month', 'Month', 'mdi:calendar-month-outline'], ['week', 'Week', 'mdi:calendar-week-outline'], ['day', 'Day', 'mdi:calendar-today-outline']];
    const canAdd = C.cals.some(c => feat(this.s(c.id), CAL_CREATE));
    const bar = `<div class="cwbar">
      <div class="cwnav"><button class="ibtn" data-act="cal" data-do="nav" data-d="-1" aria-label="${tr('Previous')}" title="${tr('Previous')}">${ic('mdi:chevron-left')}</button><button class="ibtn" data-act="cal" data-do="nav" data-d="1" aria-label="${tr('Next')}" title="${tr('Next')}">${ic('mdi:chevron-right')}</button>
        <button class="cwtoday" data-act="cal" data-do="today">${tr('Today')}</button></div>
      <h3 class="cwtitle">${esc(this._cwTitle())}${d ? '' : ic('mdi:loading', 'spin')}</h3>
      <div class="seg cwseg" role="tablist">${VIEWS.map(([k, n, i]) => `<button class="${W.view === k ? 'on' : ''}" data-act="cal" data-do="view" data-v="${k}" role="tab" aria-selected="${W.view === k}">${ic(i)}<span>${tr(n)}</span></button>`).join('')}</div>
      ${canAdd ? `<button class="ibtn cwadd" data-act="cal" data-do="add" aria-label="${tr('New event')}" title="${tr('New event')}">${ic('mdi:plus')}</button>` : ''}
    </div>`;
    const chips = C.cals.length > 1 ? `<div class="cwcals">${C.cals.map(c => { const on = !W.hidden.has(c.id); return `<button class="cwcal${on ? ' on' : ''}" style="--c:${c.color}" data-act="cal" data-do="cal" data-id="${c.id}" aria-pressed="${on}" title="${esc(on ? tr('Hide {0}', c.name) : tr('Show {0}', c.name))}"><i></i><span>${esc(c.name)}</span></button>`; }).join('')}</div>` : '';
    const body = !shown.length ? `<div class="empty">${ic('mdi:eye-off-outline')} ${tr('Every calendar is hidden: tap one above to show it.')}</div>`
      : W.view === 'month' ? this._cwMonth(evs, first) : this._cwGrid(evs, W.view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(weekStart(W.date, first), i)) : [W.date]);
    if (W.scroll && W.view !== 'month') setTimeout(() => this._cwScroll(), 0);
    return bar + chips + body;
  }
  // an event's time on a given day: All day, 10:00, 10:00 – 11:30, or Until 12:00 / From 22:00 for one that runs over days
  _cwWhen(x, day) {
    if (x.allDay) return tr('All day');
    const s = midnight(day), e = addDays(s, 1), a = x.start < s, b = x.end > e;
    if (a && b) return tr('All day');
    if (a) return tr('Until {0}', this._calTime(x.end));
    if (b) return tr('From {0}', this._calTime(x.start));
    return x.end > x.start ? `${this._calTime(x.start)} – ${this._calTime(x.end)}` : this._calTime(x.start);
  }
  _cwEvRow(x, day) {
    const i = this._cwEvs.indexOf(x), sub = [E.calendar.cals.length > 1 ? x.calName : '', this._cwWhen(x, day), x.location].filter(Boolean).map(s => esc(s)).join(' · ');
    const tonight = x.waste && dayOffset(x.start, new Date()) === 1; // a bin due tomorrow: the evening before is when it goes out
    return `<div class="mrow calrow${tonight ? ' due' : ''}" style="--c:${x.color}" data-act="cal" data-do="ev" data-k="${i}"><i class="cali">${ic(x.icon)}</i><span class="m2">${esc(x.name)}<small>${bidi(sub)}</small></span>${tonight ? `<b>${tr('Put out tonight')}</b>` : ''}</div>`;
  }
  _cwMonth(evs, first) {
    const W = this._cw, L = uiLang(), weeks = monthWeeks(W.date, first), now = new Date(), month = W.date.getMonth();
    const head = weeks[0].map(d => `<span>${esc(d.toLocaleDateString(L, { weekday: 'short' }))}</span>`).join('');
    const cells = weeks.map(wk => `<div class="cwwk">${wk.map(day => {
      const on = onDay(evs, day), cls = [day.getMonth() !== month ? 'out' : '', dayOffset(day, now) === 0 ? 'today' : '', +day === +W.sel ? 'chosen' : ''].filter(Boolean).join(' ');
      const pills = on.slice(0, 3).map(x => `<i class="cwe${x.allDay || x.start < midnight(day) ? ' ad' : ''}" style="--c:${x.color}">${x.allDay ? '' : `<em>${esc(hm(x.start < midnight(day) ? midnight(day) : x.start))}</em> `}${esc(x.name)}</i>`).join('');
      const lbl = `${day.toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' })}${on.length ? ' · ' + tr(on.length === 1 ? '1 event' : '{0} events', on.length) : ''}`;
      return `<button class="cwd${cls ? ' ' + cls : ''}" data-act="cal" data-do="day" data-day="${ymd(day)}" aria-label="${esc(lbl)}"><b>${day.getDate()}</b><span class="cwevs">${pills}</span>${on.length > 3 ? `<em class="cwmore">+${on.length - 3}</em>` : ''}</button>`;
    }).join('')}</div>`).join('');
    // the day picked: its events under the month
    const sel = onDay(evs, W.sel);
    const selName = dayOffset(W.sel, now) === 0 ? tr('Today') : dayOffset(W.sel, now) === 1 ? tr('Tomorrow') : W.sel.toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' });
    const agenda = `<div class="dsec cwsel">${esc(selName)}</div>` + (sel.length ? sel.map(x => this._cwEvRow(x, W.sel)).join('') : `<div class="empty">${ic('mdi:calendar-blank-outline')} ${tr('Nothing on this day.')}</div>`);
    return `<div class="cwmonth"><div class="cwwd">${head}</div>${cells}</div>${agenda}`;
  }
  // the week (7 days) or the day: all-day events on top, the others on the hour grid
  _cwGrid(evs, days) {
    const L = uiLang(), now = new Date(), single = days.length === 1;
    const head = single ? '' : `<div class="cwrow cwth"><span></span>${days.map(d => `<button class="cwhd${dayOffset(d, now) === 0 ? ' today' : ''}" data-act="cal" data-do="day" data-day="${ymd(d)}" data-v="day" aria-label="${esc(d.toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' }))}"><span>${esc(d.toLocaleDateString(L, { weekday: 'short' }))}</span><b>${d.getDate()}</b></button>`).join('')}</div>`;
    const ad = days.map(d => onDay(evs, d).filter(x => x.allDay || (x.start <= midnight(d) && x.end >= addDays(midnight(d), 1))));
    const allDay = ad.some(a => a.length) ? `<div class="cwrow cwad"><span class="cwgut">${tr('All day')}</span>${ad.map(a => `<div class="cwadc">${a.map(x => `<button class="cwe ad" style="--c:${x.color}" data-act="cal" data-do="ev" data-k="${this._cwEvs.indexOf(x)}">${esc(x.name)}</button>`).join('')}</div>`).join('')}</div>` : '';
    const hours = Array.from({ length: 23 }, (_, i) => `<span style="top:${(i + 1) * HOUR}px">${esc(new Date(2000, 0, 1, i + 1).toLocaleTimeString(L, { hour: 'numeric' }))}</span>`).join('');
    const cols = days.map(d => {
      const today = dayOffset(d, now) === 0;
      const blocks = dayLayout(evs, d).filter(b => !(b.ev.start <= midnight(d) && b.ev.end >= addDays(midnight(d), 1))).map(b => {
        const x = b.ev, short = b.dur < 45;
        return `<div class="cwev${short ? ' short' : ''}" role="button" tabindex="0" style="--c:${x.color};top:${b.top / 60 * HOUR}px;height:${Math.max(18, b.dur / 60 * HOUR - 2)}px;--l:${b.col / b.cols};--w:${1 / b.cols}" data-act="cal" data-do="ev" data-k="${this._cwEvs.indexOf(x)}" title="${esc(x.name + ' · ' + this._cwWhen(x, d))}"><b>${esc(x.name)}</b>${short ? '' : `<span>${bidi(esc(this._cwWhen(x, d)))}</span>${single && x.location ? `<span>${esc(x.location)}</span>` : ''}`}</div>`;
      }).join('');
      const nowLine = today ? `<i class="cwnow" style="top:${(now.getHours() * 60 + now.getMinutes()) / 60 * HOUR}px"></i>` : '';
      return `<div class="cwcol${today ? ' today' : ''}">${blocks}${nowLine}</div>`;
    }).join('');
    return `<div class="cwtg${single ? ' one' : ''}" style="--n:${days.length};--hr:${HOUR}px">${head}${allDay}<div class="cwscroll"><div class="cwrow cwgrid"><div class="cwhours">${hours}</div>${cols}</div></div></div>`;
  }

  // the taps of the Calendar card and its sheets (data-act="cal", data-do = what)
  _cwAct(t) {
    const W = this._cwState(), k = t.dataset.do;
    const go = (patch) => { Object.assign(W, patch); this._rerender('calendar'); };
    switch (k) {
      case 'view': if (W.view !== t.dataset.v) go({ view: t.dataset.v, date: W.view === 'month' ? W.sel : W.date, scroll: true }); break;
      case 'nav': { const date = viewStep(W.view, W.date, Number(t.dataset.d)); go({ date, sel: W.view === 'month' ? date : midnight(date), scroll: true }); break; }
      case 'today': { const d = midnight(new Date()); go({ date: d, sel: d, scroll: true }); break; }
      case 'day': { // a day in the month: its events under it (a day of the next / last month opens that month); a day's name in the week: that day
        const d = parseYmd(t.dataset.day); if (!d) break;
        if (t.dataset.v === 'day') go({ view: 'day', date: d, sel: d, scroll: true });
        else go({ sel: d, ...(d.getMonth() !== W.date.getMonth() ? { date: d } : {}) });
        break;
      }
      case 'cal': { // a calendar's chip: show / hide its events (remembered on this device)
        const id = t.dataset.id; W.hidden.has(id) ? W.hidden.delete(id) : W.hidden.add(id);
        try { localStorage.setItem(HIDE_KEY, JSON.stringify([...W.hidden])); } catch (e) { /* private mode */ }
        this._rerender('calendar'); break;
      }
      case 'ev': { const x = this._cwEvs?.[Number(t.dataset.k)]; if (!x) break; this._cwSel = x; this._openInfo('calev'); break; }
      case 'agev': { const x = this._agEvs?.[Number(t.dataset.k)]; if (!x) break; this._cwSel = x; this._openInfo('calev'); break; } // from the Today & tomorrow card
      case 'agfold': { // the Today & tomorrow card's arrow: the list folded / unfolded
        this._agFold = !this._agFolded();
        try { localStorage.setItem(AG_FOLD_KEY, this._agFold ? '1' : '0'); } catch (e) { /* private mode */ }
        this._rerender('agenda'); break;
      }
      case 'evmap': { const x = this._cwSel; if (x?.location) window.open(mapUrl(x.location), '_blank', 'noopener'); break; } // an event's place, on a map
      case 'add': this._cfOpen(); break;
      case 'fcal': this._cf.cal = t.dataset.id; this._renderInfo(); break;
      case 'fallday': this._cf.allDay = !this._cf.allDay; this._renderInfo(); break;
      case 'save': this._cfSave(); break;
      case 'evdel': { // a second tap deletes it
        const x = this._cwSel; if (!x?.uid || !this._armConfirm(t, 'calev', tr('Tap again to delete'))) return;
        const msg = { type: 'calendar/event/delete', entity_id: x.cal, uid: x.uid, ...(x.rid ? { recurrence_id: x.rid } : {}) };
        this._gate(this._viewKind('calendar', 'delete_event', { entity_id: x.cal }), () => this._hass.callWS(msg).then(() => true, e => { this.haptic('failure'); this._toast(e?.message || tr('That action failed'), true); return false; }), [x.cal])
          .then(ok => { if (!ok) return; this.haptic('success'); this._toast(tr('Event deleted')); this._closeSheet(); this._cwReload(); });
        break;
      }
    }
  }
  // an event's details (tapped on the month, week or day)
  _calEvSheet(head) {
    const x = this._cwSel; if (!x) return head('mdi:calendar', tr('Event'), '');
    const L = uiLang(), same = +midnight(x.start) === +midnight(new Date(x.end - (x.allDay ? 1 : 0)));
    const d = o => x.start.toLocaleDateString(L, o), long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const when = x.allDay
      ? (same ? d(long) : `${d(long)} – ${addDays(x.end, -1).toLocaleDateString(L, long)}`) + ' · ' + tr('All day')
      : same ? `${d(long)} · ${this._calTime(x.start)} – ${this._calTime(x.end)}` : `${d(long)} ${this._calTime(x.start)} – ${x.end.toLocaleDateString(L, long)} ${this._calTime(x.end)}`;
    const canDel = x.uid && feat(this.s(x.cal), CAL_DELETE);
    return head(x.icon, x.name, x.calName)
      + `<div class="mrow calrow" style="--c:${x.color}"><i class="cali">${ic('mdi:clock-outline')}</i><span class="m2">${bidi(esc(when))}${x.rrule || x.rid ? `<small>${tr('Repeats')}</small>` : ''}</span></div>`
      + (x.location ? `<div class="mrow calrow cwloc" role="button" tabindex="0" style="--c:${x.color}" data-act="cal" data-do="evmap" title="${esc(tr('Open on a map'))}"><i class="cali">${ic('mdi:map-marker-outline')}</i><span class="m2">${esc(x.location)}</span>${ic('mdi:open-in-new', 'cwgo')}</div>` : '')
      + (x.description ? `<div class="cwdesc">${esc(x.description)}</div>` : '')
      + (canDel ? `<button class="lrow cwdel" data-act="cal" data-do="evdel">${ic('mdi:trash-can-outline')}<span>${x.rid ? tr('Delete this occurrence') : tr('Delete event')}</span></button>`
        // e.g. CalDAV (iCloud, Nextcloud…): Home Assistant can add events there but not delete them
        : `<div class="sh-hint cwnodel">${ic('mdi:information-outline')} ${tr('Home Assistant can’t delete events from this calendar: delete it in the calendar’s own app.')}</div>`);
  }
  // New event: the day picked (or today), from the next hour for an hour, on the first calendar that takes new events
  _cfOpen() {
    const W = this._cwState(), now = new Date(), day = W.view === 'month' ? W.sel : W.date;
    const cals = E.calendar.cals.filter(c => feat(this.s(c.id), CAL_CREATE) && !W.hidden.has(c.id));
    const all = cals.length ? cals : E.calendar.cals.filter(c => feat(this.s(c.id), CAL_CREATE));
    // view only: the PIN before the form, rather than a form filled in and then refused
    const c0 = all[0]?.id, k = this._viewKind('calendar', 'create_event', c0 ? { entity_id: c0 } : {});
    if (!this._mayAct(k, c0 ? [c0] : [])) { this._gate(k, () => this._cfOpen(), c0 ? [c0] : []); return; }
    const h = dayOffset(day, now) === 0 ? Math.min(22, now.getHours() + 1) : 9;
    const s = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h), e = new Date(+s + 36e5);
    this._cf = { title: '', cal: all[0]?.id || '', allDay: false, sd: ymd(s), st: hm(s), ed: ymd(e), et: hm(e), loc: '', desc: '' };
    this._openInfo('caladd');
    setTimeout(() => this.$('sheet')?.querySelector('[data-calf=title]')?.focus(), 50);
  }
  // a field of the form typed in: kept, and the end moved along when the start passes it
  _cfInput(k, v) {
    const f = this._cf; if (!f) return;
    f[k] = v;
    if (k === 'sd' && f.ed < f.sd) { f.ed = f.sd; this._renderInfo(); }
    if ((k === 'sd' || k === 'st') && !f.allDay && f.ed === f.sd && f.et <= f.st && /^\d{2}:\d{2}$/.test(f.st)) {
      const [H, M] = f.st.split(':').map(Number), e = new Date(2000, 0, 1, H + 1, M); f.et = H >= 23 ? '23:59' : hm(e); this._renderInfo();
    }
  }
  _calAddSheet(head) {
    const f = this._cf || {}, cals = E.calendar.cals.filter(c => feat(this.s(c.id), CAL_CREATE));
    const field = (k, label, extra = '') => `<label class="cfl"><span>${tr(label)}</span><input data-calf="${k}" value="${esc(f[k] || '')}" ${extra}></label>`;
    return head('mdi:calendar-plus', tr('New event'), cals.find(c => c.id === f.cal)?.name || '')
      + field('title', 'Title', `placeholder="${esc(tr('e.g. Dentist'))}" enterkeyhint="next" autocomplete="off"`)
      + (cals.length > 1 ? `<div class="cwcals cfcals">${cals.map(c => `<button class="cwcal${f.cal === c.id ? ' on' : ''}" style="--c:${c.color}" data-act="cal" data-do="fcal" data-id="${c.id}" aria-pressed="${f.cal === c.id}"><i></i><span>${esc(c.name)}</span></button>`).join('')}</div>` : '')
      + `<button class="lrow cftog${f.allDay ? ' on' : ''}" data-act="cal" data-do="fallday" aria-pressed="${!!f.allDay}">${ic(f.allDay ? 'mdi:toggle-switch' : 'mdi:toggle-switch-off-outline')}<span>${tr('All day')}</span></button>`
      + `<div class="cfrow"><span>${tr('Starts')}</span><input type="date" data-calf="sd" value="${esc(f.sd)}" aria-label="${tr('Start date')}">${f.allDay ? '' : `<input type="time" data-calf="st" value="${esc(f.st)}" aria-label="${tr('Start time')}">`}</div>`
      + `<div class="cfrow"><span>${tr('Ends')}</span><input type="date" data-calf="ed" value="${esc(f.ed)}" min="${esc(f.sd)}" aria-label="${tr('End date')}">${f.allDay ? '' : `<input type="time" data-calf="et" value="${esc(f.et)}" aria-label="${tr('End time')}">`}</div>`
      + field('loc', 'Location', 'autocomplete="off"') + field('desc', 'Description', 'autocomplete="off"')
      + `<button class="lrow on rnsave" data-act="cal" data-do="save">${ic('mdi:check')}<span>${tr('Add event')}</span></button>`;
  }
  _cfSave() {
    const f = this._cf; if (!f) return;
    // the values as they are now in the fields (a field still focused may not have sent its last change)
    this.$('sheet')?.querySelectorAll('[data-calf]').forEach(el => { f[el.dataset.calf] = el.value; });
    if (!f.cal) { this._toast(tr('None of these calendars takes new events.'), true); return; }
    const data = eventData(f);
    if (!data) { this.haptic('failure'); this._toast(String(f.title || '').trim() ? tr('The end must be after the start.') : tr('Give the event a title.'), true); return; }
    this.call('calendar', 'create_event', { entity_id: f.cal, ...data }).then(ok => {
      if (!ok) return;
      this.haptic('success'); this._toast(tr('Event added'));
      if (this._info === 'caladd') this._closeSheet();
      const d = parseYmd(f.sd), W = this._cwState(); if (d) { W.sel = d; if (W.view === 'month' && d.getMonth() !== W.date.getMonth()) W.date = d; }
      setTimeout(() => this._cwReload(), 400); // Home Assistant can take a moment before the calendar has it
    });
  }

  /* ---------- the To-do card ---------- */

  // fetch a list's items again when its count changed, after 5 min, or when told to
  _tdFresh(id, force) {
    const st = this.s(id); if (!st || !this._hass?.callWS) return;
    const T = (this._td ||= {}), d = T[id], sig = `${st.state}@${st.last_updated}`;
    if (d?.busy || (!force && d && d.sig === sig && Date.now() - d.at < TD_FRESH)) return;
    T[id] = { ...(d || {}), busy: true };
    setTimeout(async () => {
      let items = d?.items || null;
      try { const r = await this._hass.callWS({ type: 'todo/item/list', entity_id: id }); items = Array.isArray(r?.items) ? r.items : []; } catch (e) { items = items || []; }
      T[id] = { sig, at: Date.now(), items, busy: false };
      this._rerender('todo', 'glance', 'agenda');
    }, 0);
  }
  _tdList() { const L = E.calendar.lists; return L.find(l => l.id === this._tdSel) || L[0]; }
  _tdDue(it) {
    const d = todoDue(it); if (!d) return '';
    const n = dayOffset(d.at, new Date()), L = uiLang();
    const day = n === 0 ? tr('Today') : n === 1 ? tr('Tomorrow') : n === -1 ? tr('Yesterday') : d.at.toLocaleDateString(L, { weekday: 'short', day: 'numeric', month: 'short' });
    return d.allDay ? day : `${day} · ${this._calTime(d.at)}`;
  }
  _tdRow(l, it) {
    const done = it.status === 'completed', late = todoLate(it), due = this._tdDue(it), d = todoDue(it), today = d && !done && !late && dayOffset(d.at, new Date()) === 0;
    const sub = [due, it.description].filter(Boolean).map(s => esc(s)).join(' · ');
    const can = feat(this.s(l.id), TD_UPDATE), del = feat(this.s(l.id), TD_DELETE);
    return `<div class="tdrow${done ? ' done' : ''}${late ? ' late' : ''}${today ? ' today' : ''}" style="--c:${l.color}"><button class="tdck" data-act="todo" data-do="tick" data-id="${l.id}" data-k="${esc(it.uid)}" role="checkbox" aria-checked="${done}" aria-label="${esc(it.summary)}"${can ? '' : ' disabled'}>${ic(done ? 'mdi:check-circle' : 'mdi:checkbox-blank-circle-outline')}</button><span class="m2">${esc(it.summary)}${sub ? `<small>${late ? ic('mdi:alert-circle-outline') : ''}${bidi(sub)}</small>` : ''}</span>`
      + (del ? `<button class="tddel" data-act="todo" data-do="del" data-id="${l.id}" data-k="${esc(it.uid)}" aria-label="${esc(tr('Delete {0}', it.summary))}" title="${esc(tr('Delete'))}">${ic('mdi:trash-can-outline')}</button>` : '') + '</div>';
  }
  _rTodo() {
    const Ls = E.calendar.lists, l = this._tdList(); if (!l) return '';
    Ls.forEach(x => this._tdFresh(x.id));
    const st = this.s(l.id), d = this._td?.[l.id], S = d?.items ? todoSort(d.items) : null;
    const count = x => { const y = this._td?.[x.id]; return y?.items ? todoSort(y.items).open.length : Number(this.v(x.id)) || 0; };
    const head = `<div class="ch">${ic('mdi:clipboard-check-outline')}<h3>${tr('To-do')}</h3>${S ? `<span class="pill" style="--c:${S.late ? '#fb7185' : l.color}">${S.late ? tr('{0} late', S.late) : S.open.length ? tr('{0} to do', S.open.length) : tr('All done')}</span>` : ''}</div>`;
    const lists = Ls.length > 1 ? `<div class="cwcals tdlists">${Ls.map(x => `<button class="cwcal${x.id === l.id ? ' on' : ''}" style="--c:${x.color}" data-act="todo" data-do="list" data-id="${x.id}" aria-pressed="${x.id === l.id}"><i></i><span>${esc(x.name)}</span><b>${count(x)}</b></button>`).join('')}</div>` : '';
    const N = this._tdNew || {}, canDate = feat(st, TD_DUE_DATE) || feat(st, TD_DUE_TIME), canTime = feat(st, TD_DUE_TIME);
    const when = canDate ? `<span class="tdwhen"><input type="date" data-todof="due" value="${esc(N.due || '')}" aria-label="${tr('Due date')}" title="${tr('Due date')}">${canTime ? `<input type="time" data-todof="time" value="${esc(N.time || '')}" aria-label="${tr('Due time')}" title="${tr('Due time')}">` : ''}</span>` : '';
    const add = feat(st, TD_CREATE) ? `<div class="tdadd"><input data-todof="text" value="${esc(N.text || '')}" placeholder="${esc(tr('Add to {0}…', l.name))}" aria-label="${esc(tr('Add to {0}…', l.name))}" enterkeyhint="done" autocomplete="off">${when}<button class="ibtn" data-act="todo" data-do="add" aria-label="${tr('Add')}" title="${tr('Add')}">${ic('mdi:plus')}</button></div>` : '';
    if (!S) return head + lists + add + `<div class="empty">${ic('mdi:loading', 'spin')} ${tr('Loading…')}</div>`;
    const open = S.open.length ? S.open.map(it => this._tdRow(l, it)).join('') : `<div class="empty">${ic('mdi:check-all')} ${tr('Nothing to do on {0}.', l.name)}</div>`;
    const showDone = this._tdDone?.has(l.id);
    const done = S.done.length ? `<div class="tddh"><button class="tddone" data-act="todo" data-do="done" data-id="${l.id}" aria-expanded="${!!showDone}">${ic(showDone ? 'mdi:chevron-down' : 'mdi:chevron-right')}<span>${tr('Done ({0})', S.done.length)}</span></button>${showDone && feat(st, TD_DELETE) ? `<button class="tdclear" data-act="todo" data-do="clear" data-id="${l.id}">${ic('mdi:broom')}<span>${tr('Clear done')}</span></button>` : ''}</div>`
      + (showDone ? S.done.map(it => this._tdRow(l, it)).join('') : '') : '';
    return head + lists + add + `<div class="tditems">${open}</div>` + done;
  }
  // the taps of the To-do card (data-act="todo", data-do = what)
  _todoAct(t) {
    const k = t.dataset.do, id = t.dataset.id;
    switch (k) {
      case 'list': this._tdSel = id; this._tdNew = null; this._rerender('todo'); break;
      case 'done': { const S = (this._tdDone ||= new Set()); S.has(id) ? S.delete(id) : S.add(id); this._rerender('todo'); break; }
      case 'tick': { // ticked off at once on screen; Home Assistant's answer follows
        const d = this._td?.[id], it = d?.items?.find(x => x.uid === t.dataset.k); if (!it) break;
        const status = it.status === 'completed' ? 'needs_action' : 'completed', was = it.status;
        it.status = status; this._rerender('todo', 'glance', 'agenda');
        if (status === 'completed') this.haptic('success');
        this.call('todo', 'update_item', { entity_id: id, item: it.uid, status }).then(ok => { if (!ok) { it.status = was; this._rerender('todo', 'glance', 'agenda'); } this._tdFresh(id, true); });
        break;
      }
      case 'add': this._tdAdd(); break;
      case 'del': { // a second tap deletes it
        const d = this._td?.[id], it = d?.items?.find(x => x.uid === t.dataset.k); if (!it || !this._armConfirm(t, 'tddel:' + id + ':' + it.uid, tr('Tap again to delete'))) return;
        this.call('todo', 'remove_item', { entity_id: id, item: it.uid }).then(ok => {
          if (ok) { d.items = d.items.filter(x => x !== it); this._toast(tr('Item deleted')); this._rerender('todo', 'glance', 'agenda'); }
          this._tdFresh(id, true);
        });
        break;
      }
      case 'clear': {
        if (!this._armConfirm(t, 'tdclear:' + id, tr('Tap again to clear the done ones'))) return;
        this.call('todo', 'remove_completed_items', { entity_id: id }).then(ok => { if (ok) this._toast(tr('Done items cleared')); this._tdFresh(id, true); });
        break;
      }
    }
  }
  // view only: the Add a task fields ask for the PIN when they are tapped, rather than taking a task and then refusing it
  _tdGuard(el) {
    const l = el?.matches?.('[data-todof]') && this._tdList(); if (!l) return;
    const k = this._viewKind('todo', 'add_item', { entity_id: l.id }); if (this._mayAct(k, [l.id])) return;
    const f = el.dataset.todof; el.blur();
    this._gate(k, () => setTimeout(() => this.$('todo')?.querySelector(`[data-todof=${f}]`)?.focus(), 50), [l.id]);
  }
  _tdAdd() {
    const l = this._tdList(); if (!l) return;
    const box = this.$('todo'), N = (this._tdNew ||= {});
    box?.querySelectorAll('[data-todof]').forEach(el => { N[el.dataset.todof] = el.value; });
    const item = String(N.text || '').trim(); if (!item) { box?.querySelector('[data-todof=text]')?.focus(); return; }
    const data = { entity_id: l.id, item };
    // a date (and a time, where the list takes one: a time with no date is today's); a list that only takes a date and
    // time: 9:00 when no time is given
    const st = this.s(l.id), time = /^\d{2}:\d{2}$/.test(N.time || '') && feat(st, TD_DUE_TIME) ? N.time : '';
    const due = /^\d{4}-\d{2}-\d{2}$/.test(N.due || '') ? N.due : time ? ymd(new Date()) : '';
    if (due) { if (!time && feat(st, TD_DUE_DATE)) data.due_date = due; else data.due_datetime = `${due} ${time || '09:00'}:00`; }
    // the fields emptied at once (the card is not drawn again when its HTML is the same, so not through a redraw)
    const fill = v => box?.querySelectorAll('[data-todof]').forEach(el => { el.value = v[el.dataset.todof] || ''; });
    this._tdNew = {}; fill({}); this._rerender('todo');
    this.call('todo', 'add_item', data).then(ok => {
      if (!ok) { this._tdNew = { text: item, due: N.due, time: N.time }; fill(this._tdNew); this._rerender('todo'); return; }
      this.haptic('success'); this._tdFresh(l.id, true);
      setTimeout(() => this.$('todo')?.querySelector('[data-todof=text]')?.focus(), 30); // ready for the next one
    });
  }
}
