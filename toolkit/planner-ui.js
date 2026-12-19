import { mountProgression } from './progression.js';
import { calendar, days, dayNames, localDate, nextBlock, plusDays, session, validateDates, weekPlan, validateSaturday, saturdayAnchor, isScheduled, recoveryModes, saturdayAvailable } from './program.js';
import { progression, targetVolume, exerciseIdentity, deloadGroups, exerciseGroups as GROUPS } from './block-two.js';
import { blockTwoResults, recordBlockTwoSet, exerciseHistory, personalBest } from './block-two-log.js';
import { byId, escape as h, field, message, select } from './ui.js';

const button = (label, action) => '<button type="button" class="button secondary small" data-action="' + action + '">' + h(label) + '</button>';
const save = '<button class="button primary small">Save changes</button>';
const dayOptions = days.map((d,i) => [d,dayNames[i]]);
const progressionPanel = '<details class="progress-check" data-progression></details>';
function sessionNotes(s, day) {
  const notes = [];
  if (s.rows.length && s.phase.recovery !== 'deload') {
    if (s.phase.introductory && !s.focus && s.phase.recovery === 'continue') notes.push('Introductory week. Leave at least two clean reps on new accessories.');
    if (day === 'mon') notes.push('Keep the dip back-offs smooth. Save your shoulders and grip for Tuesday.');
    if (day === 'tue') notes.push('Pull-ups first, then rows and hangs. If grip is fading, skip carries and grippers. Drop the last moderate back-off if you exceed the effort cap.');
    if (day === 'thu') notes.push(s.climbingDay === 'fri'
      ? 'Climbing tomorrow? Skip finger curls and Thumb War if your grip needs rest.'
      : 'Keep a couple of reps in reserve on pulls. Use the pulldown alternative when you need less load.');
    if (day === 'fri' && s.rows.some(e => e.id === 'box-jump' && !e.hidden)) notes.push('Warm up, then jump before squats. Stop when jump height or landing control drops.');
  }
  if (s.review) notes.push('Two-week review: check performance, RPE, soreness, joint and tendon comfort, grip, sleep and readiness.');
  if (s.phase.recovery === 'reduced' || s.adjustment === 'reduced') notes.push('Working sets are reduced. Use the prescribed effort.');
  if (s.phase.recovery === 'partial') notes.push('The selected exercise group uses fewer sets and an RPE cap of 6.');
  if (s.climb) notes.push('Optional recreational bouldering if fingers and forearms feel recovered.');
  if (s.optional && s.rows.length) notes.push(s.focus
    ? 'Climbing replaces pull-ups today. No extra grip work. Keep Monday’s heavy dips in mind.'
    : 'Optional volume. Skip pull-ups if your forearms are tired. No catch-up sets on travel weeks.');
  if (s.phase.recovery === 'assess') notes.push('Assessment week. Use the first heavy set to assess strength at the selected RPE. Stop adding load if effort exceeds target.');
  if (s.phase.recovery === 'deload') notes.push('Recovery deload. Working sets are reduced, RPE is capped at 6 and prescribed loads are cleared for this week.');
  if (s.phase.title === 'Recovery review' && s.phase.recovery === 'continue') notes.push('Continue only if recovered. Choose assessment or deload in Program.');
  return notes.map(text => '<p>' + h(text) + '</p>').join('');
}
function climbingChoice(s) {
  if (!s.optional || !s.climb || s.off) return '';
  return '<button type="button" class="button small secondary climb-toggle" data-focus aria-pressed="' + s.focus + '">'
    + (s.focus ? 'Restore Saturday volume' : 'Switch to climbing focus') + '</button>';
}
function exerciseList(rows, editor = false, log = false) {
  return [['gym','Gym'],['home','Home']].map(([location,label]) => {
    const list = rows.filter(e => (e.location ?? 'gym') === location && (editor || !e.hidden));
    if (!list.length) return '';
    return '<section class="rx-group"><h3>' + label + '</h3>' + list.map(e => {
      const flags = [e.location === 'home' ? 'Home' : '', e.optional ? 'Optional' : '', e.hidden ? 'Disabled this week' : ''].filter(Boolean);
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
  const volume = targetVolume();
  const table = (labels,rows) => '<table class="comparison-table"><thead><tr>'
    + labels.map(label=>'<th scope="col">' + h(label) + '</th>').join('')
    + '</tr></thead><tbody>' + rows.map(([label,...counts])=>'<tr><th scope="row">' + h(label) + '</th>'
      + counts.map(count=>'<td>' + h(count) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const total = volume.daily.slice(0,4).reduce(([gym,home,jumps],[,g,h,j])=>[gym+g,home+h,jumps+j],[0,0,0]);
  byId('target-volume').innerHTML = table(['Day','Gym','Home','Jumps'],[
    ...volume.daily.map(([day,...counts])=>[dayNames[days.indexOf(day)] + (day === 'sat' ? ' (optional)' : ''),...counts]),
    ['Weekday total',...total],
  ]) + '<p>' + (total[0]+total[1]) + ' standard weekday working sets.</p>'
    + table(['Muscle or function','Week away','Week home'],volume.muscles);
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
    const s = session(block, w, d);
    target.innerHTML = '<p class="kicker">' + h(date) + '</p><h1>' + h(s.title) + '</h1><p class="lead">' + h(block.name) + ' · Week ' + w + ' of ' + block.duration + ' · ' + h(s.phase.title) + '</p>'
      + (s.rows.length && !s.focus ? '<p class="warm-note">Warm up with easy movement, then 2–3 short ramp sets for your first heavy lift. <a href="#tools" id="warm-link">Calculate warm-ups</a></p>' : '')
      + climbingChoice(s) + progressionPanel + exerciseList(s.rows,false,true) + '<div class="notes">' + sessionNotes(s, d) + '</div><a class="button secondary small" href="#program" id="today-program">View this week</a>';
    mountProgression(target,s);
    target.onclick = event => {
      if (event.target.closest('[data-focus]')) return toggleFocus(block,w,s);
      const row = s.rows.find(e => e.id === event.target.closest('[data-log]')?.dataset.log);
      if (row) showLog(block,iso,d,row);
    };
    byId('today-program').onclick = () => { id = block.id; week = w; day = d; };
    if (byId('warm-link')) byId('warm-link').onclick = () => {
      const picker = byId('tools').querySelector('[name=calculator]');
      picker.value = 'warm';
      picker.dispatchEvent(new Event('change'));
    };
  }
  function toggleFocus(block,w,s) {
    change(program => {
      const current = program.blocks.find(item=>item.id === block.id);
      const prefs = current.weeks[w] ??= {};
      if (s.focus) delete prefs.climb;
      else prefs.climb = 'focus';
    }, s.focus ? 'Saturday volume restored.' : 'Climbing focus for this Saturday only.');
  }
  function showProgram() {
    const program = getProgram();
    const block = program.blocks.find(b => b.id === id) || program.blocks[0];
    id = block.id;
    week = Math.min(week, block.duration);
    const s = session(block, week, day);
    const weeks = Array.from({length:block.duration}, (_,i) => [i+1, 'Week ' + (i+1)]);
    const climbingDays = [['fri','Friday'], ...(saturdayAvailable(block,week) ? [['sat','Saturday'],['focus','Saturday · climbing focus']] : [])];
    const pref = block.weeks[week] ?? {};
    const date = plusDays(block.start,(week-1)*7 + days.indexOf(day));
    const climb = ['sat','focus'].includes(pref.climb) && !saturdayAvailable(block,week) ? 'fri' : pref.climb ?? defaultClimb(block,week);
    editor.innerHTML = '<h1>Program</h1><div class="filters">' + (program.blocks.length > 1 ? select('Block','block',program.blocks.map(b=>[b.id,b.name]),id) : '') + select('Week','week',weeks,week) + select('Day','day',dayOptions,day) + '</div>'
      + '<p class="kicker">' + h(title(block)) + ' · ' + date + (saturdayAvailable(block,week) ? ' · Week A (home)' : ' · Week B (away)') + (isScheduled(block) ? '' : ' · Start awaiting confirmation') + '</p><h2>' + h(s.title) + '</h2>'
      + '<div class="notes">' + sessionNotes(s,day) + '</div>'
      + climbingChoice(s) + progressionPanel + exerciseList(s.rows,true,isScheduled(block)) + (!s.off && s.adjustment !== 'skip' ? button('Add exercise this day','add-exercise') : '')
      + '<details><summary>Week progression & recovery</summary><form id="week-settings" class="fields">'
      + field('Week focus','title',s.phase.title,'required maxlength="60"') + field('Heavy-set target RPE','target',s.phase.target,'required maxlength="20"')
      + select('Recovery plan','recovery',recoveryModes,s.phase.recovery)
      + (select('Group for partial deload','deloadGroup',deloadGroups,pref.deloadGroup ?? 'grip')
        + select(dayNames[days.indexOf(day)] + ' session','sessionAdjustment',[['normal','Normal'],['reduced','Reduced sets'],['skip','Skip this session']],pref.sessions?.[day] ?? 'normal'))
      + '<label class="check-line"><input type="checkbox" name="introductory"' + (s.phase.introductory ? ' checked' : '') + '> Use introductory targets this week</label>'
      + select('Optional bouldering','climb',[['none','Skip this week'],...climbingDays],climb) + save + '</form></details>'
      + '<details><summary>Block schedule</summary><form id="block-settings" class="fields">'
      + (id === 'block2' ? '' : field('Block name','name',block.name,'required maxlength="60"')) + field('First Monday','start',block.start,'type="date" required')
      + field('Duration in weeks','duration',block.duration,'type="number" min="1" max="52" required')
      + (select('Saturday availability','saturday',[['all','Every week'],['alternate','Every other Saturday'],['none','No Saturdays']],['all','none'].includes(block.saturday) ? block.saturday : 'alternate')
        + field('An available Saturday','saturdayAnchor',saturdayAnchor(block),'type="date"')
        + '<label class="check-line"><input type="checkbox" name="confirmed"' + (isScheduled(block) ? ' checked' : '') + '> Confirm this block’s starting date</label>')
      + save + '</form><p>Shortening a block keeps later edits available if you extend it again.</p>' + button('Add another block','add-block') + '</details>';
    mountProgression(editor,s);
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
    if (form.closest('[data-progression]')) return;
    const data = Object.fromEntries(new FormData(form));
    change(program => {
      const block = program.blocks.find(b => b.id === id);
      if (form.id === 'block-settings') {
        const candidate = { ...block,...data, duration:Number(data.duration) };
        candidate.confirmed = Boolean(data.confirmed);
        validateSaturday(candidate);
        validateDates(program.blocks,candidate);
        Object.assign(block,candidate);
      } else {
        const old = weekPlan(block,week);
        if (old.target === data.target && !block.weeks[week]?.target) delete data.target;
        data.introductory = Boolean(data.introductory);
        data.sessions = { ...block.weeks[week]?.sessions, [day]:data.sessionAdjustment };
        delete data.sessionAdjustment;
        if (data.climb === defaultClimb(block,week) && !block.weeks[week]?.climb) delete data.climb;
        block.weeks[week] = { ...block.weeks[week], ...data };
      }
    },'Program saved on this device.');
  };
  editor.onclick = event => {
    const b = event.target.closest('button');
    if (!b) return;
    const program = getProgram(), block = program.blocks.find(b => b.id === id);
    if (b.hasAttribute('data-focus')) return toggleFocus(block,week,session(block,week,day));
    if (b.dataset.action === 'add-block') {
      const last = [...program.blocks].sort((a,b) => a.start.localeCompare(b.start)).at(-1);
      const next = nextBlock(crypto.randomUUID(),last,program.blocks.length + 2);
      if (change(p => p.blocks.push(next),'New block added using the Block 2 template.')) { id = next.id; week = 1; day = 'mon'; showProgram(); editor.querySelector('#block-settings').closest('details').open = true; }
      return;
    }
    if (b.dataset.log) {
      const row = session(block,week,day).rows.find(e => e.id === b.dataset.log);
      if (row && isScheduled(block)) showLog(block,plusDays(block.start,(week-1)*7+days.indexOf(day)),day,row);
      return;
    }
    if (!b.dataset.edit && b.dataset.action !== 'add-exercise') return;
    // Edit the underlying prescription so a temporary deload never replaces its targets.
    const normal = { ...block, weeks: { ...block.weeks, [week]: { ...block.weeks[week], recovery: 'continue', sessions:{} } } };
    editRow = session(normal,week,day).rows.find(e => e.id === b.dataset.edit);
    const e = editRow || {name:'',sets:'',reps:'',rpe:'',weight:'',note:''};
    const variants = e.options?.length > 1 ? e.options : null;
    dialog.innerHTML = '<form class="exercise-form"><h2>' + (editRow ? 'Edit prescription' : 'Add exercise') + '</h2><p>' + h(title(block)) + ' · ' + h(dayNames[days.indexOf(day)]) + '</p><div class="fields">'
      + (variants ? select('Exercise alternative','variant',variants.map(option=>[option.variant ?? '',option.name]),e.variant ?? '') : '')
      + field('Exercise or substitution','name',e.name,'required maxlength="90"') + field('Working sets','sets',e.sets,'required maxlength="20"')
      + field('Repetitions or duration','reps',e.reps,'required maxlength="35"') + field('Target RPE / effort','rpe',e.rpe,'required maxlength="45"')
      + (select('Location','location',[['gym','Gym'],['home','Home']],e.location ?? 'gym')
        + select('Log by','unit',[['reps','Repetitions'],['sec','Duration (seconds)'],['min','Duration (minutes)'],['either','Repetitions or duration']],e.unit ?? 'reps'))
      + field('Starting weight for this exercise (kg)','startingWeight',
        block.startingWeights?.[[day,e.id,e.variant ?? ''].join('|')],'type="number" step="any"')
      + field('This week’s weight (kg, optional)','weight',block.edits[[week,day,e.id].join('|')]?.weight ?? '','type="number" step="any"') + select('Group','group',Object.entries(GROUPS),e.group || 'support')
      + field('Technique or recovery note','note',e.note,'maxlength="400"') + '</div><label class="check-line"><input name="optional" type="checkbox"' + (e.optional?' checked':'') + '> Optional exercise</label><label class="check-line"><input name="hidden" type="checkbox"' + (e.hidden?' checked':'') + '> Hide this prescription on Today</label><div class="dialog-actions">' + button('Cancel','cancel') + save + '</div></form>';
    const form = dialog.querySelector('form');
    if (variants) form.elements.variant.onchange = () => {
      const option = variants.find(item => (item.variant ?? '') === form.elements.variant.value);
      for (const key of ['name','sets','reps','rpe','unit','note','weight']) form.elements[key].value = option[key] ?? '';
      form.elements.startingWeight.value = block.startingWeights?.[[day,e.id,option.variant ?? ''].join('|')] ?? '';
    };
    dialog.querySelector('[data-action=cancel]').onclick = () => dialog.close();
    dialog.showModal();
  };
  dialog.onsubmit = event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.hidden = Boolean(data.hidden); data.optional = Boolean(data.optional);
    const saved = change(program => {
      const block = program.blocks.find(b => b.id === id), key = [week,day].join('|');
      const exerciseId = editRow?.id ?? crypto.randomUUID();
      const startingKey = [day,exerciseId,data.variant ?? ''].join('|');
      if (data.startingWeight !== '') (block.startingWeights ??= {})[startingKey] = data.startingWeight;
      else if (block.startingWeights) delete block.startingWeights[startingKey];
      delete data.startingWeight;
      if (data.weight === '') delete data.weight;
      if (editRow) {
        const preset = editRow.options.find(option => (option.variant ?? '') === (data.variant ?? ''));
        if (preset && data.name.trim() !== preset.name && data.name.trim() !== editRow.name)
          data.customExercise = data.name.trim().toLowerCase();
        else if (preset && data.name.trim() !== preset.name) data.customExercise = editRow.customExercise;
        if (preset) for (const field of ['name','sets','reps','rpe','unit','note','group','optional','hidden','location']) {
          if (String(data[field] ?? '') === String(preset[field] ?? '')) delete data[field];
        }
        block.edits[key+'|'+exerciseId] = data;
      }
      else (block.extra[key] ??= []).push({ ...data, id:exerciseId });
    }, 'Prescription saved.');
    if (saved) dialog.close();
  };
  function showLog(block, date, trainingDay, row) {
    const exercise = exerciseIdentity(trainingDay,row);
    const slot = [block.id,date,row.customExercise ? exercise : row.variant || row.id].join('|');
    const unit = row.unit ?? 'reps';
    const weighted = /^(dip|pronated-pull-up|neutral-pull-up)$/.test(exercise);
    const externalLoad = weighted || row.id === 'hang' || exercise === 'paused-dip';
    const hands = /per hand/i.test(row.reps) || row.variant === 'one-arm-hang';
    const numeric = (label,name,min,step) => field(label,name,'','type="number" min="' + min + '" step="' + step + '" inputmode="decimal"');
    const describe = result => [
      result.side, result.weight != null ? result.weight + ' kg' : '',
      result.reps ? result.reps + ' reps' : '',
      result.duration ? result.duration + (result.durationUnit === 'min' ? ' min' : ' sec') : '',
      result.effort ? 'RPE ' + result.effort : '',
      weighted && result.bodyweight ? (Math.round((result.bodyweight + (result.weight ?? 0))*100)/100) + ' kg total' : '',
      result.note,
    ].filter(Boolean).join(' · ');
    logs.innerHTML = '<form class="exercise-form"><h2>' + h(row.name) + '</h2><p>' + h(date) + ' · Actual performance</p><ul data-results></ul><div class="fields">'
      + numeric(externalLoad ? 'Added weight (kg)' : exercise === 'neutral-pulldown' ? 'Stack weight (kg)' : row.id === 'farmer' ? 'Weight per hand (kg)' : 'Weight (kg)','weight',weighted ? -500 : 0,'any')
      + (weighted || row.id === 'hang' ? numeric('Bodyweight (kg)','bodyweight',1,'any') : '')
      + (['reps','either'].includes(unit) ? numeric('Repetitions','reps',1,1) : '')
      + (unit !== 'reps' ? numeric(unit === 'min' ? 'Duration (minutes)' : 'Duration (seconds)','duration',1,'any') : '')
      + (hands ? select('Hand','side',[['','Both or unspecified'],['left','Left'],['right','Right']],'') : '')
      + numeric('Actual RPE','effort',1,'any') + field('Exercise notes','note','','maxlength="500"')
      + '</div><div class="dialog-actions">' + button('Close','close')
      + '<button class="button primary small" type="submit">Log set</button></div><p role="status"></p>'
      + '<details><summary>Exercise history and best loads</summary><ul data-history></ul></details></form>';
    const form = logs.querySelector('form');
    const status = form.querySelector('[role=status]');
    const submit = form.querySelector('[type=submit]');
    let editing;
    function listResults() {
      const current = blockTwoResults(localStorage,slot);
      form.querySelector('[data-results]').innerHTML = current.map((result,index) =>
        '<li>' + h(describe(result)) + ' <button type="button" class="edit" data-set="' + index + '">Edit set</button></li>').join('');
      const history = exerciseHistory(localStorage,exercise);
      form.querySelector('[data-history]').innerHTML = history.slice(0,20).map(result => {
        const best = personalBest(history,result.reps,result.side);
        const mark = result.reps && best?.weight === result.weight ? ' · Best load for ' + result.reps + ' reps' : '';
        return '<li>' + h(result.date + ' · ' + describe(result) + mark) + '</li>';
      }).join('');
    }
    form.querySelector('[data-results]').onclick = event => {
      const edit = event.target.closest('[data-set]');
      if (!edit) return;
      editing = Number(edit.dataset.set);
      const result = blockTwoResults(localStorage,slot)[editing];
      for (const element of form.elements) if (element.name) element.value = result[element.name] ?? '';
      submit.textContent = 'Save set changes';
    };
    form.querySelector('[data-action=close]').onclick = () => logs.close();
    form.onsubmit = event => {
      event.preventDefault();
      try {
        recordBlockTwoSet(localStorage,slot,Object.fromEntries(new FormData(form)),unit,exercise,editing);
        editing = undefined;
        submit.textContent = 'Log set';
        form.reset();
        listResults();
        status.textContent = 'Set saved on this device.';
      } catch (error) { status.textContent = error.message; }
    };
    try { listResults(); } catch { status.textContent = 'Saved sets could not be read.'; }
    logs.showModal();
  }
  return { showProgram, showToday };
}
