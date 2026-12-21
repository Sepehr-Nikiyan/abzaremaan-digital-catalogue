import { toast } from './ui/toast.js';
import { buildChrome } from './ui/chrome.js';
import { initHS } from './ui/components.js';
import { initInstall } from './pwa/install.js';
import { route } from './router.js';
import { initEvents } from './events.js';

window.addEventListener('hashchange', () => route());
window.addEventListener('resize', initHS);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}

initEvents();
initInstall({ toast });
buildChrome();
route();
