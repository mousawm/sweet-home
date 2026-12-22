// Sweet Home — Screen time: blocking a TV on the network when its time is up, with AdGuard Home, Pi-hole (version 6) or a
// switch that already does it (a router's, UniFi's…). Only that TV is blocked, by its address: the whole internet, or the
// services and sites picked. Pure (no DOM, no Home Assistant calls): stsetup.js puts the steps into the automation,
// nodered.js does the same in a Node-RED flow, and the editor (src/editor.js, _stNet) asks for the details.
//
// How each one blocks (and what is left untouched):
// - AdGuard Home: custom filtering rules for the TV's address, under a comment line that marks them as this screen time's
// - Pi-hole: one deny regex with that mark as its comment, in a group of its own that only the TV is added to
// Unblocking takes out only what carries the mark.

export const NET_KINDS = { none: 'No', adguard_app: 'AdGuard Home (Home Assistant app)', adguard: 'AdGuard Home (on another device)', pihole: 'Pi-hole (version 6)', switch: 'A switch that blocks the TV' };
export const isAdguard = kind => kind === 'adguard' || kind === 'adguard_app';
export const APP_URL = 'http://127.0.0.1:45158'; // the AdGuard Home app's own port, as Home Assistant's integration uses it: open to Home Assistant itself only, no password
export const EVERYTHING = 'internet';

// what can be blocked: [id, name, domains]. The ids are AdGuard Home's own (its list of the service's domains is read from it,
// always up to date); Pi-hole has no such list, so the domains here are used. The last ones AdGuard Home doesn't have: domains for both.
export const SERVICES = [
  ['youtube', 'YouTube', 'youtube.com youtu.be ytimg.com googlevideo.com youtube-nocookie.com youtubekids.com yt.be ggpht.com youtubei.googleapis.com youtube.googleapis.com youtube-ui.l.google.com'],
  ['netflix', 'Netflix', 'netflix.com netflix.net nflxext.com nflximg.com nflximg.net nflxso.net nflxvideo.net'],
  ['disneyplus', 'Disney+', 'disneyplus.com disney-plus.net dssott.com bamgrid.com'],
  ['amazon_streaming', 'Prime Video', 'primevideo.com amazonvideo.com aiv-cdn.net aiv-delivery.net atv-ps.amazon.com atv-ps-eu.amazon.com atv-ps-fe.amazon.com atv-ext.amazon.com atv-ext-eu.amazon.com atv-ext-fe.amazon.com'],
  ['apple_streaming', 'Apple TV+', 'tv.apple.com uts-api.itunes.apple.com play-edge.itunes.apple.com hls.itunes.apple.com'],
  ['hbomax', 'HBO Max', 'hbomax.com max.com hbo.com hbomaxcdn.com'],
  ['hulu', 'Hulu', 'hulu.com hulustream.com huluim.com'],
  ['paramountplus', 'Paramount+', 'paramountplus.com pplusstatic.com cbsi.live.ott.irdeto.com'],
  ['peacock_tv', 'Peacock', 'peacocktv.com'],
  ['discoveryplus', 'Discovery+', 'discoveryplus.com disco-api.com'],
  ['crunchyroll', 'Crunchyroll', 'crunchyroll.com vrv.co'],
  ['plex', 'Plex', 'plex.tv plex.direct plexapp.com'],
  ['samsung_tv_plus', 'Samsung TV Plus', 'samsungtvplus.com'],
  ['pluto_tv', 'Pluto TV', 'pluto.tv plutotv.net'],
  ['twitch', 'Twitch', 'twitch.tv ttvnw.net jtvnw.net twitchcdn.net'],
  ['dailymotion', 'Dailymotion', 'dailymotion.com dmcdn.net dm-event.net'],
  ['vimeo', 'Vimeo', 'vimeo.com vimeocdn.com'],
  ['tiktok', 'TikTok', 'tiktok.com tiktokv.com tiktokcdn.com tiktokcdn-us.com tiktokcdn-eu.com byteoversea.com ibyteimg.com ibytedtos.com muscdn.com musical.ly'],
  ['instagram', 'Instagram', 'instagram.com cdninstagram.com'],
  ['facebook', 'Facebook', 'facebook.com facebook.net fbcdn.net fb.com fb.watch'],
  ['snapchat', 'Snapchat', 'snapchat.com sc-cdn.net snap-dev.net snapkit.com'],
  ['spotify', 'Spotify', 'spotify.com scdn.co spotifycdn.com'],
  ['roblox', 'Roblox', 'roblox.com rbxcdn.com rbx.com'],
  ['minecraft', 'Minecraft', 'minecraft.net minecraftservices.com mojang.com'],
  ['epic_games', 'Epic Games (Fortnite)', 'epicgames.com epicgames.dev fortnite.com unrealengine.com'],
  ['steam', 'Steam', 'steampowered.com steamcommunity.com steamstatic.com steamcontent.com'],
  ['playstation', 'PlayStation', 'playstation.com playstation.net sonyentertainmentnetwork.com'],
  ['xboxlive', 'Xbox', 'xbox.com xboxlive.com xboxservices.com'],
  ['nintendo', 'Nintendo', 'nintendo.com nintendo.net'],
  ['shahid', 'Shahid', 'shahid.net shahid.mbc.net', true],
  ['starzplay', 'StarzPlay', 'starzplay.com starzplayarabia.com', true],
  ['osn', 'OSN+', 'osnplus.com osn.com', true],
  ['tod', 'TOD', 'tod.tv', true],
];
const list = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(x => String(x).trim()).filter(Boolean);

