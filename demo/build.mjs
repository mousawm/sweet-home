// Builds the online demo into site/: the test page's made-up home (test/index.html) with real 3D, icons and a pretend
// Home Assistant (demo/demo.js), and the card's own files (dist/). Run `npm run demo`, then serve site/.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import * as mdi from '@mdi/js';

const out = new URL('../site/', import.meta.url), at = f => new URL(`../${f}`, import.meta.url);
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const f of await readdir(at('dist'))) await cp(at(`dist/${f}`), new URL(f, out));
let page = await readFile(at('test/index.html'), 'utf8');
const swap = (a, b) => { if (!page.includes(a)) throw new Error(`demo: "${a}" is no longer in test/index.html`); page = page.replaceAll(a, b); };
swap("import '../dist/sweet-home-card.js';", "import './sweet-home-card.js';");
swap("get('config');", "get('config') || 'demo';"); swap("get('gl') !== 'real'", "get('gl') === 'fake'");
swap('Mousa’s iPad', 'Family iPad'); swap("name: 'Test', is_admin", "name: 'Guest', is_admin");
page = page.replace(/<script type="importmap">.*?<\/script>\n?/, '');
const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sweet Home: live demo</title>
<meta name="description" content="Try Sweet Home, an interactive 3D dashboard card for Home Assistant, with a made-up home.">
<style>.demo{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;justify-content:center;padding:9px 14px;font:13px/1.4 system-ui,sans-serif;background:#0f172a;color:#cbd5e1}.demo a{color:#5eead4;font-weight:600}</style></head>
`;
swap('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n', head);
page = page.replace(/(<body[^>]*>)/, '$1\n<div class="demo"><span>Live demo with a made-up home. Tap anything: nothing real is switched.</span><a href="https://github.com/mousawm/sweet-home#install">Get Sweet Home</a></div>\n<script type="module" src="icons.js"></script>');
await writeFile(new URL('index.html', out), page + '\n<script type="module" src="demo.js"></script>\n');
await cp(at('demo/demo.js'), new URL('demo.js', out));
// only the icons the card names, from Material Design Icons
const names = new Set(), scan = async dir => { for (const e of await readdir(dir, { withFileTypes: true })) { const u = new URL(e.name + (e.isDirectory() ? '/' : ''), dir); if (e.isDirectory()) await scan(u); else if (/\.js$/.test(e.name)) for (const m of (await readFile(u, 'utf8')).matchAll(/mdi:([a-z0-9-]+)/g)) names.add(m[1]); } };
await scan(at('src/')); for (const m of page.matchAll(/mdi:([a-z0-9-]+)/g)) names.add(m[1]);
const key = n => 'mdi' + n.split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(''), icons = Object.fromEntries([...names].filter(n => !n.endsWith('-') && mdi[key(n)]).map(n => [n, mdi[key(n)]]));
await writeFile(new URL('icons.js', out), `const P=${JSON.stringify(icons)};
customElements.define('ha-icon',class extends HTMLElement{static observedAttributes=['icon'];connectedCallback(){this._d()}attributeChangedCallback(){this._d()}set icon(v){this.setAttribute('icon',v)}get icon(){return this.getAttribute('icon')}
_d(){const r=this.shadowRoot||this.attachShadow({mode:'open'}),d=P[(this.getAttribute('icon')||'').replace('mdi:','')]||'';r.innerHTML='<style>:host{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)}svg{width:100%;height:100%;fill:currentColor}</style><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}});
`);
console.log(`site/: ${Object.keys(icons).length} icons`);
