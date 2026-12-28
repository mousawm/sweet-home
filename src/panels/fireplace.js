// Sweet Home — a fireplace's card: its flames as they are set now (src/fireart.js), and every setting its integration gives: on / off,
// flame height, speed, brightness and colour, the front burner and the pilot, the ember bed, the light, the fan, the thermostat.
// The rest of the card (alerts, options, details) is every appliance's: `_devSheet` in panels/device.js, which asks here for these parts.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { esc, ic, bidi, BAD } from '../core.js';
import { deviceIndex, fireList, pieceDevice } from '../devcard.js';
import { fireArt } from '../fireart.js';
import { fireColors, fireState, plainFire, FLAME } from '../fireplace.js';

export class FirePanels {
  // the fire of a 3D piece now: its device's settings, whichever of its entities is linked
  _fireOf(f) {
    if (!f.entities?.length || !this._hass) return plainFire(f.lit === true);
    const H = this._apH(); return fireState(fireList(H, pieceDevice(H, 'fireplace', f.entities, this._apIndex(H) || deviceIndex(H)).ids));
  }
  // h: helpers of _devSheet { cb: a button, ask: "tap again", L: an entity's name }
  _fireBits(a, d, { cb, ask, L }) {
    const F = d.F, R = F.R, up = e => e && !BAD.includes(e.st.state), isSel = e => e.d.endsWith('select');
    /* the picture, and in words: burning or not, how high, until when */
    const hv = up(R.height) ? R.height : null, V = hv && Number(hv.st.state), hi = hv && Number(hv.st.attributes.max);
    const tall = !F.on || !hv ? '' : isSel(hv) ? `${tr('Flame')}: ${this._apTxt(hv.id)}` : hi <= 12 ? tr('Flame {0} of {1}', V, hi) : `${tr('Flame')} ${this._apTxt(hv.id)}`;
    const also = [tall, F.on && R.front && !F.front ? tr('Front burner off') : '', !F.on && F.pilot ? tr('Pilot lit') : '', !F.on && F.light.on ? tr('Light on') : ''].filter(Boolean).join(' · ');
    const say = d.offline ? tr('Offline') : F.on ? tr(d.word.text) : tr('Off');
    const hero = `<div class="apart fire${F.on ? ' run' : ''}"${F.on ? ` style="--ac:${F.colors[0] || FLAME}"` : ''}>${fireArt(F, a.f || (R.status ? { style: 'stove' } : null))}<div class="apst"><b>${bidi(esc(say))}</b>${also ? `<span>${bidi(esc(also))}</span>` : ''}${F.on && F.end ? `<em>${bidi(esc(tr('Goes out at {0}', this._apClock(F.end))))}</em>` : ''}</div></div>`;
    if (d.offline) return { hero, act: [], html: '' };

    /* on and off: lighting a fire asks twice, putting it out never does */
    const act = [], main = [R.power, R.flame, R.climate].find(up);
    const power = (e, label, icon) => { const on = this._apOn(e.id), q = on ? ['', ''] : ask('power', e.id); return cb(icon, label || (on ? 'Switch off' : 'Switch on'), `data-act="ap" data-op="power" data-id="${e.id}"${q[1]}`, (on ? 'soft' : '') + q[0]); };
    if (main) act.push(power(main, '', 'mdi:fire'));

    /* the settings, as sliders, lists, colours and switches */
    const range = (e, icon, label) => { const at = e.st.attributes; return this._apRange(e.id, 'num', icon, label, Number(e.st.state), at.min ?? 0, at.max ?? 100, at.step || 1, at.unit_of_measurement || ''); };
    const set = (e, icon, label) => (!up(e) ? '' : isSel(e) ? this.pickChip(e.id, 'select', label, icon, true) : range(e, icon, label));
    // a list of colours: a swatch for each when every one names its colours, else the list
    const hues = (e, label) => {
      if (!e || (BAD.includes(e.st.state) && e.st.state !== 'unknown')) return '';
      const o = e.st.attributes.options || [], c = o.map(x => (/^(off|none)$/i.test(x) ? ['#3f4652'] : fireColors(x)));
      if (o.length < 2 || o.length > 16 || c.some(x => !x.length)) return this.pickChip(e.id, 'select', label, 'mdi:palette', true);
      const bg = x => (x.length < 2 ? x[0] : x.length > 2 ? `conic-gradient(${[...x, x[0]].join(',')})` : `linear-gradient(135deg,${x[0]} 50%,${x[1]} 50%)`);
      return `<div class="cnum aprng"><ha-icon icon="mdi:palette"></ha-icon><span>${esc(label)}</span><em>${esc(this._apTxt(e.id))}</em><div class="sws fsw">${o.map((x, i) => { const n = esc(this._apTxt(e.id, x)); return `<button class="sw ${x === e.st.state ? 'swcur' : ''}" data-act="ap" data-op="opt" data-id="${e.id}" data-o="${esc(x)}" title="${n}" aria-label="${n}" aria-pressed="${x === e.st.state}" style="--sw:${bg(c[i])}"></button>`; }).join('')}</div></div>`;
    };
    const tile = (e, icon, label, twice) => { if (!up(e)) return ''; const on = this.on(e.id), q = twice && !on ? ask('toggle', e.id) : ['', '']; return `<button class="vct ${on ? 'on' : ''}${q[0]}" data-act="ap" data-op="toggle" data-id="${e.id}"${q[1]} aria-pressed="${on}">${ic(icon)}<span><b>${esc(label)}</b><em>${tr(on ? 'On' : 'Off')}</em></span></button>`; };
    // a light: its switch, and while it is on its brightness and colour
    const lamp = (e, icon, label, sw = true) => { if (!up(e)) return ['', '']; const at = e.st.attributes, on = this.on(e.id), dims = !(at.supported_color_modes || []).every(m => m === 'onoff') || at.brightness != null; return [sw ? tile(e, icon, label) : '', on ? (dims ? this._apRange(e.id, 'bright', 'mdi:brightness-6', sw ? `${label} · ${tr('Brightness')}` : tr('Brightness'), Math.max(1, Math.round((at.brightness ?? 255) / 2.55)), 1, 100, 1, '%') : '') + this.colorRow(e.id) : '']; };
    const sec = (title, tiles, rows) => { const x = tiles.filter(Boolean), y = rows.filter(Boolean); return x.length + y.length ? `<div class="dsec">${tr(title)}</div>${x.length ? `<div class="vcts">${x.join('')}</div>` : ''}${y.length ? `<div class="cctl">${y.join('')}</div>` : ''}` : ''; };
    const nm = (e, label) => this._nameMap?.[e?.id] || tr(label);
    const heat = up(R.climate) && R.climate !== main ? R.climate : null, lit = heat && this._apOn(heat.id), qh = heat && !lit ? ask('power', heat.id) : ['', ''];
    const own = R.flame && R.flame !== main ? lamp(R.flame, 'mdi:fire', nm(R.flame, 'Flame')) : lamp(R.flame, 'mdi:fire', '', false);
    const E = lamp(R.emberLight, 'mdi:campfire', nm(R.emberLight, 'Embers')), LT = lamp(R.light, 'mdi:lightbulb-outline', nm(R.light, 'Fireplace light'));
    const html = sec('Flame', [own[0], tile(R.front, 'mdi:fire-circle', nm(R.front, 'Front burner')), tile(R.pilot, 'mdi:candle', nm(R.pilot, 'Pilot light'), true)],
      [set(R.height, 'mdi:fire', nm(R.height, 'Flame height')), set(R.speed, 'mdi:speedometer', nm(R.speed, 'Flame speed')), set(R.brightness, 'mdi:brightness-6', nm(R.brightness, 'Flame brightness')), hues(R.color, nm(R.color, 'Flame color')), own[1]])
      + sec('Embers and light', [E[0], tile(R.emberSwitch, 'mdi:campfire', nm(R.emberSwitch, 'Embers')), LT[0], tile(R.lightSwitch, 'mdi:lightbulb-outline', nm(R.lightSwitch, 'Fireplace light'))],
        [E[1], set(R.emberLevel, 'mdi:campfire', nm(R.emberLevel, 'Embers')), hues(R.emberColor, nm(R.emberColor, 'Ember color')), LT[1], set(R.lightLevel, 'mdi:lightbulb-outline', nm(R.lightLevel, 'Fireplace light')), hues(R.lightColor, nm(R.lightColor, 'Light color'))])
      + sec('Heat', [heat ? `<button class="vct ${lit ? 'on' : ''}${qh[0]}" data-act="ap" data-op="power" data-id="${heat.id}"${qh[1]} aria-pressed="${lit}">${ic('mdi:thermostat')}<span><b>${esc(nm(heat, 'Thermostat'))}</b><em>${tr(lit ? 'On' : 'Off')}</em></span></button>` : '', tile(R.fanSwitch, 'mdi:fan', nm(R.fanSwitch, 'Fan'))],
        [R.fan?.d === 'fan' ? (up(R.fan) ? this._apRange(R.fan.id, 'pct', 'mdi:fan', nm(R.fan, 'Fan'), this.on(R.fan.id) ? R.fan.st.attributes.percentage ?? 100 : 0, 0, 100, Math.max(1, Math.round(R.fan.st.attributes.percentage_step || 1)), '%') : '') : set(R.fan, 'mdi:fan', nm(R.fan, 'Fan'))]);
    return { hero, act, html };
  }
}
