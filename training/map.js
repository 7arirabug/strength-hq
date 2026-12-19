const paths={
  top:{
    label:'Top sets',title:'How did the top set go?',
    lead:'Aim for 2–3 reps on dips and pull-ups or 3 reps on squats. Keep RPE at 8.5 or below.',
    branches:[
      ['Ease off','Missed the minimum or went over RPE 8.5? Drop one weight step.'],
      ['Repeat','Keep the weight for 2 dips or pull-ups within the cap, or 3 reps at RPE 8.5.'],
      ['Add weight','Got 3 clean reps at RPE 8 or less? Go up one step next time.'],
    ],
    example:'Squat example',
    rows:[['90 kg × 3','RPE 8','92.5 kg'],['90 kg × 3','RPE 8.5','90 kg']],
    foot:'Compare the same depth, bar and grip. For weighted dips and pull-ups, account for changes in bodyweight.'
  },
  reps:{
    label:'Rep ranges',title:'Did every set reach the target?',
    lead:'For back-offs, volume work and accessories, use the hardest set’s RPE and the range listed for the exercise.',
    branches:[
      ['Ease off','Missed the minimum on any set or exceeded the RPE cap? Drop one step and restart at the bottom of the range.'],
      ['Add one rep','In range but below the top on some sets? Keep the load and add one rep to your lowest set.'],
      ['Add weight','Every set at the top of the range within the cap? Go up one step and restart at the minimum.'],
    ],
    example:'3 × 5–6 reps · RPE 8 or less',
    rows:[['5 / 5 / 5','Same load','6 / 5 / 5'],['6 / 6 / 6','Add weight','5 / 5 / 5']],
    foot:'Use the smallest increment on machines and curls. For rollouts, add a pause or extend your controlled range. Progress each day separately.'
  },
  time:{
    label:'Timed holds',title:'How long was your clean hold?',
    lead:'Use the weaker side for one-arm hangs and pinches. End the hold before your position breaks down.',
    branches:[
      ['Make it easier','Fell short of the minimum or exceeded the RPE cap? Use less weight or more assistance.'],
      ['Add one second','In range but below the top on some holds? Extend the shortest hold at the same load.'],
      ['Increase difficulty','All holds at the top within the cap? Add a little weight or reduce assistance. Restart at the minimum.'],
    ],
    example:'2 × 10–20 s · Within the cap',
    rows:[['17 / 15 s','Same load','17 / 16 s'],['20 / 20 s','Harder','10 / 10 s']],
    foot:'Give pull-ups priority. When grip is tired from climbing, skip the optional carries and grippers.'
  }
};

export function mapView(type){
  const info=paths[type];
  return `<section class="atlas">
    <h1>Progression guide</h1>
    <div class="switch types" role="group" aria-label="Progression type">
      ${Object.entries(paths).map(([id,path])=>`<button data-map="${id}" aria-pressed="${id===type}">${path.label}</button>`).join('')}
    </div>
    <div class="guide">
      <section>
        <h2>${info.title}</h2><p>${info.lead}</p>
        <ol class="branches">${info.branches.map(([action,detail],i)=>`
          <li><b aria-hidden="true">${['↘','→','↗'][i]}</b><div><h3>${action}</h3><p>${detail}</p></div></li>`).join('')}
        </ol>
      </section>
      <div>
        ${type!=='time'?`<h2 class="guide-label">Default weight steps</h2>
          <div class="steps"><div>Dips<strong>+1.25 kg</strong></div><div>Pull-ups<strong>+1 kg</strong></div><div>Squats<strong>+2.5 kg</strong></div></div>`:''}
        <div class="example">
          <table>
            <caption class="guide-label">${info.example}</caption>
            <thead><tr><th>Logged</th><th>${type==='top'?'Effort':'Change'}</th><th>Next time</th></tr></thead>
            <tbody>${info.rows.map(([from,change,to])=>`<tr><td>${from}</td><td>${change}</td><td>${to}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <p class="note">${info.foot}</p>
        <aside><h3>Effort & recovery</h3><p>RPE 7 ≈ 3 reps left · 8 ≈ 2 · 9 ≈ 1</p><p>Stop for pain or loss of control. If several lifts keep slipping or you feel unusually fatigued, choose Light on Training. Resume regular targets when recovered.</p></aside>
      </div>
    </div>
  </section>`;
}
