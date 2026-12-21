import { esc } from '../core/format.js';
import { catOf } from '../core/catalog.js';
/* ---------- تصویر گرافیکی محصول (اگر عکس واقعی نباشد) ---------- */
export function visual(p) {
  if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`;
  const c = p.color || '#f97316', shape = catOf(p).shape || 'bottle';
  const lbl = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" opacity=".94"/><rect x="${x}" y="${y}" width="${w}" height="7" rx="3" fill="#f97316"/><rect x="${x + 6}" y="${y + 17}" width="${w - 12}" height="4" rx="2" fill="#9ca3af"/><rect x="${x + 6}" y="${y + 26}" width="${(w - 12) * .6}" height="4" rx="2" fill="#cbd5e1"/>`;
  const shapes = {
    bottle: `<rect x="78" y="74" width="44" height="104" rx="12" fill="${c}"/><rect x="85" y="50" width="30" height="28" rx="6" fill="#2b2f36"/><rect x="94" y="26" width="12" height="28" rx="4" fill="#2b2f36"/>${lbl(84, 106, 32, 42)}<rect x="83" y="80" width="6" height="92" rx="3" fill="#fff" opacity=".22"/>`,
    syringe: `<rect x="52" y="40" width="40" height="112" rx="8" fill="#e5e7eb"/><rect x="52" y="98" width="40" height="54" rx="8" fill="${c}"/><rect x="108" y="40" width="40" height="112" rx="8" fill="#e5e7eb"/><rect x="108" y="98" width="40" height="54" rx="8" fill="#2b2f36"/><rect x="46" y="28" width="52" height="12" rx="5" fill="#4b5563"/><rect x="102" y="28" width="52" height="12" rx="5" fill="#4b5563"/><path d="M60 152h80l-14 16H74z" fill="#9ca3af"/><rect x="90" y="166" width="20" height="14" rx="3" fill="#2b2f36"/>`,
    cartridge: `<rect x="68" y="62" width="64" height="108" rx="8" fill="${c}"/><rect x="68" y="166" width="64" height="12" rx="5" fill="#2b2f36"/><path d="M80 62h40l-10-22H90z" fill="#e5e7eb"/><path d="M95 40h10l-2-26h-6z" fill="#2b2f36"/>${lbl(76, 92, 48, 54)}`,
    can: `<path d="M60 74Q100 12 140 74" fill="none" stroke="#9ca3af" stroke-width="5"/><rect x="54" y="66" width="92" height="112" rx="12" fill="${c}"/><rect x="48" y="58" width="104" height="18" rx="8" fill="#2b2f36"/>${lbl(66, 100, 68, 52)}`,
    squeeze: `<path d="M78 86Q78 68 93 60V44h14v16q15 8 15 26v84q0 8-8 8H86q-8 0-8-8z" fill="${c}"/><rect x="90" y="22" width="20" height="26" rx="5" fill="#2b2f36"/>${lbl(84, 108, 32, 46)}`,
    sticks: `<g transform="rotate(-16 100 100)"><rect x="52" y="30" width="22" height="140" rx="11" fill="${c}" opacity=".6"/><rect x="89" y="24" width="22" height="150" rx="11" fill="${c}" opacity=".85"/><rect x="126" y="30" width="22" height="140" rx="11" fill="${c}"/><rect x="132" y="40" width="5" height="110" rx="2.5" fill="#fff" opacity=".3"/></g>`
  };
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(p.name)}"><ellipse cx="100" cy="184" rx="56" ry="7" fill="#000" opacity=".13"/>${shapes[shape] || shapes.bottle}</svg>`;
}