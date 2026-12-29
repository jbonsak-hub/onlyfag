// The still image shown until the globe is ready, drawn by the globe itself.
// Serve the repository root on :8000 (or set BASE_URL), then
//   node scripts/build-globe-poster.mjs poster.png
// and save it as assets/geography/physical-globe/poster.webp (quality 84).
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:8000';
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:960,height:960}});
  await page.route('**/__poster', route => route.fulfill({contentType:'text/html',body:'<canvas style="width:960px;height:960px"></canvas>'}));
  await page.goto(base+'/__poster');
  const png = await page.evaluate(async () => {
    const folder = '/assets/geography/physical-globe/';
    const {createTiles} = await import(folder+'tiles.js');
    const {composition} = await import(folder+'lab.js');
    const canvas = document.querySelector('canvas');
    const gl = canvas.getContext('webgl2',{premultipliedAlpha:false,preserveDrawingBuffer:true});
    // The published JB percentages: 109, 35, 60, 78, 128 and 55.
    const effects = {layers:new Float32Array([1.09,.35,.6,.78]),landStyle:new Float32Array([1.28,.55])};
    const globe = createTiles(gl,{canvas,radiusFraction:.3728,composition,effects,redraw(){}});
    const draw = () => globe.draw(47*Math.PI/180,16*Math.PI/180,1,{ratio:1,moving:false});
    while (!globe.complete || globe.busy) {draw();await new Promise(done=>setTimeout(done,60));}
    await new Promise(done=>setTimeout(done,500));
    draw();
    return canvas.toDataURL('image/png').split(',')[1];
  });
  writeFileSync(process.argv[2],Buffer.from(png,'base64'));
} finally { await browser.close(); }
