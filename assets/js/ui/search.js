import { $, $$ } from '../core/dom.js';
import { fa, esc, norm } from '../core/format.js';
import { D, catOf, catCount } from '../core/catalog.js';
import { ic } from './icons.js';
import { visual } from './visual.js';

/* ---------- جستجو ---------- */
export function searchProducts(q) {
    const t = norm(q).split(/\s+/).filter(Boolean);
    if (!t.length) return [];
    return D.products.map(p => {
        const name = norm(p.name + ' ' + p.en);
        const hay = norm([p.name, p.en, p.short, (p.tags || []).join(' '), catOf(p).name, catOf(p).en, p.materials.join(' '), p.specs.base].join(' '));
        if (!t.every(x => hay.includes(x))) return null;
        return { p, sc: t.reduce((s, x) => s + (name.includes(x) ? 3 : 1), 0) };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc).map(x => x.p);
}
let sSel = -1;
const sItem = p => `<a class="sitem" href="#/product/${p.id}" data-close><span class="thumb">${visual(p)}</span><span><b>${esc(p.name)}</b><small>${esc(catOf(p).name)}</small></span></a>`;
export function openSearch() {
    $('#searchModal').hidden = false; document.body.style.overflow = 'hidden';
    const i = $('#sInput'); i.value = ''; renderSearch(''); setTimeout(() => i.focus(), 30);
}
export function closeSearch() { $('#searchModal').hidden = true; document.body.style.overflow = ''; }
export function renderSearch(q) {
    const box = $('#sResults'); sSel = -1;
    if (!norm(q)) {
        box.innerHTML = `<div class="sgroup">دسته‌بندی‌ها</div>` +
            D.categories.map(c => `<a class="sitem" href="#/products?cat=${c.id}" data-close><span class="thumb">${ic(c.icon, 22)}</span><span><b>${esc(c.name)}</b><small>${fa(catCount(c.id))} محصول</small></span></a>`).join('') +
            `<div class="sgroup">محصولات پیشنهادی</div>` + D.products.filter(p => p.featured).slice(0, 4).map(sItem).join('');
        return;
    }
    const res = searchProducts(q).slice(0, 8);
    box.innerHTML = res.length
        ? `<div class="sgroup">${fa(res.length)} نتیجه</div>${res.map(sItem).join('')}<a class="sitem all" href="#/products?q=${encodeURIComponent(q)}" data-close>نمایش همه نتایج ${ic('arrowL', 16)}</a>`
        : `<div class="empty-s">${ic('search', 34)}<p>نتیجه‌ای برای «${esc(q)}» پیدا نشد.</p></div>`;
}


export function initSearchKeys() {
    document.addEventListener('keydown', e => {
        const open = !$('#searchModal').hidden;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? closeSearch() : openSearch(); return; }
        if (e.key === '/' && !open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); return; }
        if (!open) return;
        if (e.key === 'Escape') closeSearch();
        const items = $$('#sResults .sitem');
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
            e.preventDefault(); sSel = (sSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
            items.forEach((x, i) => x.classList.toggle('sel', i === sSel)); items[sSel].scrollIntoView({ block: 'nearest' });
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            if (sSel >= 0 && items[sSel]) items[sSel].click();
            else { const q = $('#sInput').value.trim(); closeSearch(); location.hash = q ? '#/products?q=' + encodeURIComponent(q) : '#/products'; }
        }
    });
}