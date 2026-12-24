import test from 'node:test';
import assert from 'node:assert/strict';
import {artwork} from '../training/art.js';
import {readFileSync} from 'node:fs';
import {fresh,session,monday,weekday,offset,legacyPlan,weekend,planFor,saveResult,recommend,target,loadType,stepFor} from '../training/engine.js';
import {mapView} from '../training/map.js';
const mon='2026-12-21',tue='2026-12-22',thu='2026-12-24',sat='2026-12-26';
const row=(date,id,s=fresh(),legacy)=>session(date,s,legacy).rows.find(r=>r.id===id);
const record=(values,rpe,weight,step)=>({values,rpe,weight,step});

test('Monday adds explosive triples directly after strict presses with independent targets',()=>{
  const s=fresh(),date='2026-12-28',next=offset(date,7);
  const rows=session(date,s).rows;
  const strict=rows.find(r=>r.id==='ohp'),push=rows[rows.indexOf(strict)+1];
  assert.deepEqual([strict.sets,strict.reps,strict.rpe],[2,'6–8','7–8']);
  assert.equal(push.id,'push-press');
  assert.equal(push.key,'mon|push-press|');
  assert.equal(push.rpe,'6–7');
  assert.deepEqual(target(push),{sets:2,min:3,max:3,cap:7,top:false});
  assert.equal(loadType(push),'load');
  assert.equal(push.seed,40);
  assert.equal(stepFor(push),2.5);
  saveResult(s,strict,date,record([7,6],8,42.5));
  assert.equal(planFor(push,next,s).weight,40);
  saveResult(s,push,date,record([3,3],7,40));
  assert.equal(planFor(push,next,s).weight,42.5);
  assert.equal(planFor(strict,next,s).last.weight,42.5);
  assert.equal(recommend(push,record([3,2],7,40)).weight,37.5);
  assert.equal(recommend(push,record([3,3],8,40)).action,'Ease off');
  for(let i=1;i<7;i++)assert.equal(row(offset(date,i),'push-press',s),undefined);
  s.light[next]=true;
  assert.equal(row(next,'push-press',s),undefined);
  assert.equal(row(next,'ohp',s).sets,1);
  s.light[next]=false;
  assert.equal(planFor(row(next,'push-press',s),next,s).weight,42.5);
});

