// Sweet Home — the phone's status bar (clock, Wi-Fi, battery) over the card. In the Home Assistant app the page reaches under it (from Home
// Assistant 2026.10 on Android, 2026.8 on iPhone), and the app draws its icons dark or white for Home Assistant's own theme: it reads
// --app-header-background-color (Android) or --app-theme-color (iPhone) from the page at each `theme-update` message. With Home Assistant's
// top bar hidden the card is what lies there, in a theme and a look of its own: it puts its color in those two (and in the page's theme-color,
// which a browser or an installed web page reads), and gives Home Assistant's back when it goes.
// `rgbOf` and `barColor` are pure (unit-tested); `barTell` and `overColor` work on Home Assistant's page.

import { parseColor, luminance } from './hatheme.js';

// a computed CSS color → [r, g, b], or null for one that lets the page show through
export const rgbOf = css => { const c = parseColor(css); return c && c[3] >= 0.9 ? c.slice(0, 3) : null; };
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

// The color to give the app for a status bar over `rgb`: that color itself, wherever both apps then pick the icons that read best on it. They take
// dark icons only on very light colors (Android from a luminance of 0.5, iPhone from a brightness of 0.875), so white ones on many a mid-tone
// that needs dark ones: those are told as plain white.
export function barColor(rgb) {
  if (!rgb) return null;
  const L = luminance(rgb), bright = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 255000;
  return L < 0.2 || (L >= 0.5 && bright > 0.875) ? hex(rgb) : '#ffffff';
}

/* ---------- Home Assistant's page ---------- */

const KEYS = ['--app-header-background-color', '--app-theme-color'];
const metaOf = () => document.querySelector('meta[name="theme-color"]');
let OWN = null; // the card that colors the status bar now: { card, color, was: Home Assistant's own values, meta: and its theme-color }

// Is the color this card gave still there (Home Assistant puts its own back when its theme changes)?
export const barKept = card => OWN?.card !== card || KEYS.every(k => document.documentElement.style.getPropertyValue(k) === OWN.color);

// Gives the page this card's color (null: gives back Home Assistant's). Returns true when the app has something new to read.
export function barTell(card, color) {
  const st = document.documentElement.style, meta = metaOf();
  if (!color) {
    if (OWN?.card !== card) return false; // another card has taken over (Refresh puts a new one in)
    for (const k of KEYS) if (st.getPropertyValue(k) === OWN.color) { if (OWN.was[k]) st.setProperty(k, OWN.was[k]); else st.removeProperty(k); }
    if (meta && OWN.meta != null && meta.getAttribute('content') === OWN.color) meta.setAttribute('content', OWN.meta);
    OWN = null; return true;
  }
  const had = OWN, now = { card, color, was: {}, meta: meta ? meta.getAttribute('content') : null };
  let news = false;
  for (const k of KEYS) {
    const cur = st.getPropertyValue(k); now.was[k] = had && cur === had.color ? had.was[k] : cur;
    if (cur !== color) { st.setProperty(k, color); news = true; }
  }
  if (meta) { if (had && now.meta === had.color) now.meta = had.meta; if (meta.getAttribute('content') !== color) meta.setAttribute('content', color); }
  OWN = now; return news;
}

// What covers the card `y` px down the screen: the color of a Home Assistant dialog that fills it, or null (nothing, or only its dimmed backdrop)
export function overColor(card, y) {
  const x = window.innerWidth / 2; let el = document.elementFromPoint(x, y);
  for (let n; el?.shadowRoot && (n = el.shadowRoot.elementFromPoint(x, y)) && n !== el;) el = n;
  let color = null;
  for (let n = el; n && n.localName !== 'home-assistant' && n !== document.body; n = n.assignedSlot || n.parentElement || n.getRootNode().host) {
    if (n === card) return null; // the card itself: nothing over it
    if (color) continue;
    const b = n.getBoundingClientRect(); if (b.top <= y && b.bottom > y) color = rgbOf(getComputedStyle(n).backgroundColor);
  }
  return color;
}
