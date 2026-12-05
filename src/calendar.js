// Sweet Home — calendars (`panels.calendar`): the events of the picked calendar.* entities, sorted and grouped by day,
// and which of them light the header badge. Pure (no Home Assistant, no page): unit-tested in test/model.test.mjs.
// src/panels/calendar.js loads the events from Home Assistant and draws them.

// where the upcoming events show: a pop-up from the header badge (default) or a card on the Home tab
export const CAL_SHOW = ['popup', 'card'];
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

// The events still to come (or going on now) of the calendars, soonest first, within `days` days (today included).
// sources: [{ id, name, color, ownColor, icon, events: [what Home Assistant's /api/calendars/<id> gives back] }]
// (ownColor: the colour was picked for this calendar, so its events other than waste collections take it as it is)
// Each: { cal, calName, name, start, end, allDay, location, color, icon, waste, day } (day: 0 today, 1 tomorrow… an
// event that began before today and is still on counts as today).
export function calItems(sources, now = new Date(), days = CAL_DAYS) {
  const out = [];
  for (const s of sources || []) {
    for (const ev of s.events || []) {
      const start = when(ev.start); if (!start) continue;
      const allDay = !ev.start?.dateTime;
      let end = when(ev.end);
      if (!end || end <= start) end = allDay ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) : start;
      if (end <= now) continue; // over
      const day = Math.max(0, dayOffset(start, now));
      if (day >= days) continue;
      const name = String(ev.summary ?? ev.message ?? '').trim() || s.name || s.id;
      const waste = isWaste(name);
      out.push({ cal: s.id, calName: s.name || s.id, name, start, end, allDay, location: ev.location || '', color: s.ownColor && !waste ? s.color : eventColor(name, s.color),
        icon: s.icon || (waste ? 'mdi:trash-can-outline' : 'mdi:calendar'), waste, day });
    }
  }
  return out.sort((a, b) => a.day - b.day || (b.allDay - a.allDay) || a.start - b.start || a.name.localeCompare(b.name));
}

// the events that light the header badge: today's, tomorrow's or both (badge 'off': none)
export function calDue(items, badge = 'both') {
  const want = badge === 'today' ? [0] : badge === 'tomorrow' ? [1] : badge === 'both' ? [0, 1] : [];
  return (items || []).filter(x => want.includes(x.day));
}

// the events by day: [{ key: 'today' | 'tomorrow' | 'later', items }], empty groups left out
export function calGroups(items) {
  const g = { today: [], tomorrow: [], later: [] };
  for (const x of items || []) g[x.day === 0 ? 'today' : x.day === 1 ? 'tomorrow' : 'later'].push(x);
  return Object.entries(g).filter(([, v]) => v.length).map(([key, v]) => ({ key, items: v }));
}
