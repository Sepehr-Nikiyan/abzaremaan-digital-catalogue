export const D = window.CATALOG;
export const S = D.settings;
export const MAX = S.maxCompare || 5;

export const prod = id => D.products.find(p => p.id === id);
export const catOf = p => D.categories.find(c => c.id === p.cat) || { id: '', name: '—' };
export const catCount = id => D.products.filter(p => p.cat === id).length;
export const allMaterials = () => [...new Set(D.products.flatMap(p => p.materials))].sort((a, b) => a.localeCompare(b, 'fa'));