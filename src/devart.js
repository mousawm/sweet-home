// Sweet Home — a device card's picture: the appliance seen from the front, drawn as SVG from what it is doing now.
// devArt(kind, { run, open, freezerOpen, lit, off, top, bottom }): `run` moves or glows it, `open` / `freezerOpen` open its doors,
// `lit` its lamp, `top` / `bottom` are the temperatures written on a fridge's doors. Its colours are in styles.js (.apart).
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const body = (x, y, w, h, r = 8, c = 'b') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const line = (d, c = 'l') => `<path class="${c}" d="${d}"/>`;
const temp = (x, y, t) => (t ? `<text x="${x}" y="${y}" text-anchor="middle">${esc(t)}</text>` : '');
const steam = (xs, y) => xs.map((x, i) => `<path class="steam s${i}" d="M${x} ${y}c-5-6 5-10 0-17"/>`).join('');
// a door: closed, or swung open on its left hinge (the lit inside shows)
const door = (x, y, w, h, open, label) => (open
  ? `${body(x, y, w, h, 5, 'in')}${line(`M${x + 7} ${y + h * 0.36}h${w - 14}M${x + 7} ${y + h * 0.68}h${w - 14}`, 'shelf')}<path class="b swing" d="M${x} ${y}l-15 6v${h - 4}l15-2z"/>${temp(x + w / 2, y + h * 0.58, label)}`
  : `${body(x, y, w, h, 5)}${line(`M${x + w - 6} ${y + h / 2 - Math.min(10, h / 4)}v${Math.min(20, h / 2)}`, 'grip')}${temp(x + w / 2 - 2, y + h / 2 + 6, label)}`);
// a front with a round door (washing machine, dryer)
const drum = (o, hot) => `${body(24, 10, 72, 100)}${line('M24 28h72')}<circle class="dot${o.run ? ' on' : ''}" cx="86" cy="19" r="3"/>${line('M32 19h22', 'grip')}
  <circle class="${o.open ? 'in' : 'glass'}" cx="60" cy="68" r="28"/><g class="drum">${hot
    ? line('M46 78c-4-8 4-12 0-20M60 80c-4-8 4-14 0-24M74 78c-4-8 4-12 0-20', 'heat')
    : '<path class="water" d="M37 72q11.5-7 23 0t23 0a23 23 0 0 1-46 0z"/><circle class="cloth" cx="52" cy="62" r="6"/><circle class="cloth" cx="69" cy="80" r="5"/>'}</g>
  <circle class="ring" cx="60" cy="68" r="28"/>${o.open ? '<ellipse class="glass swing" cx="28" cy="68" rx="8" ry="28"/>' : ''}`;

