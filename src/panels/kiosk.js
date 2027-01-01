// Sweet Home — kiosk mode on the card: works out what to hide for the person looking now (src/kiosk.js) and hides it.
// The way out: hold the 3D view's title for half a second. An admin gets Home Assistant's bars back for a minute;
// anyone else needs the View only PIN (view_pin), or can't. The URL ?disable_km (or ?kiosk=off) also turns it off.
// Methods of the card (installed on SweetHomeCard.prototype in card.js): `this` is the card.
import { t as tr } from '../i18n.js';
import { devType, E } from '../core.js';
import { kioskConfig, kioskDecide, kioskApply, kioskHosts, dashConfig, kioskPlugin, kioskTile } from '../kiosk.js';

const PEEK_SECS = 60;

export class KioskPanels {
  // the kiosk-mode plugin's status, for the card editor: { plugin, dashKiosk }
  // (looked up again at most every 2 s: hass arrives many times a second)
  _kioskEnv(fresh) {
    const now = Date.now(), c = this._kioskEnvC;
    if (!fresh && c && now - c.t < 2000) return c;
    return (this._kioskEnvC = { t: now, plugin: kioskPlugin(), dashKiosk: !!dashConfig(kioskHosts(this))?.kiosk_mode });
  }
  _kioskDecision() {
    const K = kioskConfig(this._config?.kiosk), env = this._kioskEnv();
    return kioskDecide(this._config?.kiosk, {
      user: this._hass?.user, device: devType(), entityState: K?.entity ? this._hass?.states?.[K.entity]?.state : undefined,
      search: location.search, editing: !!this._editing, plugin: env.plugin, dashKiosk: env.dashKiosk, peek: Date.now() < (this._kioskPeekUntil || 0),
    });
  }
  // hide or show Home Assistant's bars (on every hass update: cheap when nothing changed)
  _kiosk() {
    if (!this.isConnected) return;
    // nothing asked and nothing hidden: nothing to do
    if (!this._config?.kiosk && !this._kioskNow?.header && !this._kioskNow?.sidebar && !/[?&](kiosk|hide_header|hide_sidebar)\b/.test(location.search)) return;
    const d = this._kioskDecision(); this._kioskNow = d;
    if (kioskApply(this, d)) this._barSync(true); // the card is (or is no longer) what lies behind the phone's status bar
    // Home Assistant's page can arrive after the card: try again a few times until its header is found
    if ((d.header || d.sidebar) && !kioskHosts(this).root && (this._kioskTries = (this._kioskTries || 0) + 1) < 10) {
      clearTimeout(this._kioskT); this._kioskT = setTimeout(() => this._kiosk(), 500);
    }
  }
  // the kiosk entity as a tile in the Modes card: admins only (anyone else could tap their way out of kiosk mode), when
  // it can be switched (input_boolean / switch), exists, and is not one of the Modes already. '' when not shown.
  _kioskTile() {
    const id = kioskTile(this._config?.kiosk);
    return id && this._hass?.user?.is_admin && this._hass?.states?.[id] && !E.modes.some(m => m[0] === id) ? id : '';
  }
  _kioskOff() { clearTimeout(this._kioskT); clearTimeout(this._kioskPeekT); this._kioskTries = 0; kioskApply(this, null); }
  // is something hidden for this person (the title can be held to get the bars back)?
  _kioskOn() { const d = this._kioskNow; return !!d && (d.header || d.sidebar); }
  // held title: the bars come back for a minute (admins), or after the PIN (anyone else, with view_pin set)
  _kioskPeek() {
    const show = () => {
      this._kioskPeekUntil = Date.now() + PEEK_SECS * 1000; this._kiosk(); this.haptic('success');
      this._toast(tr('Home Assistant’s bars are back for {0} s', PEEK_SECS));
      clearTimeout(this._kioskPeekT); this._kioskPeekT = setTimeout(() => { this._kioskPeekUntil = 0; this._kiosk(); }, PEEK_SECS * 1000 + 50);
      return true;
    };
    if (this._hass?.user?.is_admin || this._unlocked?.()) return show();
    if (!this._viewPin?.()) { this.haptic('failure'); this._toast(tr('Kiosk mode: ask an admin'), true); return false; }
    this._openViewPin(ok => (ok ? show() : false));
    return false;
  }
}
