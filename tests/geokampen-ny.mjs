// Den nye Geokampen: koder med område og nivå, de tre nye øvelsene og samme retting på server og i nettleser.
//   MONSTER_PREVIEW=1 node --test tests/geokampen-ny.mjs
// MONSTER_PREVIEW hindrer at testene i monsterquiz.mjs kjøres en gang til når oppsettet hentes derfra.
process.env.MONSTER_PREVIEW = '1';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const { fixture } = await import('./monsterquiz.mjs');
const { OMRADER, OVELSER, tilbud, lagDeck, velgFro, rett, fasit, fro, lagHint, HINTMAKS, STEDPOENG, tallpoeng } = await import('../services/geography-scores/geokamp-motor.mjs');
test.beforeEach(t => { t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 })); });

const { kjennetegn, rader } = await import('../assets/geography/geokampen/spor.js');
const { distance } = await import('../services/geography-scores/rules.mjs');
const merke = q => kjennetegn(q.mode, q.public, typeof q.secret === 'string' ? { reveal: q.secret } : { ...q.secret, feedback: q.secret.feedback ?? q.secret.navn });
const riktig = q => q.mode === 'ovenfra' ? { valg: q.secret.correctIndex, steg: 0 }
  : q.mode === 'avstand' ? q.secret.verdi ?? q.secret.km
  : q.mode === 'ranger' ? q.secret.verdier.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(x => x[1])
  : ['mapwiz', 'streetview'].includes(q.mode) ? { lat: q.secret.lat, lon: q.secret.lon }
  : q.mode === 'kart' || q.mode === 'worldle' ? [q.secret]
  : q.mode === 'tradle' ? [q.secret.target]
  : q.mode === 'travle' ? q.secret.path.slice(1, -1)
  : q.mode === 'geogrid' ? null : q.public.attempts ? [q.secret.correctIndex] : q.secret.correctIndex;

