import { byId, message } from '../toolkit/ui.js';
import { initTools } from '../toolkit/tools.js';
import { legacyKeys } from '../toolkit/storage.js';
const themeKey = 'strength-hq-toolkit-theme';
let previousBw = '';
try {
  const prior = localStorage.getItem(legacyKeys.block1Settings) || localStorage.getItem(legacyKeys.previousBlock1Settings);
  previousBw = JSON.parse(prior || '{}')?.bodyweight ?? '';
} catch { /* Older calculator defaults are optional. */ }
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  byId('theme').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  byId('theme').setAttribute('aria-label','Switch to ' + byId('theme').textContent.toLowerCase());
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#161b18' : '#f5f6f2';
}
let theme;
try { theme = localStorage.getItem(themeKey); } catch { /* OS appearance still works. */ }
setTheme(theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
byId('theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem(themeKey,next); } catch { message('Theme changed for this visit.'); }
};
initTools(previousBw);
const routes = ['form','tools','history'];
let analysisModule, generation = 0;
async function navigate() {
  const token = ++generation;
  const name = location.hash.slice(1);
  const route = routes.includes(name) ? name : 'form';
  const movement = route === 'form' || route === 'history';
  byId('tools').hidden = movement;
  byId('movement').hidden = !movement;
  for (const a of document.querySelectorAll('.hq-nav a')) {
    if (a.hash === '#' + route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if (movement && !analysisModule) {
    byId('analyzer-page').hidden = route !== 'form';
    byId('sessions-page').hidden = route !== 'history';
    try { analysisModule = await import('../analysis/js/app.js'); }
    catch { message('Could not load movement analysis. Reload and try again.'); return; }
  }
  if (token !== generation) return;
  analysisModule?.updateRoute(route);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
window.addEventListener('pageshow',navigate);
void navigate();
