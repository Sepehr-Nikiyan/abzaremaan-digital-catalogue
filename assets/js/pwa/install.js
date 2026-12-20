import { $ } from '../core/dom.js';
import { store } from '../core/storage.js';

const WEEK = 7 * 864e5;
const ua = navigator.userAgent;
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = isIOS || /android|mobile/i.test(ua);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const snoozed = () => Date.now() - (+store.get('inst', 0) || 0) < WEEK;

let deferred = null, box = null, timer, toast = () => {};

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
    <button type="button" class="inst-x" data-inst="no" aria-label="بستن">✕</button></div>
    <ol class="inst-guide" hidden>${STEPS.map(s => `<li>${s}</li>`).join('')}</ol>`;
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-inst]');
    if (!b) return;
    if (b.dataset.inst === 'go') go(); else close(true);
  });
  document.body.append(box);
  return box;
}

function open() {
  build();
  const btn = $('[data-inst="go"]', box);
  btn.textContent = deferred ? 'نصب' : 'راهنمای نصب';
  btn.hidden = false;
  $('.inst-guide', box).hidden = true;
  box.hidden = false;
  requestAnimationFrame(() => box.classList.add('show'));
}

function close(snooze) {
  if (!box) return;
  if (snooze) store.set('inst', Date.now());
  box.classList.remove('show');
  setTimeout(() => { box.hidden = true; }, 350);
}

async function go() {
  if (deferred) {
    deferred.prompt();
    const r = await deferred.userChoice;
    deferred = null;
    document.body.classList.remove('can-install');
    close(r.outcome !== 'accepted');
    return;
  }
  $('.inst-guide', box).hidden = false;
  $('[data-inst="go"]', box).hidden = true;
}

function autoOpen() {
  clearTimeout(timer);
  timer = setTimeout(() => { if (!standalone() && !snoozed()) open(); }, 5000);
}

// دکمه «نصب برنامه» داخل کاور
export function installApp() {
  if (deferred) { open(); go(); return; }
  open(); go();
}

export function initInstall({ toast: t }) {
  toast = t;
  if (standalone()) return;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e;
    document.body.classList.add('can-install');
    if (box && !box.hidden) open(); else if (isMobile) autoOpen();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    document.body.classList.remove('can-install');
    close(false);
    store.set('inst', Date.now() + 3650 * 864e5);
    toast('کاتالوگ نصب شد');
  });
  // هر مرورگر موبایل: اگر رویداد نصب نیامد، راهنمای دستی بعد از ۵ ثانیه
  if (isMobile) {
    document.body.classList.add('can-install');
    autoOpen();
  }
}.