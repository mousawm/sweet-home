// The card's other files (dist/sweet-home-<name>.js, next to sweet-home-card.js), each downloaded only when it is needed: a
// language, a theme's pictures, the 3D library. The address carries the version, so a browser never mixes two versions; the
// card and the editor ask for the same address, so a file is downloaded once. `dev` is the source file, for the tests that
// import src/ as it is.
const BUILT = typeof __SH_VERSION__ !== 'undefined';
const loads = {};
export function loadFile(name, dev) {
  const url = new URL(BUILT ? `./sweet-home-${name}.js?v=${__SH_VERSION__}` : dev, import.meta.url).href;
  // a tablet's Wi-Fi can drop for a moment: asked once more, at another address (a browser may remember that one failed)
  return (loads[name] ||= import(url).catch(() => new Promise(r => setTimeout(r, 1000)).then(() => import(`${url}${BUILT ? '&' : '?'}again=1`))).catch(e => {
    delete loads[name]; // the next card that needs it asks again
    throw new Error(`Sweet Home: could not load sweet-home-${name}.js, which must sit next to sweet-home-card.js (${e.message})`);
  }));
}
