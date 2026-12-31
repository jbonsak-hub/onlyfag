// Fagsamtale på globusen: innholdet henger sammen med kartlagene, og klikk og streker blir vurdert riktig.
//   node --test tests/fagsamtale-globus.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
const ROT = new URL('../', import.meta.url), MAPPE = new URL('assets/geography/fagsamtale/', ROT);
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.fetch = async u => new Response(readFileSync(new URL(String(u).split('?')[0])));
const { indre } = await import(MAPPE + 'indre.js'), { ytre } = await import(MAPPE + 'ytre.js'), { finn, SONER } = await import(MAPPE + 'finn.js'), { treff, fasitlinje, avvik } = await import(MAPPE + 'svar.js'), { FIGURER } = await import(MAPPE + 'figurer.js');
const STEDER = [...indre, ...ytre, ...finn], les = f => JSON.parse(readFileSync(new URL('data/' + f, MAPPE))), flater = les('flater.json'), snitt = les('snitt.json'), P = (lat, lon) => ({ lat, lon });
const alleSpm = s => { const v = s.bygg ? { ...s, ...s.bygg() } : s, ut = [...v.spm]; for (const q of v.spm) if (q.videre) for (const z of q.mal.soner || [null]) ut.push(...q.videre(z, true).spm); return ut; };

test('Alle steder har det de trenger, og id-ene er unike', () => {
  assert.equal(new Set(STEDER.map(s => s.id)).size, STEDER.length); assert.ok(STEDER.length > 150);
  for (const s of STEDER) {
    assert.ok(['indre', 'ytre'].includes(s.tema) && s.emne && s.navn, s.id);
    if (s.p) { assert.ok(Math.abs(s.p[0]) <= 90 && Math.abs(s.p[1]) <= 180 && s.km > 1.5, s.id); assert.ok(s.intro.length > 40, s.id + ' mangler innledning'); } else assert.ok(s.finn, s.id);
  }
});

test('Spørsmålene har svar, og alt de viser til finnes', () => {
  let n = 0;
  for (const s of STEDER) for (let runde = 0; runde < (s.bygg ? 12 : 1); runde++) for (const q of alleSpm(s)) {
    n++; const her = s.id + ': ' + q.sp; assert.ok(q.sp?.length > 8, her);
    if (q.t === 'forklar') assert.ok(q.svar.length >= 2 && q.svar.every(t => t.length > 5), her);
    if (q.t === 'valg') { assert.ok(q.alt.length >= 3 && new Set(q.alt).size === q.alt.length && q.svar, her); assert.ok((q.rett ?? 0) in q.alt, her); }
    if (q.t === 'anslag') assert.ok(q.riktig > q.min && q.riktig < q.max && q.slakk < q.max - q.min, her);
    if (q.t === 'rekke') assert.ok(q.ledd.length >= 3, her);
    if (q.t === 'par') assert.equal(new Set(q.par.map(p => p.svar)).size, q.par.length, her);
    assert.ok(!(q.fig && q.etter), her + ': figur både før og etter svaret');
    for (const f of [q.fig, q.etter].filter(Boolean)) { const [a, b] = f.split(/[:|]/); if (f.startsWith('snitt:')) assert.ok(snitt[b], her); else if (a.includes('.')) assert.ok(existsSync(new URL('assets/geography/landform-exercises/practice-figures/' + a, ROT)), her); else assert.ok(FIGURER.includes(a), her); }
    // Forklaringen kommer når eleven har prøvd selv. Bare figurer som skal leses av, står der fra start.
    if (q.fig) assert.ok(q.fig.startsWith('snitt:') || /^(inner-visual-rombeporfyr|raet-utbredelse|gjerdrum-for-etter)/.test(q.fig), her + ': figuren forklarer svaret');
    if (q.etter) assert.doesNotMatch(q.sp, /figur/i, her);
    // Elevene har ikke lært ordet kaldera. Det blir forklart, aldri spurt etter.
    assert.doesNotMatch([q.sp, ...(q.alt || [])].join(' '), /kaldera/i, her);
    for (const t of [...(q.tegn || []), ...(q.fasit?.tegn || []), ...(q.mal?.f ? [q.mal] : []), ...(q.linje?.f ? [q.linje] : [])]) assert.ok(t.l || flater[t.f], her + ' ' + t.f);
    for (const l of [...(q.lag || []), ...(q.fasit?.lag || [])]) assert.ok(['plater', 'piler', 'vulkaner', 'skjelv'].includes(l), her);
    assert.doesNotMatch(JSON.stringify(q), /lærer(en|ens)\b|undefined|\bNaN\b/, her);
  }
  assert.ok(n > 600);
});

test('Klikk blir vurdert mot kartet', async () => {
  const q = finn.find(s => s.id === 'finn-subduksjon').bygg().spm[0].mal;
  for (const [la, lo, id] of [[-22, -71.5, 'chile'], [38, 143.5, 'japan'], [-21, -173.8, 'tonga'], [-10, 110, 'java'], [52, 179, 'aleutene']]) { const t = await treff(q, P(la, lo)); assert.ok(t.ok && t.sone.id === id, id); }
  const midt = await treff(q, P(0, -25)); assert.ok(!midt.ok); assert.match(midt.tekst, /fra hverandre|sidelengs/); assert.match((await treff(q, P(60, 100))).tekst, /ingen plategrense/);
  const rygg = finn.find(s => s.id === 'finn-rygg').bygg().spm[0].mal; assert.equal((await treff(rygg, P(-20, -11.8))).sone.navn, 'Midt-Atlanterhavsryggen'); assert.ok(!(await treff(rygg, P(-22, -71.5))).ok);
  const is = { f: 'is-lgm', nei: 'nei' }; assert.ok((await treff(is, P(62, 15))).ok); assert.ok((await treff(is, P(60.4, 5.6))).ok); assert.ok(!(await treff(is, P(45, 5))).ok); assert.ok(!(await treff(is, P(48.8, 2.3))).ok);
  for (const [f, la, lo] of [['felt-amazonas', -3.1, -60], ['felt-donau', 47.5, 19], ['felt-rhinen', 50, 8.2], ['felt-glomma', 61.5, 10.1], ['felt-mississippi', 41.6, -93.6], ['felt-kongo', 0.5, 25.2], ['felt-ganges', 25.6, 85.1]]) assert.ok((await treff({ f }, P(la, lo))).ok, f);
  assert.ok(!(await treff({ f: 'felt-glomma' }, P(61.2, 7.1))).ok);
});

