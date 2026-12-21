import { $, $$ } from './core/dom.js';
import { fa, esc, norm } from './core/format.js';
import { store } from './core/storage.js';
import { D, S, MAX, prod, catOf, catCount, allMaterials } from './core/catalog.js';
import { state } from './core/state.js';
import { parseHash, curPage } from './core/url.js';
import { reveal } from './ui/reveal.js';
import { setupSnap } from './ui/snap.js';
import { initInstall, installApp } from './pwa/install.js';
import { safeHref } from './core/safe.js';
import { openInquiry } from './ui/inquiry.js';

const app = $('#app');

/* ---------- آیکن‌ها ---------- */
const ICONS = {
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  compare: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 22l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  wand: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  arrowL: '<path d="m15 18-6-6 6-6"/>', arrowR: '<path d="m9 18 6-6-6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  drop: '<path d="M12 2.7S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.3-7-12.3z"/>',
  flame: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-3 2-5 5-5 8-1-1-2-2-2-4-2 2-3 4-3 6a7 7 0 0 0 7 7z"/>',
  tree: '<path d="M12 22v-6M12 16H6l4-5H7l5-7 5 7h-3l4 5z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M21 12a9 9 0 0 1-13.4 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z"/>',
  flask: '<path d="M9 2h6M10 2v6L4 20a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-12V2"/>'
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- تصویر گرافیکی محصول (اگر عکس واقعی نباشد) ---------- */
function visual(p) {
  if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`;
  const c = p.color || '#f97316', shape = catOf(p).shape || 'bottle';
  const lbl = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" opacity=".94"/><rect x="${x}" y="${y}" width="${w}" height="7" rx="3" fill="#f97316"/><rect x="${x + 6}" y="${y + 17}" width="${w - 12}" height="4" rx="2" fill="#9ca3af"/><rect x="${x + 6}" y="${y + 26}" width="${(w - 12) * .6}" height="4" rx="2" fill="#cbd5e1"/>`;
  const shapes = {
    bottle: `<rect x="78" y="74" width="44" height="104" rx="12" fill="${c}"/><rect x="85" y="50" width="30" height="28" rx="6" fill="#2b2f36"/><rect x="94" y="26" width="12" height="28" rx="4" fill="#2b2f36"/>${lbl(84, 106, 32, 42)}<rect x="83" y="80" width="6" height="92" rx="3" fill="#fff" opacity=".22"/>`,
    syringe: `<rect x="52" y="40" width="40" height="112" rx="8" fill="#e5e7eb"/><rect x="52" y="98" width="40" height="54" rx="8" fill="${c}"/><rect x="108" y="40" width="40" height="112" rx="8" fill="#e5e7eb"/><rect x="108" y="98" width="40" height="54" rx="8" fill="#2b2f36"/><rect x="46" y="28" width="52" height="12" rx="5" fill="#4b5563"/><rect x="102" y="28" width="52" height="12" rx="5" fill="#4b5563"/><path d="M60 152h80l-14 16H74z" fill="#9ca3af"/><rect x="90" y="166" width="20" height="14" rx="3" fill="#2b2f36"/>`,
    cartridge: `<rect x="68" y="62" width="64" height="108" rx="8" fill="${c}"/><rect x="68" y="166" width="64" height="12" rx="5" fill="#2b2f36"/><path d="M80 62h40l-10-22H90z" fill="#e5e7eb"/><path d="M95 40h10l-2-26h-6z" fill="#2b2f36"/>${lbl(76, 92, 48, 54)}`,
    can: `<path d="M60 74Q100 12 140 74" fill="none" stroke="#9ca3af" stroke-width="5"/><rect x="54" y="66" width="92" height="112" rx="12" fill="${c}"/><rect x="48" y="58" width="104" height="18" rx="8" fill="#2b2f36"/>${lbl(66, 100, 68, 52)}`,
    squeeze: `<path d="M78 86Q78 68 93 60V44h14v16q15 8 15 26v84q0 8-8 8H86q-8 0-8-8z" fill="${c}"/><rect x="90" y="22" width="20" height="26" rx="5" fill="#2b2f36"/>${lbl(84, 108, 32, 46)}`,
    sticks: `<g transform="rotate(-16 100 100)"><rect x="52" y="30" width="22" height="140" rx="11" fill="${c}" opacity=".6"/><rect x="89" y="24" width="22" height="150" rx="11" fill="${c}" opacity=".85"/><rect x="126" y="30" width="22" height="140" rx="11" fill="${c}"/><rect x="132" y="40" width="5" height="110" rx="2.5" fill="#fff" opacity=".3"/></g>`
  };
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(p.name)}"><ellipse cx="100" cy="184" rx="56" ry="7" fill="#000" opacity=".13"/>${shapes[shape] || shapes.bottle}</svg>`;
}

