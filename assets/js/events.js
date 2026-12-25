import { $$ } from './core/dom.js';
import { store } from './core/storage.js';
import { prod } from './core/catalog.js';
import { state } from './core/state.js';
import { curPage } from './core/url.js';
import { ic } from './ui/icons.js';
import { toast } from './ui/toast.js';
import { applyTheme } from './ui/theme.js';
import { openSearch, closeSearch, renderSearch, initSearchKeys } from './ui/search.js';
import { toggleFav, toggleCompare, refreshStates } from './ui/cmpbar.js';
import { heroGo } from './ui/hero.js';
import { openInquiry } from './ui/inquiry.js';
import { installApp } from './pwa/install.js';
import { actions as catActions, searchCats } from './pages/categories.js';
import { actions as prodActions, searchList } from './pages/products.js';
import { actions as finderActions } from './pages/finder.js';
import { setDiff } from './pages/compare.js';
import { route } from './router.js';

const PAGE_ACTIONS = { ...catActions, ...prodActions, ...finderActions };

export function initEvents() {
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || e.target.id === 'searchModal') closeSearch();
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act, id = t.dataset.id;
    if (PAGE_ACTIONS[a]) { PAGE_ACTIONS[a](t); return; }
    switch (a) {
      case 'theme': applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); break;
      case 'search': openSearch(); break;
      case 'fav': toggleFav(id); refreshStates(); if (curPage() === 'favorites') route(true); break;
      case 'compare': toggleCompare(id); refreshStates(); break;
      case 'uncompare': state.cmp = state.cmp.filter(x => x !== id); store.set('cmp', state.cmp); if (curPage() === 'compare') route(true); else refreshStates(); break;
      case 'clear-compare': state.cmp = []; store.set('cmp', state.cmp); toast('لیست مقایسه پاک شد'); if (curPage() === 'compare') route(true); else refreshStates(); break;
      case 'tab': { const box = t.closest('.tabs-box'); $$('.ptab', box).forEach(x => x.classList.toggle('active', x === t)); $$('.pane', box).forEach(x => x.classList.toggle('active', x.id === t.dataset.tab)); break; }
      case 'hero-next': heroGo('next'); break;
      case 'hero-prev': heroGo('prev'); break;
      case 'hero-dot': heroGo('to', +t.dataset.i); break;
      case 'product-image': {
        const gallery = t.closest('.pd-gallery');
        const image = gallery?.querySelector('.pd-gallery-main img');
        if (!gallery || !image || !t.dataset.src) break;
        image.src = t.dataset.src;
        $$('.pd-gallery-thumb', gallery).forEach(button => {
          const active = button === t;
          button.classList.toggle('active', active);
          button.setAttribute('aria-pressed', String(active));
        });
        break;
      }
      case 'hs': { const s = t.closest('.hs').querySelector('.hscroll'); s.scrollBy({ left: +t.dataset.d * s.clientWidth * .8, behavior: 'smooth' }); break; }
      case 'install': installApp(); break;
      case 'print': window.print(); break;
      case 'inquiry': openInquiry(prod(id), ic); break;
      case 'share': (async () => {
        if (navigator.share) { try { await navigator.share({ title: document.title, url: location.href }); return; } catch { } }
        try { await navigator.clipboard.writeText(location.href); toast('لینک کپی شد'); } catch { toast(location.href); }
      })(); break;
    }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'sInput') renderSearch(e.target.value);
    if (e.target.id === 'pq') searchList(e.target.value);
    if (e.target.id === 'cq') searchCats(e.target.value);
  });
  document.addEventListener('change', e => {
    if (e.target.dataset.act === 'diff') setDiff(e.target.checked);
  });
  initSearchKeys();
}
