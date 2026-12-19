import { nextSession, progressionTarget } from '../toolkit/progression.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProgram, migrateProgram, newBlock, nextBlock, session, calendar, validateDates, plusDays, weekPlan, validateSaturday } from '../toolkit/program.js';
import { estimate, plates, warmups } from '../toolkit/calculations.js';
import { backup, legacyKeys } from '../toolkit/storage.js';
import { importRecord } from '../analysis/js/import.js';
import { topSetAdvice, targetVolume } from '../toolkit/block-two.js';
import { blockTwoResults, recordBlockTwoSet, exerciseHistory, personalBest } from '../toolkit/block-two-log.js';
import { readFileSync } from 'node:fs';

const base = initialProgram();
const [two] = base.blocks;
const one = {id:'block1',name:'Block 1',template:1,start:'2026-11-16',duration:6};
const main = (block,w,d) => session(block,w,d).rows.filter(e => e.group === 'main');
const record = { schema:1, title:'Uploaded squat', width:602, height:800, duration:7.88, fps:25,
  ...JSON.parse(readFileSync(new URL('../analysis/media/sample-data.json',import.meta.url))) };

test('migration removes the retired block and preserves Block 2 settings and user edits', () => {
  const prior = {version:1, legacy:{}, blocks:[one,{...two,template:2,confirmed:true,duration:7,saturday:'even',saturdayAnchor:'',
    edits:{'1|thu|row':{name:'Chest-supported or cable rows',weight:25},'1|fri|abs':{optional:true,unit:'either'},'2|mon|dip-top':{name:'Ring dip',weight:0}}}]};
  const old = JSON.stringify(prior);
  const updated = migrateProgram(prior);
  assert.deepEqual(updated.blocks.map(block=>block.name),['Block 2']);
  const [block] = updated.blocks;
  assert.equal(block.confirmed,false);
  assert.equal(block.duration,7);
  assert.equal(block.saturdayAnchor,'2027-01-09');
  assert.equal(session(block,1,'thu').rows.find(row=>row.id === 'row').name,'Chest-supported rows');
  assert.equal(session(block,1,'thu').rows.find(row=>row.id === 'row').weight,25);
  assert.equal(session(block,1,'fri').rows.find(row=>row.id === 'abs').optional,undefined);
  assert.equal(session(block,2,'mon').rows[0].name,'Ring dip');
  assert.equal(session(block,2,'mon').rows[0].weight,0);
  assert.equal(JSON.stringify(prior),old);
  assert.deepEqual(migrateProgram(updated),updated);
});

