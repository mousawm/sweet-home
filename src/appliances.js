/*
 * Sweet Home — kitchen and laundry appliances: their sizes, what they stand on, when they run (pure, unit-tested),
 * and their 3D pieces. `buildAppliance` returns a group built facing the viewer (x along the front, z out of it, y up);
 * the scene turns it, and moves what is alive in it: a door that opens, a window that glows, a drum, steam.
 */
const num = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));

// type: [width along its front, depth]; a style with another size has its own line (`type.style`)
const SIZE = {
  fridge: [0.7, 0.7], 'fridge.side': [0.9, 0.7], freezer: [0.6, 0.65], 'freezer.chest': [1, 0.65], dishwasher: [0.6, 0.6], dryer: [0.6, 0.6],
  oven: [0.6, 0.6], cooktop: [0.6, 0.52], hood: [0.6, 0.5], airfryer: [0.3, 0.36], coffee: [0.28, 0.38], kettle: [0.2, 0.2],
  fireplace: [1.3, 0.42], 'fireplace.linear': [1.5, 0.3], 'fireplace.stove': [0.58, 0.48], // drawn by fireart.js
};
export const APPLIANCES = Object.keys(SIZE).filter(k => !k.includes('.'));
// pieces that stand on a counter or a table: with no `y` they sit on the one under them
export const COUNTERTOP = ['cooktop', 'airfryer', 'coffee', 'kettle'];
// the type a piece with none is
export const DEFAULT_STYLE = { fridge: 'bottom', freezer: 'upright', oven: 'range', hood: 'chimney', coffee: 'espresso', fireplace: 'mantel' };
export const applianceSize = (type, style) => SIZE[`${type}.${style}`] || SIZE[type];
// an appliance's size on the plan: along x, along z (`w` and `d` when given)
export function applianceBox(f) {
  const [a, d] = applianceSize(f.type, f.style), ew = f.facing === 'e' || f.facing === 'w';
  return [num(f.w, ew ? d : a), num(f.d, ew ? a : d)];
}
// how high it is, and how high it stands: low (cut-away) walls make a tall fridge and a hood lower, so they stay by their wall
export function applianceH(f, wallH = 1.35) {
  const chest = f.type === 'freezer' && f.style === 'chest';
  return Math.max(0.1, num(f.h, { fridge: Math.min(1.8, wallH + 0.15), freezer: chest ? 0.85 : Math.min(1.7, wallH + 0.1), oven: f.style === 'built-in' ? 0.6 : 0.9, fireplace: f.style === 'linear' ? 0.55 : f.style === 'stove' ? 0.8 : Math.min(1.15, wallH - 0.05), airfryer: 0.32, coffee: 0.36, kettle: 0.24 }[f.type] ?? 0.85));
}
export const applianceY = (f, wallH = 1.35) => num(f.y, f.type === 'hood' ? Math.max(0.3, Math.min(1.5, wallH - 0.28)) : f.type === 'oven' && f.style === 'built-in' ? 0.12 : f.type === 'fireplace' && f.style === 'linear' ? 0.35 : 0);

