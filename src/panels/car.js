// Sweet Home — the Car tab: the car (picture, lock, tyres, where it is, battery, actions), Charging and Since last charge;
// Climate & comfort (target, A/C, heaters, seats) is a popup opened from the car's A/C button, the charging history one opened
// from This charge / This month / This year.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { E, esc, ic, clamp, BAD, pretty, bidi, tc, fmtW, ago } from '../core.js';
import { CAR_MODELS, seatLevel, seatStep, levelWord, sinceCharge } from '../car.js';
import { HOUR, gridPrice, pricePicked, priceFactor, powerFactor, kwhBy, meanBy, ratioBy, joinRows, sumRows, findCharges, monthsBack, yearsBack } from '../carcost.js';
import { fmtDur } from '../screentime.js';
import { carTop, carCabin, carSide } from '../carart.js';

const OPEN_RE = /^(on|open|opened|opening|ajar|unlocked|true)$/i;
// a car's "on" state: a binary sensor on, or a gear / power state that is not parked or off
const CAR_ON = v => v != null && !BAD.includes(v) && !/^(off|p|park|parked|none|sleep|asleep|offline|standby|false|0|locked)$/i.test(String(v));

export class CarPanels {
  // charging: a binary sensor or switch that is on, or a text sensor that says so ("Charging", "charge_in_progress")
  carCharging() { const v = String(this.v(E.car.charging) ?? '').toLowerCase(); return v === 'on' || /^(charging|charge_?in_?progress|in_progress|starting|fast_?charging|ac_?charging|dc_?charging)$/.test(v); }
  // what the picture is drawn as: the model picked (or found), in the colour picked
  _carM() {
    const C = E.car, m = C.model || CAR_MODELS.find(x => x.key === 'generic_suv');
    return { ...m, color: C.color || m.color, name: C.name || m.name };
  }
  _carOpenOf(id) { const v = this.v(id); if (!id || v == null || BAD.includes(v)) return false; return id.startsWith('lock.') ? v === 'unlocked' : OPEN_RE.test(v) && !/^(off)$/i.test(v); }
  // what is open: { doors, boot, frunk, windows, sunroof, port }, and their names for the status line
  _carOpen() {
    const C = E.car, o = {
      doors: C.doors.some(id => this.v(id) === 'on'), boot: this._carOpenOf(C.boot) && !C.boot?.startsWith('button.'), frunk: this._carOpenOf(C.frunk) && !C.frunk?.startsWith('button.'),
      windows: (C.windows?.startsWith('cover.') && this._carOpenOf(C.windows)) || this.v(C.windowsOpen) === 'on', sunroof: this._carOpenOf(C.sunroof),
      // an open charge port is no news while the cable is in or it charges
      port: (C.port?.startsWith('cover.') || C.port?.startsWith('binary_sensor.')) && this._carOpenOf(C.port) && !this.carCharging() && !CAR_ON(this.v(C.plugged)),
    };
    const names = { doors: 'Door open', boot: 'Boot open', frunk: 'Frunk open', windows: 'Windows open', sunroof: 'Sunroof open', port: 'Charge port open' };
    return { o, list: Object.keys(o).filter(k => o[k]).map(k => tr(names[k])) };
  }
  // anything for the Climate & comfort popup: a climate entity, an A/C switch, heaters, seats
  _carHasClim() { const C = E.car; return !!(C.climate || C.ac || C.steering || C.freshAir || C.batteryHeat || C.defrost || C.defrostRear || Object.values(C.seats.heat).some(Boolean) || Object.values(C.seats.vent).some(Boolean)); }
  // the entities Climate & comfort acts on
  _carClimIds() {
    const C = E.car, walk = v => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(walk) : v && typeof v === 'object' ? Object.values(v).flatMap(walk) : []);
    return walk([C.climate, C.ac, C.steering, C.freshAir, C.batteryHeat, C.defrost, C.defrostRear, C.seats.heat, C.seats.vent]).filter(x => /^[a-z_]+\.[a-z0-9_]+$/.test(x));
  }
  // view only: Climate & comfort only holds controls, so a locked user gets the PIN before it opens (not after a tap in it)
  _carClimOpen() {
    const ids = this._carClimIds(), open = () => this._openInfo('carclim');
    return this._mayAct('car', ids) ? open() : this._gate('car', open, ids);
  }
  _carWhere() {
    const st = this.s(E.car.location); if (!st || BAD.includes(st.state)) return null;
    return st.state === 'home' ? tr('Home') : st.state === 'not_home' ? tr('Away') : tc(pretty(st.state));
  }
  // the tile of an entity that does something: a cover opens / closes, a lock unlocks / locks, a button is pressed,
  // a switch toggles. Opening (and unlocking, the horn) asks for a second tap.
  _carTile(id, icon, nameOpen, nameClose, cls = '') {
    const st = this.s(id); if (!st) return '';
    const d = id.split('.')[0], bad = st.state === 'unavailable';
    let op, label, confirm = '';
    if (d === 'cover') { const open = this._carOpenOf(id); op = open ? 'close' : 'open'; label = open ? nameClose : nameOpen; if (!open) confirm = 'Tap again to open'; }
    else if (d === 'lock') { const lk = st.state === 'locked'; op = lk ? 'open' : 'close'; label = lk ? nameOpen : nameClose; if (lk) confirm = 'Tap again to open'; }
    else if (d === 'button' || d === 'input_button' || d === 'script') { op = 'press'; label = nameOpen; if (cls.includes('ask')) confirm = 'Tap again'; }
    else { op = 'toggle'; label = this.on(id) ? nameClose : nameOpen; }
    const on = (d === 'switch' || d === 'input_boolean') && this.on(id);
    return `<button class="vact ${on ? 'on' : ''} ${bad ? 'dim' : ''}" data-act="car" data-op="${op}" data-id="${id}"${confirm ? ` data-confirm="${confirm}"` : ''}>${ic(icon)}<span>${esc(tr(label))}</span></button>`;
  }

  /* ---------- the car ---------- */
  _rVehicle() {
    const C = E.car, m = this._carM(), { o, list } = this._carOpen();
    const lockV = this.v(C.lock), locked = lockV === 'locked', charging = this.carCharging();
    const stamp = [C.battery, C.location, C.lock, C.odometer, C.range].map(id => this.s(id)?.last_updated).filter(Boolean).sort().pop();
    const where = this._carWhere();
    const sub = [where ? (where === tr('Home') ? tr('At home') : where) : null, stamp ? tr('updated {0}', ago(stamp, this._hass?.locale?.language)) : null].filter(Boolean).join(' · ');
    const chip = (id, icon, label, val, cls = '', act = 'more') => (id && this.s(id) ? `<button class="vchip ${cls}" data-act="${act}" data-id="${id}">${ic(icon)}<span>${esc(tr(label))}</span><b>${val}</b></button>` : '');
    const onOff = id => (CAR_ON(this.v(id)) ? tr('On') : tr('Off'));
    const chips = [
      chip(C.outside, 'mdi:thermometer', 'Outside', this.f(C.outside, 0)),
      chip(C.pm25, 'mdi:blur', 'PM2.5', this.f(C.pm25, 0)),
      chip(C.sunroof, 'mdi:car-select', 'Sunroof', this._carOpenOf(C.sunroof) ? tr('Open') : tr('Closed'), this._carOpenOf(C.sunroof) ? 'warn' : 'ok'),
      chip(C.powerState, 'mdi:power', 'Car', C.powerState?.startsWith('sensor.') && !/^(on|off)$/i.test(this.v(C.powerState) || '') && this.ok(C.powerState) ? esc(tc(pretty(this.v(C.powerState)))) : onOff(C.powerState)),
      chip(C.sentry, 'mdi:cctv', 'Sentry', this.on(C.sentry) ? tr('On') : tr('Off'), this.on(C.sentry) ? 'on' : '', 'toggle'),
    ].join('');
    // the picture: a photo of your own, else the drawing; tyre pressures at its corners, the lock in the middle
    const tp = Object.entries(C.tires).filter(([, id]) => id && this.s(id)), vals = tp.map(([, id]) => this.n(id)).filter(x => x != null), top = vals.length ? Math.max(...vals) : null;
    const tire = ([c, id]) => {
      const x = this.n(id), u = String(this.s(id)?.attributes.unit_of_measurement || '').toLowerCase();
      const low = x != null && ((u === 'bar' && x < 2) || (u === 'psi' && x < 29) || (u === 'kpa' && x < 200) || (top && x < top * 0.85));
      return `<button class="vtire ${c} ${low ? 'low' : ''}" data-act="more" data-id="${id}" aria-label="${esc(tr('Tyre pressure'))}">${x == null ? '—' : bidi(x.toFixed(u === 'bar' ? 1 : 0))}</button>`;
    };
    const pic = C.image ? `<img class="vimg" src="${esc(C.image)}" alt="${esc(m.name)}">`
      : carTop(m, { uid: 'v', open: o, charging, port: C.port_side, flash: this._carFlash && Date.now() - this._carFlash < 2600 });
    const lockBtn = C.lock && this.s(C.lock) ? `<button class="vlock ${locked ? 'ok' : 'warn'}" data-act="lock" data-id="${C.lock}" aria-label="${esc(locked ? tr('Unlock') : tr('Lock'))}">${ic(locked ? 'mdi:lock' : 'mdi:lock-open-variant')}</button>` : '';
    const stat = (id, icon, big, small, cls = '', act = 'more') => (id && this.s(id) ? `<button class="vstat ${cls}" data-act="${act}" data-id="${id}">${ic(icon)}<b>${big}</b><em>${small}</em></button>` : '<span></span>');
    const allClosed = !list.length;
    const lockStat = C.lock ? stat(C.lock, locked ? 'mdi:lock' : 'mdi:lock-open-variant', esc(locked ? tr('Locked') : BAD.includes(lockV) ? '—' : tr(tc(pretty(lockV)))), esc(allClosed ? tr('All closed') : list.join(' · ')), locked && allClosed ? 'ok' : 'warn')
      : list.length ? `<span class="vstat warn">${ic('mdi:car-door')}<b>${esc(list[0])}</b><em></em></span>` : '<span></span>';
    const since = this.s(C.location)?.last_changed;
    const locStat = stat(C.location, 'mdi:map-marker', esc(where || '—'), esc([since ? tr('since {0}', new Date(since).toLocaleTimeString(this._hass?.locale?.language || 'en', { hour: '2-digit', minute: '2-digit' })) : '', tr('Map')].filter(Boolean).join(' · ')), 'loc');
    const inT = this.n(C.inside), outT = this.n(C.outside);
    const cabStat = stat(C.inside, 'mdi:thermometer', inT != null ? bidi(`${inT.toFixed(1)}°`) : '—', esc([tr('Cabin'), outT != null ? tr('{0}° out', Math.round(outT)) : ''].filter(Boolean).join(' · ')), 'temp', this._carHasClim() ? 'info" data-kind="carclim' : 'more');
    const odo = this.n(C.odometer), odoU = this.s(C.odometer)?.attributes.unit_of_measurement || '';
    const odoStat = stat(C.odometer, 'mdi:speedometer', odo != null ? bidi(Math.round(odo).toLocaleString(this._hass?.locale?.language || 'en')) : '—', esc(odoU));
    // the battery: % with a bar of 25 segments, the range beside it; a car with fuel (hybrid, petrol, diesel): a fuel
    // bar under it, or in its place when there is no battery
    const soc = this.n(C.battery), rng = C.range && this.ok(C.range) ? this.f(C.range, 0) : '';
    const bar = (id, rid, lvl, rTxt, col, cls, icon, label) => {
      const pct = this.s(id)?.attributes.unit_of_measurement === '%' || (C.battery && id === C.battery);
      const segs = lvl == null || !pct ? '' : Array.from({ length: 25 }, (_, i) => `<i class="${i < Math.round(clamp(lvl, 0, 100) / 4) ? 'on' : ''}"></i>`).join('');
      const big = lvl == null ? '—' : pct ? bidi(`${Math.round(lvl)}<small>%</small>`) : bidi(`${Math.round(lvl)}<small>${esc(this.s(id)?.attributes.unit_of_measurement || '')}</small>`);
      return `<div class="vbat ${cls}" data-act="more" data-id="${id || rid}"${id && rid ? ` data-id2="${rid}"` : ''} style="--bc:${col}">${icon ? ic(icon) : ''}
        <b>${big}</b><div class="segs">${segs}</div>${rTxt ? `<div class="vrng"><span>${tr(label)}</span><b>${rTxt}</b></div>` : ''}</div>`;
    };
    const fuel = this.n(C.fuel), fRid = C.fuelRange || (soc == null && !C.battery ? C.range : null), fRng = fRid && this.ok(fRid) ? this.f(fRid, 0) : '';
    const fCol = fuel == null ? '#94a3b8' : fuel < 15 ? '#f43f5e' : fuel < 25 ? '#fbbf24' : '#f59e0b';
    const col = soc == null ? '#94a3b8' : soc < 20 ? '#f43f5e' : soc < 40 ? '#fbbf24' : '#34d399';
    const hasBat = soc != null || (C.battery && rng);
    const bat = [hasBat ? bar(C.battery, C.range, soc, rng, col, charging ? 'charging' : '', '', 'Range') : '',
      C.fuel && this.s(C.fuel) ? bar(C.fuel, fRid, fuel, fRng, fCol, hasBat ? 'fuel small' : 'fuel', 'mdi:gas-station', hasBat ? 'Fuel range' : 'Range') : '',
      !hasBat && !C.fuel && rng ? bar(null, C.range, null, rng, col, '', '', 'Range') : ''].join('');
    const health = this._carHealth();
    // the actions
    const acts = [
      C.lock && this.s(C.lock) ? `<button class="vact ${locked ? '' : 'warn'}" data-act="lock" data-id="${C.lock}">${ic(locked ? 'mdi:lock-open-variant-outline' : 'mdi:lock-outline')}<span>${tr(locked ? 'Unlock' : 'Lock')}</span></button>` : '',
      // A/C opens Climate & comfort (its on / off is in there); it glows while the climate or a seat / wheel heater is on
      this._carHasClim() ? `<button class="vact ${this._carClimOn() ? 'on' : ''}" data-act="info" data-kind="carclim" aria-haspopup="dialog">${ic('mdi:snowflake')}<span>${tr('A/C')}</span></button>` : '',
      C.flash ? this._carTile(C.flash, 'mdi:car-light-high', 'Flash', 'Flash') : '',
      C.horn ? this._carTile(C.horn, 'mdi:bullhorn-outline', 'Horn', 'Horn', 'ask') : '',
      C.location && this.s(C.location) ? `<button class="vact" data-act="more" data-id="${C.location}">${ic('mdi:map-search-outline')}<span>${tr('Find car')}</span></button>` : '',
      C.windows ? this._carTile(C.windows, 'mdi:car-door', 'Open windows', 'Close windows') : '',
      C.boot && !C.boot.startsWith('binary_sensor.') ? this._carTile(C.boot, 'mdi:car-back', 'Open boot', 'Close boot') : '',
      C.frunk && !C.frunk.startsWith('binary_sensor.') ? this._carTile(C.frunk, 'mdi:car-select', 'Open frunk', 'Close frunk') : '',
      C.port && !C.port.startsWith('binary_sensor.') ? this._carTile(C.port, 'mdi:ev-plug-type2', 'Open charge port', 'Close charge port') : '',
    ].filter(Boolean);
    const plugged = C.plugged && this.ok(C.plugged) ? CAR_ON(this.v(C.plugged)) && !/^(disconnected|unplugged|not_?connected|no)$/i.test(this.v(C.plugged)) : null;
    const plugTxt = charging ? `${esc(tr('Charging'))}${C.power && this.ok(C.power) ? ' · ' + fmtW(this.n(C.power) * (/^kw$/i.test(this.s(C.power)?.attributes.unit_of_measurement || '') ? 1000 : 1)) : ''}` : plugged == null ? '' : esc(plugged ? tr('Plugged in') : tr('Not plugged in'));
    const lockTxt = C.lock ? [locked ? tr('Locked') : tr('Unlocked'), allClosed ? tr('all closed') : list.join(' · ')].join(' · ') : list.join(' · ');
    return `<div class="vh">
        ${m.brand || m.kind || C.kind ? `<div class="vbrand">${esc([C.brand || m.brand, tr(C.kind || '')].filter(Boolean).join(' · '))}</div>` : ''}
        <h3 class="vname">${esc(C.name || m.name)}</h3>${sub ? `<div class="vsub">${esc(sub)}</div>` : ''}
      </div>
      ${chips ? `<div class="vchips">${chips}</div>` : ''}
      <div class="vstage">
        <div class="vcol">${lockStat}${cabStat}</div>
        <div class="vcar${C.image ? ' photo' : ''}">${pic}${tp.map(tire).join('')}${lockBtn}</div>
        <div class="vcol r">${locStat}${odoStat}</div>
      </div>
      ${bat}${health}
      ${acts.length ? `<div class="vacts">${acts.join('')}</div>` : ''}
      ${plugTxt || lockTxt ? `<div class="vfoot"><span class="${charging ? 'on' : ''}">${plugTxt}</span><span class="${locked && allClosed ? '' : 'warn'}">${esc(lockTxt)}</span></div>` : ''}`;
  }

  /* ---------- the car's health: 12 V battery, the next service, its software ---------- */
  _carHealth() {
    const C = E.car, out = [];
    const chip = (id, icon, label, val, cls = '', act = 'more') => `<button class="vchip ${cls}" data-act="${act}" ${act === 'info' ? `data-kind="upd:${id}"` : `data-id="${id}"`}>${ic(icon)}<span>${esc(tr(label))}</span><b>${val}</b></button>`;
    const b12 = this.s(C.battery12);
    if (b12 && this.ok(C.battery12)) {
      const u = b12.attributes.unit_of_measurement || '', x = this.n(C.battery12);
      const low = C.battery12.startsWith('binary_sensor.') ? b12.state === 'on' : u === 'V' ? x < 12 : u === '%' ? x < 30 : false;
      const val = C.battery12.startsWith('binary_sensor.') ? tr(low ? 'Low' : 'OK') : this.f(C.battery12, u === 'V' ? 1 : 0);
      out.push(chip(C.battery12, 'mdi:car-battery', '12V battery', val, low ? 'warn' : 'ok'));
    }
    const sv = this.s(C.service);
    if (sv && this.ok(C.service)) {
      const a = sv.attributes, dc = a.device_class, u = String(a.unit_of_measurement || '');
      let val, warn = false;
      if (C.service.startsWith('binary_sensor.')) { warn = sv.state === 'on'; val = tr(warn ? 'Due' : 'OK'); }
      else if (dc === 'timestamp' || dc === 'date' || /^\d{4}-\d\d-\d\d/.test(sv.state)) {
        const d = Math.ceil((Date.parse(sv.state) - Date.now()) / 864e5); warn = d < 30;
        val = d < 0 ? tr('Overdue') : d === 0 ? tr('Today') : tr('in {0} days', d);
      } else if (/^(km|mi|m)$/i.test(u) || dc === 'distance') { const x = this.n(C.service); warn = x != null && x < (/mi/i.test(u) ? 600 : 1000); val = x != null && x <= 0 ? tr('Overdue') : this.f(C.service, 0); }
      else if (/^d(ays?)?$/i.test(u)) { const x = this.n(C.service); warn = x != null && x < 30; val = x != null && x <= 0 ? tr('Overdue') : tr('in {0} days', Math.round(x)); }
      else val = esc(tc(pretty(sv.state)));
      out.push(chip(C.service, 'mdi:car-wrench', 'Service', val, warn ? 'warn' : ''));
    }
    const up = this.s(C.software);
    if (up && this.ok(C.software)) {
      const a = up.attributes, has = up.state === 'on';
      out.push(chip(C.software, has ? 'mdi:package-up' : 'mdi:check-decagram-outline', 'Software', esc(has ? tr('{0} available', a.latest_version || tr('Update')) : a.installed_version ? `${tr('Up to date')} · ${a.installed_version}` : tr('Up to date')), has ? 'on' : 'ok', 'info'));
    }
    return out.length ? `<div class="vchips vhealth">${out.join('')}</div>` : '';
  }

  /* ---------- Climate & comfort (a popup) ---------- */
  _carClimOn() {
    const C = E.car, lv = id => (id && this.s(id) ? seatLevel(this.s(id)).level : 0);
    return (C.climate && this.s(C.climate) ? this.climOn(C.climate) : this.on(C.ac)) || [C.steering, ...Object.values(C.seats.heat), ...Object.values(C.seats.vent)].some(id => lv(id) > 0);
  }
  _carClimSheet(head) {
    const C = E.car, cl = this.s(C.climate), a = cl?.attributes || {};
    const inT = this.n(C.inside) ?? (a.current_temperature != null ? Number(a.current_temperature) : null);
    const lv = id => (id && this.s(id) ? seatLevel(this.s(id)) : null);
    const H = C.seats.heat, V = C.seats.vent, lvl = o => Object.fromEntries(Object.entries(o).map(([k, id]) => { const x = lv(id); return [k, x ? [x.level, x.max] : [0, 1]]; }));
    const wheel = lv(C.steering), climOn = cl ? this.climOn(C.climate) : this.on(C.ac);
    const act = String(a.hvac_action || cl?.state || '');
    const air = climOn ? (/heat/.test(act) ? 'heat' : 'cool') : null;
    // what is on, for the line under the picture
    const NM = { driver: 'Driver seat', passenger: 'Passenger seat', rear_left: 'Rear left seat', rear_center: 'Rear middle seat', rear_right: 'Rear right seat' };
    const onTxt = [
      ...Object.entries(H).map(([k, id]) => { const x = lv(id); return x?.level > 0 ? `${tr(NM[k])} ${tr(levelWord(x.level, x.max)).toLowerCase()}` : null; }),
      ...Object.entries(V).map(([k, id]) => { const x = lv(id); return x?.level > 0 ? tr('{0} cooling', tr(NM[k])) : null; }),
      wheel?.level > 0 ? tr('Steering wheel on') : null,
    ].filter(Boolean);
    const hasSeats = Object.values(H).some(Boolean) || Object.values(V).some(Boolean);
    const caption = hasSeats || C.steering ? (onTxt.length ? onTxt.join(' · ') : tr('Seats and steering wheel off')) : climOn ? tr('Climate on') : tr('Climate off');
    const pic = C.cabinImage ? `<img class="vimg" src="${esc(C.cabinImage)}" alt="">` : carCabin({ heat: lvl(H), vent: lvl(V), wheel: wheel?.level || 0, wheelMax: wheel?.max || 1, air, rhd: C.rhd, color: this._carM().color }, { uid: 'c' });
    // the climate target: − value +, the same pending-value logic as the Climate tab (one call 1.2 s after the last tap)
    const tgt = cl ? this._acT(C.climate) : null;
    const stTxt = !cl ? '' : !climOn ? tr('Climate off') : /heat/.test(act) ? tr('Heating') : /cool/.test(act) ? tr('Cooling') : /idle/.test(act) ? tr('Idle') : tr('Climate on');
    const target = cl && tgt != null ? `<div class="vtgt"><button class="vtl" data-act="more" data-id="${C.climate}">${ic('mdi:thermostat')}<span><b>${tr('Climate target')}</b><em>${esc(stTxt)}</em></span></button>
        <button class="ibtn round" data-act="actemp" data-id="${C.climate}" data-d="-1" aria-label="${tr('Lower')}">${ic('mdi:minus')}</button>
        <b class="vtv">${bidi(`${Number(tgt).toFixed(Number(tgt) % 1 ? 1 : 0)}°`)}</b>
        <button class="ibtn round" data-act="actemp" data-id="${C.climate}" data-d="1" aria-label="${tr('Higher')}">${ic('mdi:plus')}</button></div>` : '';
    // the comfort tiles
    const tile = (id, icon, name, isClimate) => {
      const st = this.s(id); if (!st) return '';
      const d = id.split('.')[0], x = seatLevel(st), on = isClimate ? this.climOn(id) : x.level > 0;
      const stepped = ['select', 'input_select', 'number', 'input_number'].includes(d) && x.max > 1;
      const sub = d === 'button' ? tr('Tap to start') : stepped ? tr('{0} · tap to step', tr(levelWord(x.level, x.max))) : on ? tr('On · tap to turn off') : tr('Off · tap to turn on');
      const attrs = isClimate ? `data-act="acpow" data-id="${id}"` : `data-act="car" data-op="${d === 'button' ? 'press' : stepped || d === 'select' || d === 'number' ? 'step' : 'toggle'}" data-id="${id}"`;
      return `<button class="vct ${on ? 'on' : ''} ${st.state === 'unavailable' ? 'dim' : ''}" ${attrs}>${ic(icon)}<span><b>${esc(tr(name))}</b><em>${esc(sub)}</em></span></button>`;
    };
    const tiles = [
      cl ? tile(C.climate, 'mdi:fan', 'A/C', true) : C.ac ? tile(C.ac, 'mdi:fan', 'A/C') : '',
      C.freshAir ? tile(C.freshAir, 'mdi:weather-windy', 'Fresh air') : '', C.steering ? tile(C.steering, 'mdi:steering', 'Steering wheel') : '',
      C.batteryHeat ? tile(C.batteryHeat, 'mdi:heat-wave', 'Battery heating') : '', C.defrost ? tile(C.defrost, 'mdi:car-defrost-front', 'Defrost') : '',
      C.defrostRear ? tile(C.defrostRear, 'mdi:car-defrost-rear', 'Rear defrost') : '',
    ].filter(Boolean);
    const seatBtn = (id, hot) => {
      const st = this.s(id); if (!st) return '';
      const x = seatLevel(st), n = Math.max(1, Math.min(4, x.max));
      return `<button class="vseat ${x.level > 0 ? (hot ? 'on heat' : 'on cool') : ''}" data-act="car" data-op="step" data-id="${id}" aria-label="${esc(tr(hot ? 'Seat heating' : 'Seat cooling'))}">${ic(hot ? 'mdi:car-seat-heater' : 'mdi:car-seat-cooler')}<b>${esc(tr(levelWord(x.level, x.max)))}</b><i class="dots">${Array.from({ length: n }, (_, i) => `<u class="${i < x.level ? 'on' : ''}"></u>`).join('')}</i></button>`;
    };
    const group = (name, ids) => { const b = ids.map(([id, hot]) => seatBtn(id, hot)).join(''); return b ? `<div class="vsg"><span>${esc(tr(name))}</span><div>${b}</div></div>` : ''; };
    const seats = [group('Driver', [[H.driver, true], [V.driver, false]]), group('Passenger', [[H.passenger, true], [V.passenger, false]]),
      group('Rear', [[H.rear_left, true], [H.rear_center, true], [H.rear_right, true]])].filter(Boolean);
    const sub = [inT != null ? `${tr('Cabin')} ${Math.round(inT)}°` : '', stTxt || (climOn ? tr('Climate on') : '')].filter(Boolean).join(' · ') || tr('Cabin temperature, climate target and comfort controls');
    return `${head('mdi:car-seat-heater', tr('Climate & comfort'), sub)}<div class="carclim">
      <div class="vcabin${C.cabinImage ? ' photo' : ''}">${pic}<span class="vcap">${esc(caption)}</span></div>
      ${target || tiles.length ? `<div class="dsec">${tr('Temperature')}</div>${target}` : ''}
      ${tiles.length ? `<div class="vcts">${tiles.join('')}</div>` : ''}
      ${seats.length ? `<div class="dsec">${tr('Seats · tap to step off → low → high')}</div><div class="vsgs">${seats.join('')}</div>` : ''}</div>`;
  }

  /* ---------- Charging (the charger, the battery, energy and cost) ---------- */
  _rCar() {
    const C = E.car; const ch = this.carCharging();
    const p = this.n(C.power) ?? 0, kw = /^kw$/i.test(this.s(C.power)?.attributes.unit_of_measurement || '');
    const soc = this.n(C.battery), rng = C.range && this.ok(C.range) ? this.f(C.range, 0) : '';
    this._ccFresh(ch);
    const kpis = this._ccKpis(ch);
    return `<div class="ch">${ic('mdi:ev-station')}<h3>${tr('Charging')}</h3><span class="pill" style="--c:${ch ? '#34d399' : '#94a3b8'}" ${C.parking ? `data-act="more" data-id="${C.parking}"` : ''}>${ch ? tr('Charging') : esc(tr(pretty(this.v(C.parking) || 'Idle')))}</span></div>
      <div class="car ${ch ? 'charging' : ''}">
        <div class="carviz" data-act="more" data-id="${C.power || C.charging || C.battery}"${C.time ? ` data-id2="${C.time}"` : ''}>
          ${carSide(this._carM(), ch)}
          <div class="cpow"><b>${fmtW(kw ? p * 1000 : p)}</b><span>${ch ? tr('charging') + (C.time && this.ok(C.time) ? ' · ' + esc(this.v(C.time)) : '') : tr('charger idle')}</span>
            ${soc != null ? `<div class="csoc" data-act="more" data-id="${C.battery}"${C.range ? ` data-id2="${C.range}"` : ''}><div class="bar"><i style="width:${clamp(soc, 0, 100)}%;background:${soc < 20 ? '#f43f5e' : soc < 40 ? '#fbbf24' : '#34d399'}"></i></div><em>${Math.round(soc)}%${rng ? ` · ${rng}` : ''}</em></div>` : rng ? `<div class="csoc"><em>${rng}</em></div>` : ''}
          </div>
        </div>
        ${kpis.length ? `<div class="kpis ${['', 'one', 'two', ''][kpis.length]}">${kpis.join('')}</div>` : ''}
      </div>${this._carChargeCtl(ch)}`;
  }

  // start / stop charging (a switch, or a start and a stop button), the charge limit and the charging current (number
  // entities: a slider each; a charge limit that is only a sensor is shown as text)
  _carChargeCtl(ch) {
    const C = E.car, rows = [];
    let btn = '';
    const b = (op, id, icon, label, cls = '') => `<button class="cbtn ${cls}" data-act="car" data-op="${op}" data-id="${id}">${ic(icon)}<span>${tr(label)}</span></button>`;
    if (C.chargeSwitch && this.s(C.chargeSwitch)) btn = this.on(C.chargeSwitch) ? b('toggle', C.chargeSwitch, 'mdi:stop', 'Stop charging', 'stop') : b('toggle', C.chargeSwitch, 'mdi:play', 'Start charging');
    else if (ch && C.chargeStop && this.s(C.chargeStop)) btn = b('press', C.chargeStop, 'mdi:stop', 'Stop charging', 'stop');
    else if (!ch && C.chargeStart && this.s(C.chargeStart)) btn = b('press', C.chargeStart, 'mdi:play', 'Start charging');
    const num = (id, icon, label, unit) => {
      const st = this.s(id); if (!st || !this.ok(id)) return '';
      const v = this.n(id), u = st.attributes.unit_of_measurement || unit;
      if (!/^(number|input_number)\./.test(id)) return `<div class="cnum" data-act="more" data-id="${id}">${ic(icon)}<span>${tr(label)}</span><b>${bidi(`${Math.round(v)}${u === '%' ? '%' : ' ' + esc(u)}`)}</b></div>`;
      const a = st.attributes, lo = Number(a.min ?? 0), hi = Number(a.max ?? 100), step = Number(a.step || 1);
      const p = hi > lo ? Math.round((v - lo) / (hi - lo) * 100) : 0, lid = this.sliderLabel(id, 'num');
      return `<div class="cnum">${ic(icon)}<span>${tr(label)}</span><input type="range" class="sl" min="${lo}" max="${hi}" step="${step}" value="${v}" style="--p:${p}%;--c:#34d399" data-num="${id}" data-unit="${u === '%' ? '%' : ' ' + esc(u)}" data-lbl="${lid}" aria-label="${tr(label)}"><em id="${lid}">${bidi(`${v}${u === '%' ? '%' : ' ' + esc(u)}`)}</em></div>`;
    };
    rows.push(num(C.chargeLimit, 'mdi:battery-charging-high', 'Charge limit', '%'), num(C.chargeCurrent, 'mdi:current-ac', 'Charging current', 'A'));
    const body = rows.filter(Boolean).join('');
    return btn || body ? `<div class="cctl">${btn}${body}</div>` : '';
  }

  /* ---------- What charging took and cost (carcost.js), and its history (a popup) ---------- */
  // where the energy is read: the charger's meter; else the one Home Assistant's Energy settings hold for the same power
  // sensor; else the user's own year / month / charge sensor when it counts up; else the charging power's average
  _ccSrc() {
    const C = E.car, sc = id => this.s(id)?.attributes.state_class, up = id => /^total/.test(sc(id) || '');
    const meter = C.meter || (C.power && (this._eprefs?.device_consumption || []).find(d => d.stat_rate === C.power)?.stat_consumption) || [C.year, C.month, C.perCharge].find(id => id && up(id));
    if (meter) return { id: meter };
    return C.power && sc(C.power) === 'measurement' ? { id: C.power, mean: true, factor: powerFactor(this.s(C.power).attributes.unit_of_measurement) } : null;
  }
  // the price: the car's own, else the one picked for the Energy card, else Home Assistant's Energy settings'
  _ccPrice() { return pricePicked(E.car.price) || pricePicked(this._eSrc().price) || gridPrice(this._eprefs, this._einfo); }
  // loaded when the Charging card shows, then every 5 minutes and when charging starts or stops; waits for the Energy settings
  _ccFresh(ch) {
    if (!this._hass || (this._eprefs === undefined && E.energy.mode !== 'own')) return;
    const src = this._ccSrc(); if (!src) { this._cc = null; return; }
    const price = this._ccPrice(), key = JSON.stringify([src, price]);
    if (this._cc?.key !== key) this._cc = { key, src, price, hours: {}, five: {}, ph: {}, rows: [], charges: [] };
    const X = this._cc; X.day = E.car.monthDay;
    if (!X.busy && (!X.at || Date.now() - X.at > 5 * 60e3 || X.ch !== ch)) this._ccLoad(X, ch);
  }
  async _ccLoad(X, ch) {
    X.busy = true;
    const now = new Date();
    // first: this year, this month (it may have started last year) and 40 days for the last charge; then only what is new
    const from = X.from ?? Math.min(yearsBack(now, 1)[0].s, monthsBack(now, E.car.monthDay, 1)[0].s, now - 40 * 864e5);
    try { await this._ccAsk(X, X.to ? X.to - 3 * HOUR : from, +now, true); X.from = from; X.to = +now; } catch (e) { console.warn('sweet-home car energy', e); }
    X.busy = false; X.at = Date.now(); X.ch = ch; this._ccCalc(X);
  }
  // the hours from s to e (and the 5-minute steps of the last 9 days: Home Assistant keeps about 10), with their prices
  async _ccAsk(X, s, e, five) {
    s = Math.floor(s / HOUR) * HOUR;
    const { src, price: P } = X, iso = t => new Date(t).toISOString();
    const q = (ids, period, type, a = s) => this._stats({ type: 'recorder/statistics_during_period', start_time: iso(a), end_time: iso(e), statistic_ids: ids, period, types: [type], units: { energy: 'kWh' } });
    const t = src.mean ? 'mean' : 'change', near = Math.max(s, Math.floor((e - 9 * 864e5) / HOUR) * HOUR);
    const [r, r5, rp] = await Promise.all([q([src.id], 'hour', t), five ? q([src.id], '5minute', t, near).catch(() => ({})) : {},
      P?.id ? q([P.id], 'hour', 'mean').catch(() => ({})) : P?.cost ? q([...new Set([...P.cost, ...P.energy])], 'hour', 'change').catch(() => ({})) : {}]);
    const h = kwhBy(r?.[src.id], HOUR, src), m = kwhBy(r5?.[src.id], 300e3, src);
    const used = new Set([...Object.keys(h), ...Object.keys(m).map(x => Math.floor(x / HOUR) * HOUR)].map(Number));
    const ph = P?.id ? meanBy(rp?.[P.id], priceFactor(this.s(P.id)?.attributes.unit_of_measurement)) : P?.cost ? ratioBy(P.cost.map(id => rp?.[id]), P.energy.map(id => rp?.[id]), used) : {};
    Object.assign(X.hours, h); Object.assign(X.five, m);
    for (const x of Object.keys(ph)) if (used.has(Number(x))) X.ph[x] = ph[x]; // only the hours it charged: a year of prices is not kept
  }
  // an hour's price: its own, else (not compiled yet, or a price without statistics) the price now
  _ccPriceAt(X) {
    const P = X.price; if (!P) return null;
    const last = P.cost ? X.ph[Math.max(...Object.keys(X.ph).map(Number))] ?? null : null;
    const now = P.num ?? (P.id ? (v => (v == null ? null : v * priceFactor(this.s(P.id).attributes.unit_of_measurement)))(this.n(P.id)) : last);
    return t => X.ph[t] ?? now;
  }
  _ccCalc(X) {
    X.rows = joinRows(X.hours, X.five); X.priceAt = this._ccPriceAt(X); X.charges = findCharges(X.rows, X.priceAt); X.items = {};
    if (this._cc !== X) return;
    this._rerender('car'); if (this._info?.startsWith('carhist')) this._renderInfo();
  }
  // the popup's older years: first how far back the meter goes, then a year at a time
  async _ccDeep() {
    const X = this._cc; if (!X || X.deep || X.from == null) return;
    X.deep = 'busy';
    try {
      const old = new Date(new Date().getFullYear() - 10, 0, 1), t = X.src.mean ? 'mean' : 'change';
      const r = await this._stats({ type: 'recorder/statistics_during_period', start_time: old.toISOString(), end_time: new Date(X.from).toISOString(), statistic_ids: [X.src.id], period: 'month', types: [t], units: { energy: 'kWh' } });
      const row = (r?.[X.src.id] || []).find(x => (x[t] || 0) > 0), first = row ? +new Date(row.start) : null;
      while (first != null && X.from > first && this._cc === X) {
        const s = Math.max(first, X.from - 365 * 864e5); await this._ccAsk(X, s, X.from, false); X.from = s; this._ccCalc(X);
      }
    } catch (e) { console.warn('sweet-home car history', e); }
    X.deep = true; this._ccCalc(X);
  }
  // the charges, months or years, newest first: { s, e, kwh, cost, n (charges in it) }
  _ccItems(k) {
    const X = this._cc; if (!X) return [];
    const day = new Date().toDateString(); if (X.today !== day || X.iday !== E.car.monthDay) { X.items = {}; X.today = day; X.iday = E.car.monthDay; }
    return (X.items[k] ||= (() => {
      if (k === 'charge') return X.charges.slice(-60).reverse();
      const first = X.rows[0]?.[0] ?? Infinity;
      return (k === 'month' ? monthsBack(Date.now(), E.car.monthDay, 12) : yearsBack(Date.now(), 11)).filter((p, i) => !i || p.e > first)
        .map(p => ({ ...p, ...sumRows(X.rows, p.s, p.e, X.priceAt), n: X.charges.filter(c => c.s >= p.s && c.s < p.e).length }));
    })());
  }
  _ccFrom(s) { return tr('from {0}', new Date(s).toLocaleDateString(this._hass?.locale?.language || 'en', { day: 'numeric', month: 'short' })); }
  // This charge / This month / This year: the user's own sensors when picked, else worked out; a tap opens the history
  _ccKpis(ch) {
    const C = E.car, X = this._cc, has = X?.rows.length;
    return [['charge', C.perCharge, C.costCharge, ch || C.perCharge ? 'This charge' : 'Last charge', 1], ['month', C.month, C.costMonth, 'This month', 0], ['year', C.year, C.costYear, 'This year', 0]].map(([k, id, id2, label, d]) => {
      const it = has ? this._ccItems(k)[0] : null; if (!id && !id2 && !it) return '';
      const v = id ? this.f(id, d) : it ? this._ccKwh(it.kwh, d) : '—', own = id && /^kWh$/i.test(this.s(id)?.attributes.unit_of_measurement || '') ? this.n(id) : null;
      // the user's energy sensor without a cost one: its kWh at the average price of that charge, month or year
      const c = id2 ? this.f(id2, 2) : it?.cost != null && (!id || (own != null && it.kwh > 0)) ? this._money(id ? own * it.cost / it.kwh : it.cost) : '';
      const act = has ? `data-act="info" data-kind="carhist:${k}"` : `data-act="more" data-id="${id || id2 || ''}"${id && id2 ? ` data-id2="${id2}"` : ''}`;
      return `<div ${act}><span>${tr(label)}</span><b>${v}</b><em>${c}</em>${k === 'month' && !id && it && C.monthDay > 1 ? `<small class="efrom">${esc(this._ccFrom(it.s))}</small>` : ''}</div>`;
    }).filter(Boolean);
  }
  _ccKwh(v, d = v >= 100 ? 0 : 1) { return bidi(`${v.toFixed(d)}<small>kWh</small>`); }
  // an item's name and what stands under it
  _ccName(k, it, i) {
    const C = E.car, lang = this._hass?.locale?.language || 'en', D = (t, o) => new Date(t).toLocaleDateString(lang, o), T = t => new Date(t).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
    const dm = { day: 'numeric', month: 'short' }, n = it.n === 1 ? tr('1 charge') : tr('{0} charges', it.n);
    if (k === 'charge') { const live = !i && this.carCharging() && Date.now() - it.e < 1.5 * HOUR;
      return [D(it.s, { weekday: 'short', ...dm, ...(new Date(it.s).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }), live ? `${T(it.s)} · ${tr('Charging now')}` : `${T(it.s)} – ${T(it.e)}${it.exact ? ` · ${fmtDur((it.e - it.s) / 1000, tr)}` : ''}`]; }
    if (k === 'year') return [String(new Date(it.s).getFullYear()), n];
    return C.monthDay > 1 ? [`${D(it.s, dm)} – ${D(it.e - 12 * HOUR, dm)}`, n] : [D(it.s, { month: 'long', year: 'numeric' }), n];
  }
  _ccSheet(head, k) {
    const C = E.car, X = this._cc, L = this._ccItems(k), lang = this._hass?.locale?.language || 'en';
    const D = (t, o) => new Date(t).toLocaleDateString(lang, o);
    let html = head('mdi:ev-station', tr('Charging history'), C.name || tr('Car'))
      + `<div class="seg ehseg cchseg" role="tablist" aria-label="${tr('Charging history')}">${[['charge', 'Charges'], ['month', 'Months'], ['year', 'Years']].map(([x, l]) => `<button role="tab" class="${x === k ? 'on' : ''}" aria-selected="${x === k}" data-act="cchv" data-k="${x}">${tr(l)}</button>`).join('')}</div>`;
    if (!X || !L.length) return html + `<div class="sk-empty">${tr(X && !X.at ? 'Loading…' : 'No charges in Home Assistant’s statistics yet')}</div>`;
    const sel = Math.max(0, L.findIndex(x => x.s === this._ccSel?.[k])), it = L[sel], [name, sub] = this._ccName(k, it, sel);
    const box = (label, v, cls = '') => `<div><span>${tr(label)}</span><b class="${cls}">${v}</b></div>`;
    html += `<div class="cchd"><b>${esc(name)}</b><span>${esc(sub)}</span></div>
      <div class="kpis cchk${it.cost == null ? ' one' : ''}">${box('Energy', this._ccKwh(it.kwh))}${it.cost != null ? box('Cost', this._money(it.cost), 'amber') + box('Price per kWh', it.kwh > 0 ? this._money(it.cost / it.kwh) : '—') : ''}</div>`;
    // the last 12, oldest first: a tap on a bar picks it
    const B = L.slice(0, 12).reverse(), raw = Math.max(0.1, ...B.map(x => x.kwh)), mag = Math.pow(10, Math.floor(Math.log10(raw))), ymax = [1, 2, 2.5, 5, 10].map(m => m * mag).find(m => m >= raw);
    const W = 10, N = B.length, num = v => (v >= 10 || v === 0 ? Math.round(v * 10) / 10 : Number(v.toFixed(2)));
    const xl = x => (k === 'year' ? String(new Date(x.s).getFullYear()) : k === 'month' ? D(x.s, { month: 'short' }) : D(x.s, { day: 'numeric', month: 'numeric' }));
    if (N > 1) html += `<div class="ehchart cchc"><div class="ehy">${[ymax, ymax / 2, 0].map(v => `<i style="top:${100 - v / ymax * 100}%">${num(v)}</i>`).join('')}</div><svg viewBox="0 0 ${N * W} 100" preserveAspectRatio="none">
        ${[0, 50, 100].map(v => `<line x1="0" x2="${N * W}" y1="${v}" y2="${v}" class="gl"/>`).join('')}${B.map((x, i) => `<g class="${x === it ? 'sel' : 'dim'}"><rect class="cchb" x="${i * W + 1.5}" y="${(100 - x.kwh / ymax * 100).toFixed(2)}" width="${W - 3}" height="${(x.kwh / ymax * 100).toFixed(2)}"/><rect class="hit" x="${i * W}" y="0" width="${W}" height="100" data-act="cchs" data-k="${k}" data-s="${x.s}"/></g>`).join('')}</svg>
        <div class="ehx" style="grid-template-columns:repeat(${N},1fr)">${B.map(x => `<i>${esc(xl(x))}</i>`).join('')}</div></div>`;
    // a long list: 10 at a time (Show 10 more), further down when the bar picked is; a few left over are not worth a button
    const n0 = Math.max(this._ccMax?.[k] || 10, Math.ceil((sel + 1) / 10) * 10), n = L.length <= n0 + 2 ? L.length : n0;
    html += `<div class="cchl">${L.slice(0, n).map((x, i) => { const [a, b] = this._ccName(k, x, i); return `<button class="mrow${x === it ? ' on' : ''}" data-act="cchs" data-k="${k}" data-s="${x.s}" aria-pressed="${x === it}">${ic(k === 'charge' ? 'mdi:ev-station' : 'mdi:calendar-month')}<span class="m2">${esc(a)}<small>${esc(b)}</small></span><b class="cchv">${this._ccKwh(x.kwh)}${x.cost != null ? `<small>${this._money(x.cost)}</small>` : ''}</b></button>`; }).join('')}${n < L.length ? `<button class="almore" data-act="ccmore" data-k="${k}" data-n="${n + 10}">${tr('Show {0} more', Math.min(10, L.length - n))}</button>` : ''}</div>`;
    if (X.deep === 'busy') html += `<div class="cchn">${ic('mdi:loading', 'spin')}<span>${tr('Loading…')}</span></div>`;
    // the user's own sensors (they may count another way), and where the numbers come from
    const [o1, o2] = { charge: [C.perCharge, C.costCharge], month: [C.month, C.costMonth], year: [C.year, C.costYear] }[k];
    for (const id of [o1, o2]) if (id && this.s(id) && id !== X.src.id) html += `<div class="mrow" data-act="more" data-id="${id}">${ic('mdi:gauge')}<span>${esc(this.s(id).attributes.friendly_name || id)}</span><b>${this.f(id, id === o2 ? 2 : 1)}</b></div>`;
    if (this.s(X.src.id)) html += `<div class="mrow" data-act="more" data-id="${X.src.id}">${ic(X.src.mean ? 'mdi:flash' : 'mdi:counter')}<span class="m2">${esc(this.s(X.src.id).attributes.friendly_name || X.src.id)}<small>${tr(X.src.mean ? 'Worked out from the charging power' : 'The energy meter these are read from')}</small></span><b>${this.f(X.src.id, 1)}</b></div>`;
    return html + `<div class="cchn">${ic('mdi:information-outline')}<span>${tr(X.price ? 'Cost: each hour’s energy at that hour’s grid price, also when solar covered it.' : 'No cost: pick a price in the card editor (Tabs & panels → Car → Charging), or set one in Home Assistant’s Energy settings.')}</span></div>`;
  }

  /* ---------- Since last charge ---------- */
  // the last 30 days of the charging sensor, the battery and the odometer (reloaded every 10 minutes, and when charging
  // starts or stops)
  async _loadCarTrip() {
    const C = E.car; if (this._ctBusy || !this._hass || !C.battery) return; this._ctBusy = true;
    const ids = [C.charging, C.battery, C.odometer].filter(Boolean), now = Date.now();
    try {
      const r = await this._hass.callWS({ type: 'history/history_during_period', start_time: new Date(now - 30 * 864e5).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      const pts = (id, f) => (r?.[id] || []).map(p => [(p.lu ?? p.lc) * 1000, f(p.s)]).filter(p => p[1] != null && !Number.isNaN(p[1]));
      const num = s => { const x = parseFloat(s); return isNaN(x) ? null : x; };
      const chg = s => (BAD.includes(s) ? null : s === 'on' || /^(charging|charge_?in_?progress|in_progress|fast_?charging)$/i.test(String(s)));
      const charging = C.charging ? pts(C.charging, chg) : [], battery = pts(C.battery, num), odo = C.odometer ? pts(C.odometer, num) : [];
      const b = this.n(C.battery); if (b != null) battery.push([now, b]);
      const o = this.n(C.odometer); if (o != null) odo.push([now, o]);
      this._ctrip = { at: Date.now(), ch: this.carCharging(), res: sinceCharge({ charging, battery, odo, now, capacity: C.capacity }) };
    } catch (e) { this._ctrip = { at: Date.now(), ch: this.carCharging(), res: null }; }
    this._ctBusy = false; this._rerender('cartrip');
  }
  _rCarTrip() {
    const C = E.car, T = this._ctrip;
    if (!T || Date.now() - T.at > 10 * 60e3 || T.ch !== this.carCharging()) this._loadCarTrip();
    const soc = this.n(C.battery), R = T?.res, lang = this._hass?.locale?.language || 'en';
    const when = R?.at ? new Date(R.at).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const du = this.s(C.odometer)?.attributes.unit_of_measurement || 'km';
    const head = `<div class="ch">${ic('mdi:battery-clock-outline')}<h3>${tr('Since last charge')}</h3>${soc != null ? `<span class="pill" style="--c:#5eead4" data-act="more" data-id="${C.battery}">${ic('mdi:battery-outline')} ${tr('{0}% now', Math.round(soc))}</span>` : ''}</div>`;
    if (!T) return head + `<div class="vsub2">${tr('Loading…')}</div>`;
    if (this.carCharging() && !R?.charging) return head + `<div class="vsub2">${tr('Charging now')}</div><div class="vtrip"><div><span>${tr('Battery')}</span><b>${soc != null ? bidi(`${Math.round(soc)}<small>%</small>`) : '—'}</b></div></div>`;
    if (!R) return head + `<div class="vsub2">${tr('No charge in the last 30 days')}</div>`;
    if (R.charging) return head + `<div class="vsub2">${esc(tr('Charging since {0}', when))}</div><div class="vtrip"><div><span>${tr('Added')}</span><b>${R.added != null ? bidi(`+${Math.round(R.added)}<small>%</small>`) : '—'}</b></div><div><span>${tr('Battery')}</span><b>${bidi(`${Math.round(R.level)}<small>%</small>`)}</b></div></div>`;
    const stat = (label, val, sub = '') => `<div><span>${esc(tr(label))}</span><b>${val}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</div>`;
    const use = R.per100 != null ? stat('Use', bidi(`${R.per100.toFixed(1)}<small>kWh/100 ${esc(du)}</small>`), R.kwh != null ? tr('{0} kWh used', R.kwh.toFixed(1)) : '')
      : R.perFull != null ? stat('Use', bidi(`${Math.round(R.perFull)}<small>${esc(du)}</small>`), tr('on a full battery at this rate')) : '';
    return head + `<div class="vsub2">${esc(tr('Charged to {0}% · {1}', Math.round(R.level), when))}</div>
      <div class="vtrip">${stat('Battery', bidi(`−${Math.round(R.used)}<small>%</small>`), tr('{0}% → {1}%', Math.round(R.level), Math.round(R.now)))}
        ${R.driven != null ? stat('Driven', bidi(`${Math.round(R.driven).toLocaleString(lang)}<small>${esc(du)}</small>`)) : ''}${use}</div>
      <div class="vtbar"><i style="width:${clamp(R.level, 0, 100)}%"></i><i class="now" style="width:${clamp(R.now, 0, 100)}%"></i></div>`;
  }

  // the Car tab's buttons: open / close, press, toggle, step a seat heater
  _carAct(t) {
    const id = t.dataset.id, st = this.s(id), op = t.dataset.op; if (!st) return;
    const d = id.split('.')[0];
    if (t.dataset.confirm && !this._armConfirm(t, id, tr(t.dataset.confirm))) return;
    let call;
    if (op === 'step') call = seatStep(st);
    else if (op === 'press') call = [d === 'script' ? 'script' : d, d === 'script' ? 'turn_on' : 'press', {}];
    else if (op === 'toggle') call = ['homeassistant', 'toggle', {}];
    else if (d === 'cover') call = ['cover', op === 'open' ? 'open_cover' : 'close_cover', {}];
    else if (d === 'lock') call = ['lock', op === 'open' ? 'unlock' : 'lock', {}];
    else if (d === 'button' || d === 'input_button') call = [d, 'press', {}];
    else call = [d === 'input_boolean' ? 'input_boolean' : 'homeassistant', op === 'open' ? 'turn_on' : 'turn_off', {}];
    this.call(call[0], call[1], { entity_id: id, ...call[2] });
    if (id === E.car.flash) { this._carFlash = Date.now(); this._rerender('vehicle'); setTimeout(() => this._rerender('vehicle'), 2700); }
    if (op === 'press') this._toast(tr('Pressed'));
  }
}
