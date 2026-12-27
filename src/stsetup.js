// Sweet Home — Screen time set-up from the card editor: the helpers one screen time needs (a History stats sensor, a
// daily limit picker, Block / Force Unblock toggles) and the Home Assistant automation that acts when the time is up.
// Pure (no DOM, no Home Assistant calls): the editor (src/editor.js, _stSetup) sends what this makes, and the unit tests
// (test/model.test.mjs) read it. The templates count as src/screentime.js does: change both together.
import { netConfig, netSteps } from './stblock.js';

export const LIMIT_OPTIONS = ['No limit', '30 minutes', '1 hour', '1.5 hours', '2 hours', '3 hours', '4 hours']; // textSec reads them
// the TV states that count as watched (an idle TV shows its home screen or a screensaver)
export const WATCH_STATES = ['on', 'playing', 'paused', 'buffering'];
export const WATCHED = ['on', 'playing', 'buffering']; // what is counted as watched time (sttrack.js, appuse.js): paused is not

// one step of Home Assistant's History stats set-up → its answers, by the fields that step asks for (they moved between
// steps, and a "today" period replaced the start / end templates, over the versions)
export function historyAnswers(schema, { name, entity, state = ['on'] }) {
  const all = { name, entity_id: entity, type: 'time', state, period: 'today', start: '{{ today_at() }}', end: '{{ now() }}' };
  const has = new Set((schema || []).map(f => f.name)), out = {};
  const settled = new Set((schema || []).filter(f => Object.values(f.selector || {}).some(x => x?.read_only)).map(f => f.name)); // shown again, already answered
  for (const k of Object.keys(all)) if (has.has(k) && !settled.has(k) && !(has.has('period') && (k === 'start' || k === 'end'))) out[k] = all[k];
  return out;
}

// how to send a TV to its home screen: {action, target, data}, or null when its integration has no way that leaves the app
export function homeAction(hass, tv) {
  const E = hass?.entities || {}, plat = E[tv]?.platform, dev = E[tv]?.device_id;
  if (plat === 'androidtv') return { action: 'androidtv.adb_command', target: { entity_id: tv }, data: { command: 'HOME' } }; // Android TV / Fire TV (ADB)
  const cmd = { androidtv_remote: 'HOME', apple_tv: 'home', roku: 'home' }[plat]; if (!cmd || !dev) return null;
  const remote = Object.keys(E).find(id => id.startsWith('remote.') && E[id].device_id === dev && E[id].platform === plat);
  return remote ? { action: 'remote.send_command', target: { entity_id: remote }, data: { command: cmd } } : null;
}

// who can be told: the notify services (phones first), then the notify entities no service covers
export function notifyTargets(hass) {
  const S = hass?.services?.notify || {}, skip = ['notify', 'send_message', 'persistent_notification'];
  const nice = s => s.replace(/^mobile_app_/, '').replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
  const phone = s => (s.startsWith('mobile_app_') ? 0 : 1);
  const svc = Object.keys(S).filter(k => !skip.includes(k)).sort((a, b) => phone(a) - phone(b) || a.localeCompare(b));
  const ents = Object.keys(hass?.states || {}).filter(id => id.startsWith('notify.') && !svc.some(k => k.replace(/^mobile_app_/, '') === id.slice(7).replace(/^mobile_app_/, '')));
  return [...svc.map(k => [`notify.${k}`, nice(k)]), ...ents.map(id => [`entity:${id}`, hass.states[id].attributes?.friendly_name || id])];
}

// the automation's own id: one per watched-today entity, so making it again replaces it
export const autoId = timer => `sweet_home_screen_time_${String(timer).replace(/[^a-z0-9]+/gi, '_').toLowerCase()}`;
export const autoEntity = (hass, timer) => Object.keys(hass?.states || {}).find(id => id.startsWith('automation.') && hass.states[id].attributes?.id === autoId(timer)) || null;

