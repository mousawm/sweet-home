// Sweet Home — Calendar (`panels.calendar`): the upcoming events of the picked calendars. A badge in the header (lit
// when something is on today and / or tomorrow, as picked) opens them as a pop-up, or they show as the Upcoming card
// on the Home tab (`show: card`), with a tile in At a glance. The events come from Home Assistant's calendar API;
// sorting, grouping and colours are in src/calendar.js.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr, uiLang } from '../i18n.js';
import { E, esc, ic, bidi } from '../core.js';
import { calItems, calDue, calGroups, dayKey } from '../calendar.js';

const FRESH = 15 * 60e3; // the events are fetched again after 15 min (and when a calendar changes, and each new day)

export class CalendarPanels {
  _calOn() { return !!E.calendar?.cals.length && this._config?.panels?.calendar !== false; }
  // what the events were fetched for: the calendars, how far ahead, the day, and each calendar's state (it changes
  // when its next event does, or when an event is added before it)
  _calSig() { const C = E.calendar; return [C.days, dayKey(new Date()), ...C.cals.map(c => `${c.id}@${this.s(c.id)?.last_updated || ''}`)].join('|'); }
  // fetch again when what the events were fetched for has changed, or they are 15 min old
  _calFresh() {
    if (!this._calOn() || this._calBusy) return;
    if (this._cal && this._cal.sig === this._calSig() && Date.now() - this._cal.at < FRESH) return;
    this._calBusy = true; setTimeout(() => this._loadCal(), 0);
  }
  async _loadCal() {
    const C = E.calendar, sig = this._calSig(), now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()), end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + C.days);
    const q = `?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
    try {
      const sources = await Promise.all(C.cals.map(c => (this.s(c.id) && this._hass?.callApi ? this._hass.callApi('GET', `calendars/${c.id}${q}`).catch(() => []) : Promise.resolve([]))
        .then(events => ({ ...c, events: Array.isArray(events) ? events : [] }))));
      this._cal = { at: Date.now(), sig, sources };
    } catch (e) { this._cal = { at: Date.now(), sig, sources: [] }; }
    this._calBusy = false;
    this._calPaint();
  }
  // the badge, the card, the tile and the pop-up, drawn again (new events, or the clock moved on)
  _calPaint() { this._rerender('hdr', 'calendar', 'glance'); if (this._info === 'cal') this._renderInfo(); }
  // each minute: an event that is over goes; a new day fetches again
  _calTick() {
    if (!this._calOn() || !this._cal) return;
    if (this._cal.sig !== this._calSig()) this._calFresh(); else this._calPaint();
  }
  _calItems() { return this._cal ? calItems(this._cal.sources, new Date(), E.calendar.days) : null; }
  // where the badge and the tile go: the pop-up, or the Upcoming card on the Home tab
  _calAct() { return E.calendar.show === 'card' ? 'data-act="tab" data-tab="home" data-to="calendar"' : 'data-act="info" data-kind="cal"'; }
  // "Today", "Tomorrow", "Tue 8"
  _calDay(x) {
    if (x.day === 0) return tr('Today'); if (x.day === 1) return tr('Tomorrow');
    const L = uiLang(); // "Tue 8" (the browser writes "8 Tue" in English)
    return `${x.start.toLocaleDateString(L, { weekday: 'short' })} ${x.start.toLocaleDateString(L, { day: 'numeric' })}`;
  }
  _calTime(d) { return d.toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' }); }
  // the second line of a row: its calendar, the time (or All day) and the place
  _calSub(x) {
    const t = x.allDay ? tr('All day') : x.start < new Date() ? tr('Until {0}', this._calTime(x.end)) : this._calTime(x.start);
    return [E.calendar.cals.length > 1 ? x.calName : '', t, x.location].filter(Boolean).map(s => esc(s)).join(' · ');
  }

  // the header badge: lit (in the event's colour) while something is on today / tomorrow, as picked; with the pop-up
  // it also shows the next event when nothing is due (it is the way in); with the card, only while something is due
  _rCalChip() {
    if (!this._calOn()) return '';
    this._calFresh();
    const items = this._calItems(); if (!items) return '';
    const due = calDue(items, E.calendar.badge), pop = E.calendar.show !== 'card';
    if (due.length) {
      const x = due[0], more = due.length > 1 ? ` +${due.length - 1}` : '';
      const txt = tr(x.day === 0 ? '{0} today' : '{0} tomorrow', x.name) + more;
      return `<div class="chip calchip due" style="--c:${x.color}" ${this._calAct()} title="${esc(txt)}">${ic(x.icon)}<span>${bidi(esc(txt))}</span></div>`;
    }
    if (!pop) return '';
    const x = items[0], txt = x ? tr('Next: {0} · {1}', x.name, this._calDay(x)) : tr('Nothing coming up');
    return `<div class="chip calchip" style="--c:${x ? x.color : '#94a3b8'}" ${this._calAct()} title="${esc(txt)}">${ic('mdi:calendar-month-outline')}<span>${bidi(esc(txt))}</span></div>`;
  }
  // the At a glance tile: the next event (one due today / tomorrow lit)
  _calTile() {
    if (!this._calOn()) return '';
    const items = this._calItems(); if (!items) return '';
    const x = items[0], due = x && calDue([x], E.calendar.badge).length;
    return `<button class="gl${due ? ' due' : ''}" ${this._calAct()} style="--c:${x ? x.color : '#94a3b8'}"><span class="gi">${ic(x ? x.icon : 'mdi:calendar-month-outline')}</span><div><span>${tr('Next up')}</span><b>${x ? esc(x.name) : tr('Nothing coming up')}</b><em>${x ? esc(this._calDay(x) + (x.allDay ? '' : ' · ' + this._calTime(x.start))) : tr('Next {0} days', E.calendar.days)}</em></div></button>`;
  }
  // the events, by day: Today, Tomorrow, then the next days
  _calList(items) {
    if (!items) return `<div class="empty">${ic('mdi:calendar-sync')} ${tr('Loading…')}</div>`;
    if (!items.length) return `<div class="empty">${ic('mdi:calendar-check-outline')} ${tr('Nothing in the next {0} days.', E.calendar.days)}</div>`;
    const due = new Set(calDue(items, E.calendar.badge));
    const LABEL = { today: tr('Today'), tomorrow: tr('Tomorrow'), later: tr('Later') };
    return calGroups(items).map(g => `<div class="dsec">${LABEL[g.key]}</div>` + g.items.map(x => {
      // a bin due tomorrow: the evening before is when it goes out
      const right = x.day === 1 && x.waste ? tr('Put out tonight') : x.day > 1 ? this._calDay(x) : x.allDay ? '' : this._calTime(x.start);
      return `<div class="mrow calrow${due.has(x) ? ' due' : ''}" style="--c:${x.color}" data-act="more" data-id="${x.cal}"><i class="cali">${ic(x.icon)}</i><span class="m2">${esc(x.name)}<small>${this._calSub(x)}</small></span>${right ? `<b>${bidi(esc(right))}</b>` : ''}</div>`;
    }).join('')).join('');
  }
  // the card's pill: how many are due today / tomorrow (the ones that light the badge)
  _calCount(items) {
    const due = items ? calDue(items, E.calendar.badge) : []; if (!due.length) return '';
    const n0 = due.filter(x => x.day === 0).length, n1 = due.length - n0;
    return `<span class="pill" style="--c:${due[0].color}">${[n0 ? tr('{0} due today', n0) : '', n1 ? tr('{0} due tomorrow', n1) : ''].filter(Boolean).join(' · ')}</span>`;
  }
  // the Upcoming card (Home tab, `show: card`)
  _rCalendar() {
    this._calFresh();
    const items = this._calItems();
    return `<div class="ch">${ic('mdi:calendar-month-outline')}<h3>${tr('Upcoming')}</h3>${this._calCount(items)}</div>${this._calList(items)}`;
  }
  // the pop-up (from the header badge or the tile)
  _calSheet(head) {
    this._calFresh();
    const items = this._calItems();
    return head('mdi:calendar-month-outline', tr('Upcoming'), E.calendar.cals.map(c => c.name).join(' · ')) + this._calList(items);
  }
}
