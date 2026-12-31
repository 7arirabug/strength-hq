import test from 'node:test';
import assert from 'node:assert/strict';
import {session,offset,startC,fresh,planFor,recommend,saveResult,target,loadType,stepFor} from '../training/engine.js';
import {artwork} from '../training/art.js';
import {mapView} from '../training/map.js';

const day=n=>offset(startC,n);
const get=(n,s=fresh())=>session(day(n),s);
const row=(n,id,s)=>get(n,s).rows.find(r=>r.id===id);
const ids=(n,s)=>get(n,s).rows.map(r=>r.id);
const rec=(values,rpe,weight)=>({values,rpe,weight});

test('Calendar changes split on Monday only, with matching artwork and a climbing-only Saturday',()=>{
  assert.equal(get(-7).title,'Push + squat');
  assert.equal(get(-2).away,true);
  const week=Array.from({length:7},(_,i)=>get(i));
  assert.deepEqual(week.map(s=>s.title),['Upper A','Lower A','Rest day','Upper B','Lower B','Bouldering','Rest day']);
  assert.deepEqual(week.map(s=>artwork(s).scene),['push','legs','rest','pull','legs','climb','rest']);
  assert.deepEqual(ids(5),['bouldering']);
  assert.equal(row(5,'bouldering').reps,'45–75 min');
  assert.equal(get(12).away,true);
  assert.deepEqual(ids(12),[]);
  assert.deepEqual(ids(0),['dip-top','dip-back','pull','push-press','row','ohp','pec-deck','curl-negative','curl','lateral','triceps-overhead','farmer','wristcurl','wristext','thumbwar']);
  assert.deepEqual(ids(3),['pull-top','pull-back','dip','row','incline','pec-deck','pulldown','lateral','curl','triceps-overhead','reversecurl','wristcurl','wristext','thumbwar']);
  assert.deepEqual(ids(15),['box-jump','squat-top','squat-back','teardrop','hamcurl','legext','adductor','calves','tib','rear','abs']);
  assert.deepEqual(ids(4),['box-jump','squat','rdl','bulgarian','hamcurl','legext','calves','tib','abs']);
  for(const n of [0,3]){
    assert.deepEqual(get(n).rows.filter(r=>r.location==='home').map(r=>[r.id,r.sets,r.reps]),[
      ['wristcurl',2,'12–20'],['wristext',2,'15–25'],['thumbwar',2,'10–15 per hand']]);
  }
  assert.equal(row(0,'farmer').unit,'sec');
  assert.equal(row(3,'pull-top').variant,'neutral');
  assert.equal(row(3,'row').subtitle,'Wider overhand grip');
  assert.equal(row(0,'row').subtitle,'Neutral grip');
  assert.match(mapView('time'),/Monday carries/);
  assert.doesNotMatch(mapView('time'),/Friday carries|Tuesday carries/);
});

test('Full weekly volume, targets and gradual leg introduction',()=>{
  const rows=[14,15,17,18].flatMap(n=>get(n).rows);
  const count=(...names)=>rows.reduce((v,r)=>v+(names.includes(r.id)?r.sets:0),0);
  assert.equal(count('squat-top','squat-back','squat','teardrop','bulgarian','legext'),15);
  assert.equal(count('rdl','hamcurl'),8);
  assert.equal(count('calves'),8);
  assert.equal(count('tib'),4);
  assert.equal(count('pull','pull-top','pull-back','row','pulldown'),13);
  assert.equal(count('triceps-overhead'),4);
  assert.equal(count('lateral'),6);
  assert.equal(count('abs'),4);
  for(const r of rows){
    if(r.group==='warmup')assert.equal(target(r),null);
    else assert.ok(target(r),r.key);
  }
  assert.equal(row(8,'adductor'),undefined);
  assert.equal(row(15,'adductor').optional,true);
  assert.equal(row(4,'box-jump').name,'Countermovement jumps');
  assert.equal(row(1,'teardrop').sets,1);
  assert.equal(row(8,'teardrop').sets,2);
  assert.equal(row(4,'squat').reps,'5–7');
  assert.equal(row(1,'calves').reps,'8–12');
  assert.equal(row(4,'calves').reps,'10–15');
  assert.equal(row(4,'bulgarian').sets,3);
  assert.equal(row(1,'rear').rpe,'8');
});

