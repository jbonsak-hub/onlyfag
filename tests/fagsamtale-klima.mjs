// Fagsamtale om vær og klima på globusen: spørsmålene henger sammen med værdataene, figurene og kartet.
//   node --test tests/fagsamtale-klima.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const ROT = new URL('../', import.meta.url), FELLES = new URL('assets/geography/fagsamtale/', ROT), MAPPE = new URL('klima/', FELLES);
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.fetch = async u => new Response(readFileSync(new URL(String(u).split('?')[0])));
const { vaer } = await import(MAPPE + 'vaer.js'), { klima } = await import(MAPPE + 'klima.js'), { endring } = await import(MAPPE + 'endring.js'), { drift } = await import(MAPPE + 'drift.js'), { finn } = await import(MAPPE + 'finn.js'), { FIGURER } = await import(MAPPE + 'figurer.js'), { hentVaer, hentStasjoner, hentSerier, klimaI, fra } = await import(MAPPE + 'felt.js'), { treff } = await import(FELLES + 'svar.js?v=3');
const FASTE = [...vaer, ...klima, ...endring, ...drift], STEDER = [...FASTE, ...finn], P = (lat, lon) => ({ lat, lon }), SKALAER = ['temp', 'regn', 'aar', 'sst', 'avvik', 'regnendring', 'endring', 'is', 'flom', 'lavt', 'albedo'];
const bygd = s => s.bygg ? { ...s, ...s.bygg() } : s, sted = id => STEDER.find(s => s.id === id), spm = (id, i) => sted(id).spm[i], snitt = a => a.reduce((x, y) => x + y, 0) / a.length;
const vind = async (navn, lat, lon, t) => { const F = (await hentVaer(navn)).felt, u = F.u.les(lon, lat, t), v = F.v.les(lon, lat, t); return { fra: fra(u, v), fart: Math.hypot(u, v), u, v }; };
const forste = q => q.alt[0];
// Et punkt som treffer i hver av oppgavene der eleven finner stedet selv.
const GODE = { 'finn-orkanhav': [15, -55], 'finn-regnskog': [-4, -63], 'finn-orken': [24, 10], 'finn-innland': [62, 128], 'finn-januarsommer': [-31, 22], 'finn-kaldkyst': [-20, -72] };

test('Alle steder har det de trenger, og id-ene er unike', () => {
  assert.equal(new Set(STEDER.map(s => s.id)).size, STEDER.length); assert.ok(FASTE.length >= 60, String(FASTE.length)); assert.ok(finn.length >= 11);
  for (const s of STEDER) {
    assert.ok(['vaer', 'klima', 'endring'].includes(s.tema) && s.emne && s.navn, s.id);
    if (s.finn) continue; assert.ok(Math.abs(s.p[0]) <= 90 && Math.abs(s.p[1]) <= 180 && s.km > 1.5 && s.km < 12900, s.id); assert.ok(s.intro.length > 40 && s.intro.length < 260, `${s.id}: innledningen har ${s.intro.length} tegn`); assert.ok(s.spm.length >= 3 && s.spm.length <= 4, s.id);
  }
});

