// Real multi-touch input on a phone-sized viewport, including individual finger lifts.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 0.5, `${message}: expected ${expected}, got ${actual}`);
}

async function camera(page) {
  return page.evaluate(() => {
    const sample = BY_KEY.get('36-55');
    const is3D = state.mode === '3d';
    const point = is3D ? topCenter3D(sample) : screenPos(sample);
    return {
      x: point.x, y: point.y, scale: is3D ? state.scale3D : state.scale,
      angle: state.angle, tilt: state.tilt, selected: state.selected?.key,
      pageZoom: visualViewport.scale
    };
  });
}

async function exercise(page, client, mode) {
  const box = await page.locator('#chart').boundingBox();
  const touch = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  const finger = (id, x, y) => ({ id, x: box.x + x, y: box.y + y });
  const cx = Math.round(box.width * 0.43), cy = Math.round(box.height * 0.56);
  const start = [finger(1, cx - 36, cy), finger(2, cx + 36, cy)];
  const spread = [finger(1, cx + 12 - 54, cy - 14), finger(2, cx + 12 + 54, cy - 14)];
  const before = await camera(page);

  await touch('touchStart', start);
  await touch('touchMove', spread);
  // WebKitGTK can additionally send a horizontal wheel event for the same two contacts.
  await client.send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', x: box.x + cx, y: box.y + cy, deltaX: 12, deltaY: 0
  });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  let after = await camera(page);
  assert.ok(Math.abs(after.scale / before.scale - 1.5) < 0.01, `${mode}: finger separation controls zoom`);
  close(after.x, cx + 12 + 1.5 * (before.x - cx), `${mode}: horizontal pinch anchor`);
  close(after.y, cy - 14 + 1.5 * (before.y - cy), `${mode}: vertical pinch anchor`);
  assert.equal(after.angle, before.angle, 'Pinching must preserve the viewpoint');
  assert.equal(after.tilt, before.tilt);
  assert.equal(after.pageZoom, before.pageZoom);

  await touch('touchMove', start);
  await touch('touchEnd', [start[1]]);
  const restored = await camera(page);
  close(restored.x, before.x, `${mode}: reversed horizontal zoom`);
  close(restored.y, before.y, `${mode}: reversed vertical zoom`);
  close(restored.scale, before.scale, `${mode}: reversed scale`);

  await touch('touchMove', [finger(1, cx - 36 + 15, cy + 12)]);
  await touch('touchEnd', []);
  after = await camera(page);
  close(after.scale, before.scale, 'One finger must stop zooming');
  if (mode === '2d') {
    close(after.x - restored.x, 15, 'The remaining finger continues panning horizontally');
    close(after.y - restored.y, 12, 'The remaining finger continues panning vertically');
  } else {
    assert.notEqual(after.angle, restored.angle, 'The remaining finger continues rotating the chart');
  }
  assert.equal(after.selected, before.selected, 'The pinch must not select a nuclide');

  await touch('touchStart', start);
  await touch('touchCancel', []);
  const tap = await page.evaluate(() => {
    const bounds = canvas.getBoundingClientRect();
    for (const nuclide of NUC) {
      const pos = state.mode === '3d' ? topCenter3D(nuclide) : screenPos(nuclide);
      const offset = state.mode === '2d' ? state.scale / 2 : 0;
      const x = Math.round(pos.x + offset + bounds.x), y = Math.round(pos.y + offset + bounds.y);
      if (x < 28 || x > innerWidth - 30 || y < 35 || y > innerHeight - 35 ||
          document.elementFromPoint(x, y) !== canvas) continue;
      const hit = pickAt(x, y).x;
      const otherX = [x + 30, x - 30].find(value => document.elementFromPoint(value, y) === canvas);
      if (hit && hit !== state.selected && otherX !== undefined) return { x, y, otherX, key: hit.key };
    }
    throw new Error('No visible nuclide to tap');
  });
  const onNuclide = { id: 1, x: tap.x, y: tap.y };
  const beside = { id: 2, x: tap.otherX, y: tap.y };
  await touch('touchStart', [onNuclide, beside]);
  await touch('touchEnd', [beside]);
  await touch('touchEnd', []);
  assert.equal((await camera(page)).selected, before.selected, 'Lifting two fingers over a nuclide must not count as a tap');
  await page.touchscreen.tap(tap.x, tap.y);
  assert.equal((await camera(page)).selected, tap.key, `${mode}: a new tap works after touch cancellation`);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true
    });
    const url = 'http://chart.test/data/fysikk2/nuklidekart.html';
    const html = path.resolve(__dirname, '../data/fysikk2/nuklidekart.html');
    await page.route('**/*', route => route.request().url() === url
      ? route.fulfill({ path: html, contentType: 'text/html; charset=utf-8' })
      : route.abort());
    await page.goto(url);
    await page.waitForFunction(() => state.initialized);
    const client = await page.context().newCDPSession(page);
    // With the details drawer open, the tall strip beside it still accepts a pinch.
    await page.locator('#details-toggle[aria-expanded=false]').tap();
    const strip = await page.locator('#chart').boundingBox();
    const x = Math.round(strip.x + 42), y = Math.round(strip.y + strip.height / 2);
    const vertical = gap => [{ id: 1, x, y: y - gap }, { id: 2, x, y: y + gap }];
    const initial = await camera(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: vertical(28) });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: vertical(49) });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.ok(Math.abs((await camera(page)).scale / initial.scale - 1.75) < 0.01, 'A vertical pinch works beside the open details');
    await page.locator('#details-toggle[aria-expanded=true]').tap();
    await page.locator('#reset-view').tap();
    await exercise(page, client, '2d');
    await page.locator('#view-toggle').tap();
    await exercise(page, client, '3d');
    console.log('Phone pinch, midpoint translation, pinch reversal, continued drag and tap after cancellation passed in 2D and 3D.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
