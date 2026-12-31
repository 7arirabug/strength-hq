// The dates before the switch retain their original prescriptions and storage keys.
export const startC='2026-12-28';
const firstTuesday='2026-12-29', weekThree='2027-01-11';
const titles={mon:'Upper A',tue:'Lower A',wed:'Rest day',thu:'Upper B',fri:'Lower B',sat:'Bouldering',sun:'Rest day'};

function lift(id,name,sets,reps,rpe,note,extras={}){
  return {id,name,sets,reps,rpe,note,group:'support',unit:'reps',...extras};
}
const main={group:'main'}, home={location:'home',group:'grip'};
const squat='Set safety bars. Brace and keep even pressure through your feet. Use your usual stance and flat shoes. Take your hip crease below the top of your knee and drive up with intent.';
const lateral=()=>lift('lateral','Cable lateral raises',3,'12–20','8–9','Keep your torso still. Control the lowering.',{seed:5});
const triceps=()=>lift('triceps-overhead','Overhead cable triceps extensions',2,'10–15','8–9','Keep your upper arms steady. Use a comfortable stretch. For single-arm work, log the weaker side.');
function grip(heavy,travel=false){
  const wrist=lift('wristcurl','Wrist curls',2,'12–20',heavy?'8–9':'7–8','Support your forearms. Use a comfortable range and control the return.',{...home,previous:heavy?'tue|wristcurl|':null});
  if(heavy)wrist.alternative={variant:'forearm-roller',name:'Forearm roller',reps:'1–2',previous:'tue|wristcurl|forearm-roller',note:'Use the same rope length and count a full ascent and descent as one round.'};
  if(travel)wrist.alternative={variant:'fingerflex',name:'Barbell finger curls',rpe:'8',previous:'thu|fingerflex|',note:'Replace wrist curls on a travel week. Roll the bar into your fingers under control. Skip if your hands are tired.'};
  return [wrist,
    lift('wristext','Wrist extensions',2,'15–25',heavy?'8–9':'8','Support your forearms, palms down. Lift your knuckles and lower slowly.',home),
    lift('thumbwar','Golden Grip Thumb War',2,'10–15 per hand',heavy?'8':'7–8','Match both hands to the weaker one. Leave a few reps in reserve.',home)];
}
const climb=travel=>lift('bouldering','Bouldering',1,travel?'45–60 min':'45–75 min',travel?'6–7':'7–8',
  travel?'If possible, climb several hours after lifting. Keep it moderate and skip carries and wrist curls today.':
  'Warm up for 10–15 min. Spend 10–15 min on easy technique and 25–40 min on harder problems. Rest 2–4 min between hard attempts. Skip extra hangs and lifting.',{unit:'min'});