const ART = {
  fridge: o => door(32, 6, 56, 62, o.open, o.top) + door(32, 71, 56, 39, o.freezerOpen, o.bottom),
  freezer: o => door(32, 6, 56, 104, o.open || o.freezerOpen, o.top || o.bottom) + line('M60 22v12M54.8 25l10.4 6M65.2 25l-10.4 6', 'cold'),
  wine: o => `${body(32, 6, 56, 104)}${body(37, 11, 46, 94, 4, o.open ? 'in' : 'glass')}${[26, 46, 66, 86].map(y => `${line(`M39 ${y + 6}h42`, 'shelf')}${[46, 60, 74].map(x => `<circle class="wine" cx="${x}" cy="${y}" r="4.5"/>`).join('')}`).join('')}${temp(60, 60, o.top)}`,
  dishwasher: o => `${body(22, 10, 76, 100)}${line('M22 28h76')}<circle class="dot${o.run ? ' on' : ''}" cx="88" cy="19" r="3"/>${line('M30 19h22', 'grip')}${o.open
    ? `${body(28, 33, 64, 50, 4, 'in')}${line('M34 48h52M34 66h52M44 48v-9M54 48v-9M64 48v-9M74 48v-9', 'shelf')}<path class="b swing" d="M28 83h64l9 22H19z"/>`
    : `${body(30, 36, 60, 62, 6, 'glass')}${line('M42 86a10 10 0 0 1 20 0M58 86a10 10 0 0 1 20 0', 'shelf')}<g class="spray">${line('M60 58l-16-12M60 58V41M60 58l16-12', 'jet')}${line('M46 60h28', 'grip')}</g>`}`,
  washer: o => drum(o, false), dryer: o => drum(o, true), washdry: o => drum(o, false),
  oven: o => `${body(20, 10, 80, 100)}${line('M20 32h80')}${[34, 60, 86].map(x => `<circle class="knob" cx="${x}" cy="21" r="5"/>`).join('')}${o.open
    ? `${body(28, 38, 64, 40, 4, 'in')}${line('M32 58h56', 'shelf')}<path class="b swing" d="M28 78h64l9 24H19z"/>` : `${line('M32 42h56', 'grip')}${body(30, 50, 60, 48, 6, 'glass')}<g class="glow">${body(30, 50, 60, 48, 6, 'hot')}</g>${line('M34 76h52', 'shelf')}`}`,
  microwave: o => `${body(10, 28, 100, 64)}${body(17, 35, 64, 50, 5, o.open ? 'in' : 'glass')}<g class="glow">${body(17, 35, 64, 50, 5, 'hot')}</g>${line('M28 74h42', 'shelf')}${[44, 57, 70].map(y => `<circle class="knob" cx="96" cy="${y}" r="4.5"/>`).join('')}`,
  cooktop: () => `${body(10, 18, 100, 84, 10, 'glass')}<g class="glow">${[[36, 42, 13], [84, 42, 9], [36, 78, 9], [84, 78, 13]].map(([x, y, r]) => `<circle class="burn" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>${[[36, 42, 15], [84, 42, 11], [36, 78, 11], [84, 78, 15]].map(([x, y, r]) => `<circle class="ring" cx="${x}" cy="${y}" r="${r}"/>`).join('')}`,
  hood: o => `${body(46, 6, 28, 42, 3)}<path class="b" d="M46 46h28l30 22v10H16V68z"/>${line('M52 73h16', 'grip')}${o.lit ? '<path class="beam" d="M28 79h64l12 34H16z"/>' : ''}<g class="draw">${line('M40 108c-5-7 5-11 0-20M60 108c-5-7 5-11 0-20M80 108c-5-7 5-11 0-20', 'air')}</g>`,
  airfryer: () => `<path class="b" d="M34 12h52a10 10 0 0 1 10 10l3 78a10 10 0 0 1-10 10H31a10 10 0 0 1-10-10l3-78a10 10 0 0 1 10-10z"/><circle class="knob" cx="60" cy="30" r="8"/><g class="glow">${body(28, 48, 64, 42, 8, 'hot')}</g>${line('M27 48h66M26 90h68')}<path class="grip" d="M48 66h24"/>${line('M60 66v16', 'grip')}`,
  cooker: o => `<path class="b" d="M20 48h80v44a18 18 0 0 1-18 18H38a18 18 0 0 1-18-18z"/><path class="b" d="M24 46a36 20 0 0 1 72 0z"/>${line('M52 24h16M12 60h8M100 60h8', 'grip')}<circle class="dot${o.run ? ' on' : ''}" cx="60" cy="80" r="5"/>${steam([46, 60, 74], 20)}`,
  coffee: o => `${body(26, 10, 68, 100)}${body(34, 40, 52, 54, 5, 'glass')}${body(50, 40, 20, 12, 3)}<circle class="dot${o.run ? ' on' : ''}" cx="82" cy="25" r="3.5"/>${line('M36 25h22', 'grip')}<path class="jet pour" d="M56 53v18M64 53v18"/><path class="cup" d="M47 73h26v9a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9z"/>${line('M73 76c8 0 8 10-1 10', 'cupl')}`,
  kettle: () => `<path class="b" d="M38 38h40l8 60a10 10 0 0 1-10 11H40a10 10 0 0 1-10-11z"/><path class="b" d="M38 42l-16-4 11 22z"/>${line('M80 44c22 0 22 42 5 44', 'handle')}${line('M52 34h12', 'grip')}<path class="water" d="M33.5 80h50l2 18a10 10 0 0 1-10 9H41a10 10 0 0 1-10-9z"/>${steam([48, 58, 68], 28)}`,
  vacuum: o => `<g class="drive"><circle class="b" cx="60" cy="60" r="46"/><circle class="glass" cx="60" cy="50" r="14"/><circle class="dot${o.run ? ' on' : ''}" cx="60" cy="50" r="4"/>${line('M26 74q34 22 68 0M44 90h32')}${line('M18 40l-8-8M102 40l8-8', 'grip')}</g>`,
  purifier: () => `${body(34, 8, 52, 104, 14)}${[52, 62, 72, 82, 92].map(y => line(`M44 ${y}h32`, 'shelf')).join('')}<circle class="ring" cx="60" cy="28" r="10"/><g class="draw">${line('M22 60c-6-7 6-11 0-20M98 60c-6-7 6-11 0-20', 'air')}</g>`,
  humidifier: () => `<path class="b" d="M38 44h44l6 56a12 12 0 0 1-12 12H44a12 12 0 0 1-12-12z"/><path class="water" d="M35.5 74h49l3 26a11 11 0 0 1-11 11h-33a11 11 0 0 1-11-11z"/>${line('M50 44v-6h20v6')}${steam([48, 60, 72], 34)}`,
  dehumidifier: o => `${body(28, 8, 64, 104, 10)}${[22, 30, 38].map(y => line(`M40 ${y}h40`, 'shelf')).join('')}${body(38, 60, 44, 42, 5, 'glass')}<path class="water" d="M38 80h44v17a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z"/><circle class="dot${o.run ? ' on' : ''}" cx="60" cy="50" r="3.5"/>`,
};
export const devArt = (kind, o = {}) => (ART[kind] ? `<svg class="apsvg${o.run ? ' run' : ''}${o.off ? ' off' : ''}" viewBox="0 0 120 120" aria-hidden="true">${ART[kind](o)}</svg>` : '');
