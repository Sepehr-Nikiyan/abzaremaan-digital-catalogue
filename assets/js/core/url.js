const dec = s => { try { return decodeURIComponent(s); } catch { return s; } };

export function parseHash() {
  const h = location.hash.replace(/^#\/?/, ''), [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean).map(dec), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}
export const curPage = () => parseHash().parts[0] || 'home';