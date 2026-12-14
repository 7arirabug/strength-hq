export const titles = {
  mon: 'Heavy push + heavy squat', tue: 'Heavy pull + grip', thu: 'Upper-body hypertrophy',
  fri: 'Lower body + explosiveness', sat: 'Optional push/pull volume',
};

const squat = 'Hip crease below the top of the knee at a repeatable depth. Brace, set safety bars, descend naturally under control, and drive up with explosive intent.';
const knee = 'Perform only when the knee tolerates it comfortably. Skip or modify if symptoms recur.';
const rows = {
  mon: [
    ['dip-top', 'Weighted dip · top set', 1, '2–3', 'top', 'main'],
    ['dip-back', 'Weighted dip · back-offs', 3, '5–6', '7–8', 'main'],
    ['squat-top', 'Below-parallel barbell squat · top set', 1, '3', 'top', 'main', squat],
    ['squat-back', 'Below-parallel barbell squat · back-offs', 2, '4–6', '7–8', 'main', squat],
    ['ohp', 'Standing overhead press', 2, '6–8', '7–8'],
    ['hamcurl', 'Seated hamstring curls', 3, '10–15', '8–9'],
    ['legext', 'Leg extensions', 2, '10–15', '7–8', 'support', knee + ' Introduce gradually.'],
    ['triceps-overhead', 'Overhead cable triceps extensions', 2, '10–15', '8–9'],
    ['fly', 'Low-to-high cable flyes', 2, '10–15', '8–9'],
    ['lateral', 'Cable lateral raises', 3, '12–20', '8–9'],
    ['wristext', 'Wrist extensions', 2, '15–20', '7–8', 'grip', '', {location:'home'}],
  ],
  tue: [
    ['pull-top', 'Pronated weighted pull-up · top set', 1, '2–3', 'top', 'main'],
    ['pull-triple', 'Pronated pull-up · heavy back-off', 1, '3', '7–8', 'main'],
    ['pull-back', 'Pronated pull-up · moderate back-offs', 3, '5–6', '7–8', 'main'],
    ['row', 'Chest-supported rows', 2, '8–12', '8'],
    ['curl', 'Strict EZ-bar curls', 2, '6–10', '8–9'],
    ['rear', 'Reverse pec deck', 2, '12–20', '8–9'],
    ['calves', 'Standing calf raises', 3, '8–15', '8–9'],
    ['hang', 'Weighted two-arm dead hangs', 2, '10–20', '7–8', 'grip', 'One-arm hangs can replace these sets. Prioritize hangs and weighted pull-ups.', {unit:'sec'}],
    ['heavygrip', 'Heavy gripper closes', 2, '4–6 per hand', '8–9', 'grip'],
    ['pinch', 'Plate pinches', 2, '15–25 sec per hand', '7–8', 'grip', '', {unit:'sec'}],
    ['farmer', 'Farmer’s carries', '1–2', '20–30', '7–8', 'grip', 'About 30–35 kg per hand is a reference. Adjust to ability. A carry can replace one hang set when supporting grip is fatigued.', {unit:'sec', optional:true}],
    ['wristcurl', 'Wrist curls', 2, '12–20', '7–8', 'grip', 'Do after priority grip work. A forearm roller can replace wrist curls.'],
  ],
  thu: [
    ['dip', 'Weighted dips', 2, '6–8', '7–8', 'main'],
    ['pull', 'Neutral-grip weighted pull-ups', 2, '5–8', '7–8', 'main'],
    ['row', 'Chest-supported or cable rows', 2, '10–12', '8'],
    ['hammer', 'Hammer curls', 2, '8–12', '8–9'],
    ['reversecurl', 'Reverse EZ-bar curls', 2, '10–15', '8'],
    ['pushdown', 'Cable triceps pushdowns', 2, '10–15', '8–9'],
    ['lateral', 'Cable lateral raises', 3, '12–20', '8–9'],
    ['fingerflex', 'Finger curls', 2, '12–20', '7–8', 'grip', '', {location:'home'}],
    ['wristext', 'Wrist extensions', 2, '15–20', '7–8', 'grip', '', {location:'home'}],
    ['thumbwar', 'Golden Grip Thumb War', 2, '8–15 per hand', '7–8', 'grip', '', {location:'home'}],
    ['gripper', 'Moderate gripper closes', '1–2', '8–12 per hand', '6–7', 'grip', 'Introduce only when recovery is established.', {location:'home', optional:true}],
  ],
  fri: [
    ['box-jump', 'Box jumps', 3, '3', 'Explosive', 'warmup', knee + ' After general warm-up and before squats. Land under control, rest fully, and stop before fatigue. Use a comfortable height.'],
    ['squat', 'Below-parallel barbell squats', 3, '5–6', '7–8', 'main', squat],
    ['rdl', 'Romanian deadlifts', 3, '6–10', '7–8', 'main', 'Use straps if grip limits the set.'],
    ['bulgarian', 'Supported Bulgarian split squats', 2, '8–10 per leg', '8'],
    ['legext', 'Leg extensions', 2, '10–15', '8–9', 'support', knee],
    ['calves', 'Standing calf raises', 3, '10–15', '8–9'],
    ['abs', 'Ab wheel or L-sit', 2, '8–15 reps / 10–20 sec', '7–8', 'support', '', {optional:true, unit:'either'}],
  ],
  sat: [
    ['dip', 'Weighted dips', 3, '6–10', '7–8', 'main', '', {optional:true}],
    ['pull', 'Pronated weighted pull-ups', 2, '6–8', '7', 'main', 'Reduce or skip after demanding climbing or when grip is under-recovered.', {optional:true}],
  ],
};

export function blockTwoRows(day, target, climb) {
  const prescriptions = (rows[day] ?? []).map(([id,name,sets,reps,rpe,group='support',note='',options]) => ({
    id, name, sets, reps, rpe:rpe === 'top' ? target : rpe, group, note, weight:'', unit:'reps', ...options,
  }));
  if (climb) prescriptions.push({id:'bouldering',name:'Recreational bouldering',sets:'1',reps:'45–60 min',
    rpe:'Self-regulated',group:'support',unit:'min',optional:true,weight:'',note:'Climb if time and recovery permit.'});
  return prescriptions;
}

export function topSetAdvice(reps, rpe, techniqueIssue = false) {
  if (techniqueIssue) return 'Stop or modify the exercise.';
  if (rpe > 9) return 'Reduce load or assess fatigue.';
  if (reps === 3 && rpe >= 7 && rpe <= 7.5) return 'Increase weight.';
  if (reps === 3 && rpe === 8) return 'Make a small weight increase.';
  if (reps === 3 && rpe === 8.5) return 'Repeat or increase cautiously.';
  if (reps === 3 && rpe === 9) return 'Generally repeat.';
  if (reps === 2 && rpe === 9) return 'Repeat or reduce slightly.';
  return 'Use the prescribed effort and assess the next session independently.';
}

export const progression = [[3,7, '7–7.5'],[3,8],[3,8.5],[3,9],[2,9]]
  .map(([reps,rpe,label]) => [reps + ' reps @ RPE ' + (label ?? rpe), topSetAdvice(reps,rpe)])
  .concat([['RPE above 9',topSetAdvice(3,10)],['Technique deterioration or pain',topSetAdvice(0,0,true)]]);
