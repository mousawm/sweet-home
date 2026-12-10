// Sweet Home — the car's pictures (Car tab), drawn in SVG from the model's body style, size, colour and roof:
// carTop: the car seen from above, front at the top (Car card); carCabin: the cabin seen from above with the roof
// off, front to the right (Climate & comfort card), its seats and steering wheel glowing while they heat or cool.
// Pure string builders: nothing is fetched (no photo service), so it works offline and with any model.
import { CAR_BODIES } from './car.js';

// a colour made lighter (f > 0) or darker (f < 0)
const hexRGB = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '')); const n = m ? parseInt(m[1], 16) : 0x8d949b; return [n >> 16, (n >> 8) & 255, n & 255]; };
export const shade = (hex, f) => '#' + hexRGB(hex).map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))).map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
const lum = hex => { const [r, g, b] = hexRGB(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
const r1 = v => Math.round(v * 10) / 10;
// a path from points, mirrored left ↔ right around x = cx (pts: the left half, top to bottom)
const mirror = (pts, cx) => [...pts, ...pts.slice().reverse().map(([x, y]) => [2 * cx - x, y])];
// a closed smooth curve through points (Catmull-Rom as cubic Béziers)
const spline = P => {
  const n = P.length, at = i => P[(i + n) % n];
  let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + 'Z';
};
const poly = pts => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L') + 'Z';

/* ---------- from above, front at the top ---------- */
// m: { body, len, wid, color, roof } (a CAR_MODELS entry or the same fields); o: { uid, flash, charging, port: 'rl' | 'rr',
// open: { boot, frunk, doors, windows, sunroof, port } } — what is open is outlined in amber
export function carTop(m, o = {}) {
  const B = CAR_BODIES[m?.body] || CAR_BODIES.suv, W = 200, H = Math.round(W * Math.min(3.2, Math.max(1.9, (m?.len || 4.6) / (m?.wid || 1.87))));
  const c = m?.color || '#8d949b', id = `ct${o.uid || ''}`, light = lum(c) > 0.62, roof = m?.roof || 'body';
  const y = f => r1(H * f), hy = y(B.hood), ry = y(B.roof), ey = y(B.roofEnd), gy = y(B.rear);
  const fa = H * 0.18, ra = H * 0.8; // the axles
  const cx = W / 2;
  // body outline: a smooth curve through points on the left side (mirrored): a tapered nose, the widest point over
  // the wheels, a slight waist at the doors, a rounded tail
  const nose = B.bed ? 8 : 12, tail = H - (B.bed ? 3 : 5);
  const L = [[cx, 0], [cx - 46, 1.6], [27, 8 + H * 0.008], [11.5, 20 + H * 0.018], [4, 36 + H * 0.026], [1, fa - 4], [0.4, fa + 16], [4.2, (fa + ra) / 2], [0.4, ra - 12], [1, ra + 10],
    [4, H - 34 - H * 0.02], [11, H - 18 - H * 0.008], [30, H - 6], [cx - 46, H - 1], [cx, H]];
  const body = spline([...L, ...L.slice(1, -1).reverse().map(([x, yy]) => [W - x, yy])]);
  // the glass house: windscreen, side glass and rear glass in one dark piece; the roof sits on it
  const side = 21, top = 36, rearIn = B.bed ? side + 2 : 29;
  const house = poly(mirror([[side + 7, hy], [side, hy + (ry - hy) * 0.55], [side - 1, (ry + ey) / 2], [side + 1, ey + (gy - ey) * 0.3], [rearIn, gy]], cx));
  const roofP = poly(mirror([[top, ry], [top - 2, ry + (ey - ry) * 0.12], [top - 3, (ry + ey) / 2], [top - 2, ey - (ey - ry) * 0.1], [top + 1, ey]], cx));
  const ws = `M${side + 7} ${hy} Q${cx} ${hy - 9} ${W - side - 7} ${hy} L${W - top} ${ry} Q${cx} ${ry - 5} ${top} ${ry}Z`; // windscreen, bowed
  const rg = `M${top + 1} ${ey} Q${cx} ${ey + 3} ${W - top - 1} ${ey} L${W - rearIn} ${gy} Q${cx} ${gy + (B.bed ? 0 : 7)} ${rearIn} ${gy}Z`; // rear glass
  const pillar = (x1, y1, x2, y2, w = 4.5) => `<path d="M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)}" stroke="url(#${id}b)" stroke-width="${w}" stroke-linecap="round"/>`;
  const bY = r1(ry + (ey - ry) * 0.47); // the B pillar
  const glassRoof = roof === 'glass', pano = roof === 'pano';
  // seats seen through a glass roof
  const seatsUnder = () => {
    const sy = [r1(ry + (ey - ry) * 0.18), r1(ry + (ey - ry) * 0.66)], sw = 46, gap = 12;
    const seat = (x, yy, wd, hh) => `<rect x="${r1(x)}" y="${yy}" width="${wd}" height="${hh}" rx="9" fill="#cfd3d8"/><rect x="${r1(x + 4)}" y="${r1(yy + hh - 9)}" width="${wd - 8}" height="7" rx="3" fill="#2a2d33"/>`;
    return `<g opacity=".85">${seat(cx - gap / 2 - sw, sy[0], sw, 40)}${seat(cx + gap / 2, sy[0], sw, 40)}${B.body !== 'coupe' ? `<rect x="${cx - sw - gap / 2}" y="${sy[1]}" width="${sw * 2 + gap}" height="34" rx="10" fill="#cfd3d8"/><path d="M${cx - 16} ${sy[1] + 3} V${sy[1] + 31} M${cx + 16} ${sy[1] + 3} V${sy[1] + 31}" stroke="#9aa0a7" stroke-width="1.4"/>` : ''}
      <rect x="${cx - 6}" y="${sy[0] - 4}" width="12" height="${r1(sy[1] - sy[0] + 2)}" rx="5" fill="#1d2025"/></g>`;
  };
  const roofFill = glassRoof ? `url(#${id}g)` : roof === 'black' ? `url(#${id}k)` : `url(#${id}b)`;
  // lights: thin LED headlights hugging the nose, a light bar across the tail
  const ny = H * 0.008, ty = H - H * 0.008;
  const head = [1, -1].map(k => { const X = v => r1(k > 0 ? v : W - v); return `<path class="hl" d="M${X(9)} ${r1(30 + ny * 2)} C${X(14)} ${r1(19 + ny)} ${X(30)} ${r1(11 + ny)} ${X(60)} ${r1(6 + ny / 2)}"/>`; }).join('');
  const tl = `<path class="tl" d="M9 ${r1(ty - 26)} C16 ${r1(ty - 12)} 36 ${r1(ty - 4)} ${cx} ${r1(ty - 3)} C${W - 36} ${r1(ty - 4)} ${W - 16} ${r1(ty - 12)} ${W - 9} ${r1(ty - 26)}"/>`;
  // pickup: the open load bed behind the cab
  const bed = B.bed ? `<rect x="14" y="${r1(gy + 6)}" width="${W - 28}" height="${r1(H - gy - 18)}" rx="5" fill="#16181c" stroke="${shade(c, -0.35)}" stroke-width="2"/>
    ${[0.25, 0.5, 0.75].map(f => `<path d="M${r1(14 + (W - 28) * f)} ${r1(gy + 10)} V${r1(H - 16)}" stroke="#23262c" stroke-width="3"/>`).join('')}` : '';
  // mirrors, just behind the windscreen base
  const my = hy + 8, mirrorP = s => { const x = s < 0 ? 10 : W - 10; return `<path d="M${x} ${r1(my - 2)} C${x + s * 14} ${r1(my - 10)} ${x + s * 31} ${r1(my - 8)} ${x + s * 31} ${r1(my + 1)} C${x + s * 30} ${r1(my + 6)} ${x + s * 14} ${r1(my + 7)} ${x} ${r1(my + 5)}Z" fill="url(#${id}m)" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>`; };
  // tyres peep out at the sides
  const tyre = (x, yy) => `<rect x="${x}" y="${r1(yy - H * 0.065)}" width="16" height="${r1(H * 0.13)}" rx="5" fill="#0b0c0e"/>`;
  const amber = '#f59e0b', OP = o.open || {};
  const opened = [
    OP.frunk && `<path class="open" d="M14 ${nose} Q${cx} ${-4} ${W - 14} ${nose} L${W - side - 8} ${hy - 3} Q${cx} ${hy - 12} ${side + 8} ${hy - 3}Z"/>`,
    OP.boot && `<path class="open" d="M${rearIn - 4} ${gy + 2} Q${cx} ${gy + 9} ${W - rearIn + 4} ${gy + 2} L${W - 12} ${tail - 6} Q${cx} ${H + 2} 12 ${tail - 6}Z"/>`,
    OP.doors && `<path class="open" d="M2 ${r1(hy + 2)} L${side} ${r1(hy + 6)} L${side - 1} ${r1(gy - 10)} L3 ${r1(gy - 14)}Z M${W - 2} ${r1(hy + 2)} L${W - side} ${r1(hy + 6)} L${W - side + 1} ${r1(gy - 10)} L${W - 3} ${r1(gy - 14)}Z"/>`,
    OP.windows && `<path class="open" d="${house}" fill-opacity=".25"/>`,
    OP.sunroof && `<path class="open" d="${roofP}"/>`,
  ].filter(Boolean).join('');
  const portX = o.port === 'rl' ? 3 : W - 3, portY = r1(ra + 4);
  return `<svg class="cartop${o.flash ? ' flash' : ''}${o.charging ? ' charging' : ''}" viewBox="-30 -16 ${W + 60} ${H + 32}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${(m?.name || 'Car').replace(/[<>&"]/g, '')}">
  <defs>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -0.55)}"/><stop offset=".07" stop-color="${shade(c, -0.22)}"/><stop offset=".22" stop-color="${c}"/><stop offset=".42" stop-color="${shade(c, 0.14)}"/><stop offset=".5" stop-color="${shade(c, light ? 0.1 : 0.24)}"/><stop offset=".58" stop-color="${shade(c, 0.14)}"/><stop offset=".78" stop-color="${c}"/><stop offset=".93" stop-color="${shade(c, -0.22)}"/><stop offset="1" stop-color="${shade(c, -0.55)}"/></linearGradient>
    <linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".08" stop-color="#fff" stop-opacity=".16"/><stop offset="${B.hood}" stop-color="#fff" stop-opacity=".04"/><stop offset="${(B.roof + B.roofEnd) / 2}" stop-color="#fff" stop-opacity=".1"/><stop offset=".9" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a2230"/><stop offset=".45" stop-color="#2b3647"/><stop offset=".5" stop-color="#3a475b"/><stop offset=".56" stop-color="#232c3a"/><stop offset="1" stop-color="#0c1017"/></linearGradient>
    <linearGradient id="${id}k" x1="0" x2="1"><stop offset="0" stop-color="#0d0e10"/><stop offset=".5" stop-color="#2a2d32"/><stop offset="1" stop-color="#0d0e10"/></linearGradient>
    <linearGradient id="${id}m" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -0.3)}"/><stop offset=".5" stop-color="${shade(c, 0.1)}"/><stop offset="1" stop-color="${shade(c, -0.3)}"/></linearGradient>
    <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fb3c8" stop-opacity=".22"/><stop offset=".4" stop-color="#0d1420" stop-opacity=".35"/><stop offset=".48" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#0d1420" stop-opacity=".4"/><stop offset="1" stop-color="#0d1420" stop-opacity=".55"/></linearGradient>
    <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><path d="${body}"/></clipPath>
  </defs>
  <ellipse cx="${cx}" cy="${H / 2 + 4}" rx="${W * 0.62}" ry="${H * 0.54}" fill="url(#${id}s)"/>
  ${tyre(-3, fa)}${tyre(W - 13, fa)}${tyre(-3, ra)}${tyre(W - 13, ra)}
  <path d="${body}" fill="url(#${id}b)" stroke="${shade(c, -0.6)}" stroke-width="1.2"/>
  <g clip-path="url(#${id}c)">
    <path d="M${cx - 34} ${nose + 8} C${cx - 38} ${hy * 0.5} ${cx - 40} ${hy * 0.8} ${cx - 44} ${hy - 6} M${cx + 34} ${nose + 8} C${cx + 38} ${hy * 0.5} ${cx + 40} ${hy * 0.8} ${cx + 44} ${hy - 6}" stroke="${shade(c, -0.25)}" stroke-opacity=".55" stroke-width="1.1" fill="none"/>
    <path d="M${cx - 33} ${nose + 9} C${cx - 37} ${hy * 0.5} ${cx - 39} ${hy * 0.8} ${cx - 43} ${hy - 6} M${cx + 35} ${nose + 9} C${cx + 39} ${hy * 0.5} ${cx + 41} ${hy * 0.8} ${cx + 45} ${hy - 6}" stroke="#fff" stroke-opacity=".18" stroke-width=".8" fill="none"/>
    ${B.body === 'sedan' || B.body === 'coupe' || B.body === 'fastback' ? `<path d="M${rearIn + 2} ${r1(gy + 5)} Q${cx} ${r1(gy + 12)} ${W - rearIn - 2} ${r1(gy + 5)}" stroke="${shade(c, -0.4)}" stroke-width="1" fill="none" opacity=".7"/>` : ''}
    <path d="M2 ${r1(hy + 4)} L${side - 2} ${r1(hy + 8)} M${W - 2} ${r1(hy + 4)} L${W - side + 2} ${r1(hy + 8)} M3 ${bY} L${side - 1} ${bY} M${W - 3} ${bY} L${W - side + 1} ${bY}" stroke="${shade(c, -0.45)}" stroke-width=".9" opacity=".6"/>
    ${bed}
    <path d="${house}" fill="url(#${id}g)"/>
    <path d="${ws}" fill="url(#${id}g)"/>
    <path d="M${side + 22} ${r1(hy + 3)} L${top + 26} ${r1(ry - 3)}" stroke="#fff" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>
    ${B.bed ? '' : `<path d="${rg}" fill="url(#${id}g)"/>`}
    ${glassRoof || pano ? seatsUnder() : ''}
    ${glassRoof ? `<path d="${roofP}" fill="url(#${id}p)"/>`
      : pano ? `<path d="${roofP}" fill="${roofFill}"/><rect x="${top + 6}" y="${r1(ry + 6)}" width="${W - 2 * top - 12}" height="${r1(ey - ry - 12)}" rx="8" fill="url(#${id}g)" opacity=".55"/><rect x="${top + 6}" y="${r1(ry + 6)}" width="${W - 2 * top - 12}" height="${r1(ey - ry - 12)}" rx="8" fill="url(#${id}p)" stroke="#0b0d10" stroke-width="2"/>`
      : `<path d="${roofP}" fill="${roofFill}"/><path d="${roofP}" fill="url(#${id}v)" opacity=".7"/>`}
    ${glassRoof ? '' : pillar(side + 7, hy, top, ry) + pillar(W - side - 7, hy, W - top, ry)}
    ${pillar(side - 1, bY, top - 3, bY, 5) + pillar(W - side + 1, bY, W - top + 3, bY, 5)}
    ${glassRoof ? '' : pillar(top + 1, ey, rearIn, gy, 3.5) + pillar(W - top - 1, ey, W - rearIn, gy, 3.5)}
    ${B.rails ? `<path d="M${top - 1} ${r1(ry + 6)} C${top - 4} ${r1((ry + ey) / 2)} ${top - 4} ${r1((ry + ey) / 2)} ${top - 1} ${r1(ey - 4)} M${W - top + 1} ${r1(ry + 6)} C${W - top + 4} ${r1((ry + ey) / 2)} ${W - top + 4} ${r1((ry + ey) / 2)} ${W - top + 1} ${r1(ey - 4)}" stroke="#c9ced4" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${top - 1} ${r1(ry + 6)} C${top - 4} ${r1((ry + ey) / 2)} ${top - 4} ${r1((ry + ey) / 2)} ${top - 1} ${r1(ey - 4)} M${W - top + 1} ${r1(ry + 6)} C${W - top + 4} ${r1((ry + ey) / 2)} ${W - top + 4} ${r1((ry + ey) / 2)} ${W - top + 1} ${r1(ey - 4)}" stroke="#4b5057" stroke-width=".8" fill="none" transform="translate(.8 0)"/>` : ''}
    <path d="${body}" fill="url(#${id}v)"/>
    <ellipse cx="${cx}" cy="${r1(hy * 0.55)}" rx="${W * 0.3}" ry="${r1(hy * 0.22)}" fill="#fff" opacity="${light ? 0.08 : 0.12}"/>
  </g>
  ${mirrorP(1)}${mirrorP(-1)}
  <g class="lights">${head}${tl}</g>
  ${o.charging ? `<circle class="cport" cx="${portX}" cy="${portY}" r="5"/>` : ''}
  ${opened ? `<g class="opens" fill="${amber}" fill-opacity=".38" stroke="${amber}" stroke-width="2">${opened}</g>` : ''}
</svg>`;
}

/* ---------- the cabin from above, front to the right ---------- */
// s: { heat: { driver, passenger, rear_left, rear_right, rear_center }, vent: { driver, passenger }: [level, max];
// wheel: level (0 off); air: 'cool' | 'heat' | null (air from the vents); rhd: the wheel on the right; color: the body's }
export function carCabin(s = {}, o = {}) {
  const id = `cc${o.uid || ''}`, Wd = 520, Ht = 260, c = s.color || '#8d949b';
  const drvY = s.rhd ? 186 : 74, pasY = s.rhd ? 74 : 186; // driver on the car's left (the top of the picture) unless right-hand drive
  const glow = ([lv, mx] = [0, 1], hot) => (lv > 0 ? `fill="url(#${id}${hot ? 'h' : 'v'})" opacity="${r1(0.45 + 0.55 * lv / Math.max(1, mx))}"` : 'opacity="0"');
  const frontSeat = (yy, key) => {
    const h = s.heat?.[key], v = s.vent?.[key];
    return `<g class="seat">
      <rect x="284" y="${yy - 33}" width="78" height="66" rx="16" fill="#2a2d33"/>
      <rect x="290" y="${yy - 25}" width="66" height="50" rx="12" fill="url(#${id}st)"/>
      <rect x="250" y="${yy - 35}" width="34" height="70" rx="12" fill="#2a2d33"/>
      <rect x="254" y="${yy - 27}" width="26" height="54" rx="9" fill="url(#${id}st)"/>
      <rect x="232" y="${yy - 17}" width="16" height="34" rx="7" fill="#33363d"/>
      <path d="M294 ${yy - 25} H352 M294 ${yy + 25} H352" stroke="#e07a3f" stroke-width="1.2" opacity=".7"/>
      <rect x="290" y="${yy - 25}" width="66" height="50" rx="12" ${glow(v, false)}/><rect x="254" y="${yy - 27}" width="26" height="54" rx="9" ${glow(v, false)}/>
      <rect x="290" y="${yy - 25}" width="66" height="50" rx="12" ${glow(h, true)}/><rect x="254" y="${yy - 27}" width="26" height="54" rx="9" ${glow(h, true)}/>
    </g>`;
  };
  const rearSeat = (yy, hh, key) => `<rect x="150" y="${yy}" width="64" height="${hh}" rx="11" fill="url(#${id}st)"/><rect x="150" y="${yy}" width="64" height="${hh}" rx="11" ${glow(s.heat?.[key], true)}/>`;
  const arc = r => `M${r1(400 - r * Math.cos(0.9))} ${r1(130 - r * Math.sin(0.9))} A${r} ${r} 0 0 0 ${r1(400 - r * Math.cos(0.9))} ${r1(130 + r * Math.sin(0.9))}`;
  const air = s.air ? `<g class="air ${s.air}">${[34, 58, 82].map((r, i) => `<path d="${arc(r)}" style="animation-delay:${i * 0.5}s"/>`).join('')}</g>` : '';
  const wheelOn = (s.wheel || 0) > 0;
  return `<svg class="cabin" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Cabin">
  <defs>
    <linearGradient id="${id}st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebee"/><stop offset=".5" stop-color="#cfd3d8"/><stop offset="1" stop-color="#b9bec5"/></linearGradient>
    <radialGradient id="${id}h" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fb923c"/><stop offset=".7" stop-color="#f97316" stop-opacity=".75"/><stop offset="1" stop-color="#ea580c" stop-opacity=".2"/></radialGradient>
    <radialGradient id="${id}v" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".7" stop-color="#38bdf8" stop-opacity=".75"/><stop offset="1" stop-color="#0284c7" stop-opacity=".2"/></radialGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -0.45)}"/><stop offset=".08" stop-color="${c}"/><stop offset=".92" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></linearGradient>
    <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#121821"/><stop offset=".6" stop-color="#2a3546"/><stop offset="1" stop-color="#0c1017"/></linearGradient>
  </defs>
  <path d="M40 22 C14 22 6 40 6 70 V190 C6 220 14 238 40 238 H452 C494 238 514 214 514 160 V100 C514 46 494 22 452 22Z" fill="url(#${id}b)"/>
  <path d="M46 36 C24 36 20 52 20 76 V184 C20 208 24 224 46 224 H446 C482 224 500 204 500 158 V102 C500 56 482 36 446 36Z" fill="#17191d"/>
  <path d="M440 40 C474 46 490 70 492 130 C490 190 474 214 440 220 L432 220 C440 180 442 80 432 40Z" fill="url(#${id}g)"/>
  <rect x="24" y="44" width="104" height="172" rx="18" fill="#101114"/>
  <path d="M60 60 V200 M90 60 V200" stroke="#1b1d22" stroke-width="5"/>
  <path d="M120 40 H430 M120 220 H430" stroke="#2b2e35" stroke-width="12" stroke-linecap="round"/>
  <path d="M128 40 H422 M128 220 H422" stroke="#3d4149" stroke-width="2"/>
  <rect x="130" y="46" width="20" height="168" rx="8" fill="#2a2d33"/>
  ${rearSeat(52, 52, 'rear_left')}${rearSeat(106, 48, 'rear_center')}${rearSeat(156, 52, 'rear_right')}
  <path d="M154 104 H210 M154 154 H210" stroke="#9aa0a7" stroke-width="1.2"/>
  <rect x="226" y="112" width="166" height="36" rx="10" fill="#1f2227"/><circle cx="296" cy="124" r="6" fill="#0d0e10"/><circle cx="296" cy="137" r="6" fill="#0d0e10"/>
  <rect x="316" y="118" width="44" height="24" rx="6" fill="#2d3138"/><path d="M324 130 H352" stroke="#3f444c" stroke-width="2"/>
  ${frontSeat(drvY, 'driver')}${frontSeat(pasY, 'passenger')}
  <path d="M404 44 C424 52 430 90 430 130 C430 170 424 208 404 216 L396 216 C410 190 414 160 414 130 C414 100 410 70 396 44Z" fill="#23262c"/>
  <rect x="404" y="98" width="16" height="64" rx="4" fill="#0e1116" stroke="#3a3f47" stroke-width="1.5"/><rect x="407" y="102" width="10" height="56" rx="2" fill="#1f3550"/>
  <path d="M409 110 h6 M409 120 h6 M409 130 h4" stroke="#5eead4" stroke-width="1.4" opacity=".7"/>
  <g class="wheel${wheelOn ? ' on' : ''}" transform="translate(390 ${drvY})">
    <ellipse rx="9" ry="27" fill="none" stroke="${wheelOn ? '#fb923c' : '#0d0e10'}" stroke-width="${wheelOn ? 7 : 6}" ${wheelOn ? `opacity="${r1(0.6 + 0.4 * s.wheel / Math.max(1, s.wheelMax || 1))}"` : ''}/>
    <ellipse rx="9" ry="27" fill="none" stroke="#2c3036" stroke-width="2.5"/>
    <path d="M0 -20 L0 20 M-6 0 H8" stroke="#1d2025" stroke-width="5"/><circle r="7" fill="#24272d" stroke="#3c4048"/>
  </g>
  ${air}
</svg>`;
}

/* ---------- from the side, front to the right (Charging card) ---------- */
// The outline of each body style seen from the side, in a 240 × 92 picture (rear end x 20, front x 222, wheels at x 58
// and 178 on the ground line y 68.5): the top line from the rear bumper over the boot, roof and bonnet to the nose,
// g: [rear glass base, windscreen base] (indexes in top: the side glass sits under the points between them),
// tail: the tail lights' height, rails: roof rails, clad: black arch cladding, bed: a pickup's open load bed
const SIDE = {
  sedan: { top: [[20, 58], [20.5, 44], [23, 35.5], [46, 33], [58, 34], [86, 21], [112, 18.5], [136, 20.5], [164, 37], [196, 41], [214, 45], [221, 50], [222.4, 58]], g: [4, 8], tail: 36 },
  fastback: { top: [[20, 58], [20.6, 45], [22.5, 37], [36, 34], [70, 24], [100, 18.8], [130, 20], [162, 37], [196, 41], [214, 45], [221, 50], [222.4, 58]], g: [3, 7], tail: 37 },
  coupe: { top: [[20, 58], [20.6, 45], [23, 37], [44, 34.5], [82, 23], [106, 21], [128, 23], [160, 37.5], [196, 42], [214, 46], [221, 51], [222.4, 58]], g: [3, 7], tail: 38 },
  hatch: { top: [[21, 60], [20.4, 44], [22, 33], [27, 21.5], [40, 18], [120, 17.2], [136, 19.5], [164, 37], [198, 41.5], [215, 45], [221.5, 51], [222.4, 58]], g: [2, 7], tail: 33 },
  estate: { top: [[21, 60], [19.8, 44], [21, 33], [25, 22.5], [36, 19.8], [118, 17], [140, 22], [160, 36.5], [200, 42], [216, 46], [222, 52], [222.4, 58]], g: [2, 7], tail: 31, rails: true },
  crossover: { top: [[21, 60], [20, 44], [22, 32], [30, 21], [46, 17], [118, 15.6], [138, 19], [162, 36], [200, 40.5], [216, 44.5], [222, 51], [222.4, 58]], g: [2, 7], tail: 31, clad: true },
  suv: { top: [[21, 60], [19.8, 42], [20.6, 30], [23, 17], [34, 14], [124, 13], [140, 16], [160, 34], [200, 37.5], [217, 41.5], [222.4, 48], [222.6, 58]], g: [2, 7], tail: 29, rails: true, clad: true },
  van: { top: [[21, 62], [19.6, 40], [20, 24], [23, 10.5], [34, 9], [166, 9.5], [180, 14], [198, 34], [214, 39], [221, 45], [222.6, 58]], g: [2, 7], tail: 26 },
  pickup: { top: [[20, 60], [20.2, 41], [23, 38.4], [96, 38], [99, 36.5], [101, 18], [106, 16.5], [140, 16.5], [150, 19], [170, 36], [203, 40], [218, 44], [222.4, 50], [222.6, 58]], g: [4, 9], tail: 39, bed: true, clad: true },
};
// a smooth line through points (Catmull-Rom as cubic Béziers), not closed: the " C…" segments after the first point
const through = P => {
  let d = '';
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
};
// m: { body, color, roof } (a CAR_MODELS entry or the same fields); ch: charging (the bar under the car fills)
export function carSide(m, ch = false) {
  const S = SIDE[m?.body] || SIDE.suv, T = S.top, c = m?.color || '#8d949b', roof = m?.roof || 'body';
  const g = [shade(c, 0.32), c, shade(c, -0.38), shade(c, -0.68)];
  const yAt = x => { for (let i = 1; i < T.length; i++) if (T[i][0] >= x) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * ((x - a[0]) / ((b[0] - a[0]) || 1)); } return T[T.length - 1][1]; };
  // the body: the top line, the front bumper, the sill with both wheel arches, the rear bumper
  const body = `M${T[0][0]} ${T[0][1]}${through(T)} L221.4 64.6 C220.6 67.4 217.6 68.5 212.4 68.5 L196 68.5 A18 18 0 0 0 160 68.5 L76 68.5 A18 18 0 0 0 40 68.5 L24.6 68.5 C21.8 68.5 20.6 66.8 20.4 64.4 Z`;
  // the side glass: the top line between the rear glass and the windscreen, a little inside it
  const [gi, gj] = S.g, GR = T[gi], GF = T[gj], inset = roof === 'glass' ? 1 : 2.6;
  const gl = T.slice(gi, gj + 1).map(([x, y], i, a) => (i === 0 ? [x + 4, y] : i === a.length - 1 ? [x - 5, y] : [x, y + inset]));
  const glass = `M${r1(gl[0][0])} ${r1(gl[0][1])}${through(gl)} Z`;
  const belt = Math.max(GR[1], GF[1]);
  const bx = r1(GR[0] + (GF[0] - GR[0]) * 0.55), by = r1(yAt(bx) + inset - 0.5); // the B pillar
  const roofLine = roof === 'glass' || roof === 'black' ? `<path class="roofk" d="M${r1(gl[1][0])} ${r1(yAt(gl[1][0]) + 0.6)}${through(T.slice(gi + 1, gj).map(([x, y]) => [x, y + 0.6]))}"/>` : '';
  const rails = S.rails ? `<path class="rail" d="M${r1(T[gi + 2][0])} ${r1(T[gi + 2][1] - 1.6)}${through(T.slice(gi + 2, gj - 1).map(([x, y]) => [x, y - 1.6]))}"/>` : '';
  const clad = S.clad ? `<path class="clad" d="M40 68.5 A18 18 0 0 1 76 68.5 L76 70.2 L73.8 70.2 A15.8 15.8 0 0 0 42.2 70.2 L40 70.2 Z M160 68.5 A18 18 0 0 1 196 68.5 L196 70.2 L193.8 70.2 A15.8 15.8 0 0 0 162.2 70.2 L160 70.2 Z M76 64.4 L160 64.4 L160 70 L76 70 Z"/>` : '';
  const hx = Math.min(GF[0] + 36, 198), hy = r1(yAt(hx + 2) + 1.6), ty = S.tail, sh = r1(belt + 6.5), fd = r1(GF[0] - 6);
  const wheel = (cx, cy) => `<g transform="translate(${cx} ${cy})"><circle class="tire" r="13.5"/><circle class="rim" r="9.2"/>`
    + [0, 72, 144, 216, 288].map(a => [-7, 7].map(d => `<line class="spoke" x1="0" y1="-3" x2="0" y2="-8.6" transform="rotate(${a + d})"/>`).join('')).join('')
    + `<circle class="lip" r="9.2"/><circle class="hub" r="2.6"/></g>`;
  const doors = m?.body === 'coupe' ? `M${fd} ${r1(belt + 1)} C${fd - 3} ${sh + 4} ${fd - 2} 58 ${fd} 63.6 M${r1(bx - 26)} ${r1(belt + 1)} L${r1(bx - 26)} 63.6`
    : `M${bx} ${r1(belt + 1)} L${r1(bx - 0.6)} 63.6 M${fd} ${r1(belt + 1)} C${fd - 3} ${sh + 4} ${fd - 2} 58 ${fd} 63.6 M${r1(GR[0] + 8)} ${r1(GR[1] + 2)} C${r1(GR[0] + 5)} ${sh + 4} ${r1(GR[0] + 6)} 58 ${r1(GR[0] + 9)} 63.6`;
  return `<svg viewBox="0 0 240 92" aria-label="Car">
    <defs>
      <linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
      <linearGradient id="cbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".28" stop-color="${g[1]}"/><stop offset=".62" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient>
      <linearGradient id="cglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2230"/><stop offset=".55" stop-color="#2c3646"/><stop offset="1" stop-color="#0d1219"/></linearGradient>
    </defs>
    <ellipse cx="120" cy="82.5" rx="106" ry="3.2" fill="rgba(0,0,0,.55)"/>
    <path class="body" d="${body}"/>
    ${roofLine}
    <path class="glass" d="${glass}"/>
    <rect class="pillar" x="${r1(bx - 1.6)}" y="${by}" width="3.2" height="${r1(belt - by)}"/>
    ${S.bed ? `<path class="line" d="M24 40 L95 40"/>` : ''}
    ${rails}${clad}
    <path class="tail" d="M20.4 ${ty} L26.4 ${r1(ty - 0.6)} L25.8 ${r1(ty + 6)} L20.2 ${r1(ty + 6.8)} Z"/>
    <path class="head" d="M${r1(hx)} ${hy} L215.6 ${r1(hy + 3.4)} L214.4 ${r1(hy + 6.6)} L${r1(hx + 3)} ${r1(hy + 4.4)} Z"/><path class="drl" d="M215 ${r1(hy + 11)} L219.4 ${r1(hy + 10.4)} L219 ${r1(hy + 15)} L215 ${r1(hy + 15.4)} Z"/>
    <path class="accent" d="M204 63.8 L220.6 62.6"/>
    <path class="line" d="M${r1(T[1][0] + 4)} ${sh} C80 ${r1(sh - 1.5)} 150 ${r1(sh - 2)} ${r1(Math.min(GF[0] + 42, 212))} ${r1(sh + 2)}"/>
    <path class="line" d="${doors}"/>
    <rect class="handle" x="${r1(bx - 18)}" y="${r1(sh - 1)}" width="9" height="1.6" rx=".8"/>${m?.body === 'coupe' ? '' : `<rect class="handle" x="${r1(fd - 16)}" y="${r1(sh - 1)}" width="9" height="1.6" rx=".8"/>`}
    <path class="mirror" d="M${r1(GF[0] - 15)} ${r1(GF[1] - 4)} L${r1(GF[0] - 6)} ${r1(GF[1] - 5.8)} L${r1(GF[0] - 3.6)} ${r1(GF[1] - 1)} L${r1(GF[0] - 12.2)} ${r1(GF[1] + 0.4)} Z"/>
    ${wheel(58, 68.5)}${wheel(178, 68.5)}
    <rect class="cbar" x="88" y="87" width="64" height="3.4" rx="1.7"/><rect class="cbarf" x="88" y="87" width="${ch ? 64 : 0}" height="3.4" rx="1.7"/>
  </svg>`;
}
