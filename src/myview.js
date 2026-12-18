// Sweet Home — My view's stored values, checked (pure; the card's panels/startview.js and the card editor read them),
// and what this browser keeps (devType, devGet / devSet, ownView: My view on this device only)
// a stored angle, checked: { theta, phi, zoom, x, z } (numbers; phi kept between straight down and the horizon). x and z, the
// point looked at, are left out when neither is given: the view then frames the shown floor, each floor on its own
export const angleOk = a => {
  if (!a || typeof a !== 'object' || !Number.isFinite(a.theta) || !Number.isFinite(a.phi)) return null;
  const n = (v, d) => (Number.isFinite(v) ? v : d);
  const o = { theta: a.theta, phi: Math.min(1.32, Math.max(0.12, a.phi)), zoom: Math.min(4, Math.max(0.2, n(a.zoom, 1))) };
  if (Number.isFinite(a.x) || Number.isFinite(a.z)) { o.x = n(a.x, 0); o.z = n(a.z, 0); }
  return o;
};
// the floor plan's own turn, zoom and centre: { theta, zoom, x, z } (the zoom against the plan fitted to the window)
export const planOk = a => {
  if (!a || typeof a !== 'object' || !Number.isFinite(a.theta)) return null;
  const n = (v, d) => (Number.isFinite(v) ? v : d);
  return { theta: a.theta, zoom: Math.min(4, Math.max(0.2, n(a.zoom, 1))), x: n(a.x, 0), z: n(a.z, 0) };
};
// a saved view, checked: { view: 'top' | '3d', floor?: number, angle?: {…}, plan?: {…} } (angle in 3D, plan from above), or null
export const myViewOk = m => {
  if (!m || typeof m !== 'object' || (m.view !== 'top' && m.view !== '3d')) return null;
  const o = { view: m.view };
  if (m.floor != null && m.floor !== '' && Number.isFinite(Number(m.floor))) o.floor = Number(m.floor);
  const a = m.view === '3d' ? angleOk(m.angle) : null; if (a) o.angle = a;
  const pl = m.view === 'top' ? planOk(m.plan) : null; if (pl) o.plan = pl;
  return o;
};

// the kind of device the card runs on: a phone or tablet (touch first; a tablet has a screen side of 600 px or more) or a PC
export const devType = () => {
  if (!(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) return 'pc';
  return Math.min(screen.width || 0, screen.height || 0) >= 600 ? 'tablet' : 'phone';
};
// a default kept by this browser only (long press on a floor or view button): sweet-home:<dashboard>:<kind>
export const devKey = k => `sweet-home:${location.pathname.split('/')[1] || 'lovelace'}:${k}`;
export const devGet = k => { try { return localStorage.getItem(devKey(k)); } catch (e) { return null; } };
export const devSet = (k, v) => { try { if (v == null) localStorage.removeItem(devKey(k)); else localStorage.setItem(devKey(k), String(v)); } catch (e) { /* storage off */ } };
// My view on this device only (📷 → Save what I see → Only this …), checked, or null: what this browser keeps, else the copy
// kept in Home Assistant (userView: after the browser's cache or site data was cleared); what the betas kept (a start view,
// floor or 3D angle on its own) reads as one too. Read by the card (panels/startview.js) and the editor.
export const OWN_KEYS = ['myview', 'angle', 'view', 'floor'];
export const ownView = () => {
  let own = null; try { own = myViewOk(JSON.parse(devGet('myview') || 'null')); } catch (e) { /* bad value: ignored */ }
  if (own) return own;
  let a = null; try { a = angleOk(JSON.parse(devGet('angle') || 'null')); } catch (e) { /* ignored */ }
  const v = devGet('view'), f = devGet('floor');
  if (!a && v !== 'top' && v !== '3d' && (f == null || f === '')) return userView();
  return myViewOk({ view: a ? '3d' : v === 'top' ? 'top' : '3d', floor: f, angle: a });
};
export const forgetOwn = () => { for (const k of OWN_KEYS) devSet(k, null); };

// The same view kept in Home Assistant too, in the signed-in person's own user data (on the server, so clearing the browser's
// cache doesn't lose it): { <dashboard>: { pc | tablet | phone: view } }. One copy for the card and its editor (two bundles).
export const USER_KEY = 'sweet_home_my_view';
const UV = () => (globalThis.__sweetHomeMyView ||= { all: null });
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const dash = () => location.pathname.split('/')[1] || 'lovelace';
export const userView = () => { try { return myViewOk(UV().all?.[dash()]?.[devType()]); } catch (e) { return null; } };
// the stored value with one dashboard's view for one kind of device set (null: forgotten); pure
export const withUserView = (all, d, kind, m) => {
  const o = { ...obj(all) }, e = { ...obj(o[d]) };
  if (m) e[kind] = m; else delete e[kind];
  if (Object.keys(e).length) o[d] = e; else delete o[d];
  return o;
};
// read once per person (the card, when Home Assistant connects); true when it worked (older Home Assistant: no user data)
export const loadUserViews = async hass => {
  try { const r = await hass.callWS({ type: 'frontend/get_user_data', key: USER_KEY }); UV().all = obj(r?.value); return true; }
  catch (e) { return false; }
};
// this device kind's view saved (null: forgotten): shown at once, then stored on top of what Home Assistant has now (another
// device may have saved since)
export const saveUserView = async (hass, m) => {
  const d = dash(), kind = devType();
  UV().all = withUserView(UV().all, d, kind, m);
  if (!hass?.callWS) return false;
  try {
    const r = await hass.callWS({ type: 'frontend/get_user_data', key: USER_KEY }), next = withUserView(r?.value, d, kind, m);
    await hass.callWS({ type: 'frontend/set_user_data', key: USER_KEY, value: next }); UV().all = next; return true;
  } catch (e) { return false; }
};
