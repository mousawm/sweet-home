// Sweet Home — the car (Car tab): the models the picture can be drawn as, the car's entities found on its device,
// the seat heaters' levels and what was used since the last charge. Pure (no DOM, no Home Assistant calls): unit-tested.

// The body styles the top-down picture is drawn in. Fractions of the car's length, from the front:
// hood = windscreen base, roof = windscreen top, roofEnd = rear glass top, rear = rear glass bottom (end of the cabin);
// bed: a pickup's open load bed; rails: roof rails
export const CAR_BODIES = {
  suv: { hood: 0.25, roof: 0.38, roofEnd: 0.83, rear: 0.91, rails: true },
  crossover: { hood: 0.26, roof: 0.39, roofEnd: 0.78, rear: 0.9 },
  hatch: { hood: 0.25, roof: 0.39, roofEnd: 0.8, rear: 0.9 },
  sedan: { hood: 0.28, roof: 0.42, roofEnd: 0.66, rear: 0.8 },
  fastback: { hood: 0.27, roof: 0.41, roofEnd: 0.68, rear: 0.86 },
  estate: { hood: 0.25, roof: 0.39, roofEnd: 0.86, rear: 0.93, rails: true },
  coupe: { hood: 0.31, roof: 0.46, roofEnd: 0.63, rear: 0.81 },
  van: { hood: 0.13, roof: 0.22, roofEnd: 0.93, rear: 0.97 },
  pickup: { hood: 0.23, roof: 0.35, roofEnd: 0.54, rear: 0.58, bed: true },
};
const KIND = { suv: 'SUV', crossover: 'Crossover', hatch: 'Hatchback', sedan: 'Sedan', fastback: 'Sedan', estate: 'Estate', coupe: 'Coupé', van: 'Van', pickup: 'Pickup' };
const POWER = { ev: 'Electric', phev: 'Plug-in hybrid', hev: 'Hybrid', ice: '' };

