import { $ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { store } from '../core/storage.js';
import { D, catCount, allMaterials } from '../core/catalog.js';
import { ic } from '../ui/icons.js';
import { card, emptyBox } from '../ui/components.js';
import { refreshStates } from '../ui/cmpbar.js';
import { searchProducts } from '../ui/search.js';

let pf = { q: '', cat: '', mats: [], needs: [], sort: 'default', view: 'grid', open: false };
const RENDER_BATCH = 6;
let listObserver;
let visibleProducts = [];
let renderedProducts = 0;

const toggleIn = (arr, v) => {
  const i = arr.indexOf(v);
  if (i > -1) arr.splice(i, 1);
  else arr.push(v);
};
const csv = s => String(s || '').split(',').filter(Boolean);

function loadMoreProducts() {
  if (listObserver) listObserver.disconnect();
  const grid = $('#plist .pgrid');
  if (!grid) return;

  const button = $('#plist .products-load-more');
  if (button) button.remove();
  const sentinel = $('#plist .products-sentinel');
  if (sentinel) sentinel.remove();
  const next = visibleProducts.slice(renderedProducts, renderedProducts + RENDER_BATCH);
  grid.insertAdjacentHTML('beforeend', next.map(p => card(p)).join(''));
  renderedProducts += next.length;

  const remaining = visibleProducts.length - renderedProducts;
  if (remaining > 0) {
    if (typeof IntersectionObserver === 'function') {
      const marker = document.createElement('div');
      marker.className = 'products-sentinel';
      marker.setAttribute('aria-hidden', 'true');
      $('#plist').append(marker);
      listObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) loadMoreProducts();
      }, { rootMargin: '0px' });
      listObserver.observe(marker);
    } else {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn btn-ghost products-load-more';
      more.dataset.act = 'pload';
      more.textContent = `نمایش ${fa(remaining)} محصول دیگر`;
      $('#plist').append(more);
    }
  }
  refreshStates();
}

export function stopProductLoading() {
  if (listObserver) listObserver.disconnect();
}

export function productsPage(q) {
  pf = { q: q.q || '', cat: q.cat || '', mats: csv(q.mat), needs: csv(q.need), sort: q.sort || 'default', view: store.get('view', 'grid'), open: !!(q.mat || q.need) };
  return `<div class="container"><div class="page-head"><h1>محصولات</h1><p>جستجو کنید، فیلتر بزنید یا محصولات را برای مقایسه انتخاب کنید.</p></div>
      <div class="toolbar">
        <div class="input-wrap">${ic('search', 18)}<input id="pq" class="input" type="search" placeholder="جستجو در محصولات..." value="${esc(pf.q)}"></div>
        <button class="btn btn-ghost fbtn" id="pfbtn" data-act="ptoggle">${ic('filter', 18)}<span>فیلترها</span><i class="bn" id="pfcnt"></i></button>
        <div class="seg" id="pview"></div>
      </div>
      <div class="chips-scroll" id="pcats"></div>
      <div class="fpanel" id="pfpanel" hidden></div>
      <div class="achips" id="pactive"></div>
      <div class="result-info" id="pinfo"></div><div id="plist"></div></div>`;
}

