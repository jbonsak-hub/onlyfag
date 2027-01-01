// Fagstoff for indre krefter: åpner alle temaene i flere størrelser og kontrollerer at alt får plass, at ingenting overlapper, at ordene kan brukes med tastatur, og at ingen av eierens lenker er blitt borte.
// Bruk: node tests/fagstoff-indre.cjs [del …]   Delene er: innhold, plass, ord, vinduer, ramme. Uten del kjøres alle.
// BASE_URL bruker en server som alt kjører. Ellers starter testen sin egen. STR=1066x651,402x780 velger størrelser.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), SIDE = '/prototyper/fagstoff-indre-krefter.html', MAPPE = 'assets/geography/fagstoff-indre';
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.kmz': 'application/vnd.google-earth.kmz' };
const DELER = ['innhold', 'plass', 'ord', 'vinduer', 'ramme'], valgt = process.argv.slice(2), kjor = valgt.length ? valgt : DELER; for (const d of kjor) assert.ok(DELER.includes(d), `Ukjent del: ${d}`);
const STR = (process.env.STR || '1066x651,1357x651,1290x640,402x780').split(',').map(s => s.split('x').map(Number));
// Alt eieren hadde samlet på den gamle Fagstoff-siden
const SAMLET = ['https://www.google.com/maps/d/viewer?mid=105PobuL643Yr0Gh5O478-RHzWksbtCc&ll=1.9227332786788196%2C0&z=2', 'https://earthref.org/ERDA/1367/', 'https://earthquake.usgs.gov/earthquakes/map/?extent=-68.00757,-68.90625&extent=74.77584,298.82813', 'https://www.earthscope.org/app/swaves/', 'https://serc.carleton.edu/sp/library/google_earth/examples/49004.html', 'https://www.bgs.ac.uk/discovering-geology/earth-hazards/earthquakes/what-causes-earthquakes/', 'https://www.usgs.gov/faqs/are-tectonic-plates-floating-magma', 'https://earth.google.com/', 'https://www.google.com/earth/about/versions/#earth-pro', 'https://skole.aschehoug.no/produktkatalog/terra-nova', 'https://geografi.cappelendamm.no/', 'https://ndla.no/', 'https://snl.no/', 'https://no.wikipedia.org/', ...['plategrenser', 'vulkaner-holocen', 'jordskjelv-m5-1994-2023', 'age-of-lithosphere'].map(f => `/assets/geography/google-earth/${f}.kmz`)];

/** Alle adressene på siden: oversikten, temaene og sidene i dem. */
const adresser = p => p.evaluate(async m => { const { TEMAER } = await import(`/${m}/temaer.js?v=1`); return ['oversikt', ...TEMAER.flatMap(t => t.sider ? [...(t.rute ? [t.id] : []), ...t.sider.map(s => `${t.id}-${s.id}`)] : [t.id])]; }, MAPPE);
const gaa = async (p, a) => { await p.evaluate(a => { location.hash = a; }, a); await p.waitForFunction(() => { const b = [...document.querySelectorAll('.tema:not([hidden]) .visning.paa img, .tema:not([hidden]) .visning.paa canvas, .tema:not([hidden]) > .fig > :not(.visning,.ett) img, .oversikt img')].filter(i => i.offsetWidth && i.tagName === 'IMG'); return b.every(i => i.complete && i.naturalWidth) && !document.querySelector('.tema:not([hidden]) .visning.paa .pangea .scene:not(.klar)'); }, null, { timeout: 20000 }); await p.waitForTimeout(160); };