test('Spørsmålene har svar, og alt de viser til finnes', async () => {
  const st = await hentStasjoner(), navn = new Set(Object.keys(st)), alle = []; for (const s of FASTE) for (const q of s.spm) alle.push([s, q]);
  for (const s of finn) for (let i = 0; i < 8; i++) { const b = bygd(s), q = b.spm[0]; alle.push([s, q]); const g = GODE[s.id]; let z; if (g) { const r = await treff(q.mal, P(...g)); assert.ok(r.ok, s.id + ' ' + r.tekst); z = r.sone; assert.ok(!(await treff(q.mal, P(70, -40))).ok, s.id); } for (const ok of g ? [true, false] : [false]) for (const x of q.videre(ok ? z : undefined, ok).spm) alle.push([s, x]); }
  for (const [s, q] of alle) {
    const her = s.id + ': ' + q.sp; assert.ok(q.sp?.length > 8, her);
    if (q.t === 'forklar') assert.ok(q.svar.length >= 2 && q.svar.length <= 5 && q.svar.every(t => t.length > 5), her);
    if (q.t === 'valg') { assert.ok(q.alt.length >= 2 && new Set(q.alt).size === q.alt.length && q.svar, her); assert.ok((q.rett ?? 0) in q.alt, her); }
    if (q.t === 'anslag') assert.ok(q.riktig > q.min && q.riktig < q.max && q.slakk < q.max - q.min, her);
    if (q.t === 'rekke') assert.ok(q.ledd.length >= 3, her); if (q.t === 'par') assert.equal(new Set(q.par.map(p => p.svar)).size, q.par.length, her);
    for (const f of [q.fig, q.etter]) if (f) { const [a, ...r] = f.split(':'); assert.ok(FIGURER.includes(a), her + ' ' + f); if (a === 'klima') for (const n of r.filter(n => n !== 'skjult')) { assert.ok(navn.has(n), her + ' ' + n); assert.ok(st[n].t && st[n].p, her + ' ' + n); } }
    for (const v of [s.vaer, q.vaer, q.fasit?.vaer]) if (v) { if (v.farge) assert.ok(SKALAER.includes(v.farge), her + ' ' + v.farge); if (v.d) { const D = await hentVaer(v.d); assert.ok(v.t == null || v.farge === 'flom' || v.t < D.tid.length, `${her} t=${v.t} av ${D.tid.length}`); } if (v.sol) assert.ok(!isNaN(Date.parse(v.sol)), her); }
    for (const l of q.fasit?.fronter || []) assert.ok(['kald', 'varm', 'okk'].includes(l.front), her);
    assert.doesNotMatch(JSON.stringify(q), /lærer(en|ens)\b|undefined|\bNaN\b|powerpoint/i, her);
  }
});

test('Vinden rundt stormer og lavtrykk går den veien fasiten sier', async () => {
  // Omløp: positivt mot klokka. Snittet av vinden langs en ring rundt senteret.
  const omlop = async (d, lat, lon, t, r) => { const F = (await hentVaer(d)).felt; let s = 0; for (let a = 0; a < 360; a += 15) { const k = a * Math.PI / 180, x = lon + Math.cos(k) * r / Math.cos(lat * Math.PI / 180), y = lat + Math.sin(k) * r; s += F.v.les(x, y, t) * Math.cos(k) - F.u.les(x, y, t) * Math.sin(k); } return s / 24; };
  const bunn = async (d, t) => { const f = (await hentVaer(d)).felt.trykk; let b = [1e9]; for (let j = 8; j < f.h - 8; j++) for (let i = 8; i < f.w - 8; i++) { const lon = f.vest + i * f.steg, lat = f.nord - j * f.steg, v = f.les(lon, lat, t); if (v != null && v < b[0]) b = [v, lat, lon]; } return b; };
  const L = await bunn('larry', 11), H = await bunn('hernan', 6), I = await bunn('isaias', 10); assert.ok(L[1] < -10 && L[1] > -22, String(L)); assert.ok(H[1] > 10, String(H));
  assert.ok(await omlop('larry', L[1], L[2], 11, 1.5) < -4); assert.equal(forste(spm('larryhernan', 0)), 'Med klokka'); assert.ok(await omlop('hernan', H[1], H[2], 6, 1.5) > 4); assert.equal(forste(spm('larryhernan', 1)), 'Mot klokka'); assert.ok(await omlop('isaias', I[1], I[2], 10, 4) > 4);
});

