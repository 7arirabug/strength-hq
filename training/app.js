import {startC,key,days,fresh,legacyPlan,localDate,offset,monday,session,unit,prescription,loadType,stepFor,kg,target,recommend,planFor,saveResult} from './engine.js?v=9010';
import {mapView} from './map.js?v=9005';
import {escape as h,byId,field,select,message} from '../toolkit/ui.js';
import {artwork} from './art.js?v=9005';
import {initTools} from '../toolkit/tools.js?v=9000';
import {backup,download,programKey,legacyKeys} from '../toolkit/storage.js';

const view=byId('view'),sheet=byId('sheet');
let today=localDate(),date=today,mapType='top',program,legacy,saved=null,state=fresh(),writable=true;
if(location.hash==='#program-c')date=today<startC?startC:monday(today);
function read(){
  try{
    saved=localStorage.getItem(key);
    const value=JSON.parse(saved);
    if(saved!==null && (value?.version!==1||!['results','choices','light','weekends'].every(k=>value[k]&&typeof value[k]==='object')))throw Error();
    state=value??fresh();
    writable=true;
  }catch{writable=false;message('Local targets are unavailable. You can still check a result.');}
  try{
    program=JSON.parse(localStorage.getItem(programKey));
    legacy=legacyPlan(program,today);
  }catch{legacy=null;}
}
read();
function change(edit){
  if(!writable)throw Error('Storage unavailable. Check your browser settings.');
  if(localStorage.getItem(key)!==saved)throw Error('Another tab changed your targets. Reload first.');
  const copy=structuredClone(state);
  edit(copy);
  const raw=JSON.stringify(copy);
  localStorage.setItem(key,raw);
  state=copy;
  saved=raw;
}