async function innhold(p, base) {
  const d = await p.evaluate(async m => {
    const { TEMAER, ORD, NORGE } = await import(`/${m}/temaer.js?v=1`), figurer = await (await fetch(`/${m}/figurer.js`)).text(), app = await (await fetch(`/${m}/app.js`)).text(), tekst = JSON.stringify([TEMAER, NORGE]);
    const brukt = new Set([...tekst.matchAll(/\[\[([a-zæøå]+)[|\]]/g)].map(v => v[1]).concat([...figurer.matchAll(/ord: '([^']+)'/g)].map(v => v[1]), [...(/\{ kol: [^}]+\}/.exec(app)?.[0] || '').matchAll(/: '([^']+)'/g)].map(v => v[1])));
    return { brukt: [...brukt], ord: Object.keys(ORD), lenker: [...document.querySelectorAll('dialog a')].map(a => a.getAttribute('href')), videre: [...new Set(TEMAER.flatMap(t => [t.lenke, ...(t.sider || []).map(s => s.lenke)]).filter(Boolean).map(l => l.href))], temaer: TEMAER.map(t => t.id) };
  }, MAPPE);
  assert.equal(d.temaer.join(' '), 'jorda platene skorpa grenser vulkaner jordskjelv bergarter norge');
  assert.deepEqual(d.brukt.filter(k => !d.ord.includes(k)), [], 'ord uten forklaring'); assert.deepEqual(d.ord.filter(k => !d.brukt.includes(k)), [], 'forklaringer som ikke brukes');
  for (const l of SAMLET) assert.ok(d.lenker.includes(l) || d.videre.includes(l), `mangler lenken ${l}`);
  // Ligger den gamle siden der ennå, skal alt på den også være her
  const gammel = fs.readFileSync(path.join(root, 'geografi.html'), 'utf8').split('<section class="page-section" id="').find(s => s.startsWith('indre-fagstoff"') && !/trinn-ramme/.test(s.slice(0, 600)));
  if (gammel) for (const [, h] of gammel.matchAll(/href="([^"#][^"]*)"/g)) { const l = h.replace(/&amp;/g, '&'), full = /^https?:/.test(l) ? l : '/' + l.replace(/^\.?\//, ''); assert.ok(d.lenker.some(v => v.split('?v=')[0] === full.split('?v=')[0]) || d.videre.includes(full), `den gamle siden har en lenke som mangler her: ${l}`); }
  for (const l of SAMLET.filter(l => l.startsWith('/'))) assert.ok(fs.statSync(path.join(root, l)).size > 1000, l);
  const html = fs.readFileSync(path.join(root, 'geografi.html'), 'utf8');
  for (const l of d.videre.filter(l => l.startsWith('/'))) { const [f, h] = l.split('#'); assert.ok(fs.existsSync(path.join(root, f)), `siden finnes ikke: ${l}`); if (f === '/geografi.html') assert.ok(new RegExp(`id="${h.replace(/-(vulkan|tsunami|jordskjelv)$/, '')}"`).test(html), `delen finnes ikke: ${l}`); }
  // bildene: alle brukes, og de er små nok til sammen
  const kode = ['app.js', 'figurer.js', 'pangea.js', 'temaer.js'].map(f => fs.readFileSync(path.join(root, MAPPE, f), 'utf8')).join('\n'), b = fs.readdirSync(path.join(root, MAPPE, 'bilder')); let sum = 0;
  for (const f of b) { sum += fs.statSync(path.join(root, MAPPE, 'bilder', f)).size; const n = f.replace('.webp', ''), [foran, bak] = [n.split('-')[0] + '-', n.split('-').slice(1).join('-')]; assert.ok(kode.includes(`'${n}'`) || kode.includes(`/${n}.webp`) || kode.includes(`'${foran}'`) && kode.includes(`'${bak}'`), `bildet brukes ikke: ${f}`); }
  assert.ok(sum < 1.4e6, `bildene er for store til sammen: ${(sum / 1e6).toFixed(2)} MB`); return `${SAMLET.length} lenker og filer, ${d.ord.length} ord, ${b.length} bilder på ${(sum / 1e6).toFixed(2)} MB`;
}

/** Måler det som vises: får alt plass, og ligger navnene hver for seg? */
const maal = () => {
  const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, synlig = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getClientRects().length > 0, alle = (s, e = document) => [...e.querySelectorAll(s)].filter(synlig), W = innerWidth, H = innerHeight, mobil = W <= 940, feil = [];
  const treff = (a, b, d = 1) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > d && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > d, inni = (a, b, d = 1) => a[0] >= b[0] - d && a[1] >= b[1] - d && a[2] <= b[2] + d && a[3] <= b[3] + d, t = e => (e.innerText || e.getAttribute('aria-label') || e.className).trim().replace(/\s+/g, ' ').slice(0, 40), px = q => q.map(Math.round).join(' ');
  if (document.documentElement.scrollWidth > W + 1) feil.push(`siden er ${document.documentElement.scrollWidth} px bred`);
  const tema = document.querySelector('.tema:not([hidden])'), app = document.getElementById('app').dataset.tema, topp = r(document.querySelector('.topp'));
  if (app === 'oversikt') { const navn = alle('.navn a'), kort = alle('.intro')[0]; if (!mobil) navn.forEach((a, i) => { const q = r(a); if (!inni(q, [4, topp[3], W - 4, H - 4])) feil.push(`navnet ${t(a)} er utenfor (${px(q)})`); if (treff(q, r(kort))) feil.push(`navnet ${t(a)} ligger bak teksten`); for (const b of navn.slice(i + 1)) if (treff(q, r(b))) feil.push(`${t(a)} og ${t(b)} overlapper`); }); return feil; }
  if (!tema) return ['ingen tema vises'];
  const bunn = mobil ? Infinity : H, ramme = [0, mobil ? -Infinity : topp[3] - 1, W, bunn];
  if (!alle('h2', tema)[0]?.innerText.trim()) feil.push('mangler overskrift');
  if (!mobil) { for (const e of alle('.tekstfelt, .innmat', tema)) if (e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).display !== 'contents') feil.push(`teksten får ikke plass (${e.scrollHeight} > ${e.clientHeight})`); for (const e of alle('.kortet, .tidslinje li', tema)) if (e.scrollHeight > e.clientHeight + 1) feil.push(`«${t(e)}» er kuttet (${e.scrollHeight} > ${e.clientHeight})`); }
  for (const e of alle('h2, .kort, .tekst, .lenker a, .valg, .fakta, .sammen, .kortet, .tidslinje li, .scene, .fig li, .fig h3, .fig p, .rader, .skala, .tid, .liter, .energi, .ekte', tema)) if (!inni(r(e), ramme)) feil.push(`«${t(e)}» går utenfor (${px(r(e))})`);
  if (!mobil) { const f = alle('.fig', tema)[0], F = f && r(f); if (F && f.offsetWidth) for (const e of alle('.visning.paa > *, .fig > :not(.visning)', tema)) if (!inni(r(e), F, 2)) feil.push(`figuren er større enn plassen: ${t(e)} ${px(r(e))} i ${px(F)}`); const te = alle('.tekst', tema)[0], le = alle('.lenker', tema)[0]; if (te && le && treff(r(te), r(le.firstElementChild))) feil.push('teksten og lenken overlapper'); }
  // figuren kommer først på telefon
  if (mobil && tema.querySelector('.tekst') && alle('.fig', tema)[0] && r(alle('.fig', tema)[0])[1] > r(alle('.tekst', tema)[0])[1]) feil.push('teksten står over figuren');
  for (const s of alle('.scene', tema)) { const S = r(s), navn = alle('.merke, .kartnavn, .maal span', s); navn.forEach((a, i) => { const q = r(a); if (!inni(q, S)) feil.push(`navnet «${t(a)}» stikker utenfor bildet (${px(q)} i ${px(S)})`); for (const b of navn.slice(i + 1)) if (treff(q, r(b))) feil.push(`«${t(a)}» og «${t(b)}» overlapper`); }); }
  for (const i of alle('.fig img', tema)) if (!i.complete || !i.naturalWidth) feil.push(`bildet er ikke lastet: ${i.src.split('/').pop()}`);
  for (const b of alle('button, a', tema)) { const q = r(b); if (!b.matches('.ord, .merke, .plass, .stripe a') && q[3] - q[1] < 30) feil.push(`lav knapp: ${t(b)}`); }
  if (document.querySelectorAll('.seg [aria-current]').length !== 1) feil.push('faneraden viser ikke hvor man er'); return feil;
};
async function plass(nySide) {
  const ut = [];
  for (const [w, h] of STR) { const { p, c, hentet, feil } = await nySide({ viewport: { width: w, height: h }, hasTouch: w <= 940, isMobile: w <= 940, reducedMotion: 'reduce' }), liste = await adresser(p), funn = []; await p.waitForTimeout(300);
    assert.ok(!hentet.some(u => /grense-|norge-|klode|verden|strato/.test(u)), 'oversikten laster ikke bildene til temaene');
    for (const a of liste) { await gaa(p, a); const m = await p.evaluate(maal); for (const f of m) funn.push(`${w}x${h} ${a}: ${f}`);
      // navnene følger kontinentene, og skal være lesbare hele veien fra Pangea til i dag
      if (a === 'platene-pangea') for (let t = 10; t <= 200; t += 10) { await p.evaluate(t => { const i = document.querySelector('.pangea input'); i.value = t; i.dispatchEvent(new Event('input')); }, t); await p.waitForTimeout(60); for (const f of await p.evaluate(maal)) funn.push(`${w}x${h} ${a} for ${200 - t} mill. år siden: ${f}`); }
      if (a === 'jorda-lagene') assert.ok(!hentet.some(u => /grense-|norge-|strato|verden/.test(u)), 'bare bildene til temaet som vises, lastes'); }
    assert.deepEqual([...funn, ...feil], [], `${w}x${h}`); ut.push(`${w}x${h}`); await c.close(); }
  return `alle sidene får plass i ${ut.join(', ')}`;
}

/** Ordene med forklaring: med tastatur på PC og med fingeren på telefon. */
async function ord(nySide) {
  const { p, c, feil } = await nySide({ viewport: { width: 1066, height: 651 }, reducedMotion: 'reduce' }); let n = 0;
  for (const a of await adresser(p)) { await gaa(p, a);
    for (let i = 0, antall = await p.locator('.tema:not([hidden]) [data-ord]:visible').count(); i < antall; i++) {
      const o = p.locator('.tema:not([hidden]) [data-ord]:visible').nth(i); await o.focus(); await p.keyboard.press('Enter'); const navn = await o.innerText();
      const m = await o.evaluate(b => { const f = document.getElementById('forklaring'), r = e => e.getBoundingClientRect(), q = r(f), o = r(b), li = b.closest('.tidslinje li'), les = li ? [b.closest('p'), li.querySelector('h3'), li.querySelector('.tid')] : b.closest('.tekstfelt') ? [b.closest('.innmat')] : [document.querySelector('.tema:not([hidden]) .innmat')], treff = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1; return { aapen: !f.hidden && b.getAttribute('aria-expanded') === 'true', tekst: f.innerText.trim().length, inne: q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight, dekker: les.some(e => treff(q, r(e))) || treff(q, o) }; });
      assert.ok(m.aapen && m.tekst > 20, `${a}: «${navn}» åpner ikke`); assert.ok(m.inne, `${a}: forklaringen av «${navn}» går utenfor`); assert.ok(!m.dekker, `${a}: forklaringen av «${navn}» dekker det man leser`);
      await p.keyboard.press('Escape'); assert.ok(await o.evaluate(b => document.getElementById('forklaring').hidden && document.activeElement === b), `${a}: Escape lukker «${navn}» og gir fokus tilbake`); n++;
    } }
  assert.deepEqual(feil, []); await c.close();
  const m = await nySide({ viewport: { width: 402, height: 780 }, hasTouch: true, isMobile: true });
  for (const a of ['jorda-ytterst', 'vulkaner-utbrudd', 'grenser-kontkont', 'norge']) { await gaa(m.p, a); const o = m.p.locator('.tema:not([hidden]) [data-ord]:visible').last(); await o.tap(); await m.p.waitForTimeout(600); const v = await o.evaluate(b => { const q = document.getElementById('forklaring').getBoundingClientRect(), r = b.getBoundingClientRect(); return [q.height > 0, r.bottom <= q.top + 1 && r.top > 0, q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth]; }); assert.deepEqual(v, [true, true, true], `${a} på telefon: forklaringen vises nederst og dekker ikke ordet`); await m.p.locator('#forklaring .lukk').tap(); assert.ok(await m.p.locator('#forklaring').isHidden()); }
  await m.c.close(); return `${n} ord åpnet med tastatur`;
}

async function vinduer(nySide) {
  const { p, c, feil } = await nySide({ viewport: { width: 1066, height: 651 } });
  // hele siden kan brukes med tastatur: fanen, siden i temaet og kortene
  await p.locator('.seg a').nth(2).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300); assert.equal(await p.locator('.tema:not([hidden]) h2').innerText(), 'Platene flytter seg'); assert.ok(await p.evaluate(() => document.activeElement?.tagName === 'H2'), 'overskriften får fokus');
  await p.locator('.valg a:visible').nth(3).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300); assert.ok((await p.evaluate(() => location.hash)).endsWith('platene-pangea'));
  await gaa(p, 'grenser'); await p.locator('.kortet').nth(6).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300); assert.equal(await p.locator('.tema:not([hidden]) h2').innerText(), 'Midt på en plate'); await p.goBack(); await p.waitForTimeout(300); assert.equal(await p.locator('.kortet:visible').count(), 7, 'tilbake til alle sju');
  for (const [id, n] of [['lenker', 18], ['om', 15]]) { const k = p.locator(`.verktoy [data-apne=${id}]`); await k.focus(); await p.keyboard.press('Enter'); const d = p.locator('#' + id); assert.ok(await d.isVisible(), `${id} åpner`); assert.ok(await d.locator('a').count() >= n, `${id} har innhold`); assert.ok(await d.evaluate(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1), `${id} får plass uten rulling`); assert.ok(await d.evaluate(e => [...e.querySelectorAll('a')].every(a => a.hasAttribute('download') || a.target === '_blank' && a.rel.includes('noopener')))); await p.keyboard.press('Escape'); assert.ok(await d.isHidden(), `${id} lukkes`); }
  await p.locator('.verktoy .lys').click(); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme + localStorage.getItem('geoDarkMode')), 'dark1', 'mørk modus huskes'); assert.deepEqual(feil, []); await c.close();
  // etter zoomen inn i kanten av kloden og ut igjen skal strekene fra lista treffe kloden, uansett hvilken vei man kom
  const o = await nySide({ viewport: { width: 1066, height: 651 } }); for (const a of ['jorda-ytterst', 'jorda-lagene', 'oversikt', 'jorda-lagene', 'jorda-ytterst', 'jorda-lagene']) { await gaa(o.p, a); await o.p.waitForFunction(() => !document.querySelector('.zoomer') && !document.getAnimations().some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity), null, { timeout: 9000 });
    if (a === 'jorda-lagene') assert.deepEqual(await o.p.evaluate(() => { const r = e => e.getBoundingClientRect(), k = r(document.querySelector('.klode')), P = [...document.querySelectorAll('.tilnavn .prikk:not(.under)')]; return [P.length, P.filter(e => { const q = r(e); return q.left < k.left || q.left > k.right || q.top < k.top || q.top > k.bottom; }).length]; }), [5, 0], 'strekene treffer kloden'); } assert.deepEqual(o.feil, []); await o.c.close();
  // uten bevegelse skal alt stå stille
  const r = await nySide({ viewport: { width: 1066, height: 651 }, reducedMotion: 'reduce' }); for (const a of ['jorda-lagene', 'jorda-ytterst', 'platene-hvorfor', 'jordskjelv-skjelv']) { await gaa(r.p, a); assert.equal(await r.p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length), 0, `${a}: noe beveger seg`); } assert.deepEqual(r.feil, []); await r.c.close(); return 'tastatur, vinduer, mørk modus og uten bevegelse';
}