// The top of what stands under a point: counters, tables, cabinets and low appliances, one on another (a worktop on its
// counter). What hangs higher up (a wall cabinet) does not count. 0: nothing there.
export function topUnder(x, z, pieces, skip) {
  const tops = [];
  for (const p of pieces) {
    if (p === skip) continue;
    const h = { block: num(p.h, 0.5), counter: num(p.h, 0.5), box: num(p.h, 0.5), table: num(p.h, 0.76), nightstand: num(p.h, 0.55), washer: num(p.h, 0.85), dishwasher: num(p.h, 0.85), dryer: num(p.h, 0.85), desk: num(p.h, 0.72), oven: p.style === 'built-in' ? null : num(p.h, 0.9) }[p.type];
    if (h == null) continue;
    let b;
    if (p.x0 != null) b = [Math.min(p.x0, p.x1), Math.min(p.z0, p.z1), Math.max(p.x0, p.x1), Math.max(p.z0, p.z1)];
    else { const [w, d] = SIZE[p.type] ? applianceBox(p) : [num(p.w, { table: 1.2, washer: 0.6, desk: ['e', 'w'].includes(p.facing) ? 0.75 : 1.6 }[p.type] ?? 0.5), num(p.d, { table: 0.8, washer: 0.6, nightstand: 0.4, desk: ['e', 'w'].includes(p.facing) ? 1.6 : 0.75 }[p.type] ?? 0.5)]; b = [p.x - w / 2, p.z - d / 2, p.x + w / 2, p.z + d / 2]; }
    if (x < b[0] - 0.01 || x > b[2] + 0.01 || z < b[1] - 0.01 || z > b[3] + 0.01) continue;
    const y = p.type === 'table' || p.type === 'desk' ? 0 : num(p.y, 0); tops.push([y, y + h]);
  }
  let top = 0;
  for (const [y, t] of tops.sort((a, b) => a[0] - b[0])) if (y <= top + 0.06 && t > top) top = t;
  return top;
}
// what stands on or fits something else, in one room's pieces: counter-top appliances and a dryer over its washer get
// their `y`, a range the height of the counter it is in, a hood the top its light falls on (`over`)
export function placeAppliances(pieces) {
  for (const f of pieces) {
    if (!SIZE[f.type] || f.x == null) continue;
    const all = pieces.filter(p => p.room === f.room), top = kinds => topUnder(f.x, f.z, all.filter(p => !kinds || kinds.includes(p.type)), f);
    if (COUNTERTOP.includes(f.type)) { if (f.y == null) f.y = top(); }
    else if (f.type === 'dryer') { if (f.y == null) f.y = top(['washer']); }
    else if (f.type === 'oven' && f.style !== 'built-in') { if (f.h == null) { const t = top(['block', 'counter']); if (t > 0.75 && t < 1.05) f.h = t; } }
    else if (f.type === 'hood') f.over = top();
  }
}

// What an appliance is doing, from its status word. Each brand has its own words (Home Assistant's SmartThings, Home Connect, LG
// ThinQ, Miele, Electrolux, Whirlpool, VeSync, Midea, Matter… integrations): 'run', 'pause', 'wait' (a delayed start), 'done', 'error',
// 'idle' (on, or ready), 'off'; null for a word that says none of these.
const STAGE_WORDS = {
  error: 'error failure fault alarm exception hard_stop_or_error power_fail power_failure aborting program_interrupted blocked_brushes blocked_drive_wheels blocked_front_wheel motor_overload vacuum_internal_fault wheel_lifted dirty_sensors dust_box_missing blocked stuck service',
  action: 'actionrequired action_required customer_focus_mode pull_out',
  pause: 'pause paused paused_program delay_paused delay_pause smart_grid_pause rinse_hold pause_cancel cooking_stop preheat_stop frozen_prevent_pause vacuum_cleaning_paused uv_paused hold stopping',
  wait: 'delayedstart delayed_start reserved reservation programmed waiting_to_start waiting_for_start delay_countdown smart_delay delay_wash scheduled_start scheduled_end appointing delay delay_choosing order automatic_start waiting scheduled delay_run',
  done: 'finished finish complete completed done end ended end_of_cycle program_ended process_finished cook_complete cooking_end cooking_complete running_end cleaning_is_done end_cooling cycle_complete cycle_finished washing_complete drying_complete prevent_wrinkle_end',
  off: 'off power_off inactive not_running not_connected powered_off',
  idle: 'idle ready standby stop stopped initial initializing ready_to_start none power_on on_idle setting oven_setting setdate system_initialize lock sleep cancel cancelled preference stay docked demo_mode monitoring_detecting energy_save save_power normal',
  run: 'run start running cycle_active pre_soak pre_heated in_use active working process_running program_running smart_grid_run wash washing main_wash main_dishwash pre_wash prewash pre_dishwash mainwash ai_wash ai_rinse ai_spin ai_drying air_wash rinse rinsing rinses coldrinse hotrinse extrarinse interim_rinse final_rinse rinse_out_lint '
    + 'spin spinning hi_speed_spin thermo_spin drain draining pre_drain add_drain dry drying pre_drying ado_drying timed_drying extra_dry hygiene_drying night_dry warm_air slightly_dry machine_iron hand_iron hand_iron_1 hand_iron_2 normal_plus smoothing moisten steam_smoothing perfect_dry_active steam_reduction '
    + 'anticrease anti_crease wrinkle_prevent wrinkle_care refreshing sanitizing disinfecting hygiene sterilize soak soaking softening starch_stop venting freshen_up_and_moisten flex_load_active comfort_cooling safety_cooling dehumidifying continuous_dehumidifying internal_care freeze_protection frozen_prevent_initial frozen_prevent_running thawing_frozen_inside '
    + 'weight_sensing weight sensing detecting detergent_amount display_loadsize checking_turbidity dispensing filtering cool cooling cooling_down cool_down cooling_phase steam steam_softening presteam shoes_module change_condition running_maincycle running_postcycle cycle_filling cycle_rinsing cycle_sensing cycle_soaking cycle_spinning cycle_washing '
    + 'heat heating heating_up heating_up_phase pre_heating preheat preheating fast_preheat quick_preheat time_hold_preheat preheat_end preheat_complete preheating_is_done stone_heating superheating warming keep_warm keeping_warm warm_cups_glasses warm_dishes_plates cook cooking cooking_in_progress baking roasting slow_roasting grilling searing defrosting proofing air_frying airfry '
    + 'brewing brew boiling grinding pre_brewing espresso hot_milk milk_foam 2nd_espresso 2nd_grinding 2nd_pre_brewing cleaning autocleaning self_cleaning temperature_stabilization as_pop_up boost simmer melt humidifying extracting_capsule',
};
const STAGE_OF = Object.fromEntries(Object.entries(STAGE_WORDS).flatMap(([k, w]) => w.split(' ').map(x => [x, k])));
export const stateWord = v => String(v ?? '').trim().replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/[\s.-]+/g, '_');
// GE's ovens say how they bake: Bake, Broil (High), Convection Roast, Air Fry, Self Clean…
const BAKES = /^(conv(ection)?|dual|multi|vent)?_?(multi_)?(bake|broil|roast)(_\(.*\))?$|^(air_fry|self_clean|steam_clean|proof|baked_goods|frozen_(pizza|snacks))$/;
export const stageOf = v => { const w = stateWord(v); return STAGE_OF[w] || (BAKES.test(w) ? 'run' : null); };

