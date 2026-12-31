// Sweet Home — the cards of the devices that are pieces of their own (src/gadgets.js): the thermostat's dial, a radiator, a speaker, fans,
// a ventilation unit, a standing desk, a PC, a 3D printer, an aquarium, and who is in a bed.
// The rest of the card (alerts, options, care, details) is every appliance's: `_devSheet` in panels/device.js, which asks here for these parts.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { FURN, esc, ic, bidi, clamp, pretty, furnName, BAD, HVAC_COLOR, HVAC_ICON } from '../core.js';
import { deviceIndex, fireList, pieceDevice } from '../devcard.js';
import { devArt } from '../devart.js';
import { AIR_COLOR, bedState, climateState, gadgetState } from '../gadgets.js';

export const ACT_COLOR = { heating: '#fb923c', cooling: '#60a5fa', drying: '#fbbf24', fan: '#a5b4fc', idle: '#94a3b8', off: '#64748b' };
const AIR = { good: 'Good air', fair: 'Fair air', poor: 'Poor air' };
const ACT = { heating: 'Heating', cooling: 'Cooling', drying: 'Drying', fan: 'Fan', idle: 'Idle', off: 'Off' };
const DIAL = { heating: 'Heating to', cooling: 'Cooling to', drying: 'Drying', fan: 'Fan', idle: 'Holding', off: 'Turned off' };
const PRINTS = { run: 'Printing', pause: 'Paused', done: 'Finished', error: 'Problem', idle: 'Ready' };
const HUE = { radiator: '#fb923c', speaker: '#a78bfa', ventilation: '#34d399', desk: '#2dd4bf', bed: '#2dd4bf', pc: '#22d3ee', minipc: '#34d399', printer: '#fbbf24', aquarium: '#38bdf8' };
const has = v => v != null && !isNaN(v);
const up = e => e && !BAD.includes(e.st.state);

export class GadgetPanels {
  // a 3D piece now: what its device says, whichever of its entities is linked. (In Replay the day: as it was at that moment.)
  _gadOf(f) {
    if (f.type === 'bed') return bedState(f, id => this.s(id));
    if (!f.entities?.length || !this._hass) return gadgetState(f.type, [], f);
    const H = this._apH(), ids = pieceDevice(H, f.type, f.entities, this._apIndex(H) || deviceIndex(H)).ids;
    const S = gadgetState(f.type, fireList(this._past ? { ...H, states: Object.fromEntries(ids.map(id => [id, this.s(id)])) } : H, ids), f);
    if (this._seen3d) for (const e of Object.values(S.R).flat()) if (e) this._seen3d.add(e.id); // what Replay the day loads
    return S;
  }
  // its badge in the 3D view: [icon, the word beside it while it is on or its room is open, its colour, only a dot]
  _gadTag(f, S) {
    const t = f.type;
    if (t === 'thermostat') return [S.mode && S.mode !== 'off' ? HVAC_ICON[S.mode] : 'mdi:thermostat', this._apDeg(S.cur ?? S.set), ACT_COLOR[S.action]];
    if (t === 'desk') return ['mdi:desk', S.known ? this._gadLen(S) : '', HUE.desk];
    if (t === 'bed') return ['mdi:bed', S.n ? tr('{0} in bed', S.n) : '', HUE.bed];
    if (t === 'printer') return ['mdi:printer-3d', S.known && ['run', 'pause'].includes(S.stage) ? `${Math.round(S.p)}%` : '', HUE.printer];
    if (t === 'purifier') return ['mdi:air-purifier', '', AIR_COLOR[S.air] || AIR_COLOR.good];
    return [null, '', HUE[t] || '#60a5fa', ['pc', 'minipc', 'aquarium'].includes(t)];
  }
  // the desk's height as its own entity counts it: 112 cm, 44 in
  _gadLen(S, m = S.h) { return ['in', '"'].includes((S.R.heightN || S.R.height)?.st.attributes.unit_of_measurement) ? tr('{0} in', Math.round(m / 0.0254)) : tr('{0} cm', Math.round(m * 100)); }

