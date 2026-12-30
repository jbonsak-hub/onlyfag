// Den nye Geokampen: koder med område og nivå, de tre nye øvelsene og samme retting på server og i nettleser.
//   MONSTER_PREVIEW=1 node --test tests/geokampen-ny.mjs
// MONSTER_PREVIEW hindrer at testene i monsterquiz.mjs kjøres en gang til når oppsettet hentes derfra.
process.env.MONSTER_PREVIEW = '1';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const { fixture } = await import('./monsterquiz.mjs');
const { OMRADER, OVELSER, tilbud, lagDeck, rett, fasit, fro, lagHint, visHint, HINTPOENG } = await import('../services/geography-scores/geokamp-motor.mjs');
test.beforeEach(t => { t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 })); });

const riktig = q => q.mode === 'ovenfra' ? { valg: q.secret.correctIndex, steg: 0 }
  : q.mode === 'avstand' ? q.secret.km
  : q.mode === 'ranger' ? q.secret.verdier.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(x => x[1])
  : ['mapwiz', 'streetview'].includes(q.mode) ? { lat: q.secret.lat, lon: q.secret.lon }
  : q.mode === 'kart' || q.mode === 'worldle' ? [q.secret]
  : q.mode === 'tradle' ? [q.secret.target]
  : q.mode === 'travle' ? q.secret.path.slice(1, -1)
  : q.mode === 'geogrid' ? null : q.secret.correctIndex;

test('Serveren forteller hva den kan', async () => {
  const { call } = fixture(), kan = await call('evner');
  assert.deepEqual(kan, { ovelser: OVELSER, omrader: true, hint: ['mapwiz', 'streetview'] });
});

test('En kode med område og nivå gir alle de samme oppgavene, og full pott for riktige svar', async () => {
  for (const omrade of Object.keys(OMRADER)) {
    const { call, db } = fixture(), plass = tilbud(omrade), counts = Object.fromEntries(OVELSER.filter(m => plass[m]).map(m => [m, 1]));
    const { quiz } = await call('create', { title: 'Prøve', counts, omrade, niva: 'vanskelig' }, 'a', 201);
    assert.match(quiz.code, /^G[23456789A-HJ-NP-Z]{5}$/); assert.equal(quiz.omrade, omrade); assert.equal(quiz.niva, 'vanskelig');
    assert.deepEqual(quiz.layout, Object.keys(counts).map(mode => ({ mode, count: 1 })));
    assert.deepEqual((await call('create', { title: 'Prøve', counts, omrade, niva: 'vanskelig' }, 'a', 201)).quiz, quiz);
    assert.deepEqual((await call(quiz.code)).quiz, quiz);
    const deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(quiz.code).deck);
    let en = await call(quiz.code + '/start', { nickname: 'Første' }, 'c'), to = await call(quiz.code + '/start', { nickname: 'Andre' }, 'd'), sum = 0;
    for (const [index, q] of deck.entries()) {
      assert.deepEqual(en.next, { mode: q.mode, question: q.public }); assert.deepEqual(to.next, en.next);
      assert.ok(!JSON.stringify(en.next).includes('"secret"'));
      const svar = riktig(q);
      en = await call(quiz.code + '/answer', svar == null ? { index, skip: true } : { index, answer: svar }, 'c');
      assert.equal(en.last.points, svar == null ? 0 : 100, omrade + ' ' + q.mode); sum += en.last.points;
      to = await call(quiz.code + '/answer', { index, skip: true }, 'd'); assert.equal(to.last.points, 0); assert.equal(to.last.skipped, true);
      const { points, ...hopp } = fasit(q); for (const [k, v] of Object.entries(JSON.parse(JSON.stringify(hopp)))) assert.deepEqual(to.last[k], v, q.mode + ' ' + k);
    }
    assert.ok(en.finished && to.finished); assert.equal(en.score, sum);
    const tavle = await call(quiz.code + '/scores?live=1'); assert.equal(tavle.quiz.omrade, omrade); assert.deepEqual(tavle.rows.map(r => r.nickname), ['Første', 'Andre']);
  }
});

test('Kart teller forsøkene på serveren, og ugyldige svar stopper', async () => {
  const { call, db } = fixture(), { quiz: { code } } = await call('create', { counts: { kart: 1, avstand: 1, ranger: 1, ovenfra: 1 }, omrade: 'afrika', niva: 'blandet' }, 'a', 201);
  const deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck), feil = ['Tsjad', 'Egypt', 'Libya'].filter(n => n !== deck[0].public.name);
  const svar = (index, answer, status = 200) => call(code + '/answer', { index, answer }, 'b', status);
  await call(code + '/start', { nickname: 'Lag 1' }, 'b');
  assert.deepEqual((await svar(0, [feil[0]])).next.question.guesses, [feil[0]]);
  await svar(0, [deck[0].public.name], 409);
  const r = await svar(0, [feil[0], deck[0].public.name]); assert.equal(r.last.points, 80);
  for (const [i, q] of deck.entries()) if (i) {
    for (const u of [null, 'x', -5, [], [0, 0, 1, 2], { valg: 9, steg: 0 }, { valg: 0, steg: 9 }]) await svar(i, u, 400);
    assert.equal((await svar(i, riktig(q))).last.points, 100);
  }
  await call('create', { counts: { flagg: 1 }, omrade: 'norge' }, 'e', 400); await call('create', { counts: { flagg: 1 }, omrade: 'mars' }, 'e', 400); await call('create', { counts: { flagg: 1 }, niva: 'umulig' }, 'e', 400);
});