test('one continuous prescription across years, with no scheduled RPE ramp or expiry',()=>{
  const s=fresh();
  for(let week=0;week<120;week++){
    const d=offset(mon,week*7);
    assert.equal(weekday(d),0);
    assert.equal(monday(offset(d,6)),d);
    assert.equal(row(d,'dip-top',s).rpe,'8–8.5');
    assert.equal(row(offset(d,1),'pull-top',s).rpe,'8–8.5');
    assert.equal(row(offset(d,4),'rdl',s).sets,2);
    assert.deepEqual([2,6].map(i=>session(offset(d,i),s).rows.length),[0,0]);
    assert.equal(weekend(d,s),week%2?'climb':'away');
    assert.equal(Boolean(row(offset(d,4),'bouldering',s)),week%2===0);
  }
});
test('Saturday override only affects that weekend and the Friday climbing option',()=>{
  const s=fresh();
  assert.equal(session(sat,s).rows.length,0);
  s.weekends[sat]='climb';
  assert.deepEqual(session(sat,s).rows.map(r=>r.id),['paused-dip','bouldering']);
  assert.ok(!row(offset(sat,-1),'bouldering',s));
  assert.equal(weekend(offset(sat,7),s),'climb');
  assert.equal(weekend(offset(sat,14),s),'away');
  s.weekends[sat]='volume';
  assert.equal(row(sat,'pull',s).sets,2);
});
test('a result advances only that exercise, day and set type and never compounds across missed workouts',()=>{
  const s=fresh(),dip=row(mon,'dip-top'),before=JSON.stringify(s);
  const actual=record([3],8,35);
  assert.equal(recommend(dip,actual).weight,36.25);
  assert.equal(JSON.stringify(s),before);
  saveResult(s,dip,mon,actual);
  assert.equal(planFor(dip,mon,s).weight,null);
  assert.equal(planFor(dip,offset(mon,70),s).weight,36.25);
  for(const [date,id] of [[mon,'dip-back'],[mon,'squat-top'],[thu,'dip'],[tue,'pull-top']]){
    assert.equal(planFor(row(date,id),offset(date,7),s).weight,null);
  }
  saveResult(s,dip,mon,record([3],8.5,35));
  assert.equal(planFor(dip,offset(mon,7),s).weight,35);
  saveResult(s,dip,offset(mon,14),record([3],8,35,2.5));
  assert.equal(planFor(dip,offset(mon,7),s).weight,35);
  assert.equal(planFor(dip,offset(mon,21),s).weight,37.5);
});
test('effort ceilings, minimums and independent load steps work for main lifts',()=>{
  const pull=row(tue,'pull-top'),squat=row(mon,'squat-top');
  assert.equal(recommend(pull,record([2],8,25)).action,'Repeat');
  assert.equal(recommend(pull,record([3],8,25)).weight,26);
  assert.equal(recommend(squat,record([2],8,90)).weight,87.5);
  assert.equal(recommend(squat,record([3],8,90)).weight,92.5);
  assert.equal(recommend(squat,record([3],8.5,90)).weight,90);
  assert.equal(recommend(squat,record([3],9,90)).weight,87.5);
  assert.equal(recommend(pull,record([1],9,0)).weight,0);
  for(const bad of [record([1,2],8),record([2.5],8),record([1],11),record([3],8,-4),record([3],8,10,-1)]){
    assert.throws(()=>recommend(pull,bad));
  }
});
test('double progression, time, bodyweight, plate sizes and alternatives',()=>{
  const dip=row(mon,'dip-back'),s=fresh();
  assert.deepEqual(recommend(dip,record([5,5,5],8,25)).values,[6,5,5]);
  assert.deepEqual(recommend(dip,record([6,5,6],8,25)).values,[6,6,6]);
  assert.equal(recommend(dip,record([6,6,6],8,25)).weight,26.25);
  assert.equal(recommend(dip,record([6,6,6],9,25)).weight,23.75);
  assert.deepEqual(recommend(row(tue,'farmer'),record([25,22],8)).values,[25,23]);
  assert.match(recommend(row(tue,'abs'),record([12,12],7)).text,/Pause/);
  const pull=row(thu,'pull');
  saveResult(s,pull,thu,record([7,6],8,10));
  s.choices['thu|pull']='neutral-pulldown';
  const stack=row(thu,'pulldown',s);
  assert.equal(planFor(stack,offset(thu,7),s).weight,null);
  assert.equal(recommend(stack,record([12,12],8,60,5)).weight,65);
  assert.equal(recommend(stack,record([12,12],8,60)).weight,null);
  assert.equal(target(row(offset(thu,1),'box-jump')),null);
});
test('light days reduce work without modifying saved progression',()=>{
  const s=fresh();
  saveResult(s,row(mon,'dip-back'),mon,record([6,6,6],8,25));
  s.light[offset(mon,7)]=true;
  const reduced=row(offset(mon,7),'dip-back',s);
  assert.equal(reduced.sets,2);
  assert.equal(reduced.rpe,'≤6');
  assert.deepEqual(planFor(reduced,offset(mon,7),s),{});
  assert.equal(planFor(row(mon,'dip-back'),offset(mon,14),s).weight,26.25);
});
test('preserves local starting weights and selected alternatives without moving old settings into the plan',()=>{
  const s=fresh();
  const p={blocks:[{id:'block1'},{id:'block2',start:'2026-12-28',confirmed:false,saturdayAnchor:'2027-01-02',
    startingWeights:{'tue|rear|':20,'mon|dip-top|':30,'thu|pull|neutral-pulldown':70},
    edits:{'1|thu|pull':{variant:'neutral-pulldown'},'1|mon|dip-top':{weight:'32.5',rpe:'9.5'}}}]};
  const before=JSON.stringify(p),legacy=legacyPlan(p,mon);
  assert.equal(row(thu,'pull',s,legacy).seed,null);
  assert.equal(row(thu,'pulldown',s,legacy).seed,70);
  assert.equal(row(mon,'dip-top',s,legacy).seed,32.5);
  assert.equal(row(mon,'dip-top',s,legacy).rpe,'8–8.5');
  assert.equal(row(tue,'rear',s,legacy).seed,20);
  assert.equal(row(tue,'rear',s,legacy).name,'Reverse pec deck');
  assert.equal(JSON.stringify(p),before);
});
test('Over 9000 shell and all progression branches',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/block settings|analyzer-page|block schedule|analysis\/js/i);
  assert.match(html,/<title>Over 9000<\/title>/);
  for(const type of ['top','reps','time'])assert.equal(mapView(type).split('<li>').length,4);
});

