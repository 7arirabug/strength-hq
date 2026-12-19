export const titles = {
  mon: 'Heavy push + heavy squat', tue: 'Heavy pull + grip', thu: 'Upper-body hypertrophy',
  fri: 'Lower body + explosiveness', sat: 'Optional push/pull volume',
};

const squat = 'Hip crease below the top of the knee at a repeatable depth. Brace, maintain stable foot pressure, set safety bars, descend naturally under control, and drive up with explosive intent.';
const knee = 'Perform only when the knee tolerates it comfortably. Skip or modify if symptoms recur.';
const rollout = 'Kneel and brace. Stop before your lower back arches. Once both sets reach 12 clean reps, extend the range slightly or pause at full reach.';
const rows = {
  mon: [
    ['dip-top', 'Weighted dip · top set', 1, '2–3', 'top', 'main', 'Finish at the effort cap, even if that means two reps. Leave enough in reserve for the rest of the session.'],
    ['dip-back', 'Weighted dip · back-offs', 3, '5–6', '7–8', 'main'],
    ['squat-top', 'Below-parallel barbell squat · top set', 1, '3', 'top', 'main', squat],
    ['squat-back', 'Below-parallel barbell squat · back-offs', 2, '4–6', '7–8', 'main', squat],
    ['ohp', 'Standing overhead press', 2, '6–8', '7–8'],
    ['hamcurl', 'Seated hamstring curls', 3, '10–15', '8–9'],
    ['legext', 'Leg extensions', 2, '10–15', '7–8', 'support', knee + ' Introduce gradually.'],
    ['triceps-overhead', 'Overhead cable triceps extensions', 2, '10–15', '8–9'],
    ['lateral', 'Cable lateral raises', 3, '12–20', '8–9'],
    ['wristext', 'Wrist extensions', 2, '15–20', '7–8', 'grip', '', {location:'home'}],
  ],
  tue: [
    ['pull-top', 'Pronated weighted pull-up · top set', 1, '2–3', 'top', 'main', 'Use the same bar, grip width and range each week. Record bodyweight and added load separately. Stop at two if you reach the effort cap.'],
    ['pull-triple', 'Pronated weighted pull-up · heavy back-off', 1, '3', '7–8', 'main'],
    ['pull-back', 'Pronated weighted pull-up · moderate back-offs', 3, '5–6', '7–8', 'main'],
    ['row', 'Chest-supported rows', 2, '8–12', '8'],
    ['hang', 'Weighted two-arm dead hangs', 2, '10–20', '7–8', 'grip', 'One-arm hangs can replace these sets. Prioritize hangs and weighted pull-ups.', {unit:'sec'}],
    ['heavygrip', 'Heavy gripper closes', 2, '4–6 per hand', '8', 'grip', 'Only if fresh after hangs. Skip when fingers feel fatigued or climbing volume is high.', {optional:true}],
    ['pinch', 'Plate pinch holds', 2, '15–25 sec per hand', '7–8', 'grip', '', {unit:'sec'}],
    ['farmer', 'Farmer’s carries', '1–2', '20–30', '7–8', 'grip', 'About 30–35 kg per hand is a reference. Adjust to ability. A carry can replace one hang set when supporting grip is fatigued.', {unit:'sec', optional:true}],
    ['curl', 'Strict EZ-bar curls', 2, '6–10', '8–9'],
    ['rear', 'Reverse pec deck', 2, '12–20', '8–9'],
    ['calves', 'Standing calf raises', 3, '8–15', '8–9'],
    ['wristcurl', 'Wrist curls', 2, '12–20', '7–8', 'grip', 'Do after priority grip work. A forearm roller can replace wrist curls.'],
    ['abs', 'Ab wheel rollouts', 2, '8–12', '7', 'support', rollout],
  ],
  thu: [
    ['dip', 'Weighted dips', 2, '6–8', '7–8', 'main'],
    ['pull', 'Neutral-grip weighted pull-ups', 2, '5–8', '7–8', 'main'],
    ['incline', 'Incline machine chest press', 2, '8–12', '7–8', 'support', 'Use a comfortable low-to-moderate incline, around 15–30 degrees if adjustable.'],
    ['row', 'Chest-supported rows', 2, '10–12', '8'],
    ['lateral', 'Cable lateral raises', 3, '12–20', '8–9'],
    ['pushdown', 'Cable triceps pushdowns', 2, '10–15', '8–9'],
    ['hammer', 'Hammer curls', 2, '8–12', '8–9'],
    ['reversecurl', 'Reverse EZ-bar curls', 2, '10–15', '8'],
    ['fingerflex', 'Finger curls', 2, '12–20', '7–8', 'grip', '', {location:'home'}],
    ['wristext', 'Wrist extensions', 2, '15–20', '7–8', 'grip', '', {location:'home'}],
    ['thumbwar', 'Golden Grip Thumb War', 2, '8–15 per hand', '7–8', 'grip', '', {location:'home'}],
    ['gripper', 'Moderate gripper closes', '1–2', '8–12 per hand', '6–7', 'grip', 'Introduce only when recovery is established.', {location:'home', optional:true, hidden:true}],
  ],
  fri: [
    ['box-jump', 'Box jumps', 3, '3', 'Explosive', 'warmup', knee + ' After general warm-up and before squats. Land under control, rest fully, and stop before fatigue. Use a comfortable height.'],
    ['squat', 'Below-parallel barbell squats', 3, '5–6', '7–8', 'main', squat],
    ['rdl', 'Romanian deadlifts', 3, '6–10', '7–8', 'main', 'Keep the bar close. Straps are an option before climbing or when grip limits your hinge. Stay at two sets if recovery is poor.'],
    ['bulgarian', 'Supported Bulgarian split squats', 2, '8–10 per leg', '8'],
    ['legext', 'Leg extensions', 2, '10–15', '8', 'support', knee],
    ['calves', 'Standing calf raises', 3, '10–15', '8–9'],
    ['abs', 'Ab wheel rollouts', 2, '8–12', '7–8', 'support', rollout],
  ],
  sat: [
    ['dip', 'Weighted dips', 3, '6–10', '7–8', 'main', '', {optional:true}],
    ['pull', 'Pronated weighted pull-ups', 2, '6–8', '7', 'main', 'Reduce or skip after demanding climbing or when grip is under-recovered.', {optional:true}],
  ],
};

