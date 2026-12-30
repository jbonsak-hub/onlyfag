/* Flaggark til Tradle: node scripts/tradle/flagg.cjs <ut.png>   (server på BASE_URL, standard http://localhost:8123)
   Hver celle er 72x48 px, 14 i bredden, i samme rekkefølge som land i data.json. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const land = JSON.parse(fs.readFileSync(path.join(__dirname, '../../assets/geography/tradle/data/data.json'))).land, B = process.env.BASE_URL || 'http://localhost:8123', br = await chromium.launch(), rader = Math.ceil(land.length / 14), p = await br.newPage({ viewport: { width: 14 * 72, height: rader * 48 } });
  await p.goto(B + '/robots.txt').catch(() => {});
  await p.setContent(`<style>body{margin:0;background:transparent;display:grid;grid-template-columns:repeat(14,72px);grid-auto-rows:48px}div{display:grid;place-items:center}img{max-width:68px;max-height:44px;border-radius:3px;outline:1px solid #0003;outline-offset:-1px}</style>` + land.map(l => `<div><img src="${B}/assets/geography/map-symbols/countries/${l.f}"></div>`).join(''));
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => console.log('feil', i.src)))));
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await br.close(); console.log(land.length, 'flagg'); })();
