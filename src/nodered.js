// Sweet Home — Screen time as a Node-RED flow: the same as the automation of stsetup.js (same templates, same choices), for
// those who keep their automations in Node-RED. Pure: the editor (src/editor.js, _stSetup) copies it, to be pasted under
// Menu → Import. It needs the Home Assistant nodes (node-red-contrib-home-assistant-websocket, there in the Node-RED app).
// Node-RED calls AdGuard Home or Pi-hole itself, so nothing goes into configuration.yaml: their password is typed once in the
// flow's own settings (double-click its tab), and is never part of what is copied.
import { screenTimeParts, plainT } from './stsetup.js';
import { isAdguard, RULE_MARK, ruleEnd, denyRegex } from './stblock.js';

// The code of the function nodes. Kept as text, so the build leaves it readable for whoever opens the node.
const DECIDE = String.raw`// What to do now. msg.payload: {active: a TV is being watched, over: time is up or blocked, sure: time and limit are known, warn, tvs: the TVs being watched}
const now = typeof msg.payload === 'string' ? JSON.parse(msg.payload) : msg.payload;
const was = context.get('was') || {};
const up = now.active && now.over, todo = [];
if (up && !was.up) todo.push(...UP.filter(x => !x.tv || now.tvs.includes(x.tv)).map(({ tv, ...x }) => x)); // several TVs: only those being watched
if (now.warn && !was.warn && now.active) todo.push(...WARN);
const net = now.over ? 'on' : now.sure ? 'off' : was.net;
// the network block: when it changes, and again at each check (the server may have been out of reach)
const block = NET && net && (net !== was.net || msg.topic === 'check') ? net : null;
if (block && Array.isArray(NET)) todo.push(NET[block === 'on' ? 0 : 1]);
context.set('was', { up, warn: now.warn, net });
node.status({ text: now.over ? 'time is up' : now.active ? 'watching' : 'idle' });
return [todo.map(payload => ({ payload })), block && !Array.isArray(NET) ? { block } : null];`;

const HTTP = String.raw`
const ask = (step, method, path, payload) => {
  msg.step = step; msg.method = method; msg.url = URL + path; msg.headers = headers(); delete msg.payload;
  if (payload !== undefined) { msg.payload = payload; msg.headers['content-type'] = 'application/json'; }
  return msg;
};
if (msg.step && typeof msg.payload === 'string') { try { msg.payload = JSON.parse(msg.payload); } catch (e) { /* plain text ("OK") or nothing */ } }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const done = text => { node.status({ fill: msg.block === 'on' ? 'red' : 'green', shape: 'dot', text }); return null; };
const fail = text => { node.status({ fill: 'yellow', shape: 'ring', text }); node.warn(text); return null; };`;

const ADGUARD = String.raw`// Blocks (msg.block 'on') or unblocks ('off') the TV in AdGuard Home, with custom filtering rules under the MARK line.
// Every answer of the "Ask AdGuard Home" node comes back here for the next step.
const user = env.get('ADGUARD_USER') || '', password = env.get('ADGUARD_PASSWORD') || '';
const headers = () => (user ? { Authorization: 'Basic ' + Buffer.from(user + ':' + password).toString('base64') } : {});
${HTTP}
if (!msg.step) { // a short wait: two TVs at the same moment (midnight) each rewrite the whole list, so one after the other
  setTimeout(() => node.send(ask('rules', 'GET', '/control/filtering/status')), Math.random() * 4000);
  return null;
}
if (msg.statusCode !== 200) return fail(msg.statusCode === 401 || msg.statusCode === 403 ? 'AdGuard Home: wrong user name or password' : 'AdGuard Home did not answer: ' + msg.statusCode);
if (msg.step === 'saved') return done(msg.block === 'on' ? 'blocked' : 'not blocked');
if (msg.step === 'rules') {
  if (!msg.payload || typeof msg.payload !== 'object' || !('user_rules' in msg.payload)) return fail('AdGuard Home: unexpected answer');
  msg.old = msg.payload.user_rules || []; let mine = false;
  msg.rules = msg.old.filter(r => { // all but the ones under MARK
    if (r === MARK) { mine = true; return false; }
    if (mine && /client='.*',important$/.test(r)) return false;
    mine = false; return true;
  });
  if (msg.block === 'on') {
    msg.rules.push(MARK, ...RULES);
    if (SERVICES.length) return ask('services', 'GET', '/control/blocked_services/all');
  }
} else if (msg.step === 'services') {
  if (!msg.payload || !Array.isArray(msg.payload.blocked_services)) return fail('AdGuard Home: unexpected answer');
  for (const s of msg.payload.blocked_services) if (SERVICES.includes(s.id)) for (const r of s.rules) msg.rules.push(r + (r.includes('$') ? ',' : '$') + END);
}
if (same(msg.old, msg.rules)) return done(msg.block === 'on' ? 'blocked' : 'not blocked');
return ask('saved', 'POST', '/control/filtering/set_rules', { rules: msg.rules });`;

