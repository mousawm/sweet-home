// Sweet Home — View only: may a view-only user use a control? (pure, unit-tested; panels/access.js asks it)
// The rules, the most specific first:
//   1. every entity the control acts on is in `allowIds` (view_allow_entities): yes, whatever tab or card it is on
//   2. one of them is in `lockIds` (view_lock_entities): no, on every tab and card
//   3. the tap was in a card of `lockCards` (view_lock_cards): no; 'playback' there locks the cameras' recordings wherever they are opened
//   4. the tap was on a tab of `lockTabs` (view_lock_tabs): no
//   5. otherwise yes; but with `allow` (view_allow, an older setting kept from YAML): only the kinds of device it names
// `kind` null: nothing to guard (a refresh), always yes; 'system-unlock' (the header's View only chip): always the PIN.
// The PIN (and not being view only) are checked before this.

// a config list (a list, one value or nothing) → lowercase strings
export const viewList = v => (Array.isArray(v) ? v : v != null && v !== '' ? [v] : []).filter(x => x != null).map(x => String(x).trim().toLowerCase()).filter(Boolean);

export function viewMay({ kind, ids = [], tab = null, card = null, allow = null, lockTabs = [], lockCards = [], lockIds = [], allowIds = [] } = {}) {
  if (!kind) return true;
  if (kind === 'system-unlock') return false;
  const E = [].concat(ids || []).filter(x => x != null).map(x => String(x).toLowerCase()).filter(Boolean);
  if (E.length && E.every(id => allowIds.includes(id))) return true;
  if (E.some(id => lockIds.includes(id))) return false;
  if (card && lockCards.includes(card)) return false;
  if (kind === 'playback' && lockCards.includes('playback')) return false;
  if (tab && lockTabs.includes(tab)) return false;
  return allow == null || allow.includes(kind);
}
