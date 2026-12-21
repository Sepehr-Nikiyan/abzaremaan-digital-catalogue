import { fa, esc } from '../core/format.js';
import { D, prod } from '../core/catalog.js';
import { state } from '../core/state.js';
import { ic } from '../ui/icons.js';
import { visual } from '../ui/visual.js';
import { secHead, stat, catCard, hscroll, card } from '../ui/components.js';
import { hero } from '../ui/hero.js';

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

export function homePage() {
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