export function renderList() {
  let list = D.products.slice();
  if (pf.cat) list = list.filter(p => p.cat === pf.cat);
  if (pf.mats.length) list = list.filter(p => pf.mats.every(m => p.materials.includes(m)));
  if (pf.needs.length) list = list.filter(p => pf.needs.every(n => (p.tags || []).includes(n)));
  if (pf.q) {
    const ids = searchProducts(pf.q).map(p => p.id);
    list = list.filter(p => ids.includes(p.id));
  }
  if (pf.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  if (pf.sort === 'new') list.sort((a, b) => {
    const dateOrder = Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
    if (Number.isFinite(dateOrder) && dateOrder) return dateOrder;
    return Number(b.badge === 'جدید') - Number(a.badge === 'جدید');
  });
  if (pf.sort === 'best') list.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0));
  if (pf.sort === 'featured') list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

  const n = pf.mats.length + pf.needs.length;
  const needName = id => (D.needs.find(x => x.id === id) || {}).label || id;
  const chip = (act, v, label, on) => `<button class="fchip${on ? ' on' : ''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${on ? ic('check', 14) : ''}${esc(label)}</button>`;

  $('#pcats').innerHTML = `<button class="fchip${pf.cat ? '' : ' on'}" data-act="pcat" data-cat="">همه <em>${fa(D.products.length)}</em></button>` +
    D.categories.map(c => `<button class="fchip${pf.cat === c.id ? ' on' : ''}" data-act="pcat" data-cat="${c.id}">${esc(c.name)} <em>${fa(catCount(c.id))}</em></button>`).join('');
  $('#pview').innerHTML = `<button data-act="pview" data-v="grid" class="${pf.view === 'grid' ? 'on' : ''}" aria-label="نمایش شبکه‌ای">${ic('grid', 18)}</button><button data-act="pview" data-v="list" class="${pf.view === 'list' ? 'on' : ''}" aria-label="نمایش لیستی">${ic('list', 18)}</button>`;

  $('#pfbtn').classList.toggle('on', pf.open || n > 0);
  $('#pfcnt').textContent = n ? fa(n) : '';
  const panel = $('#pfpanel');
  panel.hidden = !pf.open;
  panel.innerHTML = pf.open ? `
      <div class="fgroup"><h4>جنس سطح <small>— فقط محصولاتی که برای همه‌ی موارد انتخابی مناسب‌اند</small></h4><div class="chips-wrap">${allMaterials().map(m => chip('pmat', m, m, pf.mats.includes(m))).join('')}</div></div>
      <div class="fgroup"><h4>ویژگی مورد نیاز</h4><div class="chips-wrap">${D.needs.map(x => chip('pneed', x.id, x.label, pf.needs.includes(x.id))).join('')}</div></div>
      <div class="fgroup"><h4>مرتب‌سازی</h4><div class="chips-wrap">${[['default', 'پیش‌فرض'], ['best', 'پرفروش‌ترین'], ['new', 'جدیدترین'], ['featured', 'منتخب‌ها'], ['name', 'الفبایی']].map(s => chip('psort', s[0], s[1], pf.sort === s[0])).join('')}</div></div>
      <div class="fpanel-foot"><button class="btn btn-ghost btn-sm" data-act="pclear">پاک کردن فیلترها</button><button class="btn btn-primary btn-sm" data-act="ptoggle">نمایش ${fa(list.length)} محصول</button></div>` : '';
  $('#pactive').innerHTML = n
    ? pf.mats.map(m => `<button class="achip" data-act="pmat" data-v="${esc(m)}">${esc(m)} ${ic('x', 12)}</button>`).join('') +
    pf.needs.map(x => `<button class="achip" data-act="pneed" data-v="${esc(x)}">${esc(needName(x))} ${ic('x', 12)}</button>`).join('') +
    `<button class="achip clear" data-act="pclear">پاک کردن همه</button>` : '';

  $('#pinfo').textContent = `${fa(list.length)} محصول یافت شد`;
  if (listObserver) listObserver.disconnect();
  visibleProducts = list;
  renderedProducts = 0;
  if (list.length) {
    $('#plist').innerHTML = `<div class="pgrid ${pf.view}"></div>`;
    loadMoreProducts();
  } else {
    $('#plist').innerHTML = emptyBox('search', 'محصولی پیدا نشد', 'عبارت دیگری را جستجو کنید یا فیلترها را پاک کنید.', `<button class="btn btn-primary" data-act="pclear">پاک کردن فیلترها</button>`);
    refreshStates();
  }

  const qs = new URLSearchParams();
  if (pf.q) qs.set('q', pf.q);
  if (pf.cat) qs.set('cat', pf.cat);
  if (pf.mats.length) qs.set('mat', pf.mats.join(','));
  if (pf.needs.length) qs.set('need', pf.needs.join(','));
  if (pf.sort !== 'default') qs.set('sort', pf.sort);
  history.replaceState(null, '', '#/products' + (qs.toString() ? '?' + qs : ''));
}

export function searchList(v) {
  pf.q = v;
  renderList();
}

export const actions = {
  pcat(t) { pf.cat = t.dataset.cat; renderList(); },
  pview(t) { pf.view = t.dataset.v; store.set('view', pf.view); renderList(); },
  ptoggle() { pf.open = !pf.open; renderList(); },
  pmat(t) { toggleIn(pf.mats, t.dataset.v); renderList(); },
  pneed(t) { toggleIn(pf.needs, t.dataset.v); renderList(); },
  psort(t) { pf.sort = t.dataset.v; renderList(); },
  pload() { loadMoreProducts(); },
  pclear() {
    pf = { ...pf, q: '', cat: '', mats: [], needs: [], sort: 'default' };
    $('#pq').value = '';
    renderList();
  }
};