// [key, brand, model, body, length m, width m (without mirrors), usual colour, roof, power]
// roof: body (painted), black (contrast), pano (glass panel over the seats), glass (glass from the windscreen back)
const M = [
  ['byd_atto_3', 'BYD', 'Atto 3', 'suv', 4.455, 1.875, '#5fb3c9', 'pano'], ['byd_dolphin', 'BYD', 'Dolphin', 'hatch', 4.29, 1.77, '#d9d3c7', 'pano'],
  ['byd_seagull', 'BYD', 'Seagull', 'hatch', 3.78, 1.715, '#9fc6a5', 'body'], ['byd_seal', 'BYD', 'Seal', 'fastback', 4.8, 1.875, '#2d3e5c', 'glass'],
  ['byd_seal_u', 'BYD', 'Seal U', 'suv', 4.785, 1.89, '#40464f', 'pano'], ['byd_sealion_7', 'BYD', 'Sealion 7', 'crossover', 4.83, 1.925, '#3a4d63', 'glass'],
  ['byd_han', 'BYD', 'Han', 'sedan', 4.995, 1.91, '#7a1f2b', 'pano'], ['byd_tang', 'BYD', 'Tang', 'suv', 4.97, 1.95, '#1e2a3a', 'pano'],
  ['byd_song_plus', 'BYD', 'Song Plus', 'suv', 4.775, 1.89, '#b8bcc2', 'pano'],
  ['tesla_model_3', 'Tesla', 'Model 3', 'sedan', 4.72, 1.85, '#e8eaec', 'glass'], ['tesla_model_y', 'Tesla', 'Model Y', 'crossover', 4.75, 1.92, '#1f4fa3', 'glass'],
  ['tesla_model_s', 'Tesla', 'Model S', 'fastback', 4.97, 1.96, '#16181b', 'glass'], ['tesla_model_x', 'Tesla', 'Model X', 'suv', 5.06, 2.0, '#f0f1f2', 'glass'],
  ['tesla_cybertruck', 'Tesla', 'Cybertruck', 'pickup', 5.68, 2.03, '#b9bcc0', 'glass'],
  ['hyundai_ioniq_5', 'Hyundai', 'Ioniq 5', 'hatch', 4.635, 1.89, '#8c9496', 'pano'], ['hyundai_ioniq_6', 'Hyundai', 'Ioniq 6', 'fastback', 4.855, 1.88, '#2b2f36', 'pano'],
  ['hyundai_kona_electric', 'Hyundai', 'Kona Electric', 'suv', 4.355, 1.825, '#c9d3d6', 'black'], ['hyundai_tucson', 'Hyundai', 'Tucson', 'suv', 4.5, 1.865, '#3c4a56', 'pano', 'hev'],
  ['hyundai_elantra', 'Hyundai', 'Elantra', 'sedan', 4.71, 1.825, '#eceeef', 'body', 'ice'],
  ['kia_ev6', 'Kia', 'EV6', 'crossover', 4.68, 1.88, '#5a6b4f', 'black'], ['kia_ev9', 'Kia', 'EV9', 'suv', 5.01, 1.98, '#2f3d4d', 'pano'],
  ['kia_niro_ev', 'Kia', 'Niro EV', 'suv', 4.42, 1.825, '#5c6168', 'body'], ['kia_sportage', 'Kia', 'Sportage', 'suv', 4.515, 1.865, '#e6e7e8', 'black', 'hev'],
  ['toyota_bz4x', 'Toyota', 'bZ4X', 'suv', 4.69, 1.86, '#d4d8db', 'black'], ['toyota_rav4', 'Toyota', 'RAV4', 'suv', 4.6, 1.855, '#5d6a74', 'body', 'hev'],
  ['toyota_camry', 'Toyota', 'Camry', 'sedan', 4.885, 1.84, '#efefef', 'body', 'hev'], ['toyota_corolla', 'Toyota', 'Corolla', 'sedan', 4.63, 1.78, '#9aa1a8', 'body', 'hev'],
  ['toyota_prius', 'Toyota', 'Prius', 'fastback', 4.6, 1.78, '#c4342d', 'glass', 'hev'], ['toyota_land_cruiser', 'Toyota', 'Land Cruiser', 'suv', 4.985, 1.98, '#ededed', 'body', 'ice'],
  ['toyota_hilux', 'Toyota', 'Hilux', 'pickup', 5.325, 1.855, '#ececec', 'body', 'ice'],
  ['nissan_leaf', 'Nissan', 'Leaf', 'hatch', 4.49, 1.79, '#dfe3e6', 'body'], ['nissan_ariya', 'Nissan', 'Ariya', 'crossover', 4.595, 1.85, '#7b5c3e', 'black'],
  ['vw_id3', 'Volkswagen', 'ID.3', 'hatch', 4.26, 1.81, '#c7d0d6', 'black'], ['vw_id4', 'Volkswagen', 'ID.4', 'suv', 4.585, 1.85, '#3f6f8f', 'black'],
  ['vw_id7', 'Volkswagen', 'ID.7', 'fastback', 4.96, 1.86, '#55606a', 'pano'], ['vw_golf', 'Volkswagen', 'Golf', 'hatch', 4.28, 1.79, '#2c4b7a', 'body', 'ice'],
  ['geely_geometry_c', 'Geely', 'Geometry C', 'hatch', 4.43, 1.8, '#c8ccd0', 'black'], ['zeekr_001', 'Zeekr', '001', 'estate', 4.97, 2.0, '#3b434d', 'glass'],
  ['zeekr_x', 'Zeekr', 'X', 'crossover', 4.43, 1.836, '#9fb7c9', 'glass'], ['changan_deepal_s07', 'Deepal', 'S07', 'suv', 4.75, 1.93, '#d0d5da', 'pano'],
  ['mg_4', 'MG', 'MG4', 'hatch', 4.287, 1.836, '#e2632f', 'black'], ['mg_zs_ev', 'MG', 'ZS EV', 'suv', 4.323, 1.809, '#c1c7cc', 'pano'],
  ['xpeng_g6', 'XPeng', 'G6', 'crossover', 4.753, 1.92, '#d8dde2', 'glass'], ['xpeng_p7', 'XPeng', 'P7', 'fastback', 4.88, 1.896, '#3f5a3a', 'glass'],
  ['nio_et5', 'NIO', 'ET5', 'sedan', 4.79, 1.96, '#2a2f36', 'glass'], ['polestar_2', 'Polestar', '2', 'fastback', 4.606, 1.859, '#6e7378', 'pano'],
  ['bmw_i4', 'BMW', 'i4', 'fastback', 4.783, 1.852, '#2b4f88', 'body'], ['bmw_ix', 'BMW', 'iX', 'suv', 4.953, 1.967, '#d3d6d9', 'pano'],
  ['bmw_ix3', 'BMW', 'iX3', 'suv', 4.734, 1.891, '#4a5058', 'pano'],
  ['mercedes_eqs', 'Mercedes-Benz', 'EQS', 'fastback', 5.216, 1.926, '#1c1e22', 'pano'], ['mercedes_eqe', 'Mercedes-Benz', 'EQE', 'sedan', 4.946, 1.961, '#a8aeb4', 'pano'],
  ['mercedes_eqb', 'Mercedes-Benz', 'EQB', 'suv', 4.684, 1.834, '#e8e9ea', 'pano'],
  ['audi_q4_etron', 'Audi', 'Q4 e-tron', 'suv', 4.588, 1.865, '#5a6470', 'pano'], ['audi_q8_etron', 'Audi', 'Q8 e-tron', 'suv', 4.915, 1.937, '#2f3540', 'pano'],
  ['audi_etron_gt', 'Audi', 'e-tron GT', 'coupe', 4.989, 1.964, '#8a1d22', 'glass'], ['porsche_taycan', 'Porsche', 'Taycan', 'coupe', 4.963, 1.966, '#c9ced3', 'glass'],
  ['lucid_air', 'Lucid', 'Air', 'sedan', 4.975, 1.939, '#d9d3c4', 'glass'], ['rivian_r1s', 'Rivian', 'R1S', 'suv', 5.1, 2.08, '#3f5b43', 'glass'],
  ['rivian_r1t', 'Rivian', 'R1T', 'pickup', 5.5, 2.08, '#2f4d6b', 'glass'], ['ford_mach_e', 'Ford', 'Mustang Mach-E', 'crossover', 4.713, 1.881, '#b3262d', 'glass'],
  ['ford_f150_lightning', 'Ford', 'F-150 Lightning', 'pickup', 5.91, 2.03, '#2e3642', 'body'], ['chevrolet_bolt', 'Chevrolet', 'Bolt EV', 'hatch', 4.145, 1.765, '#3a6fb0', 'black'],
  ['renault_megane_etech', 'Renault', 'Megane E-Tech', 'hatch', 4.2, 1.86, '#2f3b4a', 'black'], ['renault_zoe', 'Renault', 'Zoe', 'hatch', 4.087, 1.787, '#7fb0d0', 'body'],
  ['skoda_enyaq', 'Škoda', 'Enyaq', 'suv', 4.649, 1.879, '#56707a', 'pano'], ['volvo_ex30', 'Volvo', 'EX30', 'suv', 4.233, 1.837, '#9fb1bc', 'black'],
  ['volvo_xc40', 'Volvo', 'XC40 Recharge', 'suv', 4.44, 1.863, '#c6cbd0', 'black'], ['lexus_rz', 'Lexus', 'RZ', 'suv', 4.805, 1.895, '#5b6e7d', 'glass'],
  ['generic_suv', '', 'SUV', 'suv', 4.6, 1.87, '#8d949b', 'body', 'ice'], ['generic_crossover', '', 'Crossover', 'crossover', 4.55, 1.85, '#8d949b', 'body', 'ice'],
  ['generic_hatch', '', 'Hatchback', 'hatch', 4.2, 1.78, '#8d949b', 'body', 'ice'], ['generic_sedan', '', 'Sedan', 'sedan', 4.75, 1.83, '#8d949b', 'body', 'ice'],
  ['generic_estate', '', 'Estate', 'estate', 4.75, 1.84, '#8d949b', 'body', 'ice'], ['generic_coupe', '', 'Coupé', 'coupe', 4.6, 1.88, '#8d949b', 'body', 'ice'],
  ['generic_van', '', 'Van', 'van', 4.95, 1.92, '#8d949b', 'body', 'ice'], ['generic_pickup', '', 'Pickup', 'pickup', 5.3, 1.86, '#8d949b', 'body', 'ice'],
];
export const CAR_MODELS = M.map(([key, brand, model, body, len, wid, color, roof, power = 'ev']) => ({ key, brand, model, body, len, wid, color, roof, power, name: brand ? `${brand} ${model}` : model }));
const BY_KEY = Object.fromEntries(CAR_MODELS.map(m => [m.key, m]));
// "Electric SUV", "Hybrid Sedan", "SUV"
export const carKind = m => (m ? [POWER[m.power] || '', KIND[m.body] || ''].filter(Boolean).join(' ') : '');
export const carModel = key => BY_KEY[key] || null;

