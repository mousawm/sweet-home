// A pretend Frigate: recordings and events of the made-up cameras, and the player that shows them (also used by the browser tests).
// answer(m): what its Home Assistant integration says to the card (undefined: not a question for it).
const DAY = 864e5, HOUR = 36e5, pad = n => String(n).padStart(2, '0');
// cams: { <Frigate's camera name>: its picture }; walks: [[camera, when, seconds, label, name]]; gaps: { <camera>: [from hour, to hour] } (nothing recorded)
export function frigate({ cams, walks, gaps = {} }) {
  const events = walks.map(([camera, t, sec, label, name], i) => ({ id: `${Math.round(t / 1000)}.${i}-demo`, camera, label, sub_label: name || null, start_time: t / 1000, end_time: t / 1000 + sec, has_clip: true, has_snapshot: true })).filter(e => e.end_time * 1000 < Date.now());
  const off = (c, t) => { const g = gaps[c], h = new Date(t).getHours(); return !!g && h >= g[0] && h < g[1]; };
  const answer = m => {
    if (m.type === 'frigate/events/get') return JSON.stringify(events.filter(e => m.cameras.includes(e.camera) && e.start_time < m.before && e.end_time > m.after).sort((a, b) => b.start_time - a.start_time).slice(0, m.limit || 100));
    if (m.type === 'frigate/recordings/get') {
      const out = []; for (let t = Math.floor(m.after / 10) * 10; t < m.before; t += 10) if (!off(m.camera, t * 1000)) out.push({ id: `r${t}`, start_time: t, end_time: Math.min(t + 10, Date.now() / 1000), duration: 10 }); return JSON.stringify(out);
    }
    if (m.type === 'frigate/recordings/summary') {
      const days = {}; for (let t = Date.now() - 7 * DAY; t <= Date.now() + 1; t += HOUR) { const d = new Date(t); if (off(m.camera, t)) continue; const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; (days[k] ||= []).push({ hour: pad(d.getHours()), duration: 3600, events: 1 }); }
      return JSON.stringify(Object.entries(days).reverse().map(([day, hours]) => ({ day, events: hours.length, hours })));
    }
    if (m.type === 'auth/sign_path' && m.path.startsWith('/api/frigate/')) {
      const ev = /\/(?:thumbnail|snapshot)\/(.+)$/.exec(m.path)?.[1], e = ev && events.find(x => x.id === decodeURIComponent(ev));
      return { path: e ? cams[e.camera].replace(/#.*$/, '') : `${m.path}?authSig=demo` };
    }
  };
  if (!customElements.get('ha-hls-player')) customElements.define('ha-hls-player', class extends HTMLElement {
    // the camera's picture, as it would be at that time of day, with the clock a camera writes into its video
    connectedCallback() {
      const [, cam, a] = /\/vod\/([^/]+)\/start\/(\d+)/.exec(this.url || '') || [], box = this.attachShadow?.({ mode: 'open' }), t0 = () => performance.now() / 1000; if (!box) return;
      let at = 0, since = null; const v = this.videoElement = { muted: true, seeking: false, readyState: 0, get paused() { return since == null; }, get currentTime() { return at + (since == null ? 0 : t0() - since); }, set currentTime(x) { at = x; if (since != null) since = t0(); draw(); }, async play() { if (since == null) since = t0(); }, pause() { at = this.currentTime; since = null; } };
      box.innerHTML = `<style>:host{display:block;position:relative;width:100%;height:100%;overflow:hidden}img{width:100%;height:100%;object-fit:${this.fitMode || 'contain'}}span{position:absolute;right:10px;bottom:8px;font:600 11px ui-monospace,monospace;color:#fff;text-shadow:0 1px 2px #000}</style><img alt="" src="${(cams[cam] || '').replace(/#.*$/, '')}"><span></span>`;
      const draw = () => { const d = new Date(Number(a) * 1000 + v.currentTime * 1000), h = d.getHours(), night = h < 7 || h > 18; box.querySelector('img').style.filter = night ? 'grayscale(1) brightness(.6) contrast(1.2)' : ''; box.querySelector('span').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
      draw(); this._t = setInterval(draw, 500); setTimeout(() => { v.readyState = 4; if (this.autoPlay) v.play(); }, 200);
    }
    disconnectedCallback() { clearInterval(this._t); }
  });
  return { answer, events };
}
