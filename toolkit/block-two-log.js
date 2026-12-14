import { exerciseIdentity } from './block-two.js';

const key = 'strength-hq-block2-performance-v1';

export function blockTwoResults(storage, slot) {
  const saved = JSON.parse(storage.getItem(key) || '{}');
  return saved[slot] ?? [];
}

export function recordBlockTwoSet(storage, slot, values, unit, exercise, index) {
  const metrics = {};
  for (const [field,min,max] of [['weight',-1000,1000],['bodyweight',1,500],['reps',1,1000],['duration',1,86400],['effort',1,10]]) {
    if (values[field] == null || values[field] === '') continue;
    const value = Number(values[field]);
    if (!Number.isFinite(value) || value < min || value > max || field === 'reps' && !Number.isInteger(value))
      throw Error('Check the set values before saving.');
    metrics[field] = value;
  }
  if (unit === 'reps' ? !metrics.reps : unit === 'either' ? !metrics.reps && !metrics.duration : !metrics.duration)
    throw Error('Enter repetitions or time for the set.');
  const saved = JSON.parse(storage.getItem(key) || '{}');
  const sets = saved[slot] ??= [];
  const side = ['left','right'].includes(values.side) ? values.side : undefined;
  const note = String(values.note ?? '').trim().slice(0,500);
  const result = {...metrics,side,note,exercise,durationUnit:unit === 'min' ? 'min' : 'sec',recordedAt:new Date().toISOString()};
  if (index == null) sets.push(result);
  else if (sets[index]) sets[index] = result;
  else throw Error('This set could not be found.');
  storage.setItem(key,JSON.stringify(saved));
}

export function exerciseHistory(storage, exercise) {
  const saved = JSON.parse(storage.getItem(key) || '{}');
  return Object.entries(saved).flatMap(([slot,sets]) => {
    const [,date,id] = slot.split('|');
    const weekday = new Date(date + 'T12:00:00Z').getUTCDay();
    const day = ['sun','mon','tue','wed','thu','fri','sat'][weekday];
    return sets.filter(set => (set.exercise ?? exerciseIdentity(day,{id})) === exercise).map(set=>({...set,date}));
  }).sort((a,b) => b.date.localeCompare(a.date) || String(b.recordedAt).localeCompare(String(a.recordedAt)));
}

export function personalBest(history, reps, side) {
  const comparable = history.filter(set => set.reps === reps && set.side === side && Number.isFinite(set.weight));
  return comparable.reduce((best,set) => !best || set.weight > best.weight ? set : best,null);
}
