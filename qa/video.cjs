const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.BASE_URL || 'http://127.0.0.1:3000/';
const selectedBrowser = process.env.BROWSER === 'webkit' ? webkit : chromium;
(async () => {
  const b = await selectedBrowser.launch(selectedBrowser === chromium ? { executablePath: process.env.CHROMIUM } : {});
  try {
    const p = await b.newPage({ ...devices['iPhone 13'], acceptDownloads: true });
    const outside = [];
    const errors = [];
    p.on('request', r => { if (r.url().startsWith('http') && !r.url().startsWith(origin)) outside.push(r.url()); });
    p.on('pageerror', e => errors.push(e.message));
    assert.equal((await p.goto(origin+'#form')).status(), 200);
    await p.getByRole('button', { name: 'Rep 2', exact: true }).waitFor();
    await p.locator('#graph-mode').selectOption('velocity');
    assert.match(await p.locator('#chart-empty').innerText(), /Calibrate the plate/);
    await p.getByRole('button', { name: 'Rep 1', exact: true }).click();
    await p.waitForFunction(() => !document.querySelector('#video').seeking);
    await p.locator('#tracking-tools').click();
    await p.locator('#plate-size').fill('400');
    await p.locator('#mark-rim').click();
    const box = await p.locator('#overlay').boundingBox();
    await p.mouse.click(box.x + 244 / 602 * box.width, box.y + 506 / 800 * box.height);
    await p.locator('#more-metrics summary').click();
    let metrics = await p.locator('#secondary-metrics').innerText();
    assert.match(metrics, /Avg\. concentric velocity\n\d+\.\d+ m\/s/);
    assert.match(metrics, /Peak concentric velocity\n\d+\.\d+ m\/s/);
    assert.equal(await p.locator('#chart-empty').isVisible(), false);
    assert.match(await p.locator('#chart-legend').innerText(), /possible sticking point/);
    const note = p.locator('#observations button').filter({ hasText: 'Possible sticking point' });
    assert.match(await note.innerText(), /0:02\.96/);
    await note.click();
    await p.waitForFunction(() => {
      const v = document.querySelector('#video');
      return !v.seeking && Math.abs(v.currentTime - 2.96) < .02;
    });
    await p.getByRole('button', { name: 'Rep 2', exact: true }).click();
    metrics = await p.locator('#secondary-metrics').innerText();
    assert.match(metrics, /Velocity loss\n19\.9% · vs Rep 1/);
    await p.locator('#export-clip').click();
    const csvPromise = p.waitForEvent('download');
    await p.getByRole('button', { name: 'Download CSV', exact: true }).click();
    const csv = await fs.readFile(await (await csvPromise).path(), 'utf8');
    assert.match(csv, /concentric_velocity_m_s,rep_velocity_loss_pct,rep_velocity_reference,rep_sticking_time_s,plate_provisional/);
    assert.ok(csv.split('\r\n').some(row => row.startsWith('6,2,') && row.endsWith(',1,6,0')));
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
    if (process.env.CLIPPED_VIDEO) {
      const chooser = p.waitForEvent('filechooser');
      await p.getByRole('button', { name: 'Upload video', exact: true }).click();
      await (await chooser).setFiles(process.env.CLIPPED_VIDEO);
      await p.locator('#tools-dialog').waitFor();
      await p.locator('#side-view').check();
      await p.locator('#run-analysis').click();
      await p.getByRole('button', { name: 'Rep 1 · Incomplete', exact: true }).waitFor({ timeout: 90000 });
      assert.match(await p.locator('#observations').innerText(), /clip ends before a standing finish/);
    }
    assert.deepEqual(outside, []);
    assert.deepEqual(errors, []);
    console.log(selectedBrowser.name(), 'passed the velocity chart, sticking-point seek, velocity loss, CSV and mobile layout');
  } finally { await b.close(); }
})().catch(err => { console.error(err); process.exit(1); });
