// Nettleser, server og felles hjelpere for testene av oppgavene med egne figurer.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const rot = path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp' };
// Skjermene oppgavene skal virke på: liten PC med menyen åpen, vanlig PC med menyen lukket, og telefon.
const SKJERMER = [{ navn: 'PC med meny', width: 1066, height: 651, apen: true }, { navn: 'PC uten meny', width: 1350, height: 600 }, { navn: 'telefon', width: 402, height: 780, mobil: true }];

exports.SKJERMER = SKJERMER;
exports.start = async () => {
  const server = http.createServer((req, res) => {
    try {
      const fil = path.resolve(rot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (!fil.startsWith(rot + path.sep)) return res.writeHead(403).end();
      res.setHeader('Content-Type', mime[path.extname(fil)] || 'application/octet-stream'); res.end(fs.readFileSync(fil));
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
  const sidefeil = []; let side = null;

  /* Åpner en oppgave og gir hjelpere for den:
     o.page, o.rot (Locator for hele oppgaven), o.fig((figur, arg) => …, arg): kjører i siden og gir svaret
     await o.del(i)            åpner deloppgave i (fra 0), leser innledningen og zoomer inn
     await o.velg('tekst' …)   krysser av alternativene
     await o.klikk([u, v])     klikker i figuren, i prosent av bredden og høyden
     await o.dra([u, v], [u, v])   drar i figuren
     await o.plasser('brikke', nr) legger en brikke på plass nr
     await o.knapp('tekst')    trykker på en knapp
     await o.sjekk(/Riktig/)   trykker «Sjekk svar» og kontrollerer meldingen
     await o.fasit()           åpner fasiten og gir teksten                                          */
  const apne = async ({ tema, tittel }, { width = 1350, height = 600, mobil = false, apen = false, rolig = true, dark = false } = {}) => {
    await side?.context().close();
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: rolig ? 'reduce' : 'no-preference', ...(mobil && { hasTouch: true, isMobile: true }) });
    await context.route('**/*', r => r.request().url().startsWith(base + '/') || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
    const page = side = await context.newPage(); page.setDefaultTimeout(9000); page.on('pageerror', e => sidefeil.push(tittel + ': ' + e.message));
    page.on('response', r => { if (r.status() === 404 && /indreoppgaver|ytreoppgaver|kartoppgaver/.test(r.url())) sidefeil.push('mangler ' + r.url()); });
    if (dark) await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto(base + '/geografi.html#' + tema + '-sporsmal');
    if (dark) await page.evaluate(() => document.body.classList.add('dark-mode'));
    if (!apen && !mobil) await page.evaluate(() => [...document.querySelectorAll('button')].find(n => /skjul.*meny|lukk.*meny|sidemeny/i.test(n.getAttribute('aria-label') || ''))?.click());
    await page.locator(`#${tema}-sporsmal [data-land-practice="${tema}"]`).click();
    const r = page.locator('#landform-' + tema), velger = r.locator('.land-task-picker'); await velger.waitFor();
    const nr = (await velger.locator('option').allTextContents()).findIndex(x => x.endsWith('. ' + tittel)); assert.ok(nr >= 0, 'fant ikke oppgaven ' + tittel); await velger.selectOption(String(nr));
    const flate = () => r.locator('.land-practice-media .kart-rute, .land-practice-media .graf-felt').first();
    const o = {
      page, rot: r, flate,
      antall: async () => Math.max(1, await r.locator('.land-practice-part').count()),
      del: async (i, { inn = true } = {}) => { const k = r.locator('.land-practice-part'); if (await k.count()) await k.nth(i).click(); if (inn) { const b = r.locator('.land-practice-intro button'); if (await b.count()) { await b.click(); await b.waitFor({ state: 'detached', timeout: 15000 }); } } },
      velg: async (...tekster) => { for (const x of tekster) await r.locator('.land-practice-choices label').filter({ hasText: x }).first().click(); },
      klikk: async ([u, v]) => { const b = await flate().boundingBox(); await page.mouse.click(b.x + b.width * u / 100, b.y + b.height * v / 100); },
      dra: async ([a, b], [c, d]) => { const q = await flate().boundingBox(), x = u => q.x + q.width * u / 100, y = v => q.y + q.height * v / 100; await page.mouse.move(x(a), y(b)); await page.mouse.down(); await page.mouse.move(x((a + c) / 2), y((b + d) / 2), { steps: 4 }); await page.mouse.move(x(c), y(d), { steps: 4 }); await page.mouse.up(); },
      plasser: async (brikke, nr) => { await r.locator('.svar-brikker button').filter({ hasText: brikke }).first().click(); await r.locator(`[data-mal="${nr}"]`).first().click(); },
      knapp: async tekst => r.getByRole('button', { name: tekst, exact: typeof tekst === 'string' }).first().click(),
      melding: async () => (await r.locator('.land-practice-actions').last().innerText()).replace(/\s+/g, ' '),
      sjekk: async moenster => { await r.getByRole('button', { name: 'Sjekk svar', exact: true }).click(); const m = await o.melding(); if (moenster) assert.match(m, moenster); return m; },
      fasit: async () => { const b = r.getByRole('button', { name: 'Vis fasit', exact: true }); if (await b.count() && await b.first().isVisible()) await b.first().click(); const boks = r.locator('.land-practice-answer:visible, .land-practice-solution:visible'); return (await boks.count()) ? (await boks.first().innerText()).replace(/\s+/g, ' ') : ''; },
      fig: (fn, arg) => r.evaluate((n, [kode, arg]) => { const f = [...n.querySelectorAll('.land-practice-media *')].find(x => x.figur)?.figur; if (!f) throw new Error('Figuren mangler (sett this.surface.figur = this)'); return (0, eval)('(' + kode + ')')(f, arg); }, [fn.toString(), arg]),
      ro: async (ms = 120) => page.waitForTimeout(ms),
    };
    return o;
  };

  // Plassen: figuren og svaret synes samtidig på PC, ingenting stikker ut til siden, og knappene er store nok å trykke på.
  const plass = async oppgave => {
    for (const s of SKJERMER) {
      const o = await apne(oppgave, s), n = await o.antall();
      for (let i = 0; i < n; i++) {
        const hvor = `${s.navn}, deloppgave ${'abcdefghij'[i]}`;
        const maal = () => o.rot.evaluate((r, mobil) => {
          const b = n => n.getBoundingClientRect(), synlig = n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden', ut = [];
          const ramme = b(r.closest('.land-practice-panel') ?? r), fig = r.querySelector('.land-practice-media .kart-rute, .land-practice-media .graf'), hoyde = innerHeight;
          if (document.documentElement.scrollWidth > innerWidth + 1) ut.push('siden kan rulles sidelengs');
          for (const n of r.querySelectorAll('.land-practice-work *, .land-practice-heading *')) if (synlig(n) && b(n).right > ramme.right + 1) { ut.push('stikker ut: ' + (n.className || n.tagName) + ' ' + n.textContent.trim().slice(0, 40)); break; }
          if (fig && b(fig).width < (mobil ? 300 : 400)) ut.push('figuren er bare ' + Math.round(b(fig).width) + ' px bred');
          for (const n of r.querySelectorAll('.land-practice-work button, .figur-rad button, .land-practice-choices label')) if (synlig(n) && b(n).height < 30) ut.push('for lav knapp: ' + n.textContent.trim().slice(0, 30) + ' ' + Math.round(b(n).height) + ' px');
          const bunn = Math.max(...[...r.querySelectorAll('.land-practice-work, .land-practice-media')].filter(synlig).map(n => b(n).bottom));
          return { ut, bunn: Math.round(bunn + scrollY), hoyde };
        }, Boolean(s.mobil));
        await o.del(i, { inn: false }); let m = await maal(); assert.deepEqual(m.ut, [], hvor + ' (innledning)');
        await o.del(i); await o.ro(60); m = await maal(); assert.deepEqual(m.ut, [], hvor);
        if (!s.mobil) assert.ok(m.bunn <= m.hoyde + 1, `${hvor}: oppgaven er ${m.bunn - m.hoyde} px høyere enn skjermen`);
        // Med fasiten åpen kan oppgaven bli høyere, men den skal fortsatt ikke stikke ut til siden.
        if (await o.rot.getByRole('button', { name: 'Vis fasit', exact: true }).first().isVisible().catch(() => false)) { await o.fasit(); await o.ro(60); m = await maal(); assert.deepEqual(m.ut, [], hvor + ' (fasit)'); if (!s.mobil && m.bunn > m.hoyde * 1.2) throw new Error(`${hvor}: med fasiten er oppgaven ${m.bunn - m.hoyde} px høyere enn skjermen`); }
      }
    }
  };
  return {
    assert, apne, plass, SKJERMER,
    rene: () => { const f = sidefeil.splice(0); assert.deepEqual(f, [], 'feil på siden'); },
    nyttFeilbilde: async navn => { if (process.env.BILDER && side && !side.isClosed()) await side.screenshot({ path: path.join(process.env.BILDER, navn + '.png') }).catch(() => {}); },
    slutt: async () => { await browser.close(); server.close(); },
  };
};
