/*
 * Sweet Home — translations.
 * `t('English text', a, b…)` returns the text in the card's language ({0}, {1}… are filled in). Text without a
 * translation stays English. The language is the card's `language` option, else the user's Home Assistant language.
 * Each translation is a file of its own (src/lang/<code>.js → dist/sweet-home-lang-<code>.js), downloaded only by those who
 * use it: `loadLang` fetches it, and the card and the editor wait for it before they draw. A new text needs a line in every
 * one of them (the model tests check it). Arabic (and the other right-to-left languages) also turn the layout around.
 */
import { loadFile } from './files.js';

// the languages to pick from in the card editor, each in its own name
export const LANGS = [['en', 'English'], ['de', 'Deutsch'], ['es', 'Español'], ['fr', 'Français'], ['it', 'Italiano'], ['nl', 'Nederlands'], ['pt', 'Português'], ['tr', 'Türkçe'], ['ar', 'العربية']];
// the translations downloaded so far, by code
export const DICTS = {};
const codeOf = lang => String(lang || 'en').toLowerCase().split('-')[0], FAILED = {};
let DICT = null, LANG = 'en';
export function setLang(lang) { LANG = String(lang || 'en').toLowerCase(); DICT = DICTS[codeOf(LANG)] || null; }
// Downloads a language's file when it is needed: null when there is nothing to wait for (English, a language without a
// translation, one already here), else a promise that is done once `t` can use it. A file that can't be had leaves the text
// in English until the page is loaded again.
export function loadLang(lang) {
  const c = codeOf(lang);
  if (c === 'en' || DICTS[c] || FAILED[c] || !LANGS.some(l => l[0] === c)) return null;
  return loadFile(`lang-${c}`, `./lang/${c}.js`).then(m => { DICTS[c] = m.default; }, e => { FAILED[c] = true; console.warn(e.message); }).then(() => { if (codeOf(LANG) === c) setLang(LANG); });
}
export const lang = () => LANG;
// the language the card is shown in: one it has a translation for, else English
export const uiLang = () => (DICT ? LANG : 'en');
export const isRTL = () => /^(ar|he|fa|ur)/.test(LANG);
export function t(s, ...a) {
  let x = (DICT && DICT[s]) ?? s;
  for (let i = 0; i < a.length; i++) x = x.split(`{${i}}`).join(String(a[i]));
  return x;
}
