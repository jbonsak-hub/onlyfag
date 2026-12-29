/* Milankovitch-sykluser: fysikk, spaker, oppdrag, klimahistorie og oppsett.
   node tests/milankovitch.cjs [fysikk|oppdrag|visning|geografi]   (uten argument: alt) */
const assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const rot = path.resolve(__dirname, '..'), del = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const tjener = http.createServer((q, s) => {
  let f = path.join(rot, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); s.end(e ? '' : d); });
});
(async () => {
  await new Promise(r => tjener.listen(0, r)); const base = `http://localhost:${tjener.address().port}`;
  const nettleser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const feil = [], ute = [];
  const aapne = async (valg = {}) => {
    const k = await nettleser.newContext({ viewport: { width: 1280, height: 720 }, ...valg }), s = await k.newPage();
    s.on('pageerror', e => feil.push(e.message)); s.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url()) && !/\/\/(static\.cloudflareinsights|[^/]*onlyfag)\./.test(r.url())) ute.push(r.url()); }); s.on('response', r => { if (r.status() > 399) feil.push(`${r.status()} ${r.url()}`); });
    await s.goto(`${base}/geografi/milankovitch.html`); await s.waitForFunction(() => window.milankovitch?.scene?.klar && milankovitch.H, null, { timeout: 30000 }); return s;
  };
  const dra = (s, id, v) => s.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  const tall = (s, id) => s.$eval('#' + id, e => +e.textContent), synlig = (s, id) => s.locator('#' + id).isVisible();
  const vent = (s, f, a) => s.waitForFunction(f, a, { timeout: 25000 });

  // Programvaretegning går sakte: hopp fram til isen er i balanse med sommersola
  const spol = s => s.evaluate(() => { const { s, F } = milankovitch; s.is = F.likevekt(F.sommersol(s.bane), s.co2); });

  const deler = {
    async fysikk() {
      const s = await aapne(), r = await s.evaluate(() => {
        const { F, H } = milankovitch, idag = F.sommersol(F.NAA), sol = b => F.sommersol({ ...F.NAA, ...b });
        let is = 0; for (let i = 0; i < 100; i++) is = F.nyIs(is, 435, 280, 1); let smelt = 1; for (let i = 0; i < 25; i++) smelt = F.nyIs(smelt, 545, 280, 1);
        return { idag, historie: H.sol(0), rett: sol({ helning: 22.1 }), skraa: sol({ helning: 24.5 }), sirkel: [0, 90, 180].map(plass => sol({ e: 0, plass })), oval: [0, 180].map(plass => sol({ e: .05, plass })), grense: [280, 425].map(F.grense), is, smelt, lgm: H.is(-20), eem: H.is(-122), liu: H.sol(-115) };
      });
      assert(Math.abs(r.idag - 478) < 2 && Math.abs(r.historie - r.idag) < 2, 'dagens sommersol ' + JSON.stringify(r)); assert(r.skraa - r.rett > 25, 'helning skal gi mer sommersol');
      assert(Math.max(...r.sirkel) - Math.min(...r.sirkel) < .5, 'presesjon skal ikke virke i en sirkel'); assert(r.oval[0] - r.oval[1] > 80, 'presesjon skal virke i en oval bane');
      assert(r.grense[1] < r.grense[0] - 25, 'mer CO₂ skal senke grensa'); assert(r.is > .95 && r.smelt < .1, `is ${r.is} ${r.smelt}`); assert(r.lgm > .85 && r.eem < .08 && r.liu < 450, 'historien ' + JSON.stringify(r));
      // Spakene styrer sommersola og isen
      const før = await tall(s, 'verdi'); await dra(s, 's-helning', 24.5); assert(await tall(s, 'verdi') > før + 8); assert.equal(await s.locator('.spak.valgt').getAttribute('data-fokus'), 'helning'); assert(!await synlig(s, 'aar'));
      await s.click('[data-bane=kjolig]'); await vent(s, () => document.getElementById('v-helning').textContent === '22,3°'); await s.evaluate(() => { milankovitch.s.is = .5; }); await vent(s, () => document.getElementById('k-is').textContent.includes('%') && parseInt(document.getElementById('k-is').textContent) > 30); assert.match(await s.textContent('#virkning'), /isen vokser/); await vent(s, () => /^Etter \d+\s000 år$/.test(document.getElementById('tid').textContent));
      await s.click('[data-co2="425"]'); await spol(s); await vent(s, () => document.getElementById('k-is').textContent === 'som i dag'); assert.equal(await s.textContent('#k-temp'), 'ca. 1 °C varmere');
      await s.focus('#s-e'); const e0 = await s.inputValue('#s-e'); await s.keyboard.press('ArrowRight'); assert(+await s.inputValue('#s-e') > +e0, 'piltast flytter spaken');
      await s.click('#ekte'); assert.equal(await s.getAttribute('#ekte', 'aria-pressed'), 'true');
      // Kloden kan dras
      const b = await s.locator('#scene').boundingBox(), lon = await s.evaluate(() => milankovitch.scene.maalblikk.lon); await s.mouse.move(b.x + b.width * .8, b.y + b.height / 2); await s.mouse.down(); await s.mouse.move(b.x + b.width * .8 + 90, b.y + b.height / 2, { steps: 4 }); await s.mouse.up(); assert(Math.abs(await s.evaluate(() => milankovitch.scene.maalblikk.lon) - lon) > 5, 'kloden dreies');
      await s.click('#kilder'); assert(await synlig(s, 'om')); await s.keyboard.press('Escape'); assert(!await synlig(s, 'om')); await s.context().close();
    },
    async oppdrag() {
      const s = await aapne(); await s.click('.modus [data-modus=oppdrag]'); const loest = () => vent(s, () => document.getElementById('svar').classList.contains('rett')), neste = async n => { await s.click('#neste'); await vent(s, n => document.getElementById('prikker').getAttribute('aria-label') === `Oppdrag ${n} av 6`, n); assert.equal(await s.textContent('#svar'), ''); };
      await s.click('#hint'); assert.match(await s.textContent('#svar'), /blått/);
      await dra(s, 's-plass', 180); await dra(s, 's-e', .05); await spol(s); await vent(s, () => document.getElementById('svar').textContent.includes('stopper før')); assert(!await synlig(s, 'neste')); await dra(s, 's-helning', 22.2); await vent(s, () => !document.getElementById('svar').textContent); await spol(s); await loest(); await neste(2);
      await dra(s, 's-helning', 24.5); assert(await s.locator('#s-e').isDisabled() && await s.locator('#s-plass').isDisabled(), 'bare én spak'); await vent(s, () => document.getElementById('svar').textContent.includes('ikke nok')); assert(!await synlig(s, 'neste')); await s.click('#igjen'); await dra(s, 's-plass', 0); await spol(s); await loest(); assert.match(await s.textContent('#svar'), /nærmere sola/); await neste(3);
      await s.click('#valg button:nth-child(1)'); assert.match(await s.textContent('#svar'), /Se på tallet/); await s.click('#valg button:nth-child(2)'); await loest(); await neste(4);
      await dra(s, 's-e', .058); await dra(s, 's-helning', 24.5); await dra(s, 's-plass', 0); await loest(); await neste(5);
      await s.click('#valg button:nth-child(1)'); await loest(); await neste(6);
      assert(await s.locator('.co2').isVisible()); await s.click('[data-co2="425"]'); await spol(s); await loest(); assert.equal(await s.textContent('#neste'), 'Til første'); assert.equal(await s.locator('#prikker .gjort').count(), 6); await neste(1); assert.equal(await s.locator('#prikker .gjort').count(), 0);
      await s.click('.modus [data-modus=historie]'); await vent(s, () => milankovitch.s.t0 > -129.5); await s.click('#spill'); assert.equal(await s.getAttribute('#spill', 'aria-pressed'), 'false');
      const g = await s.locator('#graf').boundingBox(); await s.mouse.click(g.x + g.width * (120 / 140), g.y + g.height * .7); const t = await s.evaluate(() => milankovitch.s.t0); assert(Math.abs(t + 20) < 1.5, 'klikk i grafen ' + t); assert.match(await s.textContent('#virkning'), /kaldeste/); assert(parseInt(await s.textContent('#k-is')) > 85);
      await s.focus('#tidspunkt'); await s.keyboard.press('ArrowRight'); assert(await s.evaluate(() => milankovitch.s.t0) > t); await s.click('[data-periode="800"]'); assert(await s.evaluate(() => milankovitch.s.t0) < -790); await s.context().close();
    },
    async visning() {
      for (const [w, h, tema] of [[1366, 768, 'light'], [1024, 768, 'dark'], [390, 844, 'dark'], [360, 640, 'light'], [820, 1100, 'light']]) {
        const s = await aapne({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 900, isMobile: w < 900 }); if (tema === 'dark') await s.click('#tema');
        for (const m of ['proev', 'oppdrag', 'historie']) {
          await s.click(`.modus [data-modus=${m}]`); await s.waitForTimeout(150);
          const r = await s.evaluate(() => {
            const W = document.documentElement.clientWidth, synl = e => e.getClientRects().length, ut = [...document.querySelectorAll('header *,.styring *,.oppdrag *,.tekst p,.historie button,.maaler b')].filter(e => synl(e) && (e.getBoundingClientRect().right > W + 1 || e.getBoundingClientRect().left < -1)).map(e => e.id || e.className || e.tagName);
            const krasj = [...document.querySelectorAll('.spak')].filter(synl).filter(k => { const l = document.createRange(); l.selectNodeContents(k.querySelector('label').firstChild); const a = l.getBoundingClientRect(), b = k.querySelector('output').getBoundingClientRect(); return a.right > b.left && a.bottom > b.top && a.top < b.bottom; }).length;
            return { sw: document.documentElement.scrollWidth - W, sh: document.documentElement.scrollHeight - innerHeight, ut, krasj, gaar: milankovitch.s.spiller };
          });
          assert(r.sw <= 0 && !r.ut.length && !r.krasj, `${w}×${h} ${m} ${JSON.stringify(r)}`); if (w > 900) assert(r.sh <= 0, `${w}×${h} ${m} får ikke plass i høyden: ${r.sh}`); assert(!r.gaar, 'redusert bevegelse');
        }
        await s.context().close();
      }
    },
    // Innfelt i geografisiden: riktig høyde, felles tema, og kloden blir stående på mobil
    async geografi() {
      for (const [w, h] of [[1366, 768], [1024, 768], [390, 664]]) {
        const k = await nettleser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 700, isMobile: w < 700 }), s = await k.newPage(); s.on('pageerror', e => feil.push(e.message));
        await s.goto(`${base}/geografi.html#milankovitch`, { waitUntil: 'domcontentloaded' }); const f = await (await s.waitForSelector('#geo-space-lab-frame')).contentFrame(); await f.waitForFunction(() => window.milankovitch?.scene?.klar && milankovitch.H, null, { timeout: 30000 });
        assert.equal(await f.title(), 'Milankovitch-sykluser | OnlyFag'); assert(!await f.locator('.trail').isVisible() && !await f.locator('#tema').isVisible(), 'geografisiden har menyen og temavalget');
        for (const m of ['proev', 'oppdrag', 'historie']) {
          await f.locator(`.modus [data-modus=${m}]`).click(); await f.waitForFunction(() => Math.abs(document.body.offsetHeight - innerHeight) < 2 && document.documentElement.scrollWidth <= innerWidth);
          const r = await f.evaluate(() => ({ over: document.querySelector('main').scrollHeight - innerHeight })); if (w > 700) assert(r.over <= 1, `${w} ${m} skal få plass: ${r.over}`);
        }
        assert(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), 'geografisiden skal ikke rulle i tillegg');
        if (w < 700) { await f.locator('.modus [data-modus=proev]').click(); const topp = await f.evaluate(() => { const m = document.querySelector('main'); m.scrollTo(0, 1e4); return [m.scrollTop, document.getElementById('scene').getBoundingClientRect().top]; }); assert(topp[0] > 50 && Math.abs(topp[1]) < 1.5, 'kloden blir stående ' + topp); }
        await s.evaluate(() => toggleDarkMode()); await f.waitForFunction(() => document.documentElement.dataset.theme === 'dark'); await k.close();
      }
    }
  };
  try { for (const n of del ? [del] : Object.keys(deler)) { await deler[n](); console.log('ok', n); } assert.deepEqual(feil, []); assert.deepEqual(ute, [], 'ingen eksterne kall'); } finally { await nettleser.close(); tjener.close(); }
})().catch(e => { console.error(e); process.exit(1); });