test('Uten område og nivå lages den gamle kodetypen', async () => {
  const { call } = fixture(), { quiz } = await call('create', { counts: { flagg: 2 } }, 'a', 201);
  assert.match(quiz.code, /^M/); assert.deepEqual(Object.keys(quiz).sort(), ['code', 'created', 'layout', 'title']);
});

test('Samme frø gir samme oppgaver, og ulike frø gir ulike', () => {
  const lag = f => lagDeck({ counts: { flagg: 3, mapwiz: 3, ranger: 2, avstand: 2 }, omrade: 'europa', niva: 'blandet' }, fro(f));
  assert.deepEqual(lag('abc'), lag('abc')); assert.notDeepEqual(lag('abc').deck, lag('abd').deck);
  const { deck } = lag('abc'); for (const q of deck) assert.equal(rett(q, riktig(q)).points, 100);
});

test('Hintet i MapWiz og Street View gir ti punkter i nærheten av svaret, og de samme hver gang', () => {
  for (const omrade of ['verden', 'europa', 'asia', 'norge']) {
    const { deck } = lagDeck({ counts: omrade === 'norge' ? { mapwiz: 20 } : { mapwiz: 12, streetview: 8 }, omrade, niva: 'blandet' }, fro('hint' + omrade));
    for (const q of deck) {
      const hint = lagHint(q), { punkter, rett: i } = hint, navn = JSON.stringify(q.public) + ' ' + q.secret.lat;
      assert.deepEqual(lagHint(JSON.parse(JSON.stringify(q))), hint, navn);
      assert.equal(punkter.length, 10, navn); assert.equal(new Set(punkter.map(p => p.lat + ' ' + p.lon)).size, 10, navn); assert.equal(new Set(punkter.map(p => p.n)).size, 10, navn);
      assert.ok(Math.abs(punkter[i].lat - q.secret.lat) < .001 && Math.abs(punkter[i].lon - q.secret.lon) < .001, navn);
      const vist = visHint(hint, [0]); assert.ok(vist.punkter[0].n && vist.punkter.slice(1).every(p => Object.keys(p).join() === 'lat,lon'), navn); assert.ok(!('rett' in vist));
      // Hvert feil punkt koster ti poeng, og etter fem feil er det slutt.
      const feil = punkter.map((_, j) => j).filter(j => j !== i);
      HINTPOENG.forEach((poeng, n) => { const svar = [...feil.slice(0, n), i], r = rett(q, svar, hint); assert.equal(r.points, poeng, navn); if (n) assert.deepEqual(rett(q, svar.slice(0, -1), hint), { retry: true }); });
      assert.equal(rett(q, feil.slice(0, 5), hint).points, 0);
      for (const u of [[], [10], [i, feil[0]], [feil[0], feil[0]], feil.slice(0, 6), 'x', { lat: 1, lon: 2 }]) assert.throws(() => rett(q, u, hint));
    }
  }
});

test('Hintet teller på serveren, og svaret røpes ikke', async () => {
  for (const ekstra of [{ omrade: 'europa', niva: 'normal' }, {}]) {
    const { call, db } = fixture(), { quiz: { code } } = await call('create', { counts: { mapwiz: 2, streetview: 1 }, ...ekstra }, 'a', 201), deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck);
    await call(code + '/start', { nickname: 'Hinter' }, 'b');
    for (const [index, q] of deck.entries()) {
      const h = lagHint(q), feil = h.punkter.map((_, j) => j).filter(j => j !== h.rett), svar = (answer, status = 200) => call(code + '/answer', { index, answer }, 'b', status);
      let r = await call(code + '/hint', { index }, 'b'); assert.deepEqual(r.next.question.hint, visHint(h, [])); assert.ok(!JSON.stringify(r.next).includes('"n"'));
      assert.deepEqual((await call(code + '/hint', { index }, 'b')).next, r.next); assert.equal(code[0], ekstra.omrade ? 'G' : 'M');
      await svar({ lat: q.secret.lat, lon: q.secret.lon }, 400); await svar([99], 400);
      r = await svar([feil[0]]); assert.equal(r.next.question.hint.punkter[feil[0]].n, h.punkter[feil[0]].n); assert.deepEqual(r.next.question.hint.gjett, [feil[0]]);
      // Et prøvd punkt kan ikke tas tilbake.
      await svar([h.rett], 409); assert.deepEqual((await call(code + '/start', { nickname: 'Hinter' }, 'b')).next, r.next);
      r = await svar([feil[0], h.rett]); assert.equal(r.last.points, 40); assert.equal(r.last.hint.gjett.length, 2);
    }
  }
});
