// Optional browser QA. The application and node --test do not depend on Playwright.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.BASE_URL || 'http://127.0.0.1:3000/';
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium;

async function smoke() {
  const b = await engine.launchPersistentContext('', { ...devices['iPhone 13'], acceptDownloads:true,
    executablePath:engine === chromium ? process.env.CHROMIUM : undefined });
  try {
    const p = await b.newPage();
    const requests = [], errors = [];
    p.on('request', r=>requests.push(r.url()));
    p.on('pageerror', e=>errors.push(e.message));
    await p.addInitScript(() => {
      if (!localStorage.getItem('strength-hq-block1-v1')) {
        localStorage.setItem('strength-hq-block1-v1','[{"id":"prior","exercise":"Dip","date":"2026-11-16"}]');
        localStorage.setItem('strength-hq-block1-settings-v2',JSON.stringify({overrides:{'1|mon|dip-top':{name:'My dip',weight:11}},bodyweight:75}));
      }
    });
    const nav = name => p.locator('nav').getByRole('link',{name,exact:true}).click();
    const text = sel => p.locator(sel).innerText();
    await p.goto(origin);
    await nav('Training');
    assert.equal(await p.locator('.week button').count(),7);
    await p.locator('.week button').first().click();
    await p.locator('[data-lift="1"]').click();
    const sheet=p.locator('#sheet');
    await sheet.locator('[name=weight]').fill('25');
    for (const field of await sheet.locator('[name=count]').all()) await field.fill('5');
    await sheet.locator('[name=effort]').fill('8');
    assert.match(await text('#sheet output'),/6 \/ 5 \/ 5/);
    await sheet.locator('button[type=submit]').click();
    await p.getByRole('button',{name:'Next week'}).click();
    assert.match(await text('[data-lift="1"]'),/6\/5\/5/);
    await p.getByRole('button',{name:'Light',exact:true}).click();
    assert.match(await text('[data-lift="1"]'),/≤6/);
    await p.locator('.week button').nth(5).click();
    await p.locator('[data-mode=climb]').click();
    assert.match(await text('#view'),/Paused bodyweight dips/);
    await p.locator('[data-mode=volume]').click();
    assert.match(await text('#view'),/Pronated weighted pull-ups/);
    await nav('Progression');
    for (const id of ['time','reps','top']) {
      await p.locator('[data-map='+id+']').click();
      assert.equal(await p.locator('.branches li').count(),3);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    }
    await p.locator('#more').click();
    const downloading=p.waitForEvent('download');
    await p.locator('[data-export]').click();
    const archive=JSON.parse(await fs.readFile(await (await downloading).path(),'utf8'));
    assert.equal(archive.block1Records[0].id,'prior');
    assert.ok(archive.raw['strength-hq-training-v1']);
    await sheet.getByText('Strength calculators').click();
    await p.locator('#theme').click();
    const theme=await p.locator('html').getAttribute('data-theme');
    await p.reload(); await p.waitForSelector('#tools h1');
    assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
    const tool = p.locator('#tools');
    await tool.locator('[name=load]').fill('25');
    await tool.locator('[name=targetReps]').fill('3');
    await tool.locator('[name=newBw]').fill('80');
    await tool.getByRole('button',{name:'Calculate'}).click();
    assert.match(await text('.answer'),/112.5 kg total.*20 kg external/);
    for (const [mode,needle] of [['warm',/Bodyweight/],['back',/Estimated/],['rpe',/Estimated/],['plate',/Per side/]]) {
      await tool.locator('[name=calculator]').selectOption(mode);
      if (mode === 'plate') await tool.locator('[name=type]').selectOption('bar');
      await tool.locator('[name=load]').fill('60');
      await tool.getByRole('button',{name:'Calculate'}).click();
      assert.match(await text('.answer'),needle);
    }
    await nav('Analysis History');
    await p.getByText('Saved analyses will appear here.',{exact:false}).waitFor();
    assert.ok(!requests.some(url=>/sample-squat|sample-data|vendor\/mediapipe/.test(url)));
    await nav('Form Analysis');
    await p.getByRole('button',{name:'Rep 2',exact:true}).waitFor();
    await p.getByRole('button',{name:'Rep 1',exact:true}).click();
    await p.locator('#observations button').filter({hasText:'Bar moved backward on ascent'}).click();
    await p.waitForFunction(()=>Math.abs(document.querySelector('#video').currentTime-3.52)<.02);
    await p.locator('#next-frame').click();
    await p.locator('[data-speed=".25"]').click();
    assert.equal(await p.locator('#video').evaluate(v=>v.playbackRate),.25);
    await p.locator('#save-session').click();
    await p.locator('#session-form button[type=submit]').click();
    await p.locator('#save-dialog').waitFor({state:'hidden'});
    await p.locator('#export-clip').click();
    const jsonFile = p.waitForEvent('download');
    await p.locator('[data-format=json]').click();
    const path = await (await jsonFile).path();
    const rec = JSON.parse(await fs.readFile(path,'utf8'));
    assert.equal(rec.analysis.reps.length,2);
    await nav('Analysis History');
    await p.locator('#analysis-file').setInputFiles({name:'prior-barline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rec))});
    await p.waitForFunction(()=>document.querySelectorAll('.session-row').length===2);
    await p.locator('#analysis-file').setInputFiles({name:'prior-barline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rec))});
    await p.getByText('This analysis is already saved here.').waitFor();
    for (const check of await p.locator('.session-row input').all()) await check.check();
    await p.locator('#compare-sessions').click();
    await p.locator('#comparison-results').getByLabel('Set 2 repetition').selectOption('1');
    await p.locator('#comparison-results').getByLabel('Comparison curve').selectOption('velocity');
    assert.match(await text('#comparison-results'),/Both repetitions need a reliable calibrated ascent/);
    await p.locator('#comparison-results').getByLabel('Comparison curve').selectOption('hip');
    assert.ok(await p.locator('#comparison canvas').isVisible());
    await p.locator('.session-row').first().getByRole('button',{name:'Open',exact:true}).click();
    await p.getByRole('button',{name:'Rep 2',exact:true}).waitFor();
    assert.ok(p.url().endsWith('#form'));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
    await nav('Analysis History');
    const original = {...rec, id:'standalone', title:'Copied upload', exercise:'Standalone upload', sample:false, hasVideo:true,
      date:'2026-11-18', createdAt:'2026-11-18T12:00:00Z', enteredReps:2, weight:20};
    // Seed a standalone library in this isolated browser context with a real MP4 blob.
    await p.evaluate(async record => {
      const blob = await (await fetch('analysis/media/sample-squat.mp4')).blob();
      const db = await new Promise((resolve,reject) => {
        const open = indexedDB.open('barline-squat',1);
        open.onupgradeneeded = () => {open.result.createObjectStore('lifts',{keyPath:'id'});open.result.createObjectStore('blobs');};
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const tx = db.transaction(['lifts','blobs'],'readwrite');
      tx.objectStore('lifts').add(record);
      tx.objectStore('blobs').add(blob,record.id + ':video');
      await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
      db.close();
    }, original);
    await p.locator('.library-copy summary').click();
    await p.locator('#copy-videos').check();
    await p.locator('#copy-sessions').click();
    const copied = p.locator('.session-row').filter({hasText:'Standalone upload'});
    await copied.getByRole('button',{name:'Open',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#clip-title').textContent=== 'Copied upload' && !document.querySelector('#tracking-tools').disabled && location.hash==='#form');
    await nav('Analysis History');
    await p.locator('#copy-sessions').click();
    await p.getByText('Copied 0 analyses. Skipped 1 existing or incompatible records.').waitFor();
    assert.equal(await p.locator('.session-row').count(),3);
    await p.setViewportSize({width:1280,height:800});
    await nav('Form Analysis');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),1280);
    assert.deepEqual(errors,[]);
    assert.ok(!requests.some(url=>url.startsWith('http') && !url.startsWith(origin)));
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('strength-hq-block1-v1'))[0].id),'prior');
    console.log(engine.name(),'passed training targets, backups, theme, five calculators, lazy loading, rep playback, migration and comparisons.');
  } finally { await b.close(); }
}
smoke().catch(error=>{console.error(error);process.exitCode=1;});
