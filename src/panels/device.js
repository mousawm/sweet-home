// Sweet Home — device cards: a tap on an appliance (in 3D, or its row in the room's panel) opens its own card: what it is
// doing and how long is left, its temperatures, program, start / pause / stop, options and what needs care, for whatever the
// brand's integration provides. src/devcard.js finds the appliances and reads them; src/devart.js draws the picture.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { isRTL, t as tr, uiLang } from '../i18n.js';
import { MODEL, FURN, ROOM, esc, ic, bidi, clamp, ago, pretty, BAD, BIN_LABEL, DC_ICON, domIcon, furnName, furnIcon } from '../core.js';
import { DEV_KINDS, COLD, ONLY_PIECE, QUICK, PIECE_KINDS, deviceIndex, devName, pieceDevice, pieceLinks, standsFor, kindOf, readDevice, rootOf, keyOf } from '../devcard.js';
import { devArt } from '../devart.js';

const dom = id => String(id).split('.')[0];
// the state in the card's words, when the entity itself has none that says it better (a plug, a vacuum, a hood's fan)
const STAGE = { run: 'Running', pause: 'Paused', wait: 'Waiting to start', action: 'Needs attention', error: 'Problem', done: 'Finished', idle: 'Ready', off: 'Off', on: 'On' };
const ZONE = { fridge: ['Fridge', 'mdi:fridge-outline'], freezer: ['Freezer', 'mdi:snowflake'], flex: ['Flex zone', 'mdi:fridge-variant-outline'], chiller: ['Chiller', 'mdi:fridge-variant-outline'], chiller_left: ['Left chiller', 'mdi:fridge-variant-outline'], chiller_right: ['Right chiller', 'mdi:fridge-variant-outline'], wine: ['Wine cooler', 'mdi:glass-wine'],
  top_zone: ['Top zone', 'mdi:fridge-top'], middle_zone: ['Middle zone', 'mdi:fridge-variant-outline'], bottom_zone: ['Bottom zone', 'mdi:fridge-bottom'], zone_1: ['Zone 1', 'mdi:thermometer'], zone_2: ['Zone 2', 'mdi:thermometer'], zone_3: ['Zone 3', 'mdi:thermometer'] };
// an option's icon, by its key
const OPT_ICONS = [[/child_lock|key_?lock|control_lock/, 'mdi:lock-outline'], [/ice/, 'mdi:snowflake-variant'], [/super_?cool|power_cool|express_fridge|rapid|super_?freez|power_freeze|super_?frost|express/, 'mdi:snowflake'], [/keep_warm|heat|warm/, 'mdi:heat-wave'], [/steam/, 'mdi:pot-steam-outline'], [/eco|power_save|energy/, 'mdi:leaf'],
  [/sabbath/, 'mdi:candelabra'], [/vacation|holiday/, 'mdi:bag-suitcase-outline'], [/night|silent|quiet|sleep/, 'mdi:weather-night'], [/party/, 'mdi:party-popper'], [/dry/, 'mdi:tumble-dryer'], [/spin/, 'mdi:rotate-right'], [/rins|water|soak|wash/, 'mdi:water-outline'], [/temp/, 'mdi:thermometer'], [/half|load/, 'mdi:circle-half-full'],
  [/sanit|hygien|steril|uv/, 'mdi:shield-check-outline'], [/speed|boost|vario|turbo/, 'mdi:speedometer'], [/light|lamp|led|display/, 'mdi:lightbulb-outline'], [/sound|buzz|beep|volume|mute/, 'mdi:volume-high'], [/filter/, 'mdi:air-filter'], [/descal|clean|backflush/, 'mdi:spray-bottle'], [/delay|time|timer|duration|start_in|finish_in|alarm_clock/, 'mdi:timer-outline'], [/brush/, 'mdi:broom'], [/dust|bin/, 'mdi:delete-outline'], [/coffee|bean|shot|cup/, 'mdi:coffee-outline'], [/salt/, 'mdi:shaker-outline'], [/deterg|rinse_aid|soften/, 'mdi:bottle-tonic-outline'], [/reset/, 'mdi:restart']];