// An appliance runs: a plug or switch that is on, a power reading above 5 W, minutes left, or a status that says so. Other
// readings (°C, %, kWh) say nothing.
export function runs(id, st) {
  const v = stateWord(st?.state), dom = String(id).split('.')[0];
  if (!v || v === 'unavailable' || v === 'unknown') return false;
  if (dom === 'water_heater') return !['off', 'idle'].includes(v); // a kettle: its mode while it heats
  if (dom === 'sensor' && !isNaN(Number(st.state))) {
    if (/_mode$/.test(id) && !st.attributes?.unit_of_measurement) return Number(st.state) === 2; // Haier hOn: 2 is running, 7 finished
    const u = String(st.attributes?.unit_of_measurement || '').trim(), n = Number(st.state);
    return u === 'min' ? n > 0 : u === 'kW' ? n > 0.005 : !u || u === 'W' || u === 'VA' ? n > 5 : false;
  }
  if (st.attributes?.run_state !== undefined) return v !== 'off' && stageOf(st.attributes.run_state) === 'run'; // LG through HACS: on = switched on; what it does is in run_state
  if (['select', 'input_select', 'number', 'input_number', 'button', 'event', 'light', 'lock'].includes(dom)) return dom === 'light' && v === 'on'; // a program that is only picked does not run
  return v === 'on' || stageOf(v) === 'run';
}
// its door is open: a contact sensor (a door / opening / window one, or one with no class), or a sensor that reads open (Home Connect)
export const doorOpen = (id, st) => (/^(binary_sensor|input_boolean)\./.test(id) ? st?.state === 'on' && [undefined, null, '', 'door', 'opening', 'window'].includes(st.attributes?.device_class)
  : /^sensor\./.test(id) && /^(open|opened|ajar)$/i.test(st?.state || ''));

