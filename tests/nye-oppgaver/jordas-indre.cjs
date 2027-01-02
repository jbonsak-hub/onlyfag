// «Hvordan vet vi hva som er inni jorda?»: filmen ned i hullet, to slags bølger, stasjonene i skyggen, størrelsen på kjernen, det den er laget av, og skyggen over Norge.
const TEMA = { tema: 'indre', tittel: 'Hvordan vet vi hva som er inni jorda?' };
const NORGE = 70.2, PAKISTAN = 118.6, AUSTRALIA = -163.1; // grader fra Haiti langs snittet

module.exports = {
  ...TEMA,
  async svar({ apne, assert }) {
    const o = await apne(TEMA), stasjon = async g => o.klikk(await o.fig((f, g) => f.punkt(g), g)), verdier = navn => o.fig((f, n) => Object.fromEntries(n.map(k => [k, Math.round(f.v[k] * 100) / 100])), navn);
    const vis = async () => o.rot.getByRole('button', { name: 'Vis fasit', exact: true }).click(), sperret = async () => assert.ok(await o.rot.getByRole('button', { name: 'Sjekk svar', exact: true }).isDisabled(), 'svaret kan sjekkes for tidlig');
    const dra = async (fn, arg) => { const [fra, til] = await o.fig(fn, arg); await o.dra(fra, til); };
    const kule = km => dra((f, km) => { const S = f.skive(); return [f.prosent(...f.grepsted()), f.prosent(S.x, S.y + S.r * km / 6371)]; }, km), skjelv = g => dra((f, g) => [f.prosent(...f.grepsted()), f.prosent(...f.rund(g))], g);

    // a: hullet, og glideren som zoomer inn til det
    await o.del(0); assert.deepEqual(await verdier(['hull', 'ut']), { hull: 1, ut: 1 }); await o.velg('20 prosent'); assert.doesNotMatch(await o.sjekk(), /Riktig/); await o.velg('0,2 prosent'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /6\s371 kilometer.*19 centimeter/);
    await o.rot.getByRole('slider', { name: 'Zoom' }).focus(); for (let i = 0; i < 25; i++) await o.page.keyboard.press('ArrowRight'); await o.ro(); assert.deepEqual(await verdier(['ut']), { ut: 0 });
    const luft = () => o.fig(f => { const S = f.skive(), { s, y } = f.kola.plass(S, f.H), g = f.felt.getBoundingClientRect(), r = f.ruter[0].rot.getBoundingClientRect(); return g.top + g.height / 2 - 12 - r.top - (y + 12262 * s + 20); }); assert.ok(await luft() > 0, 'dybden står oppå glideren: ' + await luft());

    // b: begge bølgene må sendes først
    await o.del(1); await o.velg('Begge to'); await sperret(); await o.knapp(/P-bølge: dytt/); await sperret(); await o.knapp(/S-bølge: rist/); assert.deepEqual(await o.fig(f => f.blokk.lamper), { p: 1, s: 0 });
    await o.sjekk(/Se på lampene/); await o.velg(/Bare P.bølgen/); await o.sjekk(/Riktig/); await o.knapp(/S-bølge: rist/); assert.match(await o.melding(), /Riktig/, 'fasiten lukkes når en bølge sendes igjen'); assert.match(await o.fasit(), /noe som er fast/);

    // c: bølgene regnes ut i nettleseren. Tidene er kontrollert mot AK135.
    await o.del(2); const t = await o.page.evaluate(async () => { const { bolger } = await import('/assets/geography/indreoppgaver/jordas-indre-tegning.js?v=1'), { STASJONER } = await import('/assets/geography/indreoppgaver/jordas-indre-data.js?v=1'); return Object.fromEntries(STASJONER.map(([n], i) => [n, bolger.tider()[i]])); });
    assert.ok(Math.abs(t.Norge.p - 676) < 4 && Math.abs(t.Norge.s - 1231) < 5, 'feil tid til Norge: ' + JSON.stringify(t.Norge)); assert.equal(t.Ural.s === null, false); for (const n of ['Kasakhstan', 'Pakistan', 'Tibet', 'New Zealand']) assert.deepEqual(t[n], { p: null, s: null }, n); for (const n of ['Australia', 'Kokosøyene']) assert.ok(t[n].p > 1100 && t[n].s === null, n);
    for (const n of ['New Zealand', 'Ecuador', 'Kokosøyene']) { await o.klikk(await o.fig(async (f, n) => { const { STASJONER } = await import('/assets/geography/indreoppgaver/jordas-indre-data.js?v=1'), [x, y, b] = f.navneruter[STASJONER.findIndex(s => s[0] === n)]; return f.prosent(x + b / 2, y); }, n)); assert.equal(await o.fig(async f => (await import('/assets/geography/indreoppgaver/jordas-indre-data.js?v=1')).STASJONER[f.stasjon]?.[0]), n, 'navnet kan ikke klikkes på'); }
    await stasjon(PAKISTAN); await sperret(); await o.knapp('Start skjelvet'); assert.equal(await o.fig(f => Math.round(f.t / 60)), 27);
    await stasjon(NORGE); await o.sjekk(/Norge fikk S.bølgen etter 20 minutter/); await stasjon(PAKISTAN); await o.sjekk(/Riktig\. Til Pakistan kom det ingen S.bølge/); await o.knapp('Skjul fasit'); await stasjon(AUSTRALIA); await o.sjekk(/Riktig\. P.bølgen kom til Australia, men S.bølgen kom aldri/);
    assert.match(await o.fasit(), /11\s000 kilometer/); assert.deepEqual(await verdier(['maal', 'skygge']), { maal: 1, skygge: 1 }); await o.knapp('Spill av igjen'); assert.match(await o.melding(), /Riktig/); await stasjon(NORGE); assert.match(await o.melding(), /Riktig/, 'fasiten lukkes når eleven ser på en annen stasjon'); assert.deepEqual(await o.fig(f => [f.stasjon === f.domt.svar, f.domt.ok]), [false, true]); await o.knapp('Skjul fasit'); await o.rot.getByRole('button', { name: 'Sri Lanka' }).focus(); await o.page.keyboard.press('Enter'); await o.sjekk(/Riktig\. Til Sri Lanka kom det ingen S.bølge/);

    // d: kula er riktig bare når skyggen passer med alle stasjonene
    await o.del(3); await sperret(); await kule(2500); await o.sjekk(/For liten\..*Kasakhstan/); await kule(4300); await o.sjekk(/For stor\..*Ural/); assert.equal(await o.fig(f => f.domt.feil.length > 0), true); await kule(3500); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /3\s480 kilometer/); assert.equal(await o.fig(f => Math.round(f.v.kule * 6371)), 3480);
    await o.knapp('Skjul fasit'); await o.rot.getByRole('slider', { name: /Hvor stor kula er/ }).focus(); for (let i = 0; i < 2; i++) await o.page.keyboard.press('PageUp'); assert.equal(await o.fig(f => Math.round(f.v.kule * 6371)), 3000); await o.page.keyboard.press('ArrowDown'); assert.equal(await o.fig(f => Math.round(f.v.kule * 6371)), 3050);
    await kule(3550); assert.equal(await o.fig(f => f.rom), 1, 'skiltet i skyggen er borte ved riktig størrelse');

    // e: fire kombinasjoner, én passer
    await o.del(4); const lag = o.rot.locator('.jordas-valg fieldset'), sett = async (m, k) => { await lag.nth(0).getByText(m, { exact: true }).click(); await lag.nth(1).getByText(k, { exact: true }).click(); };
    await sperret(); await sett('flytende', 'flytende'); await o.sjekk(/stopper S.bølgen med en gang/); await sett('fast', 'fast'); await o.sjekk(/fram til Australia/); assert.deepEqual(await verdier(['mf', 'mv', 'kf', 'kv']), { mf: 1, mv: 0, kf: 1, kv: 0 }); await sett('fast', 'flytende'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /4\s000 grader/); assert.deepEqual(await verdier(['stein', 'flyt', 'mf', 'kv']), { stein: 1, flyt: 1, mf: 0, kv: 0 });

    // f: to forslag som ikke fyller det tomme beltet, og ett som gjør det
    await o.del(5); await o.velg('En mindre kjerne'); await o.sjekk(/fortsatt ingen til Sverdlovsk/); await o.velg('Et sterkere skjelv'); await o.sjekk(/samme veiene/); await o.velg('En kule inni'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /fast jern/); assert.deepEqual(await verdier(['v1', 'v3', 'indre']), { v1: 1, v3: 0, indre: 1 });

    // g: for nær, for langt unna, og i skyggen på begge sider
    await o.del(6); await sperret(); assert.match(await o.rot.getByRole('slider', { name: /fra Norge/ }).getAttribute('aria-valuetext'), /^7\s116 kilometer/); const naer = await o.fig(f => f.naermest); assert.ok(naer >= 14 && naer < 30); for (const g of [0, 5]) { await skjelv(g); assert.deepEqual(await o.fig(f => [f.v.vinkel, f.norge.p, f.norge.s]), [naer, 1, 1]); } await skjelv(60); await o.sjekk(/bølgene kommer fram/); await skjelv(165); await o.sjekk(/gjennom kjernen og helt fram til Norge/); await skjelv(-122); await o.sjekk(/Riktig\. Når skjelvet er 13\s500 km unna/); await o.knapp('Skjul fasit'); await skjelv(98.5); await o.sjekk(/bølgene kommer fram/); await skjelv(115); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /Chile/); assert.equal(await o.fig(f => f.v.vinkel), 117.7);

    await o.del(7); await o.plasser('Kjernen er flytende', 0); await o.plasser('Mantelen er fast', 1); await o.plasser('Kjernen har en kule', 2); assert.doesNotMatch(await o.sjekk(), /Riktig/); await vis(); assert.match(await o.fasit(), /0,2 prosent/); assert.equal(await o.fig(f => f.v.fasit), 1);

    // «P-bølge» og «S-bølge» skal ikke deles ved bindestreken.
    for (let i = 0; i < 8; i++) { await o.del(i); assert.doesNotMatch((await o.rot.locator('.land-practice-prompt, .land-practice-work').allInnerTexts()).join(' '), /[PS]-b/, 'P- og S-bølge kan deles i del ' + 'abcdefgh'[i]); }

    // Med bevegelse: filmen kan hoppes over, og et bytte midt i åpningen etterlater ingenting i neste del.
    const q = await apne(TEMA, { rolig: false }), fram = (fn, arg) => q.page.waitForFunction(([kode, arg]) => (0, eval)('(' + kode + ')')([...document.querySelectorAll('#landform-indre .land-practice-media *')].find(x => x.figur).figur, arg), [fn.toString(), arg]);
    await q.knapp('Zoom inn på firkanten'); await fram(f => f.v.reise > .1); await q.knapp('Hopp over'); await q.rot.locator('.land-practice-intro').waitFor({ state: 'detached' }); assert.deepEqual(await q.fig(f => [f.kola.scene, f.v.ut, f.kola.knapp.hidden]), ['ut', 1, true]);
    await q.del(2, { inn: false }); await q.knapp('Vis oppgaven'); await fram(f => f.v.snitt < .9); await q.del(3); await fram(f => !f.spor.size); assert.deepEqual(await q.fig(f => [f.v.snitt, f.v.ramme, f.v.hull, f.v.st, f.v.str, f.tid.hidden, f.grep.hidden]), [0, 0, 0, 1, 1, true, false]);
    await q.del(2); assert.match(await q.melding(), /Start skjelvet/); await q.knapp('Start skjelvet'); await fram(f => f.t > 30); assert.match(await q.melding(), /La bølgene gå helt fram/);
    await q.del(0); await q.del(5, { inn: false }); await q.del(4); await fram(f => !f.spor.size); assert.deepEqual(await q.fig(f => [f.v.snitt, f.v.ramme, f.v.hull, f.v.stoff, f.snitt]), [0, 0, 0, 1, 'haiti']);
    // En åpen fasit blir med sin egen del ut, og røper aldri svaret i den neste. skrevet: all tekst som tegnes i figuren mens delene bytter.
    const skrevet = i => q.fig(async (f, i) => { const ut = new Set(), c = f.c, skriv = c.fillText; c.fillText = function (t, ...r) { if (this.globalAlpha > .01) ut.add(t); return skriv.call(this, t, ...r); }; document.querySelectorAll('#landform-indre .land-practice-part')[i].click(); await new Promise(r => setTimeout(r, 900)); delete c.fillText; return [...ut].join(' | '); }, i);
    const apen = async () => { await q.sjekk(/Riktig/); await fram(f => f.v.fasit === 1); };
    await q.del(5, { inn: false }); await fram(f => f.v.ramme === 1); assert.doesNotMatch(await skrevet(0), /undefined/);
    await q.del(0); await q.velg('0,2 prosent'); await apen(); assert.doesNotMatch(await skrevet(1), /stopper/); await q.del(3); await q.fig(f => f.settKule(3500 / 6371, true)); await apen(); assert.doesNotMatch(await skrevet(4), /fast|flytende/);
    await q.del(5); await q.velg('En kule inni'); await apen(); assert.doesNotMatch(await skrevet(6), /Chile/); await q.fig(f => f.settVinkel(-120, true)); await apen(); assert.doesNotMatch(await skrevet(7), /fast|flytende/);
  },
};
