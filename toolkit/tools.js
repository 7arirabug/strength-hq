import { estimate, plates, warmups } from './calculations.js';
import { byId, field, select } from './ui.js';

const names = { cal: 'Weighted calisthenics', rpe: 'RPE working weight', warm: 'Warm-up sets', back: 'Back-off weight', plate: 'Plate loading' };
const kg = n => Number(n.toFixed(2)) + ' kg';
const number = (label, key, value, attrs = '') => field(label, key, value, 'type="number" step="any" min="0" inputmode="decimal" required ' + attrs);
const exercises = [['belt', 'Weighted dip / pull-up'], ['bar', 'Barbell']];
const estimateNote = 'Brzycki estimate using reps in reserve ≈ 10 − RPE. Differences in technique, recovery and RPE judgment can change the working load. Round to available plates and adjust by feel.';

export function initTools(defaultBw) {
  const panel = byId('tools');
  panel.innerHTML = '<h1>Strength tools</h1><div class="filters">' + select('Calculator', 'calculator', Object.entries(names), 'cal') + '</div><form class="tool-form"><div class="fields"></div><button class="button primary">Calculate</button></form><div class="answer" role="status"></div><p class="tool-note"></p>';
  const picker = panel.querySelector('[name=calculator]');
  const form = panel.querySelector('form');
  const output = panel.querySelector('.answer');
  const cache = {};
  let current = '';
  let kind = '';
  function remember() {
    if (current) cache[current + kind] = Object.fromEntries(new FormData(form));
  }
  function draw(requestedKind) {
    current = picker.value;
    kind = current === 'cal' ? 'belt' : requestedKind || 'belt';
    const old = cache[current + kind] ?? {};
    const isEstimate = ['cal', 'rpe', 'back'].includes(current);
    const belt = kind === 'belt';
    const rows = [];
    if (current !== 'cal') rows.push(select('Exercise', 'type', exercises, kind));
    if (isEstimate && belt) rows.push(number('Bodyweight (kg)', 'bw', old.bw ?? defaultBw));
    const loadLabel = isEstimate ? current === 'back' ? 'Top set' : 'Previous set' : 'Target';
    rows.push(number(loadLabel + (belt ? ' external load (kg)' : ' total load (kg)'), 'load', old.load));
    if (isEstimate) {
      rows.push(number('Previous repetitions', 'reps', old.reps ?? 3), number('Previous RPE', 'rpe', old.rpe ?? 8),
        number('Desired repetitions', 'targetReps', old.targetReps ?? 5), number('Target RPE', 'targetRpe', old.targetRpe ?? 8));
      if (current === 'cal') rows.push(field('Comparison bodyweight (kg, optional)', 'newBw', old.newBw, 'type="number" min=".1" step="any" inputmode="decimal"'));
    } else {
      if (!belt) rows.push(number('Bar weight (kg)', 'bar', old.bar ?? 20));
      if (current === 'plate') rows.push(field('Available plate sizes (kg)', 'sizes', old.sizes ?? '25, 20, 15, 10, 5, 2.5, 1.25', 'required'));
    }
    form.querySelector('.fields').innerHTML = rows.join('');
    output.replaceChildren();
    panel.querySelector('.tool-note').textContent = isEstimate ? estimateNote : current === 'plate'
      ? 'Assumes enough plates of each size. A barbell is loaded symmetrically. A belt uses one stack.'
      : 'Use the nearest available increment and keep each warm-up easy. For a bodyweight-only working set, use assistance if needed.';
  }
  picker.onchange = () => { remember(); draw(); };
  form.onchange = event => {
    if (event.target.name === 'type') { remember(); draw(event.target.value); }
  };
  form.oninput = () => output.replaceChildren();
  form.onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const belt = kind === 'belt';
    const load = Number(data.load);
    try {
      if (current === 'warm') {
        output.textContent = warmups(load, kind, Number(data.bar)).map(s => (belt && !s.load ? 'Bodyweight' : (belt ? '+' : '') + kg(s.load)) + ' × ' + s.reps).join(' → ');
      } else if (current === 'plate') {
        const { stack, loaded } = plates(load, kind, Number(data.bar), data.sizes.split(',').map(s => Number(s.trim())));
        output.textContent = (belt ? 'Belt stack' : 'Per side') + ' · ' + ([...stack].map(([size,n]) => n + ' × ' + kg(size)).join(' + ') || 'No plates') + '. Loaded ' + kg(loaded) + (load - loaded > .000001 ? ' (' + kg(load - loaded) + ' below target).' : '.');
      } else {
        const bw = belt ? Number(data.bw) : 0;
        if (belt && bw <= 0) throw Error('Enter your bodyweight.');
        const newBw = data.newBw ? Number(data.newBw) : bw;
        const v = estimate({ external: load, bodyweight: bw, reps: +data.reps, rpe: +data.rpe,
          targetReps: +data.targetReps, targetRpe: +data.targetRpe, newBodyweight: newBw });
        const weight = v.targetExternal < 0 ? kg(-v.targetExternal) + ' assistance' : kg(v.targetExternal) + (belt ? ' external' : ' on the bar');
        output.textContent = (current === 'cal' ? 'Previous system load ' + kg(v.system) + '. Estimated 1RM ' + kg(v.totalMax) + ' total / ' + kg(v.externalMax) + ' external. ' : '')
          + 'Estimated ' + data.targetReps + ' reps at RPE ' + data.targetRpe + ' · ' + weight + (current === 'cal' ? ' at ' + kg(newBw) + ' bodyweight.' : '.');
      }
    } catch (error) { output.textContent = error.message; }
  };
  draw();
}
