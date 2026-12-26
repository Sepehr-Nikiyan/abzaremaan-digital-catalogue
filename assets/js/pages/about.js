import { esc } from '../core/format.js';
import { D } from '../core/catalog.js';
import { safeHref } from '../core/safe.js';
import { ic } from '../ui/icons.js';
import { secHead } from '../ui/components.js';

export function aboutPage() {
  const b = D.brand;
  const cards = [
    ['phone', 'تلفن', b.phone, `tel:${b.phoneLink}`],
    b.whatsapp ? ['chat', 'واتساپ', 'ارسال پیام', `https://wa.me/${b.whatsapp}`] : null,
    b.instagram ? ['share', 'اینستاگرام', b.instagram, safeHref(b.instagram, '')] : null,
    b.telegram ? ['chat', 'تلگرام', b.telegram, safeHref(b.telegram, '')] : null,
    ['mail', 'ایمیل', b.email, `mailto:${b.email}`],
    ['pin', 'آدرس', b.address, b.locationUrl ? safeHref(b.locationUrl) : ''],
    b.location ? ['map', 'موقعیت مکانی', b.location, b.locationUrl ? safeHref(b.locationUrl) : ''] : null,
    ['clock', 'ساعات کاری', b.hours, '']
  ].filter(Boolean);
  return `<div class="container"><div class="page-head"><h1>تماس و درباره ما</h1></div>
      <section class="about-intro${b.aboutImage ? ' has-image' : ''}"><div class="about-copy"><p>${esc(b.about)}</p></div>
        ${b.aboutImage ? `<img src="${esc(b.aboutImage)}" alt="درباره ${esc(b.name)}" loading="lazy">` : ''}</section>
      <section class="section about-contact"><div class="contact-grid">${cards.map(card => `<${card[3] ? `a href="${esc(card[3])}" target="_blank" rel="noopener"` : 'div'} class="contact-card"><span class="cat-ic">${ic(card[0], 24)}</span><span><small>${card[1]}</small><b class="${card[0] === 'pin' || card[0] === 'clock' ? 'contact-rtl' : ''}">${esc(card[2])}</b></span></${card[3] ? 'a' : 'div'}>`).join('')}</div>
      ${b.pdf ? `<p class="about-pdf"><a class="btn btn-primary" href="${esc(safeHref(b.pdf))}" target="_blank" rel="noopener">${ic('download', 18)} دانلود کاتالوگ PDF</a></p>` : ''}</section>
      <section class="section">${secHead('چرا ' + esc(b.name) + '؟')}<div class="why">${D.features.map(feature => `<div class="why-item"><span class="cat-ic">${feature.image ? `<img src="${esc(feature.image)}" alt="" loading="lazy">` : ic(feature.icon, 26)}</span><h3>${esc(feature.title)}</h3><p>${esc(feature.text)}</p></div>`).join('')}</div></section>
      <section class="section">${secHead('سوالات متداول')}${D.faq.map(item => `<details class="faq"><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join('')}</section></div>`;
}
