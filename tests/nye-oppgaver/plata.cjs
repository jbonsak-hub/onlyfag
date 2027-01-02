// «Skjelvene avslører plata»: klikk på de dypeste skjelvene, løft kartet på høykant, legg linja, bøy sjokoladene, flytt vulkanen og sammenlign tre steder.
const TEMA = { tema: 'indre', tittel: 'Skjelvene avslører plata' };
const DATA = '/assets/geography/indreoppgaver/plata-data.js?v=1';

module.exports = {
  ...TEMA,
  async svar({ apne, assert }) {
    const hjelp = o => {
      const kart = (u, v) => o.fig(async (f, [fil, u, v]) => { const { se } = await import(fil); return f.prosent(...se(f.kam(), u, v)); }, [DATA, u, v]);
      const snitt = (x, d) => o.fig((f, [x, d]) => { const K = f.snittkam(); return f.prosent(K.x(x), K.y(d)); }, [x, d]);
      const v = (...navn) => o.fig((f, navn) => navn.map(n => Math.round(f.v[n] * 100) / 100), navn), knapp = n => o.rot.getByRole('button', { name: n, exact: true });
      return { kart, snitt, v, knapp, trykk: async (...p) => o.klikk(await kart(...p)), punkt: async (fra, til) => o.dra(await snitt(...fra), await snitt(...til)), skjul: () => knapp('Skjul fasit').click(), grep: n => o.rot.locator('.plata-grep:visible').nth(n),
        // Teksten på et håndtak settes når neste bilde tegnes.
        tekst: async n => { await o.fig(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); return o.rot.locator('.plata-grep:visible').nth(n).getAttribute('aria-valuetext'); } };
    };
    const o = await apne(TEMA), { kart, v, knapp, trykk, punkt, skjul, grep, tekst } = hjelp(o); assert.equal(await o.antall(), 6);

    // a) Innledningen med kloden, og så klikket. Et sted med mange dype skjelv er riktig, og det er ett dypt skjelv alene også.
    await o.del(0, { inn: false }); assert.match(await o.rot.locator('.land-practice-prompt').innerText(), /New Zealand.*57 kilometer.*dyphavsgropa/s); assert.deepEqual(await v('inn', 'ramme'), [0, 1]);
    await o.del(0); assert.deepEqual(await v('inn', 'e', 'omg', 'ramme', 'dyp'), [1, 90, 1, 0, 0]); assert.ok(await knapp('Sjekk svar').isDisabled());
    await trykk(240, 100); await o.sjekk(/bare rundt 40 kilometer nede\. Sammenlign fargen/); await trykk(310, 150); await o.sjekk(/Havet er dypt her/); await trykk(450, 0); await o.sjekk(/nesten ingen skjelv/); await trykk(-100, 50); await o.sjekk(/Nesten\. Her startet skjelvene rundt 400 kilometer nede, men noen steder er de enda dypere/); await trykk(-160, -250); await o.sjekk(/Riktig\..*De aller dypeste ligger litt lenger til venstre/);
    for (const p of [[-235, -200], [-200, 250], [-330, -120]]) { await trykk(...p); await o.sjekk(/Riktig\. Her startet skjelvene rundt [56]\d0 kilometer nede/); }
    const alene = await o.fig(f => { const S = f.d.skjelv; return S.find(q => q[2] > 500 && Math.abs(q[0]) < 560 && Math.abs(q[1]) < 360 && S.filter(r => Math.hypot(r[0] - q[0], r[1] - q[1]) < 60).length < 3); }); await trykk(alene[0], alene[1]); await o.sjekk(/Riktig\. Dette skjelvet startet rundt \d{3} kilometer nede/);
    assert.match(await o.fasit(), /over 600 kilometer.*Brønnøysund/); assert.deepEqual(await v('dyp'), [1]);

    // b) Kartet løftes med mus og med tastatur. Fasiten viser bandet fra en annen kant, og figuren kan dreies.
    await o.del(1); assert.deepEqual(await v('e', 'dyp', 'omg', 'loft'), [90, 0, 0, 1]); const kant = () => o.fig(f => f.prosent(...f.kant()));
    await o.dra(await kant(), [50, 55]); let [e] = await v('e'); assert.ok(e > 20 && e < 60, 'kartet følger musa: ' + e); await o.dra(await kant(), [50, 4]); assert.deepEqual(await v('e'), [0]);
    await grep(0).focus(); await o.page.keyboard.press('Home'); assert.deepEqual(await v('e'), [90]); for (let i = 0; i < 3; i++) await o.page.keyboard.press('ArrowUp'); assert.deepEqual(await v('e'), [72]); assert.match(await tekst(0), /18 av 90 grader/); await o.page.keyboard.press('End'); assert.deepEqual(await v('e'), [0]);
    await o.velg('En rund klump'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /skrått bånd.*650 kilometer/); assert.deepEqual(await v('e', 'az', 'loft'), [9, -34, 0]);
    await o.dra([40, 60], [60, 60]); assert.notDeepEqual(await v('az'), [-34]); await skjul(); assert.deepEqual(await v('e', 'az', 'loft'), [0, 0, 1]); await o.velg('Ett skrått bånd'); await o.sjekk(/Riktig/);

    // c) Linja: hint for bunnen, toppen og midten, og så riktig. Plata vises først når linja er på plass. En linje som følger ni av ti skjelv fra gropa og ned, er riktig selv om svingen er litt grov.
    await o.del(2); assert.deepEqual(await v('e', 'skive', 'plate', 'strek', 'loft'), [0, 1, 0, 1, 0]); assert.ok(await knapp('Sjekk svar').isDisabled());
    await punkt([330, 170], [152, 52]); await o.sjekk(/Linja stopper for tidlig/); await punkt([600, 300], [541, 656]); await o.sjekk(/må begynne oppe ved dyphavsgropa/); assert.deepEqual(await v('plate'), [0]); await punkt([95, 250], [10, 27]); await punkt([152, 52], [330, 230]); await o.sjekk(/Øverst ligger skjelvene ganske flatt/); await punkt([330, 230], [244, 169]); await o.sjekk(/Riktig\. Linja følger 36\d av 394 skjelv/); await skjul();
    await punkt([244, 169], [152, 52]); await o.sjekk(/Riktig\. Linja følger 3[78]\d av 394 skjelv/); assert.match(await o.fasit(), /Stillehavsplata, et stivt flak av berg.*90 kilometer tykt/); assert.deepEqual(await v('plate', 'platenavn', 'strek'), [1, 1, 0]);
    await skjul(); assert.deepEqual(await v('plate', 'strek'), [0, 1]); await grep(1).focus(); const for_ = await tekst(1); await o.page.keyboard.press('ArrowLeft'); await o.page.keyboard.press('ArrowDown'); assert.match(for_, /^15[0-4] km fra/); assert.match(await tekst(1), /^16[0-4] km fra dyphavsgropa, 6[0-4] km ned/);

    // d) Den kalde sjokoladen knekker, den varme siger. Et trykk til legger på en ny.
    await o.del(3); assert.deepEqual(await v('sjoko', 'mantel'), [1, 0]); await grep(0).click(); await grep(1).focus(); await o.page.keyboard.press('Enter'); await o.ro(60);
    assert.deepEqual(await o.fig(f => f.sjoko.plater.map(p => [p.brutt > 1, p.boy > 30])), [[true, false], [false, true]]); await o.rot.getByRole('button', { name: 'Legg på en ny sjokolade: fra kjøleskapet' }).click(); assert.equal(await o.fig(f => f.sjoko.plater[0].brutt), 0);
    await o.velg('Berget rundt er smeltet'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /har vært havbunn.*hvert brudd er et jordskjelv.*Det er også fast/); assert.deepEqual(await v('sjoko', 'plate', 'mantel', 'siger'), [0, 1, 1, 1]); await skjul(); await o.velg('Plata er kald og stiv'); await o.sjekk(/Riktig/);

    // e) Vulkanen dras til stedet der skjelvene under er rundt 120 km nede. Den ekte vulkanen står rett over det dypet, og den kan ikke dras oppå navnet på gropa.
    await o.del(4); assert.deepEqual(await v('vulkan', 'vann', 'smelte', 'sky', 'siger', 'platenavn'), [1, 0, 0, 0, 0, 0]); const flytt = async x => { const b = await grep(0).boundingBox(), q = await o.fig((f, x) => { const r = f.ruter[0].rot.getBoundingClientRect(), K = f.snittkam(); return r.left + K.x(x); }, x); await o.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await o.page.mouse.down(); await o.page.mouse.move(q, b.y + 20, { steps: 5 }); await o.page.mouse.up(); };
    const ekte = await o.fig(async () => { const { dypVed, FORM } = await import('/assets/geography/indreoppgaver/plata-snitt.js?v=1'), { VULKAN } = await import('/assets/geography/indreoppgaver/plata-figur.js?v=1'); return ['tonga', 'japan', 'marianene'].map(n => dypVed(FORM[n], VULKAN[n])); }); assert.ok(Math.abs(ekte[0] - 118) < 5 && ekte.every(d => d > 95 && d < 160), 'skjelvene under de ekte vulkanene: ' + ekte); await flytt(-40); assert.deepEqual(await v('vx'), [40]);
    await flytt(120); await o.sjekk(/bare rundt \d0 kilometer nede\. Flytt den lenger fra/); await flytt(290); await o.sjekk(/rundt 2\d0 kilometer nede\. Flytt den nærmere/); await grep(0).focus(); for (let i = 0; i < 18; i++) await o.page.keyboard.press('ArrowRight'); assert.match(await tekst(0), /^20\d km fra dyphavsgropa\. Skjelvene under er 1[12]\d km nede/);
    await o.sjekk(/Riktig\. Her er skjelvene rundt 1[12]0 kilometer nede/); assert.match(await o.fasit(), /med seg vann fra havbunnen.*magmaen.*200 kilometer/); assert.deepEqual(await v('vann', 'smelte', 'sky'), [1, 1, 1]);

    // f) Tre steder. Avstandene vises først i fasiten.
    await o.del(5); assert.deepEqual(await v('vifte', 'rekker', 'vulkan', 'sky', 'mantel'), [1, 0, 0, 0, 0]); await o.velg('Marianene'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /rundt 300 kilometer.*rundt 200/); assert.deepEqual(await v('rekker'), [1]); await skjul(); await o.velg('Japan'); await o.sjekk(/Riktig/);
    // Løste deloppgaver står slik eleven forlot dem.
    await o.del(4); assert.deepEqual(await v('vann', 'sky', 'vifte', 'rekker'), [1, 1, 0, 0]); await o.del(1); assert.deepEqual(await v('e', 'az', 'skive', 'vulkan', 'sky'), [9, -34, 0, 0, 0]); await o.del(0); assert.deepEqual(await v('e', 'dyp', 'omg'), [90, 1, 1]);

    // «Vis fasit» etter et galt svar setter linja og vulkanen på plass. På telefon kan kartkanten dras med fingeren, og ellers ruller siden.
    const q = await apne(TEMA, { width: 402, height: 780, mobil: true }), t = hjelp(q), cdp = await q.page.context().newCDPSession(q.page);
    const finger = async ([a, b], [c, d]) => { const r = await q.flate().boundingBox(), P = (u, w) => [{ x: r.x + r.width * u / 100, y: r.y + r.height * w / 100 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: P(a, b) }); for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: P(a + (c - a) * i / 6, b + (d - b) * i / 6) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await q.ro(150); };
    // Klikket kan også settes med piltastene. Trådkorset finnes bare i a.
    await q.del(0); await q.flate().focus(); for (let i = 0; i < 5; i++) await q.page.keyboard.press('ArrowLeft'); await q.page.keyboard.press('Enter'); await q.sjekk(/kilometer nede|nesten ingen skjelv/); const stopp = () => q.fig(f => [f.ruter[0].rot.tabIndex, f.ruter[0].rot.getAttribute('role')]); assert.deepEqual(await stopp(), [0, 'application']); await q.del(1); assert.deepEqual(await stopp(), [-1, null]); await q.del(0); assert.deepEqual(await stopp(), [0, 'application']); assert.equal(await q.fig(f => f.ruter[0].rot.querySelectorAll('.kart-kors').length), 1);
    await q.del(1); await q.flate().scrollIntoViewIfNeeded(); await finger([50, 40], [50, 20]); assert.deepEqual(await t.v('e'), [90]); await q.flate().scrollIntoViewIfNeeded(); const [, y] = await q.fig(f => f.prosent(...f.kant())); await finger([15, y], [15, y - 40]); [e] = await t.v('e'); assert.ok(e < 60, 'fingeren løfter kartkanten: ' + e);
    await q.del(2); await t.grep(0).focus(); await q.page.keyboard.press('ArrowUp'); await q.sjekk(/Linja stopper for tidlig/); await q.fasit(); assert.match(await q.melding(), /Slik ligger skjelvene/); assert.ok(await q.fig(f => f.linje.every((p, i) => Math.hypot(p[0] - [10, 152, 541][i], p[1] - [27, 52, 656][i]) < 2)));
    await q.del(4); await t.grep(0).focus(); await q.page.keyboard.press('ArrowLeft'); await q.sjekk(/lenger fra/); await q.fasit(); assert.match(await q.melding(), /Her står vulkanene i Tonga/); assert.deepEqual(await t.v('vx', 'sky'), [198, 1]);

    // Med bevegelse: forlater eleven a før alle skjelvene er kommet, kommer de på nytt neste gang. Åpnes fasiten midt i, står alle der.
    const m = await apne(TEMA, { rolig: false }), b = hjelp(m), tid = () => m.fig(f => f.v.tid); await m.del(0); await m.ro(700); await m.del(3); await m.ro(300); assert.equal(await tid(), 32); await m.del(0); await m.ro(250); assert.ok(await tid() < 12, 'skjelvene kommer på nytt');
    await b.trykk(-235, 60); await m.sjekk(/Riktig/); await m.ro(200); assert.equal(await tid(), 32); await m.del(1); await m.ro(300); await m.del(0); await m.ro(300); assert.equal(await tid(), 32);
    // Eleven bytter deloppgave midt i, og ingenting fra den forrige blir stående.
    await m.del(1); await m.ro(250); await m.del(2); await m.ro(500); await m.del(4); await m.ro(350); await m.del(3); await m.ro(200); await m.del(5); await m.ro(300); await m.del(0);
    const slutt = Date.now() + 9000; while (Date.now() < slutt && (await m.fig(f => f.spor.size) || await m.rot.locator('.plata-stille').count())) await m.ro(150); assert.deepEqual(await b.v('e', 'omg', 'skive', 'plate', 'mantel', 'sjoko', 'vulkan', 'vifte', 'strek'), [90, 1, 0, 0, 0, 0, 0, 0, 0]); assert.equal(await m.rot.locator('.plata-stille').count(), 0); assert.equal(await m.rot.locator('.plata-grep:visible').count(), 0);
  },
};
