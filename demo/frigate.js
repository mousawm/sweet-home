// A pretend Frigate: recordings and events of the made-up cameras, and the player that shows them (also used by the browser tests).
// answer(m): what its Home Assistant integration says to the card (undefined: not a question for it).
const DAY = 864e5, HOUR = 36e5, pad = n => String(n).padStart(2, '0');
// cams: { <Frigate's camera name>: its picture }; walks: [[camera, when, seconds, label, name]]; gaps: { <camera>: [from hour, to hour] } (nothing recorded);
// preview: the address of an hour-long video, for every preview of an hour that is over (none: Frigate has no previews, the recording follows the bar)
export function frigate({ cams, walks, gaps = {}, preview = null }) {
  const events = walks.map(([camera, t, sec, label, name, zone], i) => ({ id: `${Math.round(t / 1000)}.${i}-demo`, camera, label, sub_label: name || null, start_time: t / 1000, end_time: t / 1000 + sec, has_clip: true, has_snapshot: true, zones: [zone || { driveway: 'parking', front_door: 'porch' }[camera] || 'lawn'], data: { top_score: (71 + i * 17 % 26) / 100 }, retain_indefinitely: false })).filter(e => e.end_time * 1000 < Date.now());
  const off = (c, t) => { const g = gaps[c], h = new Date(t).getHours(); return !!g && h >= g[0] && h < g[1]; };
  const seen = new Set(events.filter(e => e.start_time * 1000 < Date.now() - 6 * HOUR).map(e => e.id)); // looked at in Frigate already
  const answer = m => {
    if (m.type === 'frigate/reviews/get') return JSON.stringify(events.filter(e => m.cameras.includes(e.camera) && e.start_time < m.before && e.end_time > m.after).map(e => ({ id: `rev-${e.id}`, camera: e.camera, severity: 'alert', has_been_reviewed: seen.has(e.id), data: { detections: [e.id], objects: [e.label] } })));
    if (m.type === 'frigate/reviews/viewed') { for (const id of m.ids) seen.add(id.slice(4)); return { success: true }; }
    if (m.type === 'frigate/event/retain') { const e = events.find(x => x.id === m.event_id); if (e) e.retain_indefinitely = m.retain; return { success: true }; }
    if (m.type === 'frigate/events/get') return JSON.stringify(events.filter(e => m.cameras.includes(e.camera) && e.start_time < m.before && e.end_time > m.after).sort((a, b) => b.start_time - a.start_time).slice(0, m.limit || 100));
    if (m.type === 'frigate/recordings/get') {
      const out = []; for (let t = Math.floor(m.after / 10) * 10; t < m.before; t += 10) if (!off(m.camera, t * 1000)) out.push({ id: `r${t}`, start_time: t, end_time: Math.min(t + 10, Date.now() / 1000), duration: 10 }); return JSON.stringify(out);
    }
    if (m.type === 'frigate/recordings/summary') {
      const days = {}; for (let t = Date.now() - 7 * DAY; t <= Date.now() + 1; t += HOUR) { const d = new Date(t); if (off(m.camera, t)) continue; const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; (days[k] ||= []).push({ hour: pad(d.getHours()), duration: 3600, events: 1 }); }
      return JSON.stringify(Object.entries(days).reverse().map(([day, hours]) => ({ day, events: hours.length, hours })));
    }
    const pv = m.type === 'auth/sign_path' && /\/clips\/previews\/[^/]+\/(.*)$/.exec(m.path);
    if (pv) { const H = Math.floor(Date.now() / HOUR) * HOUR, n = h => `${(h + 100) / 1000}-${(h + HOUR) / 1000}.mp4`; return { path: pv[1] ? preview : `data:text/html,${encodeURIComponent(preview ? Array.from({ length: 168 }, (_, i) => `<a href="${n(H - (i + 1) * HOUR)}">${n(H - (i + 1) * HOUR)}</a>`).join('\n') : '')}` }; }
    if (m.type === 'auth/sign_path' && m.path.startsWith('/api/frigate/')) {
      const ev = /\/(?:thumbnail|snapshot)\/(.+)$/.exec(m.path)?.[1], e = ev && events.find(x => x.id === decodeURIComponent(ev));
      return { path: e ? cams[e.camera].replace(/#.*$/, '') : `${m.path}?authSig=demo` };
    }
  };
  // the camera's picture, as it would be at that time of day, with the clock a camera writes into its video (drawn on a canvas that answers as a video would)
  if (!customElements.get('ha-hls-player')) customElements.define('ha-hls-player', class extends HTMLElement {
    connectedCallback() {
      const [, cam, a] = /\/vod\/([^/]+)\/start\/(\d+)/.exec(this.url || '') || [], box = this.attachShadow?.({ mode: 'open' }), t0 = () => performance.now() / 1000; if (!box) return;
      let at = 0, since = null, speed = 1; const v = this.videoElement = document.createElement('canvas'), img = new Image(); v.width = 960; v.height = 540;
      const go = x => { at = x; if (since != null) since = t0(); }, now = () => at + (since == null ? 0 : (t0() - since) * speed);
      Object.defineProperties(v, { muted: { value: true, writable: true }, seeking: { value: false }, readyState: { value: 0, writable: true }, videoWidth: { value: 960 }, videoHeight: { value: 540 }, paused: { get: () => since == null },
        playbackRate: { get: () => speed, set: x => { go(now()); speed = x; } }, currentTime: { get: now, set: x => { go(x); draw(); } }, play: { value: async () => { if (since == null) since = t0(); } }, pause: { value: () => { at = now(); since = null; } } });
      box.innerHTML = `<style>:host{display:block;position:relative;width:100%;height:100%;overflow:hidden}canvas{display:block;width:100%;height:100%;object-fit:${this.fitMode || 'contain'}}</style>`; box.append(v);
      const draw = () => {
        const d = new Date(Number(a) * 1000 + now() * 1000), h = d.getHours(), g = v.getContext('2d'); if (!img.naturalWidth) return;
        g.filter = h < 7 || h > 18 ? 'grayscale(1) brightness(.6) contrast(1.2)' : 'none'; const k = Math.max(960 / img.naturalWidth, 540 / img.naturalHeight), w = img.naturalWidth * k, e = img.naturalHeight * k; g.drawImage(img, (960 - w) / 2, (540 - e) / 2, w, e);
        g.filter = 'none'; g.font = '600 20px ui-monospace,monospace'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), 480, 522); g.shadowBlur = 0;
      };
      img.onload = draw; img.src = (cams[cam] || '').replace(/#.*$/, ''); this._t = setInterval(draw, 500); setTimeout(() => { v.readyState = 4; if (this.autoPlay) v.play(); }, 200);
    }
    disconnectedCallback() { clearInterval(this._t); }
  });
  return { answer, events };
}