test('Serveren forteller hva den kan', async () => {
  const { call } = fixture(), kan = await call('evner');
  assert.deepEqual(kan, { ovelser: OVELSER, omrader: true, utsnitt: ['mapwiz', 'streetview'], sett: true });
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

test('Alternativene i Kjente steder er av samme slag, og spilleren har tre forsøk', () => {
  const lag = (o, i) => lagDeck({ counts: { steder: 30 }, omrade: o, niva: 'blandet' }, 'sted' + i).deck; const sett = new Map();
  for (let i = 0; i < 80; i++) for (const q of [...lag('verden', i), ...lag('norge', i)]) { const p = q.public; assert.equal(new Set(p.options).size, 6, p.title); assert.ok(!p.options.some((o, n) => n !== q.secret.correctIndex && p.title.toLowerCase().includes(o.toLowerCase())), p.title + ' ' + p.options); sett.set(q.secret.feedback, q); }
  const hav = sett.get('Bermudatriangelet').public.options; for (const o of hav) assert.match(o, /triangelet|hav$|gulfen|bukta/i);
  const q = sett.get('Suezkanalen'), rett_ = q.secret.correctIndex, feil = [0, 1, 2, 3, 4, 5].filter(i => i !== rett_); assert.ok(q.public.options.every(o => /kanal/i.test(o)));
  STEDPOENG.forEach((poeng, n) => { const svar = [...feil.slice(0, n), rett_]; assert.equal(rett(q, svar).points, poeng); if (n) assert.deepEqual(rett(q, svar.slice(0, -1)), { retry: true }); });
  assert.equal(rett(q, feil.slice(0, 3)).points, 0); for (const u of [rett_, [], [9], [rett_, feil[0]], [feil[0], feil[0]], feil.slice(0, 4)]) assert.throws(() => rett(q, u));
});

test('Blandet varierer nivået, og de svært vanskelige stedene er sjeldne', async () => {
  const { steder } = await import('../services/geography-scores/geokamp-ovenfra.mjs'), { gateniva } = await import('../services/geography-scores/geokamp-gate.mjs'), niva = new Map(steder.map(s => [s.navn, s.niva]));
  assert.ok(steder.length > 300); assert.equal(niva.get('Flevoland'), 2); assert.equal(gateniva('mb12'), 2); assert.equal(steder.length, niva.size);
  for (const n of [2, 3, 4]) { let svaert = 0; for (let i = 0; i < 150; i++) { const { deck } = lagDeck({ counts: { ovenfra: n, streetview: n } }, 'niva' + n + i); for (const m of ['ovenfra', 'streetview']) { const v = deck.filter(q => q.mode === m).map(q => m === 'ovenfra' ? niva.get(q.secret.feedback) : gateniva(q.public.key)); assert.equal(v[0], 0); assert.ok(v.filter(x => x === 2).length <= 1); assert.ok(new Set(v).size > 1 || n < 4); svaert += v.includes(2); } } assert.ok(svaert < 100, String(svaert)); }
  for (const [navn, v] of [['normal', 0], ['vanskelig', 1], ['hjertera', 2]]) for (const q of lagDeck({ counts: { ovenfra: 8, streetview: 8 }, niva: navn }, navn).deck) assert.equal(q.mode === 'ovenfra' ? niva.get(q.secret.feedback) : gateniva(q.public.key), v);
});

test('Gjett tallet veksler mellom avstand, folketall, høyde og lengde', () => {
  for (const omrade of Object.keys(OMRADER)) {
    const { deck } = lagDeck({ counts: { avstand: omrade === 'oseania' || omrade === 'sor-amerika' ? 5 : 8 }, omrade, niva: 'blandet' }, 'tall' + omrade); assert.deepEqual(deck.slice(0, 3).map(q => q.public.hva || 'km'), ['km', 'folk', 'fjell']); assert.equal(deck[4].public.hva || 'km', 'km');
    for (const q of deck) { assert.equal(rett(q, riktig(q)).points, 100); assert.ok(riktig(q) < q.public.maks); assert.ok(!JSON.stringify(q.public).includes(String(riktig(q)))); for (const u of [0, -1, NaN, '5', q.public.hva ? q.public.maks * 2 : 40000]) assert.throws(() => rett(q, u)); }
  }
  assert.equal(tallpoeng('folk', 5.9e6, 5.6e6), 100); assert.equal(tallpoeng('folk', 3e7, 5.6e6), 0); assert.ok(tallpoeng('fjell', 3000, 2469) > 50); assert.equal(tallpoeng('elv', 300, 6670), 0);
});

test('Med tre eller flere oppgaver viser én bare flagget, og navnet koster 20 poeng', async () => {
  for (const mode of ['hovedsteder', 'kart', 'ranger', 'avstand']) for (const n of [2, 3, 4]) for (let i = 0; i < 25; i++) { const { deck } = lagDeck({ counts: { [mode]: n } }, mode + n + i), s = deck.filter(q => q.public.skjult); assert.equal(s.length, n < 3 ? 0 : 1, mode + n); if (s[0]) { assert.deepEqual(lagHint(s[0]), { navn: true }); assert.equal(rett(s[0], riktig(s[0]), { navn: true }).points, 80); if (mode !== 'ranger') assert.match(s[0].public.flag, /^[a-z]{2}$/); } }
  const { call, db } = fixture(), { quiz: { code } } = await call('create', { counts: { kart: 3 }, omrade: 'europa' }, 'a', 201), deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck); await call(code + '/start', { nickname: 'Flagg' }, 'b');
  for (const [index, q] of deck.entries()) {
    if (!q.public.skjult) { await call(code + '/hint', { index }, 'b', 400); await call(code + '/answer', { index, skip: true }, 'b'); continue; }
    // Navnet kan vises etter et feil forsøk, og forsøket huskes.
    const feil = q.secret === 'Norge' ? 'Sverige' : 'Norge'; await call(code + '/answer', { index, answer: [feil] }, 'b'); const r = await call(code + '/hint', { index }, 'b'); assert.deepEqual(r.next.question.hint, { navn: true }); assert.deepEqual(r.next.question.guesses, [feil]); assert.ok(r.hintUsed);
    assert.equal((await call(code + '/answer', { index, answer: [feil, q.secret] }, 'b')).last.points, 60);
  }
});

test('Hintet zoomer inn på et utsnitt med svaret på et tilfeldig sted, og gir høyst 60 poeng', () => {
  const x = [];
  for (const omrade of ['verden', 'europa', 'asia', 'norge']) for (const q of lagDeck({ counts: omrade === 'norge' ? { mapwiz: 20 } : { mapwiz: 20, streetview: 20 }, omrade, niva: 'blandet' }, 'hint' + omrade).deck) for (const forhold of [.7, 1.8]) {
    const hint = lagHint(q, forhold), { lat, lon, h, b } = hint.utsnitt, navn = JSON.stringify(q.public), s = q.secret; assert.deepEqual(lagHint(JSON.parse(JSON.stringify(q)), forhold), hint, navn); assert.ok(Math.abs(b / h - forhold) < .02);
    const dy = (s.lat - lat) * 111.2 / (h / 2), dx = ((s.lon - lon + 540) % 360 - 180) * 111.2 * Math.cos(lat * Math.PI / 180) / (b / 2); assert.ok(Math.abs(dx) < .72 && Math.abs(dy) < .72, navn + dx + ' ' + dy); x.push(dx, dy);
    assert.equal(rett(q, { lat: s.lat, lon: s.lon }, hint).points, HINTMAKS); const naer = rett(q, { lat: s.lat + (s.lat > 0 ? -1 : 1) * h / 500, lon: s.lon }, hint).points; assert.ok(naer > 0 && naer < 60, navn + naer); assert.equal(rett(q, { lat: -s.lat, lon: s.lon > 0 ? s.lon - 90 : s.lon + 90 }, hint).points, 0);
    for (const u of [null, [], [1], 'x', { lat: 100, lon: 2 }]) assert.throws(() => rett(q, u, hint));
  }
  assert.ok(x.some(v => v > .5) && x.some(v => v < -.5) && x.filter(v => Math.abs(v) < .15).length < x.length * .35);
});

test('Hintet teller på serveren, også i eldre koder', async () => {
  for (const ekstra of [{ omrade: 'europa', niva: 'normal' }, {}]) {
    const { call, db } = fixture(), { quiz: { code } } = await call('create', { counts: { mapwiz: 2, streetview: 1 }, ...ekstra }, 'a', 201), deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck); await call(code + '/start', { nickname: 'Hinter' }, 'b');
    for (const [index, q] of deck.entries()) {
      const h = lagHint(q, 1.6), r = await call(code + '/hint', { index, forhold: 1.6 }, 'b'); assert.deepEqual(r.next.question.hint, h); const tall = (JSON.stringify(r.next).match(/-?\d+(\.\d+)?/g) || []).map(Number); assert.ok(!(tall.includes(q.secret.lat) && tall.includes(q.secret.lon)), JSON.stringify(r.next)); assert.equal(code[0], ekstra.omrade ? 'G' : 'M');
      assert.deepEqual((await call(code + '/hint', { index, forhold: .8 }, 'b')).next, r.next); assert.deepEqual((await call(code + '/start', { nickname: 'Hinter' }, 'b')).next, r.next);
      await call(code + '/answer', { index, answer: [1] }, 'b', 400); const s = await call(code + '/answer', { index, answer: { lat: q.secret.lat, lon: q.secret.lon } }, 'b'); assert.equal(s.last.points, 60);
    }
  }
});

