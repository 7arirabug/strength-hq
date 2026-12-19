import { blockTwoRows, titles, exerciseOptions, inDeloadGroup } from './block-two.js';

export const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const recoveryModes = [['continue','Normal progression'],['reduced','Reduced volume'],['assess','Strength assessment'],
  ['partial','Partial deload'],['deload','Full deload']];
export const isScheduled = block => block.confirmed === true;

export function saturdayAnchor(block) {
  return block.saturdayAnchor || plusDays(block.start, block.saturday === 'even' ? 12 : 5);
}

export function saturdayAvailable(block, week) {
  if (block.saturday === 'all') return true;
  if (block.saturday === 'none') return false;
  const saturday = dateNumber(plusDays(block.start, (week - 1) * 7 + 5));
  return (saturday - dateNumber(saturdayAnchor(block))) % 14 === 0;
}
const DAY_MS = 86400000;
export const dateNumber = iso => Date.parse(iso + 'T00:00:00Z') / DAY_MS;
export const plusDays = (iso, count) => new Date((dateNumber(iso) + count) * DAY_MS).toISOString().slice(0, 10);
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function newBlock(id, name, start) {
  return { id, name, start, duration:8, saturday:'alternate', saturdayAnchor:plusDays(start,5),
    weeks:{}, edits:{}, extra:{}, startingWeights:{} };
}

export function initialProgram() {
  return { version:2, blocks:[newBlock('block2','Block 2','2026-12-28')] };
}

// The previous editor saved the entire row when changing a single field.
const formerDefaults = {
  'tue|pull-triple':{name:'Pronated pull-up · heavy back-off'},
  'tue|pull-back':{name:'Pronated pull-up · moderate back-offs'},
  'tue|pinch':{name:'Plate pinches'},
  'thu|row':{name:'Chest-supported or cable rows'},
  'thu|gripper':{hidden:false},
  'fri|legext':{rpe:'8–9'},
  'fri|abs':{name:'Ab wheel or L-sit',reps:'8–15 reps / 10–20 sec',optional:true,unit:'either'},
};

export function migrateProgram(saved) {
  if (![1,2].includes(saved?.version) || !Array.isArray(saved.blocks)) throw Error('Unknown program format');
  const blocks = saved.blocks.filter(block => block.template !== 1 && block.id !== 'block1').map(block => {
    if (saved.version === 2) return block;
    const {template, ...settings} = block;
    const edits = Object.fromEntries(Object.entries(settings.edits ?? {}).map(([key,row]) => {
      const updated = {...row};
      const defaults = formerDefaults[key.split('|').slice(1).join('|')] ?? {};
      for (const [field,value] of Object.entries(defaults)) if (updated[field] === value) delete updated[field];
      return [key,updated];
    }));
    return { ...settings, edits, confirmed:false, saturdayAnchor:saturdayAnchor(block), startingWeights:{},
      saturday:['all','none'].includes(block.saturday) ? block.saturday : 'alternate' };
  });
  const primary = blocks.find(block => block.id === 'block2') ?? initialProgram().blocks[0];
  return {version:2, blocks:[{...primary,name:'Block 2'}, ...blocks.filter(block => block.id !== 'block2')]};
}

export function nextBlock(id, previous, number) {
  const block = newBlock(id,'Block ' + number,plusDays(previous.start,previous.duration * 7));
  block.saturday = previous.saturday;
  block.saturdayAnchor = saturdayAnchor(previous);
  block.startingWeights = {...previous.startingWeights};
  const edits = Object.entries(previous.edits)
    .filter(([key,row]) => Number(key.split('|')[0]) <= previous.duration && row.weight != null && row.weight !== '')
    .sort(([a],[b]) => Number(a.split('|')[0]) - Number(b.split('|')[0]));
  for (const [key,row] of edits) {
    const [,day,exercise] = key.split('|');
    const standard = blockTwoRows(day,'7.5–9',false).some(item => item.id === exercise);
    if (standard && !row.customExercise) block.startingWeights[[day,exercise,row.variant ?? ''].join('|')] = row.weight;
  }
  return block;
}