export const exerciseGroups = { warmup:'Warm-up', main:'Main lifts', support:'Accessories', grip:'Grip & forearms' };

const alternatives = {
  'tue|rear': [{id:'face-pull', name:'Cable face pulls with external rotation', reps:'15–20', rpe:'7–8',
    note:'Use a light rope at eye level. Pull toward your forehead, finishing with hands beside your head. Keep your torso still.'}],
  'thu|pull': [{id:'neutral-pulldown', name:'Neutral-grip lat pulldown', reps:'8–12', rpe:'7–8',
    note:'Use the same machine and a controlled return. Track the stack weight separately from pull-up loads.'}],
  'fri|box-jump': [{id:'vertical-jump', name:'Countermovement jumps', note:'After warming up, dip quickly and jump vertically. Land softly, reset between reps and stop if height falls.'}],
  'tue|hang': [{id:'one-arm-hang', name:'One-arm hangs', unit:'sec', note:'Start assisted if needed. Keep the shoulder controlled and record each hand.'}],
  'tue|wristcurl': [{id:'forearm-roller', name:'Forearm roller', reps:'1–2 rounds', note:'Use a consistent definition of a completed round.'}],
  'thu|incline': [{id:'fly', name:'Low-to-high cable flyes', reps:'10–15', rpe:'8–9', note:''}],
  'thu|row': [{id:'cable-row', name:'Cable rows'}],
  'fri|bulgarian': [{id:'smith-bulgarian', name:'Smith-machine Bulgarian split squats'}],
  'fri|abs': [{id:'l-sit', name:'L-sits', reps:'10–20', unit:'sec',note:'Press down through straight arms and hold a controlled tuck or L-sit.'}],
};

// A separate slot keeps weighted dip edits, saved loads and history out of the climbing session.
const climbingSaturday = [
  ['paused-dip', 'Paused bodyweight dips', 2, '8–10', '6–7', 'main', 'Keep these easy. Pause briefly at your normal depth. Skip if tired.', {optional:true}],
];

export function blockTwoRows(day, target, climb, introductory = false, focus = false) {
  const template = day === 'sat' && climb && focus ? climbingSaturday : rows[day] ?? [];
  const prescriptions = template.map(([id,name,sets,reps,rpe,group='support',note='',options]) => ({
    id, name, sets:introductory && id === 'rdl' ? 2 : sets, reps, rpe:rpe === 'top' ? target : rpe,
    group, note, weight:'', unit:'reps', ...options,
  }));
  if (climb) prescriptions.push({id:'bouldering',name:'Recreational bouldering',sets:'1',reps:focus ? '30–45 min' : '45–60 min',
    rpe:'Self-regulated',group:'support',unit:'min',optional:true,weight:'',note:focus ? 'Keep it recreational. Avoid repeated limit attempts and extra grip work.' : 'Climb if time and recovery permit.'});
  return prescriptions;
}

