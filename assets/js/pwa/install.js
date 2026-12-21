import { $ } from '../core/dom.js';
import { store } from '../core/storage.js';

const ua = navigator.userAgent;
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = isIOS || /android|mobile/i.test(ua);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installed = () => store.get('inst-installed', false) === true;

let deferred = null, box = null, timer, dismissed = false, toast = () => {};

const STEPS = isIOS
  ? ['دکمه «اشتراک‌گذاری» (مربع با فلش رو به بالا) را در نوار مرورگر بزنید.', 'گزینه «Add to Home Screen» (افزودن به صفحه اصلی) را انتخاب کنید.', 'روی «Add» بزنید.']
  : ['منوی مرورگر (سه نقطه) را باز کنید.', 'گزینه «Install» یا «Add to Home screen» (نصب برنامه) را بزنید.', 'تأیید کنید.'];

function build() {
  if (box) return box;
  box = document.createElement('aside');
  box.className = 'inst';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-labelledby', 'instT');
  box.innerHTML = `<img src="icons/icon-192.png" width="48" height="48" alt="">
    <div class="inst-t"><b id="instT">ابزارمان را نصب کنید</b><span>دسترسی سریع از صفحه اصلی گوشی، حتی بدون اینترنت</span></div>
    <div class="inst-act"><button type="button" class="btn btn-primary btn-sm" data-inst="go"></button>
    <button type="button" class="btn btn-primary btn-sm" data-inst="installed" hidden>نصب کردم</button>
    <button type="button" class="inst-x" data-inst="no" aria-label="بستن">✕</button></div>
    <ol class="inst-guide" hidden>${STEPS.map(s => `<li>${s}</li>`).join('')}</ol>`;
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-inst]');
    if (!b) return;
    if (b.dataset.inst === 'go') go();
    else if (b.dataset.inst === 'installed') {
      store.set('inst-installed', true);
      close();
    }
    else {
      dismissed = true;
      close();
    }
  });
  document.body.append(box);
  return box;
}

function open() {
  build();
  const btn = $('[data-inst="go"]', box);
  btn.textContent = deferred ? 'نصب' : 'راهنمای نصب';
  btn.hidden = false;
  $('[data-inst="installed"]', box).hidden = true;
  $('.inst-guide', box).hidden = true;
  box.hidden = false;
  requestAnimationFrame(() => box.classList.add('show'));
}

function close() {
  if (!box) return;
  box.classList.remove('show');
  setTimeout(() => { box.hidden = true; }, 350);
}

async function go() {
  if (deferred) {
    deferred.prompt();
    const r = await deferred.userChoice;
    deferred = null;
    document.body.classList.remove('can-install');
    if (r.outcome === 'accepted') store.set('inst-installed', true);
    else dismissed = true;
    close();
    return;
  }
  $('.inst-guide', box).hidden = false;
  $('[data-inst="go"]', box).hidden = true;
  $('[data-inst="installed"]', box).hidden = false;
}

function autoOpen() {
  clearTimeout(timer);
  timer = setTimeout(() => { if (!standalone() && !installed() && !dismissed) open(); }, 5000);
}

// دکمه «نصب برنامه» داخل کاور
export function installApp() {
  if (standalone() || installed()) return;
  if (deferred) { open(); go(); return; }
  open(); go();
}

export function initInstall({ toast: t }) {
  toast = t;
  if (standalone() || installed()) return;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    document.body.classList.add('can-install');
    if (dismissed) return;
    if (box && !box.hidden) open(); else autoOpen();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    document.body.classList.remove('can-install');
    store.set('inst-installed', true);
    close();
    toast('کاتالوگ نصب شد');
  });
  // هر مرورگر موبایل: اگر رویداد نصب نیامد، راهنمای دستی بعد از ۵ ثانیه
  if (isMobile) {
    document.body.classList.add('can-install');
    autoOpen();
  }
}