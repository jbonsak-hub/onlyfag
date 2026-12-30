/* Spirografen på π-siden: nesten-treff, brøker som lukkes, zoom, tastatur, berøring, dempet bevegelse og oppsett.
   node tests/pi-spirograf.cjs   PI_BILDER=mappe lagrer skjermbilder. */
const assert = require('assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), shots = process.env.PI_BILDER;
const TYPE = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2'};
const server = http.createServer((q, s) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { s.writeHead(e ? 404 : 200, {'content-type':TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream'}); s.end(e ? '' : d); }));

(async () => {
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE || undefined}), errors = [];
  const open = async (options, hash = '#spirograf') => {
    const p = await (await browser.newContext({viewport:{width:1280, height:760}, ...options})).newPage();
    p.on('pageerror', e => errors.push(e.message));
    await p.route(u => !u.href.startsWith(base), r => r.abort());
    await p.goto(base + '/matematikk/pi.html' + hash); await p.waitForTimeout(250); return p;
  };
  const state = p => p.evaluate(() => spirograph.state());
  const settled = p => p.waitForFunction(() => { const s = spirograph.state(); return s.stop && !s.flying; }, null, {timeout:20000});
  const text = (p, name) => p.textContent(`[data-spiro="${name}"]`);
  const shot = async (p, name) => { if (shots) { await p.waitForTimeout(500); await p.screenshot({path:path.join(shots, name + '.png')}); } };
  const inside = async p => {
    for (const b of await p.$$('#spirograf button, #spirograf canvas')) {
      const r = await b.boundingBox();
      if (r) assert(r.x >= 0 && r.x + r.width <= p.viewportSize().width + .5, 'utenfor skjermen');
    }
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sidelengs rulling');
  };

  const parts = {
    async treff() {
      const p = await open();
      assert((await state(p)).playing); await shot(p, 'start');
      await p.evaluate(() => spirograph.jump(6.9)); await settled(p);
      let s = await state(p); assert.equal(s.stop.turns, 7); assert(Math.abs(s.stop.gap - .0177) < 2e-4); assert(s.zoom > 40);
      assert.equal(await text(p, 'outer'), '21,99'); assert.match(await text(p, 'message'), /22\/7/); await shot(p, 'syv');
      await p.click('[data-spiro=play]'); await p.waitForFunction(() => !spirograph.state().flying && spirograph.state().turn > 7.1);
      assert.equal(await text(p, 'message'), ''); assert(Math.abs((await state(p)).zoom - 1) < 1e-6);
      await p.evaluate(() => spirograph.jump(112.96)); await settled(p);
      s = await state(p); assert.equal(s.stop.turns, 113); assert(s.stop.gap > 5.9e-5 && s.stop.gap < 6.2e-5); assert(s.zoom > 9000);
      assert.equal(await text(p, 'outer'), '354,99997'); await shot(p, 'hundreogtretten');
      // Det samme utsnittet i 355/113 er lukket.
      await p.click('[data-ratio="355/113"]'); s = await state(p); assert.equal(s.stop.gap, 0); assert(s.zoom > 9000);
      await p.waitForTimeout(100); assert.equal(await text(p, 'outer'), '355'); await shot(p, 'brok-zoom');
      await p.click('[data-spiro=whole]'); await p.waitForFunction(() => !spirograph.state().flying && spirograph.state().zoom < 1.001);
      await p.waitForTimeout(100); assert(await p.isHidden('[data-spiro=whole]')); await shot(p, 'brok-hel');
      for (const [name, turns] of [['22/7', 7], ['3', 1]]) {
        await p.click(`[data-ratio="${name}"]`); await p.evaluate(n => spirograph.jump(n - .05), turns); await settled(p);
        s = await state(p); assert.equal(s.stop.gap, 0); assert.equal(s.stop.turns, turns); assert.match(await text(p, 'message'), /lukket/); await shot(p, 'lukket-' + turns);
      }
      await p.click('[data-spiro=play]'); assert((await state(p)).playing); assert((await state(p)).turn < .5);
    },
    async styring() {
      const p = await open({}, '');
      assert(await p.isVisible('#digits')); await p.click('[data-view=spirograf]'); assert.match(p.url(), /#spirograf$/);
      assert(await p.isVisible('#spiro-speed')); assert(await p.isHidden('#n'));
      await p.click('[data-spiro=play]'); const at = (await state(p)).turn; await p.waitForTimeout(200); assert.equal((await state(p)).turn, at);
      await p.evaluate(() => spirograph.jump(60.3));
      await p.mouse.move(500, 300); for (let i = 0; i < 12; i++) await p.mouse.wheel(0, -200);
      await p.waitForTimeout(150); assert((await state(p)).zoom > 50); assert(await p.isVisible('[data-spiro=whole]')); await shot(p, 'egen-zoom');
      await p.mouse.down(); await p.mouse.move(560, 340, {steps:4}); await p.mouse.up();
      await p.focus('[data-spiro=canvas]'); await p.keyboard.press('0'); await p.waitForFunction(() => !spirograph.state().flying && spirograph.state().zoom < 1.001);
      await p.keyboard.press('+'); await p.waitForTimeout(80); assert(Math.abs((await state(p)).zoom - 1.5) < .01);
      await p.keyboard.press('-'); await p.keyboard.press(' '); assert((await state(p)).playing);
      await p.click('[data-view=virrevandring]'); assert.match(p.url(), /#virrevandring$/); assert(await p.isHidden('#spiro-speed'));
      const t = (await state(p)).turn; await p.waitForTimeout(200); assert.equal((await state(p)).turn, t, 'spirografen står når den ikke vises');
      await p.click('[data-view=graph]'); assert(!/#/.test(p.url())); assert(await p.isVisible('#n'));
      await p.evaluate(() => { location.hash = '#spirograf'; }); await p.waitForTimeout(100); assert(await p.isVisible('#spirograf'));
      for (const [width, height] of [[1024, 640], [900, 560], [1600, 900], [700, 900]]) {
        await p.setViewportSize({width, height}); await p.waitForTimeout(120); await inside(p); await shot(p, `flate-${width}`);
      }
    },
    async mobil() {
      const p = await open({viewport:{width:390, height:844}, hasTouch:true, isMobile:true}); await inside(p); await shot(p, 'mobil-start');
      await p.tap('[data-ratio="22/7"]'); await p.evaluate(() => spirograph.jump(6.95)); await settled(p); await inside(p); await shot(p, 'mobil-lukket');
      const box = await (await p.$('[data-spiro=canvas]')).boundingBox(), cdp = await p.context().newCDPSession(p);
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      const touch = (type, d) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints:d ? [{x:x - d, y, id:1}, {x:x + d, y, id:2}] : []});
      await touch('touchStart', 20); for (const d of [35, 60, 90, 120]) await touch('touchMove', d);
      await touch('touchEnd', 0); await p.waitForTimeout(120);
      const zoom = (await state(p)).zoom; assert(zoom > 3 && zoom < 9, 'klyp ga ' + zoom);
      await p.setViewportSize({width:320, height:640}); await p.waitForTimeout(120); await inside(p);
    },
    async rolig() {
      const p = await open({reducedMotion:'reduce'}), s = await state(p);
      assert(!s.playing && s.stop.turns === 7 && s.zoom === 1); assert.match(await text(p, 'message'), /22\/7/); await shot(p, 'rolig');
    }
  };
  try {
    await Promise.all(Object.entries(parts).map(async ([name, part]) => { await part(); console.log('ok', name); }));
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exit(1); });
