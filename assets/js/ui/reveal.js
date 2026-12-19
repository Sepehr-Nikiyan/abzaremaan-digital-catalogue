const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let io;

export function reveal(root = document) {
  root.querySelectorAll('[data-stagger]').forEach(p => {
    [...p.children].forEach((c, i) => {
      c.setAttribute('data-reveal', '');
      c.style.setProperty('--i', Math.min(i, 8));
    });
  });

  const items = root.querySelectorAll('[data-reveal]');
  // بعد از پایان انیمیشن، نشانه برداشته می‌شود تا hover و استایل خود عنصر برگردد
  const done = el => {
    el.removeAttribute('data-reveal');
    el.classList.remove('in');
    el.style.removeProperty('--i');
  };

  if (reduce || !('IntersectionObserver' in window)) { items.forEach(done); return; }

  if (io) io.disconnect();
  io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add('in');
      io.unobserve(el);
      setTimeout(() => done(el), 900 + (+el.style.getPropertyValue('--i') || 0) * 80);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  items.forEach(el => io.observe(el));
}