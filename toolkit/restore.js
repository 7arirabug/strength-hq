import { initialProgram, migrateProgram, validateDates, validateSaturday, recoveryModes } from './program.js';

const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
function requireValue(condition) {
  if (!condition) throw Error('This file contains an incompatible Strength HQ program.');
}
const groups = ['warmup','main','support','grip'];
function checkRow(e, complete) {
  requireValue(object(e));
  for (const key of ['name','sets','reps','rpe']) {
    if (complete || key in e) requireValue(['string','number'].includes(typeof e[key]));
  }
  if ('group' in e) requireValue(groups.includes(e.group));
}
export function restoreProgram(archive) {
  requireValue(archive?.app === 'Strength HQ');
  if (!archive.program && object(archive.block1Settings)) return initialProgram();
  const p = migrateProgram(archive.program);
  const ids = new Set();
  for (const b of p.blocks) {
    requireValue(object(b) && typeof b.id === 'string' && !ids.has(b.id) && typeof b.name === 'string' && b.name.trim()
      && ['all','odd','even','alternate','none'].includes(b.saturday)
      && object(b.weeks) && object(b.extra) && object(b.edits));
    ids.add(b.id);
    validateDates(p.blocks,b);
    if (b.saturdayAnchor) validateSaturday(b);
    for (const w of Object.values(b.weeks)) requireValue(object(w) && (!w.recovery || recoveryModes.some(([key]) => key === w.recovery)));
    Object.values(b.edits).forEach(e=>checkRow(e,false));
    Object.values(b.extra).forEach(rows => {
      requireValue(Array.isArray(rows));
      rows.forEach(e=>{ checkRow(e,true); requireValue(typeof e.id === 'string'); });
    });
  }
  return p;
}
