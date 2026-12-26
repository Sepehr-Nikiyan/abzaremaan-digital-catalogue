import { $, $$ } from '../core/dom.js';
import { fa, esc, norm } from '../core/format.js';
import { D, catCount } from '../core/catalog.js';
import { ic } from '../ui/icons.js';
import { card, hscroll, initHS, emptyBox, catIcon } from '../ui/components.js';
import { refreshStates } from '../ui/cmpbar.js';

/* --- دسته‌بندی‌ها --- */
let cf = '', cq = '', catIO;
const ROW = 8;

const catBlock = c => {
  const ps = D.products.filter(p => p.cat === c.id);
  return `<section class="section cat-block"><div class="sec-head"><div><h2>${esc(c.name)} <small class="category-name-en">${esc(c.en)}</small></h2><p>${esc(c.desc)}</p></div><button class="link-more" data-act="ccat" data-cat="${c.id}">مشاهده همه (${fa(ps.length)}) ${ic('arrowL', 18)}</button></div>
    ${hscroll(ps.slice(0, ROW).map(p => card(p)).join(''), '', 'pc')}</section>`;
};

export function categoriesPage(q) {
  cf = D.categories.some(c => c.id === q.cat) ? q.cat : '';
  cq = '';
  return `<div class="container"><div class="page-head"><h1>دسته‌بندی محصولات</h1><p>نوع چسب مورد نظر خود را انتخاب کنید.</p></div>
      <div class="cat-bar">
        <div class="input-wrap cat-search">${ic('search', 18)}<input id="cq" class="input" type="search" placeholder="جستجوی دسته‌بندی..." autocomplete="off"></div>
        <button class="btn btn-ghost cat-pick" data-act="catpick">${ic('grid', 18)}<span id="catpickT"></span></button>
      </div>
      <div id="cbody"></div></div>`;
}

export function renderCats() {
  if (catIO) catIO.disconnect();
  const t = norm(cq);
  const list = t ? D.categories.filter(c => norm(c.name + ' ' + c.en).includes(t)) : D.categories;
  const cur = cf && D.categories.find(c => c.id === cf);
  $('#catpickT').textContent = cur ? cur.name : `همه دسته‌بندی‌ها (${fa(D.categories.length)})`;
  const body = $('#cbody');
  if (!cf) {
    const rows = list.filter(c => catCount(c.id) > 0);
    if (!rows.length) body.innerHTML = emptyBox('search', 'دسته‌ای پیدا نشد', 'عبارت دیگری را جستجو کنید.');
    else {
      let n = 0;
      const sentinel = document.createElement('div'); sentinel.className = 'cat-sentinel';
      body.innerHTML = ''; body.append(sentinel);
      catIO = new IntersectionObserver(es => {
        if (!es[0].isIntersecting || n >= rows.length) return;
        sentinel.insertAdjacentHTML('beforebegin', rows.slice(n, n + 10).map(catBlock).join(''));
        n += 10; initHS(); refreshStates();
        if (n >= rows.length) { catIO.disconnect(); sentinel.remove(); }
      }, { rootMargin: '600px' });
      catIO.observe(sentinel);
    }
  } else {
    const c = D.categories.find(x => x.id === cf), ps = D.products.filter(p => p.cat === cf);
    body.innerHTML = `<section class="section category-section">
        <div class="cat-hero"><span class="cat-ic">${catIcon(c, 42)}</span><div><h2>${esc(c.name)} <small>${esc(c.en)}</small></h2><p>${esc(c.desc)}</p></div><span class="chip">${fa(ps.length)} محصول</span></div>
        <div class="pgrid category-products">${ps.map(p => card(p)).join('')}</div>
        <p class="category-filter-link"><a class="btn btn-ghost" href="#/products?cat=${c.id}">فیلتر و مرتب‌سازی پیشرفته ${ic('arrowL', 16)}</a></p></section>`;
  }
  initHS();
  history.replaceState(null, '', '#/categories' + (cf ? '?cat=' + cf : ''));
  refreshStates();
}

let cdlg;

function fillPicker(v) {
  const t = norm(v);
  const list = t ? D.categories.filter(c => norm(c.name + ' ' + c.en).includes(t)) : D.categories;
  const tile = (id, category, name, n) => `<button type="button" class="ctile${cf === id ? ' on' : ''}" data-cat="${id}">${catIcon(category, 24)}<span><b>${esc(name)}</b><small>${fa(n)} محصول</small></span></button>`;
  const allTile = t ? '' : `<button type="button" class="ctile${cf ? '' : ' on'}" data-cat="">${ic('grid', 22)}<span><b>همه دسته‌بندی‌ها</b><small>${fa(D.products.length)} محصول</small></span></button>`;
  $('#cpList').innerHTML = allTile + list.map(c => tile(c.id, c, c.name, catCount(c.id))).join('') ||
    `<p class="category-empty">دسته‌ای پیدا نشد.</p>`;
}

function openCatPicker() {
  if (!cdlg) {
    cdlg = document.createElement('dialog');
    cdlg.className = 'inq catdlg';
    cdlg.setAttribute('aria-label', 'انتخاب دسته‌بندی');
    cdlg.innerHTML = `<div class="inq-in"><button type="button" class="inq-x" data-x aria-label="بستن">${ic('x', 18)}</button>
      <h3>انتخاب دسته‌بندی</h3>
      <div class="input-wrap">${ic('search', 18)}<input id="cpq" class="input" type="search" placeholder="جستجو..." autocomplete="off"></div>
      <div id="cpList" class="cp-list"></div></div>`;
    cdlg.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]');
      if (b) {
        cf = b.dataset.cat;
        cq = '';
        const input = $('#cq');
        if (input) input.value = '';
        cdlg.close();
        renderCats();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.target === cdlg || e.target.closest('[data-x]')) cdlg.close();
    });
    cdlg.addEventListener('input', e => {
      if (e.target.id === 'cpq') fillPicker(e.target.value);
    });
    cdlg.addEventListener('close', () => { document.body.style.overflow = ''; });
    document.body.append(cdlg);
  }
  $('#cpq', cdlg).value = '';
  fillPicker('');
  document.body.style.overflow = 'hidden';
  cdlg.showModal();
}

export function searchCats(v) { cq = v; cf = ''; renderCats(); }
export const actions = {
  ccat(t) { cf = t.dataset.cat; renderCats(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  catpick: openCatPicker
};