  /* ---------- in words ---------- */
  // [what it is doing, class] (the card's title)
  _gadSay(a, d) {
    if (d.bed) return [d.bed.n ? tr('{0} in bed', d.bed.n) : tr('Nobody in bed'), d.bed.on ? 'run' : ''];
    const S = d.G, run = S.on ? 'run' : ''; if (S.offline) return [tr('Offline'), 'na'];
    switch (a.kind) {
      case 'thermostat': return [tr(ACT[S.action]), run];
      case 'radiator': return [tr(S.on ? 'Heating' : S.C && S.C.mode !== 'off' ? 'Idle' : 'Off'), run];
      case 'speaker': return [S.play ? tr(pretty(S.play)) : tr(S.on ? 'On' : 'Off'), run];
      case 'extractor': return [tr(S.on ? 'Drawing air out' : 'Off'), run];
      case 'ventilation': return [tr(S.on ? 'Fresh air on' : 'Off'), run];
      case 'desk': return [S.moving ? tr(S.way > 0 || (!S.way && S.want > S.h) ? 'Going up' : S.way < 0 || S.want ? 'Going down' : 'Moving') : S.known ? tr(S.h > 0.95 ? 'Standing' : 'Sitting') : tr('Desk'), run];
      case 'minipc': return [tr(S.on ? 'Online' : 'Offline'), run];
      case 'printer': return [tr(PRINTS[S.stage]), { run: 'run', pause: 'pause', error: 'bad' }[S.stage] || ''];
      case 'aquarium': return [S.feed ? tr('Feeding time') : !S.lit ? tr('Aquarium') : tr(S.on ? 'Light on' : 'Light off'), run];
      default: return [tr(S.on ? 'On' : 'Off'), run];
    }
  }
  // its line in the room's panel; '' for the usual one
  _gadLine(a, d) {
    if (d.offline || (!d.bed && !['thermostat', 'radiator', 'speaker', 'extractor', 'ventilation', 'pedestal', 'wallfan', 'desk', 'pc', 'minipc', 'printer', 'aquarium'].includes(a.kind))) return '';
    const S = d.bed || d.G, say = this._gadSay(a, d)[0], pct = v => (has(v) ? `${Math.round(v)}%` : '');
    const add = { thermostat: () => this._apDeg(S.action === 'idle' || S.action === 'off' ? S.cur : S.set ?? S.cur), radiator: () => (S.on ? pct(S.valve) : ''), speaker: () => (S.on ? S.title : ''), desk: () => (S.known ? this._gadLen(S) : ''), pc: () => (S.on && has(S.load) ? `CPU ${pct(S.load)}` : ''), minipc: () => (S.on && has(S.load) ? `CPU ${pct(S.load)}` : ''),
      printer: () => (['run', 'pause'].includes(S.stage) && S.known ? pct(S.p) : ''), aquarium: () => this._apDeg(S.temp) }[a.kind] || (() => (S.on && S.known ? pct(S.speed) : ''));
    return [say, add()].filter(Boolean).join(' · ');
  }
  // what an air device adds to its card's title: the air it measures
  _gadSub(S) {
    if (S.type === 'purifier') return [S.air ? tr(AIR[S.air]) : '', has(S.pm) ? `PM2.5 ${Math.round(S.pm)}` : ''].filter(Boolean).join(' · ');
    return has(S.hum) ? tr('Room humidity {0}%', Math.round(S.hum)) : '';
  }

