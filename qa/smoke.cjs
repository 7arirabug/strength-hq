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
    await p.clock.setFixedTime(new Date('2026-12-28T12:00:00'));
    await p.goto(origin);
    await nav('Training');
    assert.equal(await p.locator('.week button').count(),7);
    assert.equal(await p.title(),'Over 9000');
    const hall=p.locator('#hall');
    await hall.locator('img').evaluate(img=>img.decode());
    const checkHall=async()=>{
      assert.ok(await hall.evaluate(el=>el.offsetWidth===innerWidth));
      await hall.locator('svg').click();
      await p.locator('#sheet .panorama').evaluate(img=>img.decode());
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
      await p.locator('#sheet [data-close]').click();
    };
    await checkHall();
    for (const [i,name] of ['push','legs','rest','pull','legs'].entries()) {
      await p.locator('.week button').nth(i).click();
      const art=p.locator('.hero img');
      assert.match(await art.getAttribute('src'),new RegExp(name+'[.]webp$'));
      await art.evaluate(img=>img.decode());
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    }
    await p.locator('.week button').first().click();
    assert.match(await p.locator('.lift').filter({hasText:'Pec deck'}).innerText(),/Optional/i);
    await p.locator('.lift').filter({hasText:'Cheat EZ-bar curl'}).click();
    assert.match(await text('#sheet'),/3–5 seconds/);
    assert.match(await text('#sheet'),/Added kg/i);
    assert.equal(await p.locator('#sheet [name=weight]').inputValue(),'25');
    await p.locator('#sheet [name=count]').fill('5');
    await p.locator('#sheet [name=effort]').fill('8');
    assert.match(await text('#sheet output'),/Check control/);
    await p.locator('#sheet [data-close]').click();
    await p.locator('.week button').nth(1).click();
    assert.match(await text('#view'),/Band-assisted teardrop squats/);
    assert.match(await text('#view'),/Tibialis raises/);
    await p.locator('.lift').filter({hasText:'teardrop squats'}).first().click();
    assert.match(await text('#sheet'),/1 × 15 · RPE 7/);
    assert.equal(await p.locator('#sheet [name=weight]').count(),0);
    await p.locator('#sheet [data-close]').click();
    await p.locator('.week button').nth(3).click();
    assert.match(await text('[data-lift="0"]'),/Top set · Neutral grip/);
    assert.match(await text('[data-lift="1"]'),/3 × 4–6/);
    assert.match(await text('#view'),/Chest-supported rows/);
    assert.match(await text('#view'),/Golden Grip Thumb War/);
    await p.locator('.lift').filter({hasText:'Neutral-grip lat pulldown'}).click();
    assert.match(await text('#sheet'),/2 × 8–12 · RPE 8/);
    await p.locator('#sheet [name=variant]').selectOption('pullover');
    assert.match(await text('#sheet'),/2 × 12–15 · RPE 8–9/);
    assert.equal(await p.locator('#sheet [name=count]').count(),2);
    await p.locator('#sheet [data-close]').click();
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
    assert.match(await text('#view'),/45–75 min/);
    await p.locator('[data-art=climb]').click();
    await sheet.locator('.poster').evaluate(img=>img.decode());
    await sheet.locator('[data-close]').click();
    await p.locator('[data-mode=away]').click();
    await p.locator('.week button').nth(3).click();
    assert.doesNotMatch(await text('#view'),/hammer|cheat/i);
    await p.locator('.lift').filter({hasText:'Strict EZ-bar curls'}).click();
    assert.match(await text('#sheet'),/2 × 8–12 · RPE 8–9/);
    assert.match(await text('#sheet'),/Added kg/i);
    assert.equal(await p.locator('#sheet [name=sets]').count(),0);
    assert.equal(await p.locator('#sheet [name=count]').count(),2);
    await p.locator('#sheet [data-close]').click();
    await p.locator('.lift').filter({hasText:'Incline machine chest press'}).click();
    await p.locator('#sheet [name=sets]').selectOption('2');
    assert.equal(await p.locator('#sheet [name=count]').count(),2);
    await p.locator('#sheet [data-close]').click();
    await p.locator('.week button').first().click();
    await p.locator('[data-effort=normal]').click();
    await p.locator('[data-climb=yes]').click();
    assert.doesNotMatch(await text('#view'),/Farmer’s carries/);
    assert.match(await text('#view'),/45–60 min/);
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
    await sheet.locator('[data-close]').click();
    await p.setViewportSize({width:1280,height:800});
    await checkHall();
    await nav('Training');
    assert.ok(!requests.some(url=>/sample-squat|sample-data|vendor\/mediapipe|barline|\/analysis\//.test(url)));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),1280);
    assert.deepEqual(errors,[]);
    assert.ok(!requests.some(url=>url.startsWith('http') && !url.startsWith(origin)));
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('strength-hq-block1-v1'))[0].id),'prior');
    console.log(engine.name(),'passed training targets, exercise artwork, backups and five calculators.');
  } finally { await b.close(); }
}
smoke().catch(error=>{console.error(error);process.exitCode=1;});
