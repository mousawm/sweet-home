// Sweet Home — Calendar & To-do (`panels.calendar`): the events of the picked calendar.* entities (upcoming ones for
// the header badge and the At a glance tile; a month / week / day for the Calendar tab) and the items of the picked
// todo.* lists. Pure (no Home Assistant, no page): unit-tested in test/model.test.mjs.
// src/panels/calendar.js loads them from Home Assistant and draws them.

// what the tab holds: calendars and to-do lists (default), calendars only, or to-do lists only
export const CAL_MODES = ['both', 'calendar', 'todo'];
// the view the Calendar tab opens on
export const CAL_VIEWS = ['month', 'week', 'day'];
// which events light the header badge: tomorrow's (put the bin out the evening before), today's, both, or none
export const CAL_BADGE = ['tomorrow', 'today', 'both', 'off'];
export const CAL_DAYS = 7; // how far ahead, in days (today included)
// a calendar's own colour when it has none: one per calendar, in order
export const CAL_PALETTE = ['#a78bfa', '#60a5fa', '#34d399', '#f472b6', '#fb923c', '#22d3ee'];

// a whole word (letters on neither side), in any letter case and alphabet; start: a word's start (German and Dutch
// put words together: "Papiertonne"); end: a word's end ("Restmüll", "Restafval")
const word = s => new RegExp(`(?<!\\p{L})(?:${s})(?!\\p{L})`, 'iu');
const start = s => new RegExp(`(?<!\\p{L})(?:${s})`, 'iu');
const end = s => new RegExp(`(?:${s})(?!\\p{L})`, 'iu');
// a colour in the event's name ("Yellow bin", "Poubelle jaune", "Gelber Sack", "Groene container")
const COLOR_WORDS = [
  [word('yellow|jaunes?|gelbe?[nrs]?|gele?|amarill[oa]s?|giall[oi]'), '#facc15'],
  [word('blue|bleue?s?|blaue?[nrs]?|blauwe?|azul(es)?|blu'), '#60a5fa'],
  [word('green|verte?s?|grüne?[nrs]?|groene?|verdes?|verd[ei]'), '#34d399'],
  [word('brown|marron|braune?[nrs]?|bruine?|marr[oó]n'), '#d6a26b'],
  [word('red|rouges?|rote?[nrs]?|rode?|roj[oa]s?|ross[oi]'), '#fb7185'],
  [word('orange|oranje|naranja'), '#fb923c'],
  [word('purple|violette?s?|lila|paarse?|morad[oa]s?|viola'), '#c084fc'],
  [word('black|noire?s?|schwarze?[nrs]?|zwarte?|negr[oa]s?|ner[oi]'), '#94a3b8'],
  [word('gr[ae]y|grise?s?|graue?[nrs]?|grijze?|gris(es)?|grigi[oa]?'), '#94a3b8'],
];
// a waste collection, by what is collected (its colour when the name has no colour word)
const WASTE_KINDS = [
  [start('paper|papers|papier|papiers|cardboard|carton|cartons|karton|papel|carta|altpapier|oud papier'), '#60a5fa'],
  [start('garden|garden waste|green waste|bio|biotonne|bioabfall|compost|gft|végétaux|vegetaux|jardin|organic|organique|food|food waste|groenafval|grünschnitt|gruenschnitt|orgánico|organico|umido'), '#34d399'],
  [start('glass|verre|glas|vidrio|vetro'), '#2dd4bf'],
  [start('plastic|plastics|plastique|plastiques|emballages?|recycling|recyclage|recyclables|pmd|wertstoffe?|gelber sack|envases|plastica'), '#facc15'],
];
const WASTE = word('bins?|bacs?|trash|garbage|waste|rubbish|refuse|recycling|recyclage|collection|poubelles?|déchets?|dechets?|ordures|ramassage|collecte|encombrants|müll|muell|abfall|tonne|wertstoff|wertstoffe|sack|afval|kliko|container|basura|residuos|reciclaje|rifiuti|raccolta|paper|papier|carton|glass|verre|glas|plastic|plastique|emballages?|gft|pmd|bio|biotonne|compost|garden waste|green waste');
const WASTE_END = end('müll|muell|abfall|tonne|afval|container'); // Restmüll, Papiertonne, Restafval
export const isWaste = name => WASTE.test(String(name || '')) || WASTE_END.test(String(name || ''));
// the colour of an event: a colour word in its name, else what a waste collection collects, else its calendar's colour
export function eventColor(name, calColor) {
  const s = String(name || '');
  for (const [re, c] of COLOR_WORDS) if (re.test(s)) return c;
  if (isWaste(s)) for (const [re, c] of WASTE_KINDS) if (re.test(s)) return c;
  return calColor || CAL_PALETTE[0];
}

