const key = 'strength-hq-block2-performance-v1';

export function blockTwoResults(storage, slot) {
  const saved = JSON.parse(storage.getItem(key) || '{}');
  return saved[slot] ?? [];
}

export function recordBlockTwoSet(storage, slot, values, unit) {
  const metrics = {};
  for (const [field,min,max] of [['weight',0,1000],['reps',1,1000],['duration',1,86400],['effort',1,10]]) {
    if (values[field] == null || values[field] === '') continue;
    const value = Number(values[field]);
    if (!Number.isFinite(value) || value < min || value > max || field === 'reps' && !Number.isInteger(value))
      throw Error('Check the set values before saving.');
    metrics[field] = value;
  }
  if (unit === 'reps' ? !metrics.reps : unit === 'either' ? !metrics.reps && !metrics.duration : !metrics.duration)
    throw Error('Enter repetitions or time for the set.');
  const saved = JSON.parse(storage.getItem(key) || '{}');
  (saved[slot] ??= []).push({ ...metrics, durationUnit:unit === 'min' ? 'min' : 'sec', recordedAt:new Date().toISOString() });
  storage.setItem(key,JSON.stringify(saved));
}
