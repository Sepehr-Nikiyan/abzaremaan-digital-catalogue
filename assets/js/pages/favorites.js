import { prod } from '../core/catalog.js';
import { state } from '../core/state.js';
import { card, emptyBox } from '../ui/components.js';

export function favoritesPage() {
  const list = state.fav.map(prod).filter(Boolean);
  return `<div class="container"><div class="page-head"><h1>علاقه‌مندی‌ها</h1><p>محصولاتی که ذخیره کرده‌اید (روی همین دستگاه ذخیره می‌شود).</p></div><div class="favorites-list">
      ${list.length ? `<div class="pgrid">${list.map(product => card(product)).join('')}</div>` : emptyBox('heart', 'لیست علاقه‌مندی‌ها خالی است', 'روی آیکن قلب محصولات بزنید تا اینجا ذخیره شوند.', `<a class="btn btn-primary" href="#/products">مشاهده محصولات</a>`)}</div></div>`;
}
