export const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('gc_' + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gc_' + k, JSON.stringify(v)); } catch { } }
};