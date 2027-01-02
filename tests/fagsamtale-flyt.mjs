/* Går gjennom alle stedene i Fagsamtale på globusen i nettleseren og svarer på hvert spørsmål.
   Kjøres med: NODE_PATH=$(npm root -g) node --test tests/fagsamtale-flyt.mjs (indre og ytre krefter)
   eller:      FAGSAMTALE=klima NODE_PATH=$(npm root -g) node --test tests/fagsamtale-flyt.mjs (vær og klima) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const rot = new URL('..', import.meta.url).pathname, TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const tjener = http.createServer(async (q, r) => { try { const f = normalize(join(rot, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!f.startsWith(rot)) throw 0; const b = await readFile(f.endsWith('/') ? f + 'index.html' : f); r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(k => tjener.listen(0, '127.0.0.1', k));
const KLIMA = process.env.FAGSAMTALE === 'klima';
const adr = `http://127.0.0.1:${tjener.address().port}/${KLIMA ? 'geografi/fagsamtale-klima.html' : 'geografi/fagsamtale.html'}?utengl`, DELER = 4;
const leser = await chromium.launch();
test.after(async () => { await leser.close(); tjener.close(); });

async function side(storrelse, hash = '') {
  const c = await leser.newContext({ viewport: storrelse, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage(), feil = [];
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); // kartfliser utenfra trengs ikke her
  p.on('pageerror', e => feil.push(String(e.stack).slice(0, 400))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) feil.push(m.text()); });
  await p.goto(adr + hash); await p.waitForFunction(() => window.fs?.na?.s); return { p, c, feil };
}
// Kjører i nettleseren: åpner stedet og svarer riktig (eller galt) på alle spørsmålene.
const gjennom = async ([ider, galt]) => {
  const ut = [], vent = async (f, ms = 6000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) return false; await new Promise(r => setTimeout(r, 15)); } return true; };
  const kort = document.getElementById('kort'), hoved = () => kort.querySelector('.bunn .hoved'), { kart } = fs;
  const svar = await import('/assets/geography/fagsamtale/svar.js' + [...performance.getEntriesByType('resource')].map(r => r.name.match(/fagsamtale\/svar\.js(\?.*)?$/)?.[1] || '').find(Boolean) || '');
  const inne = async (f, bare) => { const r = (await kart.hentFlater())[f].s.slice(0, bare ? 99 : 1).flatMap(s => [...s[0].ll]); const x = r.filter((_, i) => i % 2 === 0), y = r.filter((_, i) => i % 2); for (let k = 0; k < 400; k++) { const p = { lat: Math.min(...y) + Math.random() * (Math.max(...y) - Math.min(...y)), lon: Math.min(...x) + Math.random() * (Math.max(...x) - Math.min(...x)) }; if ((await svar.treff({ f, bare }, p)).ok) return [p.lat, p.lon]; } };
  for (const id of ider) {
    const feil = t => ut.push(`${id} spm. ${(fs.na.i ?? 0) + 1}: ${t}`);
    fs.visSted(fs.STEDER.find(s => s.id === id), { straks: true });
    if (fs.na.fase === 'intro') { if (!kort.querySelector('.intro')?.textContent) feil('mangler innledning'); hoved().click(); if (!await vent(() => fs.na.fase === 'steg')) { feil('zoomer ikke inn'); continue; } }
    for (let i = 0; i < fs.na.steg.length && i < 12; i++) {
      if (i) fs.visSteg(i); const st = fs.na.steg[i], q = st.q;
      if (!kort.querySelector('.sp')?.textContent) feil('mangler spørsmål');
      if (q.fig && !await vent(() => st.fig?.querySelector('canvas,svg > *') || st.fig?.querySelector('img')?.naturalWidth)) feil('tom figur ' + q.fig);
      const etterfig = () => [...document.querySelectorAll('.ved:not([hidden]) figure.fig')].some(f => f === st.fig); if (q.etter && etterfig()) feil('figuren vises før svaret');
      if (!q.t || q.t === 'forklar') hoved().click();
      else if (q.t === 'valg') { const v = [...kort.querySelectorAll('.valg')]; if (v.length !== q.alt.length) feil('feil antall svar'); const rett = q.alt[q.rett || 0]; v.find(b => (b.textContent.replace(/^\d/, '').trim() === rett) === !galt).click(); }
      else if (q.t === 'anslag') { const f = kort.querySelector('input'); f.value = galt ? q.min : q.riktig; f.dispatchEvent(new Event('input')); hoved().click(); }
      else if (q.t === 'rekke') { for (const l of q.ledd) [...kort.querySelectorAll('.brikke')].find(b => b.textContent === (l.t || l))?.click(); hoved().click(); }
      else if (q.t === 'par') { for (const [j, x] of q.par.entries()) { [...kort.querySelectorAll('.brikker .brikke')].find(b => b.textContent === x.svar)?.click(); kort.querySelectorAll('.plass')[j]?.click(); } if (hoved().disabled) { const r = [...kort.querySelectorAll('.brikker .brikke')]; r[0]?.click(); } hoved().click(); }
      else if (q.t === 'klikk') { const m = q.mal; let L = m.p?.[0] || m.l?.[Math.floor(m.l.length / 2)] || m.soner?.[0].l?.[Math.floor(m.soner[0].l.length / 2)] || (m.f && await inne(m.f, m.bare)); if (!L && m.grense) L = [-10, -13.3]; if (m.test) { await vent(() => !kart.vaer || !fs.na.steg[i].q.vaer?.iso || kart.finnMerker()?.ut.length, 2500); leting: for (let la = 0; la < 72; la += 3) for (const l of [la, -la]) for (let lo = -178; lo < 180; lo += 5) if (Math.abs(l) < 70 && (await m.test({ lat: l, lon: lo }, { slakk: 0, kart })).ok === !galt) { L = [l, lo]; break leting; } } const p = L && { lat: L[0], lon: L[1] }; if (!p) { feil('testen kan ikke klikke her'); break; } for (let k = 0; k < 3 && !st.ferdig; k++) { st.klikk(galt && !m.test ? { lat: -78, lon: 40 } : p); await vent(() => !hoved().disabled, 400); if (!hoved().disabled) hoved().click(); await vent(() => st.ferdig || kort.querySelector('.melding'), 2500); await new Promise(r => setTimeout(r, 25)); } }
      else if (q.t === 'tegn') { const alle = await svar.fasitlinje(q.linje), L = alle.length > 1 ? alle.flat().sort((a, b) => b.lat - a.lat) : alle[0]; st.strek = kart.strek = L; fs.visSteg(i); hoved().click(); }
      else feil('ukjent type ' + q.t);
      if (!await vent(() => st.ferdig)) { feil(`${q.t} blir ikke ferdig`); break; }
      if (!galt && q.t !== 'forklar' && q.t && st.poeng() < .99) feil(`${q.t}: riktig svar gir ${st.poeng()}`);
      if (galt && ['valg', 'klikk'].includes(q.t) && st.poeng() > .5) feil(`${q.t}: galt svar gir ${st.poeng()}`);
      if (q.etter && !etterfig()) feil('figuren mangler etter svaret'); if (q.etter && !await vent(() => st.fig?.querySelector('canvas,svg > *') || st.fig?.querySelector('img')?.naturalWidth)) feil('tom figur ' + q.etter);
      if (hoved().disabled) feil('kommer ikke videre'); if (kort.scrollWidth > kort.clientWidth + 1) feil('kortet er for smalt'); if (/undefined|\bNaN\b|\[object/.test(kort.textContent)) feil('feil i teksten: ' + kort.textContent.slice(0, 160));
    }
  }
  return ut;
};
test('alle spørsmål kan besvares riktig og galt', { timeout: 280000 }, async () => {
  const start = await side({ width: 1200, height: 640 }), ider = await start.p.evaluate(() => fs.STEDER.map(s => s.id)); await start.c.close(); assert.ok(ider.length > (KLIMA ? 70 : 150));
  const r = await Promise.all(Array.from({ length: DELER }, async (_, d) => { const s = await side(d % 2 ? { width: 390, height: 760 } : { width: 1200, height: 640 }); const mine = ider.filter((_, i) => i % DELER === d), a = await s.p.evaluate(gjennom, [mine, false]), b = await s.p.evaluate(gjennom, [mine.filter((_, i) => i % 2 === 0), true]); await s.c.close(); return [...a, ...b.map(x => 'galt svar: ' + x), ...s.feil]; }));
  assert.deepEqual(r.flat(), []);
});
// Et riktig klikk på et sted uten egne spørsmål: Eleven får vite at det er riktig og hva stedet heter, og så går oppgaven videre et annet sted der det samme skjer.
test('riktig klikk et sted uten egne spørsmål', { timeout: 120000 }, async () => {
  if (KLIMA) return;
  for (const storrelse of [{ width: 1200, height: 640 }, { width: 390, height: 760 }]) {
    const { p, c, feil } = await side(storrelse), ut = await p.evaluate(async () => {
      const ut = [], kort = document.getElementById('kort'), hoved = () => kort.querySelector('.bunn .hoved'), vent = async f => { const t = performance.now(); while (!f()) { if (performance.now() - t > 5000) return false; await new Promise(r => setTimeout(r, 15)); } return true; };
      const naer = (a, b) => Math.abs(fs.kart.lat - a) < 12 && Math.abs((fs.kart.lon - b + 540) % 360 - 180) < 20;
      for (const [id, la, lo, navn] of [['finn-subduksjon', 16, 119, 'Manilagropa'], ['finn-rygg', 25, -109.5, 'Californiagolfen'], ['finn-glide', 30, 66.3, 'Chamanforkastningen'], ['finn-hotspot', 71, -8.3, 'Jan Mayen'], ['finn-kollisjon', 61.5, 8.3, 'De skandinaviske fjellene'], ['finn-delta', 51.8, 4.5, 'Rhindeltaet'], ['finn-orkendyner', 43, 66, 'Kysylkum']]) {
        const sjekk = (ok, t) => ok || ut.push(id + ': ' + t), tittel = () => kort.querySelector('.hode h2')?.textContent || '';
        fs.visSted(fs.STEDER.find(s => s.id === id), { straks: true }); const st = fs.na.steg[0]; st.klikk({ lat: la, lon: lo }); await vent(() => !hoved().disabled); hoved().click(); sjekk(await vent(() => st.ferdig), 'blir ikke ferdig');
        const t = kort.textContent.replace(/\u2011/g, '-'); sjekk(/Riktig/.test(t) && t.includes(navn + '.'), 'sier ikke hva eleven fant: ' + t); sjekk(/Nå ser vi på et annet sted der det samme skjer: /.test(t), 'sier ikke at vi går videre: ' + t); sjekk(st.poeng() === 1, 'gir ' + st.poeng() + ' poeng');
        sjekk(tittel().replace(/\u2011/g, '-').includes(navn), 'overskriften er ' + tittel()); await vent(() => naer(la, lo)); sjekk(naer(la, lo), 'kartet viser ikke stedet eleven fant'); sjekk(!hoved().disabled && fs.na.steg.length > 1, 'har ingen spørsmål videre');
        hoved().click(); const neste = fs.na.base; sjekk(await vent(() => fs.na.i === 1), 'går ikke videre'); sjekk(!tittel().includes(navn) && tittel(), 'overskriften følger ikke med: ' + tittel()); sjekk(await vent(() => naer(neste.p[0], neste.p[1])), 'kartet flytter seg ikke');
      } return ut;
    }); assert.deepEqual([...ut, ...feil], []); await c.close();
  }
});
test('temaet følger inngangen eleven brukte', { timeout: 60000 }, async () => {
  if (KLIMA) return;
  for (const tema of ['ytre', 'indre']) {
    const { p, c, feil } = await side({ width: 1200, height: 640 }); await p.evaluate(t => localStorage.setItem('fagsamtale:tema', JSON.stringify(t)), tema === 'ytre' ? 'indre' : 'ytre');
    await p.goto(adr + '&tema=' + tema); await p.waitForFunction(() => window.fs?.na?.s);
    assert.equal(await p.locator('#tema [aria-pressed=true]').getAttribute('data-tema'), tema); assert.match(await p.locator('#hjem').getAttribute('href'), new RegExp('#' + tema + '-sporsmal$'));
    for (let i = 0; i < 5; i++) { assert.equal(await p.evaluate(() => fs.na.s.tema), tema); await p.locator('.bunn .lenke').first().click(); await p.waitForTimeout(80); }
    await p.locator('#tema [data-tema=begge]').click(); assert.match(p.url(), /tema=begge/); assert.match(await p.locator('#hjem').getAttribute('href'), new RegExp('#' + tema + '-sporsmal$')); assert.deepEqual(feil, []); await c.close();
  }
});
test('kartlag og tidslinje i vær og klima', { timeout: 60000 }, async () => {
  if (!KLIMA) return; const { p, c, feil } = await side({ width: 1200, height: 640 }, '#mali'); await p.keyboard.press('Enter'); await p.waitForFunction(() => fs.na.fase === 'steg');
  await p.waitForSelector('#tid:not([hidden])'); await p.locator('#tid-glider').fill('7'); assert.equal(await p.locator('#tid-tekst').textContent(), 'august'); assert.equal(await p.evaluate(() => fs.kart.tid), 7);
  const temp = p.locator('[data-lag=temp]'); if (await temp.isHidden()) await p.locator('#lagknapp').click(); await temp.click(); await p.waitForFunction(() => /Temperatur/.test(document.getElementById('tegnforklaring').textContent)); assert.equal(await p.locator('[data-lag=regn]').getAttribute('aria-pressed'), 'false'); await temp.click(); await p.waitForFunction(() => !/Temperatur/.test(document.getElementById('tegnforklaring').textContent));
  await p.evaluate(() => { fs.na.lengst = 2; fs.visSteg(2); }); await p.waitForSelector('#tid[hidden]', { state: 'attached' }); await p.keyboard.press('1'); await p.waitForFunction(() => fs.na.steg[2].ferdig);
  await p.locator('#steder').click(); await p.waitForSelector('#liste[open]'); assert.ok(await p.locator('#liste button').count() > 60); await p.keyboard.press('Escape');
  const sett = []; for (const [t, n] of [['endring', 8], ['klima', 20]]) { await p.locator(`#tema [data-tema=${t}]`).click(); await p.waitForFunction(x => fs.na.s.tema === x, t); const her = []; for (let i = 0; i < n; i++) { her.push(await p.evaluate(() => fs.na.s.id)); await p.locator('.bunn button', { hasText: 'Et annet sted' }).click(); await p.waitForFunction(id => fs.na.s.id !== id, her.at(-1)); } assert.equal(new Set(her).size, n, t + ': stedene gjentas ikke'); sett.push(...her); }
  assert.match(await p.locator('#hjem').getAttribute('href'), /#klima-sporsmal$/); assert.deepEqual(feil, []); await c.close();
});
// Feil som er funnet og rettet i figuren om folder: to raske klikk hoppet over et trinn, piltastene flyttet glideren umerkelig lite, og figuren dekket tegnforklaringen på små skjermer.
test('folden: trinn, glider og plass til tegnforklaringen', { timeout: 60000 }, async () => {
  if (KLIMA) return;
  const { p, c, feil } = await side({ width: 1066, height: 651 }, '#appalachene'); await p.keyboard.press('Enter'); await p.waitForFunction(() => fs.na.fase === 'steg' && [...document.styleSheets].some(s => s.href?.includes('/fold.css'))); // en elev rekker aldri fram til figuren før stilarket er lastet
  const svar = async i => { await p.evaluate(i => { fs.na.lengst = Math.max(fs.na.lengst, i); fs.visSteg(i); }, i); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.ved:not([hidden]) .fold')?.fold); assert.equal(await p.locator('.fold').count(), 1); }, k = () => p.evaluate(() => document.querySelector('.ved .fold').fold.k);
  await svar(1); await p.waitForFunction(() => document.querySelector('.ved').getBoundingClientRect().right < document.getElementById('tegnforklaring').getBoundingClientRect().left);
  assert.equal(await k(), 1); await p.locator('.fold .fneste').dblclick(); assert.equal(await k(), 2); await p.locator('.fold .fstyr span button').nth(2).click(); assert.equal(await k(), 3); assert.ok(await p.locator('.fold .fneste').isHidden(), 'siste trinn har ingen neste');
  await svar(4); assert.equal(await k(), 5); const g = p.locator('.fold .fglid input'); await g.press('Home'); for (let i = 0; i < 5; i++) await g.press('ArrowRight'); assert.ok(await g.inputValue() >= 150, 'fem trykk på piltasten flytter glideren til ' + await g.inputValue() + ' av 1000');
  await p.evaluate(() => fs.visSted(fs.STEDER.find(s => s.id === 'oslooyene'), { straks: true })); assert.equal(await p.locator('.fold').count(), 0); assert.deepEqual(feil, []); await c.close();
});
test('dobbeltklikk på «Vis svar» krysser ikke av noe', { timeout: 60000 }, async () => {
  if (KLIMA) return;
  const { p, c, feil } = await side({ width: 1066, height: 651 }, '#appalachene'); await p.keyboard.press('Enter'); await p.waitForFunction(() => fs.na.fase === 'steg');
  await p.locator('#kort .bunn .hoved').dblclick(); const kryss = p.locator('#kort .punkter input'); await kryss.first().waitFor(); assert.equal(await p.locator('#kort .punkter input:checked').count(), 0);
  await p.waitForTimeout(600); await p.locator('#kort .punkter label').first().click(); assert.ok(await kryss.first().isChecked(), 'ett klikk krysser av'); assert.deepEqual(feil, []); await c.close();
});
test('tastatur, stedsliste, kartlag og tema', { timeout: 60000 }, async () => {
  if (KLIMA) return;
  const { p, c, feil } = await side({ width: 1200, height: 640 }, '#marianene'); await p.keyboard.press('Enter'); await p.waitForFunction(() => fs.na.fase === 'steg');
  await p.evaluate(() => { const i = fs.na.steg.findIndex(s => s.q.t === 'valg'); fs.na.lengst = i; fs.visSteg(i); }); await p.keyboard.press('2'); await p.waitForFunction(() => fs.na.steg[fs.na.i].ferdig);
  const lag = p.locator('#lag button', { hasText: 'Jordskjelv' }), for0 = await lag.getAttribute('aria-pressed'); await lag.click(); assert.notEqual(await lag.getAttribute('aria-pressed'), for0); if (for0 === 'true') await lag.click(); await p.waitForSelector('#tegnforklaring:not([hidden])');
  await p.locator('#steder').click(); await p.waitForSelector('#liste[open]'); assert.ok(await p.locator('#liste button').count() > 60); await p.keyboard.press('Escape');
  await p.locator('#tema [data-tema=ytre]').click(); await p.waitForFunction(() => fs.na.s.tema === 'ytre');
  const sett = []; for (let i = 0; i < 40; i++) { sett.push(await p.evaluate(() => fs.na.s.id)); await p.locator('.bunn button', { hasText: 'Et annet sted' }).click(); await p.waitForFunction(id => fs.na.s.id !== id, sett.at(-1)); } assert.equal(new Set(sett).size, 40, 'stedene gjentas ikke');
  assert.deepEqual(feil, []); await c.close();
});
