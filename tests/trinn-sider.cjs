// Går gjennom alle steg på en side som er bygd med trinn.js, og måler at alt får plass, at ingenting overlapper og at ingenting feiler.
// Bruk: BASE_URL=http://127.0.0.1:8000 node tests/trinn-sider.cjs geografi/geofarer.html 1066x651 jordskjelv [fra-til]
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:8000', [side, mal = '1066x651', del = '', omrade = ''] = process.argv.slice(2), [width, height] = mal.split('x').map(Number), mobil = width < 700;
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  const funn = [];
  try {
    const page = await browser.newPage({ viewport: { width, height } }), feil = [];
    page.on('pageerror', e => feil.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/favicon|usage|ERR_BLOCKED|ERR_TUNNEL|403/.test(m.text() + m.location().url)) feil.push(m.text() + ' ' + m.location().url); });
    await page.goto(`${base}/${side}${side.includes('?') ? '&' : '?'}del=${del}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.getElementById('app').dataset.klar, null, { timeout: 45000 });
    const antall = await page.evaluate(() => trinn.del.steg.length), [fra, til] = omrade ? omrade.split('-').map(Number) : [1, antall];
    for (let n = fra; n <= Math.min(til || antall, antall); n++) {
      await page.evaluate(n => trinn.gaa(n - 1, { hopp: true }), n); await page.waitForTimeout(350);
      await page.waitForFunction(() => !document.querySelector('.venter'), null, { timeout: 30000 }).catch(() => funn.push(`${n}: lastet ikke ferdig`));
      await page.evaluate(() => trinn.ferdig()); await page.waitForTimeout(950); await page.evaluate(() => trinn.ferdig()); await page.waitForTimeout(450);
      const m = await page.evaluate(() => {
        const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, synlig = e => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .5) return false; } return e.getClientRects().length > 0; };
        const kort = document.querySelector('.kort'), rull = document.querySelector('.rull'), t = document.querySelector('.kort h2').textContent, tekst = document.querySelector('.tekst').innerText;
        return { t, ord: tekst.trim().split(/\s+/).length, kort: r(kort), rull: [rull.scrollHeight, rull.clientHeight], bredde: document.documentElement.scrollWidth, knapper: [...kort.querySelectorAll('button')].filter(synlig).filter(b => !b.closest('.prikker,[class*=prikk]')).map(b => [b.textContent.trim() || b.getAttribute('aria-label') || '', r(b), !!(b.textContent.trim() || b.getAttribute('aria-label'))]), merker: [...document.querySelectorAll('.b3-merke.inne > span')].filter(synlig).map(e => [e.textContent, r(e)]), tid: [...document.querySelectorAll('.ngtid > *')].filter(synlig).filter(e => e.textContent).map(e => [e.textContent, r(e)]) };
      });
      const si = s => funn.push(`${n} «${m.t}»: ${s}`), treff = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;
      if (m.bredde > width + 1) si('siden er bredere enn vinduet');
      if (m.kort[0] < -1 || m.kort[1] < -1 || m.kort[2] > width + 1 || m.kort[3] > height + 1) si('kortet går utenfor vinduet');
      if (m.rull[0] > m.rull[1] + 2) si(`teksten må rulles (${m.rull[0]} > ${m.rull[1]})`);
      if (m.ord > 80) si(`lang tekst (${m.ord} ord)`);
      for (const [navn, q, har] of m.knapper) { if (!har) si('knapp uten navn'); if (q[3] - q[1] < 30) si(`lav knapp «${navn}» (${Math.round(q[3] - q[1])} px)`); }
      m.merker.forEach(([a, q], i) => { if (q[0] < -2 || q[2] > width + 2 || q[1] < -2 || q[3] > height + 2) si(`merkelappen «${a}» går utenfor`); if (treff(q, m.kort)) si(`merkelappen «${a}» ligger bak kortet`); for (const [b, p] of m.merker.slice(i + 1)) if (treff(q, p)) si(`merkelappene «${a}» og «${b}» overlapper`); for (const [b, p] of m.tid) if (treff(q, p)) si(`merkelappen «${a}» ligger over tida «${b}»`); });
      if (process.env.VIS) console.log(n, m.t, m.ord + ' ord', `kort ${Math.round(m.kort[3] - m.kort[1])} px`, m.merker.length + ' merkelapper');
    }
    for (const f of new Set(feil)) funn.push('feil: ' + f);
    assert.ok(fra <= antall, 'området finnes ikke'); console.log(`${side} ${del} ${mal}: ${antall} steg`);
  } finally { await browser.close(); }
  if (funn.length) { console.error(funn.join('\n')); process.exitCode = 1; } else console.log('Alt får plass.');
})().catch(e => { console.error(e); process.exit(1); });
