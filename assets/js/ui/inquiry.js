import { $ } from '../core/dom.js';
import { D } from '../core/catalog.js';
import { esc } from '../core/format.js';
import { safeHref } from '../core/safe.js';

const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const latin = s => String(s).replace(/[۰-۹٠-٩]/g, d => { const i = FA.indexOf(d); return i > -1 ? i : AR.indexOf(d); });
const cleanPhone = s => latin(s).replace(/[\s\-()]/g, '').replace(/^(\+98|0098)/, '0');
const cleanName = s => String(s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim();

let dlg, body, ic;

function build() {
  dlg = document.createElement('dialog');
  dlg.className = 'inq';
  dlg.setAttribute('aria-labelledby', 'inqT');
  dlg.innerHTML = `<div class="inq-in"><button type="button" class="inq-x" data-x aria-label="بستن">${ic('x', 18)}</button><div id="inqBody"></div></div>`;
  body = $('#inqBody', dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) dlg.close(); });
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; body.onclick = null; body.innerHTML = ''; });
  document.body.append(dlg);
}

function stepForm(p) {
  body.onclick = null;
  body.innerHTML = `<h3 id="inqT">استعلام «${esc(p.name)}»</h3>
    <p class="inq-sub">برای شروع گفتگو با کارشناسان، نام و شماره تماس خود را وارد کنید.</p>
    <form novalidate>
      <label>نام و نام خانوادگی<input class="input" name="n" autocomplete="name" maxlength="60" required></label>
      <label>شماره تماس<input class="input" name="t" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" dir="ltr" placeholder="09123456789" required></label>
      <p class="inq-err" role="alert" hidden></p>
      <button class="btn btn-primary inq-go" type="submit">ادامه</button>
    </form>`;
  const f = $('form', body), err = $('.inq-err', body);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = cleanName(f.n.value), tel = cleanPhone(f.t.value);
    const bad = name.length < 3 ? 'نام و نام خانوادگی را وارد کنید.'
      : !/^0\d{10}$/.test(tel) ? 'شماره تماس معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).' : '';
    err.hidden = !bad; err.textContent = bad;
    if (!bad) stepChannels(p, name, tel);
  });
  setTimeout(() => f.n.focus(), 50);
}

function stepChannels(p, name, tel) {
  const B = D.brand, idRe = /^[A-Za-z0-9_]{3,32}$/;
  const msg = `سلام، من ${name} (${tel}) هستم. درباره «${p.name}» اطلاعات و استعلام می‌خواهم.`;
  const tl = B.phoneLink ? safeHref('tel:' + B.phoneLink, '') : '';
  const wa = /^\d{8,15}$/.test(B.whatsapp || '') ? `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(msg)}` : '';
  const bale = idRe.test(B.bale || '') ? `https://ble.ir/${B.bale}` : '';
  const rub = idRe.test(B.rubika || '') ? `https://rubika.ir/${B.rubika}` : '';
  const ch = (cls, title, sub, href, copy) => !href ? '' :
    `<a class="inq-ch ${cls}" href="${esc(href)}"${href.startsWith('https') ? ' target="_blank" rel="noopener"' : ''}${copy ? ' data-copy' : ''}>
      <span class="inq-ic">${ic(cls === 'ch-tel' ? 'phone' : 'chat', 22)}</span><span><b>${title}</b><small>${sub}</small></span>${ic('arrowL', 16)}</a>`;
  body.innerHTML = `<h3 id="inqT">راه ارتباطی را انتخاب کنید</h3>
    <p class="inq-sub">${esc(name)} عزیز، از هر راهی که راحت‌تر هستید با ما در ارتباط باشید.</p>
    <div class="inq-list">
      ${ch('ch-tel', 'تماس تلفنی', 'تماس مستقیم با کارشناس', tl)}
      ${ch('ch-wa', 'واتساپ', 'پیام شما آماده ارسال است', wa)}
      ${ch('ch-bale', 'بله', 'ورود به چت ما', bale, true)}
      ${ch('ch-rub', 'روبیکا', 'ورود به چت ما', rub, true)}
    </div>
    <p class="inq-note" hidden></p>
    <button type="button" class="inq-back" data-back>ویرایش اطلاعات</button>`;
  body.onclick = e => {
    if (e.target.closest('[data-back]')) { stepForm(p); return; }
    if (e.target.closest('[data-copy]')) {
      navigator.clipboard?.writeText(msg).catch(() => {});
      const n = $('.inq-note', body);
      n.hidden = false;
      n.textContent = 'متن پیام شما کپی شد. در چت، آن را Paste کنید.';
    }
  };
}

export function openInquiry(p, icon) {
  if (!p) return;
  ic = icon;
  if (!dlg) build();
  stepForm(p);
  document.body.style.overflow = 'hidden';
  dlg.showModal();
}