const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// days from today to the day of d: 0 today, 1 tomorrow, -1 yesterday (whole days, whatever the clock change)
export const dayOffset = (d, now) => Math.round((midnight(d) - midnight(now)) / 864e5);
export const dayKey = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
// one end of an event as Home Assistant's calendar API gives it: { dateTime } (a time) or { date } (all day, local)
function when(x) {
  if (!x) return null;
  if (x.dateTime) { const d = new Date(x.dateTime); return isNaN(d) ? null : d; }
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x.date || x || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

// one event of a source, as the card uses it (null: no start)
function norm(s, ev) {
  const start = when(ev.start); if (!start) return null;
  const allDay = !ev.start?.dateTime;
  let end = when(ev.end);
  if (!end || end <= start) end = allDay ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) : start;
  const name = String(ev.summary ?? ev.message ?? '').trim() || s.name || s.id;
  const waste = isWaste(name);
  return { cal: s.id, calName: s.name || s.id, name, start, end, allDay, location: ev.location || '', description: ev.description || '',
    color: s.ownColor && !waste ? s.color : eventColor(name, s.color), icon: s.icon || (waste ? 'mdi:trash-can-outline' : 'mdi:calendar'), waste,
    uid: ev.uid || null, rid: ev.recurrence_id || null, rrule: ev.rrule || null };
}

// The events still to come (or going on now) of the calendars, soonest first, within `days` days (today included).
// sources: [{ id, name, color, ownColor, icon, events: [what Home Assistant's /api/calendars/<id> gives back] }]
// (ownColor: the colour was picked for this calendar, so its events other than waste collections take it as it is)
// Each: { cal, calName, name, start, end, allDay, location, description, color, icon, waste, uid, rid, day } (day: 0
// today, 1 tomorrow… an event that began before today and is still on counts as today).
// `ended`: today's events that are already over are kept too, with `done: true` (the Today & tomorrow card greys them).
export function calItems(sources, now = new Date(), days = CAL_DAYS, { ended = false } = {}) {
  const out = [], today = midnight(now);
  for (const s of sources || []) {
    for (const ev of s.events || []) {
      const x = norm(s, ev); if (!x) continue;
      const done = x.end <= now;
      if (done && !(ended && x.end > today)) continue; // over (before today, or ended ones not wanted)
      const day = Math.max(0, dayOffset(x.start, now));
      if (day >= days) continue;
      out.push(done ? { ...x, day, done } : { ...x, day });
    }
  }
  return out.sort((a, b) => a.day - b.day || (b.allDay - a.allDay) || a.start - b.start || a.name.localeCompare(b.name));
}

// the events that light the header badge: today's, tomorrow's or both (badge 'off': none)
export function calDue(items, badge = 'both') {
  const want = badge === 'today' ? [0] : badge === 'tomorrow' ? [1] : badge === 'both' ? [0, 1] : [];
  return (items || []).filter(x => want.includes(x.day));
}