  /* ---------- the thermostat's dial ---------- */
  // three quarters of a circle from its lowest to its highest temperature: an arc from the room's temperature to the target
  _gadDial(S) {
    const id = S.R.climate.id, two = S.low != null && S.high != null, set = two || S.mode === 'off' ? null : this._apT(id), off = S.mode === 'off', col = ACT_COLOR[S.action], lo = S.min, hi = Math.max(S.max, S.min + 1);
    const part = v => clamp((v - lo) / (hi - lo), 0, 1), xy = (v, q = 104) => { const a = (135 + part(v) * 270) * Math.PI / 180; return [130 + Math.cos(a) * q, 130 + Math.sin(a) * q].map(n => n.toFixed(1)); };
    const arc = (a, b, c, w = 16) => `<path d="M${xy(a)}A104 104 0 ${(part(b) - part(a)) * 270 > 180 ? 1 : 0} 1 ${xy(b)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`, knob = v => { const [x, y] = xy(v); return `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${col}" stroke-width="5"/>`; };
    const eps = (hi - lo) / 400, a = two ? this._gadGoal(id, 'low') : set, b = two ? this._gadGoal(id, 'high') : has(S.cur) ? S.cur : set, [x, y] = has(S.cur) ? xy(S.cur) : [];
    const now = [has(S.cur) ? tr('Now {0}', this._apDeg(S.cur)) : '', has(S.hum) ? `${Math.round(S.hum)}%` : ''].filter(Boolean).join(' · ');
    const big = off ? tr('Off') : two ? `${this._apDeg(a)} – ${this._apDeg(b)}` : has(set) ? this._apDeg(set) : this._apDeg(S.cur) || '—';
    return `<svg class="dial" viewBox="0 0 260 226" role="img" aria-label="${esc(`${tr(DIAL[S.action])} ${big}. ${now}`)}">${arc(lo, hi, 'color-mix(in srgb,var(--mu) 24%,transparent)')}
      ${has(a) && has(b) && !off ? `${arc(Math.min(a, b), Math.max(a, b, Math.min(a, b) + eps), col)}${x ? `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff"/>` : ''}${knob(a)}${two ? knob(b) : ''}` : ''}
      ${has(set) ? `<path class="dhit" data-dial="${id}" data-lo="${lo}" data-hi="${hi}" data-step="${S.step}" d="M${xy(lo)}A104 104 0 1 1 ${xy(hi)}"/>` : ''}
      ${off ? '' : `<text class="s" x="130" y="82" font-size="15" font-weight="600">${esc(tr(DIAL[S.action]))}</text>`}<text x="130" y="${two ? 130 : 138}" font-size="${two ? 30 : off ? 38 : 54}" font-weight="700">${esc(big)}</text><text class="s" x="130" y="164" font-size="15">${esc(now)}</text></svg>`;
  }
  // a target of a thermostat that keeps between two temperatures: the one being chosen, else its own
  _gadGoal(id, k) { const p = this._gadPend?.[id]; return p ? p[k] : Number(this.s(id)?.attributes[`target_temp_${k}`]); }
  // the dial, dragged by its ring: the number follows the finger, one call goes out when it lets go
  _gadInput() {
    const R = this.shadowRoot; let at = null;
    const move = e => {
      const { svg, d } = at, b = svg.getBoundingClientRect(), k = b.width / 260, x = (e.clientX - b.left) / k - 130, y = (e.clientY - b.top) / k - 130;
      let g = (Math.atan2(y, x) * 180 / Math.PI - 135 + 720) % 360; if (g > 270) g = g > 315 ? 0 : 270; // in the gap at the foot: the nearer end
      const lo = Number(d.lo), hi = Number(d.hi), st = Math.max(0.5, Number(d.step) || 0.5), v = clamp(Math.round((lo + g / 270 * (hi - lo)) / st) * st, lo, hi);
      if (v === at.v) return; at.v = v; this._apGoal(d.dial, v, null);
      const S = climateState({ st: this.s(d.dial) }), t = document.createElement('div'); t.innerHTML = this._gadDial({ ...S, R: { climate: { id: d.dial } }, hum: S.hum ?? at.hum });
      svg.innerHTML = t.firstElementChild.innerHTML; // (only the picture: the element under the finger stays)
    };
    R.addEventListener('pointerdown', e => {
      const el = e.target.closest?.('[data-dial]'); if (!el || e.button > 0) return;
      const svg = el.closest('.dial'), H = this._apGet(this._info || ''); at = { svg, d: { ...el.dataset }, hum: H?.f ? this._gadOf(H.f).hum : null }; this._dragging = svg; svg.setPointerCapture?.(e.pointerId); e.preventDefault(); move(e);
    });
    R.addEventListener('pointermove', e => { if (at) move(e); });
    R.addEventListener('pointerup', () => { if (!at) return; const { d, v } = at; at = null; this._dragging = null; if (v != null) this._apGoal(d.dial, v, 150); });
    R.addEventListener('pointercancel', () => { if (!at) return; const id = at.d.dial; at = null; this._dragging = null; if (this._apPend) delete this._apPend[id]; this._renderInfo(); });
  }
  _gadAct(t, id, op) {
    if (op === 'osc') this.call('fan', 'oscillate', { entity_id: id, oscillating: !this.s(id).attributes.oscillating });
    if (op === 'cover') this.call('cover', t.dataset.svc, { entity_id: id });
    if (op === 'temp2') { // between two temperatures: taps change the number on screen; both go out 1.2 s after the last
      const a = this.s(id).attributes, st = Math.max(0.5, Number(a.target_temp_step) || 0.5), lo = Number(a.min_temp ?? 7), hi = Number(a.max_temp ?? 35), Q = (this._gadPend ||= {});
      const p = (Q[id] ||= { low: Number(a.target_temp_low), high: Number(a.target_temp_high) }), k = t.dataset.o, v = clamp(p[k] + st * Number(t.dataset.d), lo, hi);
      p[k] = k === 'low' ? Math.min(v, p.high - st) : Math.max(v, p.low + st); clearTimeout(p.timer);
      p.timer = setTimeout(() => { this.call('climate', 'set_temperature', { entity_id: id, target_temp_low: p.low, target_temp_high: p.high }); p.timer = setTimeout(() => { if (Q[id] === p) { delete Q[id]; if (this._info) this._renderInfo(); } }, 4000); }, 1200);
      if (this._info) this._renderInfo();
    }
  }