/* ---------- تم ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  store.set('theme', t);
  const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#1f2023' : '#ffffff';
  const b = $('#themeBtn'); if (b) { b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); b.title = t === 'dark' ? 'تم روشن' : 'تم تاریک'; }
}

/* ---------- توست ---------- */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- جستجو ---------- */
function searchProducts(q) {
  const t = norm(q).split(/\s+/).filter(Boolean);
  if (!t.length) return [];
  return D.products.map(p => {
    const name = norm(p.name + ' ' + p.en);
    const hay = norm([p.name, p.en, p.short, (p.tags || []).join(' '), catOf(p).name, catOf(p).en, p.materials.join(' '), p.specs.base].join(' '));
    if (!t.every(x => hay.includes(x))) return null;
    return { p, sc: t.reduce((s, x) => s + (name.includes(x) ? 3 : 1), 0) };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc).map(x => x.p);
}
let sSel = -1;
const sItem = p => `<a class="sitem" href="#/product/${p.id}" data-close><span class="thumb">${visual(p)}</span><span><b>${esc(p.name)}</b><small>${esc(catOf(p).name)}</small></span></a>`;
function openSearch() {
  $('#searchModal').hidden = false; document.body.style.overflow = 'hidden';
  const i = $('#sInput'); i.value = ''; renderSearch(''); setTimeout(() => i.focus(), 30);
}
function closeSearch() { $('#searchModal').hidden = true; document.body.style.overflow = ''; }
function renderSearch(q) {
  const box = $('#sResults'); sSel = -1;
  if (!norm(q)) {
    box.innerHTML = `<div class="sgroup">دسته‌بندی‌ها</div>` +
      D.categories.map(c => `<a class="sitem" href="#/products?cat=${c.id}" data-close><span class="thumb">${ic(c.icon, 22)}</span><span><b>${esc(c.name)}</b><small>${fa(catCount(c.id))} محصول</small></span></a>`).join('') +
      `<div class="sgroup">محصولات پیشنهادی</div>` + D.products.filter(p => p.featured).slice(0, 4).map(sItem).join('');
    return;
  }
  const res = searchProducts(q).slice(0, 8);
  box.innerHTML = res.length
    ? `<div class="sgroup">${fa(res.length)} نتیجه</div>${res.map(sItem).join('')}<a class="sitem all" href="#/products?q=${encodeURIComponent(q)}" data-close>نمایش همه نتایج ${ic('arrowL', 16)}</a>`
    : `<div class="empty-s">${ic('search', 34)}<p>نتیجه‌ای برای «${esc(q)}» پیدا نشد.</p></div>`;
}

/* ---------- علاقه‌مندی / مقایسه ---------- */
function toggleFav(id) {
  const i = state.fav.indexOf(id);
  if (i > -1) { state.fav.splice(i, 1); toast('از علاقه‌مندی‌ها حذف شد'); }
  else { state.fav.push(id); toast('به علاقه‌مندی‌ها اضافه شد'); }
  store.set('fav', state.fav);
}
function toggleCompare(id) {
  const i = state.cmp.indexOf(id);
  if (i > -1) { state.cmp.splice(i, 1); toast('از مقایسه حذف شد'); }
  else {
    if (state.cmp.length >= MAX) { toast(`حداکثر ${fa(MAX)} محصول را می‌توان مقایسه کرد`); return; }
    state.cmp.push(id); toast(`به مقایسه اضافه شد (${fa(state.cmp.length)} از ${fa(MAX)})`);
  }
  store.set('cmp', state.cmp);
}
function pushRecent(id) {
  state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 8); store.set('recent', state.recent);
}

