// Fagsamtale på globusen: innholdet henger sammen med kartlagene, og klikk og streker blir vurdert riktig.
//   node --test tests/fagsamtale-globus.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
const ROT = new URL('../', import.meta.url), MAPPE = new URL('assets/geography/fagsamtale/', ROT);
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.fetch = async u => new Response(readFileSync(new URL(String(u).split('?')[0])));
const { indre } = await import(MAPPE + 'indre.js'), { ytre } = await import(MAPPE + 'ytre.js'), { finn } = await import(MAPPE + 'finn.js'), SO = await import(MAPPE + 'soner.js'), { SONER } = SO, { grenserVed, naermest, retning } = await import(MAPPE + 'maaling.js'), { last } = await import(MAPPE + 'kart.js'), { vek } = await import(MAPPE + '../geokampen/klode.js'), { treff, fasitlinje, avvik } = await import(MAPPE + 'svar.js'), { FIGURER } = await import(MAPPE + 'figurer.js');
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

// Reglene i soner.js: oppgavene der eleven finner et sted selv.
const mal = (id, hent = q => q.t === 'klikk') => { const s = STEDER.find(s => s.id === id); return (s.spm || s.bygg().spm).find(hent).mal; }, midt = l => l[Math.floor(l.length / 2)];
const LETING = ['finn-subduksjon', 'finn-vulkanrekke', 'finn-tsunami', 'finn-dyphavsgrop', 'finn-rygg', 'finn-hotspot', 'finn-kollisjon', 'finn-glide', 'finn-delta', 'finn-innlandsis', 'finn-orkendyner'];
const ord = t => assert.ok(t && /^[A-ZÆØÅ]/.test(t) && /[.!?]$/.test(t) && !/undefined|null|NaN|  |\.\./.test(t), 'rar tekst: ' + t);

test('Alle stedene i listene er riktige svar, med navn og en setning om stedet', async () => {
  let n = 0;
  for (const id of LETING) { const m = mal(id);
    for (const z of m.soner) if (z.l && id !== 'finn-vulkanrekke') { const t = await treff(m, P(...midt(z.l))); assert.ok(t.ok, `${id}: ${z.navn} blir ikke godtatt (${t.tekst})`); assert.ok(m.soner.some(s => s.navn === (t.neste || t.sone).navn), id + ': ' + z.navn); n++; }
    for (const z of m.flere || []) for (const p of [z.l[0], midt(z.l), z.l.at(-1)]) { const t = await treff(m, P(...p)); assert.ok(t.ok, `${id}: ${z.navn} (${p}) blir ikke godtatt (${t.tekst})`); if (t.neste) { assert.ok(m.soner.includes(t.neste), z.navn); assert.equal(t.sone.p[0], p[0]); } n++; }
    for (const z of m.flere || []) { assert.ok(z.navn); if (z.tekst) ord(z.tekst); }
  } assert.ok(n > 500, String(n));
  for (const f of SO.FJORDER) assert.ok((await treff(mal('milford'), P(...midt(f.l)))).ok, f.navn);
});

test('Et klikk hvor som helst langs en plategrense får riktig svar', async () => {
  const feil = [], sub = mal('finn-subduksjon'), rygg = mal('finn-rygg'), glide = mal('finn-glide'), lengde = { ok: 0, alt: 0 }, dypt = { ok: 0, alt: 0 };
  // Skjelv dypere enn 100 km viser hvor det faktisk ligger en plate som har sunket.
  const S = await last.skjelv(), D = []; for (let i = 0; i < S.n; i++) if (S.dybde[i] >= 100) D.push(S.v.subarray(i * 3, i * 3 + 3));
  for (const g of await last.plater()) for (const s of g.linjer) for (let i = 0; i < s.ll.length; i += 8) {
    const p = P(s.ll[i + 1], s.ll[i]), hvor = `${p.lat.toFixed(1)}, ${p.lon.toFixed(1)}`; if (Math.abs(p.lat) > 86) continue; lengde.alt++;
    if (g.type === 'kollisjon') { const t = await treff(sub, p); if (t.ok) lengde.ok++; else if (naermest(p, SO.STOTER)[0] > 300 && !/ingen av dem synker dypt|fra hverandre|sidelengs|ikke langt unna/.test(t.tekst)) feil.push(`kollisjon ${hvor}: ${t.tekst}`);
      const v = vek(p.lon, p.lat); if (D.filter(d => d[0] * v[0] + d[1] * v[1] + d[2] * v[2] > .99917).length > 2) { dypt.alt++; if (t.ok) dypt.ok++; } }
    if (g.type === 'glide') { const t = await treff(glide, p); if (t.ok) lengde.ok++; else feil.push(`glide ${hvor}: ${t.tekst}`); }
    if (g.type === 'spredning') { const t = await treff(rygg, p); if (t.ok) lengde.ok++; else if (/ingen plategrense|ikke her/i.test(t.tekst)) feil.push(`spredning ${hvor}: ${t.tekst}`); }
  }
  assert.deepEqual(feil, []); assert.ok(lengde.ok / lengde.alt > .8, JSON.stringify(lengde)); assert.ok(dypt.ok / dypt.alt > .88, JSON.stringify(dypt));
});

