import { $ } from '../core/dom.js';
import { fa, esc, norm } from '../core/format.js';
import { D, catCount } from '../core/catalog.js';
import { store } from '../core/storage.js';
import { ic } from '../ui/icons.js';
import { catIcon, emptyBox } from '../ui/components.js';

let cq = '';
let categoryView = 'list';

export function categoriesPage() {
  cq = '';
  categoryView = store.get('categoryView', 'list') === 'grid' ? 'grid' : 'list';
  return `<div class="container"><div class="page-head"><h1>دسته‌بندی محصولات</h1><p>نوع چسب مورد نظر خود را انتخاب کنید.</p></div>
      <div class="cat-bar">
        <div class="input-wrap cat-search">${ic('search', 18)}<input id="cq" class="input" type="search" placeholder="جستجوی دسته‌بندی..." autocomplete="off"></div>
        <div class="seg cat-view" id="catView" role="group" aria-label="نحوه نمایش دسته‌بندی‌ها"></div>
      </div>
      <div id="cbody"></div></div>`;
}

export function renderCats() {
  $('#catView').innerHTML = `<button type="button" data-act="catview" data-v="grid" class="${categoryView === 'grid' ? 'on' : ''}" aria-label="نمایش شبکه‌ای" aria-pressed="${categoryView === 'grid'}">${ic('grid', 18)}</button><button type="button" data-act="catview" data-v="list" class="${categoryView === 'list' ? 'on' : ''}" aria-label="نمایش لیستی" aria-pressed="${categoryView === 'list'}">${ic('list', 18)}</button>`;
  const term = norm(cq);
  const categories = D.categories.filter(category =>
    !term || norm(category.name + ' ' + category.en).includes(term)
  );
  const body = $('#cbody');
  if (!categories.length) {
    body.innerHTML = emptyBox('search', 'دسته‌ای پیدا نشد', 'عبارت دیگری را جستجو کنید.');
    return;
  }

  body.innerHTML = `<div class="category-list${categoryView === 'grid' ? ' is-grid' : ''}">${categories.map(category => `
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

export const actions = {
  catview(button) {
    categoryView = button.dataset.v === 'grid' ? 'grid' : 'list';
    store.set('categoryView', categoryView);
    renderCats();
  }
};