export function calendar(blocks, iso) {
  const block = blocks.find(b => isScheduled(b) && iso >= b.start && iso < plusDays(b.start, b.duration * 7));
  if (!block) return null;
  const offset = dateNumber(iso) - dateNumber(block.start);
  return { block, week: Math.floor(offset / 7) + 1, day: days[offset % 7] };
}

export function validateDates(blocks, candidate) {
  const start = dateNumber(candidate.start);
  if (!Number.isInteger(start) || plusDays(candidate.start, 0) !== candidate.start ||
    new Date(start * DAY_MS).getUTCDay() !== 1) throw Error('Choose a Monday as the start of the training week.');
  if (!Number.isInteger(candidate.duration) || candidate.duration < 1 || candidate.duration > 52)
    throw Error('Choose a duration from 1 to 52 weeks.');
  if (blocks.some(b => b.id !== candidate.id && candidate.start < plusDays(b.start, b.duration * 7)
    && b.start < plusDays(candidate.start, candidate.duration * 7))) throw Error('This block overlaps another block. Adjust its dates first.');
}

export function validateSaturday(block) {
  if (['all','none'].includes(block.saturday)) return;
  const anchor = block.saturdayAnchor;
  const day = dateNumber(anchor);
  if (!Number.isInteger(day) || plusDays(anchor,0) !== anchor ||
    new Date(day * DAY_MS).getUTCDay() !== 6) throw Error('Choose a Saturday when you are available to anchor the two-week rotation.');
}

export function weekPlan(block, week) {
  const options = block.weeks[week] ?? {};
  const introductory = options.introductory ?? week <= 2;
  return {title:'Block 2 training', target:introductory ? '7.5–8.5' : '7.5–9',
    recovery:'continue', ...options, introductory};
}

export function session(block, week, day) {
  const phase = weekPlan(block, week);
  const available = saturdayAvailable(block, week);
  const off = day === 'sat' && !available;
  const preference = phase.climb ?? (available ? 'sat' : 'fri');
  const weekendClimb = preference === 'sat' || preference === 'focus';
  const climbingDay = weekendClimb ? (available ? 'sat' : 'fri') : preference;
  const climb = !off && climbingDay === day;
  const focus = climb && day === 'sat' && preference === 'focus';
  const key = week + '|' + day;
  const defaults = blockTwoRows(day,phase.target,climb,phase.introductory,focus);
  const prescribed = [...defaults,...(block.extra[key] ?? [])].map(row => {
    const edit = block.edits[key + '|' + row.id] ?? {};
    const options = exerciseOptions(day, row, phase.introductory);
    // Keep an existing reverse pec deck prescription on its original machine and log.
    const useFacePull = day === 'tue' && row.id === 'rear' && !block.edits[key + '|rear']
      && block.startingWeights?.['tue|rear|'] == null;
    const variant = useFacePull ? 'face-pull' : edit.variant ?? '';
    const selected = options.find(option => (option.variant ?? '') === variant) ?? options[0];
    const weight = block.startingWeights?.[[day,row.id,selected.variant ?? ''].join('|')] ?? selected.weight;
    return {...selected,weight,...edit, options};
  });
  const adjustment = phase.sessions?.[day] ?? 'normal';
  const rows = prescribed.map(e => {
    if (e.id === 'bouldering') return e;
    const full = phase.recovery === 'deload';
    const partial = phase.recovery === 'partial' && inDeloadGroup(e,phase.deloadGroup);
    if (!full && !partial && phase.recovery !== 'reduced' && adjustment !== 'reduced') return e;
    if ((full || partial) && e.id === 'box-jump') return { ...e, hidden:true };
    return { ...e, sets:Math.max(1, Math.ceil((parseInt(e.sets,10) || 1) / 2)),
      ...(full || partial ? {rpe:'≤6',weight:''} : {}) };
  });
  const visible = rows.some(e => !e.hidden);
  const title = adjustment === 'skip' ? 'Session skipped' : off ? 'Weekend away · rest' :
    focus ? 'Climbing focus' : visible ? titles[day] ?? 'Training session' : climb ? 'Optional bouldering' : 'Rest';
  return { title, off, climb:climb && adjustment !== 'skip', optional: day === 'sat', rows: off || adjustment === 'skip' ? [] : rows,
    phase, adjustment, focus, climbingDay, review: week % 2 === 0 };
}