test('Vulkanene i en rekke er riktige, og havsiden av gropa er det ikke', async () => {
  const m = mal('finn-vulkanrekke'), V = await last.vulkaner(), feil = []; let n = 0;
  for (const z of SONER) { const her = V.filter(v => { const [d] = naermest(v, [z]); if (d < 90 || d > 420 || naermest(v, SONER)[1] !== z) return false; const [x, y] = retning(v, z.ll), h = { nord: [0, 1], øst: [1, 0], vest: [-1, 0], nordvest: [-.7, .7], nordøst: [.7, .7], sørøst: [.7, -.7], sørvest: [-.7, -.7] }[z.side]; return x * h[0] + y * h[1] > .3; }), ok = []; for (const v of her) ok.push((await treff(m, v)).ok); n += her.length; const andel = ok.filter(Boolean).length / (ok.length || 1); if (her.length < 3 || andel < .8) feil.push(`${z.navn}: ${ok.filter(Boolean).length} av ${her.length}`); }
  assert.deepEqual(feil, []); assert.ok(n > 400, String(n));
  for (const [a, b, r] of [[-20, -76, /den andre siden|lenger inn/], [38, 149, /den andre siden/], [-10, -76.5, /hull/], [5, 150, /./], [64.5, -18, /hotspot/], [19.4, -155.3, /hotspot/], [0, 37, /ikke på rekke|går fra hverandre/]]) { const t = await treff(m, P(a, b)); assert.ok(!t.ok, `${a}, ${b}`); assert.match(t.tekst, r, `${a}, ${b}`); ord(t.tekst); }
});

test('Riktig sted uten egne spørsmål sier fra at oppgaven går videre et annet sted', async () => {
  for (const [id, a, b, navn] of [['finn-subduksjon', 16, 119, 'Manilagropa'], ['finn-tsunami', 36, -11, /Portugal/], ['finn-rygg', 25, -109.5, 'Californiagolfen'], ['finn-glide', 30, 66.3, /Chaman/], ['finn-hotspot', 71, -8.3, 'Jan Mayen'], ['finn-kollisjon', 61.5, 8.3, /skandinaviske/], ['finn-delta', 51.8, 4.5, 'Rhindeltaet'], ['finn-orkendyner', 43, 66, 'Kysylkum']]) {
    const t = await treff(mal(id), P(a, b)); assert.ok(t.ok && t.neste, id); typeof navn === 'string' ? assert.equal(t.sone.navn, navn) : assert.match(t.sone.navn, navn); assert.notEqual(t.neste.navn, t.sone.navn); }
  const tonga = STEDER.find(s => s.id === 'tonga').spm.find(q => q.t === 'klikk'), t = await treff(tonga.mal, P(38, 143.9)); assert.ok(t.ok && t.neste.id === 'tonga', 'et riktig klikk et annet sted godtas også her');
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
  const ok = async (m, a, b) => (await treff(m, P(a, b))).ok;
  // Subduksjonssonen ved Aleutene krysser datolinja. Avstanden dit må ikke regnes tvers over Europa.
  const sub = mal('finn-subduksjon'); for (const [a, b] of [[51, 10], [52, 20], [45, -30], [0, -20], [48, 0], [22, 78]]) assert.equal(await ok(sub, a, b), false, `${a}, ${b} er ingen subduksjonssone`);
  for (const [a, b] of [[51, 177], [50.8, -176], [-22, -71.3], [38, 144]]) assert.equal(await ok(sub, a, b), true, `${a}, ${b} er en subduksjonssone`);
  const is = mal('finn-innlandsis'); for (const [a, b] of [[80, -45], [76, -40], [65, -45], [-80, 20], [-75, 100], [-72, 60]]) assert.equal(await ok(is, a, b), true, `${a}, ${b} ligger på innlandsisen`); for (const [a, b] of [[65, -19], [61, 8], [78, 16], [72, -10]]) assert.equal(await ok(is, a, b), false);
  const istid = mal('istidnorge'); assert.equal(await ok(istid, 61, 9), true); assert.equal(await ok(istid, 72, -40), false, 'Grønland er ikke i Europa');
  const skjelv = mal('fukushima'); assert.equal(await ok(skjelv, 38.3, 142.4), true); assert.equal(await ok(skjelv, 38.3, 140.9), false, 'skjelvet startet i havet');
});