const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');
// the catalog model a device's own words name ("BYD ATTO 3", "Tesla Model Y Long Range", "Kia EV6 GT-Line"): the longest match wins
export function guessModel(...texts) {
  const t = norm(texts.filter(Boolean).join(' ')); if (!t) return null;
  let best = null, bl = 0;
  for (const m of CAR_MODELS) {
    if (!m.brand) continue;
    const full = norm(m.brand + m.model), mod = norm(m.model);
    // the model alone must be specific enough not to match by chance ("2", "X" need the brand)
    const hit = t.includes(full) ? full.length + 10 : mod.length >= 4 && t.includes(mod) && (t.includes(norm(m.brand)) || mod.length >= 5) ? mod.length : 0;
    if (hit > bl) { best = m.key; bl = hit; }
  }
  return best;
}

/* ---------- the car's entities, found on its device ---------- */
// Each role: the domains it can be, a pattern its id / name must match, one it must not, and an optional device class.
// Read in this order (the more specific roles first); an entity goes to one role only (doors and seats excepted).
const P = { fl: '(front_?left|left_?front|fl|lf|driver_front)', fr: '(front_?right|right_?front|fr|rf|passenger_front)', rl: '(rear_?left|left_?rear|rl|lr|back_left)', rr: '(rear_?right|right_?rear|rr|back_right)' };
const w = s => new RegExp(`(^|_)${s}(_|$)`);
const TIRE = { fl: w(P.fl), fr: w(P.fr), rl: w(P.rl), rr: w(P.rr) };
const ROLES = [
  ['seat_heat_rear_left', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /heat|warm/.test(s) && /(^|_)(rear_?left|left_?rear|second_row_left|rl)(_|$)/.test(s)],
  ['seat_heat_rear_right', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /heat|warm/.test(s) && /(^|_)(rear_?right|right_?rear|second_row_right|rr)(_|$)/.test(s)],
  ['seat_heat_rear_center', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /heat|warm/.test(s) && /rear_?(center|centre|middle)/.test(s)],
  ['seat_heat_driver', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /heat|warm/.test(s) && !/vent|cool/.test(s) && /driver|front_?left|left_?front|(^|_)(fl|left)(_|$)/.test(s) && !/rear/.test(s)],
  ['seat_heat_passenger', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /heat|warm/.test(s) && !/vent|cool/.test(s) && /passenger|front_?right|right_?front|(^|_)(fr|right)(_|$)/.test(s) && !/rear/.test(s)],
  ['seat_vent_driver', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /vent|cool/.test(s) && /driver|front_?left|left_?front|(^|_)(fl|left)(_|$)/.test(s) && !/rear/.test(s)],
  ['seat_vent_passenger', ['select', 'number', 'switch', 'input_select'], /seat/, null, s => /vent|cool/.test(s) && /passenger|front_?right|right_?front|(^|_)(fr|right)(_|$)/.test(s) && !/rear/.test(s)],
  ['steering_heat', ['switch', 'select', 'number', 'input_boolean'], /steering/],
  ['battery_heat', ['switch', 'select', 'button', 'input_boolean'], /battery_?(heat|warm|precondition)|precondition(ing)?_?battery|battery_?conditioning/],
  ['defrost_rear', ['switch', 'button', 'select'], /rear.*(defrost|defog|demist|window_heat)|heated_rear|rear_window_heat/],
  ['defrost', ['switch', 'button', 'select'], /defrost|defog|demist|windscreen_heat|windshield_heat/],
  ['fresh_air', ['switch', 'select', 'input_boolean'], /fresh_?air|recirculat|air_?circulation|outside_?air/],
  ['climate', ['climate'], /./, /seat|steering/],
  ['ac', ['switch', 'input_boolean', 'button'], /climate|air_?con|hvac|(^|_)ac(_|$)|precondition|cabin_?comfort/, /seat|steering|battery|defrost/],
  ['sentry', ['switch', 'input_boolean'], /sentry|guard_?mode|surveillance|camper/, /camper/],
  ['flash', ['button'], /flash|light_?(show|blink)|blink/],
  ['horn', ['button'], /honk|horn|beep|sound/],
  ['charge_port', ['cover', 'switch', 'button', 'binary_sensor', 'lock'], /charge_?port|charger_?door|charging_?port|charge_?flap|charge_?door|charge_?lid|charging_?lid/],
  ['frunk', ['cover', 'button', 'switch', 'binary_sensor'], /frunk|front_?trunk|bonnet|(^|_)hood(_|$)/],
  ['boot', ['cover', 'button', 'switch', 'binary_sensor', 'lock'], /trunk|(^|_)boot|tailgate|liftgate|hatch|rear_?door|tail_?door/, /frunk|front_?trunk/],
  ['sunroof', ['cover', 'binary_sensor', 'sensor'], /sun_?roof|moon_?roof|roof_?(window|vent)|skylight/],
  ['windows', ['cover', 'button', 'switch'], /window|vent_?windows/, /charge|port|heat|defrost|rear_window_heat/],
  ['windows_open', ['binary_sensor'], /window/, /charge|port|heat|defrost/],
  ['lock', ['lock'], /./, /charge|port|cable|frunk|trunk|boot|glove|tailgate/],
  // charging controls: a switch that starts / stops it (or a start and a stop button), the charge limit, the current
  ['charge_switch', ['switch', 'input_boolean'], /charg(e|ing|er)(_|$)|charge_?(control|enable)|enable_?charg/, /limit|current|amp|port|cable|plug|schedul|timer|sentry|climate|heat|precondition|lock|light|door|off_?peak|solar|surplus/],
  ['charge_start', ['button'], /start_?charg|charg(e|ing)_?start|resume_?charg/],
  ['charge_stop', ['button'], /stop_?charg|charg(e|ing)_?stop|pause_?charg/],
  ['charge_limit', ['number', 'input_number', 'sensor'], /charg(e|ing)_?limit|charge_?target|target_?(soc|charge|level|battery)|max_?(charge|soc)|soc_?(limit|target|max)|charge_?level_?(limit|target|max)/, /current|amp|range|min_|minimum|departure/],
  ['charge_current', ['number', 'input_number'], /charg(e|ing|er)_?(current|amps?)|max_?(charging_?)?current|(^|_)amps?(_|$)|current_?limit/, /voltage|power/],
  // the car's health: the 12 V battery, the next service, its software
  ['battery_12v', ['sensor', 'binary_sensor'], /12_?v|aux(iliary)?_?batt|lv_?batt|low_?voltage_?batt|starter_?batt|lead_?acid/],
  ['service', ['sensor', 'binary_sensor'], /service|maintenance|inspection|oil_?change/, /(^|_)(status|mode|key|data|connected|online|api|mobile|server)(_|$)/],
  ['software', ['update'], /./],
  // fuel (a hybrid or a petrol / diesel car): its level and the range it gives
  ['fuel_range', ['sensor'], /fuel_?range|range_?fuel|(petrol|gas(oline)?|diesel|combustion|ice)_?range|fuel_?(distance|autonomy)|remaining_?fuel_?(distance|range)/],
  ['fuel', ['sensor'], /fuel_?(level|percent|tank|remaining)|(^|_)fuel(_|$)|(petrol|gasoline|diesel)_?level|tank_?level/, /range|consumption|type|cost|price|economy|efficiency|distance|autonomy|used/],
  ['plugged', ['binary_sensor', 'sensor'], /plug(ged)?(_|$|_in|_status)|charge_?cable|charging_?cable|cable_?connected|charger_?connected|connector|charge_?connector/, /door|port_?door/, null, 'plug'],
  ['charging', ['binary_sensor', 'sensor', 'switch'], /charging|charge_?state|charging_?status|charger$|(^|_)charge(_|$)/, /time|power|rate|energy|limit|current|voltage|cable|plug|port|connect|amp|added|speed|range|cost|session|schedule|target|done|complete|remain|duration|level|kwh|distance/, null, 'battery_charging'],
  ['power', ['sensor'], /charg(er|ing|e)_?power|charge_?rate|charging_?rate|power/, /battery_power|12v|consumption/, null, 'power'],
  ['time', ['sensor'], /time_?to_?(full|charge)|charge_?time|charging_?time|remaining_?charg|time_?charge_?complete|full_?charge|charge_?remaining|time_?left|charge_?complete_?time|charging_?end/],
  ['battery', ['sensor'], /battery_?level|state_?of_?charge|(^|_)soc(_|$)|battery(_|$)|charge_?level|battery_?percent|elec_?percent/, /12v|aux|voltage|temp|capacity|health|range|heat|key|phone|tpms|tire|tyre|lock|power|energy|kwh|current/, null, 'battery'],
  ['range', ['sensor'], /range|autonomy|remaining_?(distance|mileage)|ev_?distance|endurance/, /limit|target|ideal|charge_?range_?added|added|full|fuel|petrol|gasoline|diesel|combustion/],
  ['odometer', ['sensor'], /odometer|mileage|total_?(distance|mileage|km)|odo(_|$)/, /trip|since|remaining/],
  // (a temperature sensor needs its name to say which: the device class alone only ranks)
  ['inside_temp', ['sensor'], /inside|cabin|interior|in_?car|indoor|inner|internal/, /target|set/, s => /inside|cabin|interior|in_?car|indoor|inner|internal/.test(s), 'temperature'],
  ['outside_temp', ['sensor'], /outside|exterior|ambient|outdoor|external|outer/, /target|set/, s => /outside|exterior|ambient|outdoor|external|outer/.test(s), 'temperature'],
  ['pm25', ['sensor'], /pm2_?5|pm25|air_?quality|pm_?2_?5/, /pm10|pm1(_|$)/],
  ['power_state', ['binary_sensor', 'sensor'], /ignition|car_?on|vehicle_?on|engine_?(on|state|status)|power_?(state|status|mode)|(^|_)is_?on|shift_?state|gear|vehicle_?state|car_?state|driving|ready/, /charg|sentry|climate|plug|door|window|lock|boot|trunk/],
  ['location', ['device_tracker'], /./, /route|destination|phone|key/],
  ['status', ['sensor', 'binary_sensor', 'select'], /status|state|parking|parked|vehicle_?mode/, /charg|lock|door|window|tire|tyre|boot|trunk|plug|climate|seat|battery|sentry|connect|online|update|firmware|software/],
];
// ents: [{ id, text (id + names, any case), dc (device class) }] of one device → { role: entity_id } (+ doors / tires as lists / maps)
export function carFind(ents) {
  const key = e => `${e.id.split('.')[1]}_${e.text || ''}`.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_');
  const list = ents.map(e => ({ ...e, d: e.id.split('.')[0], k: key(e) })), used = new Set(), out = {};
  // tire pressures (by corner) and doors (all of them) first
  out.tires = {};
  for (const e of list) {
    if (e.d !== 'sensor' || !(e.dc === 'pressure' || /tire|tyre|tpms|wheel_?pressure/.test(e.k)) || /target|recommended|warning|alert|low|status/.test(e.k)) continue;
    for (const [c, re] of Object.entries(TIRE)) if (!out.tires[c] && re.test(e.k)) { out.tires[c] = e.id; used.add(e.id); break; }
  }
  out.doors = list.filter(e => e.d === 'binary_sensor' && (e.dc === 'door' || /(^|_)doors?(_|$)/.test(e.k)) && !/charge|port|charger|garage|trunk|boot|frunk|tailgate|hood/.test(e.k)).map(e => e.id);
  out.doors.forEach(id => used.add(id));
  for (const [role, doms, re, not, extra, dc] of ROLES) {
    const cand = list.filter(e => !used.has(e.id) && doms.includes(e.d) && (re.test(e.k) || (dc && e.dc === dc)) && !(not && not.test(e.k)) && (!extra || extra(e.k)));
    if (!cand.length) continue;
    // a match by device class first (a battery sensor of class battery …), then by name; the domain order breaks ties
    cand.sort((a, b) => (dc ? (b.dc === dc) - (a.dc === dc) : 0) || doms.indexOf(a.d) - doms.indexOf(b.d));
    out[role] = cand[0].id; used.add(cand[0].id);
  }
  if (!Object.keys(out.tires).length) delete out.tires;
  if (!out.doors.length) delete out.doors;
  return out;
}

