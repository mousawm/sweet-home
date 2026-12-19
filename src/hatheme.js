// Sweet Home — the "Home Assistant" theme (`theme: home-assistant`): the card takes its colours from whatever Home Assistant
// theme is in use (the default one, a HACS theme, a seasonal or spooky one…). Pure: the card reads the theme's values
// (haVars → its computed style) and this turns them into the card's own variables; haThemeCss repaints the stylesheet's
// fixed colours and drop shadows with the theme's, cardModCss brings a card-mod theme's ha-card rules to the card's own cards.
// Unit-tested in test/model.test.mjs.

export const HA_THEME = 'home-assistant';

// the Home Assistant theme variables read, by role (the first one set wins)
export const HA_COLORS = {
  primary: ['--primary-color'],
  text: ['--primary-text-color'],
  text2: ['--secondary-text-color'],
  bg: ['--primary-background-color', '--lovelace-background-color'],
  card: ['--ha-card-background', '--card-background-color'],
  divider: ['--divider-color'],
  // the status colours: the theme's own names for them first, then its plain colours, then its state colours
  red: ['--error-color', '--red-color', '--state-alarm_control_panel-triggered-color'],
  amber: ['--warning-color', '--amber-color', '--yellow-color', '--orange-color', '--state-light-active-color'],
  green: ['--success-color', '--green-color', '--light-green-color', '--state-lock-locked-color'],
  blue: ['--info-color', '--blue-color', '--light-blue-color', '--state-climate-cool-color'],
  // more of the theme's colours, for the tabs' signals (each must stand apart from the accent: see SIGNALS)
  cool: ['--state-climate-cool-color'], cyan: ['--cyan-color'], teal2: ['--teal-color'], indigo: ['--indigo-color'],
  lgreen: ['--light-green-color'], lime: ['--lime-color'], purple: ['--purple-color'], pink: ['--pink-color'], dpurple: ['--deep-purple-color'],
};
// A tab's signal (its icon glows: an AC running, the car charging, something playing; the Calendar's counter) in a colour of
// the theme's that is clearly not its accent, so it never looks like the selected tab: the first candidate (the theme's,
// then the card's own) whose hue is far enough from the accent's.
const SIGNALS = {
  climate: [['cool', 'cyan', 'blue', 'teal2', 'indigo', 'purple'], ['#22d3ee', '#60a5fa', '#818cf8', '#2dd4bf', '#a78bfa', '#34d399']],
  car: [['green', 'lgreen', 'lime', 'teal2'], ['#34d399', '#a3e635', '#22d3ee']],
  media: [['pink', 'purple', 'dpurple', 'indigo'], ['#f472b6', '#a78bfa', '#fb923c']],
  info: [['blue', 'cyan', 'indigo', 'purple'], ['#60a5fa', '#a78bfa', '#2dd4bf']],
};
// the theme's card shape, page and font, taken as they are (not colours): card corners, shadow, border, blur, background,
// font, and a card-mod theme's ha-card rules (the first variable set wins)
export const HA_RAW = {
  // in a panel view Home Assistant takes the frame off the card filling the page (border 0, square corners, no shadow) and keeps the
  // theme's values as --restore-card-*: the card's own cards use those, so they keep the theme's lines
  radius: ['--restore-card-border-radius', '--ha-card-border-radius'], shadow: ['--restore-card-box-shadow', '--ha-card-box-shadow'], bw: ['--restore-card-border-width', '--ha-card-border-width'], bc: ['--ha-card-border-color'],
  blur: ['--ha-card-backdrop-filter'], page: ['--lovelace-background'],
  font: ['--ha-font-family-body', '--paper-font-body1_-_font-family', '--primary-font-family'], cardmod: ['--card-mod-card', '--card-mod-card-yaml'],
};
// the variables this theme sets on the card (so they can all be cleared when another theme is picked)
export const HA_OUT = ['--sh-ha-g-climate', '--sh-ha-g-car', '--sh-ha-g-media', '--sh-ha-g-info', '--tx', '--hi', '--mu', '--line', '--ink', '--bg', '--card', '--panel', '--panel2', '--sheet', '--s1', '--s2', '--s3',
  '--teal', '--amber', '--rose', '--green', '--blue', '--violet', '--sh-ha-accent', '--sh-ha-radius', '--sh-ha-shadow', '--sh-ha-bw', '--sh-ha-bc',
  '--sh-ha-blur', '--sh-ha-page', '--sh-ha-font', '--sh-ha-tx', '--sh-ha-mu', '--sh-ha-ink', '--sh-ha-line', '--sh-ha-s', '--sh-ha-sheet'];