test('Nye runder gjentar ikke spørsmål fra de tre siste', async () => {
  const counts = { mapwiz: 4, flagg: 4, hovedsteder: 4, kart: 4, steder: 3, ovenfra: 3, streetview: 3, worldle: 1, avstand: 2, ranger: 2, tradle: 1, travle: 1 }, sett = []; let flaggalt = 0, alle = 0;
  for (let i = 0; i < 12; i++) {
    const f = velgFro({ counts }, 'spiller' + i, sett, undefined, { forsok: 60, ms: 1000 }), { deck } = lagDeck({ counts }, f), m = deck.map(merke), nye = new Set(m.flatMap(rader)); assert.ok(f.length <= 40); assert.deepEqual(lagDeck({ counts }, f).deck, deck);
    for (const r of sett.slice(0, 3)) for (const x of m) assert.ok(!r.includes(x.id), x.id); const ting = m.flatMap(x => x.ting); assert.ok(ting.length - new Set(ting).size <= 1, ting.join());
    if (sett[0]) for (const x of nye) if (x[0] === '=') { alle++; if (sett[0].includes(x)) flaggalt++; } sett.unshift([...nye]);
  }
  assert.ok(flaggalt / alle < .06, flaggalt + ' av ' + alle);
  // Serveren tar imot rundene, og avviser det som er for stort eller feil.
  const { call } = fixture(), ok = { counts: { flagg: 2 }, omrade: 'verden' }; await call('create', { ...ok, sett: sett.slice(0, 5) }, 'a', 201);
  for (const s of ['x', [1], [[1]], [['a'.repeat(81)]], Array(13).fill([]), [Array(701).fill('a')]]) await call('create', { ...ok, sett: s }, 'b', 400);
});

test('Hintet i Worldle og Tradle gir verdensdelen og halverer poengene', async () => {
  const { alleDeler } = await import('../services/geography-scores/geokamp-deler.mjs'), land = JSON.parse(readFileSync(new URL('../services/geography-scores/geokamp-land.json', import.meta.url))).land.map(l => l.i), alle = alleDeler.flatMap(d => d.land);
  assert.deepEqual([...alle].sort(), [...land].sort());
  for (const [omrade, tips, ord] of [['verden', 'verdensdel', /^i (Europa|Asia|Afrika|Nord-Amerika|Sør-Amerika|Oseania)$/], ['afrika', 'del', /Afrika$/]]) {
    const { call, db } = fixture(), { quiz: { code } } = await call('create', { counts: { worldle: 2, tradle: 2 }, omrade, niva: 'normal' }, 'a', 201), deck = JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck); let t = await call(code + '/start', { nickname: 'Hinter' }, 'b');
    for (const [index, q] of deck.entries()) {
      assert.equal(t.next.question.tips, tips); assert.equal(t.next.question.hint ?? null, null);
      const r = await call(code + '/hint', { index }, 'b'), { del } = r.next.question.hint, iso = q.public.iso || land[q.public.index]; assert.match(del.navn, ord); assert.ok(del.land.includes(iso)); assert.ok(del.land.length > 1);
      const feil = q.mode === 'worldle' ? 'Norge' : 'NOR'; t = await call(code + '/answer', { index, answer: [feil, ...riktig(q)] }, 'b'); assert.equal(t.last.points, Math.round((q.mode === 'worldle' ? 80 : 85) / 2));
    }
  }
  const { deck: [uten] } = lagDeck({ counts: { flagg: 1 }, omrade: 'verden' }, 'x'); assert.throws(() => lagHint(uten));
});