export class DevicePanels {
  _apH() { const h = this._hass || {}; return { states: h.states || {}, entities: h.entities || {}, devices: h.devices || {} }; }
  // device id → entities, kept until the registry changes
  _apIndex(H) { const c = this._apIx; if (c && c.e === H.entities && c.d === H.devices) return c.x; return (this._apIx = { e: H.entities, d: H.devices, x: deviceIndex(H) }).x; }
  // is this piece one whose tap opens a device card: an appliance, or any piece linked to one (a Device put for a robot vacuum)
  _apPiece(f) {
    if (!MODEL?.deviceCards || !f?.entities?.length || ['tv', 'charger', 'car', 'ac'].includes(f.type)) return false;
    if (f.type === 'bed' && !f.occ) return false; // (a bed's lamp is not who is in it)
    if (PIECE_KINDS[f.type]) return f.entities.some(id => this.s(id));
    const H = this._apH(), ix = this._apIndex(H);
    return f.entities.some(id => { const d = H.entities[id]?.device_id && rootOf(H.devices, H.entities[id].device_id); return d && kindOf(H, d, ix.get(d) || []); });
  }
  // a device's name: the one given on this dashboard, else Home Assistant's
  _dvName(d) { return MODEL?.devNames?.[d] || devName(this._hass?.devices?.[d]); }
  // a row's name, and how it is renamed (panels/rename.js): `rn` the entity that stands for it, else its device; `own` its name when none is given
  _apNamed(a) {
    const H = this._apH(), given = this._nameMap || {}, lead = standsFor(H, a, a.f?.entities, this._hass?._raw?.states || H.states);
    const own = devName(H.devices[a.device]) || (a.f ? furnName({ ...a.f, name: '' }) : '');
    return { ...a, own, rn: lead || a.device || null, name: a.f?.name || given[a.device] || given[lead] || (a.device && this._dvName(a.device)) || own };
  }
  // the name a piece goes by: its row's, or what kind of piece it is
  _pieceName(f) { return (this._hass && this._apPiece(f) && this._apGet('ap:' + f.idx)?.name) || furnName(f); }
  // what a card key shows: 'ap:<piece number>' or 'dev:<device id>' → { key, kind, device, ids, name, own, rn, icon, room }
  _apGet(key) {
    const H = this._apH(), ix = this._apIndex(H), k = String(key), v = k.slice(k.indexOf(':') + 1);
    if (k.startsWith('ap:')) {
      const f = FURN[Number(v)]; if (!f?.entities?.length) return null;
      const a = pieceDevice(H, f.type, f.entities, ix);
      return this._apNamed({ ...a, key: k, f, icon: f.icon || DEV_KINDS[a.kind]?.[1] || furnIcon(f), room: ROOM[f.room]?.name || '', main: f.entities[0] });
    }
    const ids = ix.get(v), D = H.devices[v], kind = D && ids && kindOf(H, v, ids); if (!kind) return null;
    const r = Object.values(ROOM).find(x => x.appliances?.some(a => a.device === v));
    return this._apNamed({ key: k, device: v, kind, ids, icon: DEV_KINDS[kind][1], room: r?.name || this._hass?.areas?.[D.area_id]?.name || '', main: pieceLinks(H, { kind, ids })[0] || ids[0] });
  }
  // every entity the rooms' rows read: a piece linked to one entity of its device follows the others too (its switch, its phase, its alerts)
  _apDeps() { return MODEL?.deviceCards && this._hass ? [...new Set(FURN.filter(f => f.entities?.length && this._apPiece(f)).flatMap(f => this._apGet('ap:' + f.idx)?.ids || []))] : []; }
  // the appliances of a room: its pieces first, then the area's devices that no piece stands for
  _apList(r) {
    if (!MODEL?.deviceCards || !this._hass) return [];
    const H = this._apH(), out = FURN.filter(f => f.room === r.id && this._apPiece(f)).map(f => this._apGet('ap:' + f.idx)).filter(Boolean);
    const seen = new Set(FURN.flatMap(f => f.entities || []).map(id => H.entities[id]?.device_id).filter(Boolean).map(d => rootOf(H.devices, d)));
    for (const a of r.appliances || []) if (!seen.has(a.device)) { const x = this._apGet('dev:' + a.device); if (x) out.push(x); }
    return out;
  }