const PIHOLE = String.raw`// Blocks (msg.block 'on') or unblocks ('off') the TV in Pi-hole 6: a deny regex, in a group of its own that the TV is added to.
// Every answer of the "Ask Pi-hole" node comes back here for the next step.
const headers = () => (msg.sid ? { 'X-FTL-SID': msg.sid } : {});
${HTTP}
const leave = (text, bad) => { msg.end = { text, bad }; return ask('left', 'DELETE', '/api/auth'); }; // Pi-hole allows only a few open sessions
const ok = msg.statusCode >= 200 && msg.statusCode < 300, P = msg.payload || {};
if (!msg.step) return ask('login', 'POST', '/api/auth', { password: env.get('PIHOLE_PASSWORD') || '' });
if (msg.step === 'left') return msg.end.bad ? fail(msg.end.text) : done(msg.end.text);
if (msg.step === 'login') {
  if (!ok || !P.session) return fail(msg.statusCode === 401 ? 'Pi-hole: wrong app password' : 'Pi-hole did not answer: ' + msg.statusCode);
  msg.sid = P.session.sid; return ask('deny', 'GET', '/api/domains/deny/regex');
}
if (!ok) return leave('Pi-hole refused (' + msg.step + '): ' + (P.error ? P.error.message : msg.statusCode), true);
if (msg.step === 'deny') {
  msg.mine = P.domains.filter(d => d.comment === TAG).map(d => d.domain);
  if (msg.mine.length && (msg.block === 'off' || !same(msg.mine, [REGEX]))) {
    const old = msg.mine.map(item => ({ item, type: 'deny', kind: 'regex' })); msg.mine = [];
    return ask('cleared', 'POST', '/api/domains:batchDelete', old);
  }
  msg.step = 'cleared';
}
if (msg.step === 'cleared') {
  if (msg.block === 'off') return leave('not blocked');
  return ask('group', 'PUT', '/api/groups/' + TAG, { name: TAG, comment: 'Sweet Home', enabled: true });
}
if (msg.step === 'group') { msg.gid = P.groups[0].id; return ask('clients', 'GET', '/api/clients'); }
if (msg.step === 'clients') {
  msg.add = CLIENTS.map(c => P.clients.find(x => x.client === c) || { client: c, comment: 'Sweet Home', groups: [0] }).filter(c => !c.groups.includes(msg.gid));
}
if (msg.step === 'clients' || msg.step === 'client') {
  const c = msg.add.shift();
  if (c) return ask('client', 'PUT', '/api/clients/' + encodeURIComponent(c.client), { comment: c.comment, groups: [...c.groups, msg.gid] });
  if (!msg.mine.length) return ask('regex', 'POST', '/api/domains/deny/regex', { domain: REGEX, comment: TAG, groups: [msg.gid], enabled: true });
}
return leave('blocked');`;

const consts = o => Object.entries(o).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n') + '\n';

