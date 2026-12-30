// Safety alerts (`safety`): which sensors warn of smoke, gas, carbon monoxide or a water leak, and what they say now. Pure,
// unit-tested. Found by their device class, in any integration; `safety: { entities, exclude }` adds and leaves out some,
// `safety: false` turns it off. src/panels/safety.js shows them.

// what each kind is called (in the banner, and short in Needs Attention) and its icon, the most dangerous first
export const SAFETY_KINDS = {
  smoke: ['Smoke detected', 'Smoke', 'mdi:smoke-detector-variant-alert'],
  co: ['Carbon monoxide detected', 'Carbon monoxide', 'mdi:molecule-co'],
  gas: ['Gas detected', 'Gas', 'mdi:gas-cylinder'],
  leak: ['Water leak detected', 'Water leak', 'mdi:water-alert'],
  other: ['Safety alarm', 'Alarm', 'mdi:alert'],
};
const ORDER = Object.keys(SAFETY_KINDS), CLASS = { smoke: 'smoke', carbon_monoxide: 'co', gas: 'gas', moisture: 'leak' };
const BAD = ['unavailable', 'unknown'];
const text = (id, st) => `${id.split('.')[1] || ''} ${st?.attributes?.friendly_name || ''}`.toLowerCase();
// a moisture sensor that is wet by nature: rain, a plant's soil ("drain" is not rain)
const WET = /(^|[^a-z])(rain|soil|plant|regen|pluie|lluvia|pioggia|chuva|bodenfeucht|yağmur)|مطر|تربة/, LEAK = /leak|flood|تسر/;

// a sensor's kind: by its device class, else (one added by hand) by its name
function kindOf(id, st) {
  const k = CLASS[st?.attributes?.device_class]; if (k) return k;
  const x = text(id, st);
  return /smoke|fire|دخان|حريق/.test(x) ? 'smoke' : /monoxide|(^|[^a-z])co([^a-z0-9]|$)/.test(x) ? 'co' : /(^|[^a-z])gas([^a-z]|$)|غاز/.test(x) ? 'gas' : LEAK.test(x) || /water/.test(x) ? 'leak' : 'other';
}

// the config's `safety` in one shape: null when off
export function safetyConfig(c) {
  if (c === false) return null;
  const list = x => (Array.isArray(x) ? x : x ? [x] : []).filter(i => typeof i === 'string' && i.includes('.'));
  return { entities: list(c?.entities), exclude: list(c?.exclude) };
}

// the sensors to watch: [{ id, kind }]. Hidden ones and a device's own diagnostics are left out, and a group whose sensors
// are all watched already (it would say the same thing twice)
export function safetySensors(states, ents, config) {
  const C = safetyConfig(config); if (!C) return [];
  const out = new Map();
  for (const id in states) {
    if (!id.startsWith('binary_sensor.') || C.exclude.includes(id)) continue;
    const st = states[id], kind = CLASS[st.attributes?.device_class]; if (!kind) continue;
    const e = ents?.[id]; if (e && (e.hidden || e.hidden_by || e.entity_category)) continue;
    const x = text(id, st); if (kind === 'leak' && WET.test(x) && !LEAK.test(x)) continue;
    out.set(id, kind);
  }
  for (const id of C.entities) if (!C.exclude.includes(id)) out.set(id, kindOf(id, states[id]));
  for (const id of [...out.keys()]) {
    const m = states[id]?.attributes?.entity_id;
    if (Array.isArray(m) && m.length && !C.entities.includes(id) && m.every(x => out.has(x))) out.delete(id);
  }
  return [...out].map(([id, kind]) => ({ id, kind }));
}

// what warns now: [{ id, kind, since, gone }], the most dangerous first, then the newest; a device's two sensors of one kind
// are one alert. `seen` (a Set, kept by the caller) remembers the ones that warned: a sensor that goes offline while it
// warns (burnt, under water, Home Assistant restarting) is still listed, with `gone`, until it says all is well
export function safetyNow(list, states, ents, seen) {
  const now = [], had = new Set();
  for (const { id, kind } of list) {
    const st = states[id], on = st?.state === 'on';
    if (on) seen.add(id); else if (st && !BAD.includes(st.state)) seen.delete(id);
    if (st && (on || seen.has(id))) now.push({ id, kind, since: st.last_changed, gone: !on });
  }
  now.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.gone - b.gone || String(b.since).localeCompare(String(a.since)));
  return now.filter(x => { const d = ents?.[x.id]?.device_id; if (!d) return true; const k = `${d}|${x.kind}`; if (had.has(k)) return false; had.add(k); return true; });
}
