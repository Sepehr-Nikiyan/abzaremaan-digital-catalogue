import { esc } from '../core/format.js';
import { D, catOf } from '../core/catalog.js';
import { safeHref } from '../core/safe.js';
import { ic } from '../ui/icons.js';
import { visual } from '../ui/visual.js';
import { secHead, card, hscroll } from '../ui/components.js';
import { pushRecent } from '../ui/cmpbar.js';

export function productPage(p) {
  pushRecent(p.id);
  const c = catOf(p);
  const rows = D.specLabels.filter(([k]) => p.specs[k]).map(([k, label]) => `<tr><th>${label}</th><td>${esc(p.specs[k])}</td></tr>`).join('');
  const steps = p.steps || c.steps || [], warn = p.warn || c.warn || [];
  const quick = [['setTime', 'گیرایی اولیه'], ['strength', 'استحکام برشی'], ['pack', 'بسته‌بندی']].filter(([k]) => p.specs[k]);
  const related = [...D.products.filter(x => x.cat === p.cat && x.id !== p.id), ...D.products.filter(x => x.cat !== p.cat && x.materials.some(m => p.materials.includes(m)))].slice(0, 8);
  const needLabels = (p.tags || []).map(t => (D.needs.find(n => n.id === t) || {}).label).filter(Boolean);
  const images = [...new Set([p.image, ...(Array.isArray(p.images) ? p.images : [])]
    .filter(image => typeof image === 'string' && image))];
  const gallery = images.length
    ? `<div class="pd-gallery has-gallery" data-product-color="${esc(p.color || '#f97316')}">
        <div class="pd-gallery-main"><img src="${esc(images[0])}" alt="${esc(p.name)}" fetchpriority="high"></div>
        ${images.length > 1 ? `<div class="pd-gallery-thumbs" role="group" aria-label="تصاویر ${esc(p.name)}">
          ${images.map((image, index) => `<button class="pd-gallery-thumb${index ? '' : ' active'}" type="button"
            data-act="product-image" data-src="${esc(image)}" aria-label="تصویر ${index + 1} از ${images.length}"
            aria-pressed="${index === 0}">
            <img src="${esc(image)}" alt="" loading="lazy" decoding="async">
          </button>`).join('')}
        </div>` : ''}
        ${p.badge ? `<span class="badge badge-large">${esc(p.badge)}</span>` : ''}
      </div>`
    : `<div class="pd-gallery" data-product-color="${esc(p.color || '#f97316')}">${visual(p)}${p.badge ? `<span class="badge badge-large">${esc(p.badge)}</span>` : ''}</div>`;
  return `<div class="container">
      <nav class="crumbs no-print"><a href="#/">خانه</a>${ic('arrowL', 14)}<a href="#/products">محصولات</a>${ic('arrowL', 14)}<a href="#/products?cat=${c.id}">${esc(c.name)}</a>${ic('arrowL', 14)}<span>${esc(p.name)}</span></nav>
      <div class="pd">
        ${gallery}
        <div class="pd-info">
          <a class="pcat" href="#/products?cat=${c.id}">${esc(c.name)}</a>
          <h1>${esc(p.name)}</h1><div class="en">${esc(p.en || '')}</div>
          <p class="lead">${esc(p.short)}</p>
          ${quick.length ? `<div class="facts">${quick.map(([k, label]) => `<div class="fact"><small>${label}</small><b>${esc(p.specs[k])}</b></div>`).join('')}</div>` : ''}
          ${needLabels.length ? `<div class="chips pd-needs">${needLabels.map(label => `<span class="chip pd-need-chip">${ic('check', 12)} ${esc(label)}</span>`).join('')}</div>` : ''}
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
              <h4>ویژگی‌های کلیدی</h4><ul class="list-check">${p.features.map(feature => `<li>${ic('check', 16)}<span>${esc(feature)}</span></li>`).join('')}</ul>
              <h4>مناسب برای چسباندن</h4><div class="chips">${p.materials.map(material => `<span class="chip pd-detail-chip">${esc(material)}</span>`).join('')}</div>
              <h4>کاربردها</h4><div class="chips">${p.uses.map(use => `<span class="chip pd-detail-chip">${esc(use)}</span>`).join('')}</div></div>
            <div class="pane" id="t2"><table class="spec">${rows}</table></div>
            <div class="pane" id="t3"><ol class="steps">${steps.map(step => `<li><span>${esc(step)}</span></li>`).join('')}</ol></div>
            <div class="pane" id="t4"><div class="warn"><ul>${warn.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div><p class="product-shelf-note">ماندگاری: ${esc(p.specs.shelf || '—')} در بسته‌بندی اصلی، در مکان خنک و خشک.</p></div>
          </div>
        </div>
      </div>
      ${related.length ? `<section class="section no-print">${secHead('محصولات مرتبط', 'ممکن است این‌ها هم برای شما مفید باشد')}${hscroll(related.map(product => card(product)).join(''), '', 'pc')}</section>` : ''}
    </div>`;
}
