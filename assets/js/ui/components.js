import { $, $$ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { D, catOf, catCount } from '../core/catalog.js';
import { ic, ICONS } from './icons.js';
import { visual } from './visual.js';

/* ---------- اجزای مشترک UI ---------- */
export const secHead = (t, sub, href, more) => `<div class="sec-head"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${href ? `<a class="link-more" href="${href}">${more} ${ic('arrowL', 18)}</a>` : ''}</div>`;
export const stat = (n, l) => `<div class="stat"><b>${fa(n)}</b><span>${l}</span></div>`;
const defaultCatIcon = name => {
  const rules = [
    [/سیلیکون|روان.?کننده|اسپری|حلال|رقیق.?کننده|پاک.?کننده|فوم/, 'flask'],
    [/عایق برق|برق/, 'bolt'],
    [/نوار|بسته.?بندی/, 'layers'],
    [/رنگ|قلم.?مو/, 'drop'],
    [/چوب/, 'tree'],
    [/لوله|اتصالات|بست/, 'link'],
    [/خودرویی|خودرو|واشر/, 'truck'],
    [/سنگ|کاشی|سرامیک|پرسلان|پودری|ملات/, 'layers'],
    [/چسب|درزگیر|ماستیک|اپوکسی|حرارتی/, 'box']
  ];
  return rules.find(([pattern]) => pattern.test(name))?.[1] || 'grid';
};
export const catIcon = (category, size = 36) => {
  if (category.image) return `<img src="${esc(category.image)}" alt="" loading="lazy">`;
  const icon = ICONS[category.icon] ? category.icon : defaultCatIcon(category.name || '');
  return ic(icon, size);
};
export const catCard = (c, i) => `<a class="cat-card" href="#/categories?cat=${c.id}"><span class="cat-no">${fa(String(i + 1).padStart(2, '0'))}</span><span class="cat-ic">${catIcon(c, 42)}</span><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><span class="n">${fa(catCount(c.id))} محصول ${ic('arrowL', 16)}</span></a>`;
export const hscroll = (inner, id = '', cls = '') => `<div class="hs"><button class="hs-btn hs-prev" data-act="hs" data-d="1" aria-label="قبلی" tabindex="-1">${ic('arrowR', 20)}</button><div class="hscroll${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}>${inner}</div><button class="hs-btn hs-next" data-act="hs" data-d="-1" aria-label="بعدی" tabindex="-1">${ic('arrowL', 20)}</button></div>`;
export function initHS() {
  $$('.hs').forEach(h => { const s = $('.hscroll', h); h.classList.toggle('ov', s.scrollWidth > s.clientWidth + 8); });
  document.querySelectorAll('[data-badge-color]').forEach(badge => {
    const color = badge.dataset.badgeColor;
    if (/^#[\da-f]{6}$/i.test(color || '')) badge.style.setProperty('--badge-color', color);
  });
  document.querySelectorAll('.home-product-slider[data-color]').forEach(section => {
    if (/^#[\da-f]{6}$/i.test(section.dataset.color || '')) {
      section.style.setProperty('--slider-accent', section.dataset.color);
    }
  });
}
export function card(p, extra = '') {
  const c = catOf(p);
  const badgeColor = (D.badges || []).find(b => b.label === p.badge)?.color;
  const badgeData = /^#[\da-f]{6}$/i.test(badgeColor || '') ? ` data-badge-color="${esc(badgeColor)}"` : '';
  return `<article class="pcard">
      <a class="pcard-img" href="#/product/${p.id}" data-product-color="${esc(p.color || '#f97316')}" aria-label="${esc(p.name)}">${visual(p)}${p.badge ? `<span class="badge"${badgeData}>${esc(p.badge)}</span>` : ''}</a>
      <button class="fav-btn" data-act="fav" data-id="${p.id}" aria-label="علاقه‌مندی">${ic('heart', 18)}</button>
      <div class="pcard-body"><a class="pcat" href="#/products?cat=${c.id}">${esc(c.name)}</a>
        <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3><p>${esc(p.short)}</p></div>
      ${extra}
      <div class="pcard-foot"><a class="btn btn-primary btn-sm" href="#/product/${p.id}"><span class="t-full">مشاهده جزئیات</span><span class="t-short">جزئیات</span></a>
        <button class="btn btn-ghost btn-sm" data-act="compare" data-id="${p.id}" title="افزودن به مقایسه">${ic('compare', 16)}<span>مقایسه</span></button></div>
    </article>`;
}
export const emptyBox = (icon, title, text, btn) => `<div class="empty">${ic(icon, 44)}<h3>${title}</h3><p>${text}</p>${btn || ''}</div>`;