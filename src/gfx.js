// The 3D view's graphics (`graphics`): Auto, High or Battery saver, for every device or per kind of device. Pure, unit-tested;
// scene.js draws with it. Auto starts at full quality and measures how fast the view really draws while it moves: a device
// that can't keep up goes one step down, and starts there next time (tried again at full quality after two weeks).
export const GFX = ['auto', 'high', 'saver'];
export const DEVICES = ['phone', 'tablet', 'pc'];

// the setting for a kind of device: `graphics: saver`, or `graphics: { tablet: saver }`
export const gfxOf = (c, dev) => { const v = c && typeof c === 'object' ? c[dev] : c; return GFX.includes(v) ? v : 'auto'; };

// the steps: `px` the most pixels drawn per screen point, `shadows`, `fx` seconds between frames of the small looping effects (a
// fan, an AC's air; null: as usual), `fps` the most while the view moves
export const STEPS = [
  { px: 2, shadows: true, fx: null, fps: 60 },
  { px: 1, shadows: true, fx: 1 / 12, fps: 60 },
  { px: 1, shadows: false, fx: 1 / 12, fps: 60 },
  { px: 1, shadows: false, fx: 1 / 15, fps: 30 }, // Battery saver (and it rests: see `resting`)
];
export const SAVER = STEPS.length - 1;
// the pixels of a step. A device drawn without edge smoothing (light graphics 2 in core.js, or a GPU with none) keeps them all: they are what
// makes its edges soft; there a step saves only on shadows, effects and frames
export const pxOf = (step, smooth) => (smooth ? step.px : STEPS[0].px);
// how far the scene moves on in a frame drawn `acc` seconds after the last: a pause must not make a moving door jump, but a
// looping effect (an AC's air) drawn alone, less often, must not run slower for it
export const frameDt = (acc, moving) => Math.min(acc, moving ? 0.1 : 0.25);
// Battery saver draws nothing while nobody uses the card and nothing changes: an AC left on would else keep the whole house
// drawing all day. All in seconds: now, the last touch, the last change in the home; `busy`: a piece still moves to its place
export const REST = { touch: 10, change: 3, most: 10 };
export const resting = (now, touch, change, busy) => now - touch > REST.touch && now - change > (busy ? REST.most : REST.change);
const AUTO_MAX = 2, KEEP = 14 * 864e5;

// what Auto remembered on this device: { q, at } as text → the step to start on
export function gfxStart(mode, kept, now) {
  if (mode === 'high') return 0; if (mode === 'saver') return SAVER;
  let k = null; try { k = JSON.parse(kept || 'null'); } catch (e) { /* bad value: ignored */ }
  return k && Number.isInteger(k.q) && k.q > 0 && k.q <= AUTO_MAX && now - k.at < KEEP && now >= k.at ? k.q : 0;
}

// times the frames drawn one right after another; says when half of them took longer than 1/24 s. The first seconds
// (the page still loading) and pauses don't count
export class GfxMeter {
  constructor(t0) { this.t = []; this.from = t0 + 4; }
  // t: seconds; dt: since the last frame; `run`: both frames were part of a movement. → true: too slow
  add(t, dt, run) {
    if (!run || dt > 1) { this.t.length = 0; return false; }
    if (t < this.from) return false;
    this.t.push(dt); if (this.t.length < 40) return false;
    const m = [...this.t].sort((a, b) => a - b)[20]; this.t.length = 0; if (m <= 1 / 24) return false;
    this.from = t + 2; return true;
  }
}
export const gfxDown = (q, px, shadows) => { // the next step that changes something on this device (one with a plain screen, or no shadows)
  for (let i = q + 1; i <= AUTO_MAX; i++) if ((i === 1 && px > 1.05) || (i === 2 && shadows)) return i;
  return q;
};