// x, o, t: as screenTimeAutomation's. → the flow's nodes, as Node-RED exports them
export function screenTimeFlow(hass, x, o, t = plainT) {
  const P = screenTimeParts(hass, x, o, t), net = P.net, http = net && net.kind !== 'switch', ag = http && isAdguard(net.kind);
  let h = 5381; for (const c of P.tag) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; // ids of this screen time's own: made again, Node-RED offers to replace the flow
  const id = n => (h.toString(16).padStart(8, '0') + n.toString(16).padStart(8, '0')), z = id(0);
  const node = (n, type, name, x0, y0, more, wires = []) => ({ id: id(n), type, z, name, ...more, x: x0, y: y0, wires });
  const fn = (n, name, x0, y0, func, outputs, wires) => node(n, 'function', name, x0, y0, { func, outputs, timeout: 0, noerr: 0, initialize: '', finalize: '', libs: [] }, wires);
  const inject = (n, name, x0, y0, more, wires) => node(n, 'inject', name, x0, y0, { props: [{ p: 'payload' }, { p: 'topic', vt: 'str' }], repeat: '', crontab: '', once: false, onceDelay: 0.1, topic: '', payload: '', payloadType: 'date', ...more }, wires);
  const watch = [...new Set([x.timer, x.tracker, x.select, x.block, x.allow, ...x.tvs].filter(Boolean))];
  const template = `${P.NV}{{ {'active': active, 'tvs': w.tvs, 'over': over, 'sure': sure, 'warn': ${P.warn ? `not blocked and not allowed and lim > 0 and used >= 0 and 0 < lim - used <= ${P.warn * 60}` : 'false'}} | to_json }}`;
  const sw = (entity, on) => ({ action: `homeassistant.turn_${on ? 'on' : 'off'}`, target: { entity_id: entity } });
  const NET = !net ? null : http ? true : [sw(net.entity, net.blocked === 'on'), sw(net.entity, net.blocked !== 'on')];
  const app = ag ? 'AdGuard Home' : 'Pi-hole';
  const env = !http || net.kind === 'adguard_app' ? [] : ag ? [{ name: 'ADGUARD_USER', value: '', type: 'str' }, { name: 'ADGUARD_PASSWORD', value: '', type: 'cred' }] : [{ name: 'PIHOLE_PASSWORD', value: '', type: 'cred' }];
  const info = [t('Made by the Sweet Home card (card editor → Media → Screen time).'),
    t('1. Double-click each Home Assistant node (Something changed, Read the time, Do it) and choose your Home Assistant server.'),
    ...(env.length ? [t('2. Double-click the tab of this flow → Environment variables, and type the login of {0}.', app)] : []),
    ...(net?.kind === 'adguard_app' ? [t('The address {0} works when Node-RED runs on the same machine as Home Assistant (the Node-RED app does).', net.url)] : []),
    t('Then deploy. Use this flow or the Home Assistant automation, not both.')].join('\n\n');
  const nodes = [
    { id: z, type: 'tab', label: t('Screen time: {0}', x.name), disabled: false, info, env },
    node(1, 'comment', t('Read me first: double-click'), 170, 40, { info }),
    node(2, 'server-state-changed', 'Something changed', 150, 120, { server: '', version: 6, outputs: 1, exposeAsEntityConfig: '', entities: { entity: watch, substring: [], regex: [] }, outputInitially: false,
      stateType: 'str', ifState: '', ifStateType: 'str', ifStateOperator: 'is', outputOnlyOnStateChange: true, for: '0', forType: 'num', forUnits: 'minutes', ignorePrevStateNull: false, ignorePrevStateUnknown: false,
      ignorePrevStateUnavailable: false, ignoreCurrentStateUnknown: false, ignoreCurrentStateUnavailable: false, outputProperties: [] }, [[id(4)]]),
    inject(3, 'Every 15 minutes', 150, 180, { topic: 'check', repeat: '900', once: true, onceDelay: 10 }, [[id(4)]]),
    node(4, 'api-render-template', 'Read the time', 370, 120, { server: '', version: 0, template, resultsLocation: 'payload', resultsLocationType: 'msg', templateLocation: '', templateLocationType: 'none' }, [[id(5)]]),
    fn(5, 'Decide', 550, 120, `${consts({ UP: P.up, WARN: P.soon, NET })}\n${DECIDE}`, 2, [[id(6)], http ? [id(8)] : []]),
    node(6, 'api-call-service', 'Do it', 730, 100, { server: '', version: 7, debugenabled: false, action: '', floorId: [], areaId: [], deviceId: [], entityId: [], labelId: [], data: '', dataType: 'jsonata', mergeContext: '',
      mustacheAltTags: false, outputProperties: [], queue: 'none', blockInputOverrides: false }, [[]]),
  ];
  if (P.allowOff) nodes.push(inject(7, 'Midnight: Force Unblock off', 500, 40, { payload: JSON.stringify(P.allowOff), payloadType: 'json', crontab: '02 00 * * *' }, [[id(6)]]));
  if (http) {
    const loose = net.loose ? { tls: id(10) } : {};
    const code = ag ? consts({ URL: net.url, MARK: RULE_MARK(P.tag), END: ruleEnd(net.clients), SERVICES: net.what.services, RULES: (net.what.all ? ['||*^'] : net.what.domains.map(d => `||${d}^`)).map(r => `${r}$${ruleEnd(net.clients)}`) }) + ADGUARD
      : consts({ URL: net.url, TAG: P.tag, CLIENTS: net.clients, REGEX: denyRegex(net.what, P.tag) }) + PIHOLE;
    nodes.push(fn(8, 'Block or unblock the TV', 590, 200, code, 1, [[id(9)]]),
      node(9, 'http request', `Ask ${app}`, 810, 200, { method: 'use', ret: 'txt', paytoqs: 'ignore', url: '', tls: '', persist: false, proxy: '', insecureHTTPParser: false, authType: '', senderr: false, headers: [], ...loose }, [[id(8)]]));
    if (net.loose) nodes.push({ id: id(10), type: 'tls-config', z, name: `${app} (own certificate)`, cert: '', key: '', ca: '', certname: '', keyname: '', caname: '', servername: '', verifyservercert: false, alpnprotocol: '' });
  }
  return nodes;
}
