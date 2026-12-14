import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProgram, session, calendar, validateDates, plusDays, weekPlan, validateSaturday } from '../toolkit/program.js';
import { estimate, plates, warmups } from '../toolkit/calculations.js';
import { backup, legacyKeys } from '../toolkit/storage.js';
import { importRecord } from '../analysis/js/import.js';
import { topSetAdvice } from '../toolkit/block-two.js';
import { blockTwoResults, recordBlockTwoSet } from '../toolkit/block-two-log.js';
import { readFileSync } from 'node:fs';

const base = initialProgram();
const [one,two] = base.blocks;
const main = (block,w,d) => session(base,block,w,d).rows.filter(e => e.group === 'main');
const record = { schema:1, title:'Uploaded squat', width:602, height:800, duration:7.88, fps:25,
  ...JSON.parse(readFileSync(new URL('../analysis/media/sample-data.json',import.meta.url))) };

test('Block 1 uses the original week-specific prescriptions, optional slots and recovery week', () => {
  assert.deepEqual(main(one,5,'mon').map(e => [e.id,e.sets,e.reps]), [['dip-top','1','2–3'],['dip-back','3','5–6'],['squat-top','1','3'],['squat-back','3','6']]);
  assert.equal(main(one,6,'tue')[0].rpe,'6');
  assert.equal(session(base,one,1,'thu').rows.find(e=>e.id==='wristext').location,'home');
});
test('existing HQ preferences, private substitutions, custom accessories, zeros and hidden targets survive', () => {
  const legacy = { overrides:{'2|mon|dip-top':{name:'Ring dip',weight:0},'2|mon|hamcurl':{hidden:true}},
    extensionLocation:'gym',fingerCurlVariant:'barbell',custom:[{id:'me',day:'thu',group:'support',name:'Custom',sets:2,reps:'8',rpe:'7'}] };
  const old = JSON.stringify(legacy), p = initialProgram(legacy), b = p.blocks[0];
  const rows = session(p,b,2,'mon').rows;
  assert.equal(rows[0].name,'Ring dip'); assert.equal(rows[0].weight,0);
  assert.equal(rows.find(e=>e.id==='hamcurl').hidden,true);
  assert.equal(rows.find(e=>e.id==='wristext').location,'gym');
  assert.ok(session(p,b,2,'thu').rows.some(e=>e.name==='Custom'));
  assert.ok(session(p,b,2,'tue').rows.some(e=>e.name==='Barbell finger/wrist curls'));
  assert.equal(JSON.stringify(legacy),old);
});
test('Block 2 heavy structure, progression and unset weights', () => {
  assert.deepEqual(main(two,1,'mon').map(e=>e.sets),[1,3,1,2]);
  assert.deepEqual(main(two,1,'tue').map(e=>[e.sets,e.reps]),[[1,'2–3'],[1,'3'],[3,'5–6']]);
  assert.deepEqual([1,2,3,4,5].map(w=>main(two,w,'tue')[0].rpe),Array(5).fill('7.5–9'));
  for (const w of [1,2,3,4,5,6]) for (const d of ['mon','tue','thu','sat'])
    assert.ok(session(base,two,w,d).rows.every(e=>e.weight==='' && !/bench press/i.test(e.name)));
});
test('week boundaries, gaps and alternating weekends use calendar days across a year boundary', () => {
  assert.equal(calendar(base.blocks,'2026-11-15'),null);
  assert.equal(calendar(base.blocks,'2026-12-27').day,'sun');
  assert.equal(calendar(base.blocks,'2026-12-28'),null);
  const confirmed = {...two,confirmed:true};
  assert.equal(calendar([one,confirmed],'2026-12-28').block.id,'block2');
  assert.equal(calendar([one,confirmed],'2027-01-04').week,2);
  assert.ok(session(base,two,1,'sat').optional);
  assert.equal(session(base,two,2,'sat').rows.length,0);
  assert.ok(session(base,two,2,'fri').climb);
  for (const d of ['mon','tue','thu']) assert.deepEqual(main(two,1,d).map(e=>e.id),main(two,2,d).map(e=>e.id));
  assert.equal(plusDays('2027-03-08',7),'2027-03-15');
});
test('duration validation rejects overlap, invalid dates and unscheduled starts', () => {
  for (const change of [{duration:7},{duration:0},{start:'2026-11-17'},{start:'2026-02-31'}])
    assert.throws(()=>validateDates(base.blocks,{...one,...change}));
  assert.doesNotThrow(()=>validateDates(base.blocks,{...two,duration:12}));
});
test('full deload reduces volume and effort without mutating prescriptions', () => {
  const p = initialProgram(), b = p.blocks[1];
  b.edits['6|tue|pull-back'] = {weight:12.5};
  b.weeks[6] = {recovery:'deload'};
  const rows = session(p,b,6,'tue').rows;
  assert.equal(rows.find(e=>e.id==='pull-back').sets,2);
  assert.equal(rows.find(e=>e.id==='pull-back').weight,'');
  assert.equal(rows.find(e=>e.id==='heavygrip').rpe,'≤6');
  b.weeks[6] = {recovery:'assess',target:'8'};
  assert.equal(session(p,b,6,'tue').rows.find(e=>e.id==='pull-back').weight,12.5);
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
  assert.equal(session(p,p.blocks[0],1,'mon').rows[0].weight,25);
  assert.ok(!('block1Records' in p));
  assert.throws(()=>restoreProgram({app:'Strength HQ',program:{version:9}}));
  const invalid=structuredClone(base);
  invalid.blocks[1].start='2026-11-16';
  assert.throws(()=>restoreProgram({app:'Strength HQ',program:invalid}));
});

