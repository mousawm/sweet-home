/*
 * Sweet Home — relays with several channels (a Shelly 2.5, a double plug, a power strip): which of the device's readings are one
 * channel's. Two power sensors on one device ("Power", "Fan power") must not be mixed up: 0 W on the other channel says nothing
 * about this one. Pure, unit-tested; used by devcard.js, gadgets.js, fireplace.js and the model.
 *
 * `one` and each entry of `list` are { id, dev (its device_id), name (its friendly name) }.
 */
const words = s => String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const count = l => l.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());

// by one text (their ids, or their names): those that start with the channel's own, else those that share the most of the words
// that tell the list's entries apart ("fan", "2"); [] when nothing does
function byText(own, texts) {
  const o = words(own), T = texts.map(words); if (!o.length) return [];
  const starts = T.map((t, i) => (o.every((w, j) => t[j] === w) ? i : -1)).filter(i => i >= 0); if (starts.length && starts.length < T.length) return starts;
  const O = count(o), C = T.map(count), apart = [...new Set(T.flat())].filter(w => C.some(c => (c.get(w) || 0) !== (C[0].get(w) || 0)));
  const score = C.map(c => apart.reduce((n, w) => n + Math.min(O.get(w) || 0, c.get(w) || 0), 0)), best = Math.max(...score), l = score.map((s, i) => (s === best ? i : -1)).filter(i => i >= 0);
  return best > 0 && l.length < T.length ? l : [];
}
// the entries of `list` (two or more of a kind: power sensors…) that surely belong to `one`'s channel: on a device of their own with it
// (one per channel), else by their ids and names, when the two agree. [] when it can't be told: then only the switch itself counts
export function inChannel(one, list) {
  if (!one || list.length < 2) return [];
  const mine = one.dev ? list.filter(e => e.dev === one.dev) : []; if (mine.length && mine.length < list.length) return mine;
  const at = id => String(id).split('.')[1], a = byText(at(one.id), list.map(e => at(e.id))), b = byText(one.name, list.map(e => e.name));
  return (a.length && b.length ? a.filter(i => b.includes(i)) : a.length ? a : b).map(i => list[i]);
}
// A switch's power reading comes after the switch (some plugs report once a minute): until it has had the time, a low one says nothing,
// and the switch is believed. True once the reading is newer than the switch's last change, or the switch changed over a minute ago
export const caughtUp = (sw, meter, now = Date.now()) => { const t = Date.parse(sw?.last_changed), m = Date.parse(meter?.last_updated); return !(now - t < 60e3) || m > t; };
