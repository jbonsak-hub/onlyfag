/* Mandelbrot: GPU-regningen mot fasit, steder, lenker, styring, farger, bilde, reserveløsning og oppsett.
   node tests/mandelbrot.cjs [regning|dypt|styring|lenker|farger|mobil|reserve]   (uten argument: alt; delene kan kjøres samtidig)
   MANDELBROT_BILDER=mappe lagrer skjermbilder. */
const assert = require('assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), only = process.argv[2], shots = process.env.MANDELBROT_BILDER;
const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};
const server = http.createServer((q, s) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { s.writeHead(e ? 404 : 200, {'content-type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream'}); s.end(e ? '' : d); }));

(async () => {
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const errors = [];
  const open = async (hash = '', options = {}, query = '') => {
    const context = await browser.newContext({viewport: {width: 900, height: 620}, acceptDownloads: true, ...options}), p = await context.newPage();
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && !/Failed to load|GPU stall|GL Driver Message/.test(m.text())) errors.push(m.text()); });
    p.on('response', r => { if (r.status() > 399) errors.push(`${r.status()} ${r.url()}`); });
    await p.route(u => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), r => r.abort());
    await p.goto(`${base}/prototyper/mandelbrot.html${query}${hash}`); await p.waitForFunction(() => window.fraktal); return p;
  };
  const rest = (p, time = 45000) => p.waitForFunction(() => !fraktal.busy && fraktal.layers.length, null, {timeout: time});
  const view = p => p.evaluate(() => { const v = fraktal.view, k = 2 ** -1200, n = x => Number(x >> 1100n) * 2 ** -100; return {formula: v.formula, re: n(v.re), im: n(v.im), span: v.span}; });
  const shot = (p, name) => shots && p.screenshot({path: path.join(shots, name + '.png')});
  // Sammenligner bildet på skjermen med samme piksler regnet i JavaScript.
  const compare = (p, count) => p.evaluate(async count => {
    const M = await import('/assets/matematikk/mandelbrot/math.js?v=1'), l = fraktal.layers.at(-1), v = l, step = v.span / l.w, raw = fraktal.gpu.readData(l.samples[0]), nu = new Float32Array(raw.buffer);
    const q = M.precisionFor(step) + 32, ref = M.reference({formula: v.formula, cr: M.rescale(v.re, q), ci: M.rescale(v.im, q), p: q, maxIter: l.maxIter, juliaRe: v.juliaRe, juliaIm: v.juliaIm}), bla = step < 1e-8 ? M.buildBLA(ref, v.span, 1e-13) : null;
    const flip = v.formula === 'ship' ? -1 : 1, off = []; let wrong = 0, colors = new Set();
    for (let i = 0; i < count; i++) {
      const x = Math.floor((i * .7548776662 % 1) * l.w), y = Math.floor((i * .5698402910 % 1) * l.h), gpu = nu[(y * l.w + x) * 4], cpu = M.pixel(ref, bla, (x + .5 - l.w / 2) * step, (y + .5 - l.h / 2) * step * flip, step, l.maxIter)[0];
      if ((gpu < 0) !== (cpu < 0)) wrong++; else if (cpu >= 0) off.push(Math.abs(gpu - cpu) / Math.max(1, cpu)); colors.add(Math.round(gpu));
    }
    off.sort((a, b) => a - b); return {wrong: wrong / count, median: off[off.length >> 1] || 0, p90: off[Math.floor(off.length * .9)] || 0, levels: colors.size, mode: fraktal.mode(step)};
  }, count);

  const parts = {
    // Alle formlene og de tre regnemåtene (direkte, forskyvning, forskyvning med egen eksponent)
    regning: async () => {
      const p = await open('', {viewport: {width: 700, height: 420}});
      for (const [id, mode] of [['overview', 0], ['seahorse', 0], ['double', 1], ['carousel', 1], ['ship', 0], ['shipdeep1', 1], ['feather', 0], ['julia-dragon', 0]]) {
        await p.evaluate(async id => { const {GALLERY} = await import('/assets/matematikk/mandelbrot/gallery.js?v=1'), {parse} = await import('/assets/matematikk/mandelbrot/math.js?v=1'), g = GALLERY.find(g => g.id === id); fraktal.jump({...g, re: parse(g.re), im: parse(g.im), span: +g.span, juliaRe: +(g.juliaRe || 0), juliaIm: +(g.juliaIm || 0)}, g.iterations); }, id);
        await p.waitForTimeout(80); await rest(p); const r = await compare(p, 300);
        assert.equal(r.mode, mode, id); assert(r.wrong < .02 && r.median < 2e-4 && r.levels > 5, `${id} ${JSON.stringify(r)}`);
      }
    },
    dypt: async () => {
      const {GALLERY} = await import('../assets/matematikk/mandelbrot/gallery.js'), p = await open('', {viewport: {width: 620, height: 380}});
      for (const id of ['wreath', 'deep62', 'googol']) {
        const g = GALLERY.find(g => g.id === id);
        await p.evaluate(h => { location.hash = h; }, new URLSearchParams({formula: g.formula, re: g.re, im: g.im, span: g.span, iter: g.iterations, palette: g.palette}).toString());
        await p.waitForFunction(s => fraktal.view.span === s, +g.span); await rest(p); const r = await compare(p, 60);
        assert.equal(r.mode, 2); assert(r.wrong < .06 && r.median < 2e-4 && r.levels > 5, `${id} ${JSON.stringify(r)}`); await shot(p, id);
      }
      // Dykk finner en minibrot, og bildet har både mengden og kanten rundt
      await p.click('#home'); await rest(p); const from = (await view(p)).span; await p.click('#dive'); await p.waitForFunction(() => fraktal.flying, null, {timeout: 15000}); assert(await p.isVisible('#flight'));
      const depth = await p.evaluate(() => fraktal.motion.to.span); assert(depth < from / 50); await p.click('#skip'); assert(!await p.isVisible('#flight')); await p.waitForTimeout(80); await rest(p);
      const share = await p.evaluate(() => { const l = fraktal.layers.at(-1), nu = new Float32Array(fraktal.gpu.readData(l.samples[0]).buffer); let inside = 0; for (let i = 0; i < nu.length; i += 4) if (nu[i] < 0) inside++; return inside / nu.length * 4; });
      assert(share > .02 && share < .6, 'minibroten fyller ' + share); await shot(p, 'dykk');
    },
    styring: async () => {
      const p = await open(''); await rest(p); const box = await p.locator('#canvas').boundingBox(), at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
      const under = (fx, fy) => p.evaluate(([x, y]) => { const q = fraktal.pointAt(x, y), n = v => Number(v >> 1100n) * 2 ** -100; return [n(q.re), n(q.im)]; }, [fx - .5, (fy - .5) * box.height / box.width]);
      // Hjulet zoomer mot pekeren
      const before = await under(.3, .4); await p.mouse.move(...at(.3, .4)); await p.mouse.wheel(0, -400); await p.waitForFunction(() => !fraktal.motion); const after = await under(.3, .4), z = (await view(p)).span;
      assert(z < 2.4 && Math.hypot(before[0] - after[0], before[1] - after[1]) < z * .004, 'punktet under pekeren står stille');
      // Dra flytter, og piltaster, pluss og minus virker fra tastaturet
      const a = await view(p); await p.mouse.move(...at(.5, .5)); await p.mouse.down(); await p.mouse.move(...at(.6, .5), {steps: 4}); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForFunction(() => !fraktal.motion); const b = await view(p);
      assert(Math.abs((a.re - b.re) / a.span - .1) < .02, 'dra flytter utsnittet');
      await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => !fraktal.motion); assert((await view(p)).re > b.re + b.span * .1);
      await p.keyboard.press('+'); await p.waitForFunction(() => !fraktal.motion); assert(Math.abs((await view(p)).span / b.span - .5) < .02); await p.keyboard.press('-'); await p.waitForFunction(() => !fraktal.motion);
      // Hold inne for å zoome, dobbeltklikk for å zoome i ett rykk
      const c = await view(p); await p.mouse.move(...at(.5, .3)); await p.mouse.down(); await p.waitForFunction(s => fraktal.view.span < s * .9, c.span); assert(await p.locator('#canvas.zooming').count()); await p.mouse.up(); const held = await view(p); await p.waitForTimeout(150); assert.equal((await view(p)).span, held.span);
      await p.mouse.dblclick(...at(.5, .5)); await p.waitForFunction(() => !fraktal.motion); assert(Math.abs((await view(p)).span / held.span - 1 / 3) < .02);
      // Lupen og Julia
      await p.click('#lens'); await p.mouse.move(...at(.4, .4)); await p.waitForFunction(() => document.getElementById('lensText').textContent.includes('Banen')); assert(await p.isVisible('#lensBox')); await shot(p, 'lupe'); await p.click('#lensOpen'); await p.waitForFunction(() => fraktal.view.formula === 'julia'); assert(!await p.isVisible('#lensBox') && await p.isVisible('#juliaRe') && !await p.isVisible('#dive')); await rest(p);
      const j = await p.evaluate(() => fraktal.view.juliaRe); await p.locator('#juliaRe').focus(); await p.keyboard.press('ArrowRight'); assert.notEqual(await p.evaluate(() => fraktal.view.juliaRe), j);
      // Flytur med pause, Escape stopper
      await p.click('#kinds [data-kind=mandelbrot]'); await rest(p); await p.click('[data-place=seahorse]'); assert(await p.evaluate(() => fraktal.flying)); await p.click('#pause'); const still = await view(p); await p.waitForTimeout(200); assert.equal((await view(p)).span, still.span); await p.click('#pause'); await p.waitForFunction(s => fraktal.view.span < s, still.span); await p.keyboard.press('Escape'); assert(!await p.evaluate(() => fraktal.flying) && !await p.isVisible('#flight'));
      // Fullskjerm bruker hele vinduet
      await p.keyboard.press('f'); await p.waitForFunction(() => document.querySelector('.immersive') && document.getElementById('canvas').clientWidth === innerWidth); await p.keyboard.press('f'); await p.waitForFunction(() => !document.querySelector('.immersive'));
    },
    lenker: async () => {
      const old = '#re=-0.7451968299999999&im=0.10186988500000009&span=0.0059049&formula=mandelbrot&iter=1400&palette=fire&density=1.35&colors=2';
      const p = await open(old); await rest(p); let v = await view(p); assert(Math.abs(v.re + .7451968299999999) < 1e-15 && v.span === .0059049); assert.equal(await p.evaluate(() => fraktal.look.palette), 'fire');
      await p.click('#share'); const link = new URL(p.url()).hash; assert.match(link, /re=-0\.74519683/); assert.match(link, /palette=fire/); await p.waitForSelector('#message.on');
      const again = await open(link); await rest(again); const w = await view(again); assert(Math.abs(w.re - v.re) < v.span * 1e-4 && w.span === v.span); await again.context().close();
      for (const bad of ['#re=abc&im=0&span=1', '#re=0&im=0&span=-1']) { await p.evaluate(h => { location.hash = h; }, bad); await p.waitForSelector('#message.on'); assert.equal((await view(p)).span, v.span); }
      // Skriv inn sted, og sett eget antall steg
      await p.click('#tabMore'); await p.fill('#re', '−1,7548'); await p.fill('#im', '0'); await p.fill('#zoomValue', '80'); await p.click('#position button'); await rest(p); v = await view(p); assert(Math.abs(v.re + 1.7548) < 1e-12 && Math.abs(v.span - 4.2 / 80) < 1e-12);
      await p.fill('#iterations', '300'); await p.locator('#iterations').blur(); await p.waitForFunction(() => fraktal.layers.at(-1)?.maxIter === 300 && !fraktal.busy); await p.click('#share'); assert.match(p.url(), /iterations=300/); await shot(p, 'mer');
      // Nytt vindusmål gir nytt bilde i riktig størrelse
      await p.setViewportSize({width: 1000, height: 700}); await p.waitForFunction(() => Math.abs(fraktal.canvas.width / fraktal.canvas.height - fraktal.canvas.clientWidth / fraktal.canvas.clientHeight) < .02); await rest(p);
    },
    farger: async () => {
      const p = await open('#re=-0.0875937321188787&im=0.6550902802386774&span=0.002216006624297726&formula=mandelbrot&iter=3000', {viewport: {width: 820, height: 560}}); await rest(p); await p.click('#tabColors');
      const count = () => p.evaluate(() => fraktal.serial * 1000 + fraktal.layers.length), n = await p.locator('#swatches button').count(); assert(n >= 12); const looks = new Set(), before = await count();
      const pixel = async () => { await p.waitForTimeout(120); await rest(p); return p.evaluate(() => { fraktal.compose(); const c = document.createElement('canvas'); c.width = 24; c.height = 16; const x = c.getContext('2d'); x.drawImage(fraktal.canvas, 0, 0, 24, 16); return x.getImageData(0, 0, 24, 16).data.join(); }); };
      for (let i = 0; i < n; i++) { await p.locator('#swatches button').nth(i).click(); looks.add(await pixel()); assert.equal(await p.locator('#swatches [aria-pressed=true]').count(), 1); }
      assert.equal(looks.size, n, 'alle palettene gir ulike bilder'); assert.equal(await count(), before, 'fargebytte regner ikke fraktalen på nytt');
      for (const id of ['density', 'phase', 'relief']) { const a = await pixel(); await p.locator('#' + id).evaluate(e => { e.value = +e.min + (e.max - e.min) * .85; e.dispatchEvent(new Event('input', {bubbles: true})); }); assert.notEqual(await pixel(), a, id); }
      await p.click('#cycle'); const a = await p.evaluate(() => fraktal.look.phase); await p.waitForFunction(x => fraktal.look.phase !== x, a); await p.click('#cycle'); await shot(p, 'farger');
      // Lagre bilde
      const [file] = await Promise.all([p.waitForEvent('download', {timeout: 60000}), p.click('#image')]), png = fs.readFileSync(await file.path()); assert.equal(png.readUInt32BE(16), 1920); assert.match(file.suggestedFilename(), /^mandelbrot-.*\.png$/); assert(png.length > 3e5); if (shots) fs.writeFileSync(path.join(shots, 'lagret.png'), png);
    },
    mobil: async () => {
      for (const [w, h] of [[390, 844], [360, 640], [844, 390]]) {
        const p = await open('', {viewport: {width: w, height: h}, hasTouch: true, isMobile: true}); await rest(p);
        const check = async name => {
          const r = await p.evaluate(() => { const seen = [...document.querySelectorAll('.top button,.top a,.tools button,#fold,.tabs button,.place,#flight button')].filter(e => e.checkVisibility()).map(e => [e.id || e.textContent.trim(), e.getBoundingClientRect(), e.closest('.page')]);
            const out = seen.filter(([, b, page]) => b.right > innerWidth + 1 || b.left < -1 || (!page && b.bottom > innerHeight + 1)).map(x => x[0]), hits = [];
            const free = seen.filter(x => !x[2]), nav = new Set(free.filter(x => !x[0] || x[3])); for (let i = 0; i < free.length; i++) for (let k = i + 1; k < free.length; k++) { const a = free[i][1], b = free[k][1]; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) hits.push(free[i][0] + '/' + free[k][0]); }
            return {out, hits, wide: document.documentElement.scrollWidth > innerWidth, small: free.filter(([, b], i) => b.height < 32 && !nav.has(free[i])).map(x => x[0])}; });
          assert.deepEqual(r, {out: [], hits: [], wide: false, small: []}, `${name} ${w}×${h}`); await shot(p, `${name}-${w}`);
        };
        // Den reelle aksen skal ikke synes som en strek i den glatte bakgrunnen
        const seam = await p.evaluate(() => { const l = fraktal.layers.at(-1), raw = fraktal.gpu.readData(l.samples[0]), y = Math.floor(l.h / 2), x = 6, a = k => (raw[((y + k) * l.w + x) * 4 + 1] >> 16) / 32767 * Math.PI; return [-1, 0, 1].map(k => Math.cos(a(k))); }); assert(Math.max(...seam) - Math.min(...seam) < .1, 'strek langs aksen ' + seam);
        await check('mobil'); await p.tap('#tabColors'); await p.waitForTimeout(300); await check('mobil-farger'); await p.tap('#tabPlaces'); await p.waitForTimeout(300); await check('mobil-steder');
        if (w === 390) {
          // Knip med to fingre
          const s = await p.context().newCDPSession(p), c = await p.locator('#canvas').boundingBox(), y = c.y + 150, touch = (type, d) => s.send('Input.dispatchTouchEvent', {type, touchPoints: d ? [{x: 195 - d, y, id: 1}, {x: 195 + d, y, id: 2}] : []});
          const a = await view(p); await touch('touchStart', 40); for (const d of [60, 80, 100, 120]) await touch('touchMove', d); await touch('touchEnd'); await p.waitForTimeout(100); assert(Math.abs(a.span / (await view(p)).span - 3) < .2, 'knip zoomer'); await rest(p);
          await p.locator('[data-place=triple]').tap(); assert(await p.evaluate(() => fraktal.flying)); await p.waitForTimeout(400); await check('mobil-tur'); await p.tap('#skip'); await rest(p); await check('mobil-framme');
        }
        await p.context().close();
      }
    },
    reserve: async () => {
      // Uten WebGL2: samme side med regning på CPU
      const p = await open('#re=-0.7451968299999999&im=0.10186988500000009&span=0.0059049&formula=mandelbrot&iter=1400', {viewport: {width: 800, height: 480}}, '?cpu'); await rest(p); assert(await p.evaluate(() => fraktal.gpu.cpu)); await shot(p, 'reserve');
      const shades = await p.evaluate(() => { const x = fraktal.canvas.getContext('2d').getImageData(0, 0, fraktal.canvas.width, fraktal.canvas.height).data, s = new Set(); for (let i = 0; i < x.length; i += 404) s.add(x[i] >> 3 << 10 | x[i + 1] >> 3 << 5 | x[i + 2] >> 3); return s.size; }); assert(shades > 150);
      await p.click('[data-place=wreath]'); await p.click('#skip'); await p.waitForTimeout(100); await rest(p); await shot(p, 'reserve-dyp'); await p.context().close();
      // Tapt grafikk-kontekst: siden henter seg inn
      const q = await open(''); await rest(q); await q.evaluate(() => { const x = fraktal.gpu.gl.getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 200); }); await q.waitForTimeout(500); await q.waitForFunction(() => !fraktal.lost && !fraktal.busy && fraktal.layers.length, null, {timeout: 20000});
    },
  };
  try {
    for (const [name, run] of Object.entries(parts)) if (!only || only === name) { const t = Date.now(); await run(); console.log(`${name}: ok (${((Date.now() - t) / 1000).toFixed(0)} s)`); }
    assert.deepEqual(errors, []);
  } catch (e) { console.error(only || '', e.message, errors.slice(0, 5)); process.exitCode = 1; } finally { await browser.close(); server.close(); }
})();
