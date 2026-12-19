import { $, $$ } from '../core/dom.js';

const root = document.documentElement;
let io, nav, watching = false;

// ارتفاع بخش «دیدنی» یک نوار ثابت (هدر یا منوی پایین)
function visibleH(el) {
  if (!el) return 0;
  const cs = getComputedStyle(el);
  if (!['fixed', 'sticky'].includes(cs.position) || cs.display === 'none') return 0;
  const top = cs.position === 'sticky' ? Math.min(parseFloat(cs.top) || 0, 0) : 0;
  return Math.max(0, el.offsetHeight + top);
}

function measure() {
  root.style.setProperty('--hdr-h', visibleH($('#hdr')) + 'px');
  root.style.setProperty('--mnav-h', visibleH($('#mnav')) + 'px');
}

export function setupSnap(page, scope) {
  if (io) io.disconnect();
  const on = page === 'home';
  root.classList.toggle('snap', on);
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'dotnav';
    nav.setAttribute('aria-label', 'بخش‌های صفحه');
    nav.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      const p = b && $$('.panel')[+b.dataset.go];
      if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.body.append(nav);
  }
  if (!on) { nav.hidden = true; return; }

  measure();
  if (!watching && 'ResizeObserver' in window) {
    watching = true;
    const ro = new ResizeObserver(measure);
    ['#hdr', '#mnav'].forEach(s => $(s) && ro.observe($(s)));
    addEventListener('resize', measure);
  }

  const panels = $$('.panel', scope);
  nav.hidden = panels.length < 2;
  nav.innerHTML = panels.map((p, i) =>
    `<button type="button" data-go="${i}" aria-label="${p.dataset.label}" title="${p.dataset.label}"></button>`).join('');

  io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const i = panels.indexOf(e.target);
      [...nav.children].forEach((d, k) => d.classList.toggle('on', k === i));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  panels.forEach(p => io.observe(p));
}