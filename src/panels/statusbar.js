// Sweet Home — the phone's status bar over the card: with Home Assistant's own top bar hidden (kiosk mode, the card's or the plugin's), the card
// reaches up behind the clock (the `bar` attribute: styles.js), and the app draws the status bar's icons for the card's colors (src/statusbar.js).
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { kioskHosts } from '../kiosk.js';
import { rgbOf, barColor, barKept, barTell, overColor } from '../statusbar.js';

const DIALOGS = ['show-dialog', 'hass-more-info', 'dialog-closed']; // Home Assistant's: one that fills the phone's screen brings its own color

export class StatusBarPanels {
  // on every hass update (looked at again at most every 2 s, or when Home Assistant has put its own color back); `now`: at once
  _barSync(now) {
    const bar = this._solo ? null : this.shadowRoot?.querySelector('.sbw'); if (!bar || !this.isConnected) return;
    const t = Date.now(); if (!now && t - (this._barT || 0) < 2000 && barKept(this)) return;
    const me = this.getBoundingClientRect(); if (!me.width) return; // not drawn (a hidden view)
    this._barT = t;
    const head = kioskHosts(this).root?.shadowRoot?.querySelector('.header'), sat = parseFloat(getComputedStyle(this).getPropertyValue('--sat')) || 0;
    const y = me.top + window.scrollY + (this._barUp || 0); // where the card starts on the page
    const hid = head && head.getBoundingClientRect().height < 2;
    const up = !hid || y > sat + 1 ? null : y < -1 ? this._barUp || 0 : Math.max(0, y); // (above the page: a dialog holds the page still, as it was)
    // `fixed`: a Home Assistant theme's page picture that stays still while the page scrolls
    const as = up == null ? null : /\bfixed\b/.test(this._haSet?.['--sh-ha-page'] || '') ? 'fixed' : '';
    if (this.getAttribute('bar') !== as) { if (as == null) this.removeAttribute('bar'); else this.setAttribute('bar', as); }
    if (Math.abs((up || 0) - (this._barUp || 0)) > 0.5) { this._barUp = up || 0; this.style.setProperty('--up', `${this._barUp}px`); }
    this._barTell(up == null ? null : barColor((sat && overColor(this, sat / 2)) || rgbOf(getComputedStyle(bar).color)));
  }
  // the app reads the colors again when it is told to: as soon as it can be (Home Assistant's link to it comes with the first hass)
  _barTell(color) {
    if (barTell(this, color)) this._barNews = true;
    const app = this._hass?.auth?.external; if (this._barNews && app?.fireMessage) { this._barNews = false; app.fireMessage({ type: 'theme-update' }); }
  }
  _barOn() {
    if (this._solo) return;
    const soon = () => { clearTimeout(this._barT1); clearTimeout(this._barT2); this._barT1 = setTimeout(() => this._barSync(true), 300); this._barT2 = setTimeout(() => this._barSync(true), 1200); };
    if (!this._barH) { this._barH = soon; for (const e of DIALOGS) window.addEventListener(e, soon); window.addEventListener('resize', soon); }
    this._barSync(true); soon(); // Home Assistant's page can arrive just after the card
  }
  _barOff() {
    clearTimeout(this._barT1); clearTimeout(this._barT2);
    if (this._barH) { for (const e of DIALOGS) window.removeEventListener(e, this._barH); window.removeEventListener('resize', this._barH); this._barH = null; }
    setTimeout(() => { if (!this.isConnected) this._barTell(null); }, 400); // moved, or replaced by a new card: no flash in between
  }
}
