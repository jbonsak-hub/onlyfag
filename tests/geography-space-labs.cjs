// Run against the actual Vær og klima menu, including the shared mobile shell.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:58390';

(async () => {
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader'],
    ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {})
  });
  try {
    for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      await page.goto(base + '/geografi.html#system');
      async function activeFrame() {
        const handle = await page.waitForSelector('#geo-space-lab-frame');
        return handle.contentFrame();
      }
      async function pick(tab) {
        if (viewport.width < 600) await page.getByRole('button', { name: 'Fagmeny' }).click();
        const item = page.locator('[data-space-tab="' + tab + '"]');
        if (!(await item.isVisible())) await page.locator('.menu-header').filter({ hasText: 'Vær og klima' }).click();
        await item.click();
        return activeFrame();
      }
      async function fits(frame) {
        await frame.waitForFunction(() =>
          Math.abs(document.body.getBoundingClientRect().height - innerHeight) < 2 &&
          document.documentElement.scrollWidth <= innerWidth + 1
        );
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }

      const system = await activeFrame();
      await system.locator('#sysDay').filter({ hasText: /Dag/ }).waitFor();
      const scales = system.locator('#sysScale button');
      assert.deepEqual(await scales.allTextContents().then(arr => arr.map(s => s.trim())), ['Forstørret modell','Reelle størrelser']);
      await scales.last().click();
      assert.equal(await scales.last().getAttribute('aria-pressed'), 'true');
      await system.locator('#realNote').waitFor();
      await system.locator('#sysEarth').click();
      await fits(system);

      const season = await pick('seasons');
      await season.locator('#seasonScene canvas').waitFor();
      await season.locator('#seasonGround').click();
      await season.locator('#seasonGroundPathKey').waitFor();
      await season.locator('#seasonSpace').click();
      await season.locator('#fluxDaily').click();
      await season.locator('#seasonYearChart').waitFor();
      await fits(season);

      const cycles = await pick('milankovitch');
      await cycles.locator('#play:enabled').waitFor();
      assert.equal(await cycles.locator('details').first().getAttribute('open'), null);
      const combined = cycles.getByRole('button', { name: 'Samlet effekt' });
      await combined.click();
      await cycles.waitForFunction(() => document.querySelector('#effect-value').textContent.includes('°C'));
      assert.equal(await cycles.locator('#time').inputValue(), '-125');
      const readings = () => cycles.evaluate(() => ['orbital', 'effect', 'proxy'].map(key => {
        const text = document.getElementById(key + '-value').textContent;
        return Number.parseFloat(text.replace('−', '-').replace(',', '.'));
      }));
      // Interglacial and glacial reference values for Berger insolation, Dome C and LR04.
      const [warmSun, warmTemp, warmIce] = await readings();
      assert.equal(warmSun, 534);
      assert.ok(Math.abs(warmTemp - 1.13) < 0.11);
      assert.equal(warmIce, 3.14);
      await fits(cycles);
      const modelBox = await cycles.locator('.model').boundingBox();
      const plotBox = await cycles.locator('#orbital-plot').boundingBox();
      if (viewport.width > 1000) assert.ok(plotBox.x >= modelBox.x + modelBox.width - 1);
      else assert.ok(plotBox.y >= modelBox.y + modelBox.height - 1);
      await cycles.locator('#time').fill('-20');
      const [coldSun, coldTemp, coldIce] = await readings();
      assert.equal(coldSun, 474);
      assert.ok(Math.abs(coldTemp + 9.24) < 0.11);
      assert.equal(coldIce, 4.99);
      await cycles.locator('#time').fill('10');
      assert.ok(Number.isFinite((await readings())[0]));
      assert.ok((await readings()).slice(1).every(Number.isNaN));

      await cycles.getByRole('button', { name: 'Aksehelning' }).click();
      await cycles.locator('#time').fill('-40');
      await cycles.waitForFunction(() => document.querySelector('#orbital-value').textContent.includes('°'));
      assert.equal(await cycles.locator('svg.plot:visible .cursor').count(), 2);
      await combined.click();
      assert.equal(await cycles.locator('#time').inputValue(), '-40');
      await cycles.getByRole('button', { name: 'Aksehelning' }).click();
      await cycles.locator('#advanced > summary').click();
      await cycles.locator('#comparison').selectOption('proxy');
      await fits(cycles);
      await cycles.locator('#advanced > summary').click();
      await fits(cycles);

      const again = await pick('system');
      assert.equal(await again.locator('#sysScale button').last().getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('#klima-romlab iframe:visible').count(),1);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS geography space labs, compact controls, shared time, responsive embeds and menu state');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