test('Block 2 heavy structure, progression and unset weights', () => {
  assert.deepEqual(main(two,1,'mon').map(e=>e.sets),[1,3,1,2]);
  assert.deepEqual(main(two,1,'tue').map(e=>[e.sets,e.reps]),[[1,'2–3'],[1,'3'],[3,'5–6']]);
  assert.deepEqual([1,2,3,4,5].map(w=>main(two,w,'tue')[0].rpe),['7.5–8.5','7.5–8.5','7.5–9','7.5–9','7.5–9']);
  for (const w of [1,2,3,4,5,6]) for (const d of ['mon','tue','thu','sat'])
    assert.ok(session(two,w,d).rows.every(e=>e.weight==='' && !/bench press/i.test(e.name)));
});
test('week boundaries, gaps and alternating weekends use calendar days across a year boundary', () => {
  assert.equal(calendar(base.blocks,'2026-11-15'),null);
  assert.equal(calendar(base.blocks,'2026-12-27'),null);
  assert.equal(calendar(base.blocks,'2026-12-28'),null);
  const confirmed = {...two,confirmed:true};
  assert.equal(calendar([one,confirmed],'2026-12-28').block.id,'block2');
  assert.equal(calendar([one,confirmed],'2027-01-04').week,2);
  assert.ok(session(two,1,'sat').optional);
  assert.equal(session(two,2,'sat').rows.length,0);
  assert.ok(session(two,2,'fri').climb);
  for (const d of ['mon','tue','thu']) assert.deepEqual(main(two,1,d).map(e=>e.id),main(two,2,d).map(e=>e.id));
  assert.equal(plusDays('2027-03-08',7),'2027-03-15');
});
test('duration validation rejects overlap, invalid dates and unscheduled starts', () => {
  for (const change of [{duration:0},{start:'2026-11-17'},{start:'2026-02-31'}])
    assert.throws(()=>validateDates(base.blocks,{...two,...change}));
  assert.throws(()=>validateDates(base.blocks,newBlock('future','Future',two.start)));
  assert.doesNotThrow(()=>validateDates(base.blocks,{...two,duration:12}));
});
test('full deload reduces volume and effort without mutating prescriptions', () => {
  const p = initialProgram(), b = p.blocks[0];
  b.edits['6|tue|pull-back'] = {weight:12.5};
  b.weeks[6] = {recovery:'deload'};
  const rows = session(b,6,'tue').rows;
  assert.equal(rows.find(e=>e.id==='pull-back').sets,2);
  assert.equal(rows.find(e=>e.id==='pull-back').weight,'');
  assert.equal(rows.find(e=>e.id==='heavygrip').rpe,'≤6');
  b.weeks[6] = {recovery:'assess',target:'8'};
  assert.equal(session(b,6,'tue').rows.find(e=>e.id==='pull-back').weight,12.5);
  assert.equal(weekPlan(b,6).target,'8');
});
test('total-system and bodyweight-adjusted external estimates preserve equivalent effort', () => {
  const v=estimate({external:25,bodyweight:75,reps:3,rpe:8,targetReps:3,targetRpe:8,newBodyweight:80});
  assert.equal(v.system,100); assert.equal(v.totalMax,112.5); assert.equal(v.externalMax,37.5); assert.equal(v.targetExternal,20);
  assert.equal(estimate({external:100,bodyweight:0,reps:1,rpe:10,targetReps:5,targetRpe:10}).targetExternal,100*32/36);
});
test('poor extrapolations and nonsensical loads are refused', () => {
  const valid={external:25,bodyweight:75,reps:3,rpe:8,targetReps:5,targetRpe:8};
  for (const change of [{external:-5},{reps:0},{reps:1.5},{rpe:5},{rpe:11},{targetReps:11,targetRpe:7}])
    assert.throws(()=>estimate({...valid,...change}));
});
test('warm-ups stay below target and avoid duplicate sets for light loads', () => {
  assert.deepEqual(warmups(10,'belt').map(s=>s.load),[0,5,7.5]);
  assert.deepEqual(warmups(25,'bar',20),[{load:20,reps:5}]);
  assert.throws(()=>warmups(15,'bar',20));
});
test('plates use one belt stack or two equal sleeves and choose exact loads with nonstandard plates', () => {
  assert.deepEqual([...plates(32,'bar',20,[4,3]).stack],[[3,2]]);
  assert.equal(plates(16,'belt',0,[10,5]).loaded,15);
  assert.equal(plates(20,'bar',20,[1.25]).stack.size,0);
  assert.throws(()=>plates(0,'bar',20,[5]));
  assert.throws(()=>plates(5,'belt',0,[0]));
});
test('HQ backup preserves raw records and v7 fields without reading unrelated origin data into export', () => {
  const m=new Map([[legacyKeys.block1Records,'[{"id":"old"}]'],['strength-hq-broken','{raw'],['other-app','unrelated']]);
  const storage={length:m.size,key:i=>[...m.keys()][i],getItem:k=>m.get(k)};
  const result=backup(storage,base);
  assert.deepEqual(result.block1Records,[{id:'old'}]);
  assert.equal(result.raw['strength-hq-broken'],'{raw'); assert.ok(!('other-app' in result.raw));
  assert.deepEqual(result.program,base);
});
test('Barline schema 1 import preserves real sample gaps and corrections and ignores exported summaries', () => {
  const result=importRecord({...record, analysis:{reps:['invented']},hasVideo:true},'key');
  assert.equal(result.id,'key'); assert.equal(result.hasVideo,false);
  assert.deepEqual(result.samples,record.samples); assert.equal(result.settings.scale,null);
  assert.equal(result.date,''); assert.equal(result.analysis,undefined);
});
test('Barline import checks timestamps, movement type and accepted calibration before trusting velocity', () => {
  assert.throws(()=>importRecord({...record,movement:'dip'},'id'));
  assert.throws(()=>importRecord({...record,samples:[record.samples[1],record.samples[0]]},'id'));
  assert.throws(()=>importRecord({...record,schema:2},'id'));
  const r={...record, settings:{...record.settings,scale:999},calibration:{t:0,center:{x:10,y:15},radius:50,diameterMm:450}};
  assert.equal(importRecord(r,'id').settings.scale,.45);
  assert.equal(importRecord({...r,calibration:null},'id').settings.scale,null);
});

