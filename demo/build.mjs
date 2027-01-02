// Builds the online demo into site/: the test page's made-up home (test/index.html) with real 3D, icons and a pretend
// Home Assistant (demo/demo.js), and the card's own files (dist/). Run `npm run demo`, then serve site/.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import * as mdi from '@mdi/js';

const out = new URL('../site/', import.meta.url), at = f => new URL(`../${f}`, import.meta.url);
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
for (const f of await readdir(at('dist'))) await cp(at(`dist/${f}`), new URL(f, out));
let page = await readFile(at('test/index.html'), 'utf8');
const swap = (a, b) => { if (!page.includes(a)) throw new Error(`demo: "${a}" is no longer in test/index.html`); page = page.replaceAll(a, b); };
swap("import '../dist/sweet-home-card.js';", "import './sweet-home-card.js';\nimport { demoHome } from './house.js';\nimport { demoTabs } from './tabs.js';");
swap("q === 'demo' ? demo : {}", "q === 'demo' ? demoTabs(demoHome(demo, hass, st), hass, st) : {}");
swap("get('config');", "get('config') || 'demo';"); swap("get('gl') !== 'real'", "get('gl') === 'fake'");
swap('Mousa’s iPad', 'Family iPad'); swap("name: 'Test', is_admin", "name: 'Guest', is_admin");
page = page.replace(/<script type="importmap">.*?<\/script>\n?/, '');
const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sweet Home: live demo</title>
<meta name="description" content="Try Sweet Home, an interactive 3D dashboard card for Home Assistant, with a made-up home.">
<style>.demo{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;padding:9px 14px;font:13px/1.4 system-ui,sans-serif;background:#0f172a;color:#cbd5e1}.demo a,.demo button{color:#5eead4;font:inherit;font-weight:600;text-decoration:underline;background:none;border:0;padding:4px 0;cursor:pointer}.demo button:disabled{opacity:.5}.demo i{font-style:normal}@media(max-width:600px){.demo{padding:6px 10px;gap:0 14px;font-size:12.5px}.demo i{display:none}}
/* the card editor (?editor=1) beside the card; on a phone, above it */
body.ed{align-items:start;gap:0 12px!important}body.ed .demo{margin-bottom:0}sweet-home-card-editor{display:block;box-sizing:border-box;min-width:0;padding:12px;height:calc(100vh - 60px);overflow:auto;font-size:14px;color-scheme:dark;position:sticky;top:0}body.ed t-card{min-width:0}
@media(max-width:1000px){body.ed{grid-template-columns:minmax(0,1fr)!important}sweet-home-card-editor{height:70vh;position:static;border-bottom:1px solid #334155}}
.df{font-size:14px}.dfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}.dfg+.dff,.dff+.dff,.dff+.dfg{margin-top:14px}
.dff{display:flex;flex-direction:column;gap:5px;min-width:0}.dff.on{display:grid;grid-template-columns:1fr auto;align-items:center}.dff.on small{grid-column:1/-1}.dfn{color:#cbd5e1}.dff small{color:#94a3b8;font-size:12px;line-height:1.4}
.dfr{display:flex;gap:10px;align-items:center}.dfr input{flex:1;min-width:0}.df input:not([type=checkbox],[type=color],[type=range]),.df select{width:100%;box-sizing:border-box;min-height:40px;padding:8px 10px;border:1px solid #3a3f4b;border-radius:8px;background:#1c1f26;color:#e1e1e1;font:inherit}
.dfl{display:flex;flex-direction:column;gap:8px}.dfl label{display:flex;gap:8px;align-items:center}.dfm{display:flex;flex-wrap:wrap;gap:6px}.dfm button{padding:6px 10px;border:1px solid #3a3f4b;border-radius:16px;background:#1c1f26;color:#e1e1e1;font:inherit;font-size:13px;cursor:pointer}
.dsw{appearance:none;flex:none;width:40px;height:22px;margin:0;border-radius:11px;background:#475569;cursor:pointer;position:relative}.dsw:before{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}.dsw:checked{background:#03a9f4}.dsw:checked:before{transform:translateX(18px)}.dsw:disabled{opacity:.4}</style></head>
`;
swap('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n', head);
page = page.replace(/<body[^>]*>/, b => `${b}
<div class="demo"><span>Live demo<i> with a made-up home</i>. Tap anything: nothing real is switched.</span><button id="recs" type="button" disabled>Play the recordings</button><button id="leak" type="button" disabled>Try a leak alert</button><a id="edlink" href="?editor=1">Card editor</a><a href="https://github.com/mousawm/sweet-home#install">Get Sweet Home</a></div>
<script>if (new URLSearchParams(location.search).get('editor')) { document.body.classList.add('ed'); const a = document.getElementById('edlink'); a.href = './'; a.textContent = 'Close the editor'; }</script>
<script type="module" src="icons.js"></script><script type="module" src="forms.js"></script>`);
await writeFile(new URL('index.html', out), page + '\n<script type="module" src="demo.js"></script>\n');
for (const f of ['demo.js', 'forms.js', 'frigate.js', 'house.js', 'tabs.js']) await cp(at(`demo/${f}`), new URL(f, out));
// only the icons the card names, from Material Design Icons
const names = new Set(), scan = async dir => { for (const e of await readdir(dir, { withFileTypes: true })) { const u = new URL(e.name + (e.isDirectory() ? '/' : ''), dir); if (e.isDirectory()) await scan(u); else if (/\.js$/.test(e.name)) for (const m of (await readFile(u, 'utf8')).matchAll(/mdi:([a-z0-9-]+)/g)) names.add(m[1]); } };
await scan(at('src/')); await scan(at('demo/')); for (const m of page.matchAll(/mdi:([a-z0-9-]+)/g)) names.add(m[1]);
const key = n => 'mdi' + n.split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(''), icons = Object.fromEntries([...names].filter(n => !n.endsWith('-') && mdi[key(n)]).map(n => [n, mdi[key(n)]]));
// as Home Assistant's own ha-icon: the size is the picture's, and the card's padding comes on top of it
await writeFile(new URL('icons.js', out), `const P=${JSON.stringify(icons)};
customElements.define('ha-icon',class extends HTMLElement{static observedAttributes=['icon'];connectedCallback(){this._d()}attributeChangedCallback(){this._d()}set icon(v){this.setAttribute('icon',v)}get icon(){return this.getAttribute('icon')}
_d(){const r=this.shadowRoot||this.attachShadow({mode:'open'}),d=P[(this.getAttribute('icon')||'').replace('mdi:','')]||'';r.innerHTML='<style>:host{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle}svg{flex:none;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);fill:currentColor}</style><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}});
`);
console.log(`site/: ${Object.keys(icons).length} icons`);