export function exerciseOptions(day, row, introductory) {
  const options = [row, ...(alternatives[day + '|' + row.id] ?? []).map(alt => ({
    ...row, ...alt, id:row.id, variant:alt.id,
  }))];
  return options.map(option => introductory && /^8(?:–9)?$/.test(option.rpe) && option.group !== 'main'
    ? {...option,rpe:'7–8'} : option);
}

export function exerciseIdentity(day, row) {
  if (row.customExercise) return row.id + ':' + row.customExercise;
  if (row.variant) return row.variant;
  if (row.id === 'pull') return day === 'thu' ? 'neutral-pull-up' : 'pronated-pull-up';
  if (['pull-top','pull-triple','pull-back'].includes(row.id)) return 'pronated-pull-up';
  if (['dip-top','dip-back'].includes(row.id)) return 'dip';
  if (['squat-top','squat-back'].includes(row.id)) return 'squat';
  return row.id;
}

const volumeGroups = {
  'Chest':['dip-top','dip-back','dip','incline'], 'Back':['pull-top','pull-triple','pull-back','pull','row'],
  'Quadriceps':['squat-top','squat-back','squat','legext','bulgarian'], 'Hamstrings':['hamcurl','rdl'],
  'Calves':['calves'], 'Direct elbow flexors':['curl','hammer','reversecurl'],
  'Direct triceps':['triceps-overhead','pushdown'], 'Side delts':['lateral'], 'Direct rear delts':['rear'],
  'Wrist and finger flexors':['wristcurl','fingerflex'], 'Wrist extensors':['wristext'],
  'Core isolation':['abs'], 'Weighted dead hangs':['hang'], 'Heavy grippers':['heavygrip'],
  'Moderate grippers':['gripper'], 'Plate pinches':['pinch'], 'Thumb War':['thumbwar'],
  'Farmer’s carries':['farmer'], 'Box jumps':['box-jump'],
};
export const deloadGroups = [
  ['grip','Grip and forearms'],['legs','Lower body'],['main','Main lifts'],['support','Accessories'],
  ...Object.keys(volumeGroups).slice(0,13).map(name=>[name,name]),
];

export function inDeloadGroup(row, group) {
  if (group === 'legs') return ['squat','squat-top','squat-back','rdl','hamcurl','legext','bulgarian','calves','box-jump'].includes(row.id);
  return row.group === group || Boolean(volumeGroups[group]?.includes(row.id));
}

export function targetVolume() {
  const weekday = ['mon','tue','thu','fri'].map(day => [day,blockTwoRows(day,'7.5–9',false)]);
  const saturday = blockTwoRows('sat','7.5–9',false);
  const daily = [...weekday,['sat',saturday]].map(([day, prescriptions]) => {
    const standard = prescriptions.filter(row => day === 'sat' || !row.optional);
    const sum = predicate => standard.filter(predicate).reduce((total,row) => total + Number(row.sets),0);
    return [day,sum(row => row.location !== 'home' && row.id !== 'box-jump'),
      sum(row => row.location === 'home'),sum(row => row.id === 'box-jump')];
  });
  const muscles = Object.entries(volumeGroups).map(([name,ids]) => {
    const count = prescriptions => {
      const used = prescriptions.filter(row => ids.includes(row.id));
      const optional = used.find(row => row.optional && !['dip','pull'].includes(row.id));
      return optional ? optional.sets + ' optional' : used.reduce((sum,row) => sum + row.sets,0);
    };
    const away = weekday.flatMap(([,prescriptions]) => prescriptions);
    return [name,count(away),count([...away,...saturday])];
  });
  return {daily,muscles};
}

export function topSetAdvice(reps, rpe, techniqueIssue = false) {
  if (techniqueIssue) return 'Stop the lift for pain or loss of control.';
  if (rpe >= 9 || reps < 2) return 'Reduce the load next time and check fatigue.';
  if (reps === 3 && rpe <= 8) return 'Make a small weight increase.';
  return 'Repeat the weight. Aim for three clean reps within the cap.';
}

export const progression = [[3,8,'3 reps at RPE 8 or less'],[3,8.5,'3 reps at 8.5 or 2 below 9'],[3,9,'RPE 9+ or a missed minimum']]
  .map(([reps,rpe,label]) => [label,topSetAdvice(reps,rpe)])
  .concat([['Pain or loss of control',topSetAdvice(0,0,true)]]);
