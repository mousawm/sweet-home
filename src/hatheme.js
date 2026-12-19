// Sweet Home — the "Home Assistant" theme (`theme: home-assistant`): the card takes its colours from whatever Home Assistant
// theme is in use (the default one, a HACS theme, a seasonal or spooky one…). Pure: the card reads the theme's values
// (haVars → its computed style) and this turns them into the card's own variables; haAccentCss repaints the stylesheet's
// fixed teal / indigo accents with the theme's. Unit-tested in test/model.test.mjs.

export const HA_THEME = 'home-assistant';

// the Home Assistant theme variables read, by role (the first one set wins)
export const HA_COLORS = {
  primary: ['--primary-color'],
  text: ['--primary-text-color'],
  text2: ['--secondary-text-color'],
  bg: ['--primary-background-color', '--lovelace-background-color'],
  card: ['--ha-card-background', '--card-background-color'],
  divider: ['--divider-color'],
  red: ['--error-color', '--red-color'],
  amber: ['--warning-color', '--amber-color', '--orange-color'],
  green: ['--success-color', '--green-color'],
  blue: ['--info-color', '--blue-color'],
  violet: ['--purple-color', '--deep-purple-color'],
};
// the theme's card shape and page, taken as they are (not colours): card corners, shadow, border, blur, background (the
// card keeps its own font: Home Assistant's default theme always names one, so it says nothing about the theme picked)
export const HA_RAW = {
  radius: '--ha-card-border-radius', shadow: '--ha-card-box-shadow', bw: '--ha-card-border-width', bc: '--ha-card-border-color',
  blur: '--ha-card-backdrop-filter', page: '--lovelace-background',
};
// the variables this theme sets on the card (so they can all be cleared when another theme is picked)
export const HA_OUT = ['--tx', '--hi', '--mu', '--line', '--ink', '--bg', '--card', '--panel', '--panel2', '--sheet', '--s1', '--s2', '--s3',
  '--teal', '--amber', '--rose', '--green', '--blue', '--violet', '--sh-ha-accent', '--sh-ha-radius', '--sh-ha-shadow', '--sh-ha-bw', '--sh-ha-bc',
  '--sh-ha-blur', '--sh-ha-page', '--sh-ha-tx', '--sh-ha-mu', '--sh-ha-ink', '--sh-ha-line', '--sh-ha-s', '--sh-ha-sheet'];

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
  if (accent) Object.assign(vars, { '--teal': accent, '--sh-ha-accent': accent });
  for (const [role, v] of [['red', '--rose'], ['amber', '--amber'], ['green', '--green'], ['blue', '--blue'], ['violet', '--violet']]) if (c[role]) vars[v] = hex(c[role]);
  // the card shape and page as the theme gives them (empty: the card's own)
  for (const [k, v] of Object.entries({ radius: '--sh-ha-radius', shadow: '--sh-ha-shadow', bw: '--sh-ha-bw', bc: '--sh-ha-bc', blur: '--sh-ha-blur', page: '--sh-ha-page' })) {
    const s = String(raw[k] ?? '').trim(); if (s && !/[;{}<>]/.test(s)) vars[v] = s;
  }
  return { look: light ? 'light' : 'dark', vars, accent };
}

// The stylesheet's fixed accent colours (its teal, and the indigo of the selected tab), as written in src/styles.js
// (rgba(45,212,191,.12)…) or minified (#2dd4bf1f…), become the theme's accent (var(--teal)) at the same strength.
const TEAL = ['2dd4bf', '14b8a6', '5eead4', '6366f1', '0d9488'];
const TEAL_RGB = ['45,212,191', '20,184,166', '94,234,212', '99,102,241', '13,148,136'];
const mix = a => (a >= 1 ? 'var(--teal)' : `color-mix(in srgb,var(--teal) ${Math.round(a * 1000) / 10}%,transparent)`);
export function recolour(decls) {
  return decls
    .replace(new RegExp(`#(?:${TEAL.join('|')})([0-9a-f]{2})?(?![0-9a-f])`, 'gi'), (_, a) => mix(a == null ? 1 : parseInt(a, 16) / 255))
    .replace(new RegExp(`rgba?\\(\\s*(?:${TEAL_RGB.map(t => t.replace(/,/g, '\\s*,\\s*')).join('|')})\\s*(?:,\\s*([\\d.]+)\\s*)?\\)`, 'gi'), (_, a) => mix(a == null ? 1 : parseFloat(a)));
}
// one selector, put under the Home Assistant theme; another theme's rule (theme=…) is left out
const scopeSel = sel => {
  const parts = []; let depth = 0, cur = '';
  for (const ch of sel) { if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--; if (ch === ',' && !depth) { parts.push(cur); cur = ''; } else cur += ch; }
  parts.push(cur);
  const out = parts.map(p => p.trim()).filter(p => p && !/\[theme[=\]]|\(\s*\[theme|:not\(\[theme\]\)/.test(p)).map(p => {
    if (p.startsWith(':host(')) return `:host([theme=${HA_THEME}]${p.slice(6)}`;
    if (/^:host(?![\w-])/.test(p)) return `:host([theme=${HA_THEME}])${p.slice(5)}`;
    return `:host([theme=${HA_THEME}]) ${p}`;
  });
  return out.join(',');
};
// The stylesheet's rules that use the fixed accent, again under :host([theme=home-assistant]) with only those declarations,
// in the theme's accent (more specific than the originals, so they win). Variables (--teal:#2dd4bf…) are left as they are. @media / @supports blocks are kept; @keyframes are left.
export function haAccentCss(css) {
  css = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const has = s => new RegExp(`#(?:${TEAL.join('|')})|rgba?\\(\\s*(?:${TEAL_RGB.map(t => t.replace(/,/g, '\\s*,\\s*')).join('|')})`, 'i').test(s);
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
      if (!has(body)) continue;
      const sel = scopeSel(head); if (!sel) continue;
      const decls = body.split(/;(?![^(]*\))/).filter(d => has(d) && !d.trim().startsWith('--')).map(d => recolour(d.trim())).join(';');
      if (decls) out += `${sel}{${decls}}`;
    }
    return out;
  };
  return walk(css);
}