test('each workout uses its own bundled cover and rest days share the recovery illustration',()=>{
  const state=fresh();
  state.weekends[sat]='volume';
  const scenes=['push','pull','rest','upper','legs','climb','rest'];
  for(const [i,name] of scenes.entries()){
    const art=artwork(session(offset(mon,i),state));
    assert.equal(art.scene,name);
    assert.ok(art.alt.startsWith('Vegeta'));
    const bytes=readFileSync(new URL('../'+art.src,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length<120000);
  }
  state.weekends[sat]='climb';
  assert.equal(artwork(session(sat,state)).scene,'climb');
  state.weekends[sat]='away';
  assert.equal(artwork(session(sat,state)).scene,'rest');
});
test('app icons and touch icon are present at their declared sizes',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
  assert.equal(manifest.name,'Over 9000');
  for(const entry of [...manifest.icons,...[64,180].map(n=>({src:'training/art/icon-'+n+'.png',sizes:n+'x'+n}))]){
    const bytes=readFileSync(new URL('../'+entry.src,import.meta.url));
    assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),entry.sizes);
  }
});

test('both Friday isolations have independent targets and weekly leg volume is 12 quad and 7 hamstring sets',()=>{
  const s=fresh(),fri=offset(mon,4);
  const legs=session(fri,s).rows.filter(r=>!r.optional);
  assert.deepEqual(legs.map(r=>r.id),['box-jump','squat','rdl','bulgarian','hamcurl','legext','calves','abs']);
  assert.deepEqual(legs.slice(4,6).map(r=>[r.sets,r.reps,r.rpe]),[[2,'10–15','8–9'],[2,'10–15','8']]);
  const count=ids=>[...session(mon,s).rows,...legs].reduce((n,r)=>n+(ids.includes(r.id)?r.sets:0),0);
  assert.equal(count(['squat-top','squat-back','squat','bulgarian','legext']),12);
  assert.equal(count(['rdl','hamcurl']),7);
  saveResult(s,row(mon,'hamcurl'),mon,record([15,15,15],8,35,5));
  assert.equal(planFor(row(fri,'hamcurl'),fri,s).weight,null);
  saveResult(s,row(fri,'hamcurl'),fri,record([15,15],9,40,5));
  assert.equal(planFor(row(fri,'legext'),offset(fri,7),s).weight,null);
  assert.equal(planFor(row(fri,'hamcurl'),offset(fri,7),s).weight,45);
  s.light[fri]=true;
  assert.equal(row(fri,'hamcurl',s).sets,1);
  assert.equal(row(fri,'legext',s).rpe,'≤6');
  assert.equal(row(fri,'box-jump',s),undefined);
});
test('four heavy-day pull sets, alternating grip, and a carry replaces hangs',()=>{
  const s=fresh();
  for(let week=0;week<6;week++){
    const t=offset(tue,7*week),h=offset(thu,7*week);
    const rows=session(t,s).rows;
    assert.deepEqual(rows.slice(0,2).map(r=>[r.sets,r.reps]),[[1,'2–3'],[3,'4–6']]);
    assert.ok(!rows.some(r=>['heavygrip','hang'].includes(r.id)));
    assert.equal(Boolean(row(t,'pinch')),week%2===0);
    assert.equal(Boolean(row(h,'thumbwar')),week%2===1);
    assert.equal(row(h,'fingerflex').optional,true);
    if(week%2===0)assert.ok(rows.findIndex(r=>r.id==='curl')<rows.findIndex(r=>r.id==='pinch'));
  }
  s.weekends[sat]='climb';
  assert.ok(row(tue,'pinch',s));
  s.choices['tue|hang']='one-arm-hang';
  const carry=row(tue,'farmer',s);
  assert.equal(carry.key,'tue|farmer|');
  assert.equal(loadType(carry),'hand');
  assert.deepEqual(target(carry),{min:20,max:30,sets:2,cap:8,top:false});
  assert.equal(carry.seed,40);
  assert.equal(carry.optional,false);
  assert.equal(carry.unit,'sec');
  assert.equal(recommend(carry,record([30,30],8,40,2)).weight,42);
  assert.equal(recommend(carry,record([30,29],8,40,2)).weight,40);
  assert.equal(recommend(carry,record([30,30],9,40,2)).weight,38);
  s.light[tue]=true;
  assert.equal(row(tue,'farmer',s).sets,1);
  assert.equal(target(row(tue,'farmer',s)),null);
});
test('Friday carries require an explicit choice after four Tuesdays and exclude climbing',()=>{
  const s=fresh(),fri='2027-01-22',sat=offset(fri,1);
  for(let n=1;n<=4;n++){
    const d=offset(fri,-7*n);
    s.choices['fri|finish|'+d]='carry';
    assert.equal(session(d,s).canChooseFinish,false);
    assert.ok(!row(d,'farmer',s));
  }
  assert.equal(session(fri,s).canChooseFinish,true);
  assert.ok(row(fri,'bouldering',s));
  assert.ok(!row(fri,'farmer',s));
  s.choices['fri|finish|'+fri]='carry';
  const carry=row(fri,'farmer',s);
  assert.equal(session(fri,s).rows.at(-1).id,'farmer');
  assert.equal(carry.key,'fri|farmer|');
  assert.equal(carry.seed,32);
  assert.equal(carry.optional,true);
  assert.equal(carry.rpe,'7–8');
  assert.equal(loadType(carry),'hand');
  assert.ok(!row(fri,'bouldering',s));
  assert.ok(!row(offset(fri,14),'farmer',s));
  saveResult(s,carry,fri,record([30,30],8,32,2));
  assert.equal(planFor(row(offset(fri,4),'farmer',s),offset(fri,4),s).weight,40);
  assert.equal(planFor(carry,offset(fri,14),s).weight,34);
  s.weekends[sat]='climb';
  assert.equal(session(fri,s).canChooseFinish,false);
  assert.ok(!row(fri,'farmer',s));
  s.weekends[sat]='volume';
  assert.ok(row(fri,'farmer',s));
  s.light[fri]=true;
  assert.ok(!row(fri,'farmer',s));
  s.light[fri]=false;
  for(const finish of ['rest','climb']){
    s.choices['fri|finish|'+fri]=finish;
    assert.ok(!row(fri,'farmer',s));
    assert.equal(Boolean(row(fri,'bouldering',s)),finish==='climb');
  }
});
test('old single carries and hangs remain editable without leaking into two-set targets',()=>{
  for(const key of ['tue|hang|','tue|hang|one-arm-hang','tue|farmer|']){
    const s=fresh(),next=offset(tue,7),single=key==='tue|farmer|';
    s.results[key]={[tue]:single?record([30],8,36,2):record([17,15],8,60)};
    const old=row(tue,single?'farmer':'hang',s);
    assert.equal(old.key,key);
    assert.equal(old.sets,single?1:2);
    assert.ok(planFor(old,tue,s).current);
    assert.equal(row(next,'hang',s),undefined);
    const plan=planFor(row(next,'farmer',s),next,s);
    assert.equal(plan.weight,single?36:40);
    assert.equal(plan.next,null);
  }
});
test('normal sessions cover 14 back sets with supported rows and distinct machine progressions',()=>{
  const s=fresh();
  s.choices['thu|pull']='neutral-pulldown';
  s.choices['thu|row']='cable-row';
  const back=[tue,thu].flatMap(d=>session(d,s).rows.filter(r=>r.id.startsWith('pull')||r.id==='row'));
  assert.deepEqual(back.map(r=>[r.id,r.sets,r.reps]),[
    ['pull-top',1,'2–3'],['pull-back',3,'4–6'],['row',2,'8–12'],['pullover',2,'12–15'],
    ['pull',2,'5–8'],['row',2,'10–12'],['pulldown',2,'8–12']
  ]);
  assert.equal(back.reduce((n,r)=>n+r.sets,0),14);
  assert.deepEqual(back.filter(r=>r.id==='row').map(r=>[r.name,r.subtitle]),
    [['Chest-supported rows','Neutral grip'],['Chest-supported rows','Wider grip']]);
  for(const r of back.filter(r=>r.group==='main')){
    assert.match(r.name,/Neutral-grip/);
    assert.equal(loadType(r),'belt');
    assert.equal(stepFor(r),1);
  }
  const pullover=row(tue,'pullover'),stack=row(thu,'pulldown');
  for(const r of [pullover,stack]){
    assert.equal(loadType(r),'load');
    assert.equal(stepFor(r),null);
  }
  assert.equal(recommend(pullover,record([15,15],9,20,2.5)).weight,22.5);
  assert.equal(recommend(stack,record([12,12],8,75,5)).weight,80);
  s.light[tue]=s.light[thu]=true;
  assert.equal(row(tue,'pullover',s).sets,1);
  assert.equal(target(row(thu,'pulldown',s)),null);
});
test('prior grips and cable rows reopen without seeding new belt loads or duplicating pulldowns',()=>{
  const s=fresh(),next=offset(thu,7);
  s.choices['thu|pull']='pronated';
  s.results['thu|pull|pronated']={[thu]:record([8,8],8,15)};
  s.results['thu|row|cable-row']={[thu]:record([12,12],8,45,5)};
  s.results['thu|pull|neutral-pulldown']={[thu]:record([9,7],8,75,5)};
  s.results['tue|pull-top|']={[tue]:record([3],8,25)};
  const before=JSON.stringify(s);
  assert.equal(row(thu,'pull',s).variant,'pronated');
  assert.equal(row(thu,'row',s).variant,'cable-row');
  assert.equal(row(tue,'pull-triple',s).sets,1);
  assert.equal(row(offset(tue,7),'pull-triple',s),undefined);
  assert.equal(planFor(row(offset(tue,7),'pull-top',s),offset(tue,7),s).weight,null);
  assert.equal(planFor(row(next,'pull',s),next,s).weight,null);
  assert.equal(planFor(row(next,'row',s),next,s).weight,null);
  assert.equal(planFor(row(next,'pulldown',s),next,s).weight,70);
  assert.equal(JSON.stringify(s),before);
  saveResult(s,row(next,'pull',s),next,record([8,8],8,10));
  assert.equal(planFor(row(next,'pull',s),offset(next,7),s).weight,11);
});
test('shorter prescriptions preserve stored three-set entries including missed final reps',()=>{
  for(const [date,id,weight] of [[tue,'pull-back',15],[sat,'dip',20]]){
    const s=fresh(),next=offset(date,7);
    s.weekends[sat]=s.weekends[offset(sat,7)]='volume';
    const oldKey=date===tue?'tue|pull-back|':'sat|dip|';
    s.results[oldKey]={[date]:record([6,6,4],7,weight)};
    const before=JSON.stringify(s);
    assert.equal(row(date,id,s).sets,3);
    assert.equal(row(date,id,s).key,oldKey);
    const plan=planFor(row(next,id,s),next,s);
    if(date===tue){
      assert.equal(plan.weight,null);
      assert.equal(plan.next,null);
      assert.equal(JSON.stringify(s),before);
      continue;
    }
    assert.deepEqual(plan.next.values,[6,6]);
    assert.equal(plan.next.action,'Ease off');
    assert.equal(JSON.stringify(s),before);
  }
});
test('home defaults to easy paused dips and a climb, Volume is lifting only',()=>{
  const s=fresh(),home=offset(sat,7);
  assert.deepEqual(session(home,s).rows.map(r=>[r.id,r.reps]),[['paused-dip','8–12'],['bouldering','30–60 min']]);
  s.weekends[home]='volume';
  assert.deepEqual(session(home,s).rows.map(r=>[r.id,r.sets,r.rpe]),[['dip',2,'7'],['pull',2,'7']]);
  assert.equal(weekend(home,s,{saturday:'none'}),'volume');
});
