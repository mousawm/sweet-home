// Tabs and cards hidden from some people (`hide_tabs`, `hide_cards`: the same shape): everyone who is not an admin, or people by name or id. The person's own list wins.
// It tidies the dashboard for them; it is no lock (they may still reach the devices elsewhere): that is View only.
// Pure, unit-tested; the card's _tabHidden and _cardHidden ask it.
const list = x => (Array.isArray(x) ? x : x ? [x] : []).map(String).filter(k => k && k !== 'home'); // the Home tab always shows
export const OTHERS = 'non_admins';
// the setting in one shape: { who: [tabs] }; a plain list is for everyone who is not an admin
export function hideTabs(c) {
  if (Array.isArray(c) || typeof c === 'string') c = { [OTHERS]: c };
  return Object.fromEntries(Object.entries(c && typeof c === 'object' ? c : {}).map(([k, v]) => [k, list(v)]));
}
// the tabs hidden for the person signed in
export function tabsHiddenFor(c, user) {
  const H = hideTabs(c); if (!user) return [];
  const me = [user.id, user.name].filter(Boolean).map(x => String(x).toLowerCase()), own = Object.keys(H).find(k => k !== OTHERS && me.includes(k.toLowerCase()));
  return own ? H[own] : user.is_admin ? [] : H[OTHERS] || [];
}
