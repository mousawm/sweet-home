// The screen time tracker: what counts as watched time, and the two helpers in Home Assistant that count it. Pure, unit-tested.
// Home Assistant's History stats reads a state, not the app in the TV's attributes, so a tracker is: a Template on / off helper
// that is on while a TV shows an app that counts (`tracker`), and a History stats sensor of its time today (`watch_timer`).
// The card editor makes and updates them (src/editor.js, _stTrack); the Apps used today popup (appuse.js, appList) counts by the
// same choice, so both say the same. trackTemplate is appOf and appKey in Home Assistant's template language: change them together.
import { WATCHED } from './stsetup.js';
import { appKey, pkgName, PKG, PKG_RE, PKG_SKIP, HOME, HOME_NAME, FILL } from './appuse.js';

const list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
// what a screen time counts: one app (`app`), or `count`: 'except' / 'only' the apps in `count_apps`; else every app.
// → { how: 'all' | 'except' | 'only', keys: [app keys] }
export function countOf(x) {
  const app = appKey(x?.app); if (app) return { how: 'only', keys: [app] };
  const keys = [...new Set(list(x?.count_apps).map(appKey).filter(Boolean))].sort();
  return keys.length && ['except', 'only'].includes(x?.count) ? { how: x.count, keys } : { how: 'all', keys: [] };
}
// does an app (its key; '' when the TV doesn't say) count?
export const counts = (c, key) => (!c || c.how === 'all' ? true : c.keys.includes(key) === (c.how === 'only'));

const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`, L = a => `[${a.map(q).join(', ')}]`;
// TVs + countOf → the on / off helper's template
export function trackTemplate(tvs, c) {
  const pk = Object.keys(PKG).filter(p => c.keys.includes(appKey(PKG[p])) || c.keys.includes(appKey(pkgName(p)))); // the packages whose name says something else
  const key = n => `${n} | replace('+', 'plus') | regex_replace(${q('[\\W_]+')}, '')`;
  return [
    '{# Made by the Sweet Home card: on while a TV shows an app that counts. Change it in the card editor (Media → Screen time). #}',
    '{%- set on = namespace(v=false) -%}',
    `{%- for e in ${L(tvs)} if states(e) in ${L(WATCHED)} -%}`,
    "{%- set id = (state_attr(e, 'app_id') or '') | string | trim | lower -%}",
    "{%- set says = [state_attr(e, 'app_name') or '', state_attr(e, 'source') or ''] | map('string') | map('trim') | map('lower') | reject('eq', '') | list -%}",
    `{%- if not (([id] + says) | join(' ; ') is search(${q(HOME.source)})) and not ((says + [''])[0] is match(${q(HOME_NAME.source)})) -%}`,
    ...(c.how === 'all' ? ['{%- set on.v = true -%}'] : [
      `{%- set pkg = ([id] + says) | select('match', ${q(PKG_RE.source)}) | first | default('') -%}`,
      `{%- set name = says | reject('match', ${q(PKG_RE.source)}) | first | default('') or {${pk.map(p => `${q(p)}: ${q(PKG[p].toLowerCase())}`).join(', ')}}.get(pkg) or pkg.split('.') | reject('match', ${q(PKG_SKIP.source)}) | first | default(pkg) -%}`,
      `{%- set k = ${key(`name | regex_replace(${q(FILL.source)}, ' ')`)} or ${key('name')} -%}`,
      `{%- if k ${c.how === 'only' ? 'in' : 'not in'} ${L(c.keys)} -%}{%- set on.v = true -%}{%- endif -%}`]),
    '{%- endif -%}',
    '{%- endfor -%}',
    '{{ on.v }}',
  ].join('\n');
}
// one step of the Template helper's set-up (or of its options) → its answers, by the fields that step asks for
export const trackAnswers = (schema, { name, state }) => { const has = new Set((schema || []).map(f => f.name)); return { ...(has.has('name') ? { name } : {}), ...(has.has('state') ? { state } : {}) }; };
// a short mark of a template, to see that the choices changed since the helper was made or updated
export const trackMark = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
