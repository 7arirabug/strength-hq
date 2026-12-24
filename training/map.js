const paths={
  top:{
    label:'Top sets',title:'How did the heavy set feel?',
    lead:'Monday dips and Thursday pulls take 2–3 reps. Tuesday squats take 3. Cap the set at RPE 8.5.',
    branches:[
      ['Below the minimum or over 8.5','Ease off','Drop one weight step. Rebuild with clean reps.'],
      ['2 on dips or pulls, or 3 at 8.5','Repeat','Keep the load. Aim for 3 within the cap.'],
      ['3 clean reps at 8 or less','Add weight','Use the smallest step below next time.'],
    ],
    example:'A clean squat triple at 90 kg and RPE 8 leads to 92.5 kg. At 8.5, repeat 90 kg.',
    foot:'Compare the same depth, bar and grip. For weighted dips and pull-ups, account for changes in bodyweight.'
  },
  reps:{
    label:'Rep ranges',title:'Did every set reach the target?',
    lead:'For back-offs, volume work and accessories, use the hardest set’s RPE. Follow the range on that exercise.',
    branches:[
      ['Missed the minimum or over the cap','Ease off','Drop one step. Rebuild at the bottom of the range.'],
      ['In range with reps to build','Add one rep','Keep the load. Add one rep to a lowest set.'],
      ['Every set at the top, within the cap','Add weight','Go up one step and restart at the bottom.'],
    ],
    example:'For 3 × 5–6, go from 5 / 5 / 5 to 6 / 5 / 5. Once you get 6 / 6 / 6 at RPE 8 or less, add weight and return to 5 / 5 / 5.',
    foot:'For tib raises, use a stronger band. For teardrop squats, gradually reduce assistance only if your knees stay comfortable through the next day. For rollouts, add a pause or extend your reach.'
  },
  time:{
    label:'Timed grip',title:'How long did you stay in control?',
    lead:'Time each carry or hold. Record the weight per hand. Stop before your grip slips or your posture changes.',
    branches:[
      ['Too short or over the cap','Make it easier','Use a lighter load or more assistance.'],
      ['In range, below the top','Add one second','Extend the shortest set. Keep the same load.'],
      ['All sets at the top, within the cap','Increase difficulty','Add a small load or reduce assistance. Restart at the minimum.'],
    ],
    example:'For Monday carries, 25 / 23 seconds becomes 25 / 24. After 30 / 30 at RPE 8 or less, move up one dumbbell size and start at 20 seconds.',
    foot:'Monday carries are your only timed grip work. If you climb Monday instead of Saturday, skip carries and wrist curls. Keep Thursday grip work easier before bouldering.'
  }
};
export function mapView(type){
  const info=paths[type];
  return `<section class="atlas"><div class="pagehead"><span class="overline">Program C · Training guide</span><h1>How to progress</h1></div>
    <div class="switch types">${Object.entries(paths).map(([id,path])=>`<button data-map="${id}" aria-pressed="${id===type}">${path.label}</button>`).join('')}</div>
    <div class="diagram">
      <div class="root"><h2>${info.title}</h2><p>${info.lead}</p></div>
      <ol class="branches">${info.branches.map(([condition,action,detail],i)=>`<li><div><span>${condition}</span><h3><b aria-hidden="true">${['↘','→','↗'][i]}</b>${action}</h3><p>${detail}</p></div></li>`).join('')}</ol>
    </div>
    ${type!=='time'?'<div class="steps"><div>Dips<strong>+1.25 kg</strong></div><div>Pull-ups<strong>+1 kg</strong></div><div>Squats<strong>+2.5 kg</strong></div></div>':''}
    <div class="example"><strong>Example</strong><p>${info.example}</p></div>
    <p class="note">${info.foot}</p>
    <aside><h3>Effort & recovery</h3><p>Rest 3–5 min after heavy sets, 2½–4 min for back-offs, 2–3 min for other compounds and 60–120 sec for isolation work.</p><p>RPE 7 ≈ 3 reps left · 8 ≈ 2 · 9 ≈ 1</p><p>Stop for pain or loss of control. If several lifts keep slipping or you feel unusually fatigued, choose Light on Training. Resume regular targets when recovered.</p></aside>
    </section>`;
}
