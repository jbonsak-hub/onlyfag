// «Hvor startet jordskjelvet?»: eget skjelv, avlesning med mus og piltaster, tre steder på samme sirkel, klikk der sirklene møtes, og byen som avsløres til slutt. Leser også det som tegnes i lerretet: ingen tekst oppå tekst, og ingenting som henger igjen når eleven bytter del.
const TEMA = { tema: 'indre', tittel: 'Hvor startet jordskjelvet?' };
// Steder i kartet: [bredde, lengde].
const NAER = [-43.1, 172.0], TJUE = [-44.087, 171.435], SIRKEL = [-43.3, 171.3], TETT = [-43.46, 171.47], NORD = [-42.05, 171.6], OEST = [-43.25, 173.28], FJELL = [-43.1, 171.16], KYST = [-43.6, 172.68], HAV = [-43.9, 173.4];

// Skriver ned all tekst i lerretet, bilde for bilde, sammen med det figuren holder på med: [tekst, venstre, høyre, topp, bunn, styrke].
const vakt = () => {
  const P = CanvasRenderingContext2D.prototype, { fillText, clearRect } = P, figur = () => [...document.querySelectorAll('#landform-indre .land-practice-media *')].find(n => n.figur)?.figur; window.film = [];
  P.clearRect = function (x, y, B, H) { const f = this.canvas.isConnected && figur(); if (f) { const { rulle, kz, snitt, glass } = f.v; window.film.push({ B, H, innhold: f.innhold, rulle, kz, snitt, glass, tekst: [] }); } return clearRect.apply(this, arguments); };
  P.fillText = function (t, x, y) { const b = window.film.at(-1); if (b && this.canvas.isConnected && this.globalAlpha > .15) { const m = this.getTransform(), k = this.canvas.width / b.B, w = this.measureText(t).width, h = parseFloat(this.font.match(/([\d.]+)px/)[1]) * .42, X = (m.a * x + m.e) / k - w * ({ right: 1, center: .5 }[this.textAlign] ?? 0), Y = (m.d * y + m.f) / k; b.tekst.push([t, X, X + w, Y - h, Y + h, this.globalAlpha]); } return fillText.apply(this, arguments); };
};
// Tekst oppå tekst og tekst som er kuttet i kanten i ett bilde. fra: hvor tydelig teksten må være.
const trangt = ({ B, H, tekst }, fra = .15) => tekst.filter(t => t[5] > fra).flatMap(([t, a, b, c, d], i, alle) => [...a < -1 || b > B + 1 || c < -1 || d > H + 1 ? ['kuttet: ' + t] : [], ...alle.slice(0, i).filter(q => Math.min(b, q[2]) - Math.max(a, q[1]) > 1 && Math.min(d, q[4]) - Math.max(c, q[3]) > 1).map(q => t + ' oppå ' + q[0])]);

const hjelpere = (o, assert) => {
  const pek = async sted => o.klikk(await o.fig((f, s) => f.prosent(...f.punkt(s)), sted));
  const dra = async (strek, t) => { const [fra, til] = await o.fig((f, [n, t]) => { const r = f.rulle(), y = r.y + r.h * .6, x = u => r.x + f.xAv(u) + (n === 'p' ? -4 : 4); return [f.prosent(x(f.v[n]), y), f.prosent(x(t), y)]; }, [strek, t]); await o.dra(fra, til); };
  return {
    pek, dra, les: async (p, s) => { await dra('p', p); await dra('s', s); },
    ved: async (dx, dy) => o.klikk(await o.fig((f, d) => { const [x, y] = f.punkt([-42.7833, 172.2708]); return f.prosent(x + d[0], y + d[1]); }, [dx, dy])), // et stykke fra Lake Taylor, i piksler
    film: () => o.page.evaluate(() => window.film.splice(0)),
    rent: async hvor => { await o.ro(90); const b = await o.page.evaluate(() => window.film.at(-1)); assert.deepEqual(trangt(b), [], hvor); return b.tekst.map(t => t[0]); },
    til: async (hva, arg) => { for (let i = 0; i < 90 && !await o.fig(hva, arg); i++) await o.ro(100); assert.ok(await o.fig(hva, arg), 'ventet på ' + hva); },
  };
};

