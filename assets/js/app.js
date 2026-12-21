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
import { ic } from './ui/icons.js';
import { visual } from './ui/visual.js';
import { toast } from './ui/toast.js';
import { applyTheme } from './ui/theme.js';
import { searchProducts, openSearch, closeSearch, renderSearch, initSearchKeys } from './ui/search.js';
import { toggleFav, toggleCompare, pushRecent, refreshStates } from './ui/cmpbar.js';
import { buildChrome, setActive } from './ui/chrome.js';
import { secHead, stat, catCard, hscroll, initHS, card, emptyBox } from './ui/components.js';
import { hero, initHero, stopHero, heroGo } from './ui/hero.js';

const app = $('#app');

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
  stopHero();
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
    case 'hero-next': heroGo('next'); break;
    case 'hero-prev': heroGo('prev'); break;
    case 'hero-dot': heroGo('to', +t.dataset.i); break;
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

window.addEventListener('hashchange', () => route());

/* ---------- نصب به‌عنوان وب‌اپ (PWA) ---------- */
window.addEventListener('resize', initHS);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}
/* ---------- شروع ---------- */
initSearchKeys();
initInstall({ toast });
buildChrome();
route();
