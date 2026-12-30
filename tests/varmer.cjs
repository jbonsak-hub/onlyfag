// Hva varmer verden?: data, alle steg, gjetting med tastatur og dra, «Sett sammen», mobil og mørkt tema.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path'), http = require('http');
const rot = path.join(__dirname, '..'), typer = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const tjener = http.createServer((q, s) => { const f = path.join(rot, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': typer[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
const les = n => JSON.parse(fs.readFileSync(path.join(rot, 'assets/geography/varmer/data', n + '.json')));
const snitt = (a, i, j) => a.slice(i, j).reduce((x, y) => x + y, 0) / (j - i);
(async () => {
  const { serier: S } = les('modeller'), M = les('malt').verdier;
  assert.equal(M.length, 146); assert(Math.abs(snitt(M, 0, 31)) < .005, 'målingene skal ha null i 1880–1910');
  for (const [k, s] of Object.entries(S)) { for (const n of ['snitt', 'lav', 'hoy']) assert.equal(s[n].length, 141, k); assert(Math.abs(snitt(s.snitt, 0, 31)) < .005, k + ' basis'); assert(s.lav.every((v, i) => v <= s.hoy[i]), k + ' spredning'); assert(fs.existsSync(path.join(rot, `assets/geography/varmer/data/${k}.bin`))); }
  assert(Math.abs(S.alt.siste - snitt(M, 131, 141)) < .15, 'alt samlet skal ligge nær målingene'); assert.equal(S.alt.siste.toFixed(1), snitt(M, 131, 141).toFixed(1), 'teksten i siste steg sier at tallene er like'); assert(S.drivhus.siste > snitt(M, 131, 141), 'drivhusgasser alene skal ligge over målingene'); assert(Math.abs(S.natur.siste) < .2);
  await new Promise(r => tjener.listen(0, r)); const adr = `http://localhost:${tjener.address().port}/prototyper/hva-varmer-verden.html`, br = await chromium.launch(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {});
  const gaa = async (b, h, mork, rolig = true) => {
    const p = await br.newPage({ viewport: { width: b, height: h }, reducedMotion: rolig ? 'reduce' : 'no-preference', hasTouch: b < 600 }), feil = []; p.on('pageerror', e => feil.push(e.message)); p.setDefaultTimeout(9000);
    await p.addInitScript(m => localStorage.setItem('geoDarkMode', m ? '1' : '0'), mork); await p.goto(adr); await p.waitForFunction(() => document.querySelector('#steg button') && !document.querySelector('#melding').textContent); return [p, feil];
  };
  const plass = async (p, hva) => { const o = await p.evaluate(() => { const h = document.querySelector('.hoyre'), ut = [...document.querySelectorAll('#graf text')].filter(t => { const r = t.getBoundingClientRect(), g = document.querySelector('#graf').getBoundingClientRect(); return r.width && (r.right > g.right + 1 || r.left < g.left - 1); }).map(t => t.textContent); return { bredde: document.documentElement.scrollWidth - innerWidth, hoyre: innerWidth > 700 ? h.scrollHeight - h.clientHeight : 0, side: innerWidth > 700 ? document.documentElement.scrollHeight - innerHeight : 0, ut, tekst: document.body.innerText.match(/NaN|undefined|\{tall/) }; }); assert.deepEqual(o, { bredde: 0, hoyre: 0, side: 0, ut: [], tekst: null }, hva + ' ' + JSON.stringify(o)); };
  const runde = async (b, h, mork) => {
    const [p, feil] = await gaa(b, h, mork); await plass(p, 'målt ' + b);
    for (let i = 1; i < 8; i++) {
      await p.click('#neste'); assert(await p.isVisible('#kjor')); await plass(p, `før ${i} ${b}`);
      if (i < 7) { assert(await p.isVisible('.gjett')); if (i % 2) { await p.focus('.gjett'); await p.keyboard.press('PageUp'); await p.keyboard.press('ArrowUp'); assert.equal(await p.getAttribute('.gjett', 'aria-valuenow'), '0.6'); } else { const q = await p.locator('.gjett .treff').boundingBox(); await p.mouse.move(q.x + 26, q.y + 26); await p.mouse.down(); await p.mouse.move(q.x + 20, q.y - 40, { steps: 4 }); await p.mouse.up(); assert(+await p.getAttribute('.gjett', 'aria-valuenow') > .2, 'dra'); } }
      await p.click('#kjor'); await p.waitForSelector('#neste:visible'); await p.waitForFunction(() => !document.querySelector('#kart').classList.contains('tomt')); await plass(p, `etter ${i} ${b}`); assert.equal(await p.locator('#graf .gjett.laast').count(), i < 7 ? 1 : 0);
    }
    await p.click('#neste'); assert(p.url().endsWith('#sett-sammen')); const dom = new Set([await p.innerText('#dom')]);
    for (const f of ['sol', 'vulkan', 'areal', 'drivhus', 'partikler', 'ozon']) { await p.click(`[data-f=${f}]`); dom.add(await p.innerText('#dom')); await plass(p, f + ' ' + b); }
    assert(dom.size >= 5, [...dom].join(' | ')); assert.match(await p.innerText('#sumtall'), /^\+0,[789]$/); await p.click('[data-f=drivhus]'); assert.match(await p.innerText('#dom'), /kaldere/);
    await p.focus('#aar'); await p.keyboard.press('Home'); assert.equal(await p.innerText('#kartaar'), '1880'); await p.click('#kilder'); assert(await p.isVisible('#om')); await p.keyboard.press('Escape'); assert(!await p.isVisible('#om')); assert.deepEqual(feil, []); await p.close();
  };
  const film = async () => { const [p, feil] = await gaa(1120, 640, false, false); await p.waitForFunction(() => { const a = +document.querySelector('#aar').value; return a > 1900 && a < 2015; }); await p.click('#spill'); const a = await p.inputValue('#aar'); await p.waitForTimeout(200); assert.equal(await p.inputValue('#aar'), a, 'pause'); await p.click('#spill'); await p.waitForFunction(() => document.querySelector('#aar').value === '2025'); assert.deepEqual(feil, []); await p.goto(adr + '#drivhus'); await p.reload(); await p.waitForFunction(() => /drivhusgassene/.test(document.querySelector('#tittel').textContent)); await p.close(); };
  await Promise.all([runde(1120, 640, false), runde(390, 844, false), runde(1366, 768, true), film()]);
  await br.close(); tjener.close(); console.log('Hva varmer verden?: data, åtte steg, gjetting, «Sett sammen» og avspilling i orden.');
})().catch(e => { console.error(e); process.exit(1); });
