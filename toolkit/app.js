import { initialProgram, localDate } from './program.js';
import { backup, download, legacyKeys, programKey } from './storage.js';
import { byId, message } from './ui.js';
import { restoreProgram } from './restore.js';
import { planner } from './planner-ui.js';
import { initTools } from './tools.js';

const themeKey = 'strength-hq-toolkit-theme';
let savedRaw, program, canSave = false, previousBw = '';
try {
  savedRaw = localStorage.getItem(programKey);
  const parsed = savedRaw ? JSON.parse(savedRaw) : null;
  program = parsed ? restoreProgram({app:'Strength HQ',program:parsed}) : initialProgram();
  canSave = true;
} catch {
  program = initialProgram();
  message('Saved data could not be read. You can export the original records from Program.');
}
try {
  const prior = localStorage.getItem(legacyKeys.block1Settings) || localStorage.getItem(legacyKeys.previousBlock1Settings);
  previousBw = JSON.parse(prior || '{}')?.bodyweight ?? '';
} catch { /* Older calculator defaults are optional. */ }
function commit(fn) {
  if (!canSave) throw Error('Storage unavailable or unreadable. Export your data before editing.');
  if (localStorage.getItem(programKey) !== savedRaw) throw Error('Another tab changed this program. Reload before editing.');
  const next = structuredClone(program);
  fn(next);
  const nextRaw = JSON.stringify(next);
  localStorage.setItem(programKey,nextRaw);
  savedRaw = nextRaw;
  program = next;
}
const plan = planner(() => program, commit);
byId('backup').onclick = () => {
  try { download(backup(localStorage,program), 'strength-hq-backup-' + localDate() + '.json'); }
  catch { message('Browser storage is unavailable for export.'); }
};
byId('restore-program').onclick = () => byId('program-file').click();
byId('program-file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 24 * 1024 * 1024) throw Error('Choose a program JSON under 24 MB.');
    const restored = restoreProgram(JSON.parse(await file.text()));
    if (!confirm('Replace the editable program on this device with the imported program? Existing diary records and analyses stay on this device.')) return;
    commit(next => Object.assign(next, restored));
    plan.showProgram();
    plan.showToday();
    message('Program restored.');
  } catch (error) { message('Import failed. ' + error.message); }
};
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
const routes = ['today','program','form','tools','history'];
let analysisModule, generation = 0;
async function navigate() {
  const token = ++generation;
  const name = location.hash.slice(1);
  const route = routes.includes(name) ? name : 'today';
  const movement = route === 'form' || route === 'history';
  for (const page of ['today','program','tools']) byId(page).hidden = page !== route;
  byId('movement').hidden = !movement;
  for (const a of document.querySelectorAll('.hq-nav a')) {
    if (a.hash === '#' + route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if (route === 'program') plan.showProgram();
  if (route === 'today') plan.showToday();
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
window.addEventListener('focus',() => { if (!byId('today').hidden) plan.showToday(); });
void navigate();
