// The demo's card editor (?editor=1): plain stand-ins for the form fields and the switch Home Assistant gives the card editor.
// Loaded before the test page, which has simpler ones for the tests.
const arr = x => (Array.isArray(x) ? x : x == null || x === '' ? [] : [x]);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const has = (list, x) => !list || arr(list).includes(x);
const nameOf = s => s.attributes?.friendly_name || s.entity_id;

// what can be picked in a field: [[value, label]], or null for a field that is typed
function choices(sel, hass) {
  if (sel.select) return sel.select.options.map(o => [String(o.value ?? o), o.label ?? o]);
  if (sel.area) return Object.values(hass.areas || {}).map(a => [a.area_id, a.name]);
  if (sel.device) return Object.values(hass.devices || {}).map(d => [d.id, d.name_by_user || d.name]);
  if (sel.entity) return Object.values(hass.states || {}).filter(s => has(sel.entity.domain, s.entity_id.split('.')[0]) && has(sel.entity.device_class, s.attributes?.device_class)).map(s => [s.entity_id, `${nameOf(s)} (${s.entity_id})`]).sort((a, b) => a[1].localeCompare(b[1]));
  return null;
}
// a dropdown; a value that isn't in its list is kept
function dropdown(list, value, first) {
  const s = el('select', {}, ...(first != null ? [new Option(first, '')] : []), ...list.map(([v, l]) => new Option(l, v)));
  if (value && !list.some(([v]) => v === String(value))) s.append(new Option(value, value));
  s.value = value ?? ''; return s;
}

let ids = 0;
customElements.define('ha-form', class extends HTMLElement {
  set schema(v) { this._s = v; this._draw(); } get schema() { return this._s; }
  set data(v) { const same = this._d && JSON.stringify(v) === JSON.stringify(this._d); this._d = { ...v }; if (!same) this._draw(); } get data() { return this._d; }
  _put(name, value) { this._d = { ...this._d, [name]: value }; this._draw(); this.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...this._d } } })); }
  _draw() {
    if (!this._s || !this._d) return; this.classList.add('df');
    this.replaceChildren(...this._s.map(f => (f.type === 'grid' ? el('div', { className: 'dfg' }, ...f.schema.map(x => this._field(x))) : this._field(f))));
  }
  _field(f) {
    const sel = f.selector || {}, v = this._d[f.name], put = x => this._put(f.name, x), kind = Object.values(sel)[0] || {}, hass = this.hass || window.hassObj, list = choices(sel, hass);
    const label = this.computeLabel ? this.computeLabel(f) : f.name, help = this.computeHelper?.(f), many = !!kind.multiple; let box, row = 'dff';
    if (sel.boolean) { box = el('input', { type: 'checkbox', className: 'dsw', checked: !!v, onchange: () => put(box.checked) }); row = 'dff on'; }
    else if (list && many && kind.mode === 'list') box = el('div', { className: 'dfl' }, ...list.map(([x, l]) => { const c = el('input', { type: 'checkbox', checked: arr(v).map(String).includes(x), onchange: () => put(list.map(y => y[0]).filter(y => (y === x ? c.checked : arr(v).map(String).includes(y)))) }); return el('label', {}, c, l); }));
    else if (list && many) {
      const now = arr(v), add = dropdown(list.filter(([x]) => !now.includes(x)), '', 'Add…'); add.onchange = () => add.value && put([...now, add.value]); add.setAttribute('aria-label', label);
      box = el('div', { className: 'dfm' }, ...now.map(x => el('button', { type: 'button', title: 'Remove', onclick: () => put(now.filter(y => y !== x)) }, `${sel.entity && hass.states[x] ? nameOf(hass.states[x]) : list.find(y => y[0] === x)?.[1] ?? x} ✕`)), add);
    } else if (list && kind.custom_value) { const dl = el('datalist', { id: `dfd${++ids}` }, ...list.map(([x, l]) => new Option(l, x))), inp = el('input', { type: 'text', value: v ?? '', onchange: () => put(inp.value.trim()) }); inp.setAttribute('list', dl.id); inp.setAttribute('aria-label', label); box = el('span', {}, inp, dl); }
    else if (list) { box = dropdown(list, v, list.some(([x]) => x === '') ? null : sel.select ? (v == null || v === '' ? '' : null) : '—'); box.onchange = () => put(box.value); }
    else if (sel.color_rgb) { const hex = arr(v).length === 3 ? '#' + v.map(x => x.toString(16).padStart(2, '0')).join('') : '#888888'; box = el('input', { type: 'color', value: hex, onchange: () => put([1, 3, 5].map(i => parseInt(box.value.slice(i, i + 2), 16))) }); row = 'dff on'; }
    else if (sel.number && kind.mode === 'slider') {
      const out = el('output', { textContent: `${v ?? ''} ${kind.unit_of_measurement || ''}` });
      box = el('input', { type: 'range', min: kind.min, max: kind.max, step: kind.step ?? 1, value: v ?? kind.min, oninput: () => { out.textContent = `${box.value} ${kind.unit_of_measurement || ''}`; }, onchange: () => put(Number(box.value)) }); box.name = f.name; box.setAttribute('aria-label', label);
      box = el('span', { className: 'dfr' }, box, out);
    }
    else if (sel.number) { box = el('input', { type: 'number', min: kind.min ?? '', max: kind.max ?? '', step: kind.step ?? 'any', value: v ?? '', onchange: () => put(box.value === '' ? undefined : Number(box.value)) }); }
    else box = el('input', { type: kind.type === 'password' ? 'password' : 'text', value: Array.isArray(v) ? v.join(', ') : v ?? '', onchange: () => put(kind.multiple ? box.value.split(',').map(x => x.trim()).filter(Boolean) : box.value) });
    if ('value' in box) box.name = f.name;
    const wrap = el(box.matches('div') ? 'div' : 'label', { className: row }, el('span', { className: 'dfn', textContent: label }), box);
    if (help) wrap.append(el('small', { textContent: help }));
    return wrap;
  }
});
customElements.define('ha-switch', class extends HTMLElement {
  constructor() { super(); this._i = el('input', { type: 'checkbox', className: 'dsw' }); this._i.addEventListener('change', e => { e.stopPropagation(); this.dispatchEvent(new Event('change', { bubbles: true })); }); }
  connectedCallback() { if (!this._i.isConnected) this.append(this._i); const l = this.getAttribute('aria-label'); if (l) this._i.setAttribute('aria-label', l); }
  set checked(v) { this._i.checked = !!v; } get checked() { return this._i.checked; }
  set disabled(v) { this._i.disabled = !!v; } get disabled() { return this._i.disabled; }
});
// the editor opens in its Simple view the first time
try { if (localStorage.getItem('sweet-home-editor-simple') == null) localStorage.setItem('sweet-home-editor-simple', '1'); } catch (e) { /* no storage: every setting is shown */ }
