/* Kartoppgavene under Indre og Ytre krefter: data, rettede svar, brikker med mus/trykk/tastatur og menyen. */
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
const html = fs.readFileSync(path.join(root, 'geografi.html'), 'utf8');
const oving = html.match(/exercises\.js\?v=([\w-]+)/)[1];
const data = fs.readFileSync(path.join(root, 'assets/geography/landform-exercises/exercises.js'), 'utf8').match(/practice-data\.js\?v=([\w-]+)/)[1];

(async () => {
  let browser; const feil = [];
  try {
    assert.ok(oving);
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
    const side = async (viewport, valg = {}) => {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', ...valg });
      await context.route('**/*', r => r.request().url().startsWith(base + '/') || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
      const page = await context.newPage(); page.on('pageerror', e => feil.push(e.message));
      return page;
    };
    const apne = async (page, tema, kort) => {
      page.setDefaultTimeout(8000); await page.goto('about:blank');
      await page.goto(base + '/geografi.html#' + tema + '-sporsmal');
      await page.locator(`#${tema}-sporsmal [${kort}="${tema}"]`).click();
    };
    const ga = async (page, tema, tittel, del) => {
      await page.locator(`#landform-${tema} .land-task-picker`).waitFor();
      const valg = await page.locator(`#landform-${tema} .land-task-picker option`).allTextContents();
      const i = valg.findIndex(t => t.endsWith('. ' + tittel)); assert.ok(i >= 0, 'finner ' + tittel);
      await page.locator(`#landform-${tema} .land-task-picker`).selectOption(String(i));
      await page.locator(`#landform-${tema} .land-practice-part`).nth(del).click();
      const rot = page.locator('#landform-' + tema); await inn(rot);
      return rot;
    };
    // Første gang et sted vises, leser eleven en kort introduksjon og zoomer inn selv.
    const inn = async rot => { const knapp = rot.locator('.land-practice-intro button'); if (await knapp.count()) { await knapp.click(); await knapp.waitFor({ state: 'detached' }); } };

    // 1. Dataene: alle kart finnes, og hver oppgave kan besvares.
    const page = await side({ width: 1366, height: 768 });
    await page.goto(base + '/geografi.html');
    const oversikt = await page.evaluate(async v => {
      const { practiceQuestions } = await import('/assets/geography/landform-exercises/practice-data.js?v=' + v);
      const { intro, kjent } = await import('/assets/geography/kartoppgaver/intro.js?v=k9');
      const ut = [];
      for (const [tema, liste] of [['indre', practiceQuestions.indre], ['ytre', practiceQuestions.ytre]])
        for (const q of liste) for (const [i, del] of (q.parts ?? [q]).entries()) {
          const kart = del.kart ?? (del.map || del.figure || del.reconstruction ? null : q.kart);
          ut.push({ navn: `${tema}/${q.id}/${i}`, prompt: del.prompt, flere: (q.parts?.length ?? 1) > 1, label: del.label, fasit: Boolean(del.answer || del.sjekk?.length),
            ids: kart && !kart.tegning ? (kart.ruter ?? [kart]).map(r => r.id) : [], foto: (kart?.ruter ?? []).map(r => r.foto).filter(Boolean), bilde: kart?.bilde, alt: kart && !kart.tegning ? kart.alt : 'x', intro: !kart || kart.ruter || kart.tegning || kjent.includes(kart.id) || (kart.intro ?? intro[kart.id])?.[1]?.length > 40, skyv: kart?.skyv,
            brikker: del.plasser && [del.plasser.brikker.length, del.plasser.mal.length], valg: del.choices?.length, riktig: del.choices && [del.correct].flat() });
        }
      return ut;
    }, data);
    const mappe = path.join(root, 'assets/geography/kartoppgaver');
    for (const d of oversikt) {
      assert.ok(d.prompt, d.navn + ' har spørsmål'); assert.ok(d.fasit, d.navn + ' har fasit'); assert.ok(d.alt, d.navn + ' har alternativ tekst'); assert.ok(d.intro, d.navn + ' introduserer stedet (intro.js)');
      if (d.flere) assert.ok(d.label, d.navn + ' har navn på deloppgaven');
      for (const id of d.ids) for (const e of ['webp', 'json', 'bin']) assert.ok(fs.existsSync(path.join(mappe, 'kart', id + '.' + e)), d.navn + ' mangler ' + id + '.' + e);
      for (const n of d.foto) for (const e of ['.webp', '-l.webp']) assert.ok(fs.existsSync(path.join(mappe, 'bilder', n + e)), d.navn + ' mangler bildet ' + n + e);
      if (d.bilde) assert.ok(fs.existsSync(path.join(mappe, 'utsikt', d.bilde + '.webp')), d.navn + ' mangler utsikt');
      if (d.brikker) assert.equal(d.brikker[0], d.brikker[1], d.navn + ' har like mange brikker som plasser');
      if (d.valg) assert.ok(d.riktig.every(i => i < d.valg), d.navn + ' har gyldig fasit');
    }

    for (const fil of fs.readdirSync(path.join(mappe, 'kart')).filter(f => f.endsWith('.json'))) {
      const { d = 1 } = JSON.parse(fs.readFileSync(path.join(mappe, 'kart', fil)));
      if (d > 1) for (let i = 0; i < d * d; i++) assert.ok(fs.existsSync(path.join(mappe, 'kart', fil.replace('.json', `-d${Math.floor(i / d)}${i % d}.webp`))), fil + ' mangler flis ' + i);
    }

    // Introduksjonen: kartet starter langt ute, spørsmålet venter, og kartet står stille på siden mens det zoomes inn. Bare første gang.
    for (const [viewport, valg] of [[{ width: 1120, height: 640 }, {}], [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }]]) {
      const p = await side(viewport, { reducedMotion: 'no-preference', ...valg }); await apne(p, 'ytre', 'data-land-practice');
      await p.locator('#landform-ytre .land-task-picker').waitFor();
      const r = p.locator('#landform-ytre'), nr = (await r.locator('.land-task-picker option').allTextContents()).findIndex(t => t.endsWith('. Hvor står du?'));
      await r.locator('.land-task-picker').selectOption(String(nr));
      const knapp = r.locator('.land-practice-intro button'), kart = r.locator('.kart-rute'), skala = () => kart.locator('.kart-innhold').evaluate(n => n.getBoundingClientRect().width / n.parentElement.clientWidth);
      await knapp.waitFor(); await p.waitForFunction(() => document.querySelector('#landform-ytre .kart-ramme')?.offsetWidth > 0);
      assert.ok(await skala() < .03, 'kartet starter langt ute'); assert.match(await r.locator('.land-practice-prompt').innerText(), /Zermatt ligger i Sveits/);
      for (const skjult of ['.kart-utsikt', '.land-practice-choices', '.land-primary[aria-controls]']) assert.equal(await r.locator(skjult).isVisible(), false, skjult + ' venter til eleven har zoomet inn');
      const for_ = await kart.boundingBox(); await knapp.click(); const under = [];
      while (await knapp.count()) { under.push(await skala()); await p.waitForTimeout(60); }
      assert.ok(under.filter(k => k > .03 && k < .95).length >= 2, 'innzoomingen går gradvis'); assert.ok(under.every((k, i) => !i || k >= under[i - 1] - 1e-6), 'innzoomingen går bare én vei');
      const etter = await kart.boundingBox(); for (const s of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(for_[s] - etter[s]) < 1, 'kartet flytter seg ikke på siden');
      assert.ok(Math.abs(await skala() - 1) < .01); assert.ok(await r.locator('.kart-utsikt').isVisible() && await r.locator('.land-practice-choices').isVisible()); assert.match(await r.locator('.land-practice-prompt').innerText(), /Hvor står du når/);
      await r.locator('.land-practice-part').nth(1).click(); assert.ok(await knapp.isVisible(), 'nytt sted får ny introduksjon');
      await r.locator('.land-practice-part').nth(0).click(); assert.equal(await knapp.count(), 0, 'samme sted introduseres bare én gang'); assert.ok(Math.abs(await skala() - 1) < .01);
      await p.context().close();
    }

    // 2. Klikk i kartet: riktige steder godtas, gale gir hint.
    const pek = async (tema, tittel, del, [u, v]) => {
      const rot = await ga(page, tema, tittel, del), kart = rot.locator('.kan-pekes');
      await kart.locator('img').first().evaluate(i => i.decode());
      await page.waitForTimeout(250);
      const b = await kart.boundingBox();
      await kart.click({ position: { x: b.width * u / 100, y: b.height * v / 100 } });
      await rot.locator('.land-primary[aria-controls]').click();
      return rot.locator('.land-practice-feedback').innerText();
    };
    for (const [tema, tittel, del, rett, galt] of [
      ['indre', 'Spor etter havbunnsspredning', 0, [54, 50], [35, 50]],
      ['indre', 'Vulkanøyene på Hawaii', 3, [84, 74], [30, 30]],
      ['indre', 'Plategrensa som snur ved New Zealand', 1, [61, 35], [40, 62]],
      ['ytre', 'Mølen: Isen og bølgene', 1, [49, 60], [70, 20]],
      ['ytre', 'Det gamle elveløpet ved Leira', 1, [23, 30], [80, 15]],
      ['ytre', 'Det gamle elveløpet ved Leira', 2, [57, 50], [20, 20]],
      ['ytre', 'Hvor langt sør nådde innlandsisen?', 1, [49, 74], [80, 85]],
      ['ytre', 'Da havet nådde Gardermoen', 1, [40, 75], [50, 28]],
      ['ytre', 'Da havet nådde Gardermoen', 3, [40, 45], [75, 45]],
      ['ytre', 'Da havet nådde Gardermoen', 5, [62.6, 22], [15, 58]],
      // Andre steder som er like riktige, og nesten riktige steder med egen forklaring.
      ['indre', 'Spor i terrenget ved Andes', 1, [56, 17], [95, 8]],
      ['indre', 'Spor i terrenget ved Andes', 1, [80, 75], [45, 30]],
      ['ytre', 'Det gamle elveløpet ved Leira', 1, [39, 90], [81, 68]],
      ['ytre', 'Det gamle elveløpet ved Leira', 1, [70, 97], [87, 94]],
      ['ytre', 'Det gamle elveløpet ved Leira', 2, [41, 77], [41, 50]],
      ['ytre', 'Da havet nådde Gardermoen', 5, [62.6, 25.8], [58, 20]],
    ]) {
      if (page.url().includes('#' + tema) === false) await apne(page, tema, 'data-land-practice');
      const nei = await pek(tema, tittel, del, galt); assert.ok(nei.length > 8 && nei !== 'Riktig.', `${tittel} ${del}: galt sted gir hint (${nei})`);
      const ja = await pek(tema, tittel, del, rett); assert.equal(ja, 'Riktig.', `${tittel} ${del}: riktig sted godtas (${ja})`);
    }
    // Går eleven videre og tilbake, står svaret der, og det rettes når kartet er lastet på nytt.
    for (const [sted, svar] of [[[40, 75], 'Riktig.'], [[50, 28], null]]) {
      const forst = await pek('ytre', 'Da havet nådde Gardermoen', 1, sted), r = page.locator('#landform-ytre');
      await r.getByRole('button', { name: 'Neste spørsmål' }).click(); await r.getByRole('button', { name: 'Forrige' }).click();
      await page.waitForFunction(t => document.querySelector('#landform-ytre .land-practice-feedback')?.textContent === t, svar ?? forst, { timeout: 8000 });
      assert.equal(await r.locator('.land-practice-answer').isVisible(), Boolean(svar), 'fasiten står som eleven forlot den');
    }
    { // Et dobbeltklikk på «Sjekk svar» åpner fasiten uten å lukke den igjen.
      await pek('ytre', 'Da havet nådde Gardermoen', 3, [40, 45]); const hoved = page.locator('#landform-ytre .land-primary[aria-controls]'); await page.waitForTimeout(600); await hoved.click(); assert.equal(await hoved.getAttribute('aria-expanded'), 'false');
      await page.waitForTimeout(600); await hoved.dblclick(); assert.equal(await hoved.getAttribute('aria-expanded'), 'true');
    }
    await apne(page, 'indre', 'data-land-practice'); assert.match(await pek('indre', 'Plategrensa som snur ved New Zealand', 1, [58.5, 37.9]), /^Riktig\. Her ligger Taranaki/); await apne(page, 'ytre', 'data-land-practice');

    // 3. Brikker: dra med mus, trykk og tastatur.
    let rot = await ga(page, 'ytre', 'Besseggen i Jotunheimen', 2);
    const mal = i => rot.locator('.svar-mal').nth(i), brikke = t => rot.locator('.svar-brikker .svar-brikke', { hasText: t });
    const a = await brikke('Tind').boundingBox(), m = await mal(0).boundingBox();
    await page.mouse.move(a.x + 9, a.y + 9); await page.mouse.down(); await page.mouse.move(a.x + 60, a.y - 20, { steps: 4 }); await page.mouse.move(m.x + m.width / 2, m.y + m.height / 2, { steps: 6 }); await page.mouse.up();
    assert.match(await mal(0).innerText(), /Tind/, 'brikken følger musa til punktet');
    await brikke('Egg').click(); await mal(1).click();
    assert.match(await mal(1).innerText(), /Egg/, 'trykk på brikke og punkt');
    await brikke('Hengende dal').focus(); await page.keyboard.press('Enter'); await mal(3).focus(); await page.keyboard.press('Enter');
    assert.match(await mal(3).innerText(), /Hengende dal/, 'tastatur');
    await brikke('Botn').click(); await mal(2).click();
    await rot.locator('.land-primary[aria-controls]').click();
    assert.equal(await rot.locator('.svar-mal.riktig').count(), 2); assert.equal(await rot.locator('.svar-mal.feil').count(), 2);
    assert.equal(await rot.locator('.land-practice-answer').isVisible(), false, 'fasiten vises ikke ved feil');
    await rot.locator('.land-practice-actions button', { hasText: 'Vis fasit' }).click();
    assert.equal(await rot.locator('.svar-mal.riktig').count(), 4); assert.ok(await rot.locator('.land-practice-answer').isVisible());

    // Bilder: hele bildet tar imot brikken, og bildet kan åpnes stort sammen med kartet.
    rot = await ga(page, 'ytre', 'Hvem har formet landskapet?', 0);
    for (const [i, t] of ['Vind', 'Vann som løser opp kalkstein', 'Bre som graver', 'Elv på flatt land', 'Flom ut fra en trang kløft', 'Bre som legger igjen stein og grus'].entries()) {
      await rot.locator('.svar-brikker .svar-brikke').filter({ hasText: new RegExp('^' + t + '$') }).click();
      const b = await rot.locator('.kart-rute').nth(i).boundingBox(); await page.mouse.click(b.x + b.width * .4, b.y + b.height * .6);
    }
    await rot.locator('.land-primary[aria-controls]').click();
    assert.equal(await rot.locator('.land-practice-feedback').innerText(), 'Riktig.');
    assert.equal(await rot.locator('.kart-bildetekst:visible').count(), 6, 'bildene får forklaring sammen med fasiten');
    await rot.locator('.kart-stort').first().click();
    const stor = page.locator('dialog.stor-dialog'); await stor.waitFor();
    const midt = await stor.boundingBox(); assert.ok(Math.abs(midt.x + midt.width / 2 - 683) < 12, 'det store bildet står midt på');
    await stor.locator('.stor-faner button', { hasText: 'Kart' }).click(); await stor.locator('.kart-rute').waitFor();
    await page.keyboard.press('Escape'); await stor.waitFor({ state: 'detached', timeout: 3000 });

    // «Vis hvor i verden» fram og tilbake, og skarpere fliser når eleven zoomer inn.
    rot = await ga(page, 'ytre', 'Besseggen i Jotunheimen', 2);
    await rot.locator('.kart-verden').click(); await rot.locator('.kart-ramme').waitFor();
    await rot.locator('.kart-verden').click(); await rot.locator('.kart-ramme').waitFor({ state: 'hidden' });
    for (let i = 0; i < 4; i++) await rot.getByRole('button', { name: 'Zoom inn' }).click();
    assert.ok(await rot.locator('.kart-overlegg img[src*="hurrungane-d"]').count(), 'detaljfliser lastes');

    // Tegninger: svaret vises i figuren først når fasiten er framme.
    rot = await ga(page, 'ytre', 'Da havet nådde Gardermoen', 4);
    assert.equal(await rot.locator('.tegning .fasit').first().isVisible(), false, 'tegningen røper ikke svaret');
    await rot.locator('.land-practice-choices label', { hasText: 'synker ned' }).click(); await rot.locator('.land-primary[aria-controls]').click();
    assert.ok(await rot.locator('.tegning .fasit').first().isVisible());

    // 4. Havnivå og platebevegelse.
    rot = await ga(page, 'ytre', 'Da havet nådde Gardermoen', 0);
    await rot.locator('.kart-glider input').fill('205');
    await rot.locator('.kart-glider output', { hasText: '205 m' }).waitFor({ timeout: 3000 });
    await apne(page, 'indre', 'data-land-practice');
    rot = await ga(page, 'indre', 'Arabia løsner fra Afrika', 0);
    const for_ = await rot.locator('.kart-brikke').evaluate(n => getComputedStyle(n).transform);
    await rot.locator('.kart-glider input').fill('100'); await page.waitForTimeout(200);
    assert.notEqual(await rot.locator('.kart-brikke').evaluate(n => getComputedStyle(n).transform), for_, 'Arabia flytter seg');

    // Trykk på et kart i et galleri viser profilen der uten å endre svaret, også med berøring.
    for (const [viewport, valg] of [[{ width: 1366, height: 768 }, {}], [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }]]) {
      const p = await side(viewport, valg);
      for (const [tema, tittel, del, navn] of [['indre', 'To vulkanprofiler', 1, 'BCDA'], ['indre', 'Fire snitt gjennom jordskorpa', 1, ['Linje 4', 'Linje 1']], ['ytre', 'Tre daler sett fra enden', 3, 'BCA']]) {
        await apne(p, tema, 'data-land-practice');
        const r = await ga(p, tema, tittel, del), kart = r.locator('.kart-rute'), strek = r.locator('.kart-strip polyline').first();
        await strek.waitFor({ state: 'attached' });
        let forrige = await strek.getAttribute('points');
        for (const n of navn) {
          const rute = kart.filter({ has: p.locator('.kart-navn', { hasText: n }) }), b = await rute.boundingBox(), position = { x: b.width * .8, y: b.height * .75 };
          await (valg.hasTouch ? rute.tap({ position }) : rute.click({ position }));
          await p.waitForFunction(([q, f]) => document.querySelector(q)?.getAttribute('points') !== f, ['#landform-' + tema + ' .kart-strip polyline', forrige], { timeout: 3000 });
          forrige = await strek.getAttribute('points');
          assert.equal(await r.locator('.kart-navn[aria-pressed="true"]').innerText(), n, `${tittel}: profilen følger trykket`);
          assert.equal(await r.locator('.kart-strip text', { hasText: n }).count(), 1, `${tittel}: profilen har navn`);
        }
        assert.equal(await r.locator('.land-practice-choices input:checked').count(), 0, `${tittel}: trykk i kartet velger ikke svar`);
      }
      await p.context().close();
    }

    // Zoome ut: større kart legges rundt, svar og merker blir stående, og et trykk på ramma går tilbake.
    for (const [viewport, valg] of [[{ width: 1366, height: 768 }, {}], [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }]]) {
      const p = await side(viewport, valg); await apne(p, 'ytre', 'data-land-practice');
      const r = await ga(p, 'ytre', 'Da havet nådde Gardermoen', 1), kart = r.locator('.kart-rute'), ut = r.getByRole('button', { name: 'Zoom ut' });
      const skala = () => kart.locator('.kart-innhold').evaluate(n => n.getBoundingClientRect().width / n.parentElement.clientWidth);
      if (valg.hasTouch) { // knip
        await kart.evaluate(n => n.scrollIntoView({ block: 'center' }));
        const b = await kart.boundingBox(), cdp = await p.context().newCDPSession(p), x = b.x + b.width / 2, y = b.y + b.height / 2;
        const finger = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }] });
        await finger('touchStart', 120); for (let d = 110; d >= 30; d -= 10) await finger('touchMove', d); await finger('touchEnd');
        const k = await skala(); assert.ok(k < .4 && k > .15, 'knip zoomer ut (' + k + ')');
      }
      for (let i = 0; i < 12 && await ut.isEnabled(); i++) { const for_ = await skala(); await ut.click(); await p.waitForFunction(([q, f]) => { const n = document.querySelector(q); return n.getBoundingClientRect().width / n.parentElement.clientWidth < f * .99; }, ['#landform-ytre .kart-innhold', for_]); await p.waitForTimeout(500); }
      assert.ok(await skala() < .02, 'Gardermoen kan zoomes ut til Europa');
      assert.ok(await r.locator('.kart-sted:visible', { hasText: 'Danmark' }).count(), 'navn vises langt ute');
      const kantAv = await kart.evaluate(n => { const a = n.getBoundingClientRect(); return [...n.querySelectorAll('.kart-omland img:not([hidden])')].some(i => { const b = i.getBoundingClientRect(); return b.left <= a.left + 1 && b.top <= a.top + 1 && b.right >= a.right - 1 && b.bottom >= a.bottom - 1; }); });
      assert.ok(kantAv, 'omlandet dekker hele ruta');
      assert.equal(await r.locator('.kart-merke').count(), 0, 'zoomknappene setter ikke merke');
      const m = await r.locator('.kart-ramme').boundingBox(); await (valg.hasTouch ? p.touchscreen.tap(m.x + m.width / 2, m.y + m.height / 2) : p.mouse.click(m.x + m.width / 2, m.y + m.height / 2));
      await p.waitForFunction(q => !document.querySelector(q).style.transform, '#landform-ytre .kart-innhold', { timeout: 4000 }); assert.ok(Math.abs(await skala() - 1) < .01, 'trykk på ramma går tilbake'); assert.equal(await r.locator('.kart-merke').count(), 0);
      await p.context().close();
    }

    // Brøk: feil teller gir hint, riktig teller viser omregningen og farten.
    await apne(page, 'indre', 'data-land-practice');
    rot = await ga(page, 'indre', 'Arabia løsner fra Afrika', 1);
    const brok = async v => { await rot.locator('.svar-regn input').fill(v); await rot.locator('.land-primary[aria-controls]').click(); return (await rot.locator('.svar-regn').innerText()).replace(/\s+/g, ' '); };
    assert.match(await brok('25'), /\? cm per år/); assert.match(await rot.locator('.land-practice-feedback').innerText(), /kyst til kyst/);
    assert.match(await brok('250'), /25 000 000 cm.*25 000 000 år.*1,0 cm per år/);

    // 5. «Fagsamtale med kart» åpner med temaet eleven kom fra, og menyen får plass på mobil.
    for (const [viewport, valg] of [[{ width: 1366, height: 768 }, {}], [{ width: 390, height: 844 }, { hasTouch: true, isMobile: true }]]) {
      const p = await side(viewport, valg);
      for (const tema of ['indre', 'ytre']) {
        await p.goto(base + '/geografi.html#' + tema + '-sporsmal'); const kort = p.locator(`[data-fagsamtale="${tema}"]`); await kort.waitFor();
        assert.match(await kort.getAttribute('href'), new RegExp(`geografi/fagsamtale\\.html\\?tema=${tema}$`));
        for (const b of await p.locator(`#${tema}-sporsmal .test-meny img`).all()) { await b.scrollIntoViewIfNeeded(); await b.evaluate(e => e.decode()); }
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ingen sideveis rulling');
      }
      await p.context().close();
    }
    assert.deepEqual(feil, []);
    console.log(`Kartoppgaver: ${oversikt.length} spørsmål kontrollert, svar, brikker, glidere og meny virker.`);
  } finally { await browser?.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
