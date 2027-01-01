/*
 * Sweet Home — a tap shows at once: a switch, a light or a fan just switched on or off from the card shows as asked until Home Assistant
 * reports it (a relay on Wi-Fi or in the cloud can take a second or more), as Home Assistant's own switches do. Not reported in time, or
 * refused: what it really is again. Locks, doors, gates, covers, pumps and alarms never do this: they show only what is reported.
 * Pure, unit-tested; kept and drawn by the card (_flip, _withNames).
 */
const KINDS = ['switch', 'input_boolean', 'light', 'fan', 'humidifier'];
export const WAIT = { call: 12000, after: 4000 }; // ms: while the service call runs, and once it is done

// what a call asks for: [[id, 'on' | 'off'], …], only entities that are on or off now and will change
export function asked(service, ids, states) {
  const want = { turn_on: 'on', turn_off: 'off' }[service]; if (!want && service !== 'toggle') return [];
  return ids.filter(id => KINDS.includes(String(id).split('.')[0]) && ['on', 'off'].includes(states?.[id]?.state))
    .map(id => [id, want || (states[id].state === 'on' ? 'off' : 'on')]).filter(([id, w]) => states[id].state !== w);
}
// is it still to come? `S`: { want, was (its state when tapped), until (ms) }, `st`: what Home Assistant says now
export const toCome = (S, st, now) => !!st && st.state === S.was && st.state !== S.want && now < S.until;
// the state to show meanwhile: its own, with the state asked for, changed when tapped
export const soonState = (st, S) => ({ ...st, state: S.want, last_changed: S.at, last_updated: S.at });
