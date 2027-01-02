// Indre krefter i menyen på geografisiden: riktig side, full flate, tema, tastatur, redusert bevegelse, og gamle adresser som fortsatt virker.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:8000';
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  /** Adressen blir skrevet når siden i ramma har meldt fra, så testen venter på den. */
  const adresse = async (page, h) => { await page.waitForFunction(h => location.hash === h, h, { timeout: 15000 }).catch(() => {}); assert.equal(new URL(page.url()).hash, h); };
  const ramme = async (page, id) => { const f = await (await page.waitForSelector(`#${id} > iframe[src]`, { timeout: 20000, state: 'attached' })).contentFrame(); await f.waitForFunction(() => document.getElementById('app')?.dataset.klar, null, { timeout: 45000 }); return f; };
  const ny = async (valg, feil) => { const page = await (await browser.newContext(valg)).newPage(); await page.route(/flagcdn\.com|cloudflareinsights|workers\.dev/, r => r.abort()); page.on('pageerror', e => feil.push(e.message)); return page; };
  const stor = async () => {
    const feil = [], page = await ny({ viewport: { width: 1290, height: 640 } }, feil); await page.goto(base + '/geografi.html#indre-geofarer', { waitUntil: 'domcontentloaded' });
    const f = await ramme(page, 'indre-geofarer');
    assert.deepEqual(await f.locator('.seg [role=tab]').allInnerTexts(), ['Jordskjelv', 'Tsunami', 'Vulkanutbrudd'], 'de tre geofarene');
    assert.equal(await f.locator('.hjem').isVisible(), false, 'ingen tilbakeknapp inne i geografisiden');
    const q = await page.locator('#indre-geofarer > iframe').boundingBox(); assert.ok(q.x + q.width <= 1291 && q.y + q.height <= 641 && q.width > 1000 && q.height > 600, `ramma fyller flaten (${JSON.stringify(q)})`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1290);
    // Tastatur: piltastene går mellom stegene
    const tittel = () => f.locator('.kort h2').innerText(), t1 = await tittel(); await f.locator('#app').evaluate(() => { document.activeElement?.blur(); window.focus(); }); await f.locator('.kort h2').click(); await page.keyboard.press('ArrowRight'); await f.waitForFunction(t => document.querySelector('.kort h2').textContent !== t, t1); await page.keyboard.press('ArrowLeft'); await f.waitForFunction(t => document.querySelector('.kort h2').textContent === t, t1);
    // Temaet følger geografisiden
    const mork = () => f.evaluate(() => document.documentElement.dataset.theme), m0 = await mork(); await page.evaluate(() => document.body.classList.toggle('dark-mode')); await f.waitForFunction(m => document.documentElement.dataset.theme !== m, m0);
    // Historien i begge menyene
    const punkter = page.locator('.submenu-item', { hasText: /^Norges geologiske historie$/ }); assert.equal(await punkter.count(), 2, 'historien ligger under både indre og ytre krefter');
    for (const i of [1, 0]) { await punkter.nth(i).evaluate(e => e.click()); await page.waitForFunction(() => document.querySelector('.page-section.active')?.id === 'indre-historie'); assert.equal(await punkter.nth(i).evaluate(e => e.classList.contains('active')), true); }
    assert.equal(new URL(page.url()).hash, '#indre-historie'); const h = await ramme(page, 'indre-historie'); assert.ok((await h.locator('.seg [role=tab]').count()) >= 4, 'fire kapitler');
    assert.deepEqual(await page.locator('.submenu-item[onclick*="\'indre-"]').evaluateAll(l => l.map(e => e.textContent)), ['Fagstoff', 'Berggrunn og løsmasser', 'Platedrift og landformer', 'Geofarer', 'Norges geologiske historie', 'Begrepsliste', 'Test deg selv', 'Norges geologiske historie'], 'menyen');
    assert.deepEqual(feil, []); await page.context().close(); console.log('PC: ok');
  };
  const liten = async () => {
    const feil = [], page = await ny({ viewport: { width: 402, height: 780 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, feil); await page.goto(base + '/geografi.html#indre-historie', { waitUntil: 'domcontentloaded' });
    const f = await ramme(page, 'indre-historie'), q = await page.locator('#indre-historie > iframe').boundingBox(); assert.ok(q.width === 402 && q.y + q.height <= 781, `ramma på telefon (${JSON.stringify(q)})`);
    const k = await f.locator('.kort').boundingBox(); assert.ok(k.y + k.height <= 781 && k.height < 480, 'kortet får plass');
    const t = await f.locator('.kort h2').innerText(); await f.locator('.kort button.videre, .kort .neste, .bunn button').last().tap(); await f.waitForFunction(t => document.querySelector('.kort h2').textContent !== t, t, { timeout: 20000 });
    assert.deepEqual(feil, []); await page.context().close(); console.log('Telefon med redusert bevegelse: ok');
  };
  // Hver geofare har sin egen adresse, og adressen følger fanen
  const lenker = async () => {
    const feil = [], page = await ny({ viewport: { width: 1290, height: 640 }, reducedMotion: 'reduce' }, feil), valgt = (f, del) => f.waitForFunction(d => document.getElementById('app').dataset.klar === d && document.querySelector('.seg [aria-selected=true]').dataset.del === d, del, { timeout: 45000 });
    await page.goto(base + '/geografi.html#indre-geofarer-tsunami', { waitUntil: 'domcontentloaded' }); const f = await ramme(page, 'indre-geofarer'); await valgt(f, 'tsunami'); await adresse(page, '#indre-geofarer-tsunami'); assert.equal(await page.locator('.submenu-item.active').innerText(), 'Geofarer');
    await f.locator('.seg [data-del=jordskjelv]').click(); await valgt(f, 'jordskjelv'); await adresse(page, '#indre-geofarer');
    await page.evaluate(() => { location.hash = '#indre-geofarer-vulkan'; }); await valgt(f, 'vulkan'); await adresse(page, '#indre-geofarer-vulkan');
    await page.evaluate(() => { location.hash = '#indre-historie'; }); await page.waitForFunction(() => document.querySelector('.page-section.active')?.id === 'indre-historie'); await page.evaluate(() => { location.hash = '#indre-geofarer-tsunami'; }); await valgt(f, 'tsunami'); assert.equal(await page.evaluate(() => document.querySelector('.page-section.active').id), 'indre-geofarer'); await adresse(page, '#indre-geofarer-tsunami');
    assert.deepEqual(feil, []); await page.context().close(); console.log('Adresser til hver geofare: ok');
  };
  // Sidene som er byttet ut: #indre-tsunami, #indre-plategrenser og #indre-hotspot står i presentasjoner og skal åpne det nye
  const gamle = async () => {
    const feil = [], page = await ny({ viewport: { width: 1290, height: 640 }, reducedMotion: 'reduce' }, feil), del = async (id, d) => { const f = await ramme(page, id); await f.waitForFunction(d => document.getElementById('app').dataset.klar && document.querySelector('.seg [aria-selected=true]').dataset.del === d, d, { timeout: 45000 }); assert.equal(await page.evaluate(() => document.querySelector('.page-section.active').id), id); };
    await page.goto(base + '/geografi.html#indre-tsunami', { waitUntil: 'domcontentloaded' }); await del('indre-geofarer', 'tsunami'); await adresse(page, '#indre-geofarer-tsunami');
    for (const [fra, til, d] of [['plategrenser', '#indre-platedrift', 'andes'], ['hotspot', '#indre-platedrift-hawaii', 'hawaii'], ['platedrift-himalaya', '#indre-platedrift-himalaya', 'himalaya']]) { await page.evaluate(h => { location.hash = h; }, '#indre-' + fra); await del('indre-platedrift', d); await adresse(page, til); }
    assert.equal(await page.locator('.submenu-item.active').innerText(), 'Platedrift og landformer');
    for (const [fra, til] of [['plategrenser.html#transform', 'platedrift-og-landformer.html'], ['hotspot.html', 'platedrift-og-landformer.html'], ['tsunami.html', 'geofarer.html']]) { await page.goto(base + '/geografi/' + fra, { waitUntil: 'domcontentloaded' }); await page.waitForURL('**/' + til + '*'); await page.waitForFunction(() => document.getElementById('app')?.dataset.klar, null, { timeout: 45000 }); assert.equal(await page.locator('.seg [aria-selected=true]').getAttribute('data-del'), { plategrenser: 'sanandreas', hotspot: 'hawaii', tsunami: 'tsunami' }[fra.split('.')[0]], fra); }
    assert.deepEqual(feil, []); await page.context().close(); console.log('Gamle adresser: ok');
  };
  // Fagstoff: adresse til hvert tema, og lenkene går til riktig fane uten ny lasting
  const fagstoff = async () => {
    const feil = [], page = await ny({ viewport: { width: 1290, height: 640 }, reducedMotion: 'reduce' }, feil), tema = (f, t) => f.waitForFunction(t => document.getElementById('app').dataset.tema === t, t, { timeout: 20000 });
    await page.goto(base + '/geografi.html#indre-fagstoff-skorpa', { waitUntil: 'domcontentloaded' }); const f = await (await page.waitForSelector('#indre-fagstoff > iframe[src]', { timeout: 20000, state: 'attached' })).contentFrame(); await f.waitForSelector('#app[data-tema]', { state: 'attached' }); await tema(f, 'skorpa'); await adresse(page, '#indre-fagstoff-skorpa');
    await page.evaluate(() => { window.samme = true; });
    for (const [fra, til] of [['skorpa', '#indre-platedrift'], ['grenser-kontkont', '#indre-platedrift-himalaya'], ['vulkaner', '#indre-geofarer-vulkan']]) {
      await page.evaluate(() => { location.hash = '#indre-fagstoff'; }); await page.waitForFunction(() => document.querySelector('.page-section.active')?.id === 'indre-fagstoff'); await f.evaluate(h => { location.hash = h; }, fra); await tema(f, fra.split('-')[0]); await f.locator('.tema:not([hidden]) .lenker .videre').click();
      const id = til.slice(1).split('-').slice(0, 2).join('-'); await page.waitForFunction(i => document.querySelector('.page-section.active')?.id === i, id); await ramme(page, id); await page.waitForFunction(h => location.hash === h, til, { timeout: 30000 });
    }
    assert.equal(await page.evaluate(() => window.samme), true, 'lenkene laster ikke siden på nytt');
    assert.deepEqual(feil, []); await page.context().close(); console.log('Fagstoff i menyen: ok');
  };
  const DEL = { stor, liten, lenker, gamle, fagstoff }, kjor = (process.env.DEL || 'stor liten lenker gamle fagstoff').split(' ').map(n => DEL[n]); // DEL=gamle kjører bare den delen
  try { for (let i = 0; i < kjor.length; i += 3) await Promise.all(kjor.slice(i, i + 3).map(f => f())); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