test('Block 2 weekday volume, unchanged Saturday priorities and effort targets', () => {
  const prescriptions = day => session(base,two,1,day).rows;
  const total = (day, filter) => prescriptions(day).filter(filter).reduce((n,e)=>n+Number(e.sets),0);
  assert.equal(total('mon',e=>e.location !== 'home'),21);
  assert.equal(total('mon',e=>e.location === 'home'),2);
  assert.equal(total('tue',e=>!e.optional),22);
  assert.equal(total('thu',e=>e.location !== 'home'),15);
  assert.equal(total('thu',e=>e.location === 'home' && !e.optional),6);
  assert.equal(total('fri',e=>e.id!=='box-jump' && !e.optional),13);
  assert.equal(prescriptions('fri')[0].id,'box-jump');
  assert.equal(total('fri',e=>e.id==='box-jump'),3);
  assert.equal(prescriptions('mon').find(e=>e.id==='squat-top').reps,'3');
  assert.deepEqual(prescriptions('sat').map(e=>[e.id,e.optional]),[['dip',true],['pull',true],['bouldering',true]]);
  assert.ok(session(base,two,2,'fri').rows.some(e=>e.id==='bouldering' && e.optional));
  for (const w of [5,6,8]) {
    assert.equal(weekPlan(two,w).target,'7.5–9');
    assert.equal(weekPlan(two,w).recovery,'continue');
  }
});
test('alternate availability follows the chosen Saturday when the start date moves', () => {
  const b={...two,saturday:'alternate',saturdayAnchor:'2027-01-02'};
  assert.doesNotThrow(()=>validateSaturday(b));
  assert.throws(()=>validateSaturday({...b,saturdayAnchor:'2027-01-03'}));
  assert.equal(session(base,b,1,'sat').off,false);
  const moved={...b,start:'2027-01-04'};
  assert.equal(session(base,moved,1,'sat').off,true);
  assert.equal(session(base,moved,2,'sat').off,false);
});
test('independent day, muscle group and individual exercise adjustments', () => {
  const b=structuredClone(two);
  b.weeks[1]={recovery:'partial',deloadGroup:'legs',sessions:{thu:'skip'}};
  b.edits['1|mon|dip-back']={sets:2,weight:25};
  assert.equal(session(base,b,1,'mon').rows.find(e=>e.id==='squat-back').rpe,'≤6');
  assert.equal(session(base,b,1,'mon').rows.find(e=>e.id==='dip-back').weight,25);
  assert.equal(session(base,b,1,'mon').rows.find(e=>e.id==='dip-back').sets,2);
  assert.equal(session(base,b,1,'thu').rows.length,0);
  assert.equal(session(base,b,2,'thu').review,true);
  b.weeks[1]={recovery:'reduced'};
  assert.equal(session(base,b,1,'tue').rows.find(e=>e.id==='pull-back').sets,2);
  assert.equal(session(base,b,1,'tue').rows.find(e=>e.id==='pull-back').rpe,'7–8');
});
test('top-set recommendations follow reported effort and technique', () => {
  assert.match(topSetAdvice(3,7.5),/Increase/);
  assert.match(topSetAdvice(3,8),/small/);
  assert.match(topSetAdvice(3,8.5),/cautiously/);
  assert.match(topSetAdvice(3,9),/repeat/);
  assert.match(topSetAdvice(2,9),/reduce slightly/);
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
