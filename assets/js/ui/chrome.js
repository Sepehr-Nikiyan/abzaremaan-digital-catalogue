import { $, $$ } from '../core/dom.js';
import { esc } from '../core/format.js';
import { D } from '../core/catalog.js';
import { ic } from './icons.js';
import { applyTheme } from './theme.js';

/* ---------- هدر / فوتر / ناوبری ---------- */
const NAV = [
  ['home', 'خانه', 'home', '#/'], ['categories', 'دسته‌بندی‌ها', 'grid', '#/categories'],
  ['products', 'محصولات', 'box', '#/products'], ['finder', 'راهنمای انتخاب چسب', 'wand', '#/finder'],
  ['compare', 'مقایسه', 'compare', '#/compare'], ['favorites', 'علاقه‌مندی‌ها', 'heart', '#/favorites'],
  ['about', 'تماس و درباره ما', 'phone', '#/about']
];
const MNAV = ['home', 'categories', 'products', 'finder', 'compare'];
export function buildChrome() {
  const b = D.brand;
  $('#hdr').innerHTML = `<div class="container hdr-in">
      <a class="logo" href="#/"><span class="logo-img-wrap"><img class="logo-img" src="assets/img/logo.svg" alt="" width="95" height="40"><img class="logo-img logo-img-dark" src="assets/img/logo.svg" alt="" aria-hidden="true" width="95" height="40"></span></a>
      <button class="search-trigger" data-act="search" aria-label="جستجو">${ic('search', 18)}<span>جستجوی محصول، نوع چسب، جنس سطح...</span><kbd>Ctrl K</kbd></button>
      <div class="hdr-act">
        <a class="icon-btn" href="#/compare" title="مقایسه" aria-label="مقایسه">${ic('compare')}<i class="cnt js-cmp"></i></a>
        <a class="icon-btn" href="#/favorites" title="علاقه‌مندی‌ها" aria-label="علاقه‌مندی‌ها">${ic('heart')}<i class="cnt js-fav"></i></a>
        <a class="icon-btn m-only" href="#/about" aria-label="تماس">${ic('phone')}</a>
        <button class="icon-btn" id="themeBtn" data-act="theme" aria-label="تغییر تم"></button>
      </div></div>
      <div class="tabs-bar"><div class="container tabs-in">${NAV.map(n => `<a class="tab" data-p="${n[0]}" href="${n[3]}">${ic(n[2], 18)}${n[1]}${n[0] === 'compare' ? '<i class="tcnt js-cmp"></i>' : n[0] === 'favorites' ? '<i class="tcnt js-fav"></i>' : ''}</a>`).join('')}</div></div>`;
  $('#mnav').innerHTML = NAV.filter(n => MNAV.includes(n[0])).map(n => `<a data-p="${n[0]}" href="${n[3]}">${ic(n[2], 22)}<span>${n[0] === 'finder' ? 'راهنما' : n[0] === 'categories' ? 'دسته‌بندی‌' : n[1]}</span>${n[0] === 'compare' ? '<i class="cnt js-cmp"></i>' : ''}</a>`).join('');
  $('#ftr').innerHTML = `<div class="container"><div class="ftr-grid">
      <div><a class="logo logo-footer" href="#/"><span class="logo-img-wrap"><img class="logo-img" src="assets/img/logo.svg" alt="${esc(b.name)}" width="95" height="40"><img class="logo-img logo-img-dark" src="assets/img/logo.svg" alt="" aria-hidden="true" width="95" height="40"></span></a><p>${esc(b.about)}</p></div>
      <div><h4>دسترسی سریع</h4><ul>${NAV.map(n => `<li><a href="${n[3]}">${n[1]}</a></li>`).join('')}</ul></div>
      <div><h4>تماس با ما</h4><ul><li>${ic('phone', 14)} <a href="tel:${esc(b.phoneLink)}">${esc(b.phone)}</a></li><li>${ic('mail', 14)} ${esc(b.email)}</li><li>${ic('pin', 14)} ${esc(b.address)}</li><li>${ic('clock', 14)} ${esc(b.hours)}</li></ul></div>
    </div><div class="ftr-bottom">© ${esc(b.name)} — کلیه حقوق محفوظ است. قیمت‌ها در کاتالوگ درج نشده‌اند؛ جهت استعلام تماس بگیرید.</div></div>`;
  applyTheme(document.documentElement.dataset.theme || 'light');
}
export function setActive(page) {
  const p = page === 'product' ? 'products' : page;
  $$('[data-p]').forEach(a => a.classList.toggle('active', a.dataset.p === p));
}