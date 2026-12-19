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
  if(['away','volume','climb'].includes(override))return override;
  const anchor=legacy?.saturdayAnchor || '2026-12-19';
  if(legacy?.saturday==='none')return 'away';
  return legacy?.saturday==='all'||(Date.parse(sat)-Date.parse(anchor))%(14*ms)===0?'volume':'away';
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
export function session(date,state,legacy){
  const i=weekday(date),day=days[i],mode=weekend(date,state,legacy);
  const away=i===5 && mode==='away',climb=i===5 && mode==='climb';
  const base=away?[]:blockTwoRows(day,'7.5–8.5', i===5 || (i===4 && mode==='away'),false,climb);
  const light=Boolean(state.light[date]) && base.length>0 && !climb;
  const rows=[];
  for(const raw of base){
    if(raw.hidden || (light && (raw.optional||raw.group==='warmup')))continue;
    const slot=day+'|'+raw.id;
    const prior=priorEdit(legacy,date,day,raw.id);
    const weights=legacy?.startingWeights??{};
    const options=exerciseOptions(day,raw,false);
    const fallback=raw.id==='rear' && weights[slot+'|']==null && !Object.keys(prior).length ? 'face-pull':'';
    const variant=state.choices[slot]??prior.variant??fallback;
    const selected=options.find(o=>(o.variant??'')===variant)??raw;
    const id=slot+'|'+(selected.variant??'');
    const oldWeight=!prior.customExercise && !prior.name && (prior.variant??'')===(selected.variant??'')?prior.weight:null;
    const seed=oldWeight??weights[id];
    const row={...selected,slot,id:raw.id,key:id,options,seed:seed!=='' && seed!=null && Number.isFinite(+seed)?+seed:null};
    if(raw.id==='rdl'){
      row.sets=2;
      row.note='Keep the bar close. Straps are an option before climbing or when grip limits the hinge.';
    }
    if(raw.id==='farmer')row.sets=1;
    if(raw.id==='heavygrip')row.note='Only if fresh after hangs. Skip when climbing volume is high.';
    if(row.variant==='forearm-roller')row.reps='1–2';
    if(light){
      row.sets=Math.ceil(Number(row.sets)/2);
      row.rpe='≤6';
      row.note='Use a lighter load. Leave at least four reps in reserve.';
    }
    rows.push(row);
  }
  return {date,i,day,mode,away,climb,light,rows,title:away?'Weekend away':climb?'Climbing':titles[i]};
}

export function unit(row){
  return row.unit==='sec'?'sec':row.variant==='forearm-roller'?'rounds':'reps';
}
export function prescription(row){
  const suffix=row.unit==='sec'&&!row.reps.includes('sec')?' sec':row.variant==='forearm-roller'?' rounds':'';
  return row.sets+' × '+row.reps+suffix;
}
export function loadType(row){
  if(row.id==='abs'||row.variant==='one-arm-hang')return 'body';
  if(!row.variant && ['pull','pull-back','pull-top','pull-triple','dip','dip-top','dip-back','hang'].includes(row.id))return 'belt';
  if(['farmer','pinch'].includes(row.id))return 'hand';
  return 'load';
}
export function stepFor(row){
  if(row.id.startsWith('dip'))return 1.25;
  if(row.id.startsWith('squat') || row.id==='rdl')return 2.5;
  if(!row.variant && row.id.startsWith('pull'))return 1;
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
    const easier=row.variant==='l-sit'?'Tuck your knees.':row.variant==='one-arm-hang'?'Use more assistance.':'Shorten the rollout.';
    const text=body?easier:hasWeight&&weight===0?'Use assistance or an easier variation.':
      lower!=null?'Try '+kg(row,lower)+'.':'Reduce by one available step.';
    return {action:'Ease off',weight:lower,values:base,text:text+' Rebuild at '+dose(base)+'.'};
  }
  const maxed=values.every(n=>n>=t.max);
  if(t.top && (!maxed||rpe>8)){
    return {action:'Repeat',weight,values:[3],text:'Same load. Aim for 3 clean reps. Stop at the effort cap.'};
  }
  if(maxed){
    const more=change(1);
    const harder=row.variant==='l-sit'?'Extend your legs slightly.':row.variant==='one-arm-hang'?'Use a little less assistance.':'Pause at your longest controlled reach.';
    const text=body?harder:more!=null?'Try '+kg(row,more)+'.':step!=null?'Add '+step+' kg.':'Add the smallest available increment.';
    return {action:body?'Build control':'Add weight',weight:more,values:base,text:text+' Aim for '+dose(base)+'.'};
  }
  const next=values.map(n=>Math.min(n,t.max));
  next[next.indexOf(Math.min(...next))]++;
  return {action:row.unit==='sec'?'Add time':unit(row)==='rounds'?'Add a round':'Add a rep',weight,values:next,text:'Same load. Aim for '+dose(next)+'.'};
}
export function planFor(row,date,state){
  const history=state.results[row.key]??{};
  const current=history[date];
  const lastDate=Object.keys(history).filter(d=>d<date).sort().at(-1);
  if(!target(row))return {};
  const last=history[lastDate];
  const next=last?recommend(row,last):null;
  return {current,last,lastDate,next,weight:next?next.weight:row.seed};
}
export function saveResult(state,row,date,record){
  const result=recommend(row,record);
  (state.results[row.key]??={})[date]=record;
  return result;
}