  /* ---------- words ---------- */
  // a state or an option as Home Assistant words it in the user's language; a raw key (heavy_duty, dishcare_…_eco_50) made readable
  _apTxt(id, v) {
    const st = this.s(id); if (!st) return '';
    const raw = v ?? st.state; let s;
    try { s = this._hass.formatEntityState?.(st, v); } catch (e) { /* not ready */ }
    if (!s || s === String(raw)) s = isNaN(Number(raw)) ? pretty(String(raw).replace(/^.*_program_/, '').replace(/^[a-z]+(-[a-z]+)+$/, w => w.replace(/-/g, ' '))) : `${raw}${v == null && st.attributes.unit_of_measurement ? ' ' + st.attributes.unit_of_measurement : ''}`;
    return s;
  }
  // an entity's own name, without its device's ("Family Hub Power cool" → "Power cool"); one named on this dashboard, as typed
  _apLabel(id, a) {
    if (this._nameMap?.[id]) return this._nameMap[id];
    const D = this._hass?.devices?.[this._hass.entities?.[id]?.device_id], full = String(this.s(id)?.attributes.friendly_name || id.split('.')[1].replace(/_/g, ' ')).trim();
    for (const n of [D?.name_by_user, D?.name, a?.name]) if (n && full.toLowerCase().startsWith(n.toLowerCase() + ' ')) { const s = full.slice(n.length + 1).trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
    return full === D?.name || full === D?.name_by_user ? tr(DEV_KINDS[a?.kind]?.[0] || 'Device') : full;
  }
  _apDur(min) { const m = Math.max(1, Math.round(min)), h = Math.floor(m / 60); return !h ? tr('{0} min', m) : m % 60 ? tr('{0} h {1} min', h, m % 60) : tr('{0} h', h); }
  _apClock(ms) { return new Date(ms).toLocaleTimeString(uiLang(), { hour: 'numeric', minute: '2-digit' }); }
  // (kept left to right inside Arabic text: -18°, not °18-)
  _apDeg(v) { const x = v == null || isNaN(v) ? '' : `${Math.round(v * 10) / 10}°`; return x && isRTL() ? `\u2066${x}\u2069` : x; }
  // a compartment's reading and target
  _apZone(z) {
    const cur = z.cur ? this.n(z.cur) : z.own ? Number(this.s(z.own)?.attributes.current_temperature) : null;
    const goal = z.set && dom(z.set) !== 'select' ? this._apT(z.set) : z.goal ? this.n(z.goal) : null;
    return { cur, goal };
  }
  // what it is doing, in one line: [text, class]
  _apSay(a, d) {
    const w = d.word;
    if (d.offline) return [tr('Offline'), 'na'];
    if (ONLY_PIECE.includes(a.kind)) return this._gadSay(a, d); // panels/gadget.js
    const word = d.stage === 'on' || d.stage === 'off' || (w?.id && !['sensor'].includes(dom(w.id))) ? tr(STAGE[d.stage] || '—') : w?.text ? tr(pretty(w.text)) : w?.id ? this._apTxt(w.id) : d.stage ? tr(STAGE[d.stage]) : '';
    if (w?.id && dom(w.id) === 'vacuum') return [tr(pretty(this.v(w.id))), d.stage === 'run' ? 'run' : d.stage === 'error' ? 'bad' : ''];
    if (['error', 'action'].includes(d.stage)) return [word, 'bad'];
    if (d.stage) return [word, d.stage === 'run' || d.stage === 'on' ? 'run' : d.stage];
    if (w && word) return [word, '']; // a word not known here: as the brand gives it
    if (COLD.includes(a.kind)) return d.doors.some(x => x.open) ? [tr('Door open'), 'bad'] : [d.temps.length ? tr('Cooling') : '', ''];
    return ['', ''];
  }

  /* ---------- the rows in a room's panel ---------- */
  _apRow(a) {
    const H = this._apH(), d = readDevice(H, a), [say, cls] = this._apSay(a, d), open = d.doors.filter(x => x.open), bad = d.alerts.filter(x => x.level === 'bad');
    const left = open.length && (COLD.includes(a.kind) || d.stage === 'run'); // a washing machine left ajar when it is done is as it should be
    const temps = COLD.includes(a.kind) ? d.temps.map(z => { const x = this._apZone(z); return this._apDeg(x.cur ?? x.goal); }).filter(Boolean).join(' · ') : '';
    const busy = ['run', 'pause', 'wait'].includes(d.stage), hot = !COLD.includes(a.kind) && busy && d.temps.length ? this._apDeg(this._apZone(d.lead).cur) : '';
    const ph = d.phase && d.stage === 'run' ? this._apTxt(d.phase) : say;
    const txt = d.offline ? tr('Offline') : bad.length ? this._apLabel(bad[0].id, a) : open.length && (left || d.stage !== 'done') ? tr('Door open') + (temps ? ` · ${temps}` : '')
      : temps || (d.stage === 'run' && a.kind === 'printer' ? '' : this._gadLine(a, d)) || [ph, d.left ? tr('{0} left', this._apDur(d.left)) : hot].filter(Boolean).join(' · ') || tr('Ready');
    const tone = d.offline ? 'na' : bad.length || left || cls === 'bad' ? 'open' : cls === 'run' ? 'on' : '';
    const sw = d.offline ? null : QUICK.includes(a.kind) ? d.R.main[0] : ['extractor', 'ventilation', 'pedestal', 'wallfan'].includes(a.kind) ? d.G.power?.id : null, isOn = sw && (dom(sw) === 'vacuum' ? d.stage === 'run' : this._apOn(sw)); // (its own switch: what a tap changes)
    const btn = sw ? `<button class="pow ${isOn ? 'on' : ''}" data-act="ap" data-op="quick" data-id="${sw}" aria-label="${esc(tr(isOn ? 'Turn off' : 'Turn on'))}">${ic(dom(sw) === 'vacuum' ? (isOn ? 'mdi:pause' : 'mdi:play') : 'mdi:power')}</button>` : '';
    return `<div class="mrow aprow ${tone}" role="button" tabindex="0" data-act="devcard" data-k="${esc(a.key)}" data-id="${a.main}">${ic(a.icon)}<span>${esc(a.name)}</span>${!bad.length && d.alerts.length ? ic('mdi:alert-circle-outline', 'apw') : ''}<b>${bidi(esc(txt))}</b>${btn || ic('mdi:chevron-right', 'apch')}</div>`;
  }

  /* ---------- the card ---------- */
  _devSheet(head) {
    const key = this._info, a = this._apGet(key); if (!a) return head('mdi:help-circle-outline', tr('Not found'), '');
    const H = this._apH(), D = H.devices[a.device], d = readDevice(H, a), R = d.R, [say, cls] = this._apSay(a, d), L = id => this._apLabel(id, a);
    const busy = ['run', 'pause', 'wait', 'action'].includes(d.stage);
    // a button that asks to be tapped again keeps its question when the card is redrawn meanwhile
    const ask = (op, id, o = '') => { const at = this._confirm?.[`${op}:${id}:${o}`]; return at && Date.now() - at < 3500 ? [' confirm', ` data-confirm="1" data-tip="${esc(tr(op === 'power' && !this._apOn(id) ? 'Tap again to turn on' : 'Tap again to confirm'))}"`] : ['', ' data-confirm="1"']; };
    const T = d.temps.map(z => ({ zone: z.zone, z, ...this._apZone(z) })), by = z => T.find(x => x.zone === z), show = x => (x ? this._apDeg(x.cur ?? x.goal) : '');
    const openIds = d.doors.filter(x => x.open).map(x => x.id), frz = openIds.some(id => /freez|frost/.test(keyOf(H, id))), oth = openIds.some(id => !/freez|frost/.test(keyOf(H, id)));
    const running = d.stage === 'run' || (d.stage === 'on' && ['hood', 'kettle', 'purifier', 'humidifier', 'dehumidifier', 'cooktop', 'oven'].includes(a.kind));
    const art = devArt(a.kind, { run: running, off: d.offline || d.stage === 'off', open: oth, freezerOpen: frz, lit: R.lights.some(id => this.on(id)), top: show(by('fridge') || by('') || (!COLD.includes(a.kind) && T.find(x => x.z === d.lead)) || by('wine') || (a.kind !== 'fridge' && by('freezer'))), bottom: show(by('freezer')) });

    /* a fireplace, or a piece of gadgets.js: its own picture and settings (panels/fireplace.js, panels/gadget.js) */
    const cb = (icon, label, attrs, cl = '') => `<button class="cbtn ${cl}" ${attrs}>${ic(icon)}<span>${tr(label)}</span></button>`;
    const X = d.F ? this._fireBits(a, d, { cb, ask, L }) : ONLY_PIECE.includes(a.kind) ? this._gadBits(a, d, { cb, ask, L }) : null;

    /* what it is doing: the state, the program and the phase, the time left */
    const prog = d.program ? d.program.text || this._apTxt(d.program.id) : '', phase = d.phase ? this._apTxt(d.phase) : '';
    const sub = [busy ? prog : '', phase !== say ? phase : '', !X && d.G && !d.offline ? this._gadSub(d.G) : ''].filter(Boolean).join(' · ');
    const quiet = !say ? tr('Ready') : say;
    const hero = `<div class="apart${cls ? ' ' + cls : ''}">${art || `<div class="apic">${ic(a.icon)}</div>`}<div class="apst"><b>${bidi(esc(quiet))}</b>${sub ? `<span>${bidi(esc(sub))}</span>` : ''}
      ${d.left ? `<em>${bidi(esc(tr(d.stage === 'wait' ? 'in {0}' : '{0} left', this._apDur(d.left))))}</em>${d.end && d.stage !== 'wait' ? `<span>${bidi(esc(tr('Done at {0}', this._apClock(d.end))))}</span>` : ''}` : ''}
      ${d.progress != null && d.stage !== 'done' ? `<div class="vtbar" role="progressbar" aria-valuenow="${d.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(tr('Progress'))}"><i class="now" style="width:${d.progress}%"></i></div>` : ''}</div></div>`;

    /* doors and what needs attention */
    const chips = [...d.doors.map(x => `<button class="apchip ${x.open ? (COLD.includes(a.kind) || d.stage === 'run' ? 'bad' : 'warn') : ''}" data-act="more" data-id="${x.id}">${ic(x.open ? 'mdi:door-open' : 'mdi:door-closed')}${esc(d.doors.length > 1 || this._nameMap?.[x.id] ? L(x.id) : tr('Door'))} · ${tr(x.open ? 'Open' : 'Closed')}</button>`),
      ...(d.remoteOff ? [`<button class="apchip warn" data-act="more" data-id="${R.remoteOn[0]}">${ic('mdi:remote-off')}${tr('Remote start is off on the appliance')}</button>`] : [])];
    const alerts = d.alerts.map(x => `<button class="mrow apal ${x.level}" data-act="more" data-id="${x.id}">${ic(x.level === 'bad' ? 'mdi:alert-circle' : 'mdi:alert-circle-outline')}<span>${esc(L(x.id))}</span><b>${bidi(esc(this._apVal(x.id)))}</b></button>`);

    /* start, pause, stop; a switch; a vacuum's own buttons */
    const ctl = (c, icon, label, cl, twice) => { if (!c) return ''; const op = c.opt ? 'opt' : 'press', q = twice ? ask(op, c.id, c.opt) : ['', '']; return cb(icon, label, `data-act="ap" data-op="${op}" data-id="${c.id}"${c.opt ? ` data-o="${esc(c.opt)}"` : ''}${q[1]}`, cl + q[0]); };
    const go = X ? X.act : [];
    if (!X && !d.offline) {
      go.push(ctl(d.ctl.start, 'mdi:play', 'Start', '', true), ctl(d.ctl.resume, 'mdi:play', 'Resume', ''), ctl(d.ctl.pause, 'mdi:pause', 'Pause', 'soft'), ctl(d.ctl.stop, 'mdi:stop', 'Stop', 'stop', true));
      const m = R.main[0];
      if (m && dom(m) === 'vacuum') {
        const run = d.stage === 'run', f = Number(this.s(m).attributes.supported_features || 0), v = (op, i, l, cl = '') => cb(i, l, `data-act="ap" data-op="vac" data-svc="${op}" data-id="${m}"`, cl);
        go.push(run ? v('pause', 'mdi:pause', 'Pause', 'soft') : v('start', 'mdi:play', 'Start'), f & 16 && this.v(m) !== 'docked' ? v('return_to_base', 'mdi:home-import-outline', 'Dock', 'soft') : '', f & 512 ? v('locate', 'mdi:map-marker-radius-outline', 'Locate', 'soft') : '');
      } else for (const id of [...R.main.filter(x => dom(x) !== 'water_heater' || Number(this.s(x).attributes.supported_features) & 8), ...R.power]) {
        // on asks twice; so does off where it does harm (a fridge, a wash under way); an oven or a kettle goes off at once
        const on = this._apOn(id), harm = COLD.includes(a.kind) || (busy && ['dishwasher', 'washer', 'dryer', 'washdry'].includes(a.kind));
        const q = dom(id) === 'fan' || QUICK.includes(a.kind) || (on && !harm) ? ['', ''] : ask('power', id), sole = R.main.length + R.power.length === 1;
        go.push(cb('mdi:power', on ? 'Switch off' : 'Switch on', `data-act="ap" data-op="power" data-id="${id}"${q[1]}${sole ? '' : ` title="${esc(L(id))}"`}`, (on ? 'soft' : '') + q[0]));
      }
    }
    const act = go.filter(Boolean);

    /* temperatures: the reading, and − target + when it can be set */
    const tz = T.map(({ zone, z, cur, goal }) => {
      const nm = ZONE[zone], label = nm ? tr(nm[0]) : tr('Temperature'), icon = nm?.[1] || 'mdi:thermometer', has = v => v != null && !isNaN(v);
      if (z.set && dom(z.set) === 'select') return this.pickChip(z.set, 'select', label, icon, true);
      if (!has(cur) && !has(goal)) return '';
      const row = (id, em, rest) => `<div class="vtgt"><button class="vtl" data-act="more" data-id="${id}">${ic(icon)}<span><b>${esc(label)}</b>${em ? `<em>${bidi(esc(em))}</em>` : ''}</span></button>${rest}</div>`;
      const st = (dir, word, i) => `<button class="ibtn round" data-act="ap" data-op="temp" data-id="${z.set}" data-d="${dir}" aria-label="${esc(tr(word))}">${ic(i)}</button>`;
      if (z.set && has(goal)) return row(z.cur || z.set, has(cur) ? tr('Now {0}', this._apDeg(cur)) : tr('Target'), `${st(-1, 'Lower', 'mdi:minus')}<b class="vtv">${bidi(this._apDeg(goal))}</b>${st(1, 'Higher', 'mdi:plus')}`);
      return row(z.cur || z.own || z.goal, has(cur) && has(goal) ? tr('Target {0}', this._apDeg(goal)) : has(cur) ? '' : tr('Target'), `<b class="vtv">${bidi(this._apDeg(has(cur) ? cur : goal))}</b>`);
    }).filter(Boolean);
    // a fan's speed, a (de)humidifier's target, their modes, a vacuum's suction
    const more = X?.rows || [];
    if (!X) for (const id of R.main) {
      const st = this.s(id), at = st.attributes, dm = dom(id);
      if (dm === 'fan' && at.percentage != null && Number(at.supported_features || 1) & 1) more.push(this._apRange(id, 'pct', 'mdi:fan', tr('Speed'), at.percentage, 0, 100, Math.max(1, Math.round(at.percentage_step || 1)), '%'));
      if (dm === 'humidifier' && at.humidity != null) more.push(this._apRange(id, 'hum', 'mdi:water-percent', at.current_humidity != null ? tr('Target · now {0}%', Math.round(at.current_humidity)) : tr('Target humidity'), at.humidity, at.min_humidity ?? 0, at.max_humidity ?? 100, at.target_humidity_step || 1, '%'));
      for (const k of { fan: ['fanpreset'], humidifier: ['hummode'], vacuum: ['suction'], water_heater: ['whmode'] }[dm] || []) more.push(this.pickChip(id, k, tr(k === 'suction' ? 'Suction' : 'Mode'), 'mdi:tune-variant', true));
    }

    /* the program and the options */
    const picks = R.programs.slice(0, 1).map(id => this.pickChip(id, 'select', tr('Program'), 'mdi:playlist-edit', true));
    const icon = id => { const k = keyOf(H, id), st = this.s(id); return OPT_ICONS.find(([re]) => re.test(k))?.[1] || st.attributes.icon || DC_ICON[st.attributes.device_class] || domIcon(dom(id), st.state, st.attributes); };
    const tiles = [], rows = [];
    for (const id of d.options) {
      const dm = dom(id), st = this.s(id), at = st.attributes;
      if (['switch', 'input_boolean', 'light'].includes(dm)) { const on = this.on(id); tiles.push(`<button class="vct ${on ? 'on' : ''}" data-act="ap" data-op="toggle" data-id="${id}" aria-pressed="${on}">${ic(dm === 'light' ? (on ? 'mdi:lightbulb-on' : 'mdi:lightbulb-outline') : icon(id))}<span><b>${esc(L(id))}</b><em>${tr(on ? 'On' : 'Off')}</em></span></button>`); }
      else if (dm.endsWith('select')) rows.push(this.pickChip(id, 'select', L(id), icon(id), true));
      else if (dm.endsWith('number')) rows.push(this._apRange(id, 'num', icon(id), L(id), Number(st.state), at.min ?? 0, at.max ?? 100, at.step || 1, at.unit_of_measurement || ''));
      else rows.push(this._entRow(id, { name: L(id) }));
    }
    for (const id of d.buttons) tiles.push(`<button class="vct${ask('press', id)[0]}" data-act="ap" data-op="press" data-id="${id}"${ask('press', id)[1]}>${ic(icon(id))}<span><b>${esc(L(id))}</b><em>${tr('Tap twice')}</em></span></button>`);

    /* usage, care, and everything else it reports */
    const stats = d.usage.map(id => { const s = this._apVal(id), m = /^(-?[\d.,\s\u00a0\u202f]*\d)\s*([^\d.,].*)$/.exec(s); return `<div data-act="more" data-id="${id}"><span>${esc(L(id))}</span><b>${bidi(m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(s))}</b></div>`; });
    const info = id => `<div class="mrow" data-act="more" data-id="${id}">${ic(icon(id))}<span>${esc(L(id))}</span><b>${bidi(esc(this._apVal(id)))}</b></div>`;
    const pct = id => { const n = this.n(id), u = this.s(id).attributes.unit_of_measurement; return u === '%' && n != null ? `<div class="apcare" data-act="more" data-id="${id}">${ic(icon(id))}<span>${esc(L(id))}</span><b>${bidi(Math.round(n) + '%')}</b><div class="vtbar"><i class="now" style="width:${clamp(n, 0, 100)}%"></i></div></div>` : info(id); };
    const sec = (t, h) => (h ? `<div class="dsec">${tr(t)}</div>${h}` : '');
    const fold = d.more.length ? `<button class="almore" data-act="ap" data-op="more" aria-expanded="${!!this._apMore}">${tr(this._apMore ? 'Show less' : 'All details ({0})', d.more.length)}</button>${this._apMore ? d.more.map(info).join('') : ''}` : '';
    const maker = [D?.manufacturer, D?.model].filter(Boolean).join(' · ');
    const link = D && this._hass?.user?.is_admin && !(this._viewOnly() && !this._unlocked()) ? `<button class="almore" data-act="ap" data-op="page" data-dev="${esc(a.device)}">${ic('mdi:open-in-new')} ${tr('Open in Home Assistant')}</button>` : '';
    return `${head(a.icon, a.name, [a.room, maker].filter(Boolean).join(' · ') || tr(DEV_KINDS[a.kind]?.[0] || 'Device'))}<div class="apcard">${X ? X.hero : hero}
      ${chips.length ? `<div class="apchips">${chips.join('')}</div>` : ''}${alerts.join('')}
      ${d.offline ? `<div class="empty">${ic('mdi:cloud-off-outline')} ${tr('Home Assistant can’t reach it now. Its controls come back with it.')}</div>` : ''}
      ${X ? '' : sec('Temperature', tz.join(''))}
      ${picks.length || act.length || more.length ? `<div class="dsec">${tr('Controls')}</div><div class="cctl">${picks.join('')}${act.length ? `<div class="apgo">${act.join('')}</div>` : ''}${more.join('')}</div>` : ''}
      ${X ? X.html + sec('Temperature', tz.join('')) : ''}
      ${sec('Options', (tiles.length ? `<div class="vcts">${tiles.join('')}</div>` : '') + (rows.length ? `<div class="cctl">${rows.join('')}</div>` : ''))}
      ${sec(['purifier', 'humidifier', 'dehumidifier'].includes(a.kind) ? 'Readings' : 'Usage', stats.length ? `<div class="vtrip">${stats.join('')}</div>` : '')}
      ${sec('Care', d.care.map(pct).join(''))}
      ${fold}${link}</div>`;
  }
  _apOn(id) { return ['water_heater', 'climate'].includes(dom(id)) ? !['off', ...BAD].includes(this.v(id)) : this.on(id); }
  // an entity's value in words: a problem or a door by its class, a time as "in 5 min", else as Home Assistant writes it
  _apVal(id) {
    const st = this.s(id), dc = st.attributes.device_class; if (BAD.includes(st.state)) return tr(pretty(st.state));
    if (dc === 'timestamp') { const m = (Date.parse(st.state) - Date.now()) / 6e4; return m > 0 && m < 48 * 60 ? tr('in {0}', this._apDur(m)) : ago(st.state, this._loc()); }
    if (dom(id) === 'binary_sensor') { const s = this._hass.formatEntityState?.(st); return s && s !== st.state ? s : tr(BIN_LABEL[dc]?.[st.state === 'on' ? 0 : 1] || (st.state === 'on' ? 'On' : 'Off')); }
    return this._apTxt(id);
  }
  // a slider row (a number, a fan's speed, the humidity target)
  _apRange(id, kind, icon, label, v, lo, hi, step, unit) {
    lo = Number(lo); hi = Number(hi); v = clamp(Number(v) || 0, lo, hi);
    const u = unit === '%' ? '%' : unit ? ' ' + unit : '', p = hi > lo ? Math.round((v - lo) / (hi - lo) * 100) : 0, lid = this.sliderLabel(id, kind);
    return `<div class="cnum aprng">${ic(icon)}<span>${esc(label)}</span><em id="${lid}" dir="ltr">${esc(v + u)}</em><input type="range" class="sl" min="${lo}" max="${hi}" step="${step}" value="${v}" style="--p:${p}%;--c:var(--teal)" data-${kind}="${id}" data-unit="${esc(u)}" data-lbl="${lid}" aria-label="${esc(label)}"></div>`;
  }

  /* ---------- taps ---------- */
  // the target shown: the one being chosen, else the appliance's own
  _apT(id) {
    const st = this.s(id), cur = Number((dom(id).endsWith('number') ? st?.state : st?.attributes.temperature) ?? NaN), p = this._apPend?.[id];
    if (p?.sent && cur === p.t) { clearTimeout(p.drop); delete this._apPend[id]; return cur; }
    return p ? p.t : cur;
  }
  _apAct(t) {
    const id = t.dataset.id, op = t.dataset.op, d = id && dom(id), again = () => { if (this._info) this._renderInfo(); this._rerender('drawer'); };
    if (op === 'more') { this._apMore = !this._apMore; return again(); }
    if (op === 'page') { this._closeSheet(); history.pushState(null, '', `/config/devices/device/${t.dataset.dev}`); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); return; }
    if (!this.s(id)) return;
    if (t.dataset.confirm && !this._armConfirm(t, `${op}:${id}:${t.dataset.o || ''}`, op === 'power' && !this._apOn(id) ? 'Tap again to turn on' : 'Tap again to confirm')) return;
    switch (op) {
      case 'press': this.call(d, 'press', { entity_id: id }); break;
      case 'opt': this.call(d, 'select_option', { entity_id: id, option: t.dataset.o }); break;
      case 'toggle': case 'power': this.call(d === 'climate' ? d : 'homeassistant', this._apOn(id) ? 'turn_off' : 'turn_on', { entity_id: id }, true); break;
      case 'vac': this.call('vacuum', t.dataset.svc, { entity_id: id }); break;
      case 'osc': case 'cover': case 'temp2': this._gadAct(t, id, op); break;
      case 'quick': if (d === 'vacuum') this.call('vacuum', ['cleaning', 'returning'].includes(this.v(id)) ? 'pause' : 'start', { entity_id: id }); else this.call(d, this._apOn(id) ? 'turn_off' : 'turn_on', { entity_id: id }, true); break;
      case 'temp': { // taps change the number on screen; one call goes out 1.2 s after the last (as the AC's)
        const a = this.s(id).attributes, isNum = d.endsWith('number'), step = Number(isNum ? a.step : a.target_temp_step) || 1;
        const lo = Number(isNum ? a.min : a.min_temp), hi = Number(isNum ? a.max : a.max_temp), base = Number(this._apT(id));
        const big = step < 1 && !isNum ? 0.5 : step < 0.5 ? 0.5 : step; // 0.1° steps would take for ever
        this._apGoal(id, clamp(base + big * Number(t.dataset.d), isNaN(lo) ? -40 : lo, isNaN(hi) ? 300 : hi));
        return again();
      }
    }
  }  // a target chosen on screen: shown at once, sent `wait` ms after the last change (null: not yet, a dial still being dragged)
  _apGoal(id, v, wait = 1200) {
    const d = dom(id), isNum = d.endsWith('number'), P = (this._apPend ||= {}), p = (P[id] ||= {}), again = () => { if (this._info) this._renderInfo(); this._rerender('drawer'); };
    clearTimeout(p.timer); clearTimeout(p.drop); p.t = Math.round(v * 100) / 100; p.sent = false; if (wait == null) return;
    p.timer = setTimeout(() => {
      p.sent = true;
      if (p.t !== (isNum ? Number(this.v(id)) : this.s(id)?.attributes.temperature)) this.call(d, isNum ? 'set_value' : 'set_temperature', { entity_id: id, [isNum ? 'value' : 'temperature']: p.t });
      p.drop = setTimeout(() => { if (P[id] === p) { delete P[id]; again(); } }, 10e3); // shown until it reports it, 10 s at most
      again();
    }, wait);
  }
}
