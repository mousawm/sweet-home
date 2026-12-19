// Sweet Home — the date range picker (Energy History → Custom), laid out like Home Assistant's Energy one: a month
// with the range drawn across it, Cancel / Select. Pure: a tap's effect, each day's look.
// Dates are YYYY-MM-DD strings (both ends included). Unit-tested in test/model.test.mjs; drawn by src/panels/energy.js.
import { monthWeeks, ymd } from './calendar.js';

const pd = v => { const [a, b, c] = String(v || '').split('-').map(Number); return a && b && c ? new Date(a, b - 1, c) : null; };
export { pd as parseYmd };

// a tap on a day: the first tap (or one after a full range) starts a new range; the next one ends it (one before the
// start begins it again there). Days after today can't be picked.
export function pickDay(cur, day, today) {
  if (!day || (today && day > today)) return cur;
  const { s, e } = cur || {};
  if (!s || e) return { s: day, e: null };
  if (day < s) return { s: day, e: null };
  return { s, e: day };
}
// the range the picker gives back: a start alone is that one day
export const pickedRange = cur => (cur?.s ? { s: cur.s, e: cur.e || cur.s } : null);
// the month shown first: the one the range ends in
export const pickMonth = cur => { const d = pd(cur?.e || cur?.s) || new Date(); return ymd(new Date(d.getFullYear(), d.getMonth(), 1)); };
// the month's weeks as the picker draws them: each day { d: YYYY-MM-DD, n: day of the month, out: another month,
// future: after today, today, cls: 'in' / 'start' / 'end' / 'start end' / '' }
export function pickGrid(month, cur, today, first = 1) {
  const m = pd(month) || new Date(), s = cur?.s, e = cur?.e || cur?.s;
  return monthWeeks(m, first).map(week => week.map(x => {
    const d = ymd(x), cls = !s ? '' : [d === s && 'start', d === e && 'end'].filter(Boolean).join(' ') || (d > s && d < e ? 'in' : '');
    return { d, n: x.getDate(), out: x.getMonth() !== m.getMonth(), future: !!today && d > today, today: d === today, cls };
  }));
}
// the month next to it (dir -1 / 1)
export const stepMonth = (month, dir) => { const m = pd(month) || new Date(); return ymd(new Date(m.getFullYear(), m.getMonth() + dir, 1)); };
// tapping the month's name: its year's months, then a page of years, to get far quickly.
// the year's months: { d: YYYY-MM-01, mo: 0–11, future: starts after today, cur: the month shown, sel: holds part of the range }
export function pickMonths(year, cur, today, shown) {
  const s = cur?.s, e = cur?.e || cur?.s;
  return Array.from({ length: 12 }, (_, mo) => {
    const d = `${year}-${String(mo + 1).padStart(2, '0')}-01`, last = ymd(new Date(year, mo + 1, 0));
    return { d, mo, future: !!today && d > today, cur: d === shown, sel: !!s && s <= last && e >= d };
  });
}
// the page of 12 years that holds `year`, ending this year at the latest: { y, future, cur, sel }
export function pickYears(year, cur, thisYear) {
  const end = thisYear - 12 * Math.max(0, Math.floor((thisYear - year) / 12)), s = cur?.s, e = cur?.e || cur?.s;
  return Array.from({ length: 12 }, (_, i) => {
    const y = end - 11 + i;
    return { y, future: y > thisYear, cur: y === year, sel: !!s && Number(s.slice(0, 4)) <= y && Number(e.slice(0, 4)) >= y };
  });
}
