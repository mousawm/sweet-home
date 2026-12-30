// A photo (or scan) of the floor plan under the editor's plan, to trace the rooms over: one per floor. It stays in this browser
// (never uploaded, not in the card's settings). Its place and size, in plan metres, are pure and unit-tested; editor.js draws it.
const KEY = 'sweet-home-plan-photo', MAX = 1400; // pixels, the longer side
const num = (v, d) => (Number.isFinite(Number(v)) && v !== null ? Number(v) : d);
// { src, ar (height / width), x, z (its top left corner), w (how wide it is), op (how strong it shows) }
export function photoOk(p) {
  if (!p || typeof p.src !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.src)) return null;
  return { src: p.src, ar: Math.min(10, Math.max(0.1, num(p.ar, 1))), x: num(p.x, 0), z: num(p.z, 0), w: Math.min(500, Math.max(1, num(p.w, 12))), op: Math.min(1, Math.max(0.1, num(p.op, 0.5))) };
}
// its real size, from a wall whose length is known: its two ends on the plan now, and the length in metres. The first end stays put
export function photoScale(p, a, b, metres) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Number(metres); if (!(d > 0.01) || !(m > 0)) return p;
  const f = Math.min(500, Math.max(1, p.w * m / d)) / p.w;
  return { ...p, w: p.w * f, x: a[0] - (a[0] - p.x) * f, z: a[1] - (a[1] - p.z) * f };
}
const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
export const photoGet = level => photoOk(all()[level]);
// false: this browser has no room for it (or keeps nothing)
export function photoSet(level, p) {
  const a = all(); if (p) a[level] = p; else delete a[level];
  try { if (Object.keys(a).length) localStorage.setItem(KEY, JSON.stringify(a)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; }
}
// a picked file → a smaller JPEG on white, as a data address
export async function photoRead(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const w0 = img.naturalWidth || 1000, h0 = img.naturalHeight || 1000, k = Math.min(1, MAX / Math.max(w0, h0)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return { src: c.toDataURL('image/jpeg', 0.8), ar: c.height / c.width };
  } finally { URL.revokeObjectURL(url); }
}
