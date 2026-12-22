async function loadCatalog() {
  try {
    const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
    const catalogUrl = isLocal
      ? new URL('../../../catalog.json', import.meta.url)
      : 'https://raw.githubusercontent.com/Sepehr-Nikiyan/catalog-data/main/catalog.json';
    const response = await fetch(catalogUrl, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
    const catalog = await response.json();
    if (!catalog || !Array.isArray(catalog.products) || !Array.isArray(catalog.categories)) {
      throw new Error('Catalog data is invalid');
    }
    return catalog;
  } catch (error) {
    if (window.CATALOG) {
      console.warn('Using the bundled catalog because catalog.json could not be loaded.', error);
      return window.CATALOG;
    }
    throw error;
  }
}

export const D = await loadCatalog();
export const S = D.settings;
export const MAX = S.maxCompare || 5;

export const prod = id => D.products.find(p => p.id === id);
export const catOf = p => D.categories.find(c => c.id === p.cat) || { id: '', name: '—' };
export const catCount = id => D.products.filter(p => p.cat === id).length;
export const allMaterials = () => [...new Set(D.products.flatMap(p => p.materials))].sort((a, b) => a.localeCompare(b, 'fa'));