// what was picked → {all, services: AdGuard Home's ids, domains, bad: what can't be blocked with this kind}
export function blockWhat(what, kind) {
  const out = { all: false, services: [], domains: [], bad: [] }, L = list(what);
  for (const x of L) {
    const s = SERVICES.find(y => y[0] === x);
    if (x === EVERYTHING) out.all = true;
    else if (s && isAdguard(kind) && !s[3]) out.services.push(x);
    else if (s) out.domains.push(...s[2].split(' '));
    else {
      const d = x.toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^(\*\.|www\.)/, '').replace(/[/:?#].*$/, '');
      if (/^([a-z0-9_]([a-z0-9_-]*[a-z0-9])?\.)+[a-z0-9-]{2,}$/.test(d)) out.domains.push(d);
      else if (isAdguard(kind) && /^[a-z0-9_]+$/.test(d)) out.services.push(d); // another of AdGuard Home's services, typed by its id
      else out.bad.push(x);
    }
  }
  if (out.all) { out.services = []; out.domains = []; }
  out.services = [...new Set(out.services)]; out.domains = [...new Set(out.domains)];
  return out;
}
// the TV's addresses (one or several, with commas): quotes and rule signs have no place in one
export const netClients = v => list(String(v || '').split(',')).map(x => x.replace(/['"|\\\s]+/g, ' ').trim()).filter(Boolean);
// the address as typed → its base: http:// when none is given, and without the page (/admin, /login.html, /control…)
export function netUrl(v, kind) {
  if (kind === 'adguard_app') return APP_URL;
  let s = String(v || '').trim(); if (!s) return '';
  if (!/^[a-z]+:\/\//i.test(s)) s = 'http://' + s;
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname ? u.origin : ''; } catch (e) { return ''; }
}
// https on a bare address: its certificate can't match
const looseTls = url => /^https:\/\/(\d+(\.\d+){3}|\[)/.test(url);

// the choices, checked: null (no block), {error} (what is missing, an English text), or what the steps below need
export function netConfig(n) {
  const kind = n?.kind || 'none'; if (kind === 'none' || !NET_KINDS[kind]) return null;
  if (kind === 'switch') return n.entity ? { kind, entity: n.entity, blocked: n.blocked === 'off' ? 'off' : 'on' } : { error: 'Pick the switch that blocks the TV.' };
  const url = netUrl(n.url, kind), clients = netClients(n.ip), what = blockWhat(n.what, kind);
  if (!url) return { error: 'Type the address of AdGuard Home or Pi-hole, e.g. http://192.168.1.10' };
  if (!clients.length) return { error: 'Type the TV’s IP address.' };
  if (what.bad.length) return { error: 'Not a site or a service: {0}', arg: what.bad.join(', ') };
  if (!what.all && !what.services.length && !what.domains.length) return { error: 'Pick what to block.' };
  return { kind, url, clients, what, loose: looseTls(url) };
}

export const RULE_MARK = tag => `! Sweet Home: ${tag}`;
export const ruleEnd = clients => `client=${clients.map(c => `'${c}'`).join('|')},important`; // only for the TV, and before any allow rule
// Pi-hole's deny regex. The mark is one more name in it: Pi-hole keeps each regex once, and two TVs can block the same
export const denyRegex = (what, tag) => (what.all ? `^(.*|${tag})$` : `(\\.|^)(${[...what.domains.map(d => d.replace(/\./g, '\\.')), tag].join('|')})$`);

const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`; // a Jinja string
const jl = a => `[${a.map(q).join(', ')}]`;
const CMD = 'rest_command.sweet_home_';
// the commands each kind needs in Home Assistant (made by the text pasted into configuration.yaml)
export const netCommands = kind => (isAdguard(kind) ? ['adguard_rules', 'adguard_services', 'adguard_set_rules'] : kind === 'pihole' ? ['pihole_login', 'pihole_get', 'pihole_post', 'pihole_put', 'pihole_logout'] : []).map(x => `sweet_home_${x}`);
export const netReady = (hass, kind) => netCommands(kind).every(c => hass?.services?.rest_command?.[c]);

// the text for configuration.yaml, and the one for secrets.yaml ('' when no password is needed)
export function netYaml(kind, url) {
  const tls = looseTls(url) ? '\n    verify_ssl: false' : '', json = '\n    content_type: application/json';
  if (isAdguard(kind)) {
    const auth = kind === 'adguard_app' ? '' : '\n    username: !secret sweet_home_adguard_user\n    password: !secret sweet_home_adguard_password';
    const cmd = (name, method, path, rest = '') => `  sweet_home_adguard_${name}:\n    url: "${url}/control/${path}"\n    method: ${method}${auth}${tls}${rest}\n`;
    return {
      config: `rest_command:\n${cmd('rules', 'get', 'filtering/status')}${cmd('services', 'get', 'blocked_services/all')}${cmd('set_rules', 'post', 'filtering/set_rules', `${json}\n    payload: "{{ {'rules': rules} | to_json }}"`)}`,
      secrets: auth ? 'sweet_home_adguard_user: "your AdGuard Home user name"\nsweet_home_adguard_password: "your AdGuard Home password"\n' : '',
    };
  }
  const sid = '\n    headers:\n      X-FTL-SID: "{{ sid }}"', body = `${json}\n    payload: "{{ body | to_json }}"`;
  const cmd = (name, method, path, rest = '') => `  sweet_home_pihole_${name}:\n    url: "${url}/api/${path}"\n    method: ${method}${tls}${rest}\n`;
  return {
    config: `rest_command:\n${cmd('login', 'post', 'auth', `${json}\n    payload: !secret sweet_home_pihole_login`)}${cmd('get', 'get', '{{ path }}', sid)}${cmd('post', 'post', '{{ path }}', sid + body)}${cmd('put', 'put', '{{ path }}', sid + body)}${cmd('logout', 'delete', 'auth', sid)}`,
    secrets: 'sweet_home_pihole_login: \'{"password": "your Pi-hole app password"}\'\n',
  };
}

// --- the automation's steps (Home Assistant) ---
// They bring the block in line with `state` ('on' / 'off', a variable set before them) and write only when something differs,
// so they can run again at any time. A step that can't reach the server ends them there: nothing is written on a guess.
const call = (name, data, response) => ({ action: CMD + name, ...(data ? { data } : {}), ...(response ? { response_variable: response } : {}), continue_on_error: true });
const when = value_template => ({ condition: 'template', value_template });
const got = (v, key) => `{{ ${v} is defined and ${v}.status == 200 and ${v}.content is mapping and ${q(key)} in ${v}.content }}`;

function adguardSteps(c, tag) {
  const svc = c.what.services, end = ruleEnd(c.clients), own = c.what.all ? [`||*^$${end}`] : c.what.domains.map(d => `||${d}^$${end}`);
  return [
    { delay: { milliseconds: '{{ range(0, 4000) | random }}' } }, // two TVs at the same moment (midnight): each rewrites the whole list, so one after the other
    call('adguard_rules', null, 'agh'), when(got('agh', 'user_rules')),
    ...(svc.length ? [{ if: [when("{{ state == 'on' }}")], then: [call('adguard_services', null, 'svc')] },
      when(got('svc', 'blocked_services').replace('{{ ', "{{ state == 'off' or (").replace(' }}', ') }}'))] : []),
    { variables: { rules: `{%- set n = namespace(out=[], mine=false) -%}\n{%- for r in agh.content.user_rules or [] -%}\n`
      + `{%- if r == ${q(RULE_MARK(tag))} -%}{%- set n.mine = true -%}\n{%- elif not (n.mine and r is search("client='.*',important$")) -%}{%- set n.mine = false -%}{%- set n.out = n.out + [r] -%}{%- endif -%}\n{%- endfor -%}\n`
      + `{%- if state == 'on' -%}{%- set n.out = n.out + [${q(RULE_MARK(tag))}] + ${jl(own)} -%}\n`
      + (svc.length ? `{%- for s in svc.content.blocked_services if s.id in ${jl(svc)} -%}{%- for r in s.rules -%}{%- set n.out = n.out + [r ~ (',' if '$' in r else '$') ~ ${q(end)}] -%}{%- endfor -%}{%- endfor -%}\n` : '')
      + `{%- endif -%}\n{{ n.out }}` } },
    when('{{ rules is list and rules != (agh.content.user_rules or []) }}'),
    call('adguard_set_rules', { rules: '{{ rules }}' }),
  ];
}
function piholeSteps(c, tag) {
  const rx = denyRegex(c.what, tag), sid = '{{ sid }}', get = (path, v) => call('pihole_get', { path, sid }, v);
  const post = (path, body) => call('pihole_post', { path, sid, body }), put = (path, body, v) => call('pihole_put', { path, sid, body }, v);
  return [
    call('pihole_login', null, 'login'), when(got('login', 'session')),
    { variables: { sid: "{{ login.content.session.sid or '' }}" } },
    get('domains/deny/regex', 'deny'),
    { if: [when(got('deny', 'domains'))], then: [
      { variables: { mine: `{{ deny.content.domains | selectattr('comment', 'eq', ${q(tag)}) | map(attribute='domain') | list }}` } },
      { if: [when(`{{ mine and (state == 'off' or mine != ${jl([rx])}) }}`)], then: [
        post('domains:batchDelete', "{%- set n = namespace(out=[]) -%}{%- for d in mine -%}{%- set n.out = n.out + [{'item': d, 'type': 'deny', 'kind': 'regex'}] -%}{%- endfor -%}{{ n.out }}")] },
      { if: [when("{{ state == 'on' }}")], then: [
        put(`groups/${tag}`, { name: tag, comment: 'Sweet Home', enabled: true }, 'group'), get('clients', 'known'),
        { if: [when(got('group', 'groups')), when(got('known', 'clients'))], then: [
          { variables: { gid: '{{ group.content.groups[0].id }}' } },
          { repeat: { for_each: c.clients, sequence: [
            { variables: { was: "{{ known.content.clients | selectattr('client', 'eq', repeat.item) | list }}" } },
            { if: [when('{{ not was or gid not in was[0].groups }}')], then: [
              put('clients/{{ repeat.item | urlencode }}', "{{ {'comment': was[0].comment if was else 'Sweet Home', 'groups': (was[0].groups if was else [0]) + [gid]} }}")] },
          ] } },
          { if: [when(`{{ mine != ${jl([rx])} }}`)], then: [post('domains/deny/regex', `{{ {'domain': ${q(rx)}, 'comment': ${q(tag)}, 'groups': [gid], 'enabled': true} }}`)] },
        ] },
      ] },
    ] },
    call('pihole_logout', { sid }), // Pi-hole allows only a few open sessions
  ];
}
export function netSteps(c, tag) {
  if (c.kind === 'switch') return [{ action: `homeassistant.turn_{{ 'on' if (state == 'on') == ${c.blocked === 'on' ? 'true' : 'false'} else 'off' }}`, target: { entity_id: c.entity }, continue_on_error: true }];
  return c.kind === 'pihole' ? piholeSteps(c, tag) : adguardSteps(c, tag);
}

// --- what can be filled in for the user ---
// AdGuard Home / Pi-hole already in Home Assistant: {kind, url} (their integration's device knows the address)
export function findBlocker(hass) {
  for (const [plat, kind] of [['adguard', 'adguard'], ['pi_hole', 'pihole']]) {
    const e = Object.values(hass?.entities || {}).find(x => x.platform === plat && x.device_id), u = e && hass.devices?.[e.device_id]?.configuration_url;
    if (!e) continue;
    return /^homeassistant:/.test(u || '') ? { kind: 'adguard_app', url: '' } : { kind, url: netUrl(u, kind) };
  }
  return null;
}
// the TV's IP address, when a device tracker (the router's integration) knows it: the same device, or the same MAC address
export function findAddress(hass, tv) {
  const dev = hass?.entities?.[tv]?.device_id, S = hass?.states || {}; if (!dev) return '';
  const mac = (hass.devices?.[dev]?.connections || []).filter(c => c[0] === 'mac').map(c => String(c[1]).toLowerCase());
  const id = Object.keys(S).find(k => k.startsWith('device_tracker.') && S[k].attributes?.ip
    && (hass.entities[k]?.device_id === dev || mac.includes(String(S[k].attributes.mac || '').toLowerCase())));
  return id ? String(S[id].attributes.ip) : '';
}
