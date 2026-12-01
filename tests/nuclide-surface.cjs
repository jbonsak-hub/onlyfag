// Check the visible WebGL cap against the legend and the chart's own hit test.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const url = 'http://chart.test/data/fysikk2/nuklidekart.html';
    const html = path.resolve(__dirname, '../data/fysikk2/nuklidekart.html');
    await page.route('**/*', route => route.request().url() === url
      ? route.fulfill({ path: html, contentType: 'text/html; charset=utf-8' })
      : route.abort());
    await page.goto(url);
    await page.waitForFunction(() => state.initialized);
    await page.locator('#view-toggle').click();
    await page.locator('#search-input').fill('Kr-91');
    await page.locator('#search-input').press('Enter');

    const { samples, expected, calls } = await page.evaluate(() => {
      const gl = glCanvas.getContext('webgl');
      if (!gl || glCanvas.hidden) throw new Error('WebGL renderer required');
      const calls = { drawArrays: 0, drawElements: 0, bufferData: 0, bufferSubData: 0 };
      for (const name of Object.keys(calls)) {
        const original = gl[name].bind(gl);
        gl[name] = (...args) => {
          calls[name]++;
          return original(...args);
        };
      }

      const swatch = document.querySelector('[data-type="betaMinus"] .swatch');
      const rgb = getComputedStyle(swatch).backgroundColor.match(/\d+/g).map(Number);
      const samples = [];
      // These viewpoints expose Kr-91 in the complete chart, with all neighbours present.
      for (const [azimuth, elevation] of [[3.3, .98], [1.6, 1.4], [0, 1.45], [-1.7, 1.4], [.7, Math.PI / 2]]) {
        state.angle = azimuth;
        state.tilt = elevation;
        draw();
        const { x, y } = topCenter3D(state.selected);
        const pixel = new Uint8Array(4);
        gl.readPixels(Math.floor(x * dpr), glCanvas.height - 1 - Math.floor(y * dpr),
          1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        samples.push({ azimuth, elevation, pixel: Array.from(pixel), picked: hit3D(x, y)?.key });
      }
      return { samples, expected: [...rgb, 255], calls };
    });

    for (const { azimuth, elevation, pixel, picked } of samples) {
      const view = `azimuth ${azimuth}, elevation ${elevation}`;
      assert.equal(picked, '36-55', `Kr-91 should be under the pointer at ${view}`);
      assert.deepEqual(pixel, expected, `Kr-91 should show its top colour at ${view}`);
    }
    assert.equal(calls.drawArrays + calls.drawElements, samples.length, 'One opaque pass per view');
    assert.equal(calls.bufferData + calls.bufferSubData, 0, 'Orbit should reuse uploaded buffers');
    console.log('Kr-91 cap colour, picking and buffered drawing passed in all five views.');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