// a CSS colour as the browser gives it back (rgb() / rgba(), also #hex) → [r, g, b, a]; anything else → null
export function parseColor(s) {
  s = String(s ?? '').trim().toLowerCase(); if (!s) return null;
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1]; if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = i => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? Math.round(n(6) / 255 * 1000) / 1000 : 1];
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (!m) return null;
  let a = m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  if (!(a >= 0)) a = 1;
  return [m[1], m[2], m[3]].map(v => Math.max(0, Math.min(255, Math.round(+v)))).concat(Math.min(1, a));
}
// relative luminance (0 black … 1 white)
export function luminance([r, g, b]) {
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
// hue (0 … 360) and saturation (0 … 1)
export function hueSat([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0];
  const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1))];
}
// two colours a person tells apart at a glance: hues at least 40° apart (a grey accent: any coloured one)
export function apart(a, b) {
  const [ha, sa] = hueSat(a), [hb, sb] = hueSat(b); if (sa < 0.25) return false;
  if (sb < 0.15) return true;
  const dh = Math.abs(ha - hb); return Math.min(dh, 360 - dh) >= 40;
}
const hex = ([r, g, b]) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
const solid = c => c && c[3] >= 0.05; // set, and not (nearly) transparent

// colours: { role: the colour the browser computed for it ('' or transparent: not set) }; raw: { key: the raw value };
// darkMode: Home Assistant's dark mode (used only when the theme gives no background to tell from).
// → { look: 'light' | 'dark', vars: { the card's variable: value }, accent: '#rrggbb' | null }
export function haTheme(colours = {}, raw = {}, darkMode = true) {
  const c = {}; for (const k of Object.keys(HA_COLORS)) { const v = parseColor(colours[k]); if (solid(v)) c[k] = v; }
  // light or dark: from the theme's card (or page) background, else from its text, else Home Assistant's dark mode
  const base = c.card && c.card[3] >= 0.5 ? c.card : c.bg;
  const light = base ? luminance(base) > 0.4 : c.text ? luminance(c.text) < 0.3 : darkMode === false;
  const vars = {};
  if (c.text) {
    const tx = hex(c.text), ink = c.text.slice(0, 3).join(',');
    Object.assign(vars, { '--tx': tx, '--hi': tx, '--ink': ink, '--panel2': `rgba(${ink},.045)` });
    vars['--mu'] = c.text2 ? hex(c.text2) : `color-mix(in srgb,${tx} 62%,transparent)`;
    vars['--line'] = c.divider ? `rgba(${c.divider.slice(0, 3).join(',')},${c.divider[3]})` : `rgba(${ink},.1)`;
  } else if (c.text2) vars['--mu'] = hex(c.text2);
  if (c.bg) vars['--bg'] = hex(c.bg);
  const card = c.card || c.bg;
  if (card) {
    const t = card.slice(0, 3).join(',');
    Object.assign(vars, { '--card': `rgba(${t},${card[3]})`, '--panel': `rgba(${t},${card[3]})`, '--sheet': hex(card), '--s1': t, '--s2': t, '--s3': t });
  }
  // the same, under other names: the 3D view's room panel takes them back (the 3D view keeps its own colours for its labels)
  for (const k of ['tx', 'mu', 'ink', 'line', 'sheet']) if (vars[`--${k}`]) vars[`--sh-ha-${k}`] = vars[`--${k}`];
  if (vars['--s2']) vars['--sh-ha-s'] = vars['--s2'];
  const accent = c.primary ? hex(c.primary) : null;
  // the accent; the areas' own colours (--violet: Media's chips, the tabs' glows…) take it too
  if (accent) Object.assign(vars, { '--teal': accent, '--violet': accent, '--sh-ha-accent': accent });
  for (const [role, v] of [['red', '--rose'], ['amber', '--amber'], ['green', '--green'], ['blue', '--blue']]) if (c[role]) vars[v] = hex(c[role]);
  // the card shape and page as the theme gives them (empty: the card's own)
  for (const [k, v] of Object.entries({ radius: '--sh-ha-radius', shadow: '--sh-ha-shadow', bw: '--sh-ha-bw', bc: '--sh-ha-bc', blur: '--sh-ha-blur', page: '--sh-ha-page', font: '--sh-ha-font' })) {
    const s = String(raw[k] ?? '').trim(); if (s && !/[;{}<>]/.test(s)) vars[v] = s;
  }
  // the tabs' signals: apart from the accent (no accent: the card's own colours, through the CSS fallbacks)
  if (c.primary) for (const [k, [roles, own]] of Object.entries(SIGNALS)) {
    const pick = [...roles.map(r => c[r]).filter(Boolean), ...own.map(parseColor)].find(x => apart(x, c.primary));
    if (pick) vars[`--sh-ha-g-${k}`] = hex(pick);
  }
  if (vars['--sh-ha-shadow'] === 'none') vars['--sh-ha-shadow'] = '0 0 #0000'; // a shadow layer that draws nothing: it is put before other layers
  return { look: light ? 'light' : 'dark', vars, accent };
}

