import test from 'node:test';
import assert from 'node:assert/strict';
import {artwork} from '../training/art.js';
import {readFileSync} from 'node:fs';
import {fresh,session,monday,weekday,offset,legacyPlan,weekend,planFor,saveResult,recommend,target} from '../training/engine.js';
import {mapView} from '../training/map.js';
const mon='2026-12-21',tue='2026-12-22',thu='2026-12-24',sat='2026-12-26';
const row=(date,id,s=fresh(),legacy)=>session(date,s,legacy).rows.find(r=>r.id===id);
const record=(values,rpe,weight,step)=>({values,rpe,weight,step});

test('one continuous prescription across years, with no scheduled RPE ramp or expiry',()=>{
  const s=fresh();
  for(let week=0;week<120;week++){
    const d=offset(mon,week*7);
    assert.equal(weekday(d),0);
    assert.equal(monday(offset(d,6)),d);
    assert.equal(row(d,'dip-top',s).rpe,'7.5–8.5');
    assert.equal(row(offset(d,1),'pull-top',s).rpe,'7.5–8.5');
    assert.equal(row(offset(d,4),'rdl',s).sets,2);
    assert.deepEqual([2,6].map(i=>session(offset(d,i),s).rows.length),[0,0]);
    assert.equal(weekend(d,s),week%2?'volume':'away');
    assert.equal(Boolean(row(offset(d,4),'bouldering',s)),week%2===0);
  }
});
test('Saturday override only affects that weekend and the Friday climbing option',()=>{
  const s=fresh();
  assert.equal(session(sat,s).rows.length,0);
  s.weekends[sat]='climb';
  assert.deepEqual(session(sat,s).rows.map(r=>r.id),['paused-dip','bouldering']);
  assert.ok(!row(offset(sat,-1),'bouldering',s));
  assert.equal(weekend(offset(sat,7),s),'volume');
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
  assert.deepEqual(recommend(row(tue,'hang'),record([15,12],8)).values,[15,13]);
  assert.match(recommend(row(tue,'abs'),record([12,12],7)).text,/Pause/);
  const pull=row(thu,'pull');
  saveResult(s,pull,thu,record([7,6],8,10));
  s.choices['thu|pull']='neutral-pulldown';
  const stack=row(thu,'pull',s);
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
  assert.equal(row(thu,'pull',s,legacy).seed,70);
  assert.equal(row(mon,'dip-top',s,legacy).seed,32.5);
  assert.equal(row(mon,'dip-top',s,legacy).rpe,'7.5–8.5');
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
