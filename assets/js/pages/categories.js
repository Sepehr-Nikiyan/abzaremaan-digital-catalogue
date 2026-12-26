import { $ } from '../core/dom.js';
import { fa, esc, norm } from '../core/format.js';
import { D, catCount } from '../core/catalog.js';
import { ic } from '../ui/icons.js';
import { catIcon, emptyBox } from '../ui/components.js';

let cq = '';

export function categoriesPage() {
  cq = '';
  return `<div class="container"><div class="page-head"><h1>دسته‌بندی محصولات</h1><p>نوع چسب مورد نظر خود را انتخاب کنید.</p></div>
      <div class="cat-bar">
        <div class="input-wrap cat-search">${ic('search', 18)}<input id="cq" class="input" type="search" placeholder="جستجوی دسته‌بندی..." autocomplete="off"></div>
      </div>
      <div id="cbody"></div></div>`;
}

export function renderCats() {
  const term = norm(cq);
  const categories = D.categories.filter(category =>
    !term || norm(category.name + ' ' + category.en).includes(term)
  );
  const body = $('#cbody');
  if (!categories.length) {
    body.innerHTML = emptyBox('search', 'دسته‌ای پیدا نشد', 'عبارت دیگری را جستجو کنید.');
    return;
  }

  body.innerHTML = `<div class="category-list">${categories.map(category => `
    <a class="category-row" href="#/products?cat=${encodeURIComponent(category.id)}">
      <span class="category-row-icon">${catIcon(category, 24)}</span>
      <span class="category-row-name">${esc(category.name)}</span>
      <span class="category-row-count">${fa(catCount(category.id))} محصول</span>
      ${ic('arrowL', 18)}
    </a>`).join('')}</div>`;
}

export function searchCats(value) {
  cq = value;
  renderCats();
}
