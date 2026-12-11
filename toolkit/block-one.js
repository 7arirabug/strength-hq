// Original Strength HQ prescriptions from c4a9f2a.
const WEEKS=[['Foundation','Nov 16–22','RPE 7','Grip 1'],['Progress','Nov 23–29','RPE 7–8','Grip 2'],['Build','Nov 30–Dec 6','RPE 8','Grip 3'],['Heavy','Dec 7–13','RPE 8–9','Grip 4'],['Peak','Dec 14–20','Top 9–9.5','Grip maintenance'],['Deload','Dec 21–27','RPE 6','Grip deload']];
const DAYS={mon:{label:'Monday',short:'Mon',title:'Heavy push / ATG squat',offset:0},tue:{label:'Tuesday',short:'Tue',title:'Heavy pronated pulls',offset:1},thu:{label:'Thursday',short:'Thu',title:'Full body / quad focus',offset:3},sat:{label:'Saturday',short:'Sat',title:'Push / pull + grip',offset:5}};
const GROUPS={warmup:'Warm-up',main:'Main lifts',support:'Accessories',grip:'Grip & forearms'};
const P=(sets,reps,rpe,opt=false,note='')=>({sets:String(sets),reps:String(reps),rpe:String(rpe),optional:opt,note});
const B=(sets,reps,w5,w6,rpe=7)=>[P(sets,reps,rpe),P(sets,reps,rpe),P(sets,reps,rpe),P(sets,reps,rpe),w5,w6];
const N=null;const PLAN={mon:[],tue:[],thu:[],fri:[],sat:[]};
function add(day,id,name,group,unit,prescriptions,extra={}){if(prescriptions.length!==6)throw Error('Invalid prescription: '+id);PLAN[day].push({id,name,group,unit,plans:prescriptions,...extra})}
// BLOCK 1 — definitive November 16–December 27, 2026. No previous schedule is displayed.
// Monday heavy dip + squat.
add('mon','dip-top','Weighted dip · top set','main','reps',[P(1,'2–3',7),P(1,'2–3','7–8'),P(1,'2–3',8),P(1,'2–3','8–9'),P(1,'2–3','9–9.5'),P(1,'2–3',6)],{exercise:'Weighted dip'});
add('mon','dip-back','Weighted dip · back-offs','main','reps',[P(3,'5–6',7),P(3,'5–6',7),P(3,'5–6','7–8'),P(3,'5–6',8),P(3,'5–6',8),P(1,'5–6',6)],{exercise:'Weighted dip'});
add('mon','squat','ATG barbell squat','main','reps',[P(3,5,7),P(3,5,'7–8'),P(3,4,8),P(3,3,8),N,P(2,5,6)],{exercise:'Barbell back squat'});
add('mon','squat-top','Squat · top set','main','reps',[N,N,N,N,P(1,3,'9–9.5'),N],{exercise:'Barbell back squat'});
add('mon','squat-back','Squat · back-offs','main','reps',[N,N,N,N,P(3,6,8),N],{exercise:'Barbell back squat'});
// Tuesday heavy weighted pulling.
add('tue','pull-vol','Pronated weighted pull-up','main','reps',[P(5,'5–6',7),P(5,'5–6','7–8'),P(5,'5–6',8),P(5,'5–6','8–9'),N,P(2,'5–6',6)],{exercise:'Weighted pull-up'});
add('tue','pull-top','Pronated pull-up · top set','main','reps',[N,N,N,N,P(1,'2–3','9–9.5'),N],{exercise:'Weighted pull-up'});
add('tue','pull-back','Pronated pull-up · back-offs','main','reps',[N,N,N,N,P('2–3',5,'7.5–8'),N],{exercise:'Weighted pull-up'});
// Thursday second dip, pull and squat exposure.
add('thu','dip','Weighted dip','main','reps',[P(2,'5–6',7),P(2,'5–6','7–8'),P(2,'5–6',8),P(2,'5–6','8–9'),P(2,'5–6',8),P(1,5,6)]);
add('thu','pull','Pronated weighted pull-up','main','reps',[P(2,'5–6',7),P(2,'5–6','7–8'),P(2,'5–6',8),P(2,'5–6','8–9'),P(2,'5–6',8),P(1,5,6)],{exercise:'Weighted pull-up'});
add('thu','squat','ATG barbell squat','main','reps',[P(3,5,7),P(3,5,'7–8'),P(3,4,8),P(3,3,8),P(3,3,8),P(2,5,6)],{exercise:'Barbell back squat'});
// Saturday intentionally lower pull-up volume.
add('sat','dip','Weighted dip','main','reps',[P(3,'5–6',7),P(3,'5–6','7–8'),P(3,'5–6',8),P(3,'5–6','8–9'),P(3,'5–6',8),P(1,5,6)]);
add('sat','pull','Neutral-grip weighted pull-up','main','reps',[P(2,'4–6',7),P(2,'4–6','7–8'),P(2,'4–6',8),P(2,'4–6','8–9'),P(2,'4–6',8),P(1,5,6)]);
// Monday accessories in the gym; wrist extensor finisher at home.
// Face pulls are warm-up only, not additional hard rear-delt work.
for(const d of ['mon','tue','thu','sat'])add(d,'facepull','Band face pulls','warmup','reps',[
 P('1–2','15–20','3–5',true),P('1–2','15–20','3–5',true),P('1–2','15–20','3–5',true),P('1–2','15–20','3–5',true),P(1,'15–20','3–5',true),P(1,'15–20','3–5',true)
],{hint:'Light shoulder warm-up only · controlled reps, never to failure.'});
// Monday – heavy push, quad strength, light wrist extensors.
add('mon','ohp','Standing overhead press','support','reps',B(2,'6–8',N,P(1,'6–8',6,true)));
add('mon','hamcurl','Seated hamstring curls','support','reps',B(2,'10–15',P(2,'10–15',7),P(1,12,6)));
add('mon','pushdown','Triceps pushdowns','support','reps',B(2,'10–15',P(2,'10–15',7),P(1,'10–15',6,true)));
add('mon','lateral','Cable lateral raises','support','reps',B(3,'12–20',P('1–2','12–20',7,true),P(1,'12–20',6,true)));
add('mon','calves','Standing calf raises','support','reps',B(2,'8–15',P(2,'8–15',7),P(1,12,6)));
add('mon','wristext','Light wrist extensions','grip','reps',B(2,'15–20',P(1,'15–20',6,true),P(1,'15–20',6,true),7),{exercise:'Wrist extensions',hint:'Light forearm extensor work; at home by default, or choose gym in Settings.'});
// Tuesday – heavy pronated pull-up work and primary supporting/crushing grip.
add('tue','row','Chest-supported rows','support','reps',B(2,'8–12',P('1–2','8–12',7),P(1,10,6)));
add('tue','curl','EZ-bar curls','support','reps',B(2,'6–10',P('1–2','6–10',7),P(1,10,6)));
add('tue','rear','Reverse pec deck','support','reps',B(3,'12–20',P('1–2','12–20',7),P(1,'12–20',6,true),'7–8'),{hint:'Main rear-delt hypertrophy exercise. Band face pulls are only a warm-up.'});
add('tue','gripper','Gripper closes · per hand','grip','reps',[
 P(2,'5–8 /hand',7),P(2,'5–8 /hand',7),P(2,'5–8 /hand',7),P(2,'5–8 /hand',7),P(1,'5–8 /hand',6),N
],{exercise:'Dynamic gripper closes',hand:true,hint:'First in the grip portion, after main pulls and accessories. Record left/right separately; Trainer or #1.5, or assisted closes.'});
add('tue','hang','Weighted two-arm dead hang','grip','sec',[
 P(3,'15–25 sec','Controlled'),P(3,'15–25 sec','Controlled'),P(3,'15–25 sec','Progress if recovered'),P(3,'15–25 sec','Selective near limit'),P('1–2','15–20 sec','6–7'),N
],{exercise:'Weighted dead hang',hint:'Priority supporting grip. Regular bar, overhand, controlled shoulders. Stop before slipping. Do not substitute one-arm hangs this block.'});
add('tue','pinch','Plate-pinch holds · per hand','grip','sec',[
 P('2–3','15–25 sec /hand','Controlled'),P('2–3','15–25 sec /hand','Controlled'),P('2–3','15–25 sec /hand','Progress if ready'),P('2–3','15–25 sec /hand','Selective near limit'),P(1,'15–20 sec /hand','6–7'),N
],{exercise:'Plate pinch hold',hand:true,hint:'Pinch strength and thumb strength. Use the same plate thickness for comparisons.'});
add('tue','fingerflex','Finger/wrist curls · cable OR barbell','grip','reps',[
 P(2,'10–15',7,true),P(2,'10–15',7,true),P(2,'10–15',7,true),P(2,'10–15',7,true),P(1,'10–15',6,true),N
],{exercise:'Finger/wrist curl',hint:'Optional after grip; choose cable or barbell (not both). Skip if fingers or forearms are fatigued.'});
// Thursday – full body, quads and one variation of finger/wrist curls.
add('thu','rdl','Romanian deadlifts','support','reps',B(2,'6–10',P('1–2','6–10',7),P(1,'6–10',6,true)));
add('thu','bulgarian','Bulgarian split squats','support','reps',B(2,'8–10 /leg',P('1–2','8–10 /leg',7),P(1,'8 /leg',6)),{hint:'Controlled range of motion and stable loading. Progress reps first.'});
add('thu','legext','Leg extensions','support','reps',B(2,'10–15',P('1–2','10–15','7–8'),P(1,'10–15',6,true),'7–8'),{hint:'Confirmed quad accessory. Comfortable setup and controlled reps; no sissy squats.'});
add('thu','hammer','Hammer curls','support','reps',B(2,'8–12',P('1–2','8–12',7),P(1,'8–12',6,true)));
add('thu','fingerflex','Finger/wrist curls · cable OR barbell','grip','reps',B(2,'12–20',P(1,'12–20',7,true),P(1,'12–20',6,true)),{exercise:'Finger/wrist curl',hint:'Cable OR barbell only. Optional when you climb on Thursday; skip if fingers feel fatigued.'});
add('thu','wristext','Light wrist extensions','grip','reps',B(2,'15–20',P(1,'15–20',7,true),P(1,'15–20',6,true)),{exercise:'Wrist extensions',hint:'At home by default, or choose gym in Settings.'});
add('thu','backext','45° back extensions','support','reps',[
 P('1–2','10–15','6–7',true),P('1–2','10–15','6–7',true),P('1–2','10–15','6–7',true),P('1–2','10–15','6–7',true),P(1,'10–15',6,true),N
],{hint:'Optional. Never automatically add extra lower-back fatigue on top of squats and RDLs.'});
// Saturday – strength volume, brachioradialis and recovery-adjusted grip.
add('sat','reversecurl','Reverse EZ-bar curls','support','reps',B(2,'10–15',P('1–2','10–15','7–8'),P(1,'10–15',6,true),'7–8'));
add('sat','hamcurl','Seated hamstring curls','support','reps',B(2,'10–15',P('1–2','10–15',7),P(1,12,6)));
add('sat','adductor','Hip adductor machine','support','reps',B(2,'12–15',P(1,'12–15',7,true),N).map(x=>x?{...x,optional:true}:x));
add('sat','calves','Seated calf raises','support','reps',B(2,'12–20',P('1–2','12–20',7),P(1,12,6)));
add('sat','lsit','L-sit holds','support','sec',[
 P(3,'10–20 sec',7),P(3,'10–20 sec',7),P(3,'10–20 sec',7),P(3,'10–20 sec',7),P('1–2','10–20 sec',7),P(1,'10–15 sec',6,true)
]);
add('sat','heavygrip','Heavy gripper closes · per hand','grip','reps',[
 P('2–3','3–6 /hand','8–9'),P('2–3','3–6 /hand','8–9'),P('2–3','3–6 /hand','8–9'),P('2–3','3–6 /hand','8–9'),P(1,'3–6 /hand',7,true),N
],{exercise:'Heavy gripper closes',hand:true,hint:'On non-climbing Saturdays. Adapt resistance to the hand; avoid repeated maximal attempts when exhausted.'});
add('sat','thumbwar','Golden Grip Thumb War · per hand','grip','reps',[
 P(2,'8–15 /hand','6–7'),P(2,'8–15 /hand','6–7'),P(2,'8–15 /hand',7),P(2,'8–15 /hand',7),P(1,'8–15 /hand',6,true),N
],{exercise:'Golden Grip Thumb War',hand:true,hint:'Replaces some old pinch volume, not extra work on top of it. Optional/light on hard climbing days.'});
add('sat','pinch','Plate-pinch holds · per hand','grip','sec',[
 P('1–2','15–25 sec /hand','Controlled'),P('1–2','15–25 sec /hand','Controlled'),P('1–2','15–25 sec /hand','Progress if ready'),P('1–2','15–25 sec /hand','Selective near limit'),P(1,'15–20 sec /hand',6,true),N
],{exercise:'Plate pinch hold',hand:true,hint:'Only 1–2 sets per hand. Skip heavy pinches after demanding climbing.'});
add('sat','assistedgrip','Assisted-close gripper hold · per hand','grip','sec',[
 P(1,'5–10 sec /hand',8,true),P(1,'5–10 sec /hand',8,true),P(1,'5–10 sec /hand',8,true),P(1,'5–10 sec /hand',8,true),N,N
],{exercise:'Assisted-close gripper hold',hand:true,hint:'Optional 5–10-sec controlled hold. Track model and assistance in notes.'});
// Preserve slot identifiers and local log history. Monday/Thursday extensions default to the home finisher.
const HOME_SLOTS=new Set(['mon|wristext','thu|wristext']);
for(const [d,items] of Object.entries(PLAN))for(const e of items)if(HOME_SLOTS.has(`${d}|${e.id}`))e.location='home';

export { PLAN, WEEKS, DAYS, GROUPS };