/* ---------------- 3D ---------------- */
// M(colour, {r, m, op}) gives a shared material. Returns { g, meshes, glow: [[material, brightness]], light, door, drum, steam }:
//   light  a soft pool of light on what is in front of or under it: { x, y, z, r, color }
//   door   { g, axis, open } the group that turns, and how far; `inner` [material, brightness] lights up with it
//   steam  { x, y, z, rise, size }
export function buildAppliance(T, M, f, { wallH = 1.35, color }) {
  const ew = f.facing === 'e' || f.facing === 'w', [bw, bd] = applianceBox(f), W = ew ? bd : bw, D = ew ? bw : bd;
  const H = applianceH(f, wallH), y0 = applianceY(f, wallH);
  const g = new T.Group(), out = { g, meshes: [], glow: [], light: null, door: null, drum: null, steam: null, y0 };
  const tone = (c, k) => { const o = new T.Color(c); if (k > 1) o.lerp(new T.Color(0xffffff), k - 1); else o.multiplyScalar(k); return o.getHex(); };
  const put = (geo, mat, x, y, z, to = g) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); out.meshes.push(m); return m; };
  const bx = (x, y, z, w, h, d, mat, to) => put(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, to); // y: its bottom
  const cy = (x, y, z, r, h, mat, r2 = r, to = g, n = 28) => put(new T.CylinderGeometry(r2, r, h, n), mat, x, y + h / 2, z, to);
  const knob = (x, y, z, r, len, mat) => { const m = put(new T.CylinderGeometry(r, r, len, 24), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
  const lit = (base, emissive, k, o = {}) => { const m = new T.MeshStandardMaterial({ color: base, emissive, emissiveIntensity: 0, roughness: o.r ?? 0.3, metalness: o.m ?? 0 }); out.glow.push([m, k]); return m; };
  const steel = f.color == null, body = M(color, steel ? { r: 0.35, m: 0.35 } : { r: 0.4, m: 0.1 }), chrome = M(0xdbe2ea, { r: 0.22, m: 0.75 }), dark = M(0x1b212b, { r: 0.5 }), black = M(0x0c0f14, { r: 0.12, m: 0.2 }), plinth = M(0x23272e, { r: 0.9 });
  // a bar handle on two feet: along the front (`len` wide) or upright (`len` high) at x, y (its middle), on the face at z
  const bar = (x, y, z, len, up, to) => {
    bx(x, y - (up ? len / 2 : 0.009), z + 0.032, up ? 0.018 : len, up ? len : 0.018, 0.018, chrome, to);
    for (const s of [-1, 1]) { const o = s * (len / 2 - 0.03); bx(x + (up ? 0 : o), y + (up ? o : 0) - 0.007, z + 0.012, 0.014, 0.014, 0.026, chrome, to); }
  };
  // a hob on a surface at y: black glass with four zones, or burners under grates
  const hob = (y, w, d, gas, own) => { // own: the plate's own color (a cooktop's)
    bx(0, y, 0, w, 0.014, d, own != null ? M(own, gas ? { r: 0.35, m: 0.5 } : { r: 0.12, m: 0.2 }) : gas ? M(0x2a2f37, { r: 0.35, m: 0.5 }) : black); const t = y + 0.014, zone = lit(gas ? 0x3a414c : 0x20252e, gas ? 0x3b82f6 : 0xff3b1f, gas ? 1.1 : 1.4, { r: 0.4 });
    for (const [sx, sz, r] of [[-1, -1, 0.17], [1, -1, 0.13], [-1, 1, 0.13], [1, 1, 0.17]]) {
      const x = sx * w * 0.235, z = sz * d * 0.23 - 0.01, R = r * Math.min(w, d + 0.08);
      if (gas) {
        cy(x, t, z, R * 0.62, 0.012, zone); cy(x, t + 0.012, z, R * 0.4, 0.008, dark);
        for (const [a, b] of [[R * 2.1, 0.012], [0.012, R * 2.1]]) bx(x, t + 0.024, z, a, 0.01, b, plinth);
        for (const s of [-1, 1]) { bx(x + s * R, t, z, 0.012, 0.03, 0.012, plinth); bx(x, t, z + s * R, 0.012, 0.03, 0.012, plinth); }
      } else { cy(x, t, z, R, 0.0025, zone); cy(x, t + 0.0025, z, R * 0.82, 0.001, black); cy(x, t + 0.0035, z, R * 0.55, 0.0012, zone); }
    }
    return t;
  };
  const fz = D / 2;

  if (f.type === 'fridge' || (f.type === 'freezer' && f.style !== 'chest')) {
    const st = f.type === 'freezer' ? 'single' : f.style || 'bottom', T0 = 0.05, gap = 0.008, side = M(tone(color, 0.82), { r: 0.45, m: 0.3 }), y1 = y0 + T0, Hh = H - T0;
    bx(0, y0, -0.03, W - 0.04, T0, D - 0.1, plinth); bx(0, y1, -T0 / 2, W, Hh, D - T0, side);
    // the inside, seen while the door is open: a lit back with shelves
    const inner = new T.MeshStandardMaterial({ color: 0xe8eef5, emissive: 0xdbeafe, emissiveIntensity: 0, roughness: 0.6 });
    const cut = { bottom: 0.4, top: 0.68 }[st], split = -W / 2 + W * 0.42;
    const doors = st === 'side' ? [[-W / 2, split, 0, 1], [split, W / 2, 0, 1, true]] : cut ? [[-W / 2, W / 2, 0, cut, st === 'top'], [-W / 2, W / 2, cut, 1, st === 'bottom']] : [[-W / 2, W / 2, 0, 1, true]];
    for (const [a, b, k0, k1, main] of doors) {
      const w = b - a - gap, h = Hh * (k1 - k0) - gap, yb = y1 + Hh * k0 + gap / 2, mid = (a + b) / 2, right = st === 'side' && main;
      const dg = new T.Group(); dg.position.set(right ? b - gap / 2 : a + gap / 2, 0, fz - T0); g.add(dg); // hinged on the outer side
      const c = right ? -w / 2 : w / 2, hx = right ? -w + 0.05 : w - 0.05;
      bx(c, yb, T0 / 2 + 0.002, w, h, T0, body, dg);
      if (st === 'bottom' && !main) bar(c, yb + h - 0.06, T0, w * 0.6, false, dg);
      else bar(hx, yb + (st === 'side' ? h * 0.5 : main && st !== 'top' ? h * 0.34 : h * (st === 'top' && main ? 0.7 : 0.4)), T0, Math.min(0.6, h * 0.42), true, dg);
      if (st === 'side' && !main) { bx(c, yb + h * 0.5, T0 + 0.003, w * 0.5, h * 0.2, 0.008, black, dg); bx(c, yb + h * 0.5 + 0.01, T0 + 0.008, w * 0.36, 0.012, 0.02, chrome, dg); } // ice and water
      if (!main) continue;
      bx(mid, yb + 0.02, fz - T0 + 0.001, w - 0.05, h - 0.04, 0.003, inner);
      const n = Math.max(2, Math.round(h / 0.28)); for (let i = 1; i < n; i++) { bx(mid, yb + (h * i) / n, fz - T0 + 0.004, w - 0.07, 0.012, 0.02, M(0x9fb3c8, { r: 0.2 })); }
      for (const [i, col] of [[0, 0x65a30d], [1, 0xdc2626], [2, 0xfacc15]]) if (i < n) bx(mid + (i - 1) * w * 0.22, yb + (h * i) / n + 0.02, fz - T0 + 0.004, w * 0.16, Math.min(0.1, h / n - 0.06), 0.018, M(f.type === 'freezer' ? 0xbfdbfe : col, { r: 0.7 }));
      out.door = { g: dg, axis: 'y', open: right ? 1.75 : -1.75, inner: [inner, 0.75] };
    }
    if (f.type === 'freezer') bx(0, y0 + H - 0.05, fz + 0.003, 0.08, 0.014, 0.006, M(0x60a5fa, { r: 0.3 }));
    out.light = { x: 0, y: 0.012, z: fz + 0.35, r: 0.55, color: 0xdbeafe, door: true };
  } else if (f.type === 'freezer') { // a chest freezer: its lid lifts
    const inner = new T.MeshStandardMaterial({ color: 0xe8eef5, emissive: 0xdbeafe, emissiveIntensity: 0, roughness: 0.6 });
    bx(0, y0, 0, W - 0.05, 0.05, D - 0.05, plinth); bx(0, y0 + 0.05, 0, W, H - 0.12, D, body); bx(0, y0 + H - 0.07, 0, W - 0.08, 0.004, D - 0.08, inner);
    for (let i = 0; i < 3; i++) bx((i - 1) * W * 0.27, y0 + H - 0.066, 0, W * 0.2, 0.012, D * 0.55, M([0xbfdbfe, 0xfca5a5, 0xbbf7d0][i], { r: 0.8 }));
    const lid = new T.Group(); lid.position.set(0, y0 + H - 0.05, -D / 2); g.add(lid);
    bx(0, 0, D / 2, W + 0.01, 0.05, D + 0.01, body, lid); bar(0, 0.024, D, W * 0.22, false, lid);
    bx(W / 2 - 0.1, y0 + 0.1, fz + 0.002, 0.08, 0.05, 0.006, dark);
    out.door = { g: lid, axis: 'x', open: -1.05, inner: [inner, 0.75] };
  } else if (f.type === 'dishwasher') {
    const led = lit(0x1e293b, 0x38bdf8, 1.6);
    bx(0, y0, -0.03, W - 0.02, 0.09, D - 0.08, plinth); bx(0, y0 + 0.09, -0.01, W, H - 0.09, D - 0.02, M(tone(color, 0.85), { r: 0.45, m: 0.3 }));
    bx(0, y0 + 0.095, fz + 0.002, W - 0.008, H - 0.21, 0.028, body); // the door, over the whole front: it also shows in a counter
    bx(0, y0 + H - 0.11, fz + 0.002, W - 0.008, 0.105, 0.028, dark); bx(-W * 0.3, y0 + H - 0.066, fz + 0.017, W * 0.2, 0.022, 0.004, led); // panel, display
    for (let i = 0; i < 4; i++) knob(W * (0.12 + i * 0.09), y0 + H - 0.055, fz + 0.018, 0.009, 0.006, chrome);
    bar(0, y0 + H - 0.17, fz + 0.016, W * 0.72, false);
    out.light = { x: 0, y: 0.012, z: fz + 0.22, r: 0.35, color: 0x38bdf8 }; // the "running" light many throw on the floor
  } else if (f.type === 'dryer') {
    const r = Math.min(W, H) * 0.31, dy = y0 + (H - 0.14) / 2 + 0.02, led = lit(0x1e293b, 0xfbbf24, 1.5);
    bx(0, y0, 0, W, H, D, body); bx(0, y0 + H - 0.14, fz + 0.004, W * 0.94, 0.1, 0.008, dark);
    bx(W * 0.22, y0 + H - 0.105, fz + 0.01, W * 0.26, 0.032, 0.004, led); knob(-W * 0.02, y0 + H - 0.09, fz + 0.016, 0.032, 0.02, chrome); // display, dial
    knob(0, dy, fz + 0.012, r * 1.16, 0.024, dark); knob(0, dy, fz + 0.02, r * 0.98, 0.02, M(0x9aa8b8, { r: 0.12, m: 0.5 }));
    bx(r * 1.02, dy - 0.05, fz + 0.026, 0.02, 0.1, 0.016, chrome); bx(-W * 0.3, y0 + 0.03, fz + 0.003, W * 0.22, 0.05, 0.006, M(tone(color, 0.8), { r: 0.6 })); // handle, heat exchanger flap
    const drum = new T.Group(); drum.position.set(0, dy, fz + 0.031); g.add(drum); out.drum = drum;
    for (const [k, c] of [[0.6, 0xf8fafc], [2.7, 0x7dd3fc], [4.8, 0xfda4af]]) { const m = bx(0, 0, 0, r * 0.62, r * 0.34, 0.004, M(c, { r: 0.9 }), drum); m.position.set(Math.cos(k) * r * 0.42, Math.sin(k) * r * 0.42, 0); m.rotation.z = k; }
  } else if (f.type === 'oven') {
    const built = f.style === 'built-in', pan = 0.11, foot = built ? 0 : 0.16, win = lit(0x14181f, 0xff7a1a, 1.25, { r: 0.1 }), clock = lit(0x1e293b, 0x5eead4, 1.4);
    if (!built) bx(0, y0, -0.03, W - 0.02, 0.05, D - 0.08, plinth);
    bx(0, y0 + (built ? 0 : 0.05), -0.01, W, H - (built ? 0 : 0.05), D - 0.02, M(tone(color, 0.85), { r: 0.45, m: 0.3 }));
    bx(0, y0 + H - pan, fz + 0.002, W - 0.006, pan - 0.004, 0.028, built ? dark : body); bx(0, y0 + H - pan * 0.72, fz + 0.017, W * 0.18, 0.03, 0.004, clock);
    for (const u of built ? [-0.36, 0.36] : [-0.4, -0.27, 0.27, 0.4]) knob(W * u, y0 + H - pan / 2, fz + 0.028, 0.021, 0.026, chrome);
    const dh = H - pan - foot - 0.012, db = y0 + foot;
    bx(0, db, fz + 0.002, W - 0.008, dh, 0.028, body); bx(0, db + dh * 0.14, fz + 0.017, W * 0.78, dh * 0.58, 0.005, win); // door, window
    for (const k of [0.32, 0.54]) bx(0, db + dh * k, fz + 0.021, W * 0.72, 0.005, 0.002, M(0x64748b, { r: 0.4, m: 0.6 })); // the racks behind it
    bar(0, db + dh * 0.87, fz + 0.016, W * 0.8, false);
    if (!built) { bx(0, y0 + 0.055, fz + 0.002, W - 0.008, foot - 0.062, 0.028, body); hob(y0 + H, W, D, f.hob === 'gas'); }
    out.light = { x: 0, y: 0.012, z: fz + 0.28, r: 0.45, color: 0xff8a3d };
  } else if (f.type === 'cooktop') {
    const t = hob(y0, W, D, f.hob === 'gas', steel ? null : color);
    if (f.hob === 'gas') for (let i = 0; i < 4; i++) cy(W * (-0.15 + i * 0.1), t, fz - 0.035, 0.013, 0.02, chrome); else bx(0, t, fz - 0.03, W * 0.22, 0.0015, 0.018, M(0x475569, { r: 0.4 }));
  } else if (f.type === 'hood') {
    const strip = lit(0xe5e7eb, 0xffdf9e, 1.5), top = Math.max(y0 + 0.16, wallH), slim = f.style === 'slim';
    bx(0, y0, 0, W, 0.012, D, dark); bx(0, y0 + 0.012, 0, W, 0.045, D, body); bx(0, y0 + 0.004, fz + 0.002, W * 0.8, 0.016, 0.006, strip);
    for (let i = 0; i < 3; i++) knob(W * (0.3 + i * 0.06), y0 + 0.036, fz + 0.003, 0.008, 0.006, dark);
    if (slim) bx(0, y0 + 0.057, -D * 0.14, W, 0.1, D * 0.72, body);
    else { // a canopy that narrows up to its chimney, which goes to the top of the wall
      const cw = Math.min(0.28, W * 0.45), cd = Math.min(0.26, D * 0.5), k = Math.SQRT1_2, ch = Math.min(0.22, (top - y0 - 0.057) * 0.5), back = -D / 2 + cd / 2;
      const geo = new T.CylinderGeometry(k, k, ch, 4, 1).toNonIndexed(); geo.rotateY(Math.PI / 4);
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const up = p.getY(i) > 0; p.setX(i, p.getX(i) * (up ? cw : W)); p.setZ(i, p.getZ(i) * (up ? cd : D) + (up ? back : 0)); }
      geo.computeVertexNormals(); put(geo, body, 0, y0 + 0.057 + ch / 2, 0);
      bx(0, y0 + 0.057 + ch, back, cw, Math.max(0.04, top - y0 - 0.057 - ch), cd, body);
    }
    const over = num(f.over, 0); // what is under it catches its light, and the steam goes up from there
    out.light = { x: 0, y: over + 0.022, z: 0.05, r: Math.min(W, D) * 0.7, color: 0xffdf9e }; out.steam = { x: 0, y: over + 0.03, z: fz * 0.3, rise: Math.max(0.1, y0 - over - 0.05), size: 0.32 };
  } else if (f.type === 'airfryer') {
    const r = Math.min(W, D) / 2, sx = W / 2 / r, sz = D / 2 / r, eye = lit(0x1e293b, 0xff9b3d, 1.6), shell = M(color, { r: 0.35, m: 0.15 });
    const c = cy(0, y0 + 0.01, 0, r * 0.94, H * 0.76, shell, r); c.scale.set(sx, 1, sz * 0.94);
    const cap = put(new T.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, y0 + 0.01 + H * 0.76, 0); cap.scale.set(sx, (H * 0.22) / r, sz * 0.94);
    const z = fz * 0.94; // the drawer, its handle, and the display above it
    bx(0, y0 + H * 0.1, z - 0.03, W * 0.72, H * 0.42, 0.06, M(tone(color, 1.12), { r: 0.4, m: 0.1 })); bx(0, y0 + H * 0.24, z + 0.03, W * 0.16, H * 0.14, 0.07, chrome); bx(0, y0 + H * 0.6, z - 0.024, W * 0.46, H * 0.13, 0.062, eye);
    out.light = { x: 0, y: y0 + 0.012, z: z + 0.08, r: 0.18, color: 0xff9b3d };
  } else if (f.type === 'coffee') {
    const eye = lit(0x1e293b, 0x34d399, 1.6), shell = M(color, steel ? { r: 0.3, m: 0.35 } : { r: 0.35, m: 0.15 }), cream = M(0xfaf7f2, { r: 0.4 });
    bx(0, y0, 0, W, H * 0.12, D, shell); bx(0, y0 + H * 0.12, fz * 0.38, W * 0.82, 0.006, D * 0.5, dark); // base, drip tray
    bx(0, y0 + H * 0.12, -D * 0.27, W, H * 0.6, D * 0.46, shell); bx(0, y0 + H * 0.68, 0, W, H * 0.32, D * 0.94, shell); // back, head
    bx(-W * 0.24, y0 + H * 0.8, D * 0.47 + 0.001, W * 0.28, H * 0.09, 0.005, eye);
    if (f.style === 'drip') { // a filter machine and its jug
      const jr = Math.min(W, D) * 0.27; cy(0, y0 + H * 0.145, D * 0.17, jr, H * 0.24, M(0x3b2314, { r: 0.2 })); cy(0, y0 + H * 0.14, D * 0.17, jr * 1.06, H * 0.4, M(0xcfe8ff, { r: 0.05, m: 0.1, op: 0.3 }), jr * 0.86); cy(0, y0 + H * 0.54, D * 0.17, jr * 0.88, 0.012, dark);
      bx(jr * 1.25, y0 + H * 0.2, D * 0.17, 0.014, H * 0.28, 0.02, dark); knob(W * 0.2, y0 + H * 0.84, D * 0.47 + 0.006, 0.02, 0.014, chrome);
    } else { // an espresso machine: gauge, portafilter, steam wand, cups
      knob(W * 0.06, y0 + H * 0.85, D * 0.47 + 0.004, 0.024, 0.01, cream); knob(W * 0.32, y0 + H * 0.85, D * 0.47 + 0.01, 0.02, 0.022, dark);
      cy(-W * 0.05, y0 + H * 0.58, D * 0.2, 0.034, H * 0.11, chrome); bx(-W * 0.05, y0 + H * 0.6, D * 0.2 + 0.09, 0.022, 0.022, 0.13, dark);
      const wand = cy(W * 0.38, y0 + H * 0.3, D * 0.3, 0.006, H * 0.4, chrome); wand.rotation.x = -0.18;
      cy(-W * 0.05, y0 + H * 0.14, D * 0.2, 0.024, 0.055, cream, 0.034); for (const s of [-1, 1]) cy(s * W * 0.2, y0 + H, -D * 0.12, 0.024, 0.045, cream, 0.034);
    }
    out.light = { x: 0, y: y0 + H * 0.12 + 0.012, z: fz * 0.4, r: 0.16, color: 0xffc27a }; out.steam = { x: 0, y: y0 + H * 0.35, z: fz * 0.7, rise: 0.4, size: 0.3 };
  } else if (f.type === 'kettle') {
    const r = Math.min(W, D) * 0.42, ring = lit(0x334155, 0x38bdf8, 1.8), shell = M(color, steel ? { r: 0.25, m: 0.5 } : { r: 0.35, m: 0.15 }), h = H * 0.74;
    cy(0, y0, 0, r * 1.12, 0.018, dark); cy(0, y0 + 0.018, 0, r * 1.03, 0.012, ring); cy(0, y0 + 0.03, 0, r, h, shell, r * 0.74); // base, lit ring, body
    cy(0, y0 + 0.03 + h, 0, r * 0.74, 0.012, dark); put(new T.SphereGeometry(0.014, 14, 10), dark, 0, y0 + h + 0.054, 0);
    const spout = cy(r * 0.86, y0 + h * 0.74, 0, 0.012, 0.075, shell, 0.022); spout.rotation.z = -0.7;
    const hd = put(new T.TorusGeometry(h * 0.36, 0.011, 8, 20, Math.PI), dark, -r * 0.8, y0 + 0.03 + h * 0.52, 0); hd.rotation.z = Math.PI / 2;
    out.light = { x: 0, y: y0 + 0.008, z: 0, r: 0.2, color: 0x38bdf8 }; out.steam = { x: r, y: y0 + H, z: 0, rise: 0.45, size: 0.34 };
  }
  return out;
}
// each type's own colour when none is picked
export const APPLIANCE_COLOR = { fridge: 0xcbd3dc, freezer: 0xf1f5f9, dishwasher: 0xcbd3dc, dryer: 0xf8fafc, oven: 0xcbd3dc, cooktop: 0x0c0f14, hood: 0xcbd3dc, airfryer: 0x2b313b, coffee: 0xc3ccd6, kettle: 0xd3dae2 };
