/* Himmelen over deg: himmelgeometri, deler og spaker, bevegelse, oppdrag og oppsett.
   node tests/himmelen.cjs [geometri|deler|bevegelse|oppdrag1|oppdrag2|visning|visning2]   (uten argument: alt; delene kan kjøres samtidig) */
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
  const aapne = async (valg = {}, hash = '') => {
    const k = await nettleser.newContext({ viewport: { width: 1120, height: 640 }, reducedMotion: 'reduce', ...valg }), s = await k.newPage();
    s.on('pageerror', e => feil.push(e.message)); s.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) feil.push(m.text()); });
    s.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url()) && !/\/\/(static\.cloudflareinsights|[^/]*onlyfag)\./.test(r.url())) ute.push(r.url()); }); s.on('response', r => { if (r.status() > 399) feil.push(`${r.status()} ${r.url()}`); });
    await s.goto(`${base}/geografi/himmelen.html${hash}`); await s.waitForFunction(() => window.himmelen?.scene?.klar, null, { timeout: 30000 }); return s;
  };
  const dra = (s, id, v) => s.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  const tekst = (s, id) => s.textContent('#' + id), synlig = (s, id) => s.locator('#' + id).isVisible(), vent = (s, f, a) => s.waitForFunction(f, a, { timeout: 25000 });
  // Programvaretegning går sakte, så knappene trykkes direkte når de er synlige og ikke sperret
  const klikk = async (s, v) => { const e = s.locator(v); assert(await e.isVisible() && await e.isEnabled(), v + ' kan trykkes'); await e.evaluate(x => x.click()); };
  const spol = (s, sek) => s.evaluate(n => { for (let i = 0; i < n * 20; i++) himmelen.bilde(.05, 0); himmelen.skriv(); }, sek), oppdater = s => spol(s, .2);
  const oppdrag = async (fra, til) => {
    const s = await aapne({ viewport: { width: 760, height: 480 } }); await klikk(s, '.modus [data-modus=oppdrag]'); const n = await s.evaluate(() => himmelen.OPPDRAG.length); assert.equal(n, 11); const plasser = new Set(); if (fra) await s.evaluate(i => himmelen.visOppdrag(i), fra);
    for (let i = fra; i < til; i++) {
      const o = await s.evaluate(i => { const { del, spm, svar, rett, hint, fasit } = himmelen.OPPDRAG[i]; return { del, spm, svar, rett, hint, fasit }; }, i); assert.equal(await tekst(s, 'spm'), o.spm); assert.equal(await s.getAttribute('#prikker', 'aria-label'), `Oppdrag ${i + 1} av 11`); assert(!await synlig(s, 'neste') && !await synlig(s, 'styring'));
      plasser.add(await s.$$eval('#valg button', (b, r) => b.findIndex(x => +x.dataset.i === r), o.rett)); await klikk(s, '#hint'); assert.equal(await tekst(s, 'svar'), o.hint);
      for (const g of [0, 1, 2].filter(x => x !== o.rett)) { await klikk(s, `#valg [data-i="${g}"]`); assert(await s.isDisabled(`#valg [data-i="${g}"]`)); assert(!await synlig(s, 'neste')); }
      await klikk(s, `#valg [data-i="${o.rett}"]`); assert.equal(await tekst(s, 'svar'), o.fasit); await spol(s, .4); assert.equal(await s.evaluate(() => himmelen.kjede), null, 'visningen blir ferdig'); await klikk(s, '#igjen'); await spol(s, .4); assert.equal(await s.locator('#prikker .gjort').count(), i + 1 - fra);
      if (i === n - 1) assert.equal(await tekst(s, 'neste'), 'Til første'); await klikk(s, '#neste');
    }
    if (til === n) assert.equal(await s.locator('#prikker .gjort').count(), 0); assert(plasser.size > 1, 'svarene stokkes'); await klikk(s, '.modus [data-modus=dognet]'); await oppdater(s); assert(await synlig(s, 'styring')); await s.context().close();
  };
  const visning = async str => {
    for (const [w, h, tema] of str) {
      const s = await aapne({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }); if (tema === 'dark') await klikk(s, '#tema');
      for (const [m, steg] of [['dognet'], ['aret'], ['manen'], ['formorkelser'], ['formorkelser', 'maane'], ['formorkelser', 'hvorfor'], ['oppdrag']]) {
        await klikk(s, `.modus [data-modus=${m}]`); if (steg) await klikk(s, `[data-steg=${steg}]`); await oppdater(s);
        const r = await s.evaluate(() => {
          const W = document.documentElement.clientWidth, synl = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', ut = [...document.querySelectorAll('header *,#styring *,#oppdrag *,#tekst *')].filter(e => synl(e) && !e.closest('svg') && (e.getBoundingClientRect().right > W + 1 || e.getBoundingClientRect().left < -1)).map(e => e.id || e.textContent || e.tagName);
          const over = (a, b) => a.right > b.left + 1 && b.right > a.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1, krasj = [...document.querySelectorAll('.spak')].filter(synl).filter(k => over(k.querySelector('output').getBoundingClientRect(), k.querySelector('input').getBoundingClientRect())).map(k => k.dataset.spak);
          const smaa = [...document.querySelectorAll('#styring button,#oppdrag button')].filter(synl).filter(b => b.getBoundingClientRect().height < 30).length; return { sw: document.documentElement.scrollWidth - W, sh: document.documentElement.scrollHeight - innerHeight, ut, krasj, smaa };
        });
        assert(r.sw <= 0 && !r.ut.length && !r.krasj.length && !r.smaa, `${w}×${h} ${m} ${steg || ''} ${JSON.stringify(r)}`); if (w > 900) assert(r.sh <= 0, `${w}×${h} ${m} ${steg || ''} får ikke plass i høyden: ${r.sh}`);
      }
      await s.context().close();
    }
  };
  const D = {
    // Fasit: almanakk og Astronomy Engine
    async geometri() {
      const s = await aapne(), r = await s.evaluate(() => {
        const { A, NY } = himmelen, dag = (d, b) => A.daglengde(A.stilling({ dag: d, tid: 12, br: b }).dek, b), hoyde = (d, b) => A.hoyde(A.stilling({ dag: d, tid: 12, br: b }).sol);
        const av = d => { const y = 2027, t = Date.UTC(y, 0, 1) + d * 864e5; return new Date(t).toISOString().slice(5, 10); };
        const opp = (d, b) => { const q = A.stilling({ dag: d, tid: 12, br: b }); return A.retning(A.himmelpunkt(q.dek, -A.halvdag(q.dek, b), b)); };
        const belyst = [0, 90, 180, 270].map(f => A.stilling({ dag: 79.6, tid: 12, br: 60, fase: f }).belyst), full = A.stilling({ dag: 354.5, tid: 0, br: 59.91, fase: 180 }), fullS = A.stilling({ dag: 171.5, tid: 0, br: 59.91, fase: 180 });
        return { dag: [dag(171.5, 59.91), dag(354.5, 59.91), dag(171.5, 69.65), dag(354.5, 69.65), dag(79.5, 0), dag(171.5, -33.92)], h: [hoyde(171.5, 59.91), hoyde(354.5, 59.91), hoyde(78.9, 0), hoyde(354.5, -33.92)], opp: [opp(171.5, 59.91), opp(79.6, 59.91), opp(354.5, 59.91)], belyst, maane: [A.hoyde(full.maane), A.hoyde(fullS.maane)], ny: NY.map(n => av(n[0]) + (n[1] || '')), navn: [0, 45, 90, 135, 180, 225, 270, 315].map(A.fasenavn), dato: [A.dato(0), A.dato(171.5), A.dato(364)] };
      });
      const naer = (a, b, t, m) => a.forEach((v, i) => assert(Math.abs(v - b[i]) < t, `${m} ${i}: ${v} ≠ ${b[i]}`));
      naer(r.dag, [18.83, 5.9, 24, 0, 12.12, 9.9], .08, 'daglengde'); naer(r.h, [53.5, 6.7, 90, 79.5], .4, 'solhøyde'); naer(r.opp, [37.4, 90, 142.5], 1.5, 'soloppgang'); naer(r.belyst, [0, .5, 1, .5], .001, 'fase'); naer(r.maane, [53.5, 6.7], .5, 'fullmånen står høyt om vinteren og lavt om sommeren');
      assert.deepEqual(r.ny, ['01-07', '02-06ring', '03-08', '04-07', '05-06', '06-04', '07-04', '08-02total', '08-31', '09-30', '10-29', '11-28', '12-27']);
      assert.deepEqual(r.navn, ['nymåne', 'voksende månesigd', 'voksende halvmåne', 'nesten full, voksende', 'fullmåne', 'nesten full, minkende', 'minkende halvmåne', 'minkende månesigd']); assert.deepEqual(r.dato, ['1. januar', '21. juni', '31. desember']); await s.context().close();
    },
    async deler() {
      const s = await aapne(); assert(!await s.evaluate(() => himmelen.s.spiller), 'redusert bevegelse starter ikke av seg selv');
      // Døgnet
      await dra(s, 's-tid', 12); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /nordøst, er høyest i sør klokka 12 og går ned i nordvest/); assert.match(await tekst(s, 'naa'), /Oslo · 21\. juni kl\. 12:00/);
      await klikk(s, '[data-sted=tromso]'); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /midnattssol/); await dra(s, 's-dag', 354); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /mørketid/);
      await klikk(s, '[data-sted=cape]'); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /høyest i nord/); await klikk(s, '[data-sted=nordpolen]'); await dra(s, 's-dag', 171); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /samme høyde/);
      await s.focus('#s-tid'); const t0 = await s.inputValue('#s-tid'); await s.keyboard.press('ArrowRight'); assert(+await s.inputValue('#s-tid') > +t0, 'piltast flytter klokka');
      // Den lille kuppelen kan dras til en annen breddegrad
      await klikk(s, '[data-sted=oslo]'); await dra(s, 's-tid', 12); await spol(s, 4); const p = await s.evaluate(() => { const e = himmelen.scene.merker?.sted || [...document.querySelectorAll('#scene *')].find(e => e.textContent === 'Oslo' && !e.children.length), el = e.el || e, r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top - 14]; });
      await s.mouse.move(...p); await s.mouse.down(); await s.mouse.move(p[0], p[1] + 70, { steps: 6 }); await s.mouse.up(); await oppdater(s); const br = await s.evaluate(() => himmelen.s.br); assert(br < 50 && br > -40, 'kuppelen er dratt sørover: ' + br);
      // Med egne øyne
      await klikk(s, '[data-oye="1"]'); await spol(s, 2); assert.equal(await s.getAttribute('[data-oye="1"]', 'aria-pressed'), 'true'); assert(await s.evaluate(() => himmelen.scene.bakke.oye) > .99); await klikk(s, '[data-oye="0"]');
      // Året
      await klikk(s, '.modus [data-modus=aret]'); await klikk(s, '[data-sted=oslo]'); await oppdater(s); assert.equal(await tekst(s, 't-dag'), '5 t 55 min'); assert.equal(await tekst(s, 't-hoyde'), '7°'); await dra(s, 's-dag', 171.5); await oppdater(s); assert.equal(await tekst(s, 't-dag'), '18 t 50 min'); assert.equal(await tekst(s, 't-hoyde'), '54°');
      await klikk(s, '[data-akse="0"]'); await spol(s, 2); assert.match(await tekst(s, 't-dag'), /^12 t/); assert.match(await tekst(s, 'rom-t'), /rett opp/); await dra(s, 's-dag', 354); await oppdater(s); assert.match(await tekst(s, 't-dag'), /^12 t/, 'ingen årstider uten helning'); await klikk(s, '[data-akse="23.44"]'); await spol(s, 2); assert.match(await tekst(s, 't-dag'), /^5 t/);
      // Månen
      await klikk(s, '.modus [data-modus=manen]'); for (const [d, ut, inn] of [[0, /ser den ikke/, /bort fra oss/], [7.4, /halvmåne/, /halvparten/], [14.8, /Fullmåne.*opp omtrent kl\. 18/, /mot oss/]]) { await dra(s, 's-fase', d); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), ut); assert.match(await tekst(s, 'rom-t'), inn); }
      assert(await synlig(s, 'kikkert')); await klikk(s, '#ekte'); await oppdater(s); assert.match(await tekst(s, 'rom-t'), /30 jordkloder/);
      // Formørkelser
      await klikk(s, '.modus [data-modus=formorkelser]'); assert.equal(await s.getAttribute('#ekte', 'aria-pressed'), 'false'); const dekket = []; for (const u of [-2.4, -1.2, -.6, 0]) { await dra(s, 's-u', u); await oppdater(s); dekket.push(await s.evaluate(() => himmelen.scene.bakke.dekket)); }
      assert(dekket[0] === 0 && dekket[3] === 1 && dekket.every((v, i) => !i || v > dekket[i - 1]), 'månen dekker mer og mer: ' + dekket); assert.match(await tekst(s, 'bakke-t'), /koronaen/); assert.match(await tekst(s, 'naa'), /Cádiz.*10\.47/);
      await klikk(s, '[data-steg=maane]'); await dra(s, 's-u', 0); await oppdater(s); assert.match(await tekst(s, 'bakke-t'), /Månen blir rød/); assert.match(await tekst(s, 'naa'), /20\. desember 2029 kl\. 23\.42/);
      await klikk(s, '[data-steg=hvorfor]'); const ut = []; for (let i = 0; i < 13; i++) { await dra(s, 's-nt', i); await spol(s, 1); ut.push(/solformørkelse/.test(await tekst(s, 'bakke-t'))); } assert.deepEqual(ut.map((v, i) => v ? i : -1).filter(i => i >= 0), [1, 7]); await klikk(s, '#flat'); await oppdater(s); assert.match(await tekst(s, 'rom-t'), /treffer alltid/);
      await klikk(s, '#kilder'); assert(await synlig(s, 'om')); await s.keyboard.press('Escape'); assert(!await synlig(s, 'om')); assert.match(s.url(), /#formorkelser$/); await s.context().close();
      const l = await aapne({}, '#manen'); assert.equal(await l.getAttribute('.modus [data-modus=manen]', 'aria-pressed'), 'true');
      // Lenker inn i en side som alt er åpen, og adressene til de to gamle modulene
      await l.evaluate(() => { location.hash = 'aret'; }); await vent(l, () => himmelen.s.modus === 'aret'); for (const [gammel, m] of [['jord-mane-sol', 'manen'], ['arstider-solbane', 'aret']]) { await l.goto(`${base}/geografi/${gammel}.html`); await l.waitForURL(`**/geografi/himmelen.html#${m}`); await vent(l, m => window.himmelen?.s.modus === m, m); } await l.context().close();
    },
    async bevegelse() {
      const s = await aapne({ reducedMotion: 'no-preference' }), v = k => s.evaluate(k => himmelen.s[k], k);
      for (const [m, k] of [['dognet', 'tid'], ['aret', 'dag'], ['manen', 'fase'], ['formorkelser', 'u']]) { await klikk(s, `.modus [data-modus=${m}]`); assert.equal(await v('spiller'), k); const a = await v(k); await vent(s, ([k, a]) => himmelen.s[k] !== a, [k, a]); await klikk(s, `[data-spill=${k}]`); assert.equal(await v('spiller'), null); const b = await v(k); await s.waitForTimeout(150); assert.equal(await v(k), b, 'pausen stopper ' + k); }
      await klikk(s, '.modus [data-modus=aret]'); await spol(s, 13); const malt = await v('malt'); assert(malt[1] - malt[0] > 1.8, 'solbanene er malt fra desember til juni'); await s.context().close();
    },
    oppdrag1: () => oppdrag(0, 6), oppdrag2: () => oppdrag(6, 11),
    visning: () => visning([[1440, 900, 'light'], [1366, 640, 'dark'], [1120, 560, 'light']]), visning2: () => visning([[820, 1100, 'dark'], [390, 844, 'dark'], [360, 640, 'light']])
  };
  try {
    for (const k of del ? [del] : Object.keys(D)) { await D[k](); console.log(`${k}: i orden`); }
    assert.deepEqual(feil, []); assert.deepEqual(ute, [], 'ingen eksterne kall');
  } finally { await nettleser.close(); tjener.close(); }
})().catch(e => { console.error(e); process.exit(1); });
