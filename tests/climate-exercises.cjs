/* Oppgavene under Vær og klima: data, dekning av fagstoffet, og at riktig svar godtas i alle deloppgavene.
   SKUDD=<mappe> lagrer et bilde av hver besvarte deloppgave. DEL=1/3 kjører en tredel. BARE=steder prøver bare klikkene andre steder i verden. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  try {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream'); res.end(fs.readFileSync(file));
  } catch { res.writeHead(404).end(); }
});
const V = fs.readFileSync(path.join(root, 'assets/geography/landform-exercises/exercises.js'), 'utf8').match(/klimaoppgaver\/oppgaver\.js\?v=([\w-]+)/)[1];
const [delNr, delAv] = (process.env.DEL ?? '1/1').split('/').map(Number), skudd = process.env.SKUDD;
const html = fs.readFileSync(path.join(root, 'geografi.html'), 'utf8');

// Begreper som skrives på en annen måte i oppgavene enn i begrepslista.
const former = { 'atmosfæren': ['atmosfær', 'lufta'], 'corioliseffekten': ['corioliseffekt'], 'golfstrømmen': ['golfstrøm'], 'høstjevndøgn': ['jevndøgn'], 'vårjevndøgn': ['jevndøgn'], 'nordatlantiske strøm': ['nordatlantiske strøm'], 'drivhuseffekten': ['drivhuseffekt'], 'passatene': ['passat'], 'vestavinder': ['vestavind'], 'polarfronten': ['polarfront'], 'milanković-sykluser': ['milanković'], 'karbonets kretsløp': ['karbonets kretsløp'], 'orkan, syklon, tyfon': ['tyfon'], 'vannets kretsløp': ['vannets kretsløp'], 'tropisk sone': ['tropisk'], 'temperert klima': ['temperert'], 'klimasoner': ['klimasone'], 'kortbølget stråling': ['kortbølget'], 'langbølget stråling': ['langbølget'], 'kondensasjon': ['kondensasjon', 'kondenserer'], 'fossile brensler': ['fossile'], 'orografisk nedbør': ['orografisk'], 'konvektiv nedbør': ['konvektiv'] };

// Klikkoppgaver som leses av de samme tallene som kartet viser: alle riktige steder skal godtas, og resten skal få et svar som hjelper.
const STEDER = {
  'albedo/2': ['k-verden', [[12, 23], [46, 22], [8, 14], [28, 26]], [[135, -25, /ganske lyst/], [82, 39, /ganske lyst/], [-40, 72, /hele året/], [40, 60, /når det ligger snø/]]],
  'vindbeltene/1': ['k-nordatlanteren', [[-40, 45], [-25, 52], [-62, 43], [-12, 49]], [[-40, 20, /passaten/], [-30, 35.5, /nesten ingen vind/], [5, 47, /ut på havet/]]],
  'regnbeltet/2': ['k-verden', [[12, 24], [48, 22], [135, -28], [-70, -23], [15, -24], [84, 39], [104, 42], [59, 40], [-115, 32], [-40, 77.5]], [[-62, -5, /mm i/], [10, 50, /mm i/], [-30, 0, /hav/]]],
  'monsunen/3': ['k-india', [[74.2, 15], [91.7, 25.3], [85.3, 27.5], [88.3, 27], [93.5, 20], [98.2, 14]], [[79, 21, /mm i juli/], [72, 27, /mm i juli/], [89, 15, /ute på havet/]]],
  'klimasoner/1': ['k-verden', [[-60, -5], [20, 5], [110, 0], [-3, 20], [47, -19], [-79, 22], [50, 18], [133, -15], [-100, 18]], [[-30, 0, /hav/], [-5, 33, /kjøligere/], [15, 60, /hele året/]]],
  'oppvarmingen/0': ['k-verden', [[55, 77.3], [40, 77], [22, 77.4], [70, 77]], [[10, 60, /grader varmere/], [-60, -10, /grader varmere/]]],
};

(async () => {
  let browser; const feil = [];
  try {
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
    const side = async (viewport, valg = {}) => {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...valg });
      await context.route('**/*', r => r.request().url().startsWith(base + '/') || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
      const page = await context.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', e => feil.push(e.message));
      page.on('response', r => { if (r.status() >= 400 && /klimaoppgaver|kartoppgaver|landform-exercises/.test(r.url())) feil.push(r.status() + ' ' + r.url()); });
      return page;
    };
    const apne = async (page, kort) => { await page.goto('about:blank'); await page.goto(base + '/geografi.html#klima-sporsmal'); await page.locator(`#klima-sporsmal [${kort}="klima"]`).click(); };
    const inn = async rot => { const knapp = rot.locator('.land-practice-intro button'); if (await knapp.count()) { await knapp.click(); await knapp.waitFor({ state: 'detached' }); } };

    // 1. Data: filer finnes, fasiten er gyldig, og alle begrepene i lista er brukt.
    const page = await side({ width: 1120, height: 640 }); await page.goto(base + '/geografi.html');
    const alt = await page.evaluate(async v => {
      const { oppgaver } = await import(`/assets/geography/klimaoppgaver/oppgaver.js?v=${v}`);
      const kopi = o => JSON.parse(JSON.stringify(o, (k, w) => typeof w === 'function' || k === 'data' || k === 'grafer' ? undefined : w));
      const plukk = (liste, type) => liste.map(q => ({ id: q.id, title: q.title, type, deler: q.parts.map(d => { const k = d.kart ?? q.kart, x = k?.grafer?.[0]?.x; return { ...kopi(d), kart: k && kopi(k), graf: x && [x.min, x.maks] }; }) }));
      return { oppgaver: plukk(oppgaver, 'oppgave') };
    }, V);
    const { oppgaver } = alt, finnes = (...p) => fs.existsSync(path.join(root, 'assets/geography', ...p));
    assert.ok(oppgaver.length >= 30, 'minst 30 oppgaver');
    assert.equal(new Set(oppgaver.map(q => q.id)).size, oppgaver.length, 'unike id-er');
    for (const q of oppgaver) for (const [i, d] of q.deler.entries()) {
      const navn = q.id + '/' + i, k = d.kart;
      assert.ok(d.prompt && d.label, navn + ' har spørsmål og navn'); assert.ok(d.answer || d.sjekk?.length >= 2, navn + ' har fasit');
      assert.ok(d.prompt.length < 330, navn + ' har kort oppgavetekst'); assert.ok((d.answer ?? '').length < 330, navn + ' har kort forklaring');
      if (k) {
        assert.ok(k.alt || k.ruter, navn + ' har alternativ tekst');
        for (const id of (k.ruter ?? [k]).map(r => r.id).filter(Boolean)) for (const e of ['webp', 'json', 'bin']) assert.ok(finnes('kartoppgaver/kart', id + '.' + e), navn + ' mangler ' + id);
        for (const vaer of [k.vaer, ...(k.lag ?? []).map(l => l.vaer)].filter(Boolean)) for (const e of ['json', 'bin']) assert.ok(finnes('klimaoppgaver/data', vaer.navn + '.' + e), navn + ' mangler værfeltet ' + vaer.navn);
        if (k.intro) assert.ok(k.intro[1].length > 60 && k.intro[1].length < 260, navn + ' har en kort introduksjon av stedet');
      }
      if (d.choices) { const rett = [d.correct].flat(); assert.ok(rett.length && rett.every(c => c < d.choices.length), navn + ' har gyldig fasit'); assert.equal(new Set(d.choices).size, d.choices.length, navn + ' har ulike svar'); }
      if (d.plasser) assert.equal(d.plasser.brikker.length, d.plasser.mal.length, navn + ' har like mange brikker som plasser');
      if (q.type === 'oppgave') assert.ok(d.choices || d.plasser || d.pek || d.matching || d.still || d.sjekk, navn + ' kan besvares');
    }
    for (const id of ['k-perth', 'k-hawaii', 'k-florida', 'k-bengal', 'k-lytton', 'k-rondonia', 'k-batagaika', 'sornorge']) assert.ok(oppgaver.some(q => q.deler.some(d => d.kart?.id === id && d.kart.intro)), id + ' blir introdusert');
    const tekst = (JSON.stringify(alt) + ['vaer', 'klima', 'endring', 'drift', 'finn'].map(f => fs.readFileSync(path.join(root, 'assets/geography/fagsamtale/klima', f + '.js'), 'utf8')).join(' ')).toLowerCase(), liste = [...html.match(/id="klima-begreper"[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>([^<]+)<\/td>/g)].map(m => m[1].toLowerCase());
    assert.ok(liste.length > 70); const mangler = liste.filter(b => !(former[b] ?? [b]).some(f => tekst.includes(f))); assert.deepEqual(mangler, [], 'alle begrepene i lista er med');

    // 2. Riktig svar godtas i alle deloppgavene, og alt nødvendig er synlig på en vanlig bærbar skjerm.
    const valgte = oppgaver.map((q, i) => [q, i]).filter(([, i]) => process.env.BARE !== 'steder' && i % delAv === delNr - 1), arbeidere = 3; let antall = 0; const lave = [];
    const pekSted = async (p, rot, id, [lo, la]) => {
      const pos = await p.evaluate(async ([id, lo, la]) => (await import('/assets/geography/kartoppgaver/utsnitt.js')).p(id, lo, la), [id, lo, la]), b = await rot.locator('.kan-pekes').first().boundingBox();
      await p.mouse.click(b.x + b.width * pos[0] / 100, b.y + b.height * pos[1] / 100);
    };
    const svar = async (p, rot, d, navn) => {
      if (d.choices) for (const c of [d.correct].flat()) await rot.locator(`.land-practice-choices input[value="${c}"]`).check();
      if (d.plasser || d.matching) {
        const brikker = d.plasser?.brikker ?? d.matching.options, fasit = d.matching?.correct ?? brikker.map((_, i) => i);
        for (const [i, b] of fasit.entries()) { await rot.locator('.svar-brikker .svar-brikke').filter({ hasText: new RegExp('^\\s*' + brikker[b].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '\\s*$') }).click(); await rot.locator(`button[data-mal="${i}"]`).first().click(); }
      }
      if (d.still) { const v = d.still.fasit; await rot.locator('.kart-glider input').evaluate((n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, v); }
      if (d.pek && navn in STEDER) await pekSted(p, rot, STEDER[navn][0], STEDER[navn][1][0]);
      else if (d.pek) {
        const m = [d.pek.mal].flat()[0], midt = l => l.reduce((s, q) => [s[0] + q[0] / l.length, s[1] + q[1] / l.length], [0, 0]);
        const pos = m.x ? [((m.x[0] + m.x[1]) / 2 - d.graf[0]) / (d.graf[1] - d.graf[0]) * 100, 60] : m.punkt ?? m.sirkel ?? (m.flate ? midt(m.flate) : m.linje[Math.floor((m.linje.length - 1) / 2)].map((v, i) => (v + m.linje[Math.ceil((m.linje.length - 1) / 2)][i]) / 2));
        const flate = rot.locator(m.x ? '.graf-lag' : '.kan-pekes').nth(m.r ?? 0), b = await flate.boundingBox(); await p.mouse.click(b.x + b.width * pos[0] / 100, b.y + b.height * pos[1] / 100);
      }
      if (d.sjekk) { await rot.locator('.land-primary[aria-controls]').click(); await rot.locator('.svar-sjekk').waitFor(); return; }
      await rot.locator('.land-primary[aria-controls]').click();
    };
    await Promise.all(Array.from({ length: arbeidere }, async (_, a) => {
      const p = await side({ width: 1120, height: 640 }); await apne(p, 'data-land-practice'); const rot = p.locator('#landform-klima');
      for (const [q, i] of valgte.filter((_, k) => k % arbeidere === a)) {
        await rot.locator('.land-task-picker').selectOption(String(i));
        for (const [n, d] of q.deler.entries()) {
          const navn = q.id + '/' + n; if (q.deler.length > 1) await rot.locator('.land-practice-part').nth(n).click();
          await inn(rot); await p.waitForTimeout(skudd ? 500 : 120);
          const for_ = await p.evaluate(() => ({ bredde: document.documentElement.scrollWidth - innerWidth, bunn: Math.round(Math.max(...[...document.querySelectorAll('#landform-klima .land-practice-layout > *')].map(e => e.getBoundingClientRect().bottom))) }));
          assert.ok(for_.bredde <= 0, navn + ' ruller sideveis'); if (for_.bunn > 640) lave.push(navn + ' ' + for_.bunn);
          try { await svar(p, rot, d, navn); } catch (e) { throw new Error(navn + ': ' + e.message); }
          if (!d.sjekk) assert.equal(await rot.locator('.land-practice-feedback').innerText(), 'Riktig.', navn + ' godtar riktig svar');
          assert.ok(await rot.locator('.land-practice-answer').isVisible(), navn + ' viser forklaringen'); antall++;
          assert.equal(await rot.locator('.kart-feil:visible').count(), 0, navn + ' laster figuren');
          if (skudd) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(skudd, String(i + 1).padStart(2, '0') + 'abcdefg'[n] + '.png') }); }
        }
      }
      await p.context().close();
    }));
    assert.deepEqual(lave, [], 'spørsmål, figur og knapper får plass i 640 px høyde');

    // 3. Klikk andre steder i verden: alt som er riktig godtas, og feil sted får et svar som hjelper.
    if (delNr === delAv) {
      await apne(page, 'data-land-practice'); const rot = page.locator('#landform-klima'), sjekk = rot.locator('.land-primary[aria-controls]'), melding = rot.locator('.land-practice-feedback');
      for (const [navn, [id, rett, galt]] of Object.entries(STEDER)) {
        const [q, n] = navn.split('/'); await rot.locator('.land-task-picker').selectOption(String(oppgaver.findIndex(o => o.id === q))); await rot.locator('.land-practice-part').nth(Number(n)).click(); await inn(rot); await page.waitForTimeout(700);
        for (const s of rett) { await pekSted(page, rot, id, s); await sjekk.click().catch(e => { throw new Error(`${navn} ${s}: ${e.message.split('\n')[0]}`); }); assert.match(await melding.innerText(), /^Riktig\./, `${navn} godtar ${s}`); }
        for (const [lo, la, hva] of galt) { await pekSted(page, rot, id, [lo, la]); await sjekk.click(); const t = await melding.innerText(); assert.ok(!t.startsWith('Riktig.') && hva.test(t), `${navn} ved ${lo}, ${la}: ${t}`); }
      }
    }

    // 4. Galt svar gir hint, tidslinja spiller av, og menyen er lik den for indre og ytre krefter.
    if (delNr === 1) {
      await apne(page, 'data-land-practice'); const rot = page.locator('#landform-klima'), nr = oppgaver.findIndex(q => q.id === 'co2-kurven'); await rot.locator('.land-task-picker').selectOption(String(nr)); await rot.locator('.land-practice-part').nth(1).click();
      const g = await rot.locator('.graf-lag').boundingBox(); await page.mouse.click(g.x + g.width * .2, g.y + g.height * .5); await rot.locator('.land-primary[aria-controls]').click();
      assert.match(await rot.locator('.land-practice-feedback').innerText(), /Finn 400/); assert.equal(await rot.locator('.land-practice-answer').isVisible(), false);
      await rot.locator('.land-task-picker').selectOption(String(oppgaver.findIndex(q => q.id === 'hans'))); await rot.locator('.land-practice-part').first().click(); await inn(rot);
      const tid = rot.locator('.kart-glider input'), forst = Number(await tid.inputValue()); await rot.locator('.kart-glider button').click(); await page.waitForTimeout(900); assert.ok(Number(await tid.inputValue()) > forst, 'værkartet spiller av');
      await page.goto('about:blank'); await page.goto(base + '/geografi.html#klima-sporsmal'); await page.locator('#klima-sporsmal button', { hasText: 'Er du klar' }).click(); assert.ok(await page.locator('[data-geo-readiness="klima"] input').count() >= 20, 'sjekklista er fylt');
      const meny = await page.evaluate(() => ['indre', 'ytre', 'klima'].map(t => [...document.querySelectorAll(`#${t}-sporsmal .test-mode-card strong`)].map(e => e.textContent))); assert.deepEqual(meny[2], meny[0]); assert.deepEqual(meny[1], meny[0]); assert.match(await page.locator('[data-fagsamtale="klima"]').getAttribute('href'), /geografi\/fagsamtale-klima\.html$/);
    }
    assert.deepEqual([...new Set(feil)], []);
    console.log(`Vær og klima: ${antall} deloppgaver besvart riktig, ${liste.length} begreper dekket.`);
  } finally { await browser?.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
