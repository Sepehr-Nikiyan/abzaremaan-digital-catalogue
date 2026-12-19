export function safeHref(u, fallback = '#/') {
  const s = String(u ?? '').trim();
  if (!s || /[\u0000-\u0020\u007f]/.test(s)) return fallback;
  if (s.startsWith('#/')) return s;
  if (/^(https:|tel:|mailto:)/i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return fallback;
  if (/^[\\/]/.test(s)) return fallback;
  return s;
}