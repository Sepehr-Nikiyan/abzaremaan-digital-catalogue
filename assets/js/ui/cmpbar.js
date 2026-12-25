import { $, $$ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { store } from '../core/storage.js';
import { prod, MAX } from '../core/catalog.js';
import { state } from '../core/state.js';
import { parseHash } from '../core/url.js';
import { ic } from './icons.js';
import { visual } from './visual.js';
import { toast } from './toast.js';

/* ---------- علاقه‌مندی / مقایسه ---------- */
export function toggleFav(id) {
  const i = state.fav.indexOf(id);
  if (i > -1) { state.fav.splice(i, 1); toast('از علاقه‌مندی‌ها حذف شد'); }
  else { state.fav.push(id); toast('به علاقه‌مندی‌ها اضافه شد'); }
  store.set('fav', state.fav);
}
export function toggleCompare(id) {
  const i = state.cmp.indexOf(id);
  if (i > -1) { state.cmp.splice(i, 1); toast('از مقایسه حذف شد'); }
  else {
    if (state.cmp.length >= MAX) { toast(`حداکثر ${fa(MAX)} محصول را می‌توان مقایسه کرد`); return; }
    state.cmp.push(id); toast(`به مقایسه اضافه شد (${fa(state.cmp.length)} از ${fa(MAX)})`);
  }
  store.set('cmp', state.cmp);
}
export function pushRecent(id) {
  state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 8); store.set('recent', state.recent);
}

export function refreshStates() {
  $$('[data-product-color]').forEach(element => {
    element.style.setProperty('--pc', element.dataset.productColor);
  });
  $$('[data-badge-color]').forEach(element => {
    if (/^#[\da-f]{6}$/i.test(element.dataset.badgeColor || '')) {
      element.style.setProperty('--badge-color', element.dataset.badgeColor);
    }
  });
  $$('[data-act="fav"]').forEach(b => {
    const on = state.fav.includes(b.dataset.id); b.classList.toggle('on', on);
    const s = $('span', b); if (s) s.textContent = on ? 'ذخیره شد' : 'ذخیره';
  });
  $$('[data-act="compare"]').forEach(b => {
    const on = state.cmp.includes(b.dataset.id); b.classList.toggle('on', on);
    const s = $('span', b); if (s) s.textContent = on ? 'در مقایسه' : 'مقایسه';
  });
  const set = (sel, n) => $$(sel).forEach(e => { e.textContent = n ? fa(n) : ''; e.dataset.n = n; });
  set('.js-cmp', state.cmp.length); set('.js-fav', state.fav.length);
  renderBar();
}
export function renderBar() {
  const bar = $('#cmpBar'), page = parseHash().parts[0];
  if (!state.cmp.length || page === 'compare') { bar.classList.remove('show'); return; }
  bar.innerHTML = `<div class="cmpbar-in">
      <div class="cmpbar-items">${state.cmp.map(id => { const p = prod(id); return `<div class="cmpbar-item" title="${esc(p.name)}">${visual(p)}<button data-act="uncompare" data-id="${id}" aria-label="حذف">${ic('x', 11)}</button></div>`; }).join('')}
      ${Array.from({ length: MAX - state.cmp.length }, () => `<div class="cmpbar-item empty">${ic('plus', 16)}</div>`).join('')}</div>
      <div class="cmpbar-txt"><b>${fa(state.cmp.length)}</b> از ${fa(MAX)} محصول انتخاب شده</div>
      <div class="cmpbar-act"><button class="btn btn-ghost btn-sm" data-act="clear-compare">پاک کردن</button><a class="btn btn-primary btn-sm" href="#/compare">${ic('compare', 16)} مقایسه</a></div></div>`;
  bar.classList.add('show');
}