/* ---------- seats, steering wheel: levels a tap steps through ---------- */
const LEVEL_WORDS = [/^(off|0|none|false|disabled?)$/, /^(low|1|on|level_?1|min)$/, /^(medium|mid|2|level_?2)$/, /^(high|3|max|level_?3)$/];
// an entity's level: { level, max } (max 0: not readable). select: its option's place; number: the step it is on; on/off: 0 or 1
export function seatLevel(st) {
  if (!st) return { level: 0, max: 0 };
  const d = st.entity_id?.split('.')[0], s = String(st.state).toLowerCase(), a = st.attributes || {};
  if (d === 'select' || d === 'input_select') {
    const o = (a.options || []).map(x => String(x).toLowerCase()), i = o.indexOf(s);
    if (i >= 0) { const off = o.findIndex(x => LEVEL_WORDS[0].test(x)); return off > 0 ? { level: o.slice(off).indexOf(s) < 0 ? 0 : o.slice(off).indexOf(s), max: o.length - off - 1 } : { level: i, max: o.length - 1 }; }
    return { level: 0, max: Math.max(1, o.length - 1) };
  }
  if (d === 'number' || d === 'input_number') {
    const v = Number(st.state), lo = Number(a.min ?? 0), hi = Number(a.max ?? 3), step = Number(a.step || 1) || 1;
    return { level: isFinite(v) ? Math.round((v - lo) / step) : 0, max: Math.max(1, Math.round((hi - lo) / step)) };
  }
  if (d === 'sensor') { const i = LEVEL_WORDS.findIndex(re => re.test(s)); return { level: Math.max(0, i), max: 3 }; }
  return { level: s === 'on' || s === 'heat' || s === 'true' ? 1 : 0, max: 1 };
}
// the call that steps it on (off → low → … → high → off): [domain, service, data]
export function seatStep(st) {
  const d = st.entity_id.split('.')[0], a = st.attributes || {};
  if (d === 'select' || d === 'input_select') {
    const o = a.options || [], i = o.map(x => String(x).toLowerCase()).indexOf(String(st.state).toLowerCase());
    return [d, 'select_option', { option: o[(i + 1) % Math.max(1, o.length)] }];
  }
  if (d === 'number' || d === 'input_number') {
    const v = Number(st.state), lo = Number(a.min ?? 0), hi = Number(a.max ?? 3), step = Number(a.step || 1) || 1;
    return [d, 'set_value', { value: !isFinite(v) || v + step > hi + 1e-9 ? lo : Math.round((v + step) * 1000) / 1000 }];
  }
  if (d === 'button' || d === 'input_button') return [d, 'press', {}];
  if (d === 'climate') return ['climate', st.state === 'off' ? 'turn_on' : 'turn_off', {}];
  return ['homeassistant', 'toggle', {}];
}
// the word for a level: Off / On, Off / Low / High, Off / Low / Medium / High, else the number
export const levelWord = (level, max) => (level <= 0 ? 'Off' : max <= 1 ? 'On' : max === 2 ? ['Low', 'High'][level - 1] || 'High' : max === 3 ? ['Low', 'Medium', 'High'][level - 1] || 'High' : String(level));

