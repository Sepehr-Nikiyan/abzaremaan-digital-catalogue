import { $, $$ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { D, S, prod } from '../core/catalog.js';
import { safeHref } from '../core/safe.js';
import { ic } from './icons.js';
import { visual } from './visual.js';

/* ---------- هیرو ---------- */
function activeBanners() {
  if (!S.heroEnabled) return [];
  const now = Date.now();
  return D.banners.filter(b => b.active
    && (!b.endDate || new Date(b.endDate + 'T23:59:59').getTime() > now)
    && (!b.startDate || new Date(b.startDate).getTime() <= now));
}
export function hero() {
  const bs = activeBanners(); if (!bs.length) return '';
  const imageFor = b => b.imageEnabled
    ? (b.image || b.imageTablet || b.imageMobile || '') : '';
  const tone = b => imageFor(b) ? 'dark' : b.style === 'gray' ? 'light' : 'dark';
  const slides = bs.map((b, i) => {
    const p = b.product && prod(b.product);
    const desktop = imageFor(b);
    const tablet = b.imageTablet || desktop;
    const mobile = b.imageMobile || tablet || desktop;
    const image = desktop ? `<picture class="slide-picture" aria-hidden="true">
          <source media="(max-width: 720px)" srcset="${esc(mobile)}">
          <source media="(max-width: 980px)" srcset="${esc(tablet)}">
          <img src="${esc(desktop)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">
        </picture>` : '';
    const left = b.endDate ? Math.ceil((new Date(b.endDate + 'T23:59:59') - Date.now()) / 864e5) : null;
    return `<div class="slide s-${b.style || 'orange'}${desktop ? ' has-image' : ''}${i ? '' : ' active'}" data-tone="${tone(b)}" ${i ? 'aria-hidden="true"' : ''}>
        ${image}
        <div class="slide-txt">${b.tag ? `<span class="tag">${esc(b.tag)}</span>` : ''}<h2>${esc(b.title)}</h2><p>${esc(b.text)}</p>
        ${left !== null && left <= 60 ? `<div class="countdown">${ic('clock', 16)} ${fa(left)} روز تا پایان آفر</div>` : ''}
        ${b.cta ? `<a class="btn btn-light" href="${esc(safeHref(b.link, '#/products'))}">${esc(b.cta)} ${ic('arrowL', 18)}</a>` : ''}</div>
        ${desktop ? '' : `<div class="slide-art"><div class="art">${p ? visual(p) : ic(b.icon || 'layers', 120)}</div></div>`}</div>`;
  }).join('');
  const multi = bs.length > 1;
  return `<section class="hero" data-tone="${tone(bs[0])}" aria-roledescription="carousel" aria-label="بنرها و آفرهای ویژه">${slides}
      ${multi ? `<button class="hero-arrow prev" data-act="hero-next" aria-label="بعدی">${ic('arrowR', 22)}</button><button class="hero-arrow next" data-act="hero-prev" aria-label="قبلی">${ic('arrowL', 22)}</button>
      <div class="dots">${bs.map((_, i) => `<button class="dot${i ? '' : ' on'}" data-act="hero-dot" data-i="${i}" aria-label="اسلاید ${fa(i + 1)}"></button>`).join('')}</div>` : ''}</section>`;
}
let heroTimer, heroApi = null;
export function initHero() {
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
export const stopHero = () => clearInterval(heroTimer);
export const heroGo = (m, n) => heroApi && heroApi[m](n);