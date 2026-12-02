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
      let desktopTools;
      await page.goto(new URL('/', base).href);
      for (const [route, subject] of Object.entries(hubs)) {
        await page.getByRole('link', {name: subject, exact: true}).click();
        await page.waitForURL('**/' + route + '.html');
        await page.locator('[data-info-trigger] .of-icon').first().waitFor({state: 'attached'});
        const collapse = page.locator('[data-nav-collapse]');
        if (width > 860) {
          const nav = page.locator('[data-subject-nav]');
          const original = await nav.boundingBox();
          await collapse.focus();
          await page.keyboard.press('Enter');
          assert.equal(await nav.isVisible(), false, route + ' still has an open sidebar');
          assert.equal(await collapse.getAttribute('aria-expanded'), 'false');
          assert.equal((await collapse.boundingBox()).x, 0);
          if (route === 'fysikk2') {
            await page.reload();
            await page.getByRole('button', {name:'Vis sidemenyen'}).waitFor();
            assert.equal(await nav.isVisible(), false);
            await collapse.focus();
          }
          await page.keyboard.press('Space');
          assert.equal((await nav.boundingBox()).width, original.width);
          assert.equal(await collapse.getAttribute('aria-expanded'), 'true');
        } else {
          assert.equal(await collapse.isVisible(), false, 'Mobile has its own Fagmeny button');
        }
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
        // Inspect the actual line boxes. Long topic names must clear their icon
        // on every wrapped line, even when a subject loads additional styles.
        const rows = await page.locator('[data-subject-nav] [data-nav-icon]').evaluateAll(items => items.map(row => {
          const icon = row.querySelector('.of-topic-icon').getBoundingClientRect();
          const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
          const gaps = [];
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.textContent.trim() || node.parentElement.closest('svg')) continue;
            const range = new Range();
            range.selectNodeContents(node);
            for (const line of range.getClientRects()) {
              if (line.width) gaps.push(line.left - icon.right);
            }
          }
          return {name: row.innerText.trim(), width: icon.width, gaps};
        }));
        assert.equal(rows.length, {fysikk2: 6, matematikk: 4, geografi: 7, naturfag: 3}[route]);
        for (const row of rows) {
          assert.equal(row.width, 17);
          assert(row.gaps.length && row.gaps.every(gap => gap >= 10), route + ' overlaps ' + row.name);
        }
        const menuSurface = page.locator('[data-subject-nav]');
        const expectedTheme = route === 'fysikk2' ? 'rgb(25, 34, 30)' : 'rgb(233, 237, 230)';
        assert.equal(await menuSurface.evaluate(el => getComputedStyle(el).backgroundColor), expectedTheme);
        const toolbar = menuSurface.getByRole('group', {name: 'Sideverktøy', exact: true});
        const print = toolbar.getByRole('button', {name: 'Skriv ut', exact: true});
        const full = toolbar.getByRole('button', {name: 'Fullskjerm', exact: true});
        assert.ok(await print.isVisible() && await full.isVisible());
        if (width > 860) {
          const rects = [await print.boundingBox(), await full.boundingBox()];
          if (desktopTools) assert.deepEqual(rects, desktopTools, 'Toolbar moved on ' + route);
          else desktopTools = rects;
        }
        const back = page.getByRole('link', {name: 'Til hovedsiden for OnlyFag'}).first();
        await back.click();
        await page.waitForURL(url => url.pathname === '/');
        await page.getByRole('navigation', {name: 'Fag', exact: true}).waitFor();
        assert.equal(await page.locator('h1 img, [data-info-trigger]').count(), 0);
      }
      await context.close();
      console.log('Navigation and side information passed at', width, '×', height);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
