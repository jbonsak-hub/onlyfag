// «Tre dråper, tre hav»: tre dråper fra samme pass, elver til hvert sitt hav (trykk, dra og tastatur), to dråper tett sammen, der tre farger møtes, Volga og giften i Rhinen.
const TEMA = { tema: 'ytre', tittel: 'Tre dråper, tre hav' };
// Steder i kartet: [lengde, bredde].
const STUTTGART = [9.1, 48.85], ULM = [10.1, 48.35], KLEPAC = [16.68, 50.06], LUNGHIN = [9.67, 46.41], UKRAINA = [31, 49.5], ATLANTEREN = [-16, 50], ISLAND = [-19, 65], TYRKIA = [33, 39.5], NAER_KLEPAC = [19.7, 50.6];
// Kjente steder og havet elva gjennom dem når. Mange ligger tett ved et vannskille, og Lagan, Nissan og Porsanger har vært feil før.
const RENNER = { Nordsjøen: [[14.04, 57.18], [13.94, 56.83], [13.53, 57.3], [12.9, 56.24], [9.84, 46.8], [8.59, 46.64], [5.38, 49.16], [14.47, 48.97], [11.38, 62.57]], Østersjøen: [[14.8, 56.88], [14.14, 56.55], [20.3, 49.06], [24.03, 49.87], [30.2, 55.19], [34.05, 57.88]], Norskehavet: [[7.21, 62.09], [9.69, 62.59], [23.25, 69.95]], Barentshavet: [[24.96, 70.05], [25.5, 69.47], [39.9, 59.22]], Middelhavet: [[6.86, 47.64], [-1.64, 42.81], [10.06, 46.32]], Svartehavet: [[9.84, 46.5], [12.28, 46.73], [27.56, 53.9], [11.86, 49.44]], Atlanterhavet: [[5.14, 48.11], [4.3, 46.95], [3.5, 44.52], [-3.7, 42.34]], Kaspihavet: [[37.62, 54.19], [49.66, 58.6]] };
// Navn og merker i kartet som ligger oppå hverandre.
const oppaa = o => o.rot.locator('.vann-over').evaluate(n => { const L = [...n.querySelectorAll('.vann-felt, .vann-hav')].filter(k => !k.matches('.ute, .borte')).map(k => [k.textContent, k.getBoundingClientRect()]); return L.flatMap(([t, p], i) => L.slice(i + 1).filter(([, r]) => p.left < r.right - 2 && r.left < p.right - 2 && p.top < r.bottom - 2 && r.top < p.bottom - 2).map(([s]) => t + ' og ' + s)); });