const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
// Jinja: `used` and `lim` in seconds (-1: unknown / no limit), `blocked`, `allowed`, `active` (a TV is being watched; `w.tvs`: which).
// With a tracker (sttrack.js), watched means an app that counts is on: a limit of YouTube leaves the other apps alone. Block still
// means every app, unless the screen time is one app's
function numbers({ timer, select, block, allow, tvs, states, tracker, app }) {
  return `{%- macro dur(e) -%}{%- set v = states(e) -%}{%- if ':' in v -%}{%- set p = v.split(':') -%}{{ p[0] | int(0) * 3600 + p[1] | int(0) * 60 + (p[2] if p | length > 2 else 0) | int(0) }}`
    + `{%- elif v | is_number -%}{%- set u = (state_attr(e, 'unit_of_measurement') or '') | lower -%}{{ (v | float * {'s': 1, 'sec': 1, 'h': 3600, 'hr': 3600, 'd': 86400}.get(u, 60)) | round | int }}{%- else -%}-1{%- endif -%}{%- endmacro -%}\n`
    + `{%- macro txt(e) -%}{%- set v = states(e) | lower -%}{%- if v is match('\\\\d+:\\\\d{2}') -%}{%- set p = v.split(':') -%}{{ p[0] | int(0) * 3600 + p[1] | int(0) * 60 }}`
    + `{%- else -%}{%- set n = namespace(s=0, any=false) -%}{%- for x in v | regex_findall('(\\\\d+(?:[.,]\\\\d+)?)\\\\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\\\\b') -%}`
    + `{%- set n.s = n.s + x[0] | replace(',', '.') | float * (3600 if x[1][0] == 'h' else 60 if x[1][0] == 'm' else 1) -%}{%- set n.any = true -%}{%- endfor -%}{{ n.s | round | int if n.any else -1 }}{%- endif -%}{%- endmacro -%}\n`
    + `{%- set used = dur(${q(timer)}) | int -%}\n`
    + `{%- set lim = ${select ? `txt(${q(select)}) | int` : '-1'} -%}\n`
    + `{%- set blocked = ${block ? `is_state(${q(block)}, 'on')` : 'false'} -%}\n`
    + `{%- set allowed = ${allow ? `is_state(${q(allow)}, 'on')` : 'false'} -%}\n`
    + `{%- set w = namespace(on=false, tvs=[]) -%}{%- for e in [${tvs.map(q).join(', ')}] -%}{%- if states(e) in [${states.map(q).join(', ')}] and 'launcher' not in (state_attr(e, 'app_id') or '') | string | lower and state_attr(e, 'app_name') != 'Roku' -%}{%- set w.on = true -%}{%- set w.tvs = w.tvs + [e] -%}{%- endif -%}{%- endfor -%}\n`
    + `{%- set active = ${!tracker ? 'w.on' : `is_state(${q(tracker)}, 'on')${app ? '' : ' or (blocked and w.on)'}`} -%}\n`;
}

// on top of numbers(): `over` (blocked, or the time is up), and `sure`: the time and limit are known, so "not over" can be
// trusted (at a start of Home Assistant they may not be there yet: a network block is then left as it is)
const verdict = ({ select }) => `{%- set over = blocked or (not allowed and lim > 0 and used >= lim) -%}\n`
  + `{%- set sure = allowed or (used >= 0 and (lim >= 0${select ? ` or (has_value(${q(select)}))` : ' or true'})) -%}\n`;

