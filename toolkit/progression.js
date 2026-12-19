import { topSetAdvice } from './block-two.js';
import { escape as h, field, select } from './ui.js';

// Read the displayed prescription, including any per-week rep range or RPE edits.
export function progressionTarget(row) {
  if (row.hidden || row.id === 'paused-dip' || row.group === 'warmup' || row.unit === 'min') return null;
  const reps = /^(\d+)(?:\s*[-–]\s*(\d+))?(?:\s+(?:sec|per hand|sec per hand|per leg))?$/i.exec(row.reps);
  const effort = /^(?:\d+(?:\.\d+)?\s*[-–]\s*)?(\d+(?:\.\d+)?)$/.exec(row.rpe);
  const sets = Number(row.sets);
  if (!reps || !effort || !Number.isInteger(sets) || sets < 1 || sets > 8) return null;
  const min = +reps[1], max = +(reps[2] ?? min), cap = +effort[1];
  if (!min || max < min || cap < 1 || cap > 10) return null;
  const top = !row.customExercise && ['dip-top','pull-top','squat-top'].includes(row.id) && sets === 1 && max === 3;
  return {min,max,cap,sets,top};
}

function increase(row) {
  if (row.id === 'abs' && !row.variant && !row.customExercise) return 'Extend slightly or pause at full reach, then return to the low end.';
  if (row.variant || row.customExercise) return 'Use the smallest available increase and restart at the low end.';
  if (['dip-top','dip-back','dip'].includes(row.id)) return 'Add 1.25–2.5 kg to the belt.';
  if (['pull-top','pull-triple','pull-back','pull'].includes(row.id)) return 'Add 1–2.5 kg to the belt.';
  if (['squat-top','squat-back','squat'].includes(row.id)) return 'Add 2.5 kg to the bar.';
  return 'Use the smallest available increase and restart at the low end.';
}

export function nextSession(row, values, rpe) {
  const target = progressionTarget(row);
  if (!target || values.length !== target.sets || values.some(n => !Number.isInteger(n) || n < 0)
    || !Number.isFinite(rpe) || rpe < 1 || rpe > 10) throw Error('Enter each set and an RPE from 1 to 10.');
  const {min,max,cap,top} = target;
  if (rpe > cap || values.some(n => n < min)) {
    if (row.id === 'abs' && !row.customExercise) return row.variant === 'l-sit'
      ? 'Try a tighter tuck and rebuild your hold time within the effort cap.'
      : 'Shorten the rollout and rebuild with a steady torso.';
    return 'Go lighter. Reduce one step and rebuild within the target RPE.';
  }
  if (top) {
    if (values[0] === 3 && rpe <= 8) return increase(row);
    return topSetAdvice(values[0],rpe);
  }
  if (values.every(n => n >= max)) {
    const advice = increase(row);
    return advice.startsWith('Add ') && min < max ? advice + ' Restart at ' + min + ' reps per set.' : advice;
  }
  const timed = row.unit === 'sec';
  const next = values.map(n => Math.min(n,max));
  next[next.indexOf(Math.min(...next))]++;
  return 'Aim for ' + next.join(' / ') + (timed ? ' seconds' : ' reps') + ' at the same load within the effort cap.';
}

// A temporary check for people who track training elsewhere. Never writes to their plan or diary.
export function mountProgression(container, session) {
  const panel = container.querySelector('[data-progression]');
  if (!panel) return;
  const rows = session.rows.filter(progressionTarget);
  if (!rows.length || session.adjustment !== 'normal' || ['deload','reduced'].includes(session.phase.recovery)) {
    panel.remove();
    return;
  }
  panel.innerHTML = '<summary>What should I aim for next time?</summary><form>'
    + select('Exercise','movement',rows.map((row,i)=>[i,row.name]),0)
    + '<div data-inputs></div><button class="button primary small">Check progression</button>'
    + '<output aria-live="polite"></output></form>';
  const form = panel.querySelector('form');
  const output = form.querySelector('output');
  const current = () => rows[Number(form.elements.movement.value)];
  function inputs() {
    const row = current(), {sets,cap} = progressionTarget(row);
    const unit = row.unit === 'sec' ? 'Seconds' : 'Reps';
    const side = /per (hand|leg)/i.test(row.reps) || row.variant === 'one-arm-hang';
    const fields = Array.from({length:sets},(_,i) => field(unit + (sets > 1 ? ' · ' + (i+1) : ''),'count','',
      'type="number" min="0" step="1" inputmode="numeric" required'));
    panel.querySelector('[data-inputs]').innerHTML = '<p>' + sets + ' × ' + h(row.reps)
      + (unit === 'Seconds' && !/sec/i.test(row.reps) ? ' sec' : '') + ' · RPE limit ' + cap
      + (side ? ' · Use the weaker side.' : '') + '</p><div class="fields">'
      + fields.join('') + field('Peak RPE','effort','','type="number" min="1" max="10" step="0.5" inputmode="decimal" required')
      + '</div><p>Use clean sets at one weight. Stop for pain or loss of control. RPE 8 means about two reps left.</p>';
    output.textContent = '';
  }
  form.elements.movement.onchange = inputs;
  form.oninput = () => { output.textContent = ''; };
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(form);
    output.textContent = nextSession(current(), data.getAll('count').map(Number), Number(data.get('effort')));
  };
  inputs();
}