test('En strek langs den virkelige linja godtas, en annen ikke', async () => {
  const q = indre.find(s => s.id === 'soratlanteren').spm.find(q => q.t === 'tegn'), L = await fasitlinje(q.linje), god = [[1, -27], [-2, -14], [-10, -13.3], [-20, -12], [-30, -13.8], [-40, -16.5], [-48, -10]].map(([a, b]) => P(a, b)), daarlig = [[0, -33], [-10, -34], [-25, -44], [-40, -58]].map(([a, b]) => P(a, b));
  const tett = v => v.flatMap((p, i) => i ? Array.from({ length: 12 }, (_, k) => P(v[i - 1].lat + (p.lat - v[i - 1].lat) * (k + 1) / 12, v[i - 1].lon + (p.lon - v[i - 1].lon) * (k + 1) / 12)) : [p]);
  const a = avvik(tett(god), L, q.km), b = avvik(tett(daarlig), L, q.km); assert.ok(a.snitt < q.km && a.dekket > .55, JSON.stringify(a)); assert.ok(b.snitt > q.km * 2, JSON.stringify(b));
  const v = ytre.find(s => s.id === 'norskeskillet').spm.find(q => q.t === 'tegn'), [sk] = await fasitlinje(v.linje); assert.ok(avvik(sk.filter((_, i) => i % 6 === 0), [sk], v.km).dekket > .9);
});

test('Subduksjonssonene ligger der platene går mot hverandre, og vulkanene på riktig side', async () => {
  const G = await fasitlinje({ grense: ['kollisjon'], boks: [-90, -180, 90, 180] }), V = les('vulkaner.json'), rad = Math.PI / 180;
  const km = (a, b) => 6371 * 2 * Math.asin(Math.sqrt(Math.sin((a.lat - b.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((a.lon - b.lon) * rad / 2) ** 2));
  const feil = []; for (const z of SONER) {
    const m = z.l[Math.floor(z.l.length / 2)], d = Math.min(...G.flat().map(p => km(p, P(...m)))); if (d > 150) feil.push(`${z.id} ligger ${Math.round(d)} km fra plategrensa`);
    const n = V.map(([lon, lat]) => P(lat, lon)).filter(p => { const e = km(p, P(...m)); return e > 60 && e < 480; }); if (n.length < 3) { feil.push(z.id + ' har få vulkaner'); continue; }
    const la = n.reduce((a, p) => a + p.lat - m[0], 0) / n.length, lo = n.reduce((a, p) => a + (p.lon - m[1] + 540) % 360 - 180, 0) / n.length * Math.cos(m[0] * rad), r = { nord: [1, 0], øst: [0, 1], vest: [0, -1], sør: [-1, 0], nordvest: [.7, -.7], nordøst: [.7, .7], sørøst: [-.7, .7], sørvest: [-.7, -.7] }[z.side], c = (la * r[0] + lo * r[1]) / Math.hypot(la, lo); if (c < .55) feil.push(`${z.id}: vulkanene ligger ikke mot ${z.side} (${c.toFixed(2)})`);
  } assert.deepEqual(feil, []);
});

test('Klikk godtas bare der svaret faktisk er', async () => {
  const mal = (id, hent = q => q.t === 'klikk') => { const s = [...indre, ...ytre, ...finn].find(s => s.id === id); return (s.spm || s.bygg().spm).find(hent).mal; };
  const ok = async (m, a, b) => (await treff(m, P(a, b))).ok;
  // Subduksjonssonen ved Aleutene krysser datolinja. Avstanden dit må ikke regnes tvers over Europa.
  const sub = mal('finn-subduksjon'); for (const [a, b] of [[51, 10], [52, 20], [45, -30], [0, -20], [48, 0], [22, 78]]) assert.equal(await ok(sub, a, b), false, `${a}, ${b} er ingen subduksjonssone`);
  for (const [a, b] of [[51, 177], [50.8, -176], [-22, -71.3], [38, 144]]) assert.equal(await ok(sub, a, b), true, `${a}, ${b} er en subduksjonssone`);
  const is = mal('finn-innlandsis'); for (const [a, b] of [[80, -45], [76, -40], [65, -45], [-80, 20], [-75, 100], [-72, 60]]) assert.equal(await ok(is, a, b), true, `${a}, ${b} ligger på innlandsisen`); for (const [a, b] of [[65, -19], [61, 8], [78, 16], [72, -10]]) assert.equal(await ok(is, a, b), false);
  const istid = mal('istidnorge'); assert.equal(await ok(istid, 61, 9), true); assert.equal(await ok(istid, 72, -40), false, 'Grønland er ikke i Europa');
  const skjelv = mal('fukushima'); assert.equal(await ok(skjelv, 38.3, 142.4), true); assert.equal(await ok(skjelv, 38.3, 140.9), false, 'skjelvet startet i havet');
});
