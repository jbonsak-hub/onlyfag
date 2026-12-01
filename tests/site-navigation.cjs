// Run against a locally served copy using BASE_URL and a Playwright installation.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:8000');
const hubs = {
  naturfag: 'Naturfag',
  fysikk2: 'Fysikk',
  geografi: 'Geografi',
  matematikk: 'Matematikk'
};

async function checkInfo(page, name) {
  const trigger = page.locator('[data-info-trigger]:visible').first();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name, exact: true });
  await dialog.waitFor();
  assert.equal(await dialog.locator('footer').innerText(), 'Jack Bonsak, Elvebakken vgs');
  assert.ok((await dialog.locator('p').innerText()).trim().length > 10);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state: 'hidden'});
  assert.ok(await trigger.evaluate(button => button === document.activeElement));
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE});
  try {
    for (const [width, height] of [[1366,768], [820,650], [320,568]]) {
      const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'});
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === base.origin || ['data:', 'blob:'].includes(url.protocol) ? route.continue() : route.abort();
      });
      const page = await context.newPage();
      for (const [route, subject] of Object.entries(hubs)) {
        await page.goto(new URL('/', base).href);
        await page.getByRole('link', {name: subject, exact: true}).click();
        await page.waitForURL('**/' + route + '.html');
        await page.locator('[data-info-trigger] .of-icon').first().waitFor({state: 'attached'});
        const home = page.locator('[data-subject-home]:visible').first();
        assert.equal(await home.innerText(), subject);
        assert.equal(new URL(await home.getAttribute('href'), page.url()).pathname, '/' + route + '.html');
        assert.equal(await page.locator('link[rel=icon][type="image/svg+xml"]').getAttribute('href'), '/favicon.svg');
        assert.ok(await page.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight + 1), route + ' needs scrolling');
        await checkInfo(page, subject);
        if (width <= 860) {
          const menu = page.getByRole('button', {name: 'Fagmeny', exact: true});
          await menu.click();
          assert.equal(await menu.getAttribute('aria-expanded'), 'true');
        } else {
          assert.equal(Math.round((await page.locator('[data-subject-nav]').boundingBox()).width), 248);
        }
        const back = page.getByRole('link', {name: 'Til hovedsiden for OnlyFag'}).first();
        await back.click();
        await page.getByRole('navigation', {name: 'Fag', exact: true}).waitFor();
        await checkInfo(page, 'OnlyFag');
      }
      await context.close();
      console.log('Navigation and side information passed at', width, '×', height);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