const when=(d,options)=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',options);
const short=d=>when(d,{day:'numeric',month:'short'});
const chevron='<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const heading=['Strength','Strength','Recovery','Volume','Strength & power','Optional','Recovery'];
const cues=[
 'Cap both top sets at RPE 8.5 and back-offs at 8. Save energy for Tuesday.',
 'Four pull-up sets. Use the same bar and grip. Rest 3–5 min between hard sets.',
 'Take the day off. No catch-up sets needed.',
 'Keep two reps in reserve on dips and pulls.',
 'Jump before squats. You can pair leg curls with extensions. Skip painful lockouts.',
 'Keep three reps in reserve. Choose Climbing if you’re bouldering.',
 'Rest today. Start Monday fresh.'
];
const names={'dip-top':'Weighted dip','dip-back':'Weighted dip','squat-top':'Barbell squat','squat-back':'Barbell squat','pull-top':'Weighted pull-up','pull-triple':'Weighted pull-up','pull-back':'Weighted pull-up','squat':'Barbell squat','face-pull':'Cable face pulls'};
const subtitles={'dip-top':'Top set','dip-back':'Back-offs','squat-top':'Top set · Below parallel','squat-back':'Back-offs · Below parallel','pull-top':'Top set · Overhand','pull-triple':'Heavy back-off · Overhand','pull-back':'Back-offs · Overhand','squat':'Below parallel','face-pull':'External rotation'};
function title(row){return names[row.variant]??names[row.id]??row.name;}
function subtitle(row){
  if(row.variant==='neutral')return row.id==='pull-top'?'Top set · Neutral grip':'Back-offs · Neutral grip';
  return row.subtitle??subtitles[row.variant||row.id];
}
function week(){
  const start=monday(date),end=offset(start,6);
  const range=short(start)+' – '+short(end)+' '+end.slice(0,4);
  return `<section class="calendar" aria-label="Week">
    <div class="weekline"><strong>${range}</strong><button class="today" data-day="${today}" ${today===date?'disabled':''}>Today</button>
    <button class="icon prev" data-day="${offset(date,-7)}" aria-label="Previous week">${chevron}</button><button class="icon" data-day="${offset(date,7)}" aria-label="Next week">${chevron}</button></div>
    <div class="week">${days.map((day,i)=>{
      const d=offset(start,i),s=session(d,state,legacy);
      return `<button data-day="${d}" aria-label="${when(d,{weekday:'long',day:'numeric',month:'long'})}, ${s.title}" aria-pressed="${date===d}" ${today===d?'aria-current="date"':''}><span>${day}</span><strong>${+d.slice(8)}</strong><i class="${s.rows.length?'active':''}"></i></button>`;
    }).join('')}</div></section>`;
}
function label(row,plan){
  if(plan.current)return '✓ '+plan.current.values.join('/')+' · RPE '+plan.current.rpe;
  if(plan.next){
    const dose=plan.next.values.join('/')+(row.unit==='sec'?'s':'');
    return [kg(row,plan.weight),dose,plan.next.action].filter(Boolean).join(' · ');
  }
  return kg(row,plan.weight);
}
function exercise(row,i){
  const plan=planFor(row,date,state);
  const sub=[subtitle(row),row.location==='home'?'Home':'',row.optional?'Optional':''].filter(Boolean).join(' · ');
  const hint=label(row,plan);
  const rpe=/^[0-9≤]/.test(row.rpe)?row.rpe:row.group==='warmup'?'Fast':'Easy';
  return `<button class="lift" data-lift="${i}"><span class="lift-name">${h(title(row))}${sub?'<small>'+h(sub)+'</small>':''}${hint?'<em>'+h(hint)+'</em>':''}</span><span>${h(prescription(row))}</span><span class="rpe">${h(rpe)}</span>${chevron}</button>`;
}
function training(){
  const s=session(date,state,legacy);
  const cue=s.programC?s.cue:s.away?'Weekend off. No catch-up sets needed.':s.light?'Use about half your sets. Keep four reps in reserve.':s.climb?'Climbing replaces extra pulls. Keep the dips easy.':s.i===3 && session(offset(date,1),state,legacy).finish==='climb'?'Climbing Friday? Skip finger curls today. Keep two reps in reserve on dips and pulls.':cues[s.i];
  const modes=s.programC?[['climb','Bouldering'],['rest','Rest'],['away','Away']]:[['volume','Volume'],['climb','Climbing'],['away','Away']];
  const control=s.i===5?`<div class="switch weekend" role="group" aria-label="Saturday plans">${modes.map(([id,text])=>`<button data-mode="${id}" aria-pressed="${s.mode===id}">${text}</button>`).join('')}</div>`:
    s.canClimb?`<div class="switch weekend" role="group" aria-label="Travel week Monday"><button data-climb="no" aria-pressed="${!s.mondayClimb}">Gym only</button><button data-climb="yes" aria-pressed="${s.mondayClimb}">Gym + bouldering</button></div>`:'';
  const preview=!s.programC && today<startC?`<button class="next" data-day="${startC}"><span>Starts Monday · 28 Dec</span><strong>Preview Program C ${chevron}</strong></button>`:'';
  const light=s.rows.length && !s.climb?`<div class="switch effort"><button data-effort="normal" aria-pressed="${!s.light}">Normal</button><button data-effort="light" aria-pressed="${s.light}">Light</button></div>`:'';
  let last='';
  const list=s.rows.map((row,i)=>{
    const section=row.location==='home'?'At home':row.id==='bouldering'?'Climbing':row.group==='warmup'?'Power':row.group==='main'?'Main lifts':row.group==='grip'?'Grip & forearms':'Accessories';
    let header=last===section?'':`<div class="list-head"><h2>${section}</h2><span>Sets × ${row.id==='bouldering'?'time':row.unit==='sec'?'time':'reps'}</span><span>RPE</span></div>`;
    last=section;
    return header+exercise(row,i);
  }).join('');
  let n=offset(date,1);
  while(!session(n,state,legacy).rows.length)n=offset(n,1);
  const art=artwork(s);
  view.innerHTML=preview+week()+`<section aria-label="Training session">
    <div class="hero"><button class="art" data-art="${art.scene}" aria-label="View artwork · ${art.alt}"><img fetchpriority="high" src="${art.src}" alt="${art.alt}"></button><div><span class="overline">${when(date,{weekday:'long'})} · ${s.programC?'Program C':s.away?'Rest':heading[s.i]}</span>
    <h1>${s.title}</h1>${light}</div></div>${control}
    <p class="cue">${cue}</p>
    ${list?'<div class="list">'+list+'</div><p class="hint">Tap an exercise for technique and your next target.</p>':
    `<button class="next" data-day="${n}"><span>Next session · ${short(n)}</span><strong>${session(n,state,legacy).title} ${chevron}</strong></button>`}
    </section>`;
}
function draw(){
  const route=location.hash.slice(1);
  if(route==='tools'){
    history.replaceState(null,'','#program');
    calculators();
  }
  const map=route==='progress';
  document.querySelectorAll('nav a').forEach(a=>a.hash===(map?'#progress':'#program')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(map)view.innerHTML=mapView(mapType);
  else training();
}
function show(title,html){
  sheet.innerHTML=`<div class="sheet-head"><h2 id="sheet-title">${h(title)}</h2><button class="icon" data-close aria-label="Close" autofocus>×</button></div><div class="inside">${html}</div>`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function edit(i){
  const s=session(date,state,legacy),row=s.rows[i],t=target(row);
  const plan=planFor(row,date,state),record=plan.current,step=record?.step??plan.last?.step??stepFor(row);
  const mode=loadType(row),belt=mode==='belt';
  const setChoices=row.id==='pull'?[[3,'3 sets'],[2,'2 sets if fatigued']]:[[2,'2 sets'],[3,'3 sets if fresh']];
  const sets=row.bonus&&!record?select('Working sets','sets',setChoices,row.sets):'';
  const swap=row.options.length>1?select('Variation','variant',row.options.map(o=>[o.variant??'',o.name]),row.variant??''):'';
  const desc=`<p class="dose">${h(prescription(row))} · ${/^[0-9≤]/.test(row.rpe)?'RPE ':''}${h(row.rpe)}</p>`;
  const prior=plan.next?`<div class="prior"><small>${short(plan.lastDate)} · ${h(kg(row,plan.last.weight))} ${plan.last.values.join('/')} · RPE ${plan.last.rpe}</small><p>${h(plan.next.text)}</p></div>`:'';
  const note=row.note?`<p class="note">${h(row.note)}</p>`:'';
  let form='';
  if(t){
    const count=Array.from({length:t.sets},(_,j)=>field((unit(row)==='sec'?'Seconds':unit(row)==='rounds'?'Rounds':'Reps')+(t.sets===1?'':' · '+(j+1)),'count',record?.values[j]??'','type="number" step="1" min="0" max="3600" required inputmode="numeric"')).join('');
    const weight=mode==='body'?'':field(belt||row.subtitle?.startsWith('Added plates')?'Added kg':mode==='hand'?'Kg per hand':'Weight (kg)','weight',record?.weight??plan.weight??'','type="number" step="any" min="0" max="1000" inputmode="decimal" placeholder="Optional"');
    const increment=mode==='body'?'':field('Step (kg)','step',step??'','type="number" step="any" min="0.01" max="50" inputmode="decimal" placeholder="Smallest"');
    const side=/per hand|per leg/.test(row.reps)||row.variant==='one-arm-hang';
    form=`<form><h3>${record?'Saved result':'How did it go?'} <small>· ${short(date)}</small></h3>
      <p class="helper">${row.negative?'Count only controlled 3–5 second negatives. Rate the descent.':`Use clean sets at one weight. ${side?'Enter the weaker side. ':''}Peak RPE is your hardest set.`}</p>
      ${weight?'<div class="fields">'+weight+increment+'</div>':''}
      <div class="fields">${count}</div>
      <div class="fields">${field('Peak RPE','effort',record?.rpe??'','type="number" step="0.5" min="1" max="10" inputmode="decimal" required placeholder="1–10"')}</div>
      <output aria-live="polite"></output>
      <button class="primary" type="submit">${record?'Update':'Apply to'} next session</button>
      <p class="helper">Preview only until you apply. Targets stay on this device.</p>
      ${record?'<button type="button" class="link" data-clear>Remove this result</button>':''}</form>`;
  }
  show(row.name,desc+sets+swap+prior+note+form);
  const count=sheet.querySelector('[name=sets]');
  if(count)count.onchange=()=>{
    // Let lifters add a set after entering the first two without retyping them.
    const draft=new FormData(f);
    try{
      change(copy=>{copy.choices[row.slot+'|sets|'+date]=Number(count.value);});
      draw();edit(i);
      const updated=sheet.querySelector('form');
      for(const field of f.elements){
        if(field.name && field.name!=='count' && field.value!==field.defaultValue)
          updated.elements.namedItem(field.name).value=field.value;
      }
      const reps=draft.getAll('count');
      updated.querySelectorAll('[name=count]').forEach((input,j)=>{input.value=reps[j]??'';});
      updated.dispatchEvent(new Event('input'));
    }
    catch(e){count.value=row.sets;sheet.querySelector('.dose').textContent=e.message;}
  };
  const toggle=sheet.querySelector('[name=variant]');
  if(toggle)toggle.onchange=()=>{
    try{change(copy=>{copy.choices[row.choiceKey??row.slot]=toggle.value;});draw();edit(i);}
    catch(e){toggle.value=row.variant??'';sheet.querySelector('.dose').textContent=e.message;}
  };
  if(!t)return;
  const f=sheet.querySelector('form'),out=f.querySelector('output');
  function values(){
    const d=new FormData(f);
    return {weight:d.get('weight')?Number(d.get('weight')):null,step:d.get('step')?Number(d.get('step')):null,
      values:d.getAll('count').map(Number),rpe:Number(d.get('effort'))};
  }
  function preview(){
    if(!f.matches(':valid')){out.textContent='';return;}
    try{
      const answer=recommend(row,values());
      out.innerHTML='<strong>'+h(answer.action)+'</strong> '+h(answer.text);
    }catch(e){out.textContent=e.message;}
  }
  f.oninput=preview;
  preview();
  f.onsubmit=e=>{
    e.preventDefault();
    try{
      const record=values();
      const answer=recommend(row,record);
      change(copy=>saveResult(copy,row,date,record));
      sheet.close();draw();message(answer.text);
    }catch(e){out.textContent=e.message;}
  };
  const remove=f.querySelector('[data-clear]');
  if(remove)remove.onclick=()=>{
    try{change(copy=>{delete copy.results[row.key][date];});sheet.close();draw();message('Previous target restored.');}
    catch(e){out.textContent=e.message;}
  };
}
function calculators(){
  let bw='';
  try{
    const previous=localStorage.getItem(legacyKeys.block1Settings)||localStorage.getItem(legacyKeys.previousBlock1Settings);
    bw=JSON.parse(previous)?.bodyweight??'';
  }catch{ /* The calculator accepts a new weight. */ }
  show('Strength calculators','<div id="tools"></div>');
  initTools(bw);
}
function options(){
  show('Training options',`<div class="menu"><button data-copy>Copy session for Notes</button>
    <button data-calculators>Strength calculators ${chevron}</button>
    <button data-export>Export training data</button></div>
    <p class="note">Targets stay on this device. Tap an exercise to change the variation or check a result. The preview updates as you type. Apply it only if you want to carry the target forward.</p>
    <p class="note">Program C starts 28 December 2026. Saturdays alternate between Bouldering and Away. Pick Rest for a free Saturday at home. Away enables Monday climbing and optional extra Thursday sets. Light keeps your regular targets intact.</p>
    <output role="status"></output>`);
  sheet.querySelector('[data-calculators]').onclick=calculators;
  const status=sheet.querySelector('output');
  sheet.querySelector('[data-export]').onclick=()=>{
    try{download(backup(localStorage,program),'over-9000-'+today+'.json');status.textContent='Export prepared.';}
    catch{status.textContent='Unable to export storage on this device.';}
  };
  sheet.querySelector('[data-copy]').onclick=async()=>{
    const s=session(date,state,legacy);
    const lines=s.rows.map(row=>{
      const plan=planFor(row,date,state);
      const note=label(row,plan);
      return (row.location==='home'?'Home · ':'')+row.name+(row.subtitle?' · '+row.subtitle:'')+' · '+prescription(row)+' · '+(/^[0-9≤]/.test(row.rpe)?'RPE ':'')+row.rpe+(row.optional?' · Optional':'')+(note?' · '+note:'');
    });
    const text=[short(date)+(s.programC?' · Program C':'')+' · '+s.title,...(s.programC?[s.cue]:[]),...lines].join('\n');
    try{await navigator.clipboard.writeText(text);sheet.close();message('Session copied. Paste into Notes.');}
    catch{status.innerHTML='<textarea readonly rows="8" aria-label="Session for Notes">'+h(text)+'</textarea>';status.firstChild.select();}
  };
}
byId('more').onclick=options;
byId('hall').onclick=()=>{
  const image=byId('hall').querySelector('img');
  show('Planet Vegeta · Royal training hall',`<img class="panorama" src="${h(image.src)}" alt="${h(image.alt)}">`);
};
sheet.onclick=e=>{if(e.target.closest('[data-close]'))sheet.close();};
view.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const data=button.dataset;
  try{
    if(data.art){
      const s=session(date,state,legacy),art=artwork(s);
      show(s.title,`<img class="poster" src="${art.src}" alt="${art.alt}">`);
      return;
    }
    if(data.day)date=data.day;
    if(data.mode)change(copy=>{copy.weekends[date]=data.mode;});
    if(data.climb)change(copy=>{copy.choices['mon|climb|'+date]=data.climb==='yes';});
    if(data.effort)change(copy=>{copy.light[date]=data.effort==='light';});
    if(data.map)mapType=data.map;
    if(data.lift!=null){edit(Number(data.lift));return;}
    draw();
    if(data.day)window.scrollTo(0,0);
  }catch(error){message(error.message);}
};
function refresh(){
  if(sheet.open)return;
  const now=localDate();
  if(date===today)date=now;
  today=now;read();draw();
}
window.addEventListener('hashchange',()=>{sheet.close();draw();window.scrollTo(0,0);});
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
draw();
