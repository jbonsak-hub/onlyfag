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
      await cycles.waitForFunction(() => window.milankovitch?.scene?.klar && milankovitch.H);
      // Sun at midsummer 65° N and ice on land today, in the last interglacial and in the last ice age.
      const reading = async time => cycles.evaluate(t => {
        milankovitch.velgModus('historie'); milankovitch.spill(false); milankovitch.tidspunkt(t);
        return [milankovitch.H.sol(t), document.getElementById('k-is').textContent];
      }, time);
      const warm = await reading(-125), cold = await reading(-20);
      assert.ok(Math.abs(warm[0] - 534) < 1.5, 'interglacial sun ' + warm);
      assert.ok(Math.abs(cold[0] - 474) < 1.5, 'glacial sun ' + cold);
      assert.match(cold[1], /9\d % av siste istid/);
      await fits(cycles);
      await cycles.locator('.modus [data-modus=proev]').click();
      await cycles.locator('#s-helning').fill('24.5');
      await cycles.waitForFunction(() => document.querySelector('#v-helning').textContent === '24,5°');
      await fits(cycles);
      await pick('seasons');
      const back = await pick('milankovitch');
      assert.equal(await back.locator('#v-helning').textContent(), '24,5°');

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