  /* ---------- the card's parts ---------- */
  // h: helpers of _devSheet { cb: a button, ask: "tap again", L: an entity's name }
  _gadBits(a, d, { cb, ask, L }) {
    const S = d.bed || d.G, R = S.R || {}, [say, cls] = this._gadSay(a, d), act = [], rows = [], off = d.offline, k = a.kind, nm = (e, label) => this._nameMap?.[e?.id] || tr(label);
    const pct = v => `${Math.round(v)}%`;
    const top = (art, { sub, val, bar, ac } = {}) => `<div class="apart${cls ? ' ' + cls : ''}"${ac ? ` style="--ac:${ac}"` : ''}>${art}<div class="apst"><b>${bidi(esc(say))}</b>${sub ? `<span>${bidi(esc(sub))}</span>` : ''}${val ? `<em>${bidi(esc(val))}</em>` : ''}${has(bar) ? `<div class="vtbar" role="progressbar" aria-valuenow="${Math.round(bar)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(tr('Progress'))}"><i class="now" style="width:${clamp(bar, 0, 100)}%"></i></div>` : ''}</div></div>`;
    const pic = o => devArt(k, { run: S.on, off: off || (!S.on && !['desk', 'bed'].includes(k)), ...o });
    const sec = (title, h) => (h ? `<div class="dsec">${tr(title)}</div>${h}` : ''), box = h => (h ? `<div class="cctl">${h}</div>` : ''), tiles = l => (l.some(Boolean) ? `<div class="vcts">${l.join('')}</div>` : '');
    const press = (e, icon, label, cl = 'soft', twice) => { if (!e || (BAD.includes(e.st.state) && e.st.state !== 'unknown')) return ''; const q = twice ? ask('press', e.id) : ['', '']; return cb(icon, label, `data-act="ap" data-op="press" data-id="${e.id}"${q[1]}`, cl + q[0]); };
    // on / off: off asks twice only where it does harm (a PC's plug)
    const power = (e, harm) => { if (!up(e)) return ''; const on = this._apOn(e.id), q = harm && on ? ask('power', e.id) : ['', '']; return cb('mdi:power', on ? 'Switch off' : 'Switch on', `data-act="ap" data-op="power" data-id="${e.id}"${q[1]}`, (on ? 'soft' : '') + q[0]); };
    const tile = (e, icon, label, yes = 'On', no = 'Off') => { if (!up(e)) return ''; const on = this.on(e.id); return `<button class="vct ${on ? 'on' : ''}" data-act="ap" data-op="toggle" data-id="${e.id}" aria-pressed="${on}">${ic(icon)}<span><b>${esc(nm(e, label))}</b><em>${tr(on ? yes : no)}</em></span></button>`; };
    const set = (e, icon, label) => { if (!up(e)) return ''; const at = e.st.attributes; return e.d.endsWith('select') ? this.pickChip(e.id, 'select', nm(e, label), icon, true) : this._apRange(e.id, 'num', icon, nm(e, label), Number(e.st.state), at.min ?? 0, at.max ?? 100, at.step || 1, at.unit_of_measurement || ''); };
    const stat = (e, label) => { if (!up(e)) return ''; const s = this._apVal(e.id), m = /^(-?[\d.,\s\u00a0\u202f]*\d)\s*([^\d.,].*)$/.exec(s); return `<div data-act="more" data-id="${e.id}"><span>${esc(nm(e, label))}</span><b>${bidi(m ? `${esc(m[1])}<small>${esc(m[2])}</small>` : esc(s))}</b></div>`; };
    const stats = l => (l.some(Boolean) ? `<div class="vtrip">${l.join('')}</div>` : '');
    const care = (e, icon, label) => { if (!up(e) || !has(this.n(e.id))) return ''; const n = this.n(e.id); return e.st.attributes.unit_of_measurement !== '%' ? `<div class="mrow" data-act="more" data-id="${e.id}">${ic(icon)}<span>${esc(nm(e, label))}</span><b>${bidi(esc(this._apVal(e.id)))}</b></div>` : `<div class="apcare" data-act="more" data-id="${e.id}">${ic(icon)}<span>${esc(nm(e, label))}</span><b>${bidi(pct(n))}</b><div class="vtbar"><i class="now" style="width:${clamp(n, 0, 100)}%"></i></div></div>`; };
    const step = (id, dir, word, icon, extra = 'data-op="temp"') => `<button class="ibtn round" data-act="ap" ${extra} data-id="${id}" data-d="${dir}" aria-label="${esc(tr(word))}">${ic(icon)}</button>`;
    const goal = (id, label, em, v, extra) => `<div class="vtgt"><button class="vtl" data-act="more" data-id="${id}">${ic('mdi:thermostat')}<span><b>${esc(label)}</b>${em ? `<em>${bidi(esc(em))}</em>` : ''}</span></button>${step(id, -1, 'Lower', 'mdi:minus', extra)}<b class="vtv">${bidi(this._apDeg(v))}</b>${step(id, 1, 'Higher', 'mdi:plus', extra)}</div>`;
    const modes = id => { const st = this.s(id), l = st.attributes.hvac_modes || []; return l.length > 1 ? `<div class="modes">${l.map(m => `<button class="mbtn ${st.state === m ? 'on' : ''}" style="--c:${m === 'off' ? '#94a3b8' : HVAC_COLOR[m] || '#60a5fa'}" data-act="acmode" data-id="${id}" data-mode="${m}" aria-pressed="${st.state === m}">${ic(HVAC_ICON[m] || 'mdi:thermostat')}<em>${esc(pretty(m))}</em></button>`).join('')}</div>` : ''; };
    // the other piece it works with: a thermostat's radiators
    const link = (f, txt) => `<div class="mrow aprow" role="button" tabindex="0" data-act="devcard" data-k="ap:${f.idx}" data-id="${f.entities[0]}">${ic('mdi:radiator')}<span>${esc(f.name || furnName(f))}</span><b>${bidi(esc(txt))}</b>${ic('mdi:chevron-right', 'apch')}</div>`;
    // a fan's own settings, whichever entity holds them
    const fan = () => {
      const e = R.fan, at = up(e) ? e.st.attributes : {}, ft = Number(at.supported_features || 0), climate = !e && up(R.climate) ? R.climate : null;
      act.push(power(S.power));
      if (up(e) && (has(at.percentage) || ft & 1)) rows.push(this._apRange(e.id, 'pct', 'mdi:fan', nm(null, 'Speed'), S.on ? at.percentage ?? 100 : 0, 0, 100, Math.max(1, Math.round(at.percentage_step || 1)), '%'));
      if (up(e)) rows.push(this.pickChip(e.id, 'fanpreset', tr('Mode'), 'mdi:tune-variant', true));
      if (climate) rows.push(this.pickChip(climate.id, 'fan', 'Fan', 'mdi:fan'), this.pickChip(climate.id, 'preset', 'Preset', 'mdi:star-four-points-outline'));
      rows.push(set(R.speedN, 'mdi:fan', 'Speed'), set(R.speedS, 'mdi:fan', 'Speed'), set(R.mode, 'mdi:tune-variant', 'Mode'));
      const osc = up(e) && (ft & 2 || at.oscillating != null) ? `<button class="vct ${at.oscillating ? 'on' : ''}" data-act="ap" data-op="osc" data-id="${e.id}" aria-pressed="${!!at.oscillating}">${ic('mdi:arrow-oscillating')}<span><b>${tr('Swing')}</b><em>${tr(at.oscillating ? 'On' : 'Off')}</em></span></button>` : '';
      return sec('Options', tiles([osc, R.swing && R.swing.d !== 'select' ? tile(R.swing, 'mdi:arrow-oscillating', 'Swing') : ''])) + (R.swing?.d === 'select' ? box(set(R.swing, 'mdi:arrow-oscillating', 'Swing')) : '');
    };
    const speed = () => (S.on && S.known ? tr('Speed {0}%', Math.round(S.speed)) : ''), room = has(S.hum) ? tr('Room humidity {0}%', Math.round(S.hum)) : '';
    let hero = top(pic()), html = '';
    if (off && k !== 'bed') return { hero, act: [], rows: [], html: '' };

    switch (k) {
      case 'thermostat': {
        const c = up(R.climate) ? R.climate : null; if (!c) { hero = top(`<div class="apic">${ic(a.icon)}</div>`, { val: this._apDeg(S.cur) }); break; }
        const st = c.st.attributes, two = S.low != null && S.high != null, can = !two && S.mode !== 'off' && has(this._apT(c.id));
        hero = `<div class="apart dialbox${S.on ? ' run' : ''}" style="--dc:${ACT_COLOR[S.action]}">${this._gadDial(S)}${can ? `<div class="dialrow">${step(c.id, -1, 'Lower', 'mdi:minus')}${step(c.id, 1, 'Higher', 'mdi:plus')}</div>` : ''}</div>`;
        const pair = two && S.mode !== 'off' ? goal(c.id, tr('Heat below'), '', this._gadGoal(c.id, 'low'), 'data-op="temp2" data-o="low"') + goal(c.id, tr('Cool above'), '', this._gadGoal(c.id, 'high'), 'data-op="temp2" data-o="high"') : '';
        const near = FURN.filter(f => f.type === 'radiator' && f.room === a.f?.room && f.entities?.length);
        html = pair + sec('Mode', modes(c.id) + (st.preset_modes?.length || st.fan_modes?.length ? `<div class="picks">${this.pickChip(c.id, 'preset', 'Preset', 'mdi:star-four-points-outline')}${this.pickChip(c.id, 'fan', 'Fan', 'mdi:fan')}</div>` : ''))
          + sec('Heats with', near.map(f => { const X = this._gadOf(f); return link(f, X.valve != null ? tr('Valve {0}%', X.valve) : tr(X.on ? 'Heating' : 'Off')); }).join(''));
        break;
      }
      case 'radiator': {
        const c = up(R.climate) ? R.climate : null, C = S.C;
        hero = top(pic(), { sub: C && has(C.cur) ? tr('Now {0}', this._apDeg(C.cur)) : S.temp ? this._apDeg(S.temp) : '', val: S.valve != null ? tr('Valve {0}%', S.valve) : '', bar: S.valve, ac: HUE.radiator });
        if (!c) act.push(power(R.power || R.water || R.heatB));
        rows.push(set(R.valveN, 'mdi:valve', 'Valve'));
        if (!R.valveN && up(R.valve) && has(R.valve.st.attributes.current_position)) rows.push(this._apRange(R.valve.id, 'pos', 'mdi:valve', nm(R.valve, 'Valve'), R.valve.st.attributes.current_position, 0, 100, 1, '%'));
        if (c) html = sec('Temperature', (C.mode !== 'off' && has(this._apT(c.id)) ? goal(c.id, tr('Target'), has(C.cur) ? tr('Now {0}', this._apDeg(C.cur)) : '', this._apT(c.id)) : '') + modes(c.id) + `<div class="picks">${this.pickChip(c.id, 'preset', 'Preset', 'mdi:star-four-points-outline')}</div>`);
        html += sec('Care', care(R.battery, 'mdi:battery', 'Battery'));
        break;
      }
      case 'speaker': {
        const p = up(R.player) ? R.player : null, at = p?.st.attributes || {}, ft = Number(at.supported_features || 0), b = (svc, icon, label, cl = 'soft') => `<button class="cbtn ${cl}" data-act="media" data-svc="${svc}" data-id="${p.id}" aria-label="${esc(tr(label))}">${ic(icon)}${cl === 'soft' ? '' : `<span>${tr(label)}</span>`}</button>`;
        hero = top(devArt(a.f?.style === 'smart' ? 'smart' : 'speaker', { run: S.on, off: !S.on }), { sub: S.who, val: S.title, ac: HUE.speaker });
        if (p && !['off', 'standby'].includes(p.st.state)) act.push(`<div class="mbar">${ft & 16 ? b('media_previous_track', 'mdi:skip-previous', 'Previous') : ''}${b('media_play_pause', S.on ? 'mdi:pause' : 'mdi:play', S.on ? 'Pause' : 'Play', '')}${ft & 32 ? b('media_next_track', 'mdi:skip-next', 'Next') : ''}</div>`);
        if (p && at.volume_level != null) rows.push(this._apRange(p.id, 'vol', 'mdi:volume-high', tr('Volume'), S.vol, 0, 100, 1, '%'));
        if (p) rows.push(this.pickChip(p.id, 'source', 'Source', 'mdi:import'), this.pickChip(p.id, 'sound', 'Sound mode', 'mdi:tune-variant'));
        if (R.power || (p && ft & 384)) rows.push(`<div class="apgo">${power(R.power || p)}</div>`);
        break;
      }
      case 'extractor': case 'pedestal': case 'wallfan': hero = top(pic(), { sub: k === 'extractor' ? room : '', val: speed() }); html = fan(); break;
      case 'ventilation':
        hero = top(pic(), { sub: has(S.co2) ? `CO₂ ${Math.round(S.co2)} ppm` : room, val: S.preset ? pretty(S.preset) : speed(), ac: HUE.ventilation });
        html = fan() + sec('Air', stats([stat(R.tOut, 'Outside'), stat(R.tIn, 'Coming in'), stat(R.co2, 'CO₂'), stat(R.hum, 'Humidity'), stat(R.effi, 'Heat kept'), stat(R.flow, 'Air flow')])) + sec('Care', care(R.filter, 'mdi:air-filter', 'Filter'));
        break;
      case 'desk': {
        const cv = up(R.cover) ? R.cover : null, go = (svc, icon, label) => cb(icon, label, `data-act="ap" data-op="cover" data-svc="${svc}" data-id="${cv.id}"`, 'soft');
        hero = top(pic({ h: S.h * 100 }), { sub: S.moving && S.want ? tr('To {0}', this._gadLen(S, S.want)) : '', val: S.known ? this._gadLen(S) : '' });
        rows.push(set(R.heightN, 'mdi:arrow-up-down', 'Height'));
        if (!R.heightN && cv && has(cv.st.attributes.current_position)) rows.push(this._apRange(cv.id, 'pos', 'mdi:arrow-up-down', tr('Height'), cv.st.attributes.current_position, 0, 100, 1, '%'));
        act.push(press(R.sit, 'mdi:chair-rolling', 'Sit', ''), press(R.stand, 'mdi:human-handsup', 'Stand', ''), press(R.up, 'mdi:arrow-up', 'Up'), press(R.down, 'mdi:arrow-down', 'Down'), press(R.stop, 'mdi:stop', 'Stop', 'stop'));
        if (cv) act.push(go('open_cover', 'mdi:arrow-up', 'Up'), go('stop_cover', 'mdi:stop', 'Stop'), go('close_cover', 'mdi:arrow-down', 'Down'));
        const p = (R.presets || []).filter(e => !BAD.includes(e.st.state) || e.st.state === 'unknown');
        html = sec('Saved heights', p.length ? `<div class="apgo">${p.map(e => `<button class="cbtn soft" data-act="ap" data-op="press" data-id="${e.id}">${ic('mdi:human-male-height-variant')}<span>${esc(L(e.id))}</span></button>`).join('')}</div>` : '');
        break;
      }
      case 'pc': case 'minipc': {
        const since = up(R.boot) ? Date.parse(R.boot.st.state) : NaN, load = S.on && has(S.load) ? `CPU ${pct(S.load)}` : '';
        hero = top(pic(), { sub: S.on && since > 0 ? tr('On for {0}', this._gadLong((Date.now() - since) / 6e4)) : '', val: load, bar: S.on && has(S.load) ? S.load : null, ac: HUE[k] });
        if (S.on) act.push(press(R.sleep, 'mdi:sleep', 'Sleep'), press(R.again, 'mdi:restart', 'Restart', 'soft', true), press(R.shut, 'mdi:power', 'Shut down', 'stop', true));
        else act.push(press(R.wake, 'mdi:power', 'Turn on', ''));
        if (R.power && (!S.on || !R.shut)) act.push(power(R.power, true));
        html = sec('Now', S.on || R.watts ? stats([stat(R.cpu, 'CPU'), stat(R.gpu, 'GPU'), stat(R.mem, 'Memory'), stat(R.disk, 'Disk'), stat(R.temp, 'Temperature'), stat(R.watts, 'Power now')]) : '');
        break;
      }
      case 'printer': {
        const run = S.stage === 'run', half = run || S.stage === 'pause', n = this.n(R.layer?.id), m = this.n(R.layers?.id), l = up(R.light) ? R.light : R.lightT;
        hero = top(devArt('printer', { run, off: S.stage === 'idle', p: S.p }), { sub: S.stage === 'idle' ? '' : S.file, val: [half && S.known ? pct(S.p) : '', S.left ? tr('{0} left', this._apDur(S.left)) : ''].filter(Boolean).join(' · '), bar: half && S.known ? S.p : null, ac: HUE.printer });
        if (run) act.push(press(R.pause, 'mdi:pause', 'Pause')); if (S.stage === 'pause') act.push(press(R.resume, 'mdi:play', 'Resume', ''));
        if (half) act.push(press(R.stop, 'mdi:stop', 'Stop', 'stop', true));
        html = sec('Now', stats([stat(R.nozzle, 'Nozzle'), stat(R.bed, 'Print bed'), stat(R.chamber, 'Chamber'), half && has(n) ? `<div data-act="more" data-id="${R.layer.id}"><span>${tr('Layer')}</span><b>${bidi(has(m) ? `${n}<small>/ ${m}</small>` : String(n))}</b></div>` : '', stat(R.watts, 'Power now')]))
          + sec('Options', tiles([tile(l, 'mdi:lightbulb-outline', 'Lamp'), half ? '' : tile(R.power, 'mdi:power-socket-eu', 'Smart plug')]));
        break;
      }
      case 'aquarium': {
        const l = up(R.light) ? R.light : null, at = l?.st.attributes || {}, lit = l && this.on(l.id), dims = l && !(at.supported_color_modes || []).every(m => m === 'onoff');
        hero = top(pic({ run: S.pump, off: !S.on }), { sub: R.pump ? tr(S.pump ? 'Pump running' : 'Pump off') : '', val: has(S.temp) ? tr('Water {0}', this._apDeg(S.temp)) : '', ac: HUE.aquarium });
        act.push(press(R.feed, 'mdi:fish', 'Feed the fish', ''));
        html = sec('Options', tiles([tile(l || R.lightT, 'mdi:lightbulb-outline', 'Lamp'), tile(R.pump, 'mdi:waves', 'Pump', 'Running'), tile(R.heater, 'mdi:heat-wave', 'Heater'), tile(R.feedS, 'mdi:fish', 'Feeder'), l || R.lightT ? '' : tile(R.power, 'mdi:power-socket-eu', 'Smart plug')])
          + (lit && dims ? `<div class="cctl">${this._apRange(l.id, 'bright', 'mdi:brightness-6', tr('Brightness'), Math.max(1, Math.round((at.brightness ?? 255) / 2.55)), 1, 100, 1, '%')}${this.colorRow(l.id)}</div>` : ''))
          + sec('Water', stats([stat(R.temp, 'Temperature'), stat(R.ph, 'pH'), stat(R.level, 'Water level')]));
        break;
      }
      case 'bed': {
        const t = S.since, m = t ? (Date.now() - t) / 6e4 : null, side = (id, icon, label, on) => (id ? `<button class="vct ${on ? 'on' : ''}" data-act="more" data-id="${id}">${ic(icon)}<span><b>${esc(this._nameMap?.[id] || tr(label))}</b><em>${tr(BAD.includes(this.v(id) ?? '') ? 'Offline' : on ? 'Occupied' : 'Empty')}</em></span></button>` : '');
        hero = top(devArt('bed', { run: S.on, off, left: S.isLeft, right: S.isRight && (!S.whole || (a.f?.width ?? 1.4) >= 1.2) }), { sub: has(m) && m < 20 * 60 ? tr('Since {0}', this._apClock(t)) : '', val: has(m) && m >= 1 ? this._gadLong(m) : '' });
        html = sec('Bed occupancy', tiles([side(S.left, 'mdi:bed', 'Left side', S.isLeft), side(S.right, 'mdi:bed', 'Right side', S.isRight), ...(S.whole ? S.all.slice(0, 2).map(id => side(id, 'mdi:bed', L(id), S.on)) : [])]));
        break;
      }
    }
    return { hero, act: act.filter(Boolean), rows: rows.filter(Boolean), html };
  }
  // a long time: "18 days" past two days, else hours and minutes
  _gadLong(m) { return m > 48 * 60 ? tr('{0} days', Math.floor(m / 1440)) : this._apDur(m); }
}