test('Band assistance decreases for squats while band resistance increases for tib raises',()=>{
  const s=fresh(),intro=row(1,'teardrop'),regular=row(8,'teardrop'),tib=row(1,'tib');
  assert.equal(loadType(tib),'body');
  assert.equal(loadType(regular),'body');
  assert.equal(saveResult(s,intro,day(1),rec([15],7,null)).action,'Check comfort');
  assert.deepEqual(planFor(regular,day(8),s).next.values,[15,15]);
  assert.match(recommend(regular,rec([25,25],8)).text,/less assistance/);
  assert.match(recommend(regular,rec([15,12],9)).text,/more band assistance/);
  assert.match(recommend(tib,rec([25,25],8)).text,/stronger band/);
  assert.match(recommend(tib,rec([10,14],8)).text,/lighter band/);
  s.choices[regular.choiceKey]='intro';
  assert.equal(row(8,'teardrop',s).sets,1);
  assert.equal(row(15,'teardrop',s).sets,2);
});

test('Travel and rest choices affect only that week, including optional Monday climbing',()=>{
  const s=fresh();
  const monday=ids(0),thursday=ids(3);
  s.weekends[day(5)]='away';
  assert.deepEqual(ids(0,s),monday);
  assert.deepEqual(ids(3,s),thursday);
  assert.ok(get(0,s).canClimb);
  assert.ok(row(0,'farmer',s));
  s.choices['mon|climb|'+day(0)]=true;
  assert.deepEqual(ids(0,s),[...monday.filter(id=>!['farmer','wristcurl'].includes(id)),'bouldering']);
  assert.equal(row(0,'pull',s).rpe,'7');
  assert.equal(row(0,'bouldering',s).reps,'45–60 min');
  assert.ok(row(7,'farmer',s));
  assert.equal(row(3,'incline',s).sets,3);
  assert.equal(row(3,'curl',s).sets,2);
  assert.doesNotMatch(get(3,s).cue,/hammer/i);
  s.choices[row(3,'wristcurl',s).choiceKey]='fingerflex';
  assert.equal(row(3,'wristcurl',s).variant,'fingerflex');
  for(const mode of ['rest','climb']){
    s.weekends[day(5)]=mode;
    assert.equal(get(0,s).canClimb,false);
    assert.ok(row(0,'farmer',s));
    assert.equal(row(3,'incline',s).sets,2);
    assert.equal(row(3,'wristcurl',s).name,'Wrist curls');
    assert.equal(ids(5,s).length,mode==='rest'?0:1);
  }
});

test('Moved lifts use only compatible results and preserve earlier history',()=>{
  const s=fresh();
  saveResult(s,row(-7,'squat-top'),day(-7),rec([3],8,92.5));
  saveResult(s,row(-6,'pull-top'),day(-6),rec([3],8,23));
  saveResult(s,row(-4,'pulldown'),day(-4),{...rec([12,12],8,75),step:5});
  saveResult(s,row(-4,'pull'),day(-4),rec([8,8],8,11));
  const before=JSON.stringify(s);
  for(const [n,id,expected] of [[1,'squat-top',95],[3,'pull-top',24],[3,'pulldown',80],[0,'pull',11]]){
    assert.equal(planFor(row(n,id,s),day(n),s).weight,expected);
  }
  assert.equal(JSON.stringify(s),before);
  s.choices['thu|pulldown']='pullover';
  assert.equal(planFor(row(3,'pulldown',s),day(3),s).last,undefined);
  const another=fresh();
  another.results['tue|pull-top|']={[day(-6)]:rec([3],8,33)};
  assert.equal(planFor(row(3,'pull-top'),day(3),another).weight,20);
  assert.equal(stepFor(row(3,'pull-top')),1);
  assert.equal(stepFor(row(1,'squat-top')),2.5);
  assert.equal(stepFor(row(0,'dip-top')),1.25);
});

