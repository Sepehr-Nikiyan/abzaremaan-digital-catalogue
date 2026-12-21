import { $ } from '../core/dom.js';
import { store } from '../core/storage.js';
import { ic } from './icons.js';

/* ---------- تم ---------- */
export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  store.set('theme', t);
  const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#1f2023' : '#ffffff';
  const b = $('#themeBtn'); if (b) { b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); b.title = t === 'dark' ? 'تم روشن' : 'تم تاریک'; }
}