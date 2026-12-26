const REMOTE = 'https://raw.githubusercontent.com/Sepehr-Nikiyan/abzaremaan-catalogue-data/main/catalog.json';
const LOCAL = new URL('../../../catalog.json', import.meta.url);
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);

async function fetchCatalog(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  const catalog = await response.json();
  if (!catalog || !Array.isArray(catalog.products) || !Array.isArray(catalog.categories) || !catalog.settings) {
    throw new Error('Catalog data is invalid');
  }
  return catalog;
}

async function loadCatalog() {
  if (isLocal) {
    try {
      const localCatalog = await fetchCatalog(LOCAL);
      if (localCatalog.categories.every(category => category.image)) return localCatalog;
      try {
        const remoteCatalog = await fetchCatalog(REMOTE);
        const remoteById = new Map(remoteCatalog.categories.map(category => [category.id, category]));
        const remoteByName = new Map(remoteCatalog.categories.map(category => [category.name, category]));
        localCatalog.categories = localCatalog.categories.map(category => {
          const remoteCategory = remoteById.get(category.id) || remoteByName.get(category.name);
          const image = category.image || remoteCategory?.image;
          return image ? { ...category, image } : category;
        });
      } catch (error) {
        console.warn('Remote category images unavailable, using local category data.', error);
      }
      return localCatalog;
    } catch (error) {
      console.warn('Local catalog unavailable, using the remote catalog.', error);
      return fetchCatalog(REMOTE);
    }
  }
  try {
    return await fetchCatalog(REMOTE);
  } catch (error) {
    console.warn('Remote catalog unavailable, using the bundled catalog.json.', error);
    return fetchCatalog(LOCAL);
  }
}

function normalize(catalog) {
  for (const p of catalog.products) {
    for (const key of ['materials', 'features', 'uses', 'tags']) {
      if (!Array.isArray(p[key])) p[key] = [];
    }
  }
  if (!Array.isArray(catalog.banners)) catalog.banners = [];
  return catalog;
}

export const D = normalize(await loadCatalog());
export const S = D.settings;
export const MAX = S.maxCompare || 5;

export const prod = id => D.products.find(p => p.id === id);
export const catOf = p => D.categories.find(c => c.id === p.cat) || { id: '', name: '—' };
export const catCount = id => D.products.filter(p => p.cat === id).length;
export const allMaterials = () => [...new Set([
  ...(D.materials || []).map(item => item.label),
  ...D.products.flatMap(p => p.materials)
])].sort((a, b) => a.localeCompare(b, 'fa'));