test('Optional sets and light days cannot cause unearned load increases',()=>{
  const s=fresh();
  saveResult(s,row(3,'incline'),day(3),{...rec([12,12],8,50),step:5});
  const longer=planFor(row(10,'incline'),day(10),s);
  assert.equal(longer.weight,50);
  assert.deepEqual(longer.next.values,[12,12,8]);
  saveResult(s,row(10,'incline'),day(10),{...rec([12,12,7],9,50),step:5});
  assert.equal(planFor(row(17,'incline'),day(17),s).weight,45);
  for(const n of [7,8,10,11,15]){
    s.light[day(n)]=true;
    const reduced=get(n,s);
    assert.ok(reduced.rows.every(r=>r.rpe==='≤6'&&!target(r)));
    assert.ok(!reduced.rows.some(r=>r.optional||['farmer','adductor','teardrop','push-press','box-jump','bouldering'].includes(r.id)));
  }
  assert.equal(row(10,'curl',s).sets,1);
  assert.equal(row(10,'incline',s).sets,1);
  s.light[day(10)]=false;
  assert.equal(planFor(row(10,'incline',s),day(10),s).current.weight,50);
});

test('Optional pec deck and controlled negatives have independent loads and skip light days',()=>{
  const s=fresh(),pec=row(0,'pec-deck');
  assert.deepEqual([pec.optional,pec.sets,pec.reps,pec.rpe],[true,2,'10–15','8']);
  const neg=row(0,'curl-negative'),strict=row(0,'curl');
  assert.deepEqual([neg.sets,neg.reps,neg.seed,loadType(neg)],[1,'4–5',25,'load']);
  assert.deepEqual([strict.sets,strict.reps,strict.seed],[2,'6–10',20]);
  assert.match(neg.note,/3–5 seconds/);
  const result=saveResult(s,neg,day(0),{...rec([5],8,25),step:2});
  assert.equal(result.action,'Check control');
  assert.equal(planFor(neg,day(7),s).weight,25);
  assert.equal(planFor(strict,day(7),s).weight,20);
  assert.equal(recommend(neg,rec([3],8,25)).action,'Ease off');
  assert.deepEqual(recommend(neg,rec([4],8,25)).values,[5]);
  s.light[day(0)]=true;
  assert.ok(!row(0,'curl-negative',s));
  assert.equal(row(0,'curl',s).sets,1);
  assert.ok(!row(0,'pec-deck',s));
  assert.ok(!row(-7,'pec-deck')&&!row(-4,'hammer-negative'));
});

test('Monday starts with three pull sets and lets a tired lifter reduce only that session',()=>{
  const s=fresh();
  for(const n of [0,7,14,21]){
    const pull=row(n,'pull',s);
    assert.deepEqual([pull.sets,pull.bonus,pull.reps,pull.rpe],[3,true,'5–8','7–8']);
  }
  assert.equal(row(0,'pull',s).seed,10);
  s.choices['mon|pull|sets|'+day(7)]=2;
  const two=row(7,'pull',s);
  assert.equal(two.sets,2);
  saveResult(s,two,day(7),rec([8,8],8,10));
  const three=row(14,'pull',s);
  assert.deepEqual([three.sets,three.reps,three.rpe],[3,'5–8','7–8']);
  const next=planFor(three,day(14),s);
  assert.equal(next.weight,10);
  assert.deepEqual(next.next.values,[8,8,5]);
  saveResult(s,three,day(14),rec([8,8,4],8,10));
  s.choices['mon|pull|sets|'+day(21)]=2;
  assert.equal(row(21,'pull',s).sets,2);
  assert.equal(planFor(row(21,'pull',s),day(21),s).weight,9);
  s.weekends[day(19)]='away';
  s.choices['mon|climb|'+day(14)]=true;
  assert.equal(row(14,'pull',s).sets,3); // Reopen a logged result in full.
  delete s.results[three.key];
  assert.equal(row(14,'pull',s).sets,2);
  assert.equal(row(14,'pull',s).bonus,false);
  s.light[day(14)]=true;
  assert.equal(row(14,'pull',s).sets,1);
  assert.equal(row(14,'pull',s).bonus,false);
});

