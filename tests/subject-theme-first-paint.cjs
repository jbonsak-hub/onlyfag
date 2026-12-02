// Hold the document after the menu, when Chromium can paint but the rest of the page has not arrived.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json' };
let pendingDocument;
let holdMenu = true;
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const data = fs.readFileSync(file);
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    if (!holdMenu || !['/geografi.html', '/naturfag.html'].includes(pathname)) return res.end(data);
    const html = data.toString('utf8');
    const contentStart = html.indexOf('<main ');
    assert.ok(contentStart > html.indexOf('</nav>'), 'Expose the desktop and mobile menus before holding the rest of the page.');
    res.write(html.slice(0, contentStart));
    pendingDocument = () => res.end(html.slice(contentStart));
  } catch {
    res.writeHead(404).end();
  }
});

// Read the displayed canvas, including body, sidebar and compositor backgrounds.
// Multiple points in the empty content area avoid depending on one exact theme color.
async function backgroundLevel(page, clip) {
  // The normal screenshot helper waits for fonts, which may require the rest of the HTML.
  const session = await page.context().newCDPSession(page);
  const { data } = await session.send('Page.captureScreenshot', clip ? { clip: { ...clip, scale: 1 } } : {});
  await session.detach();
  return page.evaluate(async base64 => {
    const blob = await (await fetch('data:image/png;base64,' + base64)).blob();
    const image = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    image.close();
    const points = [[.65, .4], [.8, .72], [.52, .83], [.93, .93], [.9, .15]];
    const levels = points.map(([x, y]) => {
      const [r, g, b] = ctx.getImageData(Math.floor(x * canvas.width), Math.floor(y * canvas.height), 1, 1).data;
      return .2126 * r + .7152 * g + .0722 * b;
    });
    return Math.round(levels.sort((a, b) => a - b)[2]);
  }, data);
}

async function check(browser, origin, subject, pref, viewport) {
  const geo = subject === 'geografi';
  const dark = pref === 'dark';
  const storage = pref === null ? [] : [{
    name: geo ? 'geoDarkMode' : 'chemTheme',
    value: geo ? (dark ? '1' : '0') : pref
  }];
  const context = await browser.newContext({
    viewport, colorScheme: 'dark', reducedMotion: 'reduce',
    storageState: { cookies: [], origins: [{ origin, localStorage: storage }] }
  });
  try {
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin + '/' + subject + '.html', { waitUntil: 'commit' });
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0, null, { timeout: 10000 });
    const level = await backgroundLevel(page);
    const label = subject + ' ' + (pref || 'default') + ' ' + viewport.width + 'px';
    assert.ok(dark ? level < 80 : level > 175, label + ' painted background brightness ' + level + ' before the document finished.');
    pendingDocument();
    pendingDocument = null;
    await page.waitForLoadState('domcontentloaded');
    assert.equal(await page.locator('body').evaluate((body, cls) => body.classList.contains(cls), geo ? 'dark-mode' : 'dark'), dark, label + ' restored the requested theme.');
    console.log(label + ': first visible background ' + level + '/255');
  } finally {
    pendingDocument?.();
    pendingDocument = null;
    await context.close();
  }
}

async function checkWaveFrame(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, colorScheme: 'light',
    storageState: { cookies: [], origins: [{ origin, localStorage: [{ name: 'chemTheme', value: 'dark' }] }] }
  });
  let resume;
  const scriptGate = new Promise(resolve => { resume = resolve; });
  try {
    const page = await context.newPage();
    await page.route(/^https:\/\//, route => route.abort());
    await page.route('**/bolger-straling/entry.js*', async route => {
      await scriptGate;
      await route.continue();
    });
    const moduleRequest = page.waitForRequest('**/bolger-straling/entry.js*');
    await page.goto(origin + '/naturfag.html#waves/em/fagstoff', { waitUntil: 'commit' });
    const frame = (await moduleRequest).frame();
    await frame.waitForFunction(() => document.body && [...document.styleSheets].some(sheet => sheet.href?.includes('/embedded.css')));
    await frame.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const bounds = await page.locator('#waves-module-frame').boundingBox();
    assert.ok(bounds && bounds.height > 0, 'The lesson frame is visible.');
    const level = await backgroundLevel(page, bounds);
    assert.ok(level < 80, 'The embedded lesson painted brightness ' + level + ' while its module script was still loading.');
    resume();
    await frame.locator('.content-section').first().waitFor();
    console.log('Embedded waves lesson: background ' + level + '/255 while the module script was pending');
  } finally {
    resume();
    await context.close();
  }
}

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE });
  try {
    for (const subject of ['geografi', 'naturfag']) {
      for (const width of [1280, 390]) {
        for (const pref of ['dark', 'light', null]) await check(browser, origin, subject, pref, { width, height: 800 });
      }
    }
    holdMenu = false;
    await checkWaveFrame(browser, origin);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
