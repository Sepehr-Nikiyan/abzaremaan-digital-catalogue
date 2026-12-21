import { $ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { D, MAX, prod, catOf } from '../core/catalog.js';
import { state } from '../core/state.js';
import { ic } from '../ui/icons.js';
import { visual } from '../ui/visual.js';
import { emptyBox } from '../ui/components.js';

let diffOnly = false;

export function comparePage() {
  const items = state.cmp.map(prod).filter(Boolean);
  const head = `<div class="page-head"><h1>مقایسه محصولات</h1><p>تا ${fa(MAX)} محصول را هم‌زمان مقایسه کنید.</p></div>`;
  if (!items.length) return `<div class="container">${head}${emptyBox('compare', 'هنوز محصولی برای مقایسه انتخاب نکرده‌اید', 'روی دکمه «مقایسه» در کارت محصولات بزنید.', `<a class="btn btn-primary" href="#/products">مشاهده محصولات</a>`)}</div>`;
  const rows = D.specLabels.map(([key, label]) => ({ label, values: items.map(product => esc(product.specs[key] || '—')) }));
  rows.push({ label: 'مناسب برای', values: items.map(product => esc(product.materials.join('، '))) });
  rows.push({ label: 'ویژگی‌های کلیدی', values: items.map(product => `<ul class="mini">${product.features.slice(0, 4).map(feature => `<li>${esc(feature)}</li>`).join('')}</ul>`) });
  rows.push({ label: 'کاربردها', values: items.map(product => esc(product.uses.join('، '))) });
  const body = rows.map(row => `<tr class="${row.values.every(value => value === row.values[0]) ? 'same' : 'diff'}"><th class="rowh" scope="row">${row.label}</th>${row.values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('');
  const mobileCards = items.map((product, index) => `<article class="cmp-mobile-card">
      <header class="cmp-mobile-head">
        <button class="cmp-x" data-act="uncompare" data-id="${product.id}" aria-label="حذف ${esc(product.name)}">${ic('x', 14)}</button>
        <div class="cmp-mobile-img">${visual(product)}</div>
        <div><a class="cmp-mobile-name" href="#/product/${product.id}">${esc(product.name)}</a><span class="cmp-mobile-category">${esc(catOf(product).name)}</span></div>
      </header>
      <dl class="cmp-mobile-specs">${rows.map(row => `<div class="cmp-mobile-spec ${row.values.every(value => value === row.values[0]) ? 'same' : 'diff'}"><dt>${row.label}</dt><dd>${row.values[index]}</dd></div>`).join('')}</dl>
    </article>`).join('');
  return `<div class="container">${head}
      <div class="cmp-tools"><label><input type="checkbox" data-act="diff" ${diffOnly ? 'checked' : ''} ${items.length < 2 ? 'disabled' : ''}> فقط تفاوت‌ها را نشان بده</label><span class="sp"></span>
        ${items.length < MAX ? `<a class="btn btn-ghost btn-sm" href="#/products">${ic('plus', 16)} افزودن محصول (${fa(MAX - items.length)} جای خالی)</a>` : ''}
        <button class="btn btn-ghost btn-sm" data-act="print">${ic('print', 16)} چاپ</button>
        <button class="btn btn-ghost btn-sm" data-act="clear-compare">${ic('x', 16)} پاک کردن همه</button></div>
      <div class="cmp-wrap"><table class="cmp${diffOnly ? ' only-diff' : ''}"><thead><tr><th class="rowh"></th>${items.map(product => `<th><div class="cmp-head"><button class="cmp-x" data-act="uncompare" data-id="${product.id}" aria-label="حذف">${ic('x', 14)}</button><div class="th-img">${visual(product)}</div><a class="nm" href="#/product/${product.id}">${esc(product.name)}</a><span class="chip">${esc(catOf(product).name)}</span></div></th>`).join('')}</tr></thead><tbody>${body}</tbody></table>
        <div class="cmp-mobile${diffOnly ? ' only-diff' : ''}" data-count="${items.length}">${mobileCards}</div></div>
      <p class="compare-note">ردیف‌هایی که عنوانشان نارنجی است، بین محصولات تفاوت دارند.</p></div>`;
}

export function setDiff(value) {
  diffOnly = value;
  $('.cmp')?.classList.toggle('only-diff', value);
  $('.cmp-mobile')?.classList.toggle('only-diff', value);
}
