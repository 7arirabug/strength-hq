export const titles = {
  mon: 'Heavy push + heavy squat', tue: 'Heavy pull + grip', thu: 'Upper-body hypertrophy',
  fri: 'Lower body + explosiveness', sat: 'Optional push/pull volume',
};

const squat = 'Hip crease below the top of the knee at a repeatable depth. Brace, maintain stable foot pressure, set safety bars, descend naturally under control, and drive up with explosive intent.';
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
    ['lateral', 'Cable lateral raises', 3, '12–20', '8–9'],
    ['wristext', 'Wrist extensions', 2, '15–20', '7–8', 'grip', '', {location:'home'}],
  ],
  tue: [
    ['pull-top', 'Pronated weighted pull-up · top set', 1, '2–3', 'top', 'main'],
    ['pull-triple', 'Pronated weighted pull-up · heavy back-off', 1, '3', '7–8', 'main'],
    ['pull-back', 'Pronated weighted pull-up · moderate back-offs', 3, '5–6', '7–8', 'main'],
    ['row', 'Chest-supported rows', 2, '8–12', '8'],
    ['hang', 'Weighted two-arm dead hangs', 2, '10–20', '7–8', 'grip', 'One-arm hangs can replace these sets. Prioritize hangs and weighted pull-ups.', {unit:'sec'}],
    ['heavygrip', 'Heavy gripper closes', 2, '4–6 per hand', '8–9', 'grip'],
    ['pinch', 'Plate pinch holds', 2, '15–25 sec per hand', '7–8', 'grip', '', {unit:'sec'}],
    ['farmer', 'Farmer’s carries', '1–2', '20–30', '7–8', 'grip', 'About 30–35 kg per hand is a reference. Adjust to ability. A carry can replace one hang set when supporting grip is fatigued.', {unit:'sec', optional:true}],
    ['curl', 'Strict EZ-bar curls', 2, '6–10', '8–9'],
    ['rear', 'Reverse pec deck', 2, '12–20', '8–9'],
    ['calves', 'Standing calf raises', 3, '8–15', '8–9'],
    ['wristcurl', 'Wrist curls', 2, '12–20', '7–8', 'grip', 'Do after priority grip work. A forearm roller can replace wrist curls.'],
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
    ['rdl', 'Romanian deadlifts', 3, '6–10', '7–8', 'main', 'Use straps if grip limits the set.'],
    ['bulgarian', 'Supported Bulgarian split squats', 2, '8–10 per leg', '8'],
    ['legext', 'Leg extensions', 2, '10–15', '8', 'support', knee],
    ['calves', 'Standing calf raises', 3, '10–15', '8–9'],
    ['abs', 'Ab wheel rollouts', 2, '8–15', '7–8'],
  ],
  sat: [
    ['dip', 'Weighted dips', 3, '6–10', '7–8', 'main', '', {optional:true}],
    ['pull', 'Pronated weighted pull-ups', 2, '6–8', '7', 'main', 'Reduce or skip after demanding climbing or when grip is under-recovered.', {optional:true}],
  ],
};

export const exerciseGroups = { warmup:'Warm-up', main:'Main lifts', support:'Accessories', grip:'Grip & forearms' };

const alternatives = {
  'tue|hang': [{id:'one-arm-hang', name:'One-arm hangs', unit:'sec', note:'Bodyweight or weighted. Record each hand.'}],
  'tue|wristcurl': [{id:'forearm-roller', name:'Forearm roller', reps:'1–2 rounds', note:'Use a consistent definition of a completed round.'}],
  'thu|incline': [{id:'fly', name:'Low-to-high cable flyes', reps:'10–15', rpe:'8–9', note:''}],
  'thu|row': [{id:'cable-row', name:'Cable rows'}],
  'fri|bulgarian': [{id:'smith-bulgarian', name:'Smith-machine Bulgarian split squats'}],
  'fri|abs': [{id:'l-sit', name:'L-sits', reps:'10–20', unit:'sec'}],
};

export function blockTwoRows(day, target, climb, introductory = false) {
  const prescriptions = (rows[day] ?? []).map(([id,name,sets,reps,rpe,group='support',note='',options]) => ({
    id, name, sets:introductory && id === 'rdl' ? 2 : sets, reps, rpe:rpe === 'top' ? target : rpe,
    group, note, weight:'', unit:'reps', ...options,
  }));
  if (climb) prescriptions.push({id:'bouldering',name:'Recreational bouldering',sets:'1',reps:'45–60 min',
    rpe:'Self-regulated',group:'support',unit:'min',optional:true,weight:'',note:'Climb if time and recovery permit.'});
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
      const optional = used.find(row => typeof row.sets === 'string');
      return optional ? optional.sets + ' optional' : used.reduce((sum,row) => sum + row.sets,0);
    };
    const away = weekday.flatMap(([,prescriptions]) => prescriptions);
    return [name,count(away),count([...away,...saturday])];
  });
  return {daily,muscles};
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
