import { PLAN, WEEKS, DAYS } from './block-one.js';
import { blockTwoRows, titles } from './block-two.js';

export const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const recoveryModes = [['continue','Normal progression'],['reduced','Reduced volume'],['assess','Strength assessment'],
  ['partial','Partial deload'],['deload','Full deload']];
export const isScheduled = block => block.template === 1 || block.confirmed === true;

export function saturdayAnchor(block) {
  return block.saturdayAnchor || plusDays(block.start, block.saturday === 'even' ? 12 : 5);
}

export function saturdayAvailable(block, week) {
  if (block.saturday === 'all') return true;
  if (block.saturday === 'none') return false;
  if (block.template === 1) return block.saturday === (week % 2 ? 'odd' : 'even');
  const saturday = dateNumber(plusDays(block.start, (week - 1) * 7 + 5));
  return (saturday - dateNumber(saturdayAnchor(block))) % 14 === 0;
}
const DAY_MS = 86400000;
export const dateNumber = iso => Date.parse(iso + 'T00:00:00Z') / DAY_MS;
export const plusDays = (iso, count) => new Date((dateNumber(iso) + count) * DAY_MS).toISOString().slice(0, 10);
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function newBlock(id, name, start, template = 2) {
  return { id, name, start, template, duration: template === 1 ? 6 : 8, saturday: template === 1 ? 'all' : 'odd', weeks: {}, edits: {}, extra: {} };
}

export function initialProgram(legacy = {}) {
  // Keep only programming preferences in the toolkit. Historic records stay in their original keys.
  const { overrides, custom, fingerCurlVariant, extensionLocation, climbingByWeek } = legacy;
  return { version: 1, legacy: { overrides, custom, fingerCurlVariant, extensionLocation, climbingByWeek },
    blocks: [newBlock('block1', 'Block 1', '2026-11-16', 1), newBlock('block2', 'Block 2', '2026-12-28')] };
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
  if (block.template === 1 || ['all','none'].includes(block.saturday)) return;
  const anchor = block.saturdayAnchor;
  const day = dateNumber(anchor);
  if (!Number.isInteger(day) || plusDays(anchor,0) !== anchor ||
    new Date(day * DAY_MS).getUTCDay() !== 6) throw Error('Choose a Saturday when you are available to anchor the two-week rotation.');
}

export function weekPlan(block, week) {
  const base = block.template === 1
    ? { title: WEEKS[Math.min(week, 6) - 1][0], target: WEEKS[Math.min(week, 6) - 1][2].replace(/^(Top |RPE )/, '') }
    : { title: 'Block 2 training', target: '7.5–9' };
  return { ...base, recovery: 'continue', ...block.weeks[week] };
}

function legacyRows(legacy, week, day, climbing) {
  const custom = (legacy.custom ?? []).filter(e => e.day === day);
  return [...(PLAN[day] ?? []), ...custom].flatMap(e => {
    const p = e.plans ? e.plans[week - 1] : e;
    if (!p) return [];
    const over = legacy.overrides?.[[week, day, e.id].join('|')] ?? {};
    const wrist = e.id === 'wristext' && ['mon', 'thu'].includes(day);
    const name = e.id === 'fingerflex' ? (legacy.fingerCurlVariant === 'barbell' ? 'Barbell' : 'Cable') + ' finger/wrist curls' : e.name;
    return [{ id: e.id, group: e.group, name, weight: '', sets: p.sets, reps: p.reps, rpe: p.rpe, unit: e.unit,
      note: (e.hint ?? p.note ?? '').replace(' Record left/right separately; Trainer or #1.5, or assisted closes.', ' Use Trainer or #1.5, or assisted closes.').replace('; at home by default, or choose gym in Settings.', '.').replace('At home by default, or choose gym in Settings.', 'Keep the effort light and controlled.'), location: wrist ? legacy.extensionLocation || 'home' : e.location || 'gym',
      ...over, optional: Boolean(p.optional || over.optional || climbing && (day === 'sat' && ['heavygrip','pinch','thumbwar','assistedgrip'].includes(e.id) || day === 'thu' && e.id === 'fingerflex')) }];
  });
}

export function session(program, block, week, day) {
  const phase = weekPlan(block, week);
  const preferences = block.weeks[week] ?? {};
  const b1 = block.template === 1;
  const available = saturdayAvailable(block, week);
  const off = day === 'sat' && !available;
  const climbingDay = preferences.climb ?? (b1 ? program.legacy.climbingByWeek?.[week] ?? 'sat' : available ? 'sat' : 'fri');
  const climb = !off && climbingDay === day;
  let rows = b1 ? legacyRows(program.legacy, Math.min(week,6), day, climb)
    : blockTwoRows(day, phase.target, climb);
  if (b1 && preferences.target) {
    rows = rows.map(e => e.group === 'main' && (e.id.endsWith('-top') || !rows.some(r => r.id.endsWith('-top')))
      ? { ...e, rpe: phase.target } : e);
  }
  const key = week + '|' + day;
  rows = [...rows, ...(block.extra[key] ?? [])].map(e => ({ ...e, ...block.edits[key + '|' + e.id] }));
  if (b1 && phase.recovery === 'deload') rows = rows.filter(e => !(e.group === 'grip' && !['wristext'].includes(e.id))).map(e => {
    if (e.group === 'warmup') return e;
    const sets = parseInt(e.sets, 10);
    return { ...e, sets: Number.isFinite(sets) ? Math.max(1, Math.ceil(sets / 2)) : '1',
      rpe: '≤6', weight: '', optional: e.group !== 'main' };
  });
  const adjustment = b1 ? 'normal' : (preferences.sessions?.[day] ?? 'normal');
  if (!b1) {
    rows = rows.map(e => {
      if (e.id === 'bouldering') return e;
      const full = phase.recovery === 'deload';
      const partial = phase.recovery === 'partial' && (e.group === phase.deloadGroup || phase.deloadGroup === 'legs' && ['squat','squat-top','squat-back','rdl','hamcurl','legext','bulgarian','calves','box-jump'].includes(e.id));
      if (!full && !partial && phase.recovery !== 'reduced' && adjustment !== 'reduced') return e;
      if ((full || partial) && e.id === 'box-jump') return { ...e, hidden:true };
      return { ...e, sets:Math.max(1, Math.ceil((parseInt(e.sets,10) || 1) / 2)),
        ...(full || partial ? {rpe:'≤6',weight:''} : {}) };
    });
  }
  const visible = rows.some(e => !e.hidden);
  const title = adjustment === 'skip' ? 'Session skipped' : off ? 'Weekend away · rest' :
    visible ? (b1 ? DAYS[day]?.title : titles[day]) ?? 'Training session' : climb ? 'Optional bouldering' : 'Rest';
  return { title, off, climb:climb && adjustment !== 'skip', optional: !b1 && day === 'sat', rows: off || adjustment === 'skip' ? [] : rows,
    phase, adjustment, b1, review: !b1 && week % 2 === 0 };
}