module.exports = {
  ...TEMA,
  async svar({ apne, assert }) {
    const o = await apne(TEMA), { pek, dra, les, ved, rent } = hjelpere(o, assert); await o.page.evaluate(vakt);
    const hemmelig = async () => assert.doesNotMatch(await o.rot.locator('.land-practice-layout').evaluate(r => r.innerText + [...r.querySelectorAll('[aria-label],[alt],[title]')].filter(n => n.getClientRects().length).map(n => [n.ariaLabel, n.alt, n.title]).join()), /Christchurch|2010|2011|\b185\b/, 'stedet er røpet for tidlig');

    await o.del(0); await hemmelig();
    await pek(NAER); await o.ro(200); await o.sjekk(/Pausen ble \d\ssekunder\. Prøv lenger unna/);
    await pek(HAV); await o.ro(200); await o.sjekk(/Pausen ble \d+\ssekunder/); for (const [ned, hva] of [[2, /Pausen ble under ett sekund\. Prøv lenger unna/], [8, /Pausen ble 1\ssekund\./]]) { await ved(0, ned); await o.ro(200); await o.sjekk(hva); }
    await pek(TJUE); await o.ro(200); await o.sjekk(/Riktig\. Pausen ble 20\ssekunder/); assert.match(await o.fasit(), /P.bølgen.*S.bølgen/); await hemmelig(); await rent('a, fasit');
    // Skjelv oppå navnet, tett ved hverandre og helt ute i kanten: tallene holder seg unna hverandre.
    await o.knapp('Skjul fasit'); for (const s of [[-60, 3], [-112, 4], [-96, 8], [20, 0], [26, 6], [0, 8], [-19, 29], [0, 44], [-22, -14], [-45, 24]]) { await ved(...s); await rent('a, skjelv ved ' + s); } await o.klikk([98.8, 30]); assert.equal((await rent('a, skjelv i kanten')).filter(t => t === '63 s').length, 2, 'pausen skal stå både på strimmelen og ved skjelvet');

    await o.del(1); await dra('p', 10.2); await dra('s', 49.9); await rent('b, flaggene i kantene'); await dra('p', 49); await rent('b, flaggene til høyre');
    await les(17.3, 33); await o.sjekk(/S står på det største utslaget/);
    await dra('p', 13); await o.sjekk(/P står for tidlig/); await dra('p', 21); await o.sjekk(/P står for sent/); await dra('p', 17.3); await dra('s', 25); await o.sjekk(/S står for tidlig/); await dra('s', 40); await o.sjekk(/S står for sent/);
    await dra('s', 29.0); const s = o.rot.locator('[data-strek="s"]'); await s.focus(); for (let i = 0; i < 4; i++) await o.page.keyboard.press('ArrowRight'); assert.match(await s.getAttribute('aria-valuetext'), /19,[345] sekunder/);
    await o.sjekk(/Riktig\. Skjelvet startet rundt (9[5-9]|10[0-2])\skm fra Lake Taylor/); await rent('b, fasit');

    // Sirkelen vises ikke før eleven har funnet tre steder som passer.
    await o.del(2); assert.equal(await o.fig(f => f.v.ring), 0); await pek(NAER); assert.match(await o.melding(), /To steder igjen/); await pek(SIRKEL); await pek(NORD); await rent('c, tre steder'); await o.sjekk(/Det røde merket er bare 4\d\skm unna/);
    await pek(TETT); await rent('c, to merker tett'); await o.sjekk(/nesten på samme sted/); assert.equal(await o.fig(f => f.v.ring), 0); await pek(OEST); await o.sjekk(/Riktig\. Alle tre/); assert.match(await o.fasit(), /ikke i hvilken retning/); assert.equal(await o.fig(f => f.v.ring), 1); assert.equal(await o.rot.locator('.kart-merke.riktig').count(), 3); await rent('c, fasit');
    // Merker oppå lappen, ved navnet og tett ved hverandre: tallene viker for hverandre.
    await o.knapp('Skjul fasit');
    for (const s of [[[-140, 2], [64, -16], [-40, 110]], [[70, -20], [90, -8], [100, -30]], [[-60, 4], [-100, -6], [-20, 12]]]) { await o.fig((f, s) => { const [x, y] = f.punkt([-42.7833, 172.2708]); f.state.steder.splice(0, 3, ...s.map(([a, b]) => f.fra(f.prosent(x + a, y + b)))); f.be(); }, s); const t = await rent('c, merker ved ' + s.join(' og ')); if (s[0][0] === -140) assert.equal(t.filter(x => / km$/.test(x)).length, 4); }

    await o.del(3); await les(27.3, 45.6); await o.sjekk(/Klikk i kartet/); await pek(HAV); await o.sjekk(/Det skulle vært/); await pek(FJELL); await o.sjekk(/Riktig.*fjellene/); await pek(KYST); await o.sjekk(/Riktig.*kysten/); await hemmelig(); await rent('d, fasit');

    await o.del(4); await les(23.1, 39.5); await pek(FJELL); await o.sjekk(/To av sirklene møtes her.*Rata Peaks/); await pek(KYST); await o.sjekk(/Riktig\. Du traff \d\skm fra/); assert.match(await o.fasit(), /episenteret/); await hemmelig(); await rent('e, fasit');
    // Elevens egne avlesninger følger med fra del til del.
    assert.deepEqual(await o.fig(f => Object.keys(f.lest).sort()), ['LTZ', 'RPZ', 'TRCS']);

    await o.del(5); await o.ro(200); for (const navn of [/4\. september 2010/, /22\. februar 2011/]) await o.rot.getByRole('button', { name: navn }).click();
    await o.velg('Skjelvet i 2010'); await o.sjekk(/[Ii]kke riktig/); assert.match(await o.fasit(), /185\smennesker/); await o.knapp('Skjul fasit'); await o.velg('Skjelvet i 2011'); await o.sjekk(/Riktig/); await rent('f, fasit');
    await o.del(6); await o.velg('Det startet rett ved byen'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /40\skm unna/); assert.equal(await o.fig(f => f.v.snitt), 1); await rent('g, fasit');

    // Den som hopper rett til den siste stasjonen, får sirklene fra de to andre, og fasiten setter alt på plass.
    const q = await apne(TEMA, { width: 402, height: 780, mobil: true }), smal = hjelpere(q, assert); await q.page.evaluate(vakt);
    await q.del(2); await q.rot.locator('.kart-rute').first().focus(); for (const t of ['ArrowRight', 'ArrowUp', 'ArrowUp']) { for (let i = 0; i < 6; i++) await q.page.keyboard.press(t); await q.page.keyboard.press('Enter'); }
    await q.sjekk(/merke/); await q.rot.getByRole('button', { name: 'Vis fasit', exact: true }).click(); assert.match(await q.melding(), /tre av mange steder/); assert.equal(await q.rot.locator('.kart-merke.riktig').count(), 3); await smal.rent('telefon: c, fasit');
    await q.del(4); await q.ro(150);
    assert.deepEqual(await q.fig(f => ['LTZ', 'TRCS'].map(n => Math.round(f.avstand(n)))), [98, 146]);
    const strek = n => q.rot.locator(`[data-strek="${n}"]`); await strek('p').focus(); await q.page.keyboard.press('ArrowRight'); await strek('s').focus(); await q.page.keyboard.press('ArrowRight'); await q.sjekk(/P står for tidlig/);
    await q.rot.getByRole('button', { name: 'Vis fasit', exact: true }).click(); assert.match(await q.melding(), /Her startet skjelvet/); assert.equal(await q.fig(f => Math.round(f.avstand('RPZ'))), 131); await smal.rent('telefon: e, fasit');
    await q.del(5); await q.fasit(); await smal.rent('telefon: f, fasit'); await q.del(6); await q.fasit(); await smal.rent('telefon: g, fasit');

    // Med animasjoner. Et klikk i kartet under innledningen zoomer inn, og klikk på veien lager ikke skjelv. Bytter eleven del på veien, kommer ikke innledningen tilbake.
    const r = await apne(TEMA, { rolig: false, dark: true }), f = hjelpere(r, assert), flate = '#landform-indre .land-practice-intro button'; await r.page.evaluate(vakt);
    await r.klikk([40, 50]); await r.ro(400); await r.klikk([55, 40]); await r.ro(700); assert.ok(await r.fig(f => !f.skjelv), 'et klikk i innledningen laget et skjelv'); const inn = (await f.film()).flatMap(b => b.tekst);
    assert.ok(!inn.some(t => t[0] === 'Plategrensa'), 'Plategrensa dukker opp i innledningen'); assert.ok(inn.some(t => t[0] === 'New Zealand' && t[5] < .9), 'navnene tones ikke ut');
    await r.del(3, { inn: false }); await r.ro(300); assert.equal(await r.page.locator(flate).count(), 0, 'innledningen kom tilbake'); assert.equal(await r.fig(f => f.mal), 'alle');
    // Strimmelen fra en stasjon beholder sin egen avlesning til den er borte.
    await f.til(f => !f.felt.hidden); await f.les(27.3, 45.6); await f.pek(KYST); await r.sjekk(/Riktig/); await r.ro(500); await f.film(); await r.del(4); await r.ro(600);
    for (const b of await f.film()) if (b.innhold === 'TRCS') for (const [t] of b.tekst) if (/× 8/.test(t)) assert.match(t, /^18,/);
    // Glasset og snittet kommer først når kameraet er framme, og strimlene fra f blinker ikke til på veien til g.
    await f.til(f => !f.felt.hidden); await f.les(23.1, 39.5); await f.pek(KYST); await r.sjekk(/Riktig/); await f.film(); await r.del(5); await r.ro(1400); assert.ok((await f.film()).every(b => b.glass < .01), 'glasset vokser etter at eleven har gått videre'); await r.del(4); await f.film(); await f.til(f => f.v.glass === 1);
    assert.ok((await f.film()).every(b => b.glass < .01 || b.kz === 1), 'glasset vokser mens kartet flytter seg');
    await r.del(6); await f.til(f => f.visBy); await r.velg('Det startet rett ved byen'); await r.sjekk(/Riktig/); await r.del(0); await r.ro(900); await r.del(6); await f.film(); await f.til(f => f.v.snitt === 1); const ned = await f.film();
    assert.ok(ned.every(b => b.snitt < .01 || b.kz === 1), 'snittet kommer mens kartet flytter seg'); assert.ok(ned.every(b => b.innhold !== 'by' || b.rulle < .05), 'strimlene blinker til'); assert.deepEqual(ned.flatMap(b => trangt(b, .5)).filter(t => t.includes(' oppå ')), []);
    await r.knapp('Skjul fasit'); await r.ro(150); await r.sjekk(/Riktig/); await r.ro(1500); assert.deepEqual(await r.fig(f => [f.v.snitt, f.v.rulle]), [1, 0], 'strimlene ligger oppå snittet etter to raske klikk');
  },
};
