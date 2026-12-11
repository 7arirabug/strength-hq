import { calendar, days, dayNames, localDate, newBlock, plusDays, session, validateDates, weekPlan } from './program.js';
import { GROUPS } from './block-one.js';
import { byId, escape as h, field, message, select } from './ui.js';

const button = (label, action) => '<button type="button" class="button secondary small" data-action="' + action + '">' + h(label) + '</button>';
const save = '<button class="button primary small">Save changes</button>';
const dayOptions = days.map((d,i) => [d,dayNames[i]]);
const routineNote = {
  mon: 'Heavy dips and ATG squats first. Rest 3–5 minutes between heavy sets.',
  tue: 'Start with weighted pull-ups. Do grippers before hangs and pinches, after pulling accessories.',
  thu: 'Keep the second dip and pull-up exposures moderate. Reduce optional grip work when climbing.',
  sat: 'Keep volume recoverable before Monday. Reduce grippers and pinches after hard climbing.',
};
function sessionNotes(s, day) {
  const notes = [];
  if (s.rows.length) notes.push(routineNote[day] || 'Use the prescribed effort for working sets.');
  if (s.climb) notes.push('Optional recreational bouldering if fingers and forearms feel recovered.');
  if (s.optional && !s.off) notes.push('Saturday is optional. Monday, Tuesday and Thursday contain the core work.');
  if (s.phase.recovery === 'assess') notes.push('Assessment week. Use the first heavy set to assess strength at the selected RPE. Stop adding load if effort exceeds target.');
  if (s.phase.recovery === 'deload') notes.push('Recovery deload. Working sets are reduced, RPE is capped at 6 and prescribed loads are cleared for this week.');
  if (s.phase.title === 'Recovery review' && s.phase.recovery === 'continue') notes.push('Continue only if recovered. Choose assessment or deload in Program.');
  return notes.map(text => '<p>' + h(text) + '</p>').join('');
}
function exerciseList(rows, editor = false) {
  return Object.entries(GROUPS).map(([group,label]) => {
    const list = rows.filter(e => (e.group === group || (group === 'support' && !(e.group in GROUPS))) && (editor || !e.hidden));
    if (!list.length) return '';
    return '<section class="rx-group"><h3>' + label + '</h3>' + list.map(e => {
      const flags = [e.location === 'home' ? 'Home' : '', e.optional ? 'Optional' : '', e.hidden ? 'Hidden this week' : ''].filter(Boolean);
      const effort = /^[\d≤]/.test(e.rpe) ? 'RPE ' + e.rpe : e.rpe;
      const qty = e.unit === 'sec' && !/sec/i.test(e.reps) ? e.reps + ' sec' : e.reps;
      return '<div class="rx"><div><strong>' + h(e.name) + '</strong><small>' + h(flags.join(' · ')) + '</small>' + (e.note ? '<details class="rx-note"><summary>Technique note</summary><p>' + h(e.note) + '</p></details>' : '') + '</div><div class="dose"><b>' + h(e.sets) + ' × ' + h(qty) + '</b><small>' + h(effort) + (e.weight !== '' && e.weight != null ? ' · ' + h(e.weight) + ' kg' : '') + '</small></div>'
        + (editor ? '<button type="button" class="edit" data-edit="' + h(e.id) + '" aria-label="Edit ' + h(e.name) + '">Edit</button>' : '') + '</div>';
    }).join('') + '</section>';
  }).join('');
}
export function planner(getProgram, commit) {
  let selected = calendar(getProgram().blocks, localDate()) ?? {block: getProgram().blocks[0], week: 1, day: 'mon'};
  let id = selected.block.id, week = selected.week, day = selected.day;
  const editor = byId('editor');
  const dialog = document.createElement('dialog');
  document.body.append(dialog);
  const title = b => b.name + ' · Week ' + week;
  let editRow;
  function showToday() {
    const program = getProgram();
    const iso = localDate();
    const current = calendar(program.blocks, iso);
    const date = new Date().toLocaleDateString(undefined, { weekday:'long', month:'long', day:'numeric', year:'numeric' });
    const target = byId('today');
    if (!current) {
      const next = [...program.blocks].sort((a,b) => a.start.localeCompare(b.start)).find(b => b.start > iso);
      target.innerHTML = '<p class="kicker">' + h(date) + '</p><h1>Today</h1><p>No block scheduled.' + (next ? ' ' + h(next.name) + ' begins ' + next.start + '.' : '') + '</p><a class="button secondary" href="#program">Open program</a>';
      return;
    }
    const {block, week:w, day:d} = current;
    const s = session(program, block, w, d);
    target.innerHTML = '<p class="kicker">' + h(date) + '</p><h1>' + h(s.title) + '</h1><p class="lead">' + h(block.name) + ' · Week ' + w + ' of ' + block.duration + ' · ' + h(s.phase.title) + '</p>'
      + (s.rows.length ? '<p class="warm-note">Warm up with easy movement, then 2–3 short ramp sets for your first heavy lift. <a href="#tools" id="warm-link">Calculate warm-ups</a></p>' : '')
      + exerciseList(s.rows) + '<div class="notes">' + sessionNotes(s, d) + '</div><a class="button secondary small" href="#program" id="today-program">View this week</a>';
    byId('today-program').onclick = () => { id = block.id; week = w; day = d; };
    if (byId('warm-link')) byId('warm-link').onclick = () => {
      const picker = byId('tools').querySelector('[name=calculator]');
      picker.value = 'warm';
      picker.dispatchEvent(new Event('change'));
    };
  }
  function showProgram() {
    const program = getProgram();
    const block = program.blocks.find(b => b.id === id) || program.blocks[0];
    id = block.id;
    week = Math.min(week, block.duration);
    const s = session(program, block, week, day);
    const weeks = Array.from({length:block.duration}, (_,i) => [i+1, 'Week ' + (i+1)]);
    const climbingDays = block.template === 1 ? [['thu','Thursday'],['sat','Saturday']] : [['fri','Friday'],['sat','Saturday']];
    const pref = block.weeks[week] ?? {};
    const saturday = session(program, block, week, 'sat');
    const climb = pref.climb ?? (block.template === 1 ? program.legacy.climbingByWeek?.[week] ?? 'sat' : saturday.off ? 'fri' : 'sat');
    byId('block-guide').hidden = block.template !== 1;
    editor.innerHTML = '<h1>Program</h1><div class="filters">' + select('Block','block',program.blocks.map(b=>[b.id,b.name]),id) + select('Week','week',weeks,week) + select('Day','day',dayOptions,day) + '</div>'
      + '<p class="kicker">' + h(title(block)) + ' · ' + plusDays(block.start,(week-1)*7 + days.indexOf(day)) + '</p><h2>' + h(s.title) + '</h2>'
      + '<div class="notes">' + sessionNotes(s,day) + '</div>'
      + exerciseList(s.rows,true) + (!s.off ? button('Add exercise this day','add-exercise') : '')
      + '<details><summary>Week progression & recovery</summary><form id="week-settings" class="fields">'
      + field('Week focus','title',s.phase.title,'required maxlength="60"') + field('Heavy-set target RPE','target',s.phase.target,'required maxlength="20"')
      + select('Recovery plan','recovery',[['continue','Continue'],['assess','Assess strength'],['deload','Deload']],s.phase.recovery)
      + select('Optional bouldering','climb',[['none','Skip this week'],...climbingDays],climb) + save + '</form></details>'
      + '<details><summary>Block schedule</summary><form id="block-settings" class="fields">'
      + field('Block name','name',block.name,'required maxlength="60"') + field('First Monday','start',block.start,'type="date" required')
      + field('Duration in weeks','duration',block.duration,'type="number" min="1" max="52" required')
      + select('Saturday availability','saturday',[['all','Every week'],['odd','Odd weeks only'],['even','Even weeks only'],['none','No Saturdays']],block.saturday)
      + save + '</form><p>Shortening a block keeps later edits available if you extend it again.</p>' + button('Add another block','add-block') + '</details>';
  }
  function change(fn, text) {
    try { commit(fn); showProgram(); showToday(); message(text); return true; }
    catch (error) { message(error.message); return false; }
  }
  editor.onchange = event => {
    if (!event.target.closest('.filters')) return;
    const data = event.target;
    if (data.name === 'block') { id = data.value; week = 1; }
    if (data.name === 'week') week = Number(data.value);
    if (data.name === 'day') day = data.value;
    showProgram();
  };
  editor.onsubmit = event => {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    change(program => {
      const block = program.blocks.find(b => b.id === id);
      if (form.id === 'block-settings') {
        const candidate = { ...block,...data, duration:Number(data.duration) };
        validateDates(program.blocks,candidate);
        Object.assign(block,candidate);
      } else {
        const old = weekPlan(block,week);
        // Keep individual Block 1 exercise targets when editing only recovery or climbing.
        if (old.target === data.target && !block.weeks[week]?.target) delete data.target;
        block.weeks[week] = { ...block.weeks[week], ...data };
      }
    },'Program saved on this device.');
  };
  editor.onclick = event => {
    const b = event.target.closest('button');
    if (!b) return;
    const program = getProgram(), block = program.blocks.find(b => b.id === id);
    if (b.dataset.action === 'add-block') {
      const last = [...program.blocks].sort((a,b) => a.start.localeCompare(b.start)).at(-1);
      const next = newBlock(crypto.randomUUID(), 'Block ' + (program.blocks.length + 1), plusDays(last.start,last.duration*7));
      if (change(p => p.blocks.push(next),'New block added using the Block 2 template.')) { id = next.id; week = 1; day = 'mon'; showProgram(); editor.querySelector('#block-settings').closest('details').open = true; }
      return;
    }
    if (!b.dataset.edit && b.dataset.action !== 'add-exercise') return;
    // Edit the underlying prescription so a temporary deload never replaces its targets.
    const normal = { ...block, weeks: { ...block.weeks, [week]: { ...block.weeks[week], recovery: 'continue' } } };
    editRow = session(program,normal,week,day).rows.find(e => e.id === b.dataset.edit);
    const e = editRow || {name:'',sets:'',reps:'',rpe:'',weight:'',note:''};
    dialog.innerHTML = '<form class="exercise-form"><h2>' + (editRow ? 'Edit prescription' : 'Add exercise') + '</h2><p>' + h(title(block)) + ' · ' + h(dayNames[days.indexOf(day)]) + '</p><div class="fields">'
      + field('Exercise or substitution','name',e.name,'required maxlength="90"') + field('Working sets','sets',e.sets,'required maxlength="20"')
      + field('Repetitions or duration','reps',e.reps,'required maxlength="35"') + field('Target RPE / effort','rpe',e.rpe,'required maxlength="45"')
      + field('Target weight (kg, optional)','weight',e.weight,'type="number" step="any"') + select('Group','group',Object.entries(GROUPS),e.group || 'support')
      + field('Technique or recovery note','note',e.note,'maxlength="400"') + '</div><label class="check-line"><input name="optional" type="checkbox"' + (e.optional?' checked':'') + '> Optional exercise</label><label class="check-line"><input name="hidden" type="checkbox"' + (e.hidden?' checked':'') + '> Hide this prescription on Today</label><div class="dialog-actions">' + button('Cancel','cancel') + save + '</div></form>';
    dialog.querySelector('[data-action=cancel]').onclick = () => dialog.close();
    dialog.showModal();
  };
  dialog.onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.hidden = Boolean(data.hidden); data.optional = Boolean(data.optional);
    const saved = change(program => {
      const block = program.blocks.find(b => b.id === id), key = [week,day].join('|');
      if (editRow) block.edits[key+'|'+editRow.id] = data;
      else (block.extra[key] ??= []).push({ ...data, id:crypto.randomUUID(), unit:'reps' });
    }, 'Prescription saved.');
    if (saved) dialog.close();
  };
  return { showProgram, showToday };
}
