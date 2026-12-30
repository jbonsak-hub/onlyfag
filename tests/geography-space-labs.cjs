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
    // An optional width runs one size, so the sizes can run side by side.
    for (const viewport of [{ width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 390, height: 844 }].filter(v => !process.argv[2] || v.width === +process.argv[2])) {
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

      // The old addresses #system and #seasons open the matching part.
      const pressed = (frame, part) => frame.waitForFunction(p => window.himmelen?.scene?.klar && document.querySelector('.modus [data-modus=' + p + ']').getAttribute('aria-pressed') === 'true', part);
      const sky = await activeFrame();
      await pressed(sky, 'manen');
      await fits(sky);
      await page.evaluate(() => { location.hash = 'seasons'; });
      await pressed(sky, 'aret');
      await fits(sky);
      for (const part of ['dognet', 'formorkelser', 'oppdrag', 'aret']) {
        await sky.locator('.modus [data-modus=' + part + ']').evaluate(b => b.click());
        await pressed(sky, part);
        await fits(sky);
      }
      await sky.locator('#s-dag').fill('171.5');
      await sky.waitForFunction(() => document.querySelector('#t-dag').textContent === '18 t 50 min');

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
      await pick('himmelen');
      const back = await pick('milankovitch');
      assert.equal(await back.locator('#v-helning').textContent(), '24,5°');

      const again = await pick('himmelen');
      assert.equal(await again.locator('#t-dag').textContent(), '18 t 50 min');
      assert.equal(await page.locator('[data-space-tab]').count(), 4);
      // «Hva varmer verden?» keeps its old address and its place when students switch topics.
      await page.evaluate(() => { location.hash = 'klima-oppvarming'; });
      await page.waitForFunction(() => document.querySelector('#geo-space-lab-frame').title === 'Hva varmer verden?');
      const warming = await activeFrame();
      await warming.locator('#steg button').nth(5).click();
      await warming.locator('#kjor').click();
      await warming.waitForFunction(() => /over/.test(document.querySelector('#tekst').textContent));
      await fits(warming);
      assert.equal(await page.locator('.submenu-item.active').textContent(), 'Hva varmer verden?');
      assert.equal(await page.locator('#klima-romlab iframe:visible').count(),1);
      // «Havstrømmer» keeps its step when students look at another topic and come back.
      const sea = await pick('havstrommer');
      await sea.waitForFunction(() => window.havstrom?.sted[0], null, { timeout: 45000 });
      await fits(sea);
      await sea.locator('#modus [data-del=golf]').evaluate(b => b.click());
      await sea.waitForFunction(() => havstrom.sted[0] === 'golf');
      await fits(sea);
      await pick('klima-oppvarming');
      assert.deepEqual(await (await pick('havstrommer')).evaluate(() => havstrom.sted), ['golf', 0]);
      assert.equal(await page.locator('.submenu-item.active').textContent(), 'Havstrømmer');
      assert.equal(await page.locator('#klima-romlab iframe:visible').count(), 1);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS geography space labs, compact controls, shared time, responsive embeds and menu state');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