function negativeCurl(hammer){
  const cue=hammer?'Work one arm at a time. Use your free hand to help lift the dumbbell. Log kg per hand.':
    'Use a small hip drive to help lift the bar, then steady your torso. Log only the plates added.';
  return lift(hammer?'hammer-negative':'curl-negative',hammer?'Cheat hammer curl':'Cheat EZ-bar curl',1,'4–5','7–8',
    cue+' Lower unassisted to about 90° at the elbow over 3–5 seconds. Reset each rep. Stop for elbow pain or loss of control. Rest 2–3 min before strict curls.',
    {negative:true,seed:hammer?18:25,subtitle:(hammer?'Per hand':'Added plates')+' · 3–5 s negative'});
}
function upperA(climbing,extraPull){
  const [wrist,extensions,thumb]=grip(true);
  return [
    lift('dip-top','Weighted dip · top set',1,'2–3','8–8.5','Log added weight. Stop at two clean reps if you reach the cap. Rest 3–5 min.',{...main,seed:40}),
    lift('dip-back','Weighted dip · back-offs',3,'5–6','7–8','Use one load for all sets. Rest 2½–4 min.',{...main,seed:25}),
    lift('pull','Neutral-grip weighted pull-ups',extraPull?3:2,'5–8',climbing?'7':'7–8','Use Thursday’s handles and full range. Leave at least two reps in reserve.'+
      (extraPull?' Use the same weight for all three sets. Choose two sets if your grip is tired or set two exceeds RPE 8.':''),
      {...main,seed:10,previous:'thu|pull|',bonus:extraPull}),
    lift('push-press','Barbell push press',2,'3','6–7','Practise with the empty bar. Use 40 kg only if fast. Dip straight down, drive through the legs, lower under control and reset. Rest 2–3 min. Stop at the first slowdown.',{seed:40,subtitle:'Explosive · reset each rep'}),
    lift('row','Chest-supported rows',2,'8–12','8','Keep your chest against the pad. Draw your elbows close toward your hips.',{subtitle:'Neutral grip',seed:70,previous:'tue|row|'}),
    lift('ohp','Military press',2,'6–8','8','Strict standing press. Keep your legs still. Rest 2–3 min.',{seed:40}),
    lift('pec-deck','Pec deck',2,'10–15','8','Set the handles at mid-chest height. Keep a soft elbow bend and bring your arms together. Control the return. Skip if your shoulders feel tired.',{optional:true}),
    negativeCurl(false),
    lift('curl','Strict EZ-bar curls',2,'6–10','8–9','Keep your back against the wall and elbows steady. Log plates added to the bar.',{seed:20,previous:'tue|curl|',subtitle:'Added plates'}),
    lateral(),triceps(),
    ...(climbing?[]:[lift('farmer','Farmer’s carries',2,'20–30','8','Start at 35–40 kg per hand. Walk tall without straps. Stop before your grip slips or posture changes. Rest 2–3 min.',{unit:'sec',group:'grip',subtitle:'Per hand',seed:35,previous:'tue|farmer|'})]),
    ...(climbing?[extensions,thumb,climb(true)]:[wrist,extensions,thumb])
  ];
}
function upperB(travel){
  const extra=travel?{subtitle:'Travel week · third set if fresh',bonus:true}:{};
  return [
    lift('pull-top','Neutral-grip weighted pull-up · top set',1,'2–3','8–8.5','Use the same handles and range each week. Enter added weight only. Stop at two clean reps if you reach RPE 8.5. Rest 3–5 min.',{...main,variant:'neutral',seed:20,previous:'tue|pull-top|neutral'}),
    lift('pull-back','Neutral-grip weighted pull-up · back-offs',3,'4–6','7–8','Use one load and leave two reps in reserve. Rest 2½–4 min.',{...main,variant:'neutral',seed:10,previous:'tue|pull-back|neutral'}),
    lift('dip','Weighted dips',2,'6–8','7–8','Leave two reps in reserve. Use consistent depth.',{...main,seed:25}),
    lift('row','Chest-supported rows',2,'8–12','8','Keep your chest on the pad and elbows 45–60° from your sides.',{subtitle:'Wider overhand grip',seed:70}),
    lift('incline','Incline machine chest press',travel?3:2,'8–12','8–9','Use a low incline and press evenly with both arms.',{seed:50,...extra,alternative:{variant:'fly',name:'Low-to-high cable flyes',reps:'10–15',seed:null,note:'Sweep the handles up and inward with a soft bend at the elbows.'}}),
    lift('pec-deck','Pec deck',2,'10–15','8–9','Set the handles at mid-chest height. Keep a soft bend in your elbows and control the return. Rest 90–120 seconds between sets.'),
    lift('pulldown','Neutral-grip lat pulldown',2,'8–12','8','Use shoulder-width handles, pull toward your upper chest and control the return. Log the stack weight.',{seed:70,previous:'thu|pull|neutral-pulldown',
      alternative:{variant:'pullover',name:'Cable lat pullover',reps:'12–15',rpe:'8–9',seed:null,previous:'tue|pullover|',note:'Use a high cable and straight bar. With soft elbows, sweep down toward your hips and control the return.'}}),
    lateral(),
    negativeCurl(true),
    lift('hammer','Strict hammer curls',2,'8–12','8–9','Use a neutral grip and keep your upper arms still. Log the weight per hand.',{seed:16,subtitle:'Per hand',bonus:travel}),
    triceps(),
    lift('reversecurl','Reverse EZ-bar curls',2,'10–15','8','Keep wrists straight and elbows close. Log plates added to the bar.',{seed:10,subtitle:'Added plates'}),
    ...grip(false,travel)
  ];
}
function lower(heavy,date){
  const jump=lift('box-jump','Box jumps',3,'3','5–6','Warm up first. Jump with full intent, land softly and reset. Rest 2–3 min. Stop if height falls.',{group:'warmup'});
  const vertical={variant:'vertical-jump',name:'Countermovement jumps'};
  if(heavy)jump.alternative=vertical;
  else Object.assign(jump,vertical);
  const intro=date===firstTuesday;
  const teardrop=lift('teardrop','Band-assisted teardrop squats',intro?1:2,intro?'15':'15–25',intro?'7':'7–8',
    'First try 1 × 15 with generous assistance. Hold a securely anchored band, stay tall on the balls of your feet and let your knees travel forward comfortably. Work the bottom half without bouncing or locking out. Only build to two sets if comfortable during and the next day. Stop if knee pain returns.',
    {body:true,intro,subtitle:intro?'First session · then 2 × 15–25':'Bottom half · no lockout',alternative:intro?null:{variant:'intro',intro:true,name:'Teardrop squats · introductory set',sets:1,reps:'15',rpe:'7',subtitle:'Extra band assistance'}});
  return [jump,
    ...(heavy?[
      lift('squat-top','Barbell squat · top set',1,'3','8–8.5',squat+' Rest 3–5 min. Stop before a grind.',{...main,seed:92.5,previous:'mon|squat-top|'}),
      lift('squat-back','Barbell squat · back-offs',2,'4–6','7–8',squat+' Rest 2½–4 min.',{...main,seed:80,previous:'mon|squat-back|'}),
      teardrop
    ]:[
      lift('squat','Barbell squat',3,'5–7','7–8',squat+' Start with your last Friday working weight.',main),
      lift('rdl','Romanian deadlifts',2,'6–10','7–8','Keep the bar close. Use straps if grip limits the hinge or before climbing.',{...main,seed:75}),
      lift('bulgarian','Supported Bulgarian split squats',3,'8–10 per leg','8','Use a support if needed. Record the weaker leg and weight per hand.',{seed:16,subtitle:'Per hand',alternative:{variant:'smith-bulgarian',name:'Smith-machine Bulgarian split squats',seed:null,subtitle:'',note:'Use a stable stance. Log the machine load and reps on the weaker leg.'}})
    ]),
    lift('hamcurl','Seated leg curls',3,'10–15','8–9','Keep your hips against the seat. Reduce the load if you slide forward.',{seed:45,previous:heavy?'mon|hamcurl|':null}),
    lift('legext','Leg extensions',2,'10–15','8–9','Use a comfortable range without holding lockout. Skip if knee discomfort returns.',{seed:35,previous:heavy?'mon|legext|':null}),
    ...(heavy&&date>=weekThree?[lift('adductor','Hip adductor machine',2,'12–20','8','Introduce after two weeks if recovering well. Start light and avoid forcing the stretch.',{optional:true})]:[]),
    lift('calves','Standing calf raises',4,heavy?'8–12':'10–15','8–9','Lower under control to a comfortable stretch. Rise fully without bouncing.'),
    ...(!heavy&&date>=weekThree?[lift('seated-calves','Seated calf raises',2,'12–15','8',
      'After standing raises, keep your knees bent. Lower slowly, pause in a comfortable stretch and rise without bouncing. Skip if your calves are still tired.',{optional:true})]:[]),
    lift('tib','Tibialis raises',2,'15–25','8–9','Secure a band low in front of you and loop it around your forefoot. Keep the heel down, lift your foot toward your shin and lower slowly. Rest 60–90 sec. You can do these at home.',{body:true,subtitle:'Resistance band · gym or home'}),
    ...(heavy?[lift('rear','Cable face pulls',2,'12–20','8','Pull the rope toward eye level. Finish with hands beside your head and keep your torso still.',{variant:'face-pull'})]:[]),
    lift('abs','Ab wheel rollouts',2,'6–12','8','Brace and stop before your lower back arches.',{alternative:{name:'L-sits',variant:'l-sit',unit:'sec',reps:'10–20',note:'Press down through straight arms and hold a controlled tuck or L-sit.'}})
  ];
}

