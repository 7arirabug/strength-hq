import {programC,startC} from './program-c.js?v=9009';
export {startC};
import { blockTwoRows, exerciseOptions } from '../toolkit/block-two.js?v=498e1a5';
import { progressionTarget } from '../toolkit/progression.js?v=498e1a5';

export const key='strength-hq-training-v1';
export const days=['mon','tue','wed','thu','fri','sat','sun'];
export const titles=['Push + squat','Pull + grip','Rest day','Upper body','Lower body','Dips + pulls','Rest day'];
export const fresh=()=>({version:1,results:{},choices:{},weekends:{},light:{}});
export function localDate(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const ms=86400000;
export const offset=(date,n)=>new Date(Date.parse(date)+n*ms).toISOString().slice(0,10);
export const weekday=date=>(new Date(date).getUTCDay()+6)%7;
export const monday=date=>offset(date,-weekday(date));
export function weekend(date,state,legacy){
  const sat=offset(monday(date),5);
  const override=state.weekends[sat];
  if(sat>=startC && override==='volume')return 'rest';
  if(['away','climb',sat>=startC?'rest':'volume'].includes(override))return override;
  const anchor=legacy?.saturdayAnchor || '2026-12-19';
  if(legacy?.saturday==='none')return 'away';
  return legacy?.saturday==='all'||(Date.parse(sat)-Date.parse(anchor))%(14*ms)===0?'climb':'away';
}
export function legacyPlan(program,today){
  const plans=program?.blocks?.filter(b=>b.id!=='block1' && b.template!==1)??[];
  const previous=plans.filter(b=>b.confirmed && b.start<=today).sort((a,b)=>b.start.localeCompare(a.start))[0];
  return previous??plans[0];
}
function priorEdit(legacy,date,day,id){
  if(!legacy?.edits || !legacy.start)return {};
  const week=Math.max(1,Math.floor((Date.parse(date)-Date.parse(legacy.start))/(7*ms))+1);
  const matches=Object.keys(legacy.edits).filter(k=>k.endsWith('|'+day+'|'+id) && Number(k.split('|')[0])<=week);
  matches.sort((a,b)=>parseInt(b)-parseInt(a));
  return legacy.edits[matches[0]]??{};
}
function carry(){
  const start='Start around 40 kg per hand.';
  return {id:'farmer',name:'Farmer’s carries',group:'grip',unit:'sec',sets:2,reps:'20–30',
    rpe:'8',optional:false,subtitle:'Heavy · per hand',
    note:start+' Walk tall without straps. Stop before your grip slips or posture changes. Rest 2–3 minutes. Increase the load after two controlled 30-second sets within the RPE cap.'};
}
// The continuous plan shares exercise definitions with the archived block planner.
// Only change fresh rows so historical block prescriptions stay intact.
function routine(day,mode,pinchWeek,logged,finish){
  if(day==='sat' && mode==='away')return [];
  const climb=day==='sat' && mode==='climb';
  const rows=blockTwoRows(day,day==='mon'?'8–8.5':'7.5–8.5',climb || (day==='fri' && finish==='climb'),false,climb);
  const get=id=>rows.find(r=>r.id===id);
  if(day==='mon'||day==='fri'){
    get('legext').note='Use a comfortable range without holding lockout. Skip if knee discomfort returns.';
  }
  if(day==='mon'){
    rows.splice(rows.indexOf(get('ohp'))+1,0,{
      id:'push-press',name:'Barbell push press',subtitle:'Explosive · reset each rep',
      sets:2,reps:'3',rpe:'6–7',group:'support',unit:'reps',seed:40,
      note:'Practise with the empty bar first. Try 40 kg only if the reps stay quick and controlled. Dip straight down, drive through your legs and finish overhead. Lower under control and reset. Rest 2–3 minutes. Stop at the first slowdown and log only fast reps.'
    });
  }
  if(day==='tue'){
    const oldPull=['pull-top','pull-triple','pull-back'].some(id=>logged('tue|'+id+'|'));
    const top=get('pull-top'),back=get('pull-back');
    if(oldPull){
      back.sets=2;
    }else{
      Object.assign(top,{variant:'neutral',name:'Neutral-grip weighted pull-up · top set',rpe:'8–8.5',
        note:'Use the same handles and range each week. Enter only the added weight. Stop at two clean reps if you reach RPE 8.5.'});
      Object.assign(back,{variant:'neutral',name:'Neutral-grip weighted pull-up · back-offs',sets:3,reps:'4–6',
        note:'Reduce the added weight. Use one load for all three sets and leave two reps in reserve.'});
    }
    Object.assign(get('row'),{subtitle:'Neutral grip',note:'Keep your chest against the pad. Draw your elbows close to your sides toward your hips.'});
    rows.push({id:'pullover',name:'Cable lat pullover',sets:2,reps:'12–15',rpe:'8–9',group:'support',unit:'reps',
      note:'Stand at a high cable. Take a shoulder-width overhand grip on a straight bar. Lean forward slightly and hold a soft bend in your elbows. Drive the bar in an arc to your hips, then return slowly to a comfortable stretch.'});
    // Keep old hang entries editable only on dates they were performed.
    const oldHang=logged('tue|hang|')||logged('tue|hang|one-arm-hang');
    Object.assign(get('farmer'),carry());
    get('hang').note='Previous hang session. New Tuesdays use farmer’s carries.';
    get('wristcurl').note='Do after grip work. A forearm roller can replace wrist curls.';
    get('pinch').note='Alternate weekly with Thursday’s Thumb War. Record the weaker hand.';
    return ['pull-top',...(oldPull?['pull-triple']:[]),'pull-back','row','pullover','curl',
      oldHang&&!logged('tue|farmer|')?'hang':'farmer',...(pinchWeek?['pinch']:[]),'wristcurl','rear','calves','abs'].map(get);
  }
  if(day==='thu'){
    const pull=get('pull'),row=get('row');
    pull.note='Match Tuesday’s neutral handles and range. Leave at least two reps in reserve.';
    Object.assign(row,{subtitle:'Wider grip',note:'Keep your chest on the pad. Use a slightly wider grip and bring your elbows 45–60° away from your sides.'});
    rows.splice(rows.indexOf(row)+1,0,{
      id:'pulldown',name:'Neutral-grip lat pulldown',sets:2,reps:'8–12',rpe:'7–8',group:'support',unit:'reps',
      note:'Use the same machine and control the return. Log the stack weight. Skip these sets if your grip or lats are still tired.'
    });
    Object.assign(get('fingerflex'),{optional:true,note:'Skip before Friday climbing or when fingers feel tired.'});
    get('thumbwar').note='Alternate weekly with Tuesday’s plate pinch. Record the weaker hand.';
    get('lateral').note='To save time, alternate sets with triceps pushdowns.';
    return rows.filter(r=>r.id!=='thumbwar'||!pinchWeek);
  }
  if(day==='fri'){
    get('rdl').sets=2;
    get('rdl').note='Keep the bar close. Use straps before climbing or when grip limits the hinge.';
    get('box-jump').note+=' Rest 2–3 minutes. Stop if height drops.';
    const legext=get('legext');
    legext.note+=' If soreness keeps affecting Monday squats, drop these two sets first.';
    rows.splice(rows.indexOf(legext),0,{
      id:'hamcurl',name:'Seated hamstring curls',sets:2,reps:'10–15',rpe:'8–9',group:'support',unit:'reps',
      note:'Alternate with leg extensions to save time. Leave one or two reps in reserve.'
    });
  }
  if(climb){
    get('paused-dip').reps='8–12';
    get('bouldering').reps='30–60 min';
  }else if(day==='sat'){
    Object.assign(get('dip'),{sets:2,rpe:'7',note:'Keep three reps in reserve for Monday.'});
    get('pull').note='Keep three reps in reserve. Choose Climbing instead if you plan to boulder.';
  }
  return rows;
}

// The former split is only used for calendar dates before Program C.
function priorSession(date,state,legacy){
  const i=weekday(date),day=days[i],mode=weekend(date,state,legacy);
  const away=i===5 && mode==='away',climb=i===5 && mode==='climb';
  // Keep the grip rotation stable even when one Saturday is manually switched.
  const anchor=legacy?.saturdayAnchor || '2026-12-19';
  const pinchWeek=(Date.parse(offset(monday(date),5))-Date.parse(anchor))%(14*ms)!==0;
  const logged=key=>Boolean(state.results[key]?.[date]);
  const finish=day==='fri'&&mode==='away'&&!state.light[date]?'climb':'rest';
  const base=routine(day,mode,pinchWeek,logged,finish);
  const light=Boolean(state.light[date]) && base.length>0 && !climb;
  const rows=[];
  for(const raw of base){
    if(raw.hidden || (light && (raw.optional||raw.group==='warmup'||raw.id==='push-press')))continue;
    const slot=day+'|'+raw.id;
    const prior=priorEdit(legacy,date,day,raw.id==='pulldown'?'pull':raw.id);
    const weights=legacy?.startingWeights??{};
    // Reopen logged substitutions on their original dates only. Old choices
    // must not duplicate the separate pulldown or replace supported rows.
    let options=exerciseOptions(day,raw,false);
    if(slot==='thu|pull')options=[logged('thu|pull|pronated') && !logged('thu|pull|')
      ? {...raw,variant:'pronated',name:'Pronated weighted pull-ups',note:'Leave two reps in reserve.'}:raw];
    if(slot==='thu|row')options=[logged('thu|row|cable-row') && !logged('thu|row|')
      ? {...raw,variant:'cable-row',name:'Cable rows',subtitle:'',note:''}:raw];
    const fallback=raw.id==='rear' && weights[slot+'|']==null && !Object.keys(prior).length ? 'face-pull':'';
    if(slot==='tue|hang')options=options.filter(o=>logged(slot+'|'+(o.variant??'')));
    const variant=state.choices[slot]??prior.variant??fallback;
    const selected=options.find(o=>(o.variant??'')===variant)??options[0];
    // Reuse the machine's original key so previous stack loads still progress.
    const variation=raw.id==='pulldown'?'neutral-pulldown':selected.variant??'';
    const id=raw.id==='pulldown'?'thu|pull|neutral-pulldown':slot+'|'+variation;
    const oldWeight=!prior.customExercise && !prior.name && (prior.variant??'')===variation?prior.weight:null;
    const seed=oldWeight??weights[id]??selected.seed;
    const row={...selected,slot,id:raw.id,key:id,options,seed:seed!=='' && seed!=null && Number.isFinite(+seed)?+seed:null};
    if(row.id==='farmer'){
      const previousSingle=state.results[id]?.[date]?.values.length===1;
      if(previousSingle){
        Object.assign(row,{sets:1,rpe:'7–8',subtitle:'Previous carry · per hand',note:'Record the dumbbell weight per hand.'});
      }else if(!light)row.seed??=day==='tue'?40:32;
    }
    // Let an existing three-set result be reopened and corrected in full.
    if(shortened(row) && state.results[id]?.[date]?.values.length===3)row.sets=3;
    if(row.variant==='forearm-roller')row.reps='1–2';
    if(light){
      row.sets=Math.ceil(Number(row.sets)/2);
      row.rpe='≤6';
      row.note='Use a lighter load. Leave at least four reps in reserve.';
    }
    rows.push(row);
  }
  return {date,i,day,mode,away,climb,light,finish,rows,title:away?'Weekend away':climb?'Climbing':titles[i]};
}

export function session(date,state,legacy){
  if(date<startC)return priorSession(date,state,legacy);
  const i=weekday(date),day=days[i],mode=weekend(date,state,legacy);
  const {base,...details}=programC(date,day,mode,state);
  const rows=[];
  for(const raw of base){
    if(details.light && (raw.negative||raw.optional||raw.group==='warmup'||['push-press','farmer','teardrop'].includes(raw.id)))continue;
    const slot=day+'|'+raw.id;
    const {alternative,...standard}=raw;
    const options=alternative?[standard,{...standard,...alternative}]:[standard];
    // Travel-only choices and the introductory set should not leak into later dates.
    const dated=raw.id==='teardrop'||(day==='thu'&&raw.id==='wristcurl');
    const choiceKey=dated?slot+'|'+date:slot;
    const selected=options.find(o=>o.variant===state.choices[choiceKey])??standard;
    const key=slot+'|'+(selected.variant??'');
    const row={...selected,key,slot,choiceKey,options};
    if(raw.bonus){
      const recorded=state.results[key]?.[date]?.values.length;
      const chosen=recorded??state.choices[slot+'|sets|'+date];
      if(chosen===2||chosen===3)row.sets=chosen;
      if(raw.id==='pull')row.subtitle=recorded?undefined:row.sets===3?'Two sets if fatigued':'Reduced to two sets';
      else if(raw.id==='hammer')row.subtitle='Per hand · travel week';
      else if(row.sets===2)row.subtitle='Travel week · two sets';
    }
    if(!details.light && state.results[key]?.[date]?.values.length===3 && variableSets(row))row.sets=3;
    if(details.light){
      row.sets=Math.ceil(row.sets/2);
      row.rpe='≤6';
      row.note='Use a lighter load. Leave at least four reps in reserve. '+row.note;
    }
    rows.push(row);
  }
  return {date,i,day,mode,rows,...details};
}

export function unit(row){
  return row.unit==='sec'?'sec':row.variant==='forearm-roller'?'rounds':'reps';
}
export function prescription(row){
  const suffix=row.unit==='sec'&&!row.reps.includes('sec')?' sec':row.variant==='forearm-roller'?' rounds':'';
  return row.sets+' × '+row.reps+suffix;
}
export function loadType(row){
  if(row.body||row.id==='abs'||row.variant==='one-arm-hang')return 'body';
  if(['neutral','pronated'].includes(row.variant)||(!row.variant && ['pull','pull-back','pull-top','pull-triple','dip','dip-top','dip-back','hang'].includes(row.id)))return 'belt';
  if(row.id==='farmer'||row.id==='pinch'||row.id==='hammer'||row.id==='hammer-negative'||(row.id==='bulgarian'&&!row.variant))return 'hand';
  return 'load';
}
export function stepFor(row){
  if(row.id==='ohp')return 2.5;
  if(row.id.startsWith('dip'))return 1.25;
  if(row.id.startsWith('squat') || row.id==='rdl' || row.id==='push-press')return 2.5;
  if(row.id.startsWith('pull') && loadType(row)==='belt')return 1;
  return null;
}
export const kg=(row,n)=>n==null?'':(loadType(row)==='belt'&&n>0?'+':'')+n+' kg';
export function target(row){
  return progressionTarget(row);
}

// Every recommendation is derived from one performance. Merely visiting a week never advances a load.
export function recommend(row,record){
  const t=target(row);
  const {values,rpe,weight}=record;
  if(!t||!Array.isArray(values)||values.length!==t.sets||values.some(v=>!Number.isInteger(v)||v<0||v>3600)
    ||!Number.isFinite(rpe)||rpe<1||rpe>10|| (weight!=null&&(!Number.isFinite(weight)||weight<0||weight>1000)))
    throw Error('Enter all sets and an RPE between 1 and 10.');
  const body=loadType(row)==='body';
  const step=record.step??stepFor(row);
  if(step!=null&&(!Number.isFinite(step)||step<=0||step>50))throw Error('Check the weight increment.');
  const hasWeight=weight!=null&&!body;
  const change=delta=>hasWeight&&step!=null?Math.max(0,Math.round((weight+delta*step)*100)/100):null;
  const base=Array(t.sets).fill(t.min);
  const dose=counts=>counts.join(' / ')+' '+unit(row);
  const reduce=rpe>t.cap||values.some(n=>n<t.min);
  if(reduce){
    const lower=change(-1);
    const easier=row.id==='teardrop'?'Use more band assistance and a comfortable depth.':
      row.id==='tib'?'Use a lighter band.':row.variant==='l-sit'?'Tuck your knees.':row.variant==='one-arm-hang'?'Use more assistance.':'Shorten the rollout.';
    const text=body?easier:hasWeight&&weight===0?'Use assistance or an easier variation.':
      lower!=null?'Try '+kg(row,lower)+'.':'Reduce by one available step.';
    return {action:'Ease off',weight:lower,values:base,text:text+' Rebuild at '+dose(base)+'.'};
  }
  if(row.intro)return {action:'Check comfort',weight:null,values:[15],
    text:'Only build to 2 × 15 if your knees stay comfortable through the next day. Keep the same assistance.'};
  const maxed=values.every(n=>n>=t.max);
  if(row.negative && maxed){
    return {action:'Check control',weight,values:[t.max],
      text:'Repeat this load unless every negative took 3–5 seconds and your elbows felt good the next day. If both hold, try the smallest increase for 4 reps.'};
  }
  if(t.top && (!maxed||rpe>8)){
    return {action:'Repeat',weight,values:[3],text:'Same load. Aim for 3 clean reps. Stop at the effort cap.'};
  }
  if(maxed){
    const more=change(1);
    const harder=row.id==='teardrop'?'Use slightly less assistance if your knees stayed comfortable.':
      row.id==='tib'?'Use a slightly stronger band.':row.variant==='l-sit'?'Extend your legs slightly.':row.variant==='one-arm-hang'?'Use a little less assistance.':'Pause at your longest controlled reach.';
    const text=body?harder:more!=null?'Try '+kg(row,more)+'.':step!=null?'Add '+step+' kg.':'Add the smallest available increment.';
    return {action:body?'Build control':'Add weight',weight:more,values:base,text:text+' Aim for '+dose(base)+'.'};
  }
  const next=values.map(n=>Math.min(n,t.max));
  next[next.indexOf(Math.min(...next))]++;
  return {action:row.unit==='sec'?'Add time':unit(row)==='rounds'?'Add a round':'Add a rep',weight,values:next,text:'Same load. Aim for '+dose(next)+'.'};
}
function variableSets(row){
  return row.slot==='mon|pull'||['incline','hammer'].includes(row.id);
}
function shortened(row){
  return row.key==='tue|pull-back|'||row.slot==='sat|dip';
}
export function planFor(row,date,state){
  // A moved exercise can use a matching pre-switch result, never another
  // Program C day or a different grip. Reading history does not rewrite it.
  const history={...state.results[row.key]};
  if(row.previous){
    for(const [d,result] of Object.entries(state.results[row.previous]??{})){
      if(d<startC)history[d]??=result;
    }
  }
  const current=history[date];
  const lastDate=Object.keys(history).filter(d=>d<date).sort().at(-1);
  if(!target(row))return {};
  const last=history[lastDate];
  // Keep the two lowest counts and the original peak effort when moving to
  // two sets. A missed third set must still prevent a weight increase.
  const adjusted=last && (shortened(row)||variableSets(row)) && row.sets===2 && last.values.length===3
    ? {...last,values:[...last.values].sort((a,b)=>a-b).slice(0,2)} : last;
  let next=adjusted && adjusted.values.length===row.sets?recommend(row,adjusted):null;
  // Build the extra set before raising the load on longer days.
  if(date>=startC && last && last.values.length<row.sets){
    const t=target(row);
    const expanded={...last,values:[...last.values.map(n=>Math.min(n,t.max)),...Array(row.sets-last.values.length).fill(t.min)]};
    const check=recommend(row,expanded);
    const build=row.id==='teardrop'?'Add the second set only if your knees stayed comfortable. Keep the same band assistance.':
      'Keep the same effort. Start the additional sets at '+t.min+' '+unit(row)+'.';
    next=check.action==='Ease off'?check:{action:'Build sets',weight:last.weight,values:expanded.values,
      text:build};
  }
  // A single old carry can inform the load, never trigger a two-set increase.
  const priorCarry=row.id==='farmer' && last?.values.length===1?last.weight:null;
  return {current,last,lastDate,next,weight:next?next.weight:priorCarry??row.seed??null};
}
export function saveResult(state,row,date,record){
  const result=recommend(row,record);
  (state.results[row.key]??={})[date]=record;
  return result;
}