/* ---------- since the last charge ---------- */
// the value a series had at time t: [[ms, value]] oldest first
export const valueAt = (pts, t) => { let v = null; for (const [x, y] of pts || []) { if (x > t) break; v = y; } return v ?? (pts?.length ? pts[0][1] : null); };
// When the last charge ended, and what was used since: charging (on / off), battery (%) and odometer series, oldest first.
// With no charging series, the end of the last charge is the battery's last peak after a rise of 2 points or more.
// capacity (kWh, optional) turns % into kWh and kWh / 100 km. null: not enough history.
export function sinceCharge({ charging = [], battery = [], odo = [], now = Date.now(), capacity = null } = {}) {
  if (!battery.length) return null;
  const batNow = battery[battery.length - 1][1], odoNow = odo.length ? odo[odo.length - 1][1] : null;
  let end = null;
  if (charging.length) {
    if (charging[charging.length - 1][1]) { // charging now: since it started
      let i = charging.length - 1; while (i > 0 && charging[i - 1][1]) i--;
      const start = charging[i][0], b0 = valueAt(battery, start);
      return { charging: true, at: start, added: b0 != null ? Math.max(0, batNow - b0) : null, level: batNow };
    }
    for (let i = charging.length - 1; i > 0; i--) if (charging[i - 1][1] && !charging[i][1]) { end = charging[i][0]; break; }
  }
  if (end == null) { // from the battery alone: walk back while it was higher (being used), then check that it had risen to there
    let i = battery.length - 1;
    while (i > 0 && battery[i - 1][1] >= battery[i][1] - 0.5) i--;
    const peak = i; let lo = battery[peak][1];
    for (let j = peak - 1; j >= 0 && battery[j][1] <= battery[j + 1][1] + 0.5; j--) lo = Math.min(lo, battery[j][1]);
    if (battery[peak][1] - lo < 2 || peak === battery.length - 1 && batNow - lo < 2) return null;
    end = battery[peak][0];
  }
  // the level it was charged to: the highest reading around the end (a sensor can lag behind the charger)
  const near = battery.filter(([t]) => Math.abs(t - end) <= 30 * 60e3).map(p => p[1]);
  const level = near.length ? Math.max(...near) : valueAt(battery, end);
  const used = Math.max(0, level - batNow), o0 = odo.length ? valueAt(odo, end) : null;
  const driven = o0 != null && odoNow != null ? Math.max(0, odoNow - o0) : null;
  const kwh = capacity ? used / 100 * capacity : null;
  return {
    charging: false, at: end, level, now: batNow, used, driven, kwh,
    per100: kwh != null && driven > 5 ? kwh / driven * 100 : null, // kWh per 100 km
    perFull: driven > 5 && used >= 3 ? driven / used * 100 : null, // the distance a full battery goes at this rate
  };
}
