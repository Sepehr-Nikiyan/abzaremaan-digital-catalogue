import { $ } from '../core/dom.js';
import { fa, esc } from '../core/format.js';
import { D, allMaterials } from '../core/catalog.js';
import { ic } from '../ui/icons.js';
import { card, emptyBox } from '../ui/components.js';
import { refreshStates } from '../ui/cmpbar.js';
import { toast } from '../ui/toast.js';

let F = { mats: [], needs: [] };

export function finderPage() {
  F = { mats: [], needs: [] };
  return `<div class="container"><div class="page-head"><h1>راهنمای انتخاب چسب</h1><p>جنس سطوح و نیازهای خود را انتخاب کنید؛ پیشنهادها همان لحظه در پایین نمایش داده می‌شود.</p></div>
      <div class="finder-step"><h3><span class="step-n">${fa(1)}</span><span class="fh">چه موادی را می‌خواهید بچسبانید؟<small>حداکثر ${fa(2)} مورد</small></span></h3><div class="chips-wrap" id="fmats"></div></div>
      <div class="finder-step"><h3><span class="step-n">${fa(2)}</span><span class="fh">نیازهای ویژه<small>اختیاری</small></span></h3><div class="chips-wrap" id="fneeds"></div></div>
      <section class="section finder-results"><div class="sec-head"><div><h2>پیشنهادهای ما</h2><p id="fcount"></p></div><button class="link-more" data-act="freset">پاک کردن انتخاب‌ها</button></div><div id="fres"></div></section></div>`;
}

export function renderFinder() {
  const chip = (act, value, label, on) => `<button class="fchip${on ? ' on' : ''}" data-act="${act}" data-v="${esc(value)}" aria-pressed="${on}">${on ? ic('check', 14) : ''}${esc(label)}</button>`;
  $('#fmats').innerHTML = allMaterials().map(material => chip('fmat', material, material, F.mats.includes(material))).join('');
  $('#fneeds').innerHTML = D.needs.map(need => chip('fneed', need.id, need.label, F.needs.includes(need.id))).join('');
  const box = $('#fres'), count = $('#fcount');
  if (!F.mats.length && !F.needs.length) {
    count.textContent = '';
    box.innerHTML = emptyBox('wand', 'یک یا چند گزینه انتخاب کنید', 'پیشنهادها به‌صورت خودکار در همین‌جا نمایش داده می‌شود.');
    refreshStates();
    return;
  }
  const max = F.mats.length * 3 + F.needs.length * 2;
  const list = D.products.map(product => {
    const materialMatches = F.mats.filter(material => product.materials.includes(material)).length;
    const needMatches = F.needs.filter(need => (product.tags || []).includes(need)).length;
    return { product, materialMatches, score: materialMatches * 3 + needMatches * 2 };
  }).filter(item => item.score > 0 && (!F.mats.length || item.materialMatches > 0)).sort((a, b) => b.score - a.score);
  count.textContent = list.length ? `${fa(list.length)} محصول مناسب پیدا شد` : '';
  box.innerHTML = list.length ? `<div class="pgrid">${list.map(item => {
    const percent = Math.round(item.score / max * 100);
    return card(item.product, `<div class="match-row"><span>میزان تطابق: ${fa(percent)}٪</span><div class="match"><i data-percent="${percent}"></i></div></div>`);
  }).join('')}</div>` : emptyBox('search', 'محصول دقیقی پیدا نشد', 'برای دریافت مشاوره با کارشناسان ما تماس بگیرید.', `<a class="btn btn-primary" href="#/about">تماس با ما</a>`);
  box.querySelectorAll('.match i[data-percent]').forEach(fill => {
    fill.style.setProperty('width', `${fill.dataset.percent}%`);
  });
  refreshStates();
}

export const actions = {
  fmat(target) {
    const value = target.dataset.v, index = F.mats.indexOf(value);
    if (index > -1) F.mats.splice(index, 1);
    else {
      if (F.mats.length >= 2) {
        toast('حداکثر ۲ جنس را می‌توانید انتخاب کنید');
        return;
      }
      F.mats.push(value);
    }
    renderFinder();
  },
  fneed(target) {
    const value = target.dataset.v, index = F.needs.indexOf(value);
    if (index > -1) F.needs.splice(index, 1);
    else F.needs.push(value);
    renderFinder();
  },
  freset() {
    F = { mats: [], needs: [] };
    renderFinder();
  }
};
