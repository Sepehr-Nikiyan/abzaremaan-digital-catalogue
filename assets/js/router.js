import { $ } from './core/dom.js';
import { D, prod } from './core/catalog.js';
import { parseHash } from './core/url.js';
import { reveal } from './ui/reveal.js';
import { setupSnap } from './ui/snap.js';
import { initHS } from './ui/components.js';
import { setActive } from './ui/chrome.js';
import { refreshStates } from './ui/cmpbar.js';
import { initHero, stopHero } from './ui/hero.js';
import { homePage, initHomeSliders, stopHomeSliders } from './pages/home.js';
import { categoriesPage, renderCats } from './pages/categories.js';
import { productsPage, renderList, stopProductLoading } from './pages/products.js';
import { productPage } from './pages/product.js';
import { finderPage, renderFinder } from './pages/finder.js';
import { comparePage } from './pages/compare.js';
import { favoritesPage } from './pages/favorites.js';
import { aboutPage } from './pages/about.js';
import { notFound } from './pages/notfound.js';

const app = $('#app');

export function route(keepScroll) {
  stopHero();
  stopHomeSliders();
  stopProductLoading();
  const { parts, q } = parseHash(), page = parts[0] || 'home';
  let html = '', after = null, title = D.brand.name;
  switch (page) {
    case 'home': html = homePage(); after = () => { initHero(); initHomeSliders(); }; break;
    case 'categories': html = categoriesPage(q); after = renderCats; title = 'دسته‌بندی‌ها'; break;
    case 'products': html = productsPage(q); after = renderList; title = 'محصولات'; break;
    case 'product': { const p = prod(parts[1]); if (p) { html = productPage(p); title = p.name; } else html = notFound(); break; }
    case 'finder': html = finderPage(); after = renderFinder; title = 'راهنمای انتخاب چسب'; break;
    case 'compare': html = comparePage(); title = 'مقایسه محصولات'; break;
    case 'favorites': html = favoritesPage(); title = 'علاقه‌مندی‌ها'; break;
    case 'about': html = aboutPage(); title = 'تماس و درباره ما'; break;
    default: html = notFound();
  }
  const y = window.scrollY;
  app.innerHTML = `<div class="page">${html}</div>`;
  app.dataset.page = page;
  app.toggleAttribute('data-still', !!keepScroll);
  reveal(app);
  setupSnap(page, app);
  document.title = (page === 'home' ? '' : title + ' | ') + D.brand.name + (page === 'home' ? ' — کاتالوگ دیجیتال چسب' : '');
  after && after();
  initHS();
  setActive(page);
  refreshStates();
  window.scrollTo({ top: keepScroll ? y : 0, behavior: 'instant' });
}