// The stylesheet's fixed colours, as written in src/styles.js (rgba(45,212,191,.12)…) or minified (#2dd4bf1f…), each become
// the card variable it stands for at the same strength: the teals and indigos → the accent (--teal); the ambers, reds, greens
// and blues → the status colours; the violets and pinks (the Media and other areas' own colours) → --violet, which this
// theme sets to its accent. The card's variables then hold the Home Assistant theme's colours.
const PALETTE = {
  teal: ['2dd4bf', '14b8a6', '5eead4', '0d9488', '99f6e4', '7ff0d4', '0f766e', '6366f1', '818cf8', 'a5b4fc', '6973ec', '4f46e5'],
  amber: ['fbbf24', 'f59e0b', 'fde68a', 'b45309', 'fb923c', 'f97316', 'facc15'],
  rose: ['fb7185', 'f43f5e', 'ef4444', 'e11d48', 'f87171', 'dc2626'],
  green: ['34d399', '10b981', '22c55e', '059669', '4ade80', '16a34a'],
  blue: ['60a5fa', '38bdf8', '3b82f6', '2563eb', '93c5fd', '0ea5e9'],
  violet: ['a78bfa', '8b5cf6', '7c3aed', 'c4b5fd', 'ec4899', 'f472b6', 'd946ef'],
};
const VAR_OF = {}; for (const [v, list] of Object.entries(PALETTE)) for (const h of list) VAR_OF[h] = v;
const rgbOf = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
const VAR_OF_RGB = {}; for (const h in VAR_OF) VAR_OF_RGB[rgbOf(h)] = VAR_OF[h];
const HEX_RE = new RegExp(`#(${Object.keys(VAR_OF).join('|')})([0-9a-f]{2})?(?![0-9a-f])`, 'gi');
const RGB_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/gi;
const mix = (v, a) => (a >= 1 ? `var(--${v})` : `color-mix(in srgb,var(--${v}) ${Math.round(a * 1000) / 10}%,transparent)`);
export function recolour(decls) {
  return String(decls)
    .replace(HEX_RE, (_, h, a) => mix(VAR_OF[h.toLowerCase()], a == null ? 1 : parseInt(a, 16) / 255))
    .replace(RGB_RE, (m, r, g, b, a) => { const v = VAR_OF_RGB[`${+r},${+g},${+b}`]; return v ? mix(v, a == null ? 1 : parseFloat(a)) : m; });
}
const hasPalette = s => { HEX_RE.lastIndex = 0; if (HEX_RE.test(s)) return true; for (const m of String(s).matchAll(RGB_RE)) if (VAR_OF_RGB[`${+m[1]},${+m[2]},${+m[3]}`]) return true; return false; };

