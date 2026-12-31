// Visual tests: the card drawn with real WebGL (software rendering, no GPU needed), checked by reading the pixels of
// screenshots. They catch what the other tests can't see: a blank 3D view, lights that don't light, a theme that
// doesn't reach the card, a room zoom that doesn't move the camera. No reference images: each check compares the
// picture with itself in another state (lights on / off, zoomed / not) or with a colour the theme sets, so small
// rendering differences between machines don't matter.
// Run with `node test/visual.mjs` after `npm run build` (part of `npm test`).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  try { const body = await readFile(join(root, path.endsWith('/') || !path ? join(path, 'index.html') : path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/html' }); res.end(body); }
  catch (e) { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/test/`;

// VISUAL_PARTS=house,plan runs only those parts (CI runs them as parallel jobs); left out, every part runs
const PARTS = ['house', 'plan', 'light', 'themes', 'ha-theme', 'lite', 'zoom'];
const want = (process.env.VISUAL_PARTS || '').split(',').map(s => s.trim()).filter(Boolean);
for (const w of want) if (!PARTS.includes(w)) { console.error(`unknown part "${w}" (parts: ${PARTS.join(', ')})`); process.exit(1); }
const part = name => !want.length || want.includes(name);
let failed = 0;
const check = (name, ok, info = '') => { if (ok) console.log('  ok  ', name); else { failed++; console.log('  FAIL', name, info); } };
// software WebGL (SwiftShader): the same picture on any machine, with or without a GPU
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(query, viewport = { width: 1100, height: 700 }) {
  const p = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(base + query + '&gl=real'); await p.waitForFunction(() => window.ready); await p.waitForFunction(() => window.card._three, null, { timeout: 30000 });
  await p.evaluate(() => card._hintDone?.());
  await p.evaluate(() => { if (card._config?.christmas === undefined) card.setConfig({ ...card._config, christmas: false }); }); // the pixel checks don't depend on the date (Christmas decorations are on in the season by default)
  await p.waitForTimeout(2500); // the camera settles
  return p;
}
// pixel numbers for a part of the page: average colour, brightness, how many distinct colours (coarse)
async function pixels(p, rect) {
  const png = (await p.screenshot({ clip: rect })).toString('base64');
  return p.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, n = d.length / 4, seen = new Set(); let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; seen.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4); }
    r /= n; g /= n; b /= n;
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), lum: Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b), colours: seen.size };
  }, png);
}
const rectOf = (p, sel) => p.evaluate(s => { const el = s.split('>>').reduce((n, q) => (n.shadowRoot || n).querySelector(q.trim()), card); const r = el.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: r.width, height: r.height }; }, sel);
const near = (a, b, tol = 12) => Math.abs(a.r - b[0]) <= tol && Math.abs(a.g - b[1]) <= tol && Math.abs(a.b - b[2]) <= tol;
// turn every light in the demo house on or off (states only: the card redraws from them)
const setLights = (p, on) => p.evaluate(async on => {
  const h = card._hass._raw || card._hass, states = { ...h.states };
  for (const id of Object.keys(states)) if (id.startsWith('light.')) states[id] = { ...states[id], state: on ? 'on' : 'off', attributes: { ...states[id].attributes, brightness: on ? 255 : undefined } };
  card.hass = { ...h, states }; await new Promise(r => setTimeout(r, 2500));
}, on);

try {
  let p;
  if (part('house')) {
  console.log('3D view (full card)');
  p = await open('?config=demo', { width: 1400, height: 1000 });
  const vp = await rectOf(p, '#viewport');
  // a slow machine (CI) can still be building the house and loading its textures: give it up to 10 s to draw
  let house = await pixels(p, vp);
  for (let i = 0; i < 20 && house.colours <= 150; i++) { await p.waitForTimeout(500); house = await pixels(p, vp); }
  check('the 3D house is drawn (the view is not blank)', house.colours > 150, JSON.stringify(house));
  await setLights(p, false); const dark = await pixels(p, vp);
  await setLights(p, true); const lit = await pixels(p, vp);
  check('lights switched on make the house brighter', lit.lum > dark.lum + 1, JSON.stringify({ dark: dark.lum, lit: lit.lum }));
  // colour lights: the rooms glow in the colour the lights report (rgb_color), and the fade to a new colour finishes
  // promptly (the view keeps drawing at full speed while a colour is still changing, not at the idle 2 fps)
  { const orig = await p.evaluate(() => JSON.stringify((card._hass._raw || card._hass).states)); // the lights as they were: put back after
    const paint = rgb => p.evaluate(async rgb => {
      const h = card._hass._raw || card._hass, states = { ...h.states };
      for (const id of Object.keys(states)) if (id.startsWith('light.')) states[id] = { ...states[id], state: 'on', attributes: { ...states[id].attributes, brightness: 255, color_mode: 'rgb', rgb_color: rgb } };
      card.hass = { ...h, states };
    }, rgb);
    const settled = () => p.evaluate(() => {
      const d = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b); let worst = 0;
      for (const R of Object.values(card._three.rooms)) {
        if (R.tint) worst = Math.max(worst, d(R.tint, R.tintT));
        if (R.strip) worst = Math.max(worst, d(R.strip.lineMat.color, R.stripCol));
        for (const L of R.cl || []) worst = Math.max(worst, d(L.col, L.colT));
        for (const S of R.strips || []) worst = Math.max(worst, d(S.lineMat.color, S.col));
        for (const S of R.pd || []) worst = Math.max(worst, d(S.bulbMat.emissive, S.col));
      }
      return worst;
    });
    await paint([255, 40, 40]); await p.waitForTimeout(2500); const red = await pixels(p, vp);
    await paint([40, 40, 255]); await p.waitForTimeout(2500); const blue = await pixels(p, vp);
    check('color lights tint the rooms in their color (red lights: redder, blue lights: bluer)', red.r - red.b > blue.r - blue.b + 4, JSON.stringify({ red, blue }));
    // only one LED strip changes colour (nothing else moves): a few frames in, its colour is still on its way, and the
    // view must be drawing at full speed (busy), not idling at 2 fps
    const midway = await p.evaluate(async () => {
      const h = card._hass._raw || card._hass, s = h.states['light.living_room'];
      card.hass = { ...h, states: { ...h.states, 'light.living_room': { ...s, attributes: { ...s.attributes, rgb_color: [40, 255, 40] } } } };
      const T3 = card._three, of = T3._frame; let n = 0; T3._frame = function (dt) { n++; return of.call(this, dt); };
      while (n < 2) await new Promise(r => setTimeout(r, 20)); T3._frame = of; return T3._busy;
    });
    const fading = await settled();
    for (let i = 0; i < 40 && await settled() > 0.01; i++) await p.waitForTimeout(250);
    const left = await settled();
    check('while a light\'s color fades to a new one, the view keeps drawing at full speed, and the fade finishes', midway === true && fading > 0.01 && left <= 0.01, JSON.stringify({ midway, fading, left }));
    // the lights back as they were (their own colours, not the last blue / green): the light pool test below measures
    // the warm light a room has, and a blue pool barely brightens the floor
    await p.evaluate(async orig => { const h = card._hass._raw || card._hass; card.hass = { ...h, states: JSON.parse(orig) }; await new Promise(r => setTimeout(r, 300)); }, orig);
    await setLights(p, true); for (let i = 0; i < 40 && await settled() > 0.01; i++) await p.waitForTimeout(250); }
  check('no page errors (3D view)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
  if (part('plan')) {
  console.log('3D view: plan, light pools, lost context');
  p = await open('?config=demo', { width: 1400, height: 1000 });
  const vp = await rectOf(p, '#viewport');
  let house = await pixels(p, vp);
  for (let i = 0; i < 20 && house.colours <= 150; i++) { await p.waitForTimeout(500); house = await pixels(p, vp); }
  await setLights(p, true); const lit = await pixels(p, vp); // the lit 3D view, compared with the plan below
  await p.evaluate(() => card._three.view('top')); await p.waitForTimeout(2500);
  // the camera may still be gliding to the plan on a slow machine (CI): put it there, so the spots measured stay put
  await p.evaluate(async () => { const t = card._three, g = t.goal; Object.assign(t.orbit, { theta: g.theta, phi: g.phi, radius: g.radius }); t.orbit.target.copy(g.target); t._dirty = true; await new Promise(r => setTimeout(r, 600)); });
  // soft light pools: seen from above, a lit room's pool adds light under the bulb, fading out toward the walls
  // (while measuring, the room's motion pulse is stilled, as it makes the floor's pixels change between the two measures,
  // and the room labels are hidden: the screenshot has them, and a label over a spot hides the floor under it)
  { const spots = await p.evaluate(() => {
      const t = card._three, R = Object.values(t.rooms).find(R => !R.cl && R.pool?.visible && R.lit > 0.9 && (R.r.level ?? 0) === t.level && !R.r.outdoor && Math.min(R.box[2] - R.box[0], R.box[3] - R.box[1]) > 2.5); if (!R) return null;
      const vpr = card.shadowRoot.querySelector('#viewport').getBoundingClientRect(), v = new t.T.Vector3();
      const at = (x, z) => { v.set(x, 0.05, z).project(t.cam); return { x: vpr.x + (v.x + 1) / 2 * vpr.width - 3, y: vpr.y + (1 - v.y) / 2 * vpr.height - 3, width: 6, height: 6 }; };
      const [x0, z0, x1, z1] = R.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      return { id: R.r.id, centre: at(cx, cz + (z1 - cz) * 0.3), edge: at(cx + (x1 - cx) * 0.9, cz + (z1 - cz) * 0.9) }; // just below the middle: the label sits on the middle
    });
    if (spots) {
      const still = on => p.evaluate(async ([id, on]) => { const t = card._three, R = t.rooms[id]; if (on) { R._mo = R.motion; R.motion = 0; } else if (R._mo != null) { R.motion = R._mo; delete R._mo; } const L = card.shadowRoot.querySelector('#labels'); if (L) L.style.visibility = on ? 'hidden' : ''; t._dirty = true; await new Promise(res => setTimeout(res, 1500)); }, [spots.id, on]);
      await still(true);
      // wait until the view has drawn a few frames with the change (an idle view draws slowly, and a CI machine is slower)
      const pool = on => p.evaluate(async ([id, on]) => {
        const T3 = card._three, of = T3._frame; let n = 0; T3._frame = function (dt) { n++; return of.call(this, dt); };
        T3.rooms[id].pool.visible = on; T3._dirty = true;
        const t0 = Date.now(); while (n < 3 && Date.now() - t0 < 5000) await new Promise(res => setTimeout(res, 50));
        T3._frame = of; await new Promise(res => setTimeout(res, 300));
      }, [spots.id, on]);
      await pool(false); const c0 = await pixels(p, spots.centre), e0 = await pixels(p, spots.edge);
      await pool(true); const c1 = await pixels(p, spots.centre), e1 = await pixels(p, spots.edge);
      await still(false);
      check('a lit room\'s light pool brightens the floor under the bulb, fading out toward the walls', c1.lum - c0.lum > 6 && c1.lum - c0.lum > (e1.lum - e0.lum) * 2, JSON.stringify({ room: spots.id, centre: [c0.lum, c1.lum], edge: [e0.lum, e1.lum] }));
    } else check('a lit room with its own pool, for the light pool check', false);
  }
  const top = await pixels(p, vp);
  check('the floor plan view looks different from the 3D view', Math.abs(top.lum - lit.lum) + Math.abs(top.colours - lit.colours) / 10 > 3, JSON.stringify({ top, lit }));
  // the WebGL context is lost (Android's WebView in the Home Assistant app drops it in the background): the view went
  // blank; the card builds it again, on the same tab
  { const old = await p.evaluate(async () => { const T3 = card._three; window.__old3 = T3; T3.renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); await new Promise(r => setTimeout(r, 300)); return T3.lost; });
    await p.waitForFunction(() => card._three && card._three !== window.__old3, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(3000);
    const back = await pixels(p, vp), renewed = await p.evaluate(() => !!card._three && card._three !== window.__old3 && !card._three.lost && card._three.lite === 1 && card._three.renderer.shadowMap.enabled === false && localStorage.getItem('sweet-home-gl-lite') === '1');
    check('a lost WebGL context: the 3D view is built again, one step lighter (no shadows), and drawn', old === true && renewed && back.colours > 150, JSON.stringify({ old, renewed, back })); }
  check('no page errors (3D view)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }

  if (part('light')) {
  console.log('full card: light look');
  p = await open('?config=demo', { width: 1400, height: 1000 });
  await p.evaluate(() => card.setConfig({ ...card._config, appearance: 'light' })); await p.waitForTimeout(1500);
  { const glance = await rectOf(p, '#glance'), vp = await rectOf(p, '#viewport'), clock = await rectOf(p, '#time');
    const page = await pixels(p, { x: 0, y: 0, width: 1400, height: 20 });
    const panel = await pixels(p, { x: glance.x + glance.width - 30, y: glance.y + 8, width: 20, height: 6 });
    const pic = await pixels(p, { x: vp.x + 20, y: vp.y + 20, width: vp.width - 40, height: vp.height - 40 });
    const time = await pixels(p, clock);
    check('light look: a light page and light panels', page.lum > 200 && panel.lum > 200, JSON.stringify({ page, panel }));
    check('light look: the 3D picture stays dark and drawn', pic.lum < 110 && pic.colours > 80, JSON.stringify(pic));
    check('light look: the clock is dark on the light page (readable)', time.lum < page.lum - 40, JSON.stringify({ time, page }));
    const on = await rectOf(p, '#modeSeg > button.on'), seg = await rectOf(p, '#modeSeg');
    const pill = await pixels(p, { x: on.x + 4, y: on.y + 3, width: 6, height: 4 }), track = await pixels(p, { x: seg.x + seg.width - 10, y: seg.y + 4, width: 4, height: 4 });
    check('light look: the selected view mode stands out on its light track', pill.lum > 240 && pill.lum - track.lum > 6 && track.lum > 200, JSON.stringify({ pill, track })); }
  await p.evaluate(() => card.setConfig({ ...card._config, appearance: 'dark' })); await p.waitForTimeout(1500);
  { const page = await pixels(p, { x: 0, y: 0, width: 1400, height: 20 }); check('dark look (the default) is unchanged: a dark page', page.lum < 60, JSON.stringify(page)); }
  check('no page errors (light look)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }

  if (part('themes')) {
  console.log('Sweet Home 3D: theme');
  for (const [name, dark, card, text] of [['light theme', false, [255, 255, 255], [33, 33, 33]], ['dark theme', true, [28, 28, 28], [225, 225, 225]]]) {
    p = await open('?config=demo&card=3d');
    await p.evaluate(([dark, cardBg, text]) => {
      const rgb = a => `rgb(${a.join(',')})`;
      document.body.style.cssText = `margin:0;padding:20px;background:${dark ? '#111' : '#c5cfdb'};--card-background-color:${rgb(cardBg)};--primary-text-color:${rgb(text)};--secondary-text-color:${dark ? '#9b9b9b' : '#727272'};--divider-color:${dark ? 'rgba(225,225,225,.12)' : '#e0e0e0'};--ha-card-border-radius:16px`;
      card.style.cssText = 'display:block;width:700px;height:520px'; card.layout = 'grid';
    }, [dark, card, text]);
    await p.waitForTimeout(1500);
    const box = await rectOf(p, '.sh-card'), stage = await rectOf(p, '.stage-top'), view = await rectOf(p, '#viewport');
    // a strip of the card's own surface, right of the title (no text, no buttons)
    const surface = await pixels(p, { x: box.x + 6, y: view.y - 8, width: 120, height: 4 });
    check(`${name}: the card's background is the theme's card color`, near(surface, card), JSON.stringify(surface));
    const title = await pixels(p, { x: stage.x + 56, y: stage.y + 6, width: 140, height: 20 });
    check(`${name}: the title is drawn in the theme's text color`, dark ? title.lum > surface.lum + 12 : title.lum < surface.lum - 12, JSON.stringify({ title, surface }));
    const pic = await pixels(p, { x: view.x + 20, y: view.y + 20, width: view.width - 40, height: view.height - 40 });
    check(`${name}: the 3D picture stays dark and drawn`, pic.lum < 110 && pic.colours > 80, JSON.stringify(pic));
    await p.evaluate(() => card._select('living_room')); await p.waitForTimeout(700);
    const dr = await rectOf(p, '#drawer');
    const pop = await pixels(p, { x: dr.x + dr.width - 30, y: dr.y + 90, width: 20, height: 10 });
    check(`${name}: the room pop-up uses the theme's card color`, near(pop, card, 16), JSON.stringify(pop));
    check(`no page errors (${name})`, !p.errors.length, p.errors.join(' | '));
    await p.close();
  }
  }

  if (part('ha-theme')) {
  console.log('Home Assistant theme (full card)');
  { // a spooky Home Assistant theme around the card: the cards in its card colour, the selected tab in its orange accent
    p = await open('?config=demo', { width: 1400, height: 1000 });
    await p.evaluate(() => {
      const s = card.parentElement.style, vars = { '--primary-color': '#ff7518', '--primary-text-color': '#f3e9d2', '--secondary-text-color': '#b8a58a',
        '--primary-background-color': '#0d0a12', '--card-background-color': '#1d1424', '--divider-color': 'rgba(255,117,24,.18)', '--ha-card-box-shadow': 'none' };
      for (const [k, v] of Object.entries(vars)) s.setProperty(k, v);
      card.setConfig({ ...card._config, theme: 'home-assistant' }); const h = card._hass._raw || card._hass; card.hass = { ...h, themes: { darkMode: true, theme: 'Spooky' } };
    });
    await p.waitForTimeout(1500);
    // the page still settling on a slow machine (CI): wait until the card stops moving, so the patch measured is inside it
    let cd = await rectOf(p, '.card');
    for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); const n = await rectOf(p, '.card'); if (JSON.stringify(n) === JSON.stringify(cd)) break; cd = n; }
    const on = await rectOf(p, '.tb.on');
    const surface = await pixels(p, { x: cd.x + cd.width - 40, y: cd.y + cd.height - 14, width: 20, height: 6 });
    check('Home Assistant theme: the cards are drawn in the theme\'s card color', near(surface, [29, 20, 36], 10), JSON.stringify(surface));
    const tab = await pixels(p, { x: on.x + 4, y: on.y + 3, width: 8, height: 4 });
    check('Home Assistant theme: the selected tab is tinted with the theme\'s orange accent', tab.r > tab.g + 15 && tab.g > tab.b, JSON.stringify(tab));
    check('no page errors (Home Assistant theme)', !p.errors.length, p.errors.join(' | '));
    await p.close();
  }
  }

  if (part('lite')) {
  console.log('light graphics steps');
  for (const step of ['1', '2']) {
    const q = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 }); q.errors = []; q.on('pageerror', e => q.errors.push(e.message));
    await q.addInitScript(s => localStorage.setItem('sweet-home-gl-lite', s), step);
    await q.goto(base + '?config=demo&gl=real'); await q.waitForFunction(() => window.ready && window.card._three, null, { timeout: 30000 }); await q.waitForTimeout(2500);
    const st = await q.evaluate(() => ({ lite: card._three.lite, aa: card._three.renderer.getContext().getContextAttributes().antialias, shadows: card._three.renderer.shadowMap.enabled }));
    const pic = await pixels(q, await rectOf(q, '#viewport'));
    const want = step === '1' ? st.lite === 1 && st.aa === true && !st.shadows : st.lite === 2 && st.aa === false && !st.shadows;
    check(`light graphics step ${step}: ${step === '1' ? 'no shadows, edges still smoothed' : 'no shadows, no edge smoothing'}, and the house is drawn`, want && pic.colours > 150 && !q.errors.length, JSON.stringify({ st, pic, errors: q.errors }));
    // Battery saver on a sharp screen: fewer pixels only where edges are smoothed, else they turn jagged
    const px = await q.evaluate(async () => { const h = card._hass; card.setConfig({ ...card._config, graphics: 'saver' }); card.hass = h; await settle(); const T = card._three; T._prMax = 2; T._resize(); return [T._st.fps, T.renderer.getPixelRatio()]; });
    check(`Battery saver, light graphics step ${step}: ${step === '1' ? 'fewer pixels' : 'the pixels stay'}`, px[0] === 30 && px[1] === (step === '1' ? 1 : 2), JSON.stringify(px));
    await q.close();
  }
  }

  if (part('zoom')) {
  console.log('Sweet Home 3D: room zoom');
  p = await open('?config=demo&card=3d');
  await p.evaluate(() => { card.style.cssText = 'display:block;height:560px'; card.layout = 'grid'; }); await p.waitForTimeout(1500);
  const view = await rectOf(p, '#viewport'), whole = await pixels(p, view);
  await p.evaluate(() => card.setConfig({ ...card._config, room: 'kitchen' })); await p.waitForTimeout(4000);
  const zoomed = await pixels(p, view);
  check('zooming on a room changes the picture (the camera moved in)', Math.abs(zoomed.lum - whole.lum) > 3 || Math.abs(zoomed.colours - whole.colours) > 40, JSON.stringify({ whole, zoomed }));
  check('no page errors (room zoom)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // a fireplace's flame lights the room in its colour (the wall and the floor by it), and stops when it is out
  p = await open('?config=demo&card=3d');
  await p.evaluate(() => { card.style.cssText = 'display:block;height:560px'; card.layout = 'grid'; });
  const lit = async (on, colour) => {
    await p.evaluate(async ([on, colour]) => {
      if (!card._config.house.rooms.some(r => r.name === 'Den')) card.setConfig({ ...card._config, christmas: 'off', house: { rooms: [{ name: 'Den', rects: [[0, 0, 4, 3]], furniture: [{ type: 'fireplace', x: 2, z: 0.3, facing: 's', entity: 'light.fire' }] }] } });
      const h = window.hassObj; card.hass = { ...h, states: { ...h.states, 'light.fire': { entity_id: 'light.fire', state: on ? 'on' : 'off', attributes: { brightness: 255, rgb_color: colour, color_mode: 'rgb', supported_color_modes: ['rgb'] }, last_changed: '', last_updated: '' } } };
    }, [on, colour]);
    // the new house is built in the background: seconds on a slow machine
    await p.waitForFunction(() => Object.values(card._three?.rooms || {}).some(R => R.r.name === 'Den'), null, { timeout: 30000 });
    await p.waitForTimeout(1500); await p.evaluate(() => { const S = card._three; for (const o of [S.goal, S.orbit]) Object.assign(o, { theta: 0.2, phi: 0.8, radius: 4.5 }); S._dirty = true; }); await p.waitForTimeout(2000); return pixels(p, await rectOf(p, '#viewport'));
  };
  const out = await lit(false, [255, 120, 20]), red = await lit(true, [255, 60, 0]), blue = await lit(true, [0, 60, 255]);
  check('a fireplace lights the room in its flame\'s color, and nothing when it is out', red.r - red.b > out.r - out.b + 6 && blue.b - blue.r > out.b - out.r + 6, JSON.stringify({ out, red, blue }));
  check('no page errors (fireplace)', !p.errors.length, p.errors.join(' | '));
  await p.close();

  // a radiator warms from white to coral as its valve opens, and an aquarium shines in its light's colour
  p = await open('?config=demo&card=3d');
  await p.evaluate(() => { card.style.cssText = 'display:block;height:560px'; card.layout = 'grid'; });
  const warm = async (valve, on) => {
    await p.evaluate(async ([valve, on]) => {
      if (!card._config.house.rooms.some(r => r.name === 'Den')) card.setConfig({ ...card._config, christmas: 'off', house: { rooms: [{ name: 'Den', rects: [[0, 0, 4, 3]], furniture: [{ type: 'radiator', x: 1.1, z: 0.15, w: 1.6, facing: 's', entity: 'sensor.valve' }, { type: 'aquarium', x: 3, z: 0.4, facing: 's', entity: 'light.tank' }] }] } });
      const h = window.hassObj, st = (entity_id, state, attributes) => ({ entity_id, state, attributes, last_changed: '', last_updated: '' }); card.hass = { ...h, states: { ...h.states, 'sensor.valve': st('sensor.valve', String(valve), { unit_of_measurement: '%' }), 'light.tank': st('light.tank', on ? 'on' : 'off', { brightness: 255, rgb_color: [0, 90, 255], color_mode: 'rgb', supported_color_modes: ['rgb'] }) } };
    }, [valve, on]);
    await p.waitForFunction(() => Object.values(card._three?.rooms || {}).some(R => R.r.name === 'Den') && card._three.gads.length === 2, null, { timeout: 30000 });
    await p.waitForTimeout(1500); await p.evaluate(() => { const S = card._three; for (const o of [S.goal, S.orbit]) Object.assign(o, { theta: 0, phi: 0.95, radius: 4.2 }); S._dirty = true; }); await p.waitForTimeout(2500);
    const v = await rectOf(p, '#viewport'), third = v.width / 3, half = i => ({ ...v, x: v.x + third * (i ? 1.55 : 0.4), width: third }); return [await pixels(p, half(0)), await pixels(p, half(1))];
  };
  const cold = await warm(0, false), hot = await warm(100, true), warmth = x => x.r - x.b;
  check('a radiator turns warm as its valve opens; an aquarium lights up blue', warmth(hot[0]) > warmth(cold[0]) + 2 && warmth(hot[1]) < warmth(cold[1]) - 2, JSON.stringify({ cold, hot }));
  check('no page errors (radiator, aquarium)', !p.errors.length, p.errors.join(' | '));
  await p.close();
  }
} finally { await browser.close(); server.close(); }

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log(want.length ? `\nvisual tests passed (${want.join(', ')})` : '\nall visual tests passed');
