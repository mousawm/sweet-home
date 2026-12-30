// Bundles src/card.js into dist/sweet-home-card.js, and each file the card downloads only when it is needed into its own
// dist/sweet-home-<name>.js.
import { build, transform } from 'esbuild';
import { readFileSync, readdirSync, rmSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)));

// src/styles.js keeps the stylesheet readable (comments, one rule per line); in the bundle it is minified like the code
const minifyCss = {
  name: 'minify-css',
  setup(b) {
    b.onLoad({ filter: /src[\\/]styles\.js$/ }, async args => {
      const src = readFileSync(args.path, 'utf8');
      const m = src.match(/export const CSS = `([\s\S]*)`;\s*$/);
      if (!m || m[1].includes('${')) throw new Error('styles.js: expected one `export const CSS = `...`;` with no ${}');
      const { code } = await transform(m[1], { loader: 'css', minify: true });
      return { contents: `export const CSS = ${JSON.stringify(code.trim())};\n`, loader: 'js' };
    });
  },
};

const common = {
  bundle: true,
  format: 'esm',
  target: 'es2021',
  minify: true,
  legalComments: 'eof',
  charset: 'utf8', // a module is always read as UTF-8: letters as they are, not as \u codes (the Arabic file is half the size)
  define: { __SH_VERSION__: JSON.stringify(version) },
  loader: { '.woff2': 'dataurl' }, // the Inter font is bundled (no request to an outside font server)
  plugins: [minifyCss],
  logLevel: 'info',
};
// The card, and the files it downloads only when they are needed (src/files.js): the card editor (when Home Assistant asks for
// it), the 3D library, the pictures of the themes that have some, and each language. dist/ holds these files and nothing else.
const files = [
  ['card', 'src/card.js'], ['editor', 'src/editor.js'], ['three', 'src/three.js'],
  ...readdirSync(new URL('./src/art/', import.meta.url)).sort().map(f => [`theme-${f.slice(0, -3)}`, `src/art/${f}`]),
  ...readdirSync(new URL('./src/lang/', import.meta.url)).sort().map(f => [`lang-${f.slice(0, -3)}`, `src/lang/${f}`]),
];
const dist = new URL('./dist/', import.meta.url), names = files.map(([n]) => `sweet-home-${n}.js`);
for (const f of readdirSync(dist)) if (/^sweet-home-.*\.js$/.test(f) && !names.includes(f)) rmSync(new URL(f, dist)); // a file no longer built
await Promise.all(files.map(([n, src]) => build({ ...common, entryPoints: [src], outfile: `dist/sweet-home-${n}.js` })));