// split at the commas that are not inside brackets
const splitTop = s => {
  const parts = []; let depth = 0, cur = '';
  for (const ch of s) { if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--; if (ch === ',' && !depth) { parts.push(cur); cur = ''; } else cur += ch; }
  parts.push(cur); return parts.map(p => p.trim()).filter(Boolean);
};
// one selector, put under the Home Assistant theme; another theme's rule (theme=…) is left out
const scopeSel = sel => splitTop(sel).filter(p => !/\[theme[=\]]|\(\s*\[theme|:not\(\[theme\]\)/.test(p)).map(p => {
  if (p.startsWith(':host(')) return `:host([theme=${HA_THEME}]${p.slice(6)}`;
  if (/^:host(?![\w-])/.test(p)) return `:host([theme=${HA_THEME}])${p.slice(5)}`;
  return `:host([theme=${HA_THEME}]) ${p}`;
}).join(',');

// Shadows: Home Assistant's cards have one shadow, the theme's (--ha-card-box-shadow), and nothing inside them has one.
// So a dark drop shadow (a layer in black / near-black, not inset) becomes the theme's shadow on the card-like surfaces
// (cards, the tab bar, the header chips, sheets, the room panel, toasts) and goes away elsewhere; glows, rings and inset
// lines (they show a state) stay, in the theme's colours.
const SURFACE = /(?:^|[\s>+~])\.(?:card|tabs|chip|sheet|drawer|toast)(?![\w-])[^\s>+~]*$/;
const darkLayer = l => {
  if (/\binset\b/.test(l)) return false;
  const h = l.match(/#([0-9a-f]{3,8})(?![0-9a-f])/i), r = l.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  const c = h ? parseColor('#' + h[1]) : r ? [+r[1], +r[2], +r[3]] : null;
  return !!c && luminance(c) < 0.03;
};
export function shadowFor(sel, value) {
  const layers = splitTop(value); if (!layers.some(darkLayer)) return null; // no drop shadow: as it is
  const keep = layers.filter(l => !darkLayer(l)).map(recolour);
  const surface = splitTop(sel).some(p => SURFACE.test(p));
  return [...(surface ? ['var(--sh-ha-shadow,0 0 #0000)'] : []), ...keep].join(',') || 'none';
}

// The stylesheet again under :host([theme=home-assistant]), only the declarations that change: fixed colours in the theme's
// (above), drop shadows as the theme has them. More specific than the originals, so they win; #hacss comes before the
// stylesheet, so the stylesheet's own home-assistant rules win over these. The palette's own variables (--teal:#2dd4bf…) are
// left as they are. @media / @supports blocks are kept; @keyframes are left.
const OWN = /^--(teal|amber|rose|green|blue|violet)\s*:/;
export function haThemeCss(css) {
  css = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = s => {
    let out = '', i = 0;
    while (i < s.length) {
      const open = s.indexOf('{', i); if (open < 0) break;
      const head = s.slice(i, open).trim();
      let depth = 1, j = open + 1; for (; j < s.length && depth; j++) { if (s[j] === '{') depth++; else if (s[j] === '}') depth--; }
      const body = s.slice(open + 1, j - 1); i = j;
      if (head.startsWith('@')) {
        if (/^@(media|supports|container)/i.test(head)) { const inner = walk(body); if (inner) out += `${head}{${inner}}`; }
        continue;
      }
      if (!hasPalette(body) && !/box-shadow/i.test(body)) continue;
      const sel = scopeSel(head); if (!sel) continue;
      const decls = [];
      for (let d of body.split(/;(?![^(]*\))/)) {
        d = d.trim(); if (!d) continue;
        const m = d.match(/^(-webkit-)?box-shadow\s*:\s*([\s\S]*?)(\s*!important)?$/i);
        if (m) { const v = shadowFor(head, m[2]); if (v != null) decls.push(`${m[1] || ''}box-shadow:${v}${m[3] || ''}`); else if (hasPalette(d)) decls.push(recolour(d)); continue; }
        if (hasPalette(d) && !OWN.test(d)) decls.push(recolour(d));
      }
      if (decls.length) out += `${sel}{${decls.join(';')}}`;
    }
    return out;
  };
  return walk(css);
}

// card-mod themes (card-mod-card: ha-card {…} in the theme, which card-mod reads as --card-mod-card): Home Assistant's cards
// take those rules, the full card's own cards don't (they are not ha-card). The ha-card rules (and the --ha-card-… variables
// set on :host or ha-card) are put on the card's own cards, under this theme. Rules for other parts of Home Assistant's cards,
// card types (ha-card.type-…), and anything with a template ({{ }} / {% %}) are left out.
const CM_VARS = { '--ha-card-background': 'background', '--ha-card-border-radius': 'border-radius', '--ha-card-box-shadow': 'box-shadow',
  '--ha-card-border-color': 'border-color', '--ha-card-border-width': 'border-width', '--ha-card-backdrop-filter': 'backdrop-filter' };
// card-mod-card-yaml: the styles under its "." key (the card itself; "$" and the other keys reach inside Home Assistant's cards)
export function cardModYaml(text) {
  const lines = String(text || '').replace(/^(['"])([\s\S]*)\1$/, '$2').split(/\r?\n/);
  const at = lines.findIndex(l => /^\s*(?:\.|"\."|'\.')\s*:\s*[|>][-+]?\s*$/.test(l)); if (at < 0) return null;
  const base = lines[at].match(/^\s*/)[0].length, body = [];
  for (const l of lines.slice(at + 1)) { if (l.trim() && l.match(/^\s*/)[0].length <= base) break; body.push(l); }
  const ind = Math.min(...body.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length)); return body.map(l => l.slice(ind)).join('\n').trim();
}
export function cardModCss(text) {
  let s = String(text || '').trim(); if (!s.includes('{') || /^\s*(?:\.|"\."|'\.')\s*:/m.test(s)) s = cardModYaml(s) || '';
  if (!s || /\{\{|\{%|<\/?style|@import/i.test(s)) return '';
  s = s.replace(/^(['"])([\s\S]*)\1$/, '$2').replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = s => {
    let out = '', i = 0;
    while (i < s.length) {
      const open = s.indexOf('{', i); if (open < 0) break;
      const head = s.slice(i, open).trim();
      let depth = 1, j = open + 1; for (; j < s.length && depth; j++) { if (s[j] === '{') depth++; else if (s[j] === '}') depth--; }
      const body = s.slice(open + 1, j - 1); i = j;
      if (head.startsWith('@')) { if (/^@(media|supports)/i.test(head)) { const inner = walk(body); if (inner) out += `${head}{${inner}}`; } continue; }
      const sels = splitTop(head).map(p => {
        if (/^:host$/.test(p)) return '';
        const m = p.match(/^ha-card((?::{1,2}[\w-]+(?:\([^)]*\))?)*)$/); return m ? `.card:not(.own)${m[1]}` : null;
      }).filter(x => x != null);
      if (!sels.length) continue;
      const decls = body.split(/;(?![^(]*\))/).map(d => d.trim()).filter(Boolean).map(d => {
        const k = d.slice(0, d.indexOf(':')).trim().toLowerCase(), v = d.slice(d.indexOf(':') + 1).trim();
        if (!v || d.indexOf(':') < 1) return null;
        if (k.startsWith('--')) return CM_VARS[k] ? `${CM_VARS[k]}:${v}${k.endsWith('backdrop-filter') ? `;-webkit-backdrop-filter:${v}` : ''}` : null;
        return /^[a-z-]+$/.test(k) ? `${k}:${v}` : null;
      }).filter(Boolean);
      if (!decls.length) continue;
      out += `${sels.map(x => `:host([theme=${HA_THEME}]) ${x || '.card:not(.own)'}`).join(',')}{${decls.join(';')}}`;
    }
    return out;
  };
  return walk(s);
}

// A panel's HTML: the fixed colours in its style="…" attributes (an icon's --c, a bar's colour…) in the theme's, as in the
// stylesheet. The Calendar panels are left as they are (each calendar keeps its own colour, to tell them apart).
export const haInline = html => String(html).replace(/style="([^"]*)"/g, (m, st) => (hasPalette(st) ? `style="${recolour(st)}"` : m));
