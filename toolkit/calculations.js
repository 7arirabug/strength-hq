// Brzycki with an RIR adjustment. Restrict extrapolation at high reps or low effort.
function fraction(reps, rpe) {
  if (!Number.isInteger(reps) || reps < 1 || !Number.isFinite(rpe) || rpe < 6 || rpe > 10 || reps + 10 - rpe > 12)
    throw Error('Use RPE 6–10 and up to 12 repetitions including estimated reps in reserve.');
  return (37 - (reps + 10 - rpe)) / 36;
}
function mass(value, allowZero = false) {
  if (!Number.isFinite(value) || value > 1500 || (allowZero ? value < 0 : value <= 0))
    throw Error('Enter a valid load in kilograms.');
  return value;
}
export function estimate({ external, bodyweight, reps, rpe, targetReps, targetRpe, newBodyweight }) {
  const system = mass(mass(external, true) + mass(bodyweight, true));
  const totalMax = system / fraction(reps, rpe);
  const targetSystem = totalMax * fraction(targetReps, targetRpe);
  return { system, totalMax, externalMax: totalMax - bodyweight, targetSystem,
    targetExternal: targetSystem - mass(newBodyweight ?? bodyweight, true) };
}

export function warmups(target, type, bar = 20) {
  mass(target, type === 'belt');
  const start = type === 'belt' ? 0 : mass(bar);
  if (target < start) throw Error('Working load is lighter than the configured bar.');
  const result = [];
  if (target === start) return [{ load: start, reps: 2 }];
  const steps = type === 'belt' ? [[0, 3], [.5, 2], [.8, 1]] : [[0, 5], [.5, 3], [.8, 1]];
  for (const [ratio, reps] of steps) {
    const load = Math.max(start, Math.floor(target * ratio / 1.25) * 1.25);
    if (!result.some(set => set.load === load)) result.push({ load, reps });
  }
  return result;
}

export function plates(target, type, bar, sizes) {
  mass(target, true);
  const base = type === 'belt' ? 0 : mass(bar);
  const sides = type === 'belt' ? 1 : 2;
  if (target < base) throw Error('Target is lighter than the bar.');
  if (!sizes.length || sizes.length > 30 || sizes.some(n => !Number.isFinite(n) || n < .01 || n > 100 || Math.abs(n * 100 - Math.round(n * 100)) > .00001))
    throw Error('Use plate sizes from 0.01 to 100 kg with up to two decimals.');
  const cents = [...new Set(sizes.map(n => Math.round(n * 100)))].sort((a, b) => b - a);
  const limit = Math.floor((target - base) * 100 / sides + 1e-8);
  const count = new Int32Array(limit + 1).fill(limit + 1);
  const last = new Int32Array(limit + 1);
  count[0] = 0;
  let best = 0;
  for (let i = 1; i <= limit; i++) {
    for (const size of cents) {
      if (size <= i && count[i - size] + 1 < count[i]) {
        count[i] = count[i - size] + 1;
        last[i] = size;
      }
    }
    if (last[i]) best = i;
  }
  const stack = new Map();
  for (let i = best; i; i -= last[i]) stack.set(last[i] / 100, (stack.get(last[i] / 100) ?? 0) + 1);
  return { stack, loaded: base + best * sides / 100 };
}
