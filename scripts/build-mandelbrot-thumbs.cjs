/* Lager miniatyrbildene i galleriet på Mandelbrot-siden, med sidens egen motor og palettene fra gallery.js.
   node scripts/build-mandelbrot-thumbs.cjs [id …]   (uten id: alle) */
const http = require('http'), fs = require('fs'), path = require('path'), {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'assets/matematikk/mandelbrot/steder'), wanted = process.argv.slice(2);
const TYPE = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const server = http.createServer((q, s) => fs.readFile(path.join(root, q.url.split('?')[0]), (e, d) => { s.writeHead(e ? 404 : 200, {'content-type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream'}); s.end(e ? '' : d); }));
(async () => {
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), base = `http://localhost:${server.address().port}`;
  const page = await browser.newPage({viewport: {width: 800, height: 500}}); await page.route(u => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), r => r.abort());
  await page.goto(base + '/prototyper/mandelbrot.html'); await page.waitForFunction(() => window.fraktal); await page.keyboard.press('f');
  const {GALLERY} = await import('../assets/matematikk/mandelbrot/gallery.js');
  for (const g of GALLERY.filter(g => !wanted.length || wanted.includes(g.id))) {
    await page.evaluate(async g => { const {parse} = await import('/assets/matematikk/mandelbrot/math.js?v=1'); fraktal.setLook({palette: g.palette, phase: 0, density: 1, relief: .6}); fraktal.jump({formula: g.formula, re: parse(g.re), im: parse(g.im), span: +g.span, juliaRe: +(g.juliaRe || 0), juliaIm: +(g.juliaIm || 0)}, g.iterations, g.period); }, g);
    await page.waitForTimeout(100); await page.waitForFunction(() => !fraktal.busy && fraktal.layers.length && !fraktal.ghost && fraktal.tone.width === fraktal.goalTone.width, null, {timeout: 170000});
    const url = await page.evaluate(async () => (await fraktal.image(304, 190, 10, () => {})).toDataURL('image/webp', .86)), bytes = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(out, g.id + '.webp'), bytes); console.log(g.id, bytes.length);
  }
  await browser.close(); server.close();
})();
