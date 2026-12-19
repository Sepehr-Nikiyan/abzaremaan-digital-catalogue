try {
  var t = localStorage.getItem('gc_theme');
  t = t ? JSON.parse(t) : (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
} catch (e) {}
document.documentElement.classList.add('js');