// Bildene på «Test deg selv»-kortene. Kjør med en lokal server på rota:
//   python3 -m http.server 8130 &   NODE_PATH=$(npm root -g) node scripts/fagsamtale/lag-menybilder.cjs [navn …]
// Skriver assets/geography/test-meny/<navn>.webp (960 × 440). Blokkfigurene kommer fra fagsamtale/tegninger.js, globusene fra selve modulen.
const { chromium } = require('playwright'), fs = require('node:fs'), path = require('node:path');
const UT = path.join(__dirname, '../../assets/geography/test-meny'), BASE = process.env.BASE_URL || 'http://127.0.0.1:8130', vil = process.argv.slice(2), B = 960, H = 440;
// [blokkfigur, øverste himmelfarge, nederste himmelfarge, bredde, x, y]
const BLOKK = {
  'indre-oppgaver': ['subduksjon', '#2b2350', '#f0895a', 720, 120, 22],
  'ytre-oppgaver': ['isdal', '#1f6f9c', '#cdeaf0', 700, 130, -26],
  'klima-oppgaver': ['regnside', '#2f7fd6', '#d5ecfb', 740, 130, 40],
};
// [bredde, lengde, km i utsnittet, kartlag, felt, nåler]
const KLODE = {
  'indre-fagsamtale': [-12, -80, 13500, ['plater', 'vulkaner'], [], [[-22, -68.5]]],
  'ytre-fagsamtale': [45, 17, 5200, [], ['felt-donau'], [[45.1, 29.5]]],
};
(async () => {
  fs.mkdirSync(UT, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: B, height: 640 }, reducedMotion: 'reduce' }); await c.addInitScript(() => localStorage.setItem('geoDarkMode', '1'));
  const skriv = (navn, url) => fs.writeFileSync(path.join(UT, navn + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  const p = await c.newPage(); p.on('pageerror', e => console.log('FEIL', e.message)); await p.route(/cloudflare|usage|analytics/, r => r.abort());
  await p.goto(BASE + '/prototyper/index.html');
  for (const [navn, v] of Object.entries(BLOKK)) if (!vil.length || vil.includes(navn)) skriv(navn, await p.evaluate(async ([n, topp, bunn, w, x, y, B, H]) => {
    const { blokk } = await import('/assets/geography/fagsamtale/blokk.js?v=2'), { BLOKKER } = await import('/assets/geography/fagsamtale/tegninger.js?v=2'), a = document.createElement('canvas'), u = document.createElement('canvas'), g = u.getContext('2d');
    blokk(a, BLOKKER[n], w / 320 * 1.5); u.width = B; u.height = H; const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, topp); s.addColorStop(1, bunn); g.fillStyle = s; g.fillRect(0, 0, B, H);
    const h = w * a.height / a.width, D = a.getContext('2d').getImageData(0, 0, 1 + a.width / 2 | 0, a.height).data; let bunnRad = a.height; while (!D[((bunnRad - 1) * (1 + a.width / 2 | 0) + (a.width / 2 | 0)) * 4 + 3]) bunnRad--;
    g.filter = 'blur(16px)'; g.fillStyle = 'rgba(16,28,44,.34)'; g.beginPath(); g.ellipse(x + w * .47, y + h * bunnRad / a.height, w * .47, 16, 0, 0, 7); g.fill(); g.filter = 'none'; g.imageSmoothingQuality = 'high'; g.drawImage(a, x, y, w, h);
    if (n === 'regnside') { // Skyer og regn på den siden vinden kommer fra.
      const sky = (cx, cy, r, f) => { const q = g.createLinearGradient(0, cy - r * 1.3, 0, cy + r * .75); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, '#eef3f8'); q.addColorStop(1, f); g.fillStyle = q; g.filter = 'blur(1.6px)'; g.beginPath(); for (const [dx, dy, k] of [[-1.7, .3, .45], [-1.05, -.05, .68], [-.25, -.45, .86], [.65, -.2, .74], [1.45, .22, .53]]) { g.moveTo(cx + (dx + k) * r, cy + dy * r); g.arc(cx + dx * r, cy + dy * r, r * k, 0, 7); } g.roundRect(cx - 2 * r, cy, 3.9 * r, r * .75, r * .36); g.fill('nonzero'); g.filter = 'none'; };
      g.strokeStyle = 'rgba(214,236,255,.85)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const px = 322 + (i * 53 % 148), py = 176 + (i * 37 % 100) * (1 - (px - 322) / 240); g.beginPath(); g.moveTo(px, py); g.lineTo(px - 5, py + 14); g.stroke(); }
      sky(408, 130, 54, '#a9bccf'); sky(206, 92, 30, '#d8e3ec');
    }
    return u.toDataURL('image/webp', .84);
  }, [...v, B, H]));
  const G = Object.entries(KLODE).filter(([n]) => !vil.length || vil.includes(n));
  if (G.length) {
    await p.goto(BASE + '/geografi/fagsamtale.html#andes'); await p.waitForFunction(() => window.fs?.na, null, { timeout: 20000 }); await p.addStyleTag({ content: '.topp,.kort,.zoom,.tegnforklaring,.tegneflate{display:none!important}' });
    for (const [navn, [lat, lon, km, lag, felt, nåler]] of G) {
      await p.evaluate(async ([lat, lon, km, lag, felt, nåler]) => {
        const { kart } = fs; kart.visBoks(null); fs.settKart('k'); for (const l of ['plater', 'piler', 'vulkaner', 'skjelv']) await kart.settLag(l, lag.includes(l)); kart.sett({ v: 0, t: 0, h: 0, b: 0 }, 0); await fs.fly({ p: [lat, lon], km }, { ms: 0 }); const F = await kart.hentFlater(); kart.tegnFigurer(felt.map(f => ({ ringer: F[f].s.flat(), fyll: '#3fa9f5', dekk: .5, strek: '#bfe4ff', bredde: 2, kant: false }))); kart.nål(nåler.map(([lat, lon]) => ({ lat, lon, type: 'nål', farge: '#ffcb3d' })));
      }, [lat, lon, km, lag, felt, nåler]);
      await p.waitForTimeout(900); await p.waitForFunction(() => fs.kart.skarp !== false, null, { timeout: 15000 }).catch(() => {}); const png = await p.screenshot({ clip: { x: 0, y: 100, width: B, height: H } });
      skriv(navn, await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .84); }, png.toString('base64')));
    }
  }
  if (!vil.length || vil.includes('klima-fagsamtale')) { // Kartet over havtemperatur med Nain og Bergen, slik det ser ut i fagsamtalen.
    const k = await b.newContext({ viewport: { width: 1500, height: 1300 }, reducedMotion: 'reduce' }), q = await k.newPage(); await q.route(/cloudflare|usage|analytics|workers\.dev|flagcdn/, r => r.abort()); await q.goto(BASE + '/geografi.html#klima-sporsmal'); await q.waitForTimeout(900); await q.evaluate(() => document.querySelector('[data-fagsamtale=klima]').click());
    const r = q.locator('#fagsamtale-klima'); await r.locator('select').selectOption({ label: 'To kyster, samme breddegrad' }); const inn = r.locator('.land-practice-intro button'); if (await inn.count()) await inn.click(); await q.waitForTimeout(2600);
    await q.addStyleTag({ content: '#fagsamtale-klima .kart-knapper,#fagsamtale-klima button{visibility:hidden!important}' }); const f = await r.locator('canvas').first().boundingBox(), png = await q.screenshot({ clip: { x: f.x, y: f.y + f.height * .27, width: f.width, height: f.width * H / B } });
    skriv('klima-fagsamtale', await q.evaluate(async ([d, B, H]) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, B, H); return c.toDataURL('image/webp', .84); }, [png.toString('base64'), B, H]));
  }
  await b.close(); for (const f of fs.readdirSync(UT)) console.log(f, Math.round(fs.statSync(path.join(UT, f)).size / 1024) + ' kB');
})();
