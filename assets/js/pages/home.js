import { fa, esc } from '../core/format.js';
import { D, prod } from '../core/catalog.js';
import { state } from '../core/state.js';
import { ic } from '../ui/icons.js';
import { secHead, stat, catCard, hscroll, card } from '../ui/components.js';
import { hero } from '../ui/hero.js';

function cover() {
  const b = D.brand;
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
      <div class="cover-art" aria-hidden="true">
        <img class="cover-image" src="assets/img/homepage-cover-compress.webp" alt="" fetchpriority="high">
      </div>
    </section>`;
}

function sliderProducts(slider) {
  const selected = Array.isArray(slider.products) ? slider.products : [];
  if (selected.length) {
    const productsById = new Map(D.products.map(product => [product.id, product]));
    return selected.map(id => productsById.get(id)).filter(Boolean);
  }
  let products = D.products.slice();
  if (slider.type === 'featured') products = products.filter(product => product.featured);
  else if (slider.type === 'bestsellers') products.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0));
  else if (slider.type === 'newest') products.sort((a, b) => {
    const dateOrder = Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '');
    if (Number.isFinite(dateOrder) && dateOrder) return dateOrder;
    return Number(b.badge === 'جدید') - Number(a.badge === 'جدید');
  });
  else products = [];
  return products.slice(0, 8);
}

function homeSlider(slider, index) {
  if (!slider.enabled) return '';
  const products = sliderProducts(slider);
  if (!products.length) return '';
  const end = slider.timerEnabled && slider.endDate
    ? new Date(`${slider.endDate}T23:59:59`).getTime() : 0;
  const timer = end > Date.now()
    ? `<span class="home-countdown" data-countdown="${end}"></span>` : '';
  const cls = slider.autoplay ? ' home-slider-autoplay' : '';
  return `<div class="panel" data-label="${esc(slider.title || `پیشنهاد ${index + 1}`)}"><div class="container">
    <section class="section home-product-slider${cls}" data-autoplay="${Boolean(slider.autoplay)}" data-interval="${Math.max(2, Math.min(60, Number(slider.interval) || 6))}">
      <div class="sec-head"><div><h2>${esc(slider.title || 'محصولات پیشنهادی')}</h2>${slider.text ? `<p>${esc(slider.text)}</p>` : ''}</div>
        <div class="home-slider-meta">${timer}<a class="link-more" href="#/products">همه محصولات ${ic('arrowL', 18)}</a></div>
      </div>${hscroll(products.map(product => card(product)).join(''), `home-slider-${index}`, 'pc')}
    </section></div></div>`;
}

let sliderIntervals = [];
export function stopHomeSliders() {
  sliderIntervals.forEach(clearInterval);
  sliderIntervals = [];
}

export function initHomeSliders() {
  stopHomeSliders();
  document.querySelectorAll('.home-product-slider').forEach(section => {
    const track = section.querySelector('.hscroll');
    const countdown = section.querySelector('[data-countdown]');
    if (countdown) {
      const end = Number(countdown.dataset.countdown);
      const update = () => {
        const remaining = Math.max(0, end - Date.now());
        const days = Math.floor(remaining / 864e5);
        const hours = Math.floor(remaining % 864e5 / 36e5);
        const minutes = Math.floor(remaining % 36e5 / 6e4);
        countdown.textContent = `پایان آفر: ${fa(days)} روز و ${fa(hours)}:${fa(minutes).padStart(2, '۰')}`;
      };
      update();
      sliderIntervals.push(setInterval(update, 60000));
    }
    if (section.dataset.autoplay !== 'true' || !track || track.scrollWidth <= track.clientWidth) return;
    let timer;
    const advance = () => track.scrollBy({ left: Math.max(220, track.clientWidth * .8), behavior: 'smooth' });
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
        else advance();
      }, Number(section.dataset.interval) * 1000);
    };
    section.addEventListener('mouseenter', () => clearInterval(timer));
    section.addEventListener('mouseleave', start);
    start();
    sliderIntervals.push(timer);
  });
}

export function homePage() {
  const rec = state.recent.map(prod).filter(Boolean).slice(0, 8);
  const panel = (label, inner) => `<div class="panel" data-label="${label}"><div class="container">${inner}</div></div>`;
  const sliders = Array.isArray(D.homeSliders) ? D.homeSliders : [];
  const orderedSliders = sliders.filter(slider => slider && slider.id != null && String(slider.id).trim());
  const blocks = new Map([
    ['cover', panel('شروع', cover())],
    ['hero', panel('آفرها و آمار', `<div data-reveal>${hero()}</div>
        <div class="stats" data-stagger>${stat(D.products.length, 'محصول')}${stat(D.categories.length, 'دسته‌بندی')}${(D.brand.stats || []).map(s => `<div class="stat"><b>${fa(s.n)}</b><span>${esc(s.l)}</span></div>`).join('')}</div>`)],
    ['categories', panel('دسته‌بندی‌ها', `<section class="section" data-reveal>${secHead('دسته‌بندی محصولات', 'بر اساس نوع چسب و کاربرد', '#/categories', 'همه دسته بندی‌ها')}${hscroll(D.categories.map(catCard).join(''))}</section>`)],
    ['finder', panel('راهنمای انتخاب', `<section class="section" data-reveal><div class="cta"><div><h3>نمی‌دانید کدام چسب مناسب کار شماست؟</h3><p>جنس سطوح و نیازهایتان را انتخاب کنید تا بهترین گزینه‌ها را به شما پیشنهاد دهیم.</p></div><a class="btn btn-light" href="#/finder">${ic('wand', 18)} شروع راهنمای انتخاب</a></div></section>`)],
    ['why', panel('چرا ما', `<section class="section"><div data-reveal>${secHead('چرا ' + esc(D.brand.name) + '؟', 'دلیل اعتماد مشتریان و همکاران ما')}</div><div class="why" data-stagger>${D.features.map(f => `<div class="why-item"><span class="cat-ic">${f.image ? `<img src="${esc(f.image)}" alt="" loading="lazy">` : ic(f.icon, 26)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}</div></section>`)],
    ['recent', rec.length ? panel('بازدیدهای اخیر', `<section class="section"><div data-reveal>${secHead('بازدیدهای اخیر شما')}</div><div data-reveal>${hscroll(rec.map(p => card(p)).join(''), '', 'pc')}</div></section>`) : ''],
    ['faq', panel('سوالات متداول', `<section class="section" data-reveal>${secHead('سوالات متداول')}${D.faq.map(f => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>`)]
  ]);
  const defaultOrder = ['cover', 'hero', 'categories', 'finder',
    ...orderedSliders.map(slider => `slider:${slider.id}`), 'why', 'recent', 'faq'];
  orderedSliders.forEach((slider, index) => {
    const key = `slider:${slider.id}`;
    blocks.set(key, homeSlider(slider, index));
  });
  const configuredOrder = Array.isArray(D.settings?.homeSectionOrder) ? D.settings.homeSectionOrder : [];
  const order = [];
  const included = new Set();
  for (const key of configuredOrder) {
    if (typeof key === 'string' && blocks.has(key) && !included.has(key)) {
      order.push(key);
      included.add(key);
    }
  }
  for (const key of defaultOrder) {
    if (blocks.has(key) && !included.has(key)) {
      order.push(key);
      included.add(key);
    }
  }
  return order.map(key => blocks.get(key)).join('');
}