import { restoreProgram } from '../toolkit/restore.js';
test('both toolkit archives and older HQ program backups restore prescriptions only', () => {
  assert.deepEqual(restoreProgram({app:'Strength HQ',program:structuredClone(base)}),base);
  const p = restoreProgram({app:'Strength HQ',version:7,block1Records:[{id:'unchanged'}],block1Settings:{overrides:{'1|mon|dip-top':{weight:25}}}});
  assert.equal(session(p.blocks[0],1,'mon').rows[0].weight,'');
  assert.ok(!('block1Records' in p));
  assert.throws(()=>restoreProgram({app:'Strength HQ',program:{version:9}}));
  const invalid=structuredClone(base);
  invalid.blocks.push(newBlock('future','Future',two.start));
  assert.throws(()=>restoreProgram({app:'Strength HQ',program:invalid}));
});

test('Block 2 weekday volume, unchanged Saturday priorities and effort targets', () => {
  const prescriptions = day => session(two,3,day).rows;
  const total = (day, filter) => prescriptions(day).filter(filter).reduce((n,e)=>n+Number(e.sets),0);
  assert.equal(total('mon',e=>e.location !== 'home'),19);
  assert.equal(total('mon',e=>e.location === 'home'),2);
  assert.equal(total('tue',e=>!e.optional),22);
  assert.equal(total('thu',e=>e.location !== 'home'),17);
  assert.equal(total('thu',e=>e.location === 'home' && !e.optional),6);
  assert.equal(total('fri',e=>e.id!=='box-jump' && !e.optional),15);
  assert.equal(prescriptions('fri')[0].id,'box-jump');
  assert.equal(total('fri',e=>e.id==='box-jump'),3);
  assert.equal(prescriptions('mon').find(e=>e.id==='squat-top').reps,'3');
  assert.deepEqual(prescriptions('sat').map(e=>[e.id,e.optional]),[['dip',true],['pull',true],['bouldering',true]]);
  assert.ok(session(two,2,'fri').rows.some(e=>e.id==='bouldering' && e.optional));
  for (const w of [5,6,8]) {
    assert.equal(weekPlan(two,w).target,'7.5–9');
    assert.equal(weekPlan(two,w).recovery,'continue');
  }
});
test('alternate availability follows the chosen Saturday when the start date moves', () => {
  const b={...two,saturday:'alternate',saturdayAnchor:'2027-01-02'};
  assert.doesNotThrow(()=>validateSaturday(b));
  assert.throws(()=>validateSaturday({...b,saturdayAnchor:'2027-01-03'}));
  assert.equal(session(b,1,'sat').off,false);
  const moved={...b,start:'2027-01-04'};
  assert.equal(session(moved,1,'sat').off,true);
  assert.equal(session(moved,2,'sat').off,false);
});
test('independent day, muscle group and individual exercise adjustments', () => {
  const b=structuredClone(two);
  b.weeks[1]={recovery:'partial',deloadGroup:'legs',sessions:{thu:'skip'}};
  b.edits['1|mon|dip-back']={sets:2,weight:25};
  assert.equal(session(b,1,'mon').rows.find(e=>e.id==='squat-back').rpe,'≤6');
  assert.equal(session(b,1,'mon').rows.find(e=>e.id==='dip-back').weight,25);
  assert.equal(session(b,1,'mon').rows.find(e=>e.id==='dip-back').sets,2);
  assert.equal(session(b,1,'thu').rows.length,0);
  assert.equal(session(b,2,'thu').review,true);
  b.weeks[1]={recovery:'reduced'};
  assert.equal(session(b,1,'tue').rows.find(e=>e.id==='pull-back').sets,2);
  assert.equal(session(b,1,'tue').rows.find(e=>e.id==='pull-back').rpe,'7–8');
});
test('top-set recommendations follow reported effort and technique', () => {
  assert.match(topSetAdvice(3,7.5),/small weight increase/);
  assert.match(topSetAdvice(3,8),/small/);
  assert.match(topSetAdvice(3,8.5),/Repeat/);
  assert.match(topSetAdvice(3,9),/Reduce/);
  assert.match(topSetAdvice(2,9),/Reduce/);
  assert.match(topSetAdvice(3,9.5),/fatigue/);
  assert.match(topSetAdvice(3,8,true),/Stop/);
});
test('Block 2 logs save load, reps, effort and timed sets without changing historical keys', () => {
  const historical='[{"id":"prior","exercise":"Dip","weight":20}]';
  const map=new Map([[legacyKeys.block1Records,historical],['strength-hq-personal-records','{"dip":60}']]);
  const storage={get length(){return map.size;},key:i=>[...map.keys()][i],getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  recordBlockTwoSet(storage,'block2|2027-01-04|dip-top',{weight:'45',reps:'3',effort:'8.5'},'reps');
  recordBlockTwoSet(storage,'block2|2027-01-05|hang',{weight:'10',duration:'16',effort:'7'},'sec');
  assert.throws(()=>recordBlockTwoSet(storage,'block2|2027-01-05|hang',{reps:'3'},'sec'));
  assert.equal(blockTwoResults(storage,'block2|2027-01-04|dip-top')[0].effort,8.5);
  assert.equal(blockTwoResults(storage,'block2|2027-01-05|hang')[0].duration,16);
  assert.equal(map.get(legacyKeys.block1Records),historical);
  assert.equal(map.get('strength-hq-personal-records'),'{"dip":60}');
  assert.ok(backup(storage,base).raw['strength-hq-block2-performance-v1']);
});

test('full weekly volumes and exact exercise order follow the finalized template', () => {
  const {daily,muscles} = targetVolume();
  assert.deepEqual(daily,[['mon',19,2,0],['tue',22,0,0],['thu',17,6,0],['fri',15,0,3],['sat',5,0,0]]);
  assert.deepEqual(muscles.map(([,away,home])=>[away,home]),[
    [8,11],[11,13],[12,12],[6,6],[6,6],[6,6],[4,4],[6,6],[2,2],[4,4],[4,4],[4,4],[2,2],['2 optional','2 optional'],
    ['1–2 optional','1–2 optional'],[2,2],[2,2],['1–2 optional','1–2 optional'],[3,3],
  ]);
  const ids = day => session(two,3,day).rows.map(row=>row.id);
  assert.deepEqual(ids('mon'),['dip-top','dip-back','squat-top','squat-back','ohp','hamcurl','legext','triceps-overhead','lateral','wristext']);
  assert.deepEqual(ids('tue'),['pull-top','pull-triple','pull-back','row','hang','heavygrip','pinch','farmer','curl','rear','calves','wristcurl','abs']);
  assert.deepEqual(ids('thu'),['dip','pull','incline','row','lateral','pushdown','hammer','reversecurl','fingerflex','wristext','thumbwar','gripper']);
  assert.deepEqual(ids('fri'),['box-jump','squat','rdl','bulgarian','legext','calves','abs']);
  assert.deepEqual(ids('wed'),[]);
  assert.deepEqual(ids('sun'),[]);
});

test('introductory targets, alternatives and starting weights remain independently adjustable', () => {
  const block = structuredClone(two);
  const get = (week,day,id) => session(block,week,day).rows.find(row=>row.id===id);
  assert.equal(get(1,'fri','rdl').sets,2);
  assert.equal(get(3,'fri','rdl').sets,3);
  assert.equal(get(1,'mon','hamcurl').rpe,'7–8');
  assert.equal(get(3,'mon','hamcurl').rpe,'8–9');
  assert.equal(get(1,'thu','gripper').hidden,true);
  block.edits['2|thu|gripper']={hidden:false};
  block.edits['3|thu|incline']={variant:'fly'};
  block.edits['3|fri|abs']={variant:'l-sit'};
  block.startingWeights['thu|incline|fly']=12;
  assert.equal(get(2,'thu','gripper').hidden,false);
  assert.deepEqual([get(3,'thu','incline').name,get(3,'thu','incline').reps,get(3,'thu','incline').rpe,get(3,'thu','incline').weight],
    ['Low-to-high cable flyes','10–15','8–9',12]);
  assert.equal(get(4,'thu','incline').name,'Incline machine chest press');
  assert.equal(get(3,'fri','abs').unit,'sec');
  block.weeks[3]={introductory:true};
  assert.equal(get(3,'fri','rdl').sets,2);
});

test('set edits, bodyweight, notes and hand results preserve separate histories', () => {
  const data = new Map();
  const storage = {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const slot = 'block2|2027-01-07|pull';
  recordBlockTwoSet(storage,slot,{weight:25,reps:5,bodyweight:80,note:'Strict'},'reps','neutral-pull-up');
  recordBlockTwoSet(storage,'block2|2027-01-09|pull',{weight:30,reps:5},'reps','pronated-pull-up');
  recordBlockTwoSet(storage,slot,{weight:26,reps:5,bodyweight:80,note:'Strict'},'reps','neutral-pull-up',0);
  recordBlockTwoSet(storage,'block2|2027-01-05|one-arm-hang',{weight:0,duration:17,side:'left'},'sec','one-arm-hang');
  assert.equal(exerciseHistory(storage,'neutral-pull-up')[0].bodyweight,80);
  assert.equal(personalBest(exerciseHistory(storage,'neutral-pull-up'),5).weight,26);
  assert.equal(exerciseHistory(storage,'one-arm-hang')[0].side,'left');
  assert.equal(exerciseHistory(storage,'pronated-pull-up').length,1);
});

test('future blocks keep Saturday rotation and carry forward working loads pending confirmation', () => {
  const block = structuredClone(two);
  block.startingWeights['thu|incline|']=35;
  block.edits['2|mon|ohp']={weight:42.5};
  block.edits['4|mon|ohp']={weight:45};
  const next = nextBlock('future',block,3);
  assert.equal(next.name,'Block 3');
  assert.equal(next.saturdayAnchor,block.saturdayAnchor);
  assert.equal(next.startingWeights['mon|ohp|'],45);
  assert.equal(next.startingWeights['thu|incline|'],35);
  assert.equal(calendar([next],next.start),null);
});

test('two core sessions and optional crushing grip preserve Tuesday volume and shoulder edits', () => {
  const block = structuredClone(two);
  const get = (day,id) => session(block,1,day).rows.find(row=>row.id===id);
  assert.equal(get('tue','heavygrip').optional,true);
  assert.equal(get('tue','abs').sets,2);
  assert.equal(get('fri','abs').sets,2);
  assert.equal(get('tue','rear').variant,'face-pull');
  block.startingWeights['tue|rear|']=30;
  assert.equal(get('tue','rear').weight,30);
  assert.match(get('tue','rear').name,/pec deck/i);
  delete block.startingWeights['tue|rear|'];
  block.edits['1|tue|rear']={weight:15};
  assert.match(get('tue','rear').name,/pec deck/i);
  block.weeks[1]={recovery:'deload'};
  assert.equal(get('tue','abs').sets,1);
  assert.equal(progressionTarget(get('tue','abs')),null);
});

test('alternative exercises use separate loads, targets and identities', () => {
  const block = structuredClone(two);
  block.startingWeights['thu|pull|']=10;
  block.startingWeights['thu|pull|neutral-pulldown']=75;
  block.edits['1|thu|pull']={variant:'neutral-pulldown'};
  block.edits['1|fri|box-jump']={variant:'vertical-jump'};
  const pull = week => session(block,week,'thu').rows.find(row=>row.id==='pull');
  assert.equal(pull(1).weight,75);
  assert.equal(pull(1).reps,'8–12');
  assert.equal(pull(2).weight,10);
  assert.match(nextSession(pull(1),[12,12],8),/smallest available/);
  assert.equal(session(block,1,'fri').rows[0].name,'Countermovement jumps');
});

test('climbing focus is reversible and respects weekends away and skipped sessions', () => {
  const block = structuredClone(two);
  block.edits['1|sat|dip']={weight:15};
  const sat = () => session(block,1,'sat');
  const normal = sat().rows;
  block.weeks[1]={climb:'focus'};
  assert.deepEqual(sat().rows.map(e=>e.id),['paused-dip','bouldering']);
  assert.equal(sat().rows[0].weight,'');
  assert.equal(progressionTarget(sat().rows[0]),null);
  assert.equal(sat().rows[1].reps,'30–45 min');
  block.weeks[2]={climb:'focus'};
  assert.equal(session(block,2,'sat').off,true);
  assert.equal(session(block,2,'fri').climb,true);
  assert.equal(session(block,3,'sat').focus,false);
  block.weeks[1].sessions={sat:'skip'};
  assert.deepEqual(sat().rows,[]);
  delete block.weeks[1];
  assert.deepEqual(sat().rows,normal);
});

test('progression uses the exact exercise, set count and effort cap without writing results', () => {
  const get = (day,id) => session(two,1,day).rows.find(row=>row.id===id);
  const back = get('mon','dip-back');
  assert.match(nextSession(back,[5,5,5],8),/6 \/ 5 \/ 5/);
  assert.match(nextSession(back,[6,6,6],8),/1.25–2.5 kg/);
  assert.match(nextSession(back,[6,6,6],8.5),/lighter/);
  assert.match(nextSession(get('mon','squat-top'),[2],8),/lighter/);
  assert.match(nextSession(get('tue','pull-top'),[2],8),/Repeat/);
  assert.match(nextSession(get('tue','pull-top'),[3],8),/1–2.5 kg/);
  assert.match(nextSession(get('mon','squat-top'),[3],8),/2.5 kg/);
  assert.match(nextSession(get('tue','hang'),[15,13],8),/15 \/ 14 seconds/);
  assert.match(nextSession(get('tue','abs'),[12,12],7),/pause/);
  assert.equal(progressionTarget(get('fri','box-jump')),null);
  assert.throws(()=>nextSession(back,[5,5],8));
  assert.throws(()=>nextSession(back,[6,6,6],11));
});