function refreshStates() {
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
function renderBar() {
  const bar = $('#cmpBar'), page = parseHash().parts[0];
  if (!state.cmp.length || page === 'compare') { bar.classList.remove('show'); return; }
  bar.innerHTML = `<div class="cmpbar-in">
      <div class="cmpbar-items">${state.cmp.map(id => { const p = prod(id); return `<div class="cmpbar-item" title="${esc(p.name)}">${visual(p)}<button data-act="uncompare" data-id="${id}" aria-label="حذف">${ic('x', 11)}</button></div>`; }).join('')}
      ${Array.from({ length: MAX - state.cmp.length }, () => `<div class="cmpbar-item empty">${ic('plus', 16)}</div>`).join('')}</div>
      <div class="cmpbar-txt"><b>${fa(state.cmp.length)}</b> از ${fa(MAX)} محصول انتخاب شده</div>
      <div class="cmpbar-act"><button class="btn btn-ghost btn-sm" data-act="clear-compare">پاک کردن</button><a class="btn btn-primary btn-sm" href="#/compare">${ic('compare', 16)} مقایسه</a></div></div>`;
  bar.classList.add('show');
}

/* ---------- هدر / فوتر / ناوبری ---------- */
const NAV = [
  ['home', 'خانه', 'home', '#/'], ['categories', 'دسته‌بندی‌ها', 'grid', '#/categories'],
  ['products', 'محصولات', 'box', '#/products'], ['finder', 'راهنمای انتخاب چسب', 'wand', '#/finder'],
  ['compare', 'مقایسه', 'compare', '#/compare'], ['favorites', 'علاقه‌مندی‌ها', 'heart', '#/favorites'],
  ['about', 'تماس و درباره ما', 'phone', '#/about']
];
const MNAV = ['home', 'categories', 'products', 'finder', 'compare'];
function buildChrome() {
  const b = D.brand;
  $('#hdr').innerHTML = `<div class="container hdr-in">
      <a class="logo" href="#/"><img class="logo-img" src="assets/img/logo.svg" alt="" width="95" height="40"></a>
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
      <div><a class="logo" href="#/" style="margin-bottom:12px"><img class="logo-img" src="assets/img/logo.svg" alt="${esc(b.name)}" width="95" height="40"></a><p>${esc(b.about)}</p></div>
      <div><h4>دسترسی سریع</h4><ul>${NAV.map(n => `<li><a href="${n[3]}">${n[1]}</a></li>`).join('')}</ul></div>
      <div><h4>تماس با ما</h4><ul><li>${ic('phone', 14)} <a href="tel:${esc(b.phoneLink)}">${esc(b.phone)}</a></li><li>${ic('mail', 14)} ${esc(b.email)}</li><li>${ic('pin', 14)} ${esc(b.address)}</li><li>${ic('clock', 14)} ${esc(b.hours)}</li></ul></div>
    </div><div class="ftr-bottom">© ${esc(b.name)} — کلیه حقوق محفوظ است. قیمت‌ها در کاتالوگ درج نشده‌اند؛ جهت استعلام تماس بگیرید.</div></div>`;
  applyTheme(document.documentElement.dataset.theme || 'light');
}
function setActive(page) {
  const p = page === 'product' ? 'products' : page;
  $$('[data-p]').forEach(a => a.classList.toggle('active', a.dataset.p === p));
}

/* ---------- اجزای مشترک UI ---------- */
const secHead = (t, sub, href, more) => `<div class="sec-head"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${href ? `<a class="link-more" href="${href}">${more} ${ic('arrowL', 18)}</a>` : ''}</div>`;
const stat = (n, l) => `<div class="stat"><b>${fa(n)}</b><span>${l}</span></div>`;
const catCard = (c, i) => `<a class="cat-card" href="#/categories?cat=${c.id}"><span class="cat-no">${fa(String(i + 1).padStart(2, '0'))}</span><span class="cat-ic">${ic(c.icon, 26)}</span><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><span class="n">${fa(catCount(c.id))} محصول ${ic('arrowL', 16)}</span></a>`;
const hscroll = (inner, id = '', cls = '') => `<div class="hs"><button class="hs-btn hs-prev" data-act="hs" data-d="1" aria-label="قبلی" tabindex="-1">${ic('arrowR', 20)}</button><div class="hscroll${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}>${inner}</div><button class="hs-btn hs-next" data-act="hs" data-d="-1" aria-label="بعدی" tabindex="-1">${ic('arrowL', 20)}</button></div>`;
function initHS() { $$('.hs').forEach(h => { const s = $('.hscroll', h); h.classList.toggle('ov', s.scrollWidth > s.clientWidth + 8); }); }
function card(p, extra = '') {
  const c = catOf(p);
  return `<article class="pcard">
      <a class="pcard-img" href="#/product/${p.id}" style="--pc:${p.color || '#f97316'}" aria-label="${esc(p.name)}">${visual(p)}${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}</a>
      <button class="fav-btn" data-act="fav" data-id="${p.id}" aria-label="علاقه‌مندی">${ic('heart', 18)}</button>
      <div class="pcard-body"><a class="pcat" href="#/products?cat=${c.id}">${esc(c.name)}</a>
        <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3><p>${esc(p.short)}</p>
        <div class="chips">${p.materials.slice(0, 3).map(m => `<span class="chip">${esc(m)}</span>`).join('')}</div></div>
      ${extra}
      <div class="pcard-foot"><a class="btn btn-primary btn-sm" href="#/product/${p.id}"><span class="t-full">مشاهده جزئیات</span><span class="t-short">جزئیات</span></a>
        <button class="btn btn-ghost btn-sm" data-act="compare" data-id="${p.id}" title="افزودن به مقایسه">${ic('compare', 16)}<span>مقایسه</span></button></div>
    </article>`;
}
const emptyBox = (icon, title, text, btn) => `<div class="empty">${ic(icon, 44)}<h3>${title}</h3><p>${text}</p>${btn || ''}</div>`;

/* ---------- هیرو ---------- */
function activeBanners() {
  if (!S.heroEnabled) return [];
  const now = Date.now();
  return D.banners.filter(b => b.active
    && (!b.endDate || new Date(b.endDate + 'T23:59:59').getTime() > now)
    && (!b.startDate || new Date(b.startDate).getTime() <= now));
}
function hero() {
  const bs = activeBanners(); if (!bs.length) return '';
  const tone = b => b.style === 'gray' ? 'light' : 'dark';
  const slides = bs.map((b, i) => {
    const p = b.product && prod(b.product);
    const left = b.endDate ? Math.ceil((new Date(b.endDate + 'T23:59:59') - Date.now()) / 864e5) : null;
    return `<div class="slide s-${b.style || 'orange'}${i ? '' : ' active'}" data-tone="${tone(b)}" ${i ? 'aria-hidden="true"' : ''}>
        <div class="slide-txt">${b.tag ? `<span class="tag">${esc(b.tag)}</span>` : ''}<h2>${esc(b.title)}</h2><p>${esc(b.text)}</p>
        ${left !== null && left <= 60 ? `<div class="countdown">${ic('clock', 16)} ${fa(left)} روز تا پایان آفر</div>` : ''}
        ${b.cta ? `<a class="btn btn-light" href="${esc(safeHref(b.link, '#/products'))}">${esc(b.cta)} ${ic('arrowL', 18)}</a>` : ''}</div>
        <div class="slide-art"><div class="art">${p ? visual(p) : ic(b.icon || 'layers', 120)}</div></div></div>`;
  }).join('');
  const multi = bs.length > 1;
  return `<section class="hero" data-tone="${tone(bs[0])}" aria-roledescription="carousel" aria-label="بنرها و آفرهای ویژه">${slides}
      ${multi ? `<button class="hero-arrow prev" data-act="hero-next" aria-label="بعدی">${ic('arrowR', 22)}</button><button class="hero-arrow next" data-act="hero-prev" aria-label="قبلی">${ic('arrowL', 22)}</button>
      <div class="dots">${bs.map((_, i) => `<button class="dot${i ? '' : ' on'}" data-act="hero-dot" data-i="${i}" aria-label="اسلاید ${fa(i + 1)}"></button>`).join('')}</div>` : ''}</section>`;
}
let heroTimer, heroApi = null;
function initHero() {
  const h = $('.hero'); heroApi = null; if (!h) return;
  const slides = $$('.slide', h), dots = $$('.dot', h); let i = 0;
  const go = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.setAttribute('aria-hidden', k !== i); });
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    h.dataset.tone = slides[i].dataset.tone;
  };
  const start = () => { clearInterval(heroTimer); if (S.autoplay && slides.length > 1) heroTimer = setInterval(() => go(i + 1), S.interval || 6000); };
  heroApi = { next: () => { go(i + 1); start(); }, prev: () => { go(i - 1); start(); }, to: n => { go(n); start(); } };
  h.addEventListener('mouseenter', () => clearInterval(heroTimer));
  h.addEventListener('mouseleave', start);
  let x0 = null;
  h.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; clearInterval(heroTimer); }, { passive: true });
  h.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) (dx < 0 ? heroApi.next : heroApi.prev)(); else start();
  });
  start();
}

/* ---------- صفحات ---------- */
function cover() {
  const b = D.brand, arts = D.products.filter(p => p.featured).slice(0, 3);
  return `<section class="cover">
      <div class="cover-txt" data-stagger>
        ${b.edition ? `<span class="cover-tag">${esc(b.edition)}</span>` : ''}
        <h1>${esc(b.name)}<small>فروشگاه تخصصی چسب و ابزارآلات</small></h1>
        <p>${esc(b.slogan)}</p>
        <div class="cover-act">
          <a class="btn btn-primary" href="#/categories">${ic('book', 18)}مشاهده محصولات</a>
          <a class="btn btn-ghost" href="#/finder">${ic('wand', 18)} راهنمای انتخاب</a>
        </div>
      </div>
      <div class="cover-art" aria-hidden="true">${arts.map((p, i) => `<div class="cover-bottle b${i}">${visual(p)}</div>`).join('')}</div>
    </section>`;
}