export function programC(date,day,mode,state){
  const travel=mode==='away',away=day==='sat'&&travel;
  const climbing=day==='sat'&&mode==='climb',rest=day==='sat'&&!climbing;
  const light=Boolean(state.light[date]) && ['mon','tue','thu','fri'].includes(day);
  const canClimb=day==='mon' && travel && !light;
  const mondayClimb=canClimb && state.choices['mon|climb|'+date]===true;
  const title=away?'Weekend away':rest?'Rest day':titles[day];
  const base=day==='mon'?upperA(mondayClimb,!mondayClimb&&!light):day==='thu'?upperB(travel&&!light):
    day==='tue'||day==='fri'?lower(day==='tue',date):climbing?[climb(false)]:[];
  const cues={
    mon:mondayClimb?'Keep pulls easy. Skip carries and wrist curls. Climb later if you feel fresh.':'Heavy dips first. Keep pull-ups smooth and reset each push press.',
    tue:'Jump first, then squat below parallel. '+(date<weekThree?'Add adductors from 12 Jan if recovered.':'Use the band for assistance on teardrop squats.'),
    wed:'Rest your grip before heavy pull-ups tomorrow.',
    thu:travel?'Travel week. Optional third incline set. Keep two strict hammer sets after negatives. Finger curls can replace wrist curls.':'Heavy pulls first. Keep two reps in reserve on dips. Ease off home grip work if fingers feel tired.',
    fri:'Jump first. Use straps on Romanian deadlifts if grip limits you.'+(date<weekThree?' Build up the extra leg sets over two weeks.':''),
    sat:climbing?'Easy warm-up, technique, then selected harder climbs. No extra lifting or hangs.':'Take the weekend off. No catch-up sets needed.',
    sun:'Rest today. Start Monday fresh.'
  };
  return {base,programC:true,away,climb:climbing,light,title,canClimb,mondayClimb,
    scene:({mon:'push',tue:'legs',thu:'pull',fri:'legs',sat:climbing?'climb':'rest'})[day]||'rest',
    cue:light?'About half the sets at RPE 6 or less. Skip explosive and extra grip work.':cues[day]};
}