module.exports = {
  ...TEMA,
  async svar({ apne, assert }) {
    const o = await apne(TEMA), sted = s => o.fig(async (f, [lo, la]) => { const { plan } = await import('/assets/geography/ytreoppgaver/vannskiller-data.js?v=1'); return f.prosent(...f.px(...plan(lo, la))); }, s), pek = async s => o.klikk(await sted(s));
    const status = () => o.rot.locator('.vann-status').innerText(), hav = n => o.rot.locator('.vann-hav.brikke', { hasText: n }), felt = i => o.rot.locator('.vann-felt').nth(i), klar = () => o.page.waitForFunction(() => document.querySelector('#landform-ytre .vann-kart.klart'));

    await o.del(0); await klar(); await o.velg('Nordsjøen', 'Østersjøen', 'Middelhavet'); await o.sjekk(/[Ii]kke|[Ee]t av|mangler|feil/); await o.velg('Østersjøen', 'Svartehavet'); await o.sjekk(/Riktig/);
    assert.match(await o.fasit(), /vannskille/); await o.ro(300); assert.deepEqual(await o.fig(f => f.draaper.map(d => d.hav).sort()), [2, 6, 7]); assert.equal(await o.fig(f => f.skiller?.navn), 'tre');

    assert.deepEqual(await o.fig(async (f, S) => { const { plan } = await import('/assets/geography/ytreoppgaver/vannskiller-data.js?v=1'); return Object.entries(S).flatMap(([h, L]) => L.filter(p => (f.d.navn[f.d.havVed(...plan(...p))] || 'ingen') !== h).map(p => p + ' skal til ' + h)); }, RENNER), []);

    // Trykk, dra og trykk rett på området.
    await o.del(1); await o.ro(200); assert.equal(await o.fig(f => f.draaper.length + f.merker.length), 0, 'noe ble hengende igjen fra forrige deloppgave');
    await hav('Østersjøen').click(); await felt(0).click(); assert.match(await status(), /Ikke Østersjøen/); await o.sjekk(/0 av 5/); await hav('Nordsjøen').click(); await felt(0).click(); assert.match(await status(), /Rhinen renner til Nordsjøen/); assert.doesNotMatch(await o.melding(), /av 5/, 'det gamle resultatet står igjen etter et nytt svar');
    const midt = async l => { const b = await l.boundingBox(), r = await o.flate().boundingBox(); return [(b.x + b.width / 2 - r.x) / r.width * 100, (b.y + b.height / 2 - r.y) / r.height * 100]; };
    await o.dra(await midt(hav('Svartehavet')), await midt(felt(1))); assert.match(await status(), /Donau renner til Svartehavet/); await o.dra(await midt(felt(2)), await midt(hav('Middelhavet'))); assert.match(await status(), /Rhône/);
    await hav('Østersjøen').click(); await pek([21.3, 52.6]); assert.match(await status(), /Wisła/); await hav('Atlanterhavet').click(); await felt(4).click(); await o.ro(250); assert.match(await o.melding(), /Riktig/); assert.match(await o.fasit(), /19 land/); assert.equal(await o.fig(f => f.skiller.navn), 'b');

    await o.del(2); await o.ro(200); await hav('Nordsjøen').click(); await felt(4).click(); assert.match(await status(), /engelske kanal.*Atlanterhavet/); const SVAR = ['Middelhavet', 'Nordsjøen', 'Svartehavet', 'Middelhavet', 'Atlanterhavet', 'Østersjøen'];
    for (const [i, h] of SVAR.entries()) { await hav(h).focus(); await o.page.keyboard.press('Enter'); await felt(i).focus(); await o.page.keyboard.press('Enter'); } await o.ro(900); assert.match(await o.melding(), /Riktig/); assert.equal(await o.rot.locator('.vann-hav:not(.brikke)').count(), 8); assert.equal(await o.fig(f => f.skiller.navn), 'alle');
    await o.ro(300); const dekker = () => o.rot.locator('.vann-felt.ferdig').evaluateAll(L => { const R = L.map(n => [n.textContent, n.getBoundingClientRect()]), ut = []; R.forEach(([a, p], i) => R.slice(i + 1).forEach(([b, q]) => { if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) ut.push(a + ' og ' + b); })); return ut; });
    assert.deepEqual(await dekker(), [], 'elvenavnene ligger oppå hverandre');
    // Snus telefonen mens fasiten er åpen, finner navnene ny plass, og elvenavnene er borte til det er plass til dem igjen.
    for (const [width, height, n] of [[402, 780, 0], [780, 402, 6], [1350, 600, 6]]) { await o.page.setViewportSize({ width, height }); await o.ro(350); assert.equal(await o.rot.locator('.vann-felt:not(.ute)').count(), n); if (width !== 780) assert.deepEqual(await oppaa(o), [], 'navn oppå hverandre etter at vinduet er endret til ' + width); }

    // To dråper i hvert sitt hav: eleven halverer avstanden til de ligger tett nok.
    await o.del(3); await o.ro(900); await pek(ATLANTEREN); await o.ro(100); assert.match(await status(), /rett i sjøen/); for (const s of [ISLAND, TYRKIA]) { await pek(s); await o.ro(100); assert.match(await status(), /ingen elver der/); } await pek(STUTTGART); await o.ro(150); assert.match(await status(), /med Rhinen til Nordsjøen/); await pek(ULM); await o.ro(150); assert.match(await status(), /Donau til Svartehavet/);
    for (let i = 0; i < 9 && !/Riktig/.test(await o.melding()); i++) { await o.ro(i ? 900 : 1900); await o.klikk(await o.fig(f => { const p = f.par; return f.prosent(...f.px((p.a.x + p.b.x) / 2, (p.a.y + p.b.y) / 2)); })); await o.ro(250); }
    assert.match(await o.melding(), /Riktig.* km fra hverandre/); assert.equal(await o.flate().evaluate(n => getComputedStyle(n).touchAction), 'none', 'det innzoomede kartet skal kunne dras med fingeren'); assert.match(await o.fasit(), /bakketopp/);

    await o.del(4); await o.ro(700); await pek(ATLANTEREN); await o.sjekk(/ingen farger/); await pek(UKRAINA); await o.sjekk(/én eller to farger/); await pek(NAER_KLEPAC); await o.sjekk(/Nesten/); await pek(KLEPAC); await o.sjekk(/Riktig\. Du fant punktet ved fjellet Klepáč/); await o.ro(300); assert.equal(await o.fig(f => f.draaper.length), 3);
    await o.del(5); await o.ro(200); await o.velg('Det får Kaspihavet til å stige'); await o.sjekk(/[Ii]kke riktig/); await o.velg('Det fordamper'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /innsjø/);
    await o.del(4); await o.ro(200); assert.match(await o.melding(), /Riktig\. Du fant punktet ved fjellet Klepáč/, 'svaret skal være det samme når deloppgaven åpnes igjen'); await o.knapp('Skjul fasit'); await pek(LUNGHIN); await o.sjekk(/Riktig.*Lunghinpasset/);

    await o.del(6, { inn: false }); await o.ro(300); assert.ok(await o.rot.locator('.vann-by').evaluateAll(L => L.every(n => getComputedStyle(n).opacity === '0')), 'bynavnene skal ikke vises før kartet har zoomet inn'); await o.del(6); await o.ro(200);
    const by = n => o.rot.locator('.vann-by', { hasText: n }).click(); await by('Zürich'); await o.sjekk(/oppover/); await by('Zürich'); await by('München'); await o.sjekk(/Donau/); await by('München'); await by('Köln'); await o.sjekk(/mangler/); await by('Strasbourg'); await by('Rotterdam'); await o.sjekk(/Riktig/); await o.ro(200); assert.equal(await o.rot.locator('.vann-by.rammet').count(), 3); assert.match(await o.fasit(), /150\s000 ål/);

    // Trådkorset for tastatur finnes bare der eleven klikker i kartet, og Enter slipper én dråpe også når delen åpnes igjen.
    const sikte = () => o.flate().getAttribute('tabindex'), antall = () => o.fig(f => f.scene.state.draaper.length); assert.equal(await sikte(), null, 'kartet får fokus selv om det ikke er noe å klikke på'); await o.del(3); await o.ro(900); assert.equal(await sikte(), '0'); const n0 = await antall(); await o.flate().focus(); for (let i = 0; i < 5; i++) await o.page.keyboard.press('ArrowDown'); await o.page.keyboard.press('Enter'); await o.ro(100); assert.equal(await antall(), n0 + 1, 'Enter skal slippe én dråpe');

    // I en smal figur på PC skal alle havene ha navnet sitt, og navnene skal holde seg innenfor kartet.
    const p = await apne(TEMA, { width: 1066, height: 651, apen: true }); await p.del(4); await p.ro(900); assert.deepEqual(await p.rot.locator('.vann-hav').evaluateAll(L => { const r = L[0].closest('.kart-rute').getBoundingClientRect(); return L.filter(n => { const b = n.getBoundingClientRect(); return n.classList.contains('ute') || b.left < r.left || b.right > r.right; }).map(n => n.textContent); }), []); assert.equal(await p.rot.locator('.vann-hav').count(), 8);
    // Fasiten uten svar: to dråper som faktisk ender i hvert sitt hav.
    await p.del(3); await p.ro(600); assert.ok(await p.fig(f => { const o = f.noder.find(o => o.node.textContent === 'Nordsjøen'), [x, y] = f.skiltplass({}, [o.X, o.Y + 24], [o.X, o.Y + 184], 160, 40); return Math.abs(y - o.Y) > 25; }), 'avstanden står oppå Nordsjøen'); await p.sjekk(/Klikk på land/); assert.match(await p.fasit(), /bakketopp/); assert.match(await p.melding(), /Riktig\. 9,4 km fra hverandre/); assert.deepEqual(await p.fig(f => f.draaper.map(d => d.hav).sort()), [2, 7]);
    // Et havnavn som havner under oversiktskartet nede til høyre, er borte så lenge.
    const svarte = async (u, v) => { await p.fig(async (f, [u, v]) => { const { plan } = await import('/assets/geography/ytreoppgaver/vannskiller-data.js?v=1'), [x, y] = plan(34.4, 43.2), k = f.helt().k * 2.4; f.nt++; f.frittKamera({ x: x - (u - .5) * f.B / k, y: y + (v - .5) * f.H / k, k }); }, [u, v]); await p.ro(300); return p.rot.locator('.vann-hav', { hasText: 'Svartehavet' }).evaluate(n => n.classList.contains('ute')); }; await p.ro(700); assert.equal(await svarte(.8, .85), true, 'Svartehavet ligger oppå oversiktskartet'); assert.equal(await svarte(.4, .5), false);

    // Stor skjerm: elvene og vannskillet synes også når kartet er helt inne på de to dråpene, og det fulle bildet kommer tilbake etter at eleven har zoomet.
    const s = await apne(TEMA, { width: 1920, height: 1080 }), tegnet = () => s.fig(f => [f.lett, f.lagrede?.get('skillealle')?.n === [f.K.x, f.K.y, f.K.k, f.grunn.width, f.grunn.height].join()]); await s.del(3); await s.ro(600); await s.sjekk(/Klikk på land/); await s.fasit(); await s.ro(1000); assert.deepEqual(await tegnet(), [false, true], 'vannskillet mangler på stor skjerm');
    const r = await s.flate().boundingBox(), k0 = await s.fig(f => f.K.k); await s.page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); for (let i = 0; i < 6; i++) await s.page.mouse.wheel(0, -120); await s.ro(900); assert.ok(await s.fig(f => f.K.k) > k0, 'hjulet skal ikke zoome ut når eleven zoomer inn'); assert.deepEqual(await tegnet(), [false, true], 'vannskillet mangler etter zoom');

    // Raske bytter midt i animasjonene: ingenting blir hengende igjen.
    const q = await apne(TEMA, { rolig: false }), fig = fn => q.fig(fn), b = q.rot.locator('.land-practice-intro button'); await q.del(0, { inn: false }); await q.page.waitForFunction(() => document.querySelector('#landform-ytre .vann-kart.klart')); await b.click(); await q.ro(900);
    for (const i of [1, 4, 2, 5, 3, 4, 1]) { await q.del(i, { inn: false }); await q.ro(160); } await q.ro(1500);
    assert.deepEqual(await fig(f => [f.draaper.length, f.farger.length, f.merker.length, f.v.skraa, f.v.skille, f.framhevet.length, f.over.querySelectorAll('.vann-felt').length, f.over.querySelectorAll('.vann-hav').length, f.over.querySelectorAll('.vann-skilt, .vann-by, .vann-knapper').length]), [0, 0, 0, 0, 0, 5, 5, 5, 0]);

    // Eleven går bort midt i zoomen og kommer rett tilbake: introduksjonen zoomer helt inn til passet.
    await q.del(0, { inn: false }); await b.click(); await q.ro(500); await q.del(1, { inn: false }); await q.ro(100); await q.del(0); assert.equal(await fig(f => f.v.skraa), 1); await q.rot.locator('.vann-knapper').waitFor();
    // Navn og merker ligger ikke oppå hverandre mens kartet flyr ut fra passet.
    await q.del(1); for (let i = 0; i < 8; i++) { assert.deepEqual(await oppaa(q), []); await q.ro(80); } await q.ro(700); assert.equal(await q.rot.locator('.vann-over > .ute').count(), 0); await q.del(0); await q.rot.locator('.vann-knapper').waitFor();
    // Skråbildet legger seg ikke oppå kartet når eleven velger noe annet på veien dit.
    const skraa = async (hva, ms) => { await q.ro(ms); assert.deepEqual(await fig(f => [f.v.skraa, f.v.kam]), [0, 1], hva); }; for (const n of ['Følg elvene', 'Ved passet', 'Følg elvene']) { await q.knapp(n); await q.ro(250); } await skraa('fra passet til elvene', 3400);
    await q.velg('Nordsjøen', 'Østersjøen', 'Middelhavet'); await q.sjekk(/riktig|mangler/i); await q.ro(200); await q.velg('Østersjøen', 'Svartehavet'); await q.sjekk(/Riktig/); await skraa('rett svar like etter et galt', 2200); assert.equal(await fig(f => f.skiller?.navn), 'tre');
    await q.knapp('Skjul fasit'); await q.ro(300); await q.del(1); await skraa('bytte på vei ned til passet', 2000);
    // Den som sjekker selv før kartet gjør det, får beholde fasiten.
    for (const [i, h] of ['Nordsjøen', 'Svartehavet', 'Middelhavet', 'Østersjøen', 'Atlanterhavet'].entries()) { await q.rot.locator('.vann-hav.brikke', { hasText: h }).click(); await q.rot.locator('.vann-felt').nth(i).click(); } await q.sjekk(/Riktig/); await q.ro(2000); assert.match(await q.melding(), /Skjul fasit Riktig/, 'fasiten lukket seg av seg selv');
    // Lukkes fasiten med Europa halvveis farget, kommer vannskillene med en gang den åpnes igjen, og fargene blir ferdige.
    await q.del(2); await q.ro(900); for (const [i, h] of SVAR.entries()) { await q.rot.locator('.vann-hav.brikke', { hasText: h }).click(); await q.rot.locator('.vann-felt').nth(i).click(); } await q.sjekk(/Riktig/); const til = async (fn, ms = 9000) => { const t0 = Date.now(); while (!(await fig(fn)) && Date.now() - t0 < ms) await q.ro(50); return Date.now() - t0; }; await til(f => f.farger.some(x => x.n.startsWith('fyllh'))); await q.knapp('Skjul fasit'); await q.ro(450); assert.deepEqual(await fig(f => [f.v.skille, f.v.sveip]), [0, 0]);
    await q.sjekk(/Riktig/); const ms = await til(f => f.v.sveip > 0); assert.ok(ms < 2000, 'kartet sto stille i ' + ms + ' ms før vannskillene kom'); await q.ro(2800); assert.deepEqual(await fig(f => [f.v.sveip, f.farger.length, f.farger.every(x => x.n.startsWith('fyllh') && f.v[x.n] === 1)]), [1, 8, true]);
  },
};