test('Optional seated calf work begins on the third Friday with a separate log',()=>{
  const s=fresh();
  for(const n of [4,11,15,22])assert.ok(!row(n,'seated-calves',s));
  for(const n of [18,25]){
    const seated=row(n,'seated-calves',s);
    assert.deepEqual([seated.optional,seated.sets,seated.reps,seated.rpe],[true,2,'12–15','8']);
    assert.deepEqual(ids(n,s).slice(-4),['calves','seated-calves','tib','abs']);
  }
  saveResult(s,row(18,'seated-calves',s),day(18),rec([13,12],8,30));
  assert.equal(planFor(row(25,'seated-calves',s),day(25),s).weight,30);
  assert.equal(planFor(row(25,'calves',s),day(25),s).last,undefined);
  s.light[day(25)]=true;
  assert.ok(!row(25,'seated-calves',s));
});

test('Thursday pec deck follows incline press and tracks its own load',()=>{
  const s=fresh(),mon=row(0,'pec-deck'),thu=row(3,'pec-deck');
  for(const n of [3,10]){
    const pec=row(n,'pec-deck',s);
    assert.equal(ids(n,s)[ids(n,s).indexOf('incline')+1],'pec-deck');
    assert.deepEqual([pec.sets,pec.reps,pec.rpe],[2,'10–15','8–9']);
    assert.ok(!pec.optional);
    assert.match(pec.note,/90–120 seconds/);
  }
  saveResult(s,mon,day(0),rec([12,12],8,35));
  assert.equal(planFor(thu,day(3),s).last,undefined);
  saveResult(s,thu,day(3),rec([13,12],9,40));
  assert.equal(planFor(row(7,'pec-deck'),day(7),s).last.weight,35);
  assert.equal(planFor(row(10,'pec-deck'),day(10),s).last.weight,40);
  assert.ok(!row(-4,'pec-deck'));
});

test('Thursday strict EZ-bar curls track added plates independently from Monday and former dumbbell work',()=>{
  const s=fresh();
  s.results['thu|hammer|']={[day(3)]:rec([12,10],8,10)};
  s.results['thu|hammer-negative|']={[day(3)]:rec([4],7,12)};
  s.choices['thu|hammer|sets|'+day(10)]=3;
  saveResult(s,row(0,'curl'),day(0),rec([9,8],8,17.5));
  const before=structuredClone(s);
  for(const n of [3,10,17]){
    const curl=row(n,'curl',s);
    assert.deepEqual([curl.name,curl.sets,curl.reps,curl.rpe],['Strict EZ-bar curls',2,'8–12','8–9']);
    assert.equal(curl.subtitle,'Added plates');
    assert.equal(loadType(curl),'load');
    assert.ok(!curl.bonus);
    assert.ok(!get(n,s).rows.some(r=>r.negative||/hammer/i.test(r.name)));
    assert.equal(planFor(curl,day(n),s).weight,null);
  }
  assert.deepEqual(s,before);
  saveResult(s,row(10,'curl',s),day(10),rec([10,9],8,15));
  assert.equal(planFor(row(17,'curl',s),day(17),s).weight,15);
  assert.equal(planFor(row(14,'curl',s),day(14),s).last.weight,17.5);
  assert.deepEqual(s.results['thu|hammer|'],before.results['thu|hammer|']);
  assert.deepEqual(s.results['thu|hammer-negative|'],before.results['thu|hammer-negative|']);
});