/** Innebygd i menyen på geografisiden: samme meldinger som de andre sidene med animasjoner. */
async function ramme(nySide, base) {
  const { p, c, feil } = await nySide({ viewport: { width: 1357, height: 800 }, reducedMotion: 'reduce' });
  await p.evaluate(side => { document.body.innerHTML = '<iframe style="position:fixed;left:291px;top:60px;width:1066px;height:651px;border:0"></iframe>'; window.meldt = []; addEventListener('message', e => meldt.push(e.data)); document.querySelector('iframe').src = side + '?embedded=1&del=vulkaner'; }, SIDE);
  await p.waitForFunction(() => meldt.some(m => m.type === 'trinn-klar'), null, { timeout: 15000 }); const f = p.frames().find(f => f !== p.mainFrame()); await p.waitForTimeout(500);
  assert.equal(await f.locator('.tema:not([hidden]) h2').innerText(), 'Vulkaner', 'temaet i adressen åpnes'); assert.ok(await f.locator('.hjem').isHidden() && await f.locator('.verktoy .lys').isHidden(), 'knappene menyen har fra før, er borte');
  await p.evaluate(() => document.querySelector('iframe').contentWindow.postMessage({ type: 'trinn-host', visible: true, dark: true, del: 'skorpa' }, location.origin)); await p.waitForTimeout(500);
  assert.equal(await f.evaluate(() => document.documentElement.dataset.theme), 'dark'); assert.equal(await f.locator('.tema:not([hidden]) h2').innerText(), 'Havbunn og kontinent'); assert.ok(await p.evaluate(() => meldt.some(m => m.type === 'trinn-del' && m.del === 'skorpa')), 'menyen får vite hvilket tema som vises');
  for (const a of await adresser(f)) { await gaa(f, a); const l = await f.evaluate(() => [...document.querySelectorAll('.tema:not([hidden]) .lenker .videre')].map(a => [a.href, a.target])); for (const [h, t] of l) assert.equal(t, h.startsWith(base) ? '_top' : '_blank', `${a}: ${h}`); assert.deepEqual(await f.evaluate(maal), [], `${a} i rammen`); }
  await gaa(f, 'skorpa'); await f.locator('.tema:not([hidden]) .lenker .videre').click(); await p.waitForURL('**/prototyper/platedrift-og-landformer.html*', { timeout: 15000, waitUntil: 'commit' }); assert.deepEqual(feil, []); await c.close(); return 'virker i ramme';
}

(async () => {
  let base = process.env.BASE_URL, server; if (!base) { server = http.createServer((q, r) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root + path.sep)) return r.writeHead(403).end(); fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }).end(d)); }); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const nySide = async o => { const c = await browser.newContext(o), feil = [], hentet = []; await c.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort()); const p = await c.newPage(); p.on('request', r => hentet.push(r.url())); p.on('pageerror', e => feil.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|favicon|usage/.test(m.text() + m.location().url)) feil.push(m.text()); }); p.on('response', r => { if (r.status() >= 400) feil.push(`${r.status()} ${r.url()}`); }); await p.goto(base + SIDE, { waitUntil: 'load' }); await p.waitForFunction(() => document.getElementById('app').dataset.tema); return { p, c, feil, hentet }; };
  try { for (const d of kjor) { const t0 = Date.now(); let s; if (d === 'innhold') { const { p, c } = await nySide({}); s = await innhold(p, base); await c.close(); } else s = await { plass, ord, vinduer, ramme }[d](nySide, base); console.log(`${d}: ok, ${s} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); } } finally { await browser.close(); server?.close(); }
})().catch(e => { console.error(e.message || e); if (process.env.VIS) console.error(e.stack); process.exit(1); });
