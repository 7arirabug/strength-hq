import { SQUAT } from './squat.js';

// Schema 1 exports from standalone Barline predate the movement field.
const movements = new Map([[SQUAT.id, SQUAT]]);
export function movementFor(id = SQUAT.id) {
  const movement = movements.get(id);
  if (!movement) throw Error('This movement is not supported by this version of Strength HQ.');
  return movement;
}
