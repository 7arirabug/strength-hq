import { PLAN, WEEKS, DAYS } from './block-one.js';

export const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const topTargets = ['7', '7.5–8', '8', '8–8.5', '8.5–9'];
const DAY_MS = 86400000;
export const dateNumber = iso => Date.parse(iso + 'T00:00:00Z') / DAY_MS;
export const plusDays = (iso, count) => new Date((dateNumber(iso) + count) * DAY_MS).toISOString().slice(0, 10);
export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function newBlock(id, name, start, template = 2) {
  return { id, name, start, template, duration: 6, saturday: template === 1 ? 'all' : 'odd', weeks: {}, edits: {}, extra: {} };
}

export function initialProgram(legacy = {}) {
  // Keep only programming preferences in the toolkit. Historic records stay in their original keys.
  const { overrides, custom, fingerCurlVariant, extensionLocation, climbingByWeek } = legacy;
  return { version: 1, legacy: { overrides, custom, fingerCurlVariant, extensionLocation, climbingByWeek },
    blocks: [newBlock('block1', 'Block 1', '2026-11-16', 1), newBlock('block2', 'Block 2', '2026-12-28')] };
}

export function calendar(blocks, iso) {
  const block = blocks.find(b => iso >= b.start && iso < plusDays(b.start, b.duration * 7));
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

const blockTwoMain = {
  mon: [
    ['dip-top', 'Weighted dip · top set', 1, '2–3', 'top'],
    ['dip-back', 'Weighted dip · back-offs', 3, '5–6', '7–8'],
    ['squat-top', 'ATG squat · top set', 1, '2–3', 'top'],
    ['squat-back', 'ATG squat · back-offs', 2, '4–6', '7–8'],
  ],
  tue: [
    ['pull-top', 'Weighted pull-up · top set', 1, '2–3', 'top'],
    ['pull-triple', 'Weighted pull-up · heavy back-off', 1, '3', '7–8'],
    ['pull-back', 'Weighted pull-up · moderate back-offs', 3, '5–6', '7–8'],
  ],
  thu: [['dip', 'Weighted dip', 2, '5–8', '7–8'], ['pull', 'Weighted pull-up', 2, '5–8', '7–8'],
    ['squat', 'ATG squat', 3, '4–6', '7']],
  sat: [['dip', 'Weighted dip', 3, '5–8', '7'], ['pull', 'Neutral-grip weighted pull-up', 2, '5–8', '7']],
};

export function weekPlan(block, week) {
  const base = block.template === 1
    ? { title: WEEKS[Math.min(week, 6) - 1][0], target: WEEKS[Math.min(week, 6) - 1][2].replace(/^(Top |RPE )/, '') }
    : { title: week >= 6 ? 'Recovery review' : 'Heavy top sets', target: topTargets[Math.min(week, 5) - 1] };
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
  const saturday = block.saturday;
  const available = saturday === 'all' || saturday === (week % 2 ? 'odd' : 'even');
  const off = day === 'sat' && !available;
  const climbingDay = preferences.climb ?? (b1 ? program.legacy.climbingByWeek?.[week] ?? 'sat' : available ? 'sat' : 'fri');
  const climb = !off && climbingDay === day;
  const accessoryWeek = Math.min(week, b1 ? 6 : 5);
  let rows = legacyRows(program.legacy, accessoryWeek, day, climb);
  if (!b1) {
    const main = (blockTwoMain[day] ?? []).map(([id, name, sets, reps, effort]) => ({
      id, name, group: 'main', sets, reps, weight: '', rpe: effort === 'top' ? phase.target : effort, unit: 'reps',
    }));
    rows = [...main, ...rows.filter(e => e.group !== 'main').map(e => ({ ...e, weight: '' }))];
  } else if (preferences.target) {
    rows = rows.map(e => e.group === 'main' && (e.id.endsWith('-top') || !rows.some(r => r.id.endsWith('-top')))
      ? { ...e, rpe: phase.target } : e);
  }
  const key = week + '|' + day;
  rows = [...rows, ...(block.extra[key] ?? [])].map(e => ({ ...e, ...block.edits[key + '|' + e.id] }));
  if (phase.recovery === 'deload') rows = rows.filter(e => !(e.group === 'grip' && !['wristext'].includes(e.id))).map(e => {
    if (e.group === 'warmup') return e;
    const sets = parseInt(e.sets, 10);
    return { ...e, sets: Number.isFinite(sets) ? Math.max(1, Math.ceil(sets / 2)) : '1',
      rpe: '≤6', weight: '', optional: e.group !== 'main' };
  });
  const title = off ? 'Weekend away · rest' : rows.some(e => !e.hidden) ? DAYS[day]?.title ?? 'Training session' : climb ? 'Optional bouldering' : 'Rest';
  return { title, off, climb, optional: !b1 && day === 'sat', rows: off ? [] : rows, phase };
}
