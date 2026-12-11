// Report coverage and pixel error against manually checked plate centers omitted from tracking.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const p = await b.newPage();
    await p.goto((process.env.BASE_URL || 'http://127.0.0.1:3000/') + '#form');
    await p.getByRole('button',{name:'Rep 2',exact:true}).waitFor();
    const results = await p.evaluate(async () => {
      const {scanVideo} = await import('./analysis/js/analyze.js');
      const {closestTime} = await import('./analysis/js/geometry.js');
      const data = await (await fetch('analysis/media/sample-data.json')).json();
      const rows = [];
      for (const time of [0,2.32]) {
        const seed = closestTime(data.anchors,time);
        const {samples} = await scanVideo(document.querySelector('#video'),{
          anchors:[seed], fps:25, previous:data.samples, corrections:[],
          signal:new AbortController().signal, progress() {},
        });
        const errors = [];
        for (const a of data.anchors) {
          if (a === seed) continue;
          const frame = closestTime(samples,a.t);
          if (frame.bar && Math.abs(frame.t-a.t)<.03) errors.push(Math.hypot(frame.bar.x-a.x, frame.bar.y-a.y));
        }
        errors.sort((a,b)=>a-b);
        const mid=Math.floor(errors.length/2);
        rows.push({seed:seed.t, coverage:samples.filter(f=>f.bar).length/samples.length, checkpoints:errors.length,
          medianPx:errors.length ? (errors[mid]+errors[Math.floor((errors.length-1)/2)])/2 : null, maxPx:errors.at(-1)});
      }
      return rows;
    });
    console.table(results);
    for (const row of results) {
      assert.ok(row.checkpoints >= 3 && row.coverage >= .18);
      assert.ok(row.maxPx < 30);
    }
  } finally { await b.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
