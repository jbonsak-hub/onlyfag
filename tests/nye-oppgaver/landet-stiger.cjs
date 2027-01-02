// Hvorfor flytter stranda seg? Sju deloppgaver: øya, klippen, bryggene, isen (tre deler) og Himalaya.
const oppgave = { tema: 'indre', tittel: 'Hvorfor flytter stranda seg?' };
const klar = async (o, assert, hva, vent = 12000) => { const slutt = Date.now() + vent; while (Date.now() < slutt) { if (await o.fig(hva)) return; await o.ro(120); } assert.fail('figuren ble ikke klar: ' + hva); };
const nar = (assert, a, b, slingring, hva) => assert.ok(Math.abs(a - b) <= slingring, `${hva}: ${a}, ventet ${b} ± ${slingring}`);
module.exports = { ...oppgave,
  async svar({ apne, assert }) {
    let o = await apne(oppgave); const r = o.rot, grep = r.locator('.landstig-grep'); assert.equal(await o.antall(), 7);

    // a) Øya: innledningen røper ikke svaret, og havet følger glideren
    await o.del(0, { inn: false }); const inn = await r.locator('.land-practice-prompt').innerText(); assert.match(inn, /Kongsøya/); assert.doesNotMatch(inn, /strender/); assert.equal(await o.fig(f => f.v.reise), 0);
    await o.del(0); await klar(o, assert, f => Boolean(f.oy || f.flat)); await o.fig(f => f.glider.sett(40, true)); assert.equal(await o.fig(f => f.v.hav), 40); await o.velg('Isbreer som skrapte'); await o.sjekk(/Ikke riktig/); await o.velg('Bølger på gamle strender'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /gammel strand.*100 meter/); assert.equal(await o.fig(f => f.v.hav), 0);

    // b) Klippen: hint for hver feil, tastatur og mus. Merkene står på høydene til SMHI.
    // Kartet i innledningen er hentet mens eleven arbeidet med a, så den begynner ikke med en tom flate
    const hentet = async (...navn) => { for (let i = 0; i < 80; i++) { if (await o.page.evaluate(n => n.every(x => performance.getEntriesByType('resource').some(e => e.name.includes('/landet-stiger-' + x + '.webp') && e.responseEnd > 0)), navn)) return; await o.ro(120); } assert.fail('ikke hentet på forhånd: ' + navn); };
    await hentet('norden', 'roslagen', 'graso', 'klippe'); await o.del(1, { inn: false }); assert.equal(await o.fig(f => Boolean(f.kartlag[0].img)), true, 'kartet er klart når innledningen vises');
    await o.del(1); assert.equal(await grep.count(), 1); assert.ok(await grep.isVisible()); assert.deepEqual(await o.fig(f => [f.v.hav, f.v.m2, f.v.m3]), [56.4, 1, 0]); assert.ok(await r.getByRole('button', { name: 'Sjekk svar', exact: true }).isDisabled());
    await grep.focus(); for (let i = 0; i < 3; i++) await o.page.keyboard.press('PageUp'); await o.sjekk(/fortsatte samme vei/); await grep.focus(); for (let i = 0; i < 4; i++) await o.page.keyboard.press('PageDown'); await o.sjekk(/sank mer/); assert.match(await grep.getAttribute('aria-valuetext'), /20 centimeter under merket fra 1920/);
    const dra = async cm => { const p = await o.fig((f, cm) => { const b = f.ruter[0].rot.getBoundingClientRect(), a = f.sted(346, f.v.hav), c = f.sted(346, cm); return [a, c].map(([x, y]) => [b.left + x, b.top + y]); }, cm); await o.page.mouse.move(...p[0]); await o.page.mouse.down(); await o.page.mouse.move(...p[1], { steps: 5 }); await o.page.mouse.up(); };
    await dra(-35); nar(assert, await o.fig(f => f.state.hav), -35, 1.5, 'havet etter at eleven har dratt'); await o.sjekk(/Så mye sank det ikke/);
    // Musa kan ta tak hvor som helst i bildet, og et klikk flytter havet dit eleven klikker
    await o.dra([20, 60], [20, 50]); nar(assert, await o.fig(f => f.state.hav), -11, 1.5, 'havet etter at eleven har dratt i bildet'); await o.klikk([15, 50]); nar(assert, await o.fig(f => f.state.hav), 70, 1.5, 'havet etter et klikk'); nar(assert, await o.fig(f => f.v.hav), 70, 1.5, 'havet i bildet etter et klikk'); await dra(6); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /59 centimeter.*56.*2120/); assert.deepEqual(await o.fig(f => [f.v.hav, f.v.m3, f.v.fa]), [0, 1, 1]); assert.equal(await grep.isVisible(), false);

    // c) Bryggene: målt mot staven stiger havet 8 cm i Måløy og synker 14 i Oslo. Fasiten setter de to bildene sammen til ett hav.
    await o.del(2); assert.equal(await grep.count(), 0); await o.fig(f => f.glider.sett(62, true)); assert.deepEqual(await o.fig(f => [f.v.aar, f.v.sann]), [1, 0]); assert.match(await r.locator('.kart-glider').innerText(), /2022/);
    await o.velg('Havet har sunket'); await o.sjekk(/Ikke riktig/); await o.velg('Landet har steget'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /17 centimeter.*31.*9/); assert.deepEqual(await o.fig(f => [f.v.sann, f.v.fa]), [1, 1]); await o.knapp('Skjul fasit'); assert.deepEqual(await o.fig(f => [f.v.sann, f.v.fa]), [0, 0]);

    // Alle svarene i c sier hva som beveget seg og hvor, så det riktige ikke skiller seg ut
    const valg = await r.locator('.land-practice-choices label').allInnerTexts(); assert.equal(valg.length, 3); for (const x of valg) assert.match(x, /^(Landet|Havet) har (steget|sunket), mest i (Oslo|Måløy)$/);

    // Innledningen om isen: d forklarer den røde streken. f har ingen strek og en egen tekst, og den som har sett den ene, får ikke den andre
    const intro = () => r.locator('.land-practice-prompt').innerText(); await o.del(3, { inn: false }); assert.match(await intro(), /røde streken/); assert.equal(await o.fig(f => f.v.strek), 1); await o.del(5, { inn: false }); assert.doesNotMatch(await intro(), /rød/); assert.match(await intro(), /presset landet ned/); assert.equal(await o.fig(f => f.v.strek), 0);
    await o.del(5); await o.del(3, { inn: false }); assert.equal(await r.locator('.land-practice-intro').count(), 0); assert.match(await intro(), /Dra i glideren/);

    // d) Isen trykker landet 500–900 meter ned, og det kommer opp igjen når isen dras bort
    await o.del(3); await klar(o, assert, f => Boolean(f.naa)); const ned = () => o.fig(async f => { const { les } = await import('/assets/geography/indreoppgaver/landet-stiger-modell.js?v=1'); return les(f.naa.w, ...f.sted(190)); });
    assert.equal(await o.fig(f => f.v.kart), 0); await o.fig(f => f.glider.sett(3000, true)); await o.ro(250); const dypt = await ned(); assert.ok(dypt > 500 && dypt < 900, 'presset ned ' + dypt); await o.fig(f => f.glider.sett(0, true)); await o.ro(250); assert.ok(await ned() < 5);
    // Uten is ligger det ingenting hvitt igjen i dalene langs snittet
    assert.deepEqual(await o.fig(f => { if (!f.tre) return []; const k = f.lerret.width / f.B, x = f.lerret.getContext('2d'), is = []; for (let s = -560; s <= -60; s += 2) { const h = f.d.fin(...f.sted(s)), [a, b] = f.U.P(s, h * f.U.ex / 1000), [r, g, bl] = x.getImageData(Math.round(a * k), Math.round((b - 3) * k), 1, 1).data; if (h > 150 && g > 160 && bl > 195 && bl > r + 18) is.push(s); } return is; }), [], 'is igjen i dalene');
    await o.velg('Det smelter'); await o.sjekk(/Ikke riktig/); await o.velg('Det siger ut'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /800 meter.*fast/); assert.deepEqual(await o.fig(f => [f.v.A, f.v.fa]), [3000, 1]);

    // e) Farten: høyest rett etter isen, rundt 9 mm i året i dag. Ingenting fra d henger igjen.
    await o.del(4); await o.ro(200); assert.deepEqual(await o.fig(f => [f.modus, f.v.fa, f.v.t]), ['tid', 0, -20000]); const [da, na] = await o.fig(f => [f.fart(-9800), f.fart(0)]); nar(assert, na, 9, 1, 'millimeter i året i dag'); assert.ok(da > na * 10, 'farten like etter isen: ' + da);
    await o.velg('Havet løfter'); await o.sjekk(/Ikke riktig/); await o.velg('Berget dypt nede'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /presset ut til sidene.*sige tilbake/); assert.deepEqual(await o.fig(f => [f.v.t, f.v.fa]), [0, 1]);

    // f) Kartet: isen synes, hint forteller hvor fort det stiger der eleven klikket, og både området som stiger fortest og hele området med den tykkeste isen er riktig
    await o.del(5); await o.ro(250); assert.deepEqual(await o.fig(f => [f.modus, f.v.fa, f.v.linjer, f.v.kart, f.glider.node.hidden]), ['kart', 0, 0, 1, true]);
    // Isen dekket også Skottland, Irland, Island og Barentshavet, men ikke London, Nederland og Moskva
    const iskart = q => o.fig(async (f, q) => { const { km } = await import('/assets/geography/indreoppgaver/landet-stiger-modell.js?v=1'), { F, n, boks: [x0, y0, a, b] } = f.d.nabo, [x, y] = km(...q); return F[2 * (Math.round((y - y0) * b) * n + Math.round((x - x0) * a))] < 1; }, q);
    for (const [navn, lo, la] of [['Oslo', 10.75, 59.91], ['Edinburgh', -3.2, 55.95], ['Belfast', -5.93, 54.6], ['Reykjavik', -21.9, 64.15], ['Bjørnøya', 19, 74.4], ['Helsingfors', 24.9, 60.2]]) assert.ok(await iskart([lo, la]), 'isen mangler over ' + navn);
    for (const [navn, lo, la] of [['London', -.1, 51.5], ['Amsterdam', 4.9, 52.4], ['Moskva', 37.6, 55.75]]) assert.equal(await iskart([lo, la]), false, 'det lå ikke is over ' + navn);
    const ved = (lo, la) => o.fig(async (f, [lo, la]) => { const { km } = await import('/assets/geography/indreoppgaver/landet-stiger-modell.js?v=1'), [x, y] = f.U.kam.pos(...km(lo, la)); return f.prosent(x, y); }, [lo, la]);
    // Merket til eleven står på samme sted i kartet når vinduet endrer størrelse
    await o.klikk(await ved(21.5, 63.6)); const hvor = () => o.fig(f => f.stigVed(f.state.pek.p).q), da0 = await hvor(), vindu = o.page.viewportSize(); for (const v of [{ width: 1100, height: 640 }, { width: 1700, height: 800 }, vindu]) { await o.page.setViewportSize(v); await o.ro(350); const q = await hvor(); nar(assert, Math.hypot(q[0] - da0[0], q[1] - da0[1]), 0, 12, `kilometer merket har flyttet seg ved ${v.width} px`); }
    await o.klikk(await ved(8.3, 61.6)); await o.sjekk(/stiger landet rundt \d mm i året\. Fjellene er høye.*tykkere/); await o.klikk(await ved(5.73, 58.97)); await o.sjekk(/bare 1–2 mm/);
    for (const [navn, lo, la, mm, s] of [['Oslo', 10.75, 59.91, 5, .7], ['Stavanger', 5.73, 58.97, 1.3, .7], ['Trondheim', 10.4, 63.4, 4.5, .8], ['Kvarken', 21, 63.4, 9, .8], ['Bottenvika', 22, 64.9, 10, .5]]) nar(assert, await o.fig(async (f, q) => { const { km, stig } = await import('/assets/geography/indreoppgaver/landet-stiger-modell.js?v=1'); return stig(...km(...q)); }, [lo, la]), mm, s, navn);
    for (const sted of [[21.5, 63.6], [20.5, 65.3], [24, 65], [18.2, 61.1]]) { const skjul = r.getByRole('button', { name: 'Skjul fasit', exact: true }); if (await skjul.count() && await skjul.isVisible()) await skjul.click(); await o.klikk(await ved(...sted)); await o.sjekk(sted[1] > 62 ? /Riktig\. Her stiger landet rundt (8|9|10) mm/ : /Riktig\. Her stiger landet rundt 7 mm i året\. Litt lenger nord/); }
    assert.match(await o.fasit(), /Bottenvika.*Luleå.*1649/); assert.equal(await o.fig(f => f.v.linjer), 1);

    // g) Himalaya: fem kilometer bort, én kilometer lavere, og rota fire kilometer opp
    await o.del(6, { inn: false }); assert.match(await r.locator('.land-practice-prompt').innerText(), /Tibet/); await o.del(6); await klar(o, assert, f => Boolean(f.d)); nar(assert, await o.fig(f => f.d.hoyt), 5.05, .2, 'høyden på Tibet'); nar(assert, await o.fig(f => { f.glider.sett(5, true); return f.slit(250); }), 5, .05, 'slitt bort i Tibet'); nar(assert, await o.fig(f => f.slit(-300)), 0, .02, 'slitt bort i India');
    await o.velg('Rundt fem'); await o.sjekk(/Ikke riktig/); await o.fig(f => f.glider.sett(0, true)); await o.velg('Rundt én'); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /Bare rundt én kilometer.*rot.*isfjell/); assert.deepEqual(await o.fig(f => [f.v.slitt, f.v.fa]), [5, 1]);

    // Med bevegelse: bytte av deloppgave midt i en animasjon og dobbeltklikk legger ikke igjen noe
    o = await apne(oppgave, { rolig: false }); await o.del(1, { inn: false }); const knapp = o.rot.locator('.land-practice-intro button'); await knapp.dblclick(); await o.ro(700); await o.del(3); await o.ro(300); assert.deepEqual(await o.fig(f => [f.v.fa, f.modus]), [0, 'legg']); assert.equal(await o.rot.locator('.landstig-grep').count(), 0);
    await o.velg('Det siger ut'); await o.knapp('Sjekk svar'); await o.ro(200); await o.del(5); await o.del(4); await o.del(5); await klar(o, assert, f => f.v.kart === 1 && f.v.fa === 0 && f.v.bytte === 1); assert.equal(await o.fig(f => f.modus), 'kart');
    // Fra fasiten i f, der isen er borte, og til d: verken isen eller strekene for tykkelsen blinker på veien
    await o.klikk([54, 45]); await o.sjekk(/Riktig/); await klar(o, assert, f => f.v.linjer === 1, 20000); await o.del(3); for (let i = 0; i < 6; i++) { assert.deepEqual(await o.fig(f => [f.fraIs, f.v.bytte === 1 || f.synligIs < .01]), [0, true]); await o.ro(120); }
    await o.del(1); await klar(o, assert, f => f.klarForDrag); assert.ok(await o.rot.locator('.landstig-grep').isVisible()); assert.deepEqual(await o.fig(f => [f.v.hav, f.v.aar, f.v.m2]), [56.4, 1920, 1]);
  } };