test('Været i kartet stemmer med svarene', async () => {
  assert.equal((await vind('ciara', 51.5, -.5, 5)).fra, 'sørvest'); assert.ok((await vind('ciara', 52.5, 13.4, 10)).fart > (await vind('ciara', 52.5, 13.4, 5)).fart - 1.5); const R = (await hentVaer('ciara')).felt.regn; assert.ok(R.les(13.4, 52.5, 5) ** 2 < .15 && R.les(13.4, 52.5, 7) ** 2 > .5);
  for (const t of [3, 4, 5]) assert.ok(['nord', 'nordøst'].includes((await vind('santaana', 34, -118.2, t)).fra));
  const T = (await hentVaer('bergen')).felt.temp; assert.ok(T.les(5.3, 60.4, 5) > 9 && T.les(5.3, 60.4, 8) < 3);
  for (const [la, lo] of [[39.5, -.25], [37, -6.75]]) { const d = await vind('bris', la, lo, 7), n = await vind('bris', la, lo, 0); assert.ok(d.fart > 3.5 && n.fart < 2, la + ' ' + d.fart); }
  for (const t of [5, 6]) assert.match((await vind('sunndal', 61.8, 6, t)).fra, /sør|vest/);
  const H = (await hentVaer('hans23')).felt.regn, sum = (la, lo) => [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((s, t) => s + H.les(lo, la, t) ** 2, 0); assert.ok(sum(60.5, 10.5) > 2 * sum(60.4, 5.6), `${sum(60.5, 10.5)} mot ${sum(60.4, 5.6)}`);
  const v = await hentVaer('vind'); assert.ok(v.felt.trykk.les(-28, 62, 0) < v.felt.trykk.les(-25, 36, 0) - 15);
});

test('Tallene i anslagene og klimaspørsmålene stemmer med målestasjonene', async () => {
  const st = await hentStasjoner(), sum = n => st[n].p.reduce((a, b) => a + b, 0), jan = n => st[n].t[0], naer = (a, b, f) => assert.ok(Math.abs(a - b) <= f, `${a} mot ${b}`);
  naer(sum('brekke'), 3610, 5); naer(sum('skjak'), spm('brekke', 0).riktig, 2); naer(sum('cherrapunji'), spm('cherrapunji', 0).riktig, 60); naer(sum('antofagasta'), spm('atacama', 0).riktig, 1); naer(jan('nain'), spm('nain', 0).riktig, .6); naer(jan('jakutsk'), spm('jakutsk', 0).riktig, .6);
  naer(Math.max(...st.jakutsk.t) - Math.min(...st.jakutsk.t), 57, 1); assert.ok(Math.max(...st.jakutsk.t) > Math.max(...st.bergen.t)); naer(st.winnipeg.t[6] - jan('winnipeg'), 36, 1); naer(Math.max(...st.london.t) - Math.min(...st.london.t), 13, 1); assert.ok(sum('bergen') > 4 * sum('roros')); assert.ok(sum('hilo') > 11 * sum('kona')); naer(sum('utqiagvik'), 140, 12); assert.ok(jan('karasjok') < -14 && Math.max(...st.svalbard.t) < 10);
  const s = (await hentSerier()).utslipp; assert.ok(s.Qatar.pers > s.Norge.pers && s.Norge.pers > s.India.pers && s.India.pers > s.Malawi.pers);
});

test('Kart som skal finnes av eleven, godtar riktige steder og forklarer de gale', async () => {
  const mal = (id, i = 0) => (sted(id).bygg ? bygd(sted(id)) : sted(id)).spm[i].mal, sjekk = async (m, p) => treff(m, P(...p));
  for (const p of [[-3, -60], [0, 22], [2, 114], [-5, 141]]) assert.ok((await sjekk(mal('finn-regnskog'), p)).ok, p + ''); for (const p of [[24, 10], [52, 10], [0, -25], [-25, 134]]) assert.ok(!(await sjekk(mal('finn-regnskog'), p)).ok, p + '');
  for (const p of [[24, 10], [-26, 133], [-24, -69.3], [43, 105], [-24, 21], [36, -116]]) assert.ok((await sjekk(mal('finn-orken'), p)).ok, p + ' ' + JSON.stringify(await klimaI(P(...p)))); for (const p of [[60, 10], [0, 22], [80, -40]]) assert.ok(!(await sjekk(mal('finn-orken'), p)).ok, p + '');
  for (const p of [[62, 129], [60, 110], [67, 133]]) assert.equal((await sjekk(mal('finn-innland'), p)).ok, true, p + ''); assert.ok(!(await sjekk(mal('finn-innland'), [60, 5])).ok);
  for (const p of [[-30, 25], [-34, 150], [-35, -60]]) assert.ok((await sjekk(mal('finn-januarsommer'), p)).ok, p + ''); assert.match((await sjekk(mal('finn-januarsommer'), [52, 20])).tekst, /vinter/);
  for (let i = 0; i < 6; i++) { const b = bygd(sted('finn-vindretning')).spm[0], ost = /fra øst/.test(b.sp); for (const [p, o] of [[[15, -40], 1], [[-15, -20], 1], [[-50, 60], 0], [[-48, -20], 0]]) assert.equal((await sjekk(b.mal, p)).ok, ost === !!o, b.sp + p); const c = bygd(sted('finn-itcz')).spm[0], jul = c.vaer.t === 6; assert.equal((await sjekk(c.mal, [11, 5])).ok, jul); assert.equal((await sjekk(c.mal, [-12, 28])).ok, !jul); }
  for (const [p, n] of [[[-20, -72], 'Humboldtstrømmen'], [[-24, 12.8], 'Benguelastrømmen'], [[25, -17], 'Kanaristrømmen'], [[31, -119], 'Californiastrømmen']]) assert.equal((await sjekk(mal('finn-kaldkyst'), p)).sone?.navn, n);
  assert.ok((await sjekk(mal('hawaii'), [19.75, -155.15])).ok); assert.ok(!(await sjekk(mal('hawaii'), [19.6, -156])).ok); assert.ok((await sjekk(mal('soramerika', 2), [-46, -74])).ok); assert.ok(!(await sjekk(mal('soramerika', 2), [-46, -68])).ok); assert.ok((await sjekk(mal('badeender'), [56, -134])).ok); assert.ok(!(await sjekk(mal('badeender'), [44, 145])).ok);
});

test('Kartet over oppvarmingen passer med stedene som er merket', async () => {
  const E = (await hentVaer('endring')).felt.endring, a = E.les(55, 79), b = E.les(-33, 54); assert.ok(a > 4, String(a)); assert.ok(b < .4, String(b)); let hoy = -9; for (let la = -80; la <= 88; la += 1) for (let lo = -180; lo < 180; lo += 2) hoy = Math.max(hoy, E.les(lo, la)); assert.ok(hoy > 5 && hoy < 7.5, String(hoy));
});

test('Fasiten i «Hvilket klimadiagram»-spørsmålene peker på riktig sted', () => {
  let n = 0; for (const s of klima) for (const q of s.spm) { const m = q.fig?.match(/^klima:(\w+):(\w+):skjult$/); if (!m || q.t !== 'valg') continue; n++; const sokt = q.sp.match(/(?:til|fra) ([^?]+)\?/)[1], valgt = m[1 + 'AB'.indexOf(q.alt[q.rett || 0])], navn = { roros: 'Røros', stjohns: 'St. John’s', winnipeg: 'Winnipeg', tamanrasset: 'Sahara' }[valgt]; assert.deepEqual(q.alt, ['A', 'B'], s.id); assert.equal(navn, sokt, s.id); }
  assert.equal(n, 4);
});

test('En strek må følge linja, ikke bare ligge i nærheten av den', async () => {
  const { vurderStrek, fasitlinje } = await import('../assets/geography/fagsamtale/svar.js'), P = l => l.map(([lat, lon]) => ({ lat, lon }));
  const dom = async (id, strek) => { const s = vaer.find(x => x.id === id), q = s.spm.find(x => x.t === 'tegn'); return vurderStrek(P(strek), await fasitlinje(q.linje), q, q.se?.km || s.km).poeng; };
  const front = [[62, 8], [60.5, 4], [59, 0], [57.2, -2.8]]; assert.equal(await dom('bergenfront', front), 1); assert.equal(await dom('bergenfront', [...front].reverse()), 1, 'fronten kan tegnes fra begge ender');
  assert.equal(await dom('bergenfront', [[61.05, 4.9], [60.4, 5.1], [59.7, 5.5], [59, 6], [58.3, 6.1]]), 0, 'langs kysten er på tvers av fronten'); assert.ok(await dom('bergenfront', [[61.8, 7], [60.5, 4]]) < 1, 'en kort bit er ikke nok');
  const vind = [[50, -28], [54, -12], [61, 4]]; assert.equal(await dom('islandslavtrykket', vind), 1); assert.equal(await dom('islandslavtrykket', [...vind].reverse()), 0, 'vinden har én retning');
  assert.equal(await dom('perth', [[-32, 114.8], [-32, 116]]), 1); assert.equal(await dom('perth', [[-32, 116.3], [-32, 115]]), 0); assert.equal(await dom('perth', [[-31, 115.6], [-33, 115.6]]), 0);
});

test('Våt side av fjellene godtas, tørr side ikke', async () => {
  const { treff } = await import('../assets/geography/fagsamtale/svar.js'), ok = async (liste, id, a, b) => (await treff(liste.find(s => s.id === id).spm.find(q => q.t === 'klikk').mal, P(a, b))).ok;
  assert.equal(await ok(vaer, 'hawaii', 19.7, -155.1), true); for (const [a, b] of [[19.64, -155.95], [19.6, -155.6]]) assert.equal(await ok(vaer, 'hawaii', a, b), false);
  assert.equal(await ok(klima, 'soramerika', -45.4, -72.8), true); for (const [a, b] of [[-45.5, -70.5], [-50.3, -72.2], [-41.1, -70.5]]) assert.equal(await ok(klima, 'soramerika', a, b), false, `${a}, ${b} ligger i regnskyggen`);
});
