// To jordskjelv i 2010: åtte deloppgaver. Styrken, avstanden, testhusene, hjemmene, tida, kortene og Haiti i 2021.
const oppgave = { tema: 'indre', tittel: 'To jordskjelv i 2010' };
const klar = async (o, assert, hva, vent = 12000) => { const slutt = Date.now() + vent; while (Date.now() < slutt) { if (await o.fig(hva)) return; await o.ro(150); } assert.fail('figuren ble ikke klar: ' + hva); };
module.exports = { ...oppgave,
  async svar({ apne, assert }) {
    let o = await apne(oppgave); assert.equal(await o.antall(), 8);

    // a) Kloden: innledning, zoom og kuler. Antall døde vises først når eleven har svart.
    await o.del(0, { inn: false }); assert.match(await o.rot.locator('.land-practice-prompt').innerText(), /46 dagers mellomrom/); assert.match(await o.rot.locator('.land-practice-intro button').innerText(), /firkantene/);
    await o.del(0); await o.ro(200); assert.deepEqual(await o.fig(f => [f.v.inn, f.v.kuler, f.v.dode, f.glider.node.hidden]), [1, 2, 0, true]);
    await o.velg('Omtrent like ille'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /over 100 000.*rundt 525/); assert.equal(await o.fig(f => f.v.dode), 1);

    // b) Bruddene: glideren viser at bruddet når Concepción, og fasiten zoomer inn
    await o.del(1); assert.deepEqual(await o.fig(f => [f.v.delt, f.tid, f.v.naer, f.v.dode, f.glider.node.hidden]), [1, 0, 0, 0, false]); await o.fig(f => f.glider.sett(60, true)); assert.equal(await o.fig(f => f.tid), 60);
    assert.ok(await o.fig(async () => { const { SKJELV } = await import('/assets/geography/indreoppgaver/haiti-chile-kart.js?v=1'), inne = ([x, y], F) => { let i_ = false; for (let i = 0, j = F.length - 1; i < F.length; j = i++) { const [a, b] = F[i], [c, e] = F[j]; if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) i_ = !i_; } return i_; }, h = SKJELV.haiti, c = SKJELV.chile; return inne(c.b, c.f) && !inne(h.b, h.f) && Math.abs(Math.hypot(h.b[0] - h.s[0], h.b[1] - h.s[1]) - 27) < 2; }), 'Concepción skal ligge over bruddet, Port-au-Prince utenfor');
    await o.velg('Concepción'); await o.sjekk(/Riktig/); assert.equal(await o.fig(f => f.v.naer), 1); await o.del(0); await o.ro(60); assert.deepEqual(await o.fig(f => [f.v.delt, f.v.naer]), [0, 0]);

    // c) Ristebordet: hus 1 står til venstre og faller, hus 2 blir stående
    await o.del(2); await klar(o, assert, f => Boolean(f.scene)); assert.equal(await o.fig(f => f.t), 0); assert.equal(await o.fig(f => f.igjen.hidden), true);
    await o.velg('Ingen av dem'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /rammen veggene sammen/); assert.ok(await o.fig(f => f.t) > 11);
    assert.deepEqual(await o.fig(f => f.scene.d.hus.map(h => { const k = h.kropper.map((b, i) => [b, i]).filter(([b]) => b.slag === 'plate' && b.et === 2), F = h.n - 1; return Math.round(Math.max(...k.map(([, i]) => h.P[(h.kropper.length + i) * h.n + F]))); })), [2, 8], 'taket på hus 1 skal ligge lavt, taket på hus 2 høyt');

    // d) Første etasje gir etter først. Feil etasje og feil hus gir hver sitt hint.
    await o.del(3); await klar(o, assert, f => Boolean(f.scene && f.kam)); assert.equal(await o.fig(f => f.t), 2.6);
    const sted = (hus, et) => o.fig((f, [hus, et]) => { const h = f.scene.d.hus[hus], r = f.ruter[0].rot, { X } = f.plan(r.clientWidth, r.clientHeight), ks = h.kropper.map((b, i) => [b, i]).filter(([b]) => b.slag === 'soyle' && b.et === et && b.bit === 2), [, k] = ks[1], F = Math.round(f.t * h.fps), q = a => h.P[(a * h.kropper.length + k) * h.n + F]; return f.prosent(...f.kam.px([(hus ? X : -X) + q(0), q(1), 1.7])); }, [hus, et]);
    const rute = () => o.rot.locator('.kart-rute').first().evaluate(n => [n.clientWidth, n.clientHeight]), [B, H] = await rute(), forst = await o.fig((f, [B, H]) => { const l = f.plan(B, H).linser[0]; return f.prosent(l.x + l.b / 2, l.y + l.h / 2); }, [B, H]), lavt = y => o.fig((f, [B, H, y]) => f.prosent(...f.paa(-f.plan(B, H).X, y)), [B, H, y]);
    await o.klikk(await sted(1, 1)); await o.sjekk(/Hus 2 blir stående/); await o.klikk(forst); await o.sjekk(/ikke på forstørrelsen/); await o.klikk(await sted(0, 1)); await o.sjekk(/etasjen står ennå/); await o.fig(f => f.glider.sett(4.8, true)); await o.klikk(await sted(0, 2)); await o.sjekk(/Før den etasjen falt/);
    for (const [t, y] of [[6.4, .1], [5.02, .3], [3.4, 1.2]]) { await o.fig((f, t) => f.glider.sett(t, true), t); await o.klikk(await lavt(y)); await o.sjekk(/Riktig/); } // også nederst i haugen etterpå
    assert.match(await o.fasit(), /første etasje bærer/); assert.deepEqual(await o.fig(f => [f.t, f.v.ring]), [4.13, 1]);
    await o.fig(f => f.glider.sett(4.8, true)); await o.klikk(await sted(0, 2)); await o.sjekk(/Før den etasjen falt/); await o.fig(f => f.glider.sett(6.4, true)); await o.del(4); await o.del(3); await klar(o, assert, f => Boolean(f.paa)); assert.match(await o.melding(), /Før den etasjen falt/, 'svaret skal gjelde etasjen eleven klikket på, også når filmen er dratt videre');

    // e) Hjemmene: husene er hele til eleven har svart
    await o.del(4); assert.equal(await o.fig(f => f.v.falt), 0); await o.velg('Husene sto tomme'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /uten at huset har rast/); assert.equal(await o.fig(f => f.v.falt), 1);

    // f) Tida: for sent og for tidlig gir hvert sitt hint. Tastaturet virker.
    await o.del(5); assert.equal(await o.fig(f => f.aar), 2010); assert.ok(await o.rot.getByRole('button', { name: 'Sjekk svar', exact: true }).isDisabled()); const felt = o.rot.locator('.kart-glider input'); await felt.focus(); await o.page.keyboard.press('ArrowLeft'); assert.equal(await o.fig(f => f.aar), 2009);
    await o.fig(f => f.glider.sett(1906, true)); await o.sjekk(/ikke kommet til et stort skjelv/); assert.deepEqual(await o.fig(f => [...f.state.sett].sort()), ['1-1', '1-2', '1-3', '1-4', '1-5']); for (const [aar, m] of [[1778, /Nesten.*litt før/], [1760, /skjelv etter dette/], [1751, /1751 også/], [1773, /Riktig/], [1768, /Riktig/], [1770, /Riktig/]]) { await o.fig((f, aar) => f.glider.sett(aar, true), aar); await o.sjekk(m); } await o.fig(f => f.glider.sett(1760, true)); await o.sjekk(/etter dette/); await o.fasit(); assert.equal(await o.fig(f => f.maal_), 1770, 'fasiten stiller glideren'); await o.fig(f => f.glider.sett(1769, true)); await o.sjekk(/Riktig/); assert.match(await o.fasit(), /240 år/); assert.equal(await o.fig(f => f.v.svar), 1);

    // g) Kortene: klikk, tastatur, flytting og hint
    await o.del(6); const r = o.rot, igjen = () => r.locator('.haiti-kort').count(), ett = async riktig => { const t = await r.locator('.haiti-kort > span').innerText(), f = /Haiti|Port-au-Prince/.test(t) ? 0 : 1; await r.locator('.haiti-felt-knapp').nth(riktig ? f : 1 - f).click(); return t; };
    assert.ok(await r.getByRole('button', { name: 'Sjekk svar', exact: true }).isDisabled()); const galt = await ett(false); for (let i = 0; i < 6; i++) await ett(true); assert.equal(await igjen(), 0); await o.sjekk(/Ett kort ligger feil\. .+\?|Ett kort ligger feil\. Tenk/);
    assert.equal(await r.locator('.haiti-lite.feil .haiti-merke').count(), 1); assert.equal(await r.locator('.haiti-merke').count(), 7); await r.locator('.haiti-lite').filter({ hasText: galt }).click(); assert.equal(await r.locator('.haiti-kort > span').innerText(), galt); await r.locator('.haiti-kort').focus(); await o.page.keyboard.press(/Haiti|Port-au-Prince/.test(galt) ? 'ArrowLeft' : 'ArrowRight'); await o.page.setViewportSize({ width: 1350, height: 520 }); await o.sjekk(/Riktig/); await o.ro(200); assert.ok(await r.locator('.land-practice-answer').evaluate(n => n.getBoundingClientRect().bottom <= innerHeight + 1), 'forklaringen skal være på skjermen'); await o.page.setViewportSize({ width: 1350, height: 600 }); assert.match(await o.fasit(), /Husene avgjorde/);
    await o.del(4); await o.del(6); assert.equal(await r.locator('.haiti-lite.riktig').count(), 7, 'kortene skal ligge der når eleven kommer tilbake');

    // h) Haiti i 2021: ringen teller folk, og det er langt færre ved skjelvet i 2021
    await o.del(7, { inn: false }); assert.match(await r.locator('.land-practice-prompt').innerText(), /august 2021/); await o.del(7); await klar(o, assert, f => Boolean(f.folk)); const ring = r.locator('.haiti-ring'); assert.ok(await ring.isVisible());
    const tell = async navn => { const p = await o.fig(async (f, navn) => { const { SKJELV } = await import('/assets/geography/indreoppgaver/haiti-chile-kart.js?v=1'), b = f.ruter[0].rot.getBoundingClientRect(), m = f.ring.getBoundingClientRect(), [x, y] = f.nyttUtsnitt(b.width, b.height).P(SKJELV[navn].s); return { fra: [m.left + m.width / 2, m.top + m.height / 2], til: [b.left + x + 4, b.top + y - 3] }; }, navn); await o.page.mouse.move(...p.fra); await o.page.mouse.down(); await o.page.mouse.move(...p.til, { steps: 5 }); await o.page.mouse.up(); return ring.innerText(); };
    assert.match(await tell('haiti'), /2,6 millioner bor her/); assert.match(await tell('nytt'), /420 000 bor her/); await ring.focus(); await o.page.keyboard.press('ArrowRight'); await o.page.keyboard.press('ArrowRight'); assert.doesNotMatch(await ring.innerText(), /420 000/);
    // Tallet skal stå inne i kartet og ikke dekke bynavnet, også på telefon og når ringen er helt oppe i hjørnet.
    await o.page.setViewportSize({ width: 402, height: 780 }); await o.ro(400); const plass = () => o.fig(f => { const k = f.ruter[0].rot.getBoundingClientRect(), t = f.tall.getBoundingClientRect(), r = f.ring.getBoundingClientRect(); return { inne: [t.left - k.left, k.right - t.right, t.top - k.top, r.left - k.left, k.right - r.right, r.top - k.top].every(v => v >= 0), over: r.top - t.bottom }; });
    await tell('haiti'); let q = await plass(); assert.ok(q.inne && q.over >= 0, 'tallet skal stå over ringen: ' + JSON.stringify(q)); await o.fig(f => { const r = f.ring.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, s = (type, X, Y) => f.ring.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: X, clientY: Y, bubbles: true })); f.ring.setPointerCapture = () => {}; s('pointerdown', x, y); s('pointermove', x + 900, y - 900); s('pointerup', x + 900, y - 900); }); await o.ro(200); q = await plass(); assert.ok(q.inne, 'ringen og tallet skal holde seg i kartet: ' + JSON.stringify(q)); await o.page.setViewportSize({ width: 1350, height: 600 }); await o.ro(300);
    await o.velg('Skjelvet var svakere'); await o.sjekk(/Ikke riktig/); assert.match(await o.fasit(), /landsbygda/); assert.equal(await o.fig(f => f.v.ring), 1); assert.equal(await ring.isVisible(), false);

    // Lenka til kildene er synlig under alle figurene (kortene i g har ingen figur)
    for (const i of [0, 1, 2, 4, 5, 7]) { await o.del(i); const k = o.rot.locator('.kart-credit'); assert.ok(await k.isVisible(), 'lenka til kildene er skjult i ' + 'abcdefgh'[i]); assert.match(await k.getAttribute('href'), /indreoppgaver\/KILDER\.html#haiti-chile$/); }

    // Med bevegelse: bordet rister, og svaret venter til det står stille. Bytte av deloppgave midt i rydder opp.
    o = await apne(oppgave, { rolig: false }); await o.del(2); await klar(o, assert, f => Boolean(f.scene)); await o.velg('Bare hus 2'); await o.rot.getByRole('button', { name: 'Sjekk svar', exact: true }).click(); await klar(o, assert, f => f.gaar && f.t > .1); assert.equal(await o.rot.locator('.land-practice-answer').isVisible(), false);
    await o.del(3); assert.deepEqual(await o.fig(f => [f.gaar, f.t, f.igjen.hidden]), [false, 2.6, true]); assert.equal(await o.rot.locator('.haiti-rister').count(), 0); await o.del(2); assert.ok(await o.fig(f => f.t) > 11, 'en løst deloppgave viser slutten med en gang'); assert.ok(await o.rot.locator('.land-practice-answer').isVisible());
    await o.fig(f => { f.igjen.click(); }); await klar(o, assert, f => f.gaar); await o.del(4); await o.velg('Færre hus'); await o.rot.getByRole('button', { name: 'Sjekk svar', exact: true }).click(); await o.ro(300); await o.del(5); await o.fig(f => f.glider.sett(1900, true)); await o.del(4); assert.equal(await o.fig(f => f.v.falt), 1);
  } };
