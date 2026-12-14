import { calendar, days, dayNames, localDate, newBlock, plusDays, session, validateDates, weekPlan, validateSaturday, saturdayAnchor, isScheduled, recoveryModes, saturdayAvailable } from './program.js';
import { progression } from './block-two.js';
import { blockTwoResults, recordBlockTwoSet } from './block-two-log.js';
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
  if (s.rows.length && s.b1) notes.push(routineNote[day] || 'Use the prescribed effort for working sets.');
  if (s.rows.length && !s.b1) {
    if (day === 'tue') notes.push('Prioritize pull-ups and dead hangs. Reduce grip volume if it interferes with pull-up progression.');
    if (day === 'thu') notes.push('Reduce or skip finger curls, Thumb War and optional grippers before next-day climbing or when forearms are fatigued.');
    if (day === 'fri') notes.push('General warm-up first, then box jumps before squats if the knee tolerates them.');
  }
  if (s.review) notes.push('Two-week review: check performance, RPE, soreness, joint and tendon comfort, grip, sleep and readiness.');
  if (s.phase.recovery === 'reduced' || s.adjustment === 'reduced') notes.push('Working sets are reduced. Use the prescribed effort.');
  if (s.phase.recovery === 'partial') notes.push('The selected exercise group uses fewer sets and an RPE cap of 6.');
  if (s.climb) notes.push('Optional recreational bouldering if fingers and forearms feel recovered.');
  if (s.optional && !s.off) notes.push('Saturday is optional. Monday, Tuesday, Thursday and Friday contain the core work.');
  if (s.phase.recovery === 'assess') notes.push('Assessment week. Use the first heavy set to assess strength at the selected RPE. Stop adding load if effort exceeds target.');
  if (s.phase.recovery === 'deload') notes.push('Recovery deload. Working sets are reduced, RPE is capped at 6 and prescribed loads are cleared for this week.');
  if (s.phase.title === 'Recovery review' && s.phase.recovery === 'continue') notes.push('Continue only if recovered. Choose assessment or deload in Program.');
  return notes.map(text => '<p>' + h(text) + '</p>').join('');
}
function exerciseList(rows, editor = false, log = false) {
  return Object.entries(GROUPS).map(([group,label]) => {
    const list = rows.filter(e => (e.group === group || (group === 'support' && !(e.group in GROUPS))) && (editor || !e.hidden));
    if (!list.length) return '';
    return '<section class="rx-group"><h3>' + label + '</h3>' + list.map(e => {
      const flags = [e.location === 'home' ? 'Home' : '', e.optional ? 'Optional' : '', e.hidden ? 'Hidden this week' : ''].filter(Boolean);
      const effort = /^[\d≤]/.test(e.rpe) ? 'RPE ' + e.rpe : e.rpe;
      const qty = e.unit === 'sec' && !/sec/i.test(e.reps) ? e.reps + ' sec' : e.reps;
      return '<div class="rx"><div><strong>' + h(e.name) + '</strong><small>' + h(flags.join(' · ')) + '</small>' + (e.note ? '<details class="rx-note"><summary>Technique note</summary><p>' + h(e.note) + '</p></details>' : '') + '</div><div class="dose"><b>' + h(e.sets) + ' × ' + h(qty) + '</b><small>' + h(effort) + (e.weight !== '' && e.weight != null ? ' · ' + h(e.weight) + ' kg' : '') + '</small></div>'
        + (editor || log ? '<div class="rx-actions">' : '')
        + (log && !e.hidden ? '<button type="button" class="edit" data-log="' + h(e.id) + '" aria-label="Log set for ' + h(e.name) + '">Log set</button>' : '')
        + (editor ? '<button type="button" class="edit" data-edit="' + h(e.id) + '" aria-label="Edit ' + h(e.name) + '">Edit</button>' : '')
        + (editor || log ? '</div>' : '') + '</div>';
    }).join('') + '</section>';
  }).join('');
}
export function planner(getProgram, commit) {
  let selected = calendar(getProgram().blocks, localDate()) ?? {block: getProgram().blocks[0], week: 1, day: 'mon'};
  let id = selected.block.id, week = selected.week, day = selected.day;
  const editor = byId('editor');
  const dialog = document.createElement('dialog');
  document.body.append(dialog);
  const logs = document.createElement('dialog');
  document.body.append(logs);
  byId('top-set-guide').innerHTML = progression.map(([label,action]) => '<dt>' + h(label) + '</dt><dd>' + h(action) + '</dd>').join('');
  const defaultClimb = (block, week) => saturdayAvailable(block,week) ? 'sat' : 'fri';
  const title = b => b.name + ' · Week ' + week;
  let editRow;
  function showToday() {
    const program = getProgram();
    const iso = localDate();
    const current = calendar(program.blocks, iso);
    const date = new Date().toLocaleDateString(undefined, { weekday:'long', month:'long', day:'numeric', year:'numeric' });
    const target = byId('today');
    if (!current) {
      const next = [...program.blocks].sort((a,b) => a.start.localeCompare(b.start)).find(b => isScheduled(b) && b.start > iso);
      target.innerHTML = '<p class="kicker">' + h(date) + '</p><h1>Today</h1><p>No block scheduled.' + (next ? ' ' + h(next.name) + ' begins ' + next.start + '.' : program.blocks.some(b => !isScheduled(b)) ? ' Confirm the next block’s start in Program.' : '') + '</p><a class="button secondary" href="#program">Open program</a>';
      return;
    }
    const {block, week:w, day:d} = current;
    const s = session(program, block, w, d);
    target.innerHTML = '<p class="kicker">' + h(date) + '</p><h1>' + h(s.title) + '</h1><p class="lead">' + h(block.name) + ' · Week ' + w + ' of ' + block.duration + ' · ' + h(s.phase.title) + '</p>'
      + (s.rows.length ? '<p class="warm-note">Warm up with easy movement, then 2–3 short ramp sets for your first heavy lift. <a href="#tools" id="warm-link">Calculate warm-ups</a></p>' : '')
      + exerciseList(s.rows,false,!s.b1) + '<div class="notes">' + sessionNotes(s, d) + '</div><a class="button secondary small" href="#program" id="today-program">View this week</a>';
    target.onclick = event => {
      const row = s.rows.find(e => e.id === event.target.closest('[data-log]')?.dataset.log);
      if (row) showLog(block,iso,row);
    };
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
    const b1 = block.template === 1;
    const date = plusDays(block.start,(week-1)*7 + days.indexOf(day));
    const climb = pref.climb ?? (block.template === 1 ? program.legacy.climbingByWeek?.[week] ?? 'sat' : saturdayAvailable(block,week) ? 'sat' : 'fri');
    byId('block-guide').hidden = !b1;
    byId('block-two-guide').hidden = b1;
    editor.innerHTML = '<h1>Program</h1><div class="filters">' + select('Block','block',program.blocks.map(b=>[b.id,b.name]),id) + select('Week','week',weeks,week) + select('Day','day',dayOptions,day) + '</div>'
      + '<p class="kicker">' + h(title(block)) + ' · ' + date + (isScheduled(block) ? '' : ' · Start awaiting confirmation') + '</p><h2>' + h(s.title) + '</h2>'
      + '<div class="notes">' + sessionNotes(s,day) + '</div>'
      + exerciseList(s.rows,true,!b1 && isScheduled(block)) + (!s.off && s.adjustment !== 'skip' ? button('Add exercise this day','add-exercise') : '')
      + '<details><summary>Week progression & recovery</summary><form id="week-settings" class="fields">'
      + field('Week focus','title',s.phase.title,'required maxlength="60"') + field('Heavy-set target RPE','target',s.phase.target,'required maxlength="20"')
      + select('Recovery plan','recovery',b1 ? [['continue','Continue'],['assess','Assess strength'],['deload','Deload']] : recoveryModes,s.phase.recovery)
      + (b1 ? '' : select('Group for partial deload','deloadGroup',[['grip','Grip and forearms'],['legs','Lower body'],['main','Main lifts'],['support','Accessories']],pref.deloadGroup ?? 'grip')
        + select(dayNames[days.indexOf(day)] + ' session','sessionAdjustment',[['normal','Normal'],['reduced','Reduced sets'],['skip','Skip this session']],pref.sessions?.[day] ?? 'normal'))
      + select('Optional bouldering','climb',[['none','Skip this week'],...climbingDays],climb) + save + '</form></details>'
      + '<details><summary>Block schedule</summary><form id="block-settings" class="fields">'
      + field('Block name','name',block.name,'required maxlength="60"') + field('First Monday','start',block.start,'type="date" required')
      + field('Duration in weeks','duration',block.duration,'type="number" min="1" max="52" required')
      + (b1 ? select('Saturday availability','saturday',[['all','Every week'],['odd','Odd weeks only'],['even','Even weeks only'],['none','No Saturdays']],block.saturday)
        : select('Saturday availability','saturday',[['all','Every week'],['alternate','Every other Saturday'],['none','No Saturdays']],['all','none'].includes(block.saturday) ? block.saturday : 'alternate')
        + field('An available Saturday','saturdayAnchor',saturdayAnchor(block),'type="date"')
        + '<label class="check-line"><input type="checkbox" name="confirmed"' + (isScheduled(block) ? ' checked' : '') + '> Confirm this block’s starting date</label>')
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
        if (block.template !== 1) {
          candidate.confirmed = Boolean(data.confirmed);
          validateSaturday(candidate);
        }
        validateDates(program.blocks,candidate);
        Object.assign(block,candidate);
      } else {
        const old = weekPlan(block,week);
        // Keep individual Block 1 exercise targets when editing only recovery or climbing.
        if (old.target === data.target && !block.weeks[week]?.target) delete data.target;
        if (block.template !== 1) {
          data.sessions = { ...block.weeks[week]?.sessions, [day]:data.sessionAdjustment };
          delete data.sessionAdjustment;
          if (data.climb === defaultClimb(block,week) && !block.weeks[week]?.climb) delete data.climb;
        }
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
    if (b.dataset.log) {
      const row = session(program,block,week,day).rows.find(e => e.id === b.dataset.log);
      if (row && isScheduled(block)) showLog(block,plusDays(block.start,(week-1)*7+days.indexOf(day)),row);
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
      + (block.template === 1 ? '' : select('Location','location',[['gym','Gym'],['home','Home']],e.location ?? 'gym')
        + select('Log by','unit',[['reps','Repetitions'],['sec','Duration (seconds)'],['min','Duration (minutes)'],['either','Repetitions or duration']],e.unit ?? 'reps'))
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
      else (block.extra[key] ??= []).push({ ...data, id:crypto.randomUUID(), unit:data.unit ?? 'reps' });
    }, 'Prescription saved.');
    if (saved) dialog.close();
  };
  function showLog(block, date, row) {
    const slot = [block.id,date,row.id].join('|');
    const unit = row.unit ?? 'reps';
    const numeric = (label,name,min,step) => field(label,name,'','type="number" min="' + min + '" step="' + step + '" inputmode="decimal"');
    function listResults() {
      const list = logs.querySelector('[data-results]');
      list.replaceChildren(...blockTwoResults(localStorage,slot).map(result => {
        const item = document.createElement('li');
        const parts = [];
        if (result.weight != null) parts.push(result.weight + ' kg');
        if (result.reps) parts.push(result.reps + ' reps');
        if (result.duration) parts.push(result.duration + (result.durationUnit === 'min' ? ' min' : ' sec'));
        if (result.effort) parts.push('RPE ' + result.effort);
        item.textContent = parts.join(' · ');
        return item;
      }));
    }
    logs.innerHTML = '<form class="exercise-form"><h2>' + h(row.name) + '</h2><p>' + h(date) + ' · Actual performance</p><ul data-results></ul><div class="fields">'
      + numeric('Weight (kg)','weight',0,'any')
      + (['reps','either'].includes(unit) ? numeric('Repetitions','reps',1,1) : '')
      + (unit !== 'reps' ? numeric(unit === 'min' ? 'Duration (minutes)' : 'Duration (seconds)','duration',1,'any') : '')
      + numeric('Actual RPE','effort',1,'any') + '</div><div class="dialog-actions">' + button('Close','close')
      + '<button class="button primary small">Log set</button></div><p role="status"></p></form>';
    const form = logs.querySelector('form');
    form.querySelector('[data-action=close]').onclick = () => logs.close();
    form.onsubmit = event => {
      event.preventDefault();
      const status = form.querySelector('[role=status]');
      try { recordBlockTwoSet(localStorage,slot,Object.fromEntries(new FormData(form)),unit); form.reset(); listResults(); status.textContent = 'Set saved on this device.'; }
      catch (error) { status.textContent = error.message; }
    };
    try { listResults(); } catch { form.querySelector('[role=status]').textContent = 'Saved sets could not be read.'; }
    logs.showModal();
  }
  return { showProgram, showToday };
}