function homePage() {
  const feat = D.products.filter(p => p.featured).slice(0, 8);
  const rec = state.recent.map(prod).filter(Boolean).slice(0, 8);
  const panel = (label, inner) => `<div class="panel" data-label="${label}"><div class="container">${inner}</div></div>`;
  return [
    panel('شروع', cover()),
    panel('آفرها و آمار', `<div data-reveal>${hero()}</div>
        <div class="stats" data-stagger>${stat(D.products.length, 'محصول')}${stat(D.categories.length, 'دسته‌بندی')}${(D.brand.stats || []).map(s => `<div class="stat"><b>${fa(s.n)}</b><span>${esc(s.l)}</span></div>`).join('')}</div>`),
    panel('دسته‌بندی‌ها', `<section class="section" data-reveal>${secHead('دسته‌بندی محصولات', 'بر اساس نوع چسب و کاربرد', '#/categories', 'همه دسته بندی‌ها')}${hscroll(D.categories.map(catCard).join(''))}</section>`),
    panel('محصولات منتخب', `<section class="section"><div data-reveal>${secHead('محصولات منتخب', 'محبوب‌ترین چسب‌های ما', '#/products', 'همه محصولات')}</div><div data-reveal>${hscroll(feat.map(p => card(p)).join(''), '', 'pc')}</div></section>`),
    panel('راهنمای انتخاب', `<section class="section" data-reveal><div class="cta"><div><h3>نمی‌دانید کدام چسب مناسب کار شماست؟</h3><p>جنس سطوح و نیازهایتان را انتخاب کنید تا بهترین گزینه‌ها را به شما پیشنهاد دهیم.</p></div><a class="btn btn-light" href="#/finder">${ic('wand', 18)} شروع راهنمای انتخاب</a></div></section>`),
    panel('چرا ما', `<section class="section"><div data-reveal>${secHead('چرا ' + esc(D.brand.name) + '؟', 'دلیل اعتماد مشتریان و همکاران ما')}</div><div class="why" data-stagger>${D.features.map(f => `<div class="why-item"><span class="cat-ic">${ic(f.icon, 26)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div></section>`),
    rec.length ? panel('بازدیدهای اخیر', `<section class="section"><div data-reveal>${secHead('بازدیدهای اخیر شما')}</div><div data-reveal>${hscroll(rec.map(p => card(p)).join(''), '', 'pc')}</div></section>`) : '',
    panel('سوالات متداول', `<section class="section" data-reveal>${secHead('سوالات متداول')}${D.faq.map(f => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`)
  ].join('');
}

/* --- دسته‌بندی‌ها --- */
function centerTile(b) {
  const s = b.parentElement;
  const d = (b.getBoundingClientRect().left + b.offsetWidth / 2) - (s.getBoundingClientRect().left + s.clientWidth / 2);
  s.scrollTo({ left: s.scrollLeft + d, behavior: 'smooth' });
}
/* --- دسته‌بندی‌ها --- */
let cf = '', cq = '', catIO;
const ROW = 8;
function categoriesPage(q) {
  cf = D.categories.some(c => c.id === q.cat) ? q.cat : '';
  cq = '';
  return `<div class="container"><div class="page-head"><h1>دسته‌بندی محصولات</h1><p>نوع چسب مورد نظر خود را انتخاب کنید.</p></div>
      <div class="cat-bar">
        <div class="input-wrap cat-search">${ic('search', 18)}<input id="cq" class="input" type="search" placeholder="جستجوی دسته‌بندی..." autocomplete="off"></div>
        <button class="btn btn-ghost cat-pick" data-act="catpick">${ic('grid', 18)}<span id="catpickT"></span></button>
      </div>
      <div id="cbody"></div></div>`;
}
const ctile = (id, icon, name, n) => `<button class="ctile${cf === id ? ' on' : ''}" data-act="ccat" data-cat="${id}">${ic(icon, 22)}<span><b>${esc(name)}</b><small>${fa(n)} محصول</small></span></button>`;
const catBlock = c => {
  const ps = D.products.filter(p => p.cat === c.id);
  return `<section class="section cat-block"><div class="sec-head"><div><h2>${esc(c.name)} <small style="color:var(--muted);font-weight:400;font-size:14px;direction:ltr;display:inline-block">${esc(c.en)}</small></h2><p>${esc(c.desc)}</p></div><button class="link-more" data-act="ccat" data-cat="${c.id}">مشاهده همه (${fa(ps.length)}) ${ic('arrowL', 18)}</button></div>
    ${hscroll(ps.slice(0, ROW).map(p => card(p)).join(''), '', 'pc')}</section>`;
};
// (تابع centerTile همان قبلی بماند)
function renderCats() {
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
    body.innerHTML = `<section class="section" style="margin-top:28px">
        <div class="cat-hero"><span class="cat-ic">${ic(c.icon, 28)}</span><div><h2>${esc(c.name)} <small>${esc(c.en)}</small></h2><p>${esc(c.desc)}</p></div><span class="chip">${fa(ps.length)} محصول</span></div>
        <div class="pgrid" style="margin-top:20px">${ps.map(p => card(p)).join('')}</div>
        <p style="margin-top:22px"><a class="btn btn-ghost" href="#/products?cat=${c.id}">فیلتر و مرتب‌سازی پیشرفته ${ic('arrowL', 16)}</a></p></section>`;
  }
  initHS();
  history.replaceState(null, '', '#/categories' + (cf ? '?cat=' + cf : ''));
  refreshStates();
}

let cdlg;
function fillPicker(v) {
  const t = norm(v);
  const l = t ? D.categories.filter(c => norm(c.name + ' ' + c.en).includes(t)) : D.categories;
  const tile = (id, icon, name, n) => `<button type="button" class="ctile${cf === id ? ' on' : ''}" data-cat="${id}">${ic(icon, 22)}<span><b>${esc(name)}</b><small>${fa(n)} محصول</small></span></button>`;
  $('#cpList').innerHTML = (t ? '' : tile('', 'grid', 'همه دسته‌بندی‌ها', D.products.length)) +
    l.map(c => tile(c.id, c.icon, c.name, catCount(c.id))).join('') ||
    `<p style="color:var(--muted);padding:12px">دسته‌ای پیدا نشد.</p>`;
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
        cf = b.dataset.cat; cq = '';
        const i = $('#cq'); if (i) i.value = '';
        cdlg.close(); renderCats(); window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.target === cdlg || e.target.closest('[data-x]')) cdlg.close();
    });
    cdlg.addEventListener('input', e => { if (e.target.id === 'cpq') fillPicker(e.target.value); });
    cdlg.addEventListener('close', () => { document.body.style.overflow = ''; });
    document.body.append(cdlg);
  }
  $('#cpq', cdlg).value = ''; fillPicker('');
  document.body.style.overflow = 'hidden';
  cdlg.showModal();
}

/* --- محصولات --- */
let pf = { q: '', cat: '', mats: [], needs: [], sort: 'default', view: 'grid', open: false };
const toggleIn = (arr, v) => { const i = arr.indexOf(v); i > -1 ? arr.splice(i, 1) : arr.push(v); };
const csv = s => String(s || '').split(',').filter(Boolean);
function productsPage(q) {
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
function renderList() {
  let l = D.products.slice();
  if (pf.cat) l = l.filter(p => p.cat === pf.cat);
  if (pf.mats.length) l = l.filter(p => pf.mats.every(m => p.materials.includes(m)));
  if (pf.needs.length) l = l.filter(p => pf.needs.every(n => (p.tags || []).includes(n)));
  if (pf.q) { const ids = searchProducts(pf.q).map(p => p.id); l = l.filter(p => ids.includes(p.id)); }
  if (pf.sort === 'name') l.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  if (pf.sort === 'new') l.sort((a, b) => (b.badge === 'جدید') - (a.badge === 'جدید'));

  const n = pf.mats.length + pf.needs.length;
  const needName = id => (D.needs.find(x => x.id === id) || {}).label || id;
  const chip = (act, v, label, on) => `<button class="fchip${on ? ' on' : ''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${on ? ic('check', 14) : ''}${esc(label)}</button>`;

  $('#pcats').innerHTML = `<button class="fchip${pf.cat ? '' : ' on'}" data-act="pcat" data-cat="">همه <em>${fa(D.products.length)}</em></button>` +
    D.categories.map(c => `<button class="fchip${pf.cat === c.id ? ' on' : ''}" data-act="pcat" data-cat="${c.id}">${esc(c.name)} <em>${fa(catCount(c.id))}</em></button>`).join('');
  $('#pview').innerHTML = `<button data-act="pview" data-v="grid" class="${pf.view === 'grid' ? 'on' : ''}" aria-label="نمایش شبکه‌ای">${ic('grid', 18)}</button><button data-act="pview" data-v="list" class="${pf.view === 'list' ? 'on' : ''}" aria-label="نمایش لیستی">${ic('list', 18)}</button>`;

  $('#pfbtn').classList.toggle('on', pf.open || n > 0);
  $('#pfcnt').textContent = n ? fa(n) : '';
  const panel = $('#pfpanel'); panel.hidden = !pf.open;
  panel.innerHTML = pf.open ? `
      <div class="fgroup"><h4>جنس سطح <small>— فقط محصولاتی که برای همه‌ی موارد انتخابی مناسب‌اند</small></h4><div class="chips-wrap">${allMaterials().map(m => chip('pmat', m, m, pf.mats.includes(m))).join('')}</div></div>
      <div class="fgroup"><h4>ویژگی مورد نیاز</h4><div class="chips-wrap">${D.needs.map(x => chip('pneed', x.id, x.label, pf.needs.includes(x.id))).join('')}</div></div>
      <div class="fgroup"><h4>مرتب‌سازی</h4><div class="chips-wrap">${[['default', 'پیش‌فرض'], ['new', 'جدیدترین'], ['name', 'الفبایی']].map(s => chip('psort', s[0], s[1], pf.sort === s[0])).join('')}</div></div>
      <div class="fpanel-foot"><button class="btn btn-ghost btn-sm" data-act="pclear">پاک کردن فیلترها</button><button class="btn btn-primary btn-sm" data-act="ptoggle">نمایش ${fa(l.length)} محصول</button></div>` : '';
  $('#pactive').innerHTML = n
    ? pf.mats.map(m => `<button class="achip" data-act="pmat" data-v="${esc(m)}">${esc(m)} ${ic('x', 12)}</button>`).join('') +
    pf.needs.map(x => `<button class="achip" data-act="pneed" data-v="${esc(x)}">${esc(needName(x))} ${ic('x', 12)}</button>`).join('') +
    `<button class="achip clear" data-act="pclear">پاک کردن همه</button>` : '';

  $('#pinfo').textContent = `${fa(l.length)} محصول یافت شد`;
  $('#plist').innerHTML = l.length ? `<div class="pgrid ${pf.view}">${l.map(p => card(p)).join('')}</div>`
    : emptyBox('search', 'محصولی پیدا نشد', 'عبارت دیگری را جستجو کنید یا فیلترها را پاک کنید.', `<button class="btn btn-primary" data-act="pclear">پاک کردن فیلترها</button>`);

  const qs = new URLSearchParams();
  if (pf.q) qs.set('q', pf.q); if (pf.cat) qs.set('cat', pf.cat);
  if (pf.mats.length) qs.set('mat', pf.mats.join(',')); if (pf.needs.length) qs.set('need', pf.needs.join(','));
  if (pf.sort !== 'default') qs.set('sort', pf.sort);
  history.replaceState(null, '', '#/products' + (qs.toString() ? '?' + qs : ''));
  refreshStates();
}

/* --- صفحه محصول --- */
function productPage(p) {
  pushRecent(p.id);
  const c = catOf(p), B = D.brand;
  const rows = D.specLabels.filter(([k]) => p.specs[k]).map(([k, l]) => `<tr><th>${l}</th><td>${esc(p.specs[k])}</td></tr>`).join('');
  const steps = p.steps || c.steps || [], warn = p.warn || c.warn || [];
  const quick = [['setTime', 'گیرایی اولیه'], ['strength', 'استحکام برشی'], ['pack', 'بسته‌بندی']].filter(([k]) => p.specs[k]);
  const rel = [...D.products.filter(x => x.cat === p.cat && x.id !== p.id), ...D.products.filter(x => x.cat !== p.cat && x.materials.some(m => p.materials.includes(m)))].slice(0, 4);
  const msg = encodeURIComponent(`سلام، درباره «${p.name}» اطلاعات و استعلام می‌خواهم.`);
  const order = B.whatsapp ? `https://wa.me/${B.whatsapp}?text=${msg}` : `tel:${B.phoneLink}`;
  const needLabels = (p.tags || []).map(t => (D.needs.find(n => n.id === t) || {}).label).filter(Boolean);
  return `<div class="container">
      <nav class="crumbs no-print"><a href="#/">خانه</a>${ic('arrowL', 14)}<a href="#/products">محصولات</a>${ic('arrowL', 14)}<a href="#/products?cat=${c.id}">${esc(c.name)}</a>${ic('arrowL', 14)}<span>${esc(p.name)}</span></nav>
      <div class="pd">
        <div class="pd-gallery" style="--pc:${p.color || '#f97316'}">${visual(p)}${p.badge ? `<span class="badge" style="font-size:13px">${esc(p.badge)}</span>` : ''}</div>
        <div class="pd-info">
          <a class="pcat" href="#/products?cat=${c.id}">${esc(c.name)}</a>
          <h1>${esc(p.name)}</h1><div class="en">${esc(p.en || '')}</div>
          <p class="lead">${esc(p.short)}</p>
          ${quick.length ? `<div class="facts">${quick.map(([k, l]) => `<div class="fact"><small>${l}</small><b>${esc(p.specs[k])}</b></div>`).join('')}</div>` : ''}
          ${needLabels.length ? `<div class="chips" style="margin-bottom:20px">${needLabels.map(n => `<span class="chip" style="color:var(--pri);border-color:var(--pri)">${ic('check', 12)} ${esc(n)}</span>`).join('')}</div>` : ''}
          <div class="pd-actions">
            <button class="btn btn-primary" data-act="inquiry" data-id="${p.id}">${ic('chat', 18)} استعلام و سفارش</button>
            <button class="btn btn-ghost" data-act="compare" data-id="${p.id}">${ic('compare', 18)}<span>مقایسه</span></button>
            <button class="btn btn-ghost" data-act="fav" data-id="${p.id}">${ic('heart', 18)}<span>ذخیره</span></button>
            <button class="btn btn-ghost" data-act="share" aria-label="اشتراک‌گذاری">${ic('share', 18)}</button>
            <button class="btn btn-ghost" data-act="print" aria-label="چاپ">${ic('print', 18)}</button>
            ${p.datasheet ? `<a class="btn btn-ghost" href="${esc(safeHref(p.datasheet))}" target="_blank" rel="noopener">${ic('download', 18)} دیتاشیت</a>` : ''}
          </div>
          <div class="tabs-box">
            <div class="ptabs no-print"><button class="ptab active" data-act="tab" data-tab="t1">توضیحات</button><button class="ptab" data-act="tab" data-tab="t2">مشخصات فنی</button><button class="ptab" data-act="tab" data-tab="t3">روش مصرف</button><button class="ptab" data-act="tab" data-tab="t4">ایمنی و نگهداری</button></div>
            <div class="pane active" id="t1"><p>${esc(p.desc)}</p>
              <h4>ویژگی‌های کلیدی</h4><ul class="list-check">${p.features.map(f => `<li>${ic('check', 16)}<span>${esc(f)}</span></li>`).join('')}</ul>
              <h4>مناسب برای چسباندن</h4><div class="chips">${p.materials.map(m => `<span class="chip" style="font-size:13px;padding:3px 14px">${esc(m)}</span>`).join('')}</div>
              <h4>کاربردها</h4><div class="chips">${p.uses.map(m => `<span class="chip" style="font-size:13px;padding:3px 14px">${esc(m)}</span>`).join('')}</div></div>
            <div class="pane" id="t2"><table class="spec">${rows}</table></div>
            <div class="pane" id="t3"><ol class="steps">${steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol></div>
            <div class="pane" id="t4"><div class="warn"><ul>${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div><p style="margin-top:14px">ماندگاری: ${esc(p.specs.shelf || '—')} در بسته‌بندی اصلی، در مکان خنک و خشک.</p></div>
          </div>
        </div>
      </div>
      ${rel.length ? `<section class="section no-print">${secHead('محصولات مرتبط', 'ممکن است این‌ها هم برای شما مفید باشد')}<div class="pgrid">${rel.map(x => card(x)).join('')}</div></section>` : ''}
    </div>`;
}

/* --- راهنمای انتخاب --- */
let F = { mats: [], needs: [] };
function finderPage() {
  F = { mats: [], needs: [] };
  return `<div class="container"><div class="page-head"><h1>راهنمای انتخاب چسب</h1><p>جنس سطوح و نیازهای خود را انتخاب کنید؛ پیشنهادها همان لحظه در پایین نمایش داده می‌شود.</p></div>
      <div class="finder-step"><h3><span class="step-n">${fa(1)}</span><span class="fh">چه موادی را می‌خواهید بچسبانید؟<small>حداکثر ${fa(2)} مورد</small></span></h3><div class="chips-wrap" id="fmats"></div></div>
      <div class="finder-step"><h3><span class="step-n">${fa(2)}</span><span class="fh">نیازهای ویژه<small>اختیاری</small></span></h3><div class="chips-wrap" id="fneeds"></div></div>
      <section class="section" style="margin-top:34px"><div class="sec-head"><div><h2>پیشنهادهای ما</h2><p id="fcount"></p></div><button class="link-more" data-act="freset">پاک کردن انتخاب‌ها</button></div><div id="fres"></div></section></div>`;
}
function renderFinder() {
  const chip = (act, v, label, on) => `<button class="fchip${on ? ' on' : ''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${on ? ic('check', 14) : ''}${esc(label)}</button>`;
  $('#fmats').innerHTML = allMaterials().map(m => chip('fmat', m, m, F.mats.includes(m))).join('');
  $('#fneeds').innerHTML = D.needs.map(n => chip('fneed', n.id, n.label, F.needs.includes(n.id))).join('');
  const box = $('#fres'), cnt = $('#fcount');
  if (!F.mats.length && !F.needs.length) {
    cnt.textContent = '';
    box.innerHTML = emptyBox('wand', 'یک یا چند گزینه انتخاب کنید', 'پیشنهادها به‌صورت خودکار در همین‌جا نمایش داده می‌شود.');
    refreshStates(); return;
  }
  const max = F.mats.length * 3 + F.needs.length * 2;
  const list = D.products.map(p => {
    const mm = F.mats.filter(m => p.materials.includes(m)).length, nn = F.needs.filter(n => (p.tags || []).includes(n)).length;
    return { p, mm, s: mm * 3 + nn * 2 };
  }).filter(x => x.s > 0 && (!F.mats.length || x.mm > 0)).sort((a, b) => b.s - a.s);
  cnt.textContent = list.length ? `${fa(list.length)} محصول مناسب پیدا شد` : '';
  box.innerHTML = list.length ? `<div class="pgrid">${list.map(x => {
    const pct = Math.round(x.s / max * 100);
    return card(x.p, `<div class="match-row"><span>میزان تطابق: ${fa(pct)}٪</span><div class="match"><i style="width:${pct}%"></i></div></div>`);
  }).join('')}</div>` : emptyBox('search', 'محصول دقیقی پیدا نشد', 'برای دریافت مشاوره با کارشناسان ما تماس بگیرید.', `<a class="btn btn-primary" href="#/about">تماس با ما</a>`);
  refreshStates();
}

/* --- مقایسه --- */
let diffOnly = false;
function comparePage() {
  const items = state.cmp.map(prod).filter(Boolean);
  const head = `<div class="page-head"><h1>مقایسه محصولات</h1><p>تا ${fa(MAX)} محصول را هم‌زمان مقایسه کنید.</p></div>`;
  if (!items.length) return `<div class="container">${head}${emptyBox('compare', 'هنوز محصولی برای مقایسه انتخاب نکرده‌اید', 'روی دکمه «مقایسه» در کارت محصولات بزنید.', `<a class="btn btn-primary" href="#/products">مشاهده محصولات</a>`)}</div>`;
  const rows = D.specLabels.map(([k, l]) => ({ l, v: items.map(p => esc(p.specs[k] || '—')) }));
  rows.push({ l: 'مناسب برای', v: items.map(p => esc(p.materials.join('، '))) });
  rows.push({ l: 'ویژگی‌های کلیدی', v: items.map(p => `<ul class="mini">${p.features.slice(0, 4).map(f => `<li>${esc(f)}</li>`).join('')}</ul>`) });
  rows.push({ l: 'کاربردها', v: items.map(p => esc(p.uses.join('، '))) });
  const body = rows.map(r => `<tr class="${r.v.every(x => x === r.v[0]) ? 'same' : 'diff'}"><th class="rowh" scope="row">${r.l}</th>${r.v.map(x => `<td>${x}</td>`).join('')}</tr>`).join('');
  return `<div class="container">${head}
      <div class="cmp-tools"><label><input type="checkbox" data-act="diff" ${diffOnly ? 'checked' : ''} ${items.length < 2 ? 'disabled' : ''}> فقط تفاوت‌ها را نشان بده</label><span class="sp"></span>
        ${items.length < MAX ? `<a class="btn btn-ghost btn-sm" href="#/products">${ic('plus', 16)} افزودن محصول (${fa(MAX - items.length)} جای خالی)</a>` : ''}
        <button class="btn btn-ghost btn-sm" data-act="print">${ic('print', 16)} چاپ</button>
        <button class="btn btn-ghost btn-sm" data-act="clear-compare">${ic('x', 16)} پاک کردن همه</button></div>
      <div class="cmp-wrap"><table class="cmp${diffOnly ? ' only-diff' : ''}"><thead><tr><th class="rowh"></th>${items.map(p => `<th><div class="cmp-head"><button class="cmp-x" data-act="uncompare" data-id="${p.id}" aria-label="حذف">${ic('x', 14)}</button><div class="th-img">${visual(p)}</div><a class="nm" href="#/product/${p.id}">${esc(p.name)}</a><span class="chip">${esc(catOf(p).name)}</span></div></th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
      <p style="color:var(--muted);font-size:13px;margin-top:12px">ردیف‌هایی که عنوانشان نارنجی است، بین محصولات تفاوت دارند.</p></div>`;
}

function favoritesPage() {
  const l = state.fav.map(prod).filter(Boolean);
  return `<div class="container"><div class="page-head"><h1>علاقه‌مندی‌ها</h1><p>محصولاتی که ذخیره کرده‌اید (روی همین دستگاه ذخیره می‌شود).</p></div><div style="margin-top:22px">
      ${l.length ? `<div class="pgrid">${l.map(p => card(p)).join('')}</div>` : emptyBox('heart', 'لیست علاقه‌مندی‌ها خالی است', 'روی آیکن قلب محصولات بزنید تا اینجا ذخیره شوند.', `<a class="btn btn-primary" href="#/products">مشاهده محصولات</a>`)}</div></div>`;
}

function aboutPage() {
  const b = D.brand;
  const cards = [
    ['phone', 'تلفن', b.phone, `tel:${b.phoneLink}`], b.whatsapp ? ['chat', 'واتساپ', 'ارسال پیام', `https://wa.me/${b.whatsapp}`] : null,
    ['mail', 'ایمیل', b.email, `mailto:${b.email}`], ['pin', 'آدرس', b.address, ''], ['clock', 'ساعات کاری', b.hours, '']
  ].filter(Boolean);
  return `<div class="container"><div class="page-head"><h1>تماس و درباره ما</h1><p>${esc(b.about)}</p></div>
      <section class="section" style="margin-top:30px"><div class="contact-grid">${cards.map(c => `<${c[3] ? `a href="${esc(c[3])}" target="_blank" rel="noopener"` : 'div'} class="contact-card"><span class="cat-ic">${ic(c[0], 24)}</span><span><small>${c[1]}</small><b ${c[0] === 'pin' || c[0] === 'clock' ? 'style="direction:rtl"' : ''}>${esc(c[2])}</b></span></${c[3] ? 'a' : 'div'}>`).join('')}</div>
      ${b.pdf ? `<p style="margin-top:20px"><a class="btn btn-primary" href="${esc(safeHref(b.pdf))}" target="_blank" rel="noopener">${ic('download', 18)} دانلود کاتالوگ PDF</a></p>` : ''}</section>
      <section class="section">${secHead('چرا ' + esc(b.name) + '؟')}<div class="why">${D.features.map(f => `<div class="why-item"><span class="cat-ic">${ic(f.icon, 26)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div></section>
      <section class="section">${secHead('سوالات متداول')}${D.faq.map(f => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section></div>`;
}

const notFound = () => `<div class="container" style="margin-top:40px">${emptyBox('search', 'صفحه پیدا نشد', 'آدرس صفحه یا محصول معتبر نیست.', `<a class="btn btn-primary" href="#/">بازگشت به خانه</a>`)}</div>`;

/* ---------- مسیریابی ---------- */
function route(keepScroll) {
  clearInterval(heroTimer);
  const { parts, q } = parseHash(), page = parts[0] || 'home';
  let html = '', after = null, title = D.brand.name;
  switch (page) {
    case 'home': html = homePage(); after = initHero; break;
    case 'categories': html = categoriesPage(q); after = renderCats; title = 'دسته‌بندی‌ها'; break;
    case 'products': html = productsPage(q); after = renderList; title = 'محصولات'; break;
    case 'product': { const p = prod(parts[1]); if (p) { html = productPage(p); title = p.name; } else html = notFound(); break; }
    case 'finder': html = finderPage(); after = renderFinder; title = 'راهنمای انتخاب چسب'; break;
    case 'compare': html = comparePage(); title = 'مقایسه محصولات'; break;
    case 'favorites': html = favoritesPage(); title = 'علاقه‌مندی‌ها'; break;
    case 'about': html = aboutPage(); title = 'تماس و درباره ما'; break;
    default: html = notFound();
  }
  const y = window.scrollY;
  app.innerHTML = `<div class="page">${html}</div>`;
  reveal(app);
  setupSnap(page, app);
  document.title = (page === 'home' ? '' : title + ' | ') + D.brand.name + (page === 'home' ? ' — کاتالوگ دیجیتال چسب' : '');
  after && after();
  initHS();
  setActive(page); refreshStates();
  window.scrollTo({ top: keepScroll ? y : 0, behavior: 'instant' });
}

/* ---------- رویدادها ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]') || e.target.id === 'searchModal') closeSearch();
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  switch (a) {
    case 'theme': applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); break;
    case 'search': openSearch(); break;
    case 'fav': toggleFav(id); refreshStates(); if (curPage() === 'favorites') route(true); break;
    case 'compare': toggleCompare(id); refreshStates(); break;
    case 'uncompare': state.cmp = state.cmp.filter(x => x !== id); store.set('cmp', state.cmp); if (curPage() === 'compare') route(true); else refreshStates(); break;
    case 'clear-compare': state.cmp = []; store.set('cmp', []); toast('لیست مقایسه پاک شد'); if (curPage() === 'compare') route(true); else refreshStates(); break;
    case 'tab': { const box = t.closest('.tabs-box'); $$('.ptab', box).forEach(x => x.classList.toggle('active', x === t)); $$('.pane', box).forEach(x => x.classList.toggle('active', x.id === t.dataset.tab)); break; }
    case 'hero-next': heroApi && heroApi.next(); break;
    case 'hero-prev': heroApi && heroApi.prev(); break;
    case 'hero-dot': heroApi && heroApi.to(+t.dataset.i); break;
    case 'pcat': pf.cat = t.dataset.cat; renderList(); break;
    case 'pview': pf.view = t.dataset.v; store.set('view', pf.view); renderList(); break;
    case 'ccat': cf = t.dataset.cat; renderCats(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'hs': { const s = t.closest('.hs').querySelector('.hscroll'); s.scrollBy({ left: +t.dataset.d * s.clientWidth * .8, behavior: 'smooth' }); break; }
    case 'catpick': openCatPicker(); break;
    case 'install': installApp(); break;
    case 'ptoggle': pf.open = !pf.open; renderList(); break;
    case 'pmat': toggleIn(pf.mats, t.dataset.v); renderList(); break;
    case 'pneed': toggleIn(pf.needs, t.dataset.v); renderList(); break;
    case 'psort': pf.sort = t.dataset.v; renderList(); break;
    case 'pclear': pf = { ...pf, q: '', cat: '', mats: [], needs: [], sort: 'default' }; $('#pq').value = ''; renderList(); break;
    case 'fmat': { const v = t.dataset.v, i = F.mats.indexOf(v); if (i > -1) F.mats.splice(i, 1); else { if (F.mats.length >= 2) { toast('حداکثر ۲ جنس را می‌توانید انتخاب کنید'); break; } F.mats.push(v); } renderFinder(); break; }
    case 'fneed': { const v = t.dataset.v, i = F.needs.indexOf(v); i > -1 ? F.needs.splice(i, 1) : F.needs.push(v); renderFinder(); break; }
    case 'freset': F = { mats: [], needs: [] }; renderFinder(); break;
    case 'print': window.print(); break;
    case 'inquiry': openInquiry(prod(id), ic); break;
    case 'share': (async () => {
      if (navigator.share) { try { await navigator.share({ title: document.title, url: location.href }); return; } catch { } }
      try { await navigator.clipboard.writeText(location.href); toast('لینک کپی شد'); } catch { toast(location.href); }
    })(); break;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'sInput') renderSearch(e.target.value);
  if (e.target.id === 'pq') { pf.q = e.target.value; renderList(); }
  if (e.target.id === 'cq') { cq = e.target.value; cf = ''; renderCats(); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.act === 'diff') { diffOnly = e.target.checked; $('.cmp')?.classList.toggle('only-diff', diffOnly); }
});
document.addEventListener('keydown', e => {
  const open = !$('#searchModal').hidden;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? closeSearch() : openSearch(); return; }
  if (e.key === '/' && !open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); return; }
  if (!open) return;
  if (e.key === 'Escape') closeSearch();
  const items = $$('#sResults .sitem');
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
    e.preventDefault(); sSel = (sSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((x, i) => x.classList.toggle('sel', i === sSel)); items[sSel].scrollIntoView({ block: 'nearest' });
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (sSel >= 0 && items[sSel]) items[sSel].click();
    else { const q = $('#sInput').value.trim(); closeSearch(); location.hash = q ? '#/products?q=' + encodeURIComponent(q) : '#/products'; }
  }
});
window.addEventListener('hashchange', () => route());

/* ---------- نصب به‌عنوان وب‌اپ (PWA) ---------- */
window.addEventListener('resize', initHS);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}
/* ---------- شروع ---------- */
initInstall({ toast });
buildChrome();
route();
