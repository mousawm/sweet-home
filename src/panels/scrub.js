// Sweet Home — the picture while a recordings' time bar is dragged (the grid's bar and both of the player's): Frigate's small preview videos,
// one an hour for each camera, which jump to a moment at once; the recording itself takes over when the bar is let go. Where there is no preview
// (the hour still going on, an older integration) the recording follows the finger as fast as it can.
// P is the state of what plays (this._pb or this._pp): P.scrub 1 while dragged, 2 until the recording is there, 0 else; P.sv: each camera's preview.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { previewDir, previewPath, previewsOf, previewAt, toVideo } from '../playback.js';

const FRESH = 5 * 60e3, SLOW = 1500; // a jump that takes longer is given up for the newest one

export class ScrubPanels {
  // the previews each camera has: asked for when its recordings are opened, and again after 5 minutes (a new hour)
  _psList(P) {
    const B = (this._psBy ||= {});
    for (const { r } of P.cams) {
      const k = `${r.inst} ${r.cam}`, was = B[k]; if (was && Date.now() - was.at < FRESH) continue;
      const x = B[k] = { at: Date.now(), L: was?.L || [] };
      this._pbSign(previewDir(r)).then(u => fetch(u, { cache: 'no-store' })).then(a => (a.ok ? a.text() : '')).then(t => { x.L = previewsOf(t); }, () => {}); // none: the recording follows
    }
  }
  // the bar moved (not let go yet): P.at is the moment under the finger
  _psDrag(P) {
    if (!P.scrub) for (const x of Object.values(P.sv || {})) { x.seen = x.cv = false; x.busy = 0; } // what an earlier drag left
    P.scrub = 1; this._psList(P); this._psMove(P);
    // the finger rests on an hour without a preview: its recording is loaded
    clearTimeout(P.rest); P.rest = setTimeout(() => { if (P.scrub === 1 && this._pbOn(P) && (P.at < P.part?.a || P.at >= P.part?.b) && P.cams.some(c => !P.sv[c.id]?.f)) this._pbLoad(P); }, 300);
  }
  _psMove(P) {
    for (const c of P.cams) {
      const x = (P.sv ||= {})[c.id] ||= { c }, f = x.f = previewAt(this._psBy?.[`${c.r.inst} ${c.r.cam}`]?.L, P.at);
      if (f) { x.t = Math.min(Math.max(0, P.at - f.a), f.b - f.a) / 1000; this._psNext(P, x); } else if (P.scrub === 1) this._psFollow(P, c);
    }
    this._psSee(P);
  }
  // one jump at a time, then on to where the finger is by now
  _psNext(P, x) {
    const f = x.f, now = Date.now(); if (!f || !P.scrub || !this._pbOn(P) || (x.busy && now - x.busy < SLOW)) return;
    const v = x.v ||= this._psVideo(P, x); this._psHost(P, x);
    if (x.cur !== f) { // another hour: the last picture stays until its first one is there
      this._psKeep(x); x.cur = f; x.busy = now;
      this._pbSign(previewPath(x.c.r, f)).then(u => { if (x.cur !== f) return; if (P.scrub && this._pbOn(P)) { v.autoplay = true; v.src = u; } else this._psFree(x); }, () => this._psBad(P, x, f)); return;
    }
    if (v.readyState < 1) return;
    if (Math.abs(v.currentTime - x.t) < 0.4) { if (!v.seeking && v.readyState > 1) { x.busy = 0; x.seen = true; } return; }
    x.busy = now; v.currentTime = x.t;
  }
  _psVideo(P, x) {
    const v = document.createElement('video'), go = () => { x.busy = 0; this._psNext(P, x); this._psSee(P); };
    v.muted = v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.disableRemotePlayback = true;
    v.onloadeddata = () => { v.pause(); go(); }; v.onplaying = () => v.pause(); // it starts by itself only because a phone loads nothing before that
    v.onseeked = () => { if (x.cur) { x.seen = true; go(); } }; v.onerror = () => { if (x.cur && v.getAttribute('src')) this._psBad(P, x, x.cur); };
    return v;
  }
  _psBad(P, x, f) { f.bad = true; if (x.cur === f) { x.cur = null; x.busy = 0; x.seen = false; } if (P.scrub && this._pbOn(P)) this._psMove(P); }
  _psHost(P, x) {
    const h = this.shadowRoot.querySelector(`[data-live="${P.pre || 'pb'}s:${CSS.escape(x.c.id)}"]`);
    if (h && x.v && x.v.parentElement !== h) h.replaceChildren(x.pic ||= document.createElement('canvas'), x.v); return h;
  }
  // the picture shown, kept while its video goes
  _psKeep(x) {
    if (x.seen && x.v.videoWidth && x.v.readyState > 1) try { x.pic.width = x.v.videoWidth; x.pic.height = x.v.videoHeight; x.pic.getContext('2d').drawImage(x.v, 0, 0); x.cv = true; } catch (e) { /* not this browser */ }
    x.seen = false;
  }
  _psFree(x) { x.cur = null; x.busy = 0; x.seen = false; if (x.v?.getAttribute('src')) { x.v.removeAttribute('src'); x.v.load(); } }
  _psStop(P) { if (!P) return; clearTimeout(P.rest); P.scrub = 0; for (const x of Object.values(P.sv || {})) this._psFree(x); P.sv = {}; }
  // the preview lies over the recording while the bar is dragged, and after that until the recording shows the same moment
  _psSee(P) {
    if (!P.sv) return; let left = 0;
    for (const c of P.cams) {
      const x = P.sv[c.id]; if (!x) continue; const g = P.got[c.id], there = P.ok?.[c.id] || (g && P.at >= P.part?.a && P.at < P.part?.b && toVideo(g.P, P.at) == null);
      // several cameras: a preview still loading would keep the recordings waiting (a browser opens only a few connections)
      if (P.scrub !== 1 && P.cams.length > 1 && x.cur && (!P.scrub || !x.busy || Date.now() - P.rel > 800)) { this._psKeep(x); this._psFree(x); }
      const on = !!x.f && !!(x.seen || x.cv) && (P.scrub === 1 || (P.scrub === 2 && !there)); if (!there) left++;
      this._psHost(P, x)?.classList.toggle('on', on); x.v?.classList.toggle('w', !x.seen);
    }
    if (P.scrub === 2 && !left) P.scrub = 0;
  }
  // no preview of this moment: the recording itself, if its hour is loaded
  _psFollow(P, c) {
    const g = P.got[c.id], at = g && toVideo(g.P, P.at), v = at == null ? null : this._pbVideo(this.shadowRoot.querySelector(`[data-live="${P.pre || 'pb'}:${CSS.escape(c.id)}"]`)?.firstChild);
    if (!v || v.readyState < 1) return; v.onseeked = () => { if (P.scrub === 1 && !P.sv[c.id]?.f) this._psFollow(P, c); };
    if (!v.paused) v.pause(); if (!v.seeking && Math.abs(v.currentTime - at / 1000) > 0.3) v.currentTime = at / 1000;
  }
}