/* ---------- the Calendar tab: month, week and day ---------- */

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export { addDays, midnight };
// the first day of the week, 0 Sunday … 6 Saturday: Home Assistant's own setting (Profile → First day of the week),
// else the language's (Intl week info where the browser has it; Sunday for English in the US and a few others)
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
export function firstWeekday(locale) {
  const fw = String(locale?.first_weekday || 'language').toLowerCase();
  if (WEEKDAYS.includes(fw)) return WEEKDAYS.indexOf(fw);
  const lang = locale?.language || 'en';
  try {
    const L = new Intl.Locale(lang), w = typeof L.getWeekInfo === 'function' ? L.getWeekInfo() : L.weekInfo;
    if (w?.firstDay) return w.firstDay % 7;
  } catch (e) { /* an old browser */ }
  return /^(en(-(us|ca|ph|in|au)?)?|he|ja|ko|zh|pt-br)$/i.test(lang) ? 0 : /^(ar|fa)/i.test(lang) ? 6 : 1;
}
export const weekStart = (d, first = 1) => addDays(midnight(d), -((d.getDay() - first + 7) % 7));
// the weeks the month of d is drawn on: each week its 7 days (the days before the 1st and after the last day included)
export function monthWeeks(d, first = 1) {
  const m0 = new Date(d.getFullYear(), d.getMonth(), 1), m1 = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const weeks = [];
  for (let w = weekStart(m0, first); w < m1; w = addDays(w, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(w, i)));
  return weeks;
}
// the days a view shows: [start, end) of the month grid, the week, or the day
export function viewRange(view, d, first = 1) {
  if (view === 'day') { const s = midnight(d); return { start: s, end: addDays(s, 1) }; }
  if (view === 'week') { const s = weekStart(d, first); return { start: s, end: addDays(s, 7) }; }
  const W = monthWeeks(d, first); return { start: W[0][0], end: addDays(W[W.length - 1][6], 1) };
}
// the date a view moves to with ‹ / › (dir -1 / 1): a month, a week or a day away
export function viewStep(view, d, dir) {
  if (view === 'month') { const x = new Date(d.getFullYear(), d.getMonth() + dir, 1); return x; }
  return addDays(midnight(d), dir * (view === 'week' ? 7 : 1));
}
// every event of the sources that is on during [start, end), soonest first (all-day ones first on a day)
export function calRange(sources, start, end) {
  const out = [];
  for (const s of sources || []) for (const ev of s.events || []) {
    const x = norm(s, ev); if (!x || x.end <= start || x.start >= end) continue;
    out.push(x);
  }
  return out.sort((a, b) => (b.allDay - a.allDay) || a.start - b.start || (b.end - b.start) - (a.end - a.start) || a.name.localeCompare(b.name));
}
// the events on a day (an event that runs over several days is on each of them)
export function onDay(events, day) {
  const s = midnight(day), e = addDays(s, 1);
  return (events || []).filter(x => x.start < e && x.end > s);
}
// a day's timed events laid out for the week / day grid: minutes from midnight (top), how long (dur, at least 20 min
// so a short one can still be tapped), and side by side when they overlap (col of cols)
export function dayLayout(events, day) {
  const s = midnight(day), e = addDays(s, 1);
  const L = onDay(events, day).filter(x => !x.allDay).map(x => {
    const a = Math.max(0, (x.start - s) / 6e4), b = Math.min(1440, (Math.min(x.end, e) - s) / 6e4);
    return { ev: x, top: a, dur: Math.max(20, b - a), col: 0, cols: 1 };
  }).sort((p, q) => p.top - q.top || q.dur - p.dur);
  // groups of events that overlap one another; in each, an event takes the first column free at its start
  let group = [], ends = [], gEnd = -1;
  const close = () => { for (const g of group) g.cols = ends.length; group = []; ends = []; };
  for (const x of L) {
    if (x.top >= gEnd) close();
    let c = ends.findIndex(t => t <= x.top); if (c < 0) { c = ends.length; ends.push(0); }
    ends[c] = x.top + x.dur; x.col = c; group.push(x); gEnd = Math.max(gEnd, x.top + x.dur);
  }
  close();
  return L;
}
// "YYYY-MM-DD" and "HH:MM" of a date (local), for the event form and Home Assistant's services
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
// The data of calendar.create_event for the event form: { summary, start_date, end_date } for an all-day event (the end
// date picked is the last day; Home Assistant's is the day after), else { summary, start_date_time, end_date_time }.
// null: something is missing or the end is not after the start.
export function eventData(f) {
  const summary = String(f?.title || '').trim(); if (!summary || !/^\d{4}-\d{2}-\d{2}$/.test(f.sd || '')) return null;
  const ed = /^\d{4}-\d{2}-\d{2}$/.test(f.ed || '') ? f.ed : f.sd;
  const extra = {}; if (String(f.loc || '').trim()) extra.location = String(f.loc).trim(); if (String(f.desc || '').trim()) extra.description = String(f.desc).trim();
  if (f.allDay) {
    if (ed < f.sd) return null;
    const [y, m, d] = ed.split('-').map(Number);
    return { summary, start_date: f.sd, end_date: ymd(new Date(y, m - 1, d + 1)), ...extra };
  }
  if (!/^\d{2}:\d{2}$/.test(f.st || '') || !/^\d{2}:\d{2}$/.test(f.et || '')) return null;
  if (`${ed} ${f.et}` <= `${f.sd} ${f.st}`) return null;
  return { summary, start_date_time: `${f.sd} ${f.st}:00`, end_date_time: `${ed} ${f.et}:00`, ...extra };
}

/* ---------- to-do lists ---------- */

// a to-do item's due: { at, allDay } ("YYYY-MM-DD" is a whole day, local; else a time), or null
export function todoDue(it) {
  const v = it?.due; if (!v) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
  if (m) return { at: new Date(+m[1], +m[2] - 1, +m[3]), allDay: true };
  const d = new Date(v); return isNaN(d) ? null : { at: d, allDay: false };
}
// is it late: a day before today, or a time gone by
export function todoLate(it, now = new Date()) {
  const d = todoDue(it); if (!d || it.status === 'completed') return false;
  return d.allDay ? dayOffset(d.at, now) < 0 : d.at < now;
}
// a list's items: the open ones (late first, then by due, then the rest in the list's own order) and the done ones
export function todoSort(items, now = new Date()) {
  const L = (items || []).map((it, i) => ({ it, i, d: todoDue(it) }));
  const open = L.filter(x => x.it.status !== 'completed').sort((a, b) => {
    if (!!a.d !== !!b.d) return a.d ? -1 : 1;
    if (a.d && b.d) { const t = a.d.at - b.d.at; if (t) return t; }
    return a.i - b.i;
  }).map(x => x.it);
  const done = L.filter(x => x.it.status === 'completed').map(x => x.it);
  return { open, done, late: open.filter(it => todoLate(it, now)).length };
}
// the tab's name and icon, from what it holds
export function calTab(cal, todo) {
  return cal && todo ? ['Calendar & To-do', 'mdi:calendar-check'] : todo ? ['To-do', 'mdi:clipboard-check-outline'] : ['Calendar', 'mdi:calendar-month'];
}
