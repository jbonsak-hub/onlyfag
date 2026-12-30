/* Prøveversjonene av de to forsideanimasjonene: Saturn (fysikk) og trekløverknuten (matematikk).
   node tests/forside-prover.cjs [del …]   FORSIDE_BILDER=mappe lagrer skjermbilder. */
const assert = require('assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), shots = process.env.FORSIDE_BILDER;
const TYPE = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.woff2':'font/woff2'};
const server = http.createServer((q, s) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { s.writeHead(e ? 404 : 200, {'content-type':TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream'}); s.end(e ? '' : d); }));
const GL = ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'];

(async () => {
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch({args:GL, executablePath:process.env.BROWSER_EXECUTABLE || undefined}), errors = [];
  const phone = {viewport:{width:390, height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:1};
  const open = async (url, options, before) => {
    const p = await (await browser.newContext({viewport:{width:1280, height:760}, ...options})).newPage();
    p.loaded = []; p.on('pageerror', e => errors.push(e.message)); p.on('request', r => p.loaded.push(new URL(r.url()).pathname));
    p.on('console', m => m.type() === 'warning' && /Saturn|shader/i.test(m.text()) && errors.push(m.text()));
    await p.route(u => !u.href.startsWith(base), r => r.abort());
    if (before) await p.addInitScript(before);
    await p.goto(base + url); return p;
  };
  const shot = async (p, name) => { if (shots) await p.screenshot({path:path.join(shots, name + '.png')}); };
  const saturn = async (options, before) => { const p = await open('/prototyper/saturn.html', options, before); await p.waitForFunction(() => document.querySelector('#welcome')?.saturn); await p.waitForTimeout(400); return p; };
  const see = (p, code) => p.evaluate(`(s => ${code})(document.querySelector('#welcome').saturn)`);
  // Et punkt på skjermen som treffer ringen, kloden eller tomrommet.
  const spot = (p, what) => p.evaluate(what => {
    const s = document.querySelector('#welcome').saturn, b = document.querySelector('#welcome canvas:last-of-type').getBoundingClientRect();
    for (let y = b.height*.9; y > 10; y -= 6) for (let x = 40; x < b.width-20; x += 6) {
      const hit = s.find(x, y);
      if (what === 'tomt' ? !hit : what === 'ring' ? hit?.ring && hit.r > 1.6 && hit.r < 1.85 : hit?.globe && Math.abs(hit.lat) < .8) return [b.left+x, b.top+y];
    }
  }, what);
  // Bildet av knuten. En forskjell betyr at noe rørte seg.
  const knot = async (options, theme = 'light') => { const p = await open('/prototyper/trekloverknute.html', options, `for (const k of ['onlyfag-math-theme','theme']) localStorage.setItem(k, '${theme}')`); await p.waitForSelector('#vector-field'); await p.waitForTimeout(900); return p; };
  const picture = p => p.locator('#vector-field').screenshot().then(b => b.toString('base64'));
  const finger = async (p, steps) => { const c = await p.context().newCDPSession(p); for (const [type, points, wait = 16] of steps) { await c.send('Input.dispatchTouchEvent', {type, touchPoints:points.map(([x, y], id) => ({x, y, id}))}); await p.waitForTimeout(wait); } };

  const parts = {
    async dagens() {
      let p = await open('/fysikk2.html'); await p.waitForSelector('#welcome canvas'); await p.waitForTimeout(300);
      assert(p.loaded.includes('/data/fysikk2/saturn/scene.js')); assert(!p.loaded.some(u => u.startsWith('/prototyper/')));
      p = await open('/matematikk.html'); await p.waitForTimeout(700);
      assert(p.loaded.includes('/assets/matematikk/vektorfelt/scene.js')); assert(!p.loaded.some(u => u.startsWith('/prototyper/')));
      p = await open('/prototyper/index.html'); assert.equal(await p.locator('a[href="saturn.html"], a[href="trekloverknute.html"]').count(), 2);
    },
    async saturn() {
      // Et lite vindu, så programvaretegningen rekker å ta imot hver bevegelse.
      const p = await saturn({viewport:{width:900, height:560}}); assert(!p.loaded.includes('/data/fysikk2/saturn/scene.js'));
      assert.equal(await p.locator('#welcome canvas').count(), 1, 'WebGL skal være i bruk');
      const t = await see(p, 's.time'); await p.waitForTimeout(500); assert(await see(p, 's.time') > t);
      const [x, y] = await spot(p, 'ring');
      await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i < 10; i++) { await p.mouse.move(x+i*7, y-i); await p.waitForTimeout(16); } await p.mouse.up();
      assert(await see(p, 's.wakes.live && s.field.live')); await shot(p, 'saturn-drag'); await p.waitForTimeout(3500);
      assert(await see(p, 's.wakes.live'), 'bølgene skal bli igjen'); assert(!await see(p, 's.field.live'), 'dyttet skal være over');
      const [gx, gy] = await spot(p, 'klode'); await p.mouse.click(gx, gy); assert.equal(await see(p, 's.weather.length'), 2);
      const [ex, ey] = await spot(p, 'tomt'), before = await see(p, '[...s.camera]');
      await p.mouse.move(ex, ey); assert.equal(await p.evaluate(() => document.querySelector('#welcome canvas').style.cursor), 'grab');
      await p.mouse.down(); for (let i = 1; i < 12; i++) { await p.mouse.move(ex+i*12, ey-i*3); await p.waitForTimeout(16); } await p.mouse.up();
      const after = await see(p, '[...s.camera]'); assert(Math.abs(after[0]-before[0])+Math.abs(after[2]-before[2]) > .15);
      await p.waitForTimeout(300); const later = await see(p, '[...s.camera]'), on = Math.max(...later.map((v, i) => Math.abs(v-after[i]))); assert(on > .02, 'den skal fortsette å dreie: ' + on);
      // Lyset følger kloden, ikke kameraet: vinkelen over ringene er den samme.
      const height = await see(p, 's.light[0]*s.camera[3]+s.light[1]*s.camera[4]+s.light[2]*s.camera[5]'); assert(Math.abs(height-Math.sin(27*Math.PI/180)) < .01);
      await p.mouse.wheel(0, -300); await p.waitForTimeout(700); assert(await see(p, 's.zoom') > 1.3);
      await p.mouse.dblclick(...await spot(p, 'tomt')); await p.waitForTimeout(700); assert(Math.abs(await see(p, 's.zoom')-1) < .02);
    },
    async 'saturn-lenge'() {
      // Etter en time har nabobanene glidd langt fra hverandre. Bølgene skal likevel henge sammen.
      const p = await saturn(); await see(p, 's.time = 3600'); await p.waitForTimeout(200); const [x, y] = await spot(p, 'ring');
      await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i < 10; i++) { await p.mouse.move(x+i*7, y-i); await p.waitForTimeout(16); } await p.mouse.up();
      await p.mouse.move(2, 2); await p.waitForTimeout(1500); assert(await see(p, 's.wakes.live')); await shot(p, 'saturn-lenge');
    },
    async 'saturn-tast'() {
      const p = await saturn(); await p.focus('#welcome canvas');
      await p.keyboard.press('ArrowRight'); assert(await see(p, 's.field.live && s.wakes.live'));
      const a = await see(p, 's.camera[2]'); await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(200); assert(Math.abs(await see(p, 's.camera[2]')-a) > .05);
      await p.keyboard.press('+'); await p.waitForTimeout(500); assert(await see(p, 's.zoom') > 1.2); await p.keyboard.press('-');
      await p.keyboard.press(' '); await p.waitForTimeout(100); const t = await see(p, 's.time'); await p.waitForTimeout(400); assert.equal(await see(p, 's.time'), t);
      await p.keyboard.press(' '); await p.waitForTimeout(300); assert(await see(p, 's.time') > t);
    },
    async 'saturn-mobil'() {
      const p = await saturn(phone); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'saturn-mobil');
      const [x, y] = await spot(p, 'ring');
      await finger(p, [['touchStart', [[x, y]]], ...Array.from({length:8}, (_, i) => ['touchMove', [[x+4*i, y-2*i]]]), ['touchEnd', []]]);
      assert(await see(p, 's.wakes.live'));
      await finger(p, [['touchStart', [[120, 300]]], ['touchStart', [[120, 300], [260, 500]]], ...Array.from({length:8}, (_, i) => ['touchMove', [[120-5*i, 300-8*i], [260+5*i, 500+8*i]]]), ['touchEnd', []]]);
      await p.waitForTimeout(500); assert(await see(p, 's.zoom') > 1.2, 'to fingre skal zoome');
      const m = await see(p, '[...s.camera]'); await finger(p, [['touchStart', [[60, 130]]], ...Array.from({length:8}, (_, i) => ['touchMove', [[60+9*i, 130]]]), ['touchEnd', []]]);
      assert(await see(p, `Math.abs(s.camera[2]-${m[2]})+Math.abs(s.camera[0]-${m[0]}) > .05`)); assert.equal(await p.evaluate(() => scrollY), 0);
    },
    async 'saturn-rolig'() {
      const p = await saturn({reducedMotion:'reduce'}); assert(!await see(p, 's.runs')); const t = await see(p, 's.time'); await p.waitForTimeout(400); assert.equal(await see(p, 's.time'), t);
      const [ex, ey] = await spot(p, 'tomt'); await p.mouse.move(ex, ey); await p.mouse.down(); for (let i = 1; i < 8; i++) { await p.mouse.move(ex+i*12, ey); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(60);
      const c = await see(p, 's.camera[0]'); await p.waitForTimeout(300); assert.equal(await see(p, 's.camera[0]'), c, 'ingen ettergang'); await shot(p, 'saturn-rolig');
    },
    async 'saturn-reserve'() {
      const p = await saturn({}, () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === 'webgl' ? null : g.call(this, t, o); }; });
      assert.equal(await p.locator('#welcome canvas').count(), 2); const [x, y] = await spot(p, 'ring');
      await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i < 8; i++) { await p.mouse.move(x+i*8, y); await p.waitForTimeout(16); } await p.mouse.up(); assert(await see(p, 's.wakes.live')); await shot(p, 'saturn-reserve');
      const lit = await p.evaluate(() => { const c = document.querySelector('#welcome canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }); assert(lit > 20000);
    },
    async knute() {
      const p = await knot(); assert(p.loaded.includes('/prototyper/trekloverknute/scene.js') && !p.loaded.includes('/assets/matematikk/vektorfelt/scene.js'));
      const b = await p.locator('#vector-field').boundingBox(), first = await picture(p); await p.waitForTimeout(400); assert.notEqual(await picture(p), first);
      const hand = () => p.evaluate(() => document.getElementById('vector-field').dataset.hand), cx = b.x+b.width/2, cy = b.y+b.height/2, R = .8*Math.min(b.width*.205, b.height*.193);
      await p.mouse.move(b.x+25, b.y+b.height-25); await p.mouse.down(); assert.equal(await hand(), 'turn'); await p.mouse.move(b.x+120, b.y+b.height-60, {steps:6}); await p.mouse.up(); assert.equal(await hand(), '');
      await p.waitForTimeout(300); let held = false;
      for (let a = 0; a < 6.2 && !held; a += .3) { await p.mouse.move(cx+R*2*Math.cos(a), cy+R*2*Math.sin(a)); await p.mouse.down(); held = await hand() === 'hold'; if (!held) await p.mouse.up(); }
      assert(held, 'man skal kunne ta tak i røret'); await p.mouse.move(cx+R*3, cy-R, {steps:8}); await p.waitForTimeout(150); await shot(p, 'knute-dra'); await p.mouse.up(); assert.equal(await hand(), '');
      await p.focus('#vector-field'); await p.keyboard.press('Shift+ArrowRight'); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(200); await p.keyboard.up('ArrowUp');
      const light = await picture(p); await p.evaluate(() => document.documentElement.dataset.theme = 'dark'); await p.waitForTimeout(200); assert.notEqual(await picture(p), light); await shot(p, 'knute-mork');
    },
    async 'knute-mobil'() {
      const p = await knot(phone); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.waitForTimeout(1500); await shot(p, 'knute-mobil');
      const b = await p.locator('#vector-field').boundingBox(), y = b.y+b.height-30, hand = () => p.evaluate(() => document.getElementById('vector-field').dataset.hand);
      await finger(p, [['touchStart', [[60, y]]], ['touchMove', [[120, y-20]]]]); assert.equal(await hand(), 'turn');
      await finger(p, [['touchStart', [[120, y-20], [330, b.y+30]]], ['touchMove', [[150, y-20], [300, b.y+30]]], ['touchMove', [[190, y-20], [260, b.y+30]]], ['touchEnd', []]]); assert.equal(await hand(), '');
      await p.waitForTimeout(300); await shot(p, 'knute-mobil-dreid'); assert.equal(await p.evaluate(() => scrollY), 0);
    },
    async 'knute-rolig'() {
      const p = await knot({reducedMotion:'reduce'}, 'dark'); await p.waitForTimeout(1200); const a = await picture(p); await p.waitForTimeout(1500); assert.equal(await picture(p), a, 'knuten skal stå stille'); await shot(p, 'knute-rolig');
    }
  };
  const chosen = process.argv.slice(2); let failed = 0;
  // Én del om gangen: programvaretegnet WebGL er for tregt til at flere kan dele prosessoren.
  for (const [name, run] of Object.entries(parts)) {
    if (chosen.length && !chosen.includes(name)) continue;
    try { await run(); console.log('ok  ' + name); } catch (e) { failed++; console.log('FEIL ' + name + ': ' + (e.stack || e).split('\n').slice(0, 6).join('\n')); }
  }
  if (errors.length) { failed++; console.log('Feil på siden:', [...new Set(errors)]); }
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})();