test('Fasiten sier hvilket land stedet ligger i', async () => {
  const GEO = '../assets/geography/geokampen/', les = f => JSON.parse(readFileSync(new URL(GEO + 'data/' + f, import.meta.url))), { lesLand } = await import(GEO + 'klode.js?v=6'), { landFor } = await import(GEO + 'stedsland.js?v=4');
  const D = lesLand(les('land.json')), v = { land: D.land, andre: D.andre, navn: new Map(D.land.map(l => [l.n, l])) }, sted = (navn, lat, lon) => landFor(v, navn, { lat, lon }).navn;
  // Hovedstedene på globusen skal havne i sitt eget land.
  for (const l of D.land) if (l.p) { const f = landFor(v, 'X', { lat: l.p[1], lon: l.p[0] }); assert.ok(f.land.includes(l) || ['Monaco', 'Vatikanstaten', 'Tuvalu', 'Kypros', 'Israel', 'Palestina', 'Jordan'].includes(l.n), l.n + ' ' + f.navn); }
  for (const [navn, lat, lon, svar] of [['Banjul', 13.45, -16.58, 'Banjul, Gambia'], ['Georgia', 32.6, -83.4, 'Georgia, USA'], ['Georgia', 42, 43.5, 'Georgia'], ['Mexico by', 19.4, -99.1, 'Mexico by'], ['Nikosia', 35.18, 33.37, 'Nikosia, Kypros'], ['Mount Everest', 27.99, 86.93, 'Mount Everest (Nepal og Kina)'], ['Ildlandet (Tierra del Fuego)', -54, -69, 'Ildlandet (Chile og Argentina)'], ['Rødehavet', 20, 38, 'Rødehavet'], ['Tahiti', -17.6, -149.4, 'Tahiti, Fransk Polynesia'], ['Petersplassen', 41.902, 12.457, 'Petersplassen, Vatikanstaten'], ['Oslo', 59.91, 10.75, 'Oslo, Norge']]) assert.equal(sted(navn, lat, lon), svar);
  assert.equal(landFor(v, 'Jordan', { lat: 32.4, lon: 35.55 }, true).navn, 'Jordan (mellom Israel, Palestina og Jordan)');
  // Bare hav, poler og store områder på tvers av mange land står uten land.
  const uten = /hav(et)?$|bukta|passasjen|Marianer|Point Nemo|Mexicogulfen|Østersjøen|Nordsjøen|Newfoundland|Atlanter|atlantiske|Bermudatriangelet|Titanic|^(Polynesia|Karibia|Balkan|Arktis|Antarktis)$/, sett = new Set();
  for (let i = 0; i < 150; i++) for (const q of lagDeck({ counts: { mapwiz: 12, steder: 12, ovenfra: 12, ranger: 3, avstand: 3 }, omrade: ['verden', 'europa', 'asia', 'afrika', 'nord-amerika', 'sor-amerika', 'oseania'][i % 7], niva: ['normal', 'vanskelig', 'hjertera'][i % 3] }, 'land' + i).deck) {
    const s = q.secret, liste = q.mode === 'mapwiz' ? [{ ...s, navn: s.name || q.public.name }] : q.mode === 'ranger' ? q.public.maal === 'nord' ? q.public.options.map(o => ({ ...o, navn: o.n })) : [] : q.mode === 'avstand' ? [q.public.a, q.public.b].filter(p => p?.lat != null).map(p => ({ ...p, navn: p.navn || p.n })) : [{ lat: s.lat ?? q.public.lat, lon: s.lon ?? q.public.lon, navn: q.public.options[s.correctIndex] }];
    for (const p of liste) { if (!p.navn || p.lat == null || sett.has(p.navn)) continue; sett.add(p.navn); const f = landFor(v, p.navn.replace(/^Delstaten /, ''), p); assert.ok(f.land.length || /, |\(/.test(f.navn) || uten.test(p.navn), q.mode + ': ' + p.navn); }
  }
  assert.ok(sett.size > 900, sett.size);
});