// a screen time + the choices → the parts the automation and the Node-RED flow (nodered.js) are both made of
export function screenTimeParts(hass, x, o, t) {
  const tvs = x.tvs, warn = Number(o.warn) || 0, notify = o.notify || [], tag = autoId(x.timer);
  const states = o.action === 'pause' ? WATCH_STATES.filter(s => s !== 'paused') : WATCH_STATES; // a paused TV is done; it is watched again once it plays
  const N = numbers({ ...x, tvs, states });
  // several TVs: each step says whose it is (tv), to act only on those being watched
  const act = o.action === 'none' ? [] : tvs.map(id => ({ ...(tvs.length > 1 ? { tv: id } : {}), ...((o.action === 'home' && homeAction(hass, id))
    || { action: o.action === 'pause' ? 'media_player.media_pause' : 'media_player.turn_off', target: { entity_id: id } }) }));
  const tell = message => notify.map(n => (n.startsWith('entity:')
    ? { action: 'notify.send_message', target: { entity_id: n.slice(7) }, data: { title: x.name, message } }
    : { action: n, data: { title: x.name, message, ...(n.startsWith('notify.mobile_app_') ? { data: { tag } } : {}) } })); // tag: a newer one replaces it on the phone
  const net = netConfig(o.net);
  return {
    N, NV: N + verdict(x), tag, warn: warn && notify.length ? warn : 0, net: net?.error ? null : net,
    up: [...act, ...tell(t('Screen time is up'))], soon: warn && notify.length ? tell(t('{0} minutes of screen time left', warn)) : [],
    allowOff: x.allow ? { action: 'homeassistant.turn_off', target: { entity_id: x.allow } } : null, // allowed for the day only
  };
}
export const plainT = (s, ...a) => a.reduce((r, v, i) => r.replace(`{${i}}`, v), s);

// a screen time + the choices → the automation's config (what Home Assistant's own automation editor saves).
// x: {name, tvs, timer, select, block, allow, tracker, app (true: one app's)}; o: {action: 'home' | 'pause' | 'off' | 'none', warn: minutes (0: none),
// notify: [ids of notifyTargets], net: the network block (stblock.js: {kind, url, ip, what, entity, blocked})};
// t: the card's translate function (the notifications' words)
export function screenTimeAutomation(hass, x, o, t = plainT) {
  const P = screenTimeParts(hass, x, o, t), { N } = P, go = L => L.map(({ tv, ...a }) => { const s = { continue_on_error: true, ...a }; return tv ? { if: [{ condition: 'template', value_template: `${N}{{ ${q(tv)} in w.tvs }}` }], then: [s] } : s; });
  const triggers = [{ trigger: 'template', id: 'up', value_template: `${N}{{ active and (blocked or (not allowed and lim > 0 and used >= lim)) }}` }];
  const options = [{ conditions: [{ condition: 'trigger', id: ['up'] }], sequence: go(P.up) }];
  if (P.warn) {
    triggers.push({ trigger: 'template', id: 'warn', value_template: `${N}{{ not blocked and not allowed and lim > 0 and used >= 0 and 0 < lim - used <= ${P.warn * 60} }}` });
    options.push({ conditions: [{ condition: 'trigger', id: ['warn'] }, { condition: 'template', value_template: `${N}{{ active }}` }], sequence: go(P.soon) });
  }
  if (P.allowOff) { // just after midnight, once the day's count has started again
    triggers.push({ trigger: 'time', id: 'day', at: '00:02:00' });
    options.push({ conditions: [{ condition: 'trigger', id: ['day'] }], sequence: [P.allowOff] });
  }
  if (P.net) { // blocked and unblocked as the time runs out and comes back; looked at again now and then, should the server have been out of reach
    triggers.push({ trigger: 'template', id: 'net', value_template: `${P.NV}{{ over }}` }, { trigger: 'template', id: 'net', value_template: `${P.NV}{{ sure and not over }}` },
      { trigger: 'homeassistant', id: 'net', event: 'start' }, { trigger: 'time_pattern', id: 'net', minutes: '/15' });
    options.push({ conditions: [{ condition: 'trigger', id: ['net'] }], sequence: [
      { variables: { state: `${P.NV}{{ 'on' if over else 'off' if sure else 'unknown' }}` } },
      { condition: 'template', value_template: "{{ state in ['on', 'off'] }}" }, ...netSteps(P.net, P.tag)] });
  }
  return {
    alias: t('Screen time: {0}', x.name), description: t('Made by the Sweet Home card (card editor → Media → Screen time).'),
    triggers, conditions: [], actions: [{ choose: options }], mode: 'queued', max: 10,
    variables: { sweet_home: { action: o.action, warn: Number(o.warn) || 0, notify: o.notify || [], ...(P.net ? { net: o.net } : {}) } }, // the choices, read back by the editor
  };
}
