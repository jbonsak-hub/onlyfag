// Tradle: alle spillmåter, bonus, faner, lagring, språk og plass i vinduet.
// BASE_URL=http://localhost:8123 node tests/tradle.cjs [pc|lav|mobil|data]   (uten navn kjøres alt)
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = process.env.BASE_URL || 'http://localhost:8123', SIDE = '/geografi/tradle.html', del = process.argv[2];
const STR = { pc: { width: 1366, height: 768 }, lav: { width: 1120, height: 560 }, mobil: { width: 390, height: 844 } };
const DATA = path.join(__dirname, '../assets/geography/tradle/data/');

function data() {
  const D = JSON.parse(fs.readFileSync(DATA + 'data.json')), M = JSON.parse(fs.readFileSync(DATA + 'mer.json')), IK = JSON.parse(fs.readFileSync(DATA + 'ikoner.json')), sum = a => a.reduce((s, v, i) => i % 2 ? s + v : s, 0), nr = k => D.land.findIndex(l => l.i === k);
  assert.equal(M.length, D.land.length); assert.ok(D.land.filter(l => l.v === 1).length >= 85 && D.land.filter(l => l.v).length >= 170);
  for (const v of D.varer) { assert.ok(IK[v.i], v.n); assert.ok(v.n && v.e && v.s != null); }
  for (const [i, l] of D.land.entries()) {
    assert.ok(fs.existsSync(path.join(__dirname, '../assets/geography/map-symbols/countries', l.f)), 'flagg ' + l.i); if (!l.v) continue;
    for (const a of [l.x, M[i].m, ...Object.values(M[i].h)]) assert.ok(sum(a) > 6500 && sum(a) <= 10010, l.n + ' ' + sum(a)); assert.ok(l.h && l.w && l.p.length >= 6, l.n); assert.ok(l.t > 0 && l.b > 0);
  }
  // Noen kjente størrelser fra virkeligheten.
  const forst = k => D.varer[D.land[nr(k)].x[0]].i, storst = v => D.land[D.varer.find(x => x.i === v).t[0]].i;
  assert.equal(forst('SAU'), 'olje'); assert.equal(forst('AUS'), 'jernmalm'); assert.equal(storst('bananer'), 'ECU'); assert.equal(storst('kakao'), 'CIV'); assert.equal(storst('fersk-fisk'), 'NOR'); console.log('OK data', D.land.length, 'steder,', D.varer.length, 'varegrupper');
}

async function kjor(navn, nett) {
  const vp = STR[navn], mobil = navn === 'mobil', c = await nett.newContext({ viewport: vp, hasTouch: mobil, isMobile: mobil, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), feil = []; p.setDefaultTimeout(15000);
  p.on('pageerror', e => feil.push(e.message)); await c.route('**/*', r => r.request().url().startsWith(BASE) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());
  const klar = () => p.waitForFunction(() => window.__tradle?.S && document.querySelectorAll('.rute').length > 8 || window.__tradle?.S?.modus === 'topp'); await p.goto(BASE + SIDE); await klar();
  const modus = m => p.locator(`.t-modus [data-modus=${m}]`).click(), S = f => p.evaluate(f), plass = async hva => {
    const r = await S(() => { const pa = document.querySelector('.t-panel'), v = innerWidth, ut = [...document.querySelectorAll('.t-panel button,.t-panel input,.t-panel p,.t-panel h1,.t-topp *,.t-tid button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && !e.closest('[hidden]') && !e.matches('.t-les') && (b.left < -1 || b.right > v + 1); }).map(e => e.className + ':' + e.textContent.slice(0, 30)); return { rull: document.documentElement.scrollWidth - v, panel: pa.scrollHeight - pa.clientHeight, ut }; });
    assert.ok(r.rull <= 0, hva + ': siden er for bred ' + r.rull); assert.deepEqual(r.ut, [], hva); if (navn === 'pc') assert.ok(r.panel <= 1, hva + ': panelet må rulles ' + r.panel);
  };
  p.on('console', m => m.type() === 'error' && !/ERR_FAILED|404/.test(m.text()) && feil.push(m.text()));
  assert.equal(await S(() => __tradle.S.modus), mobil ? 'rad' : 'dag'); assert.equal(await S(() => document.body.dataset.phase), 'ready');
  // Dagens land er likt for alle, røper ikke svaret og huskes når siden lastes på nytt.
  await modus('dag'); const dag = await S(() => { const t = __tradle, l = t.D.land[t.S.fasit]; return { nr: t.S.fasit, n: l.n, v: l.v, tekst: document.querySelector('main').innerText }; }); assert.equal(dag.v, 1); assert.ok(!dag.tekst.includes(dag.n), 'svaret står på skjermen');
  const feilLand = await S(() => __tradle.D.land.findIndex((l, i) => l.v === 1 && i !== __tradle.S.fasit)), feilNavn = await S(i => __tradle.D.land[i].n, feilLand).catch(() => null) ?? await p.evaluate(i => __tradle.D.land[i].n, feilLand);
  await p.locator('.t-felt input').fill(feilNavn); await p.locator('.t-felt input').press('Enter'); await p.locator('#tradleHistory .tradle-row').waitFor(); assert.equal(await S(() => document.body.dataset.phase), 'playing'); await plass('dag 1');
  assert.match(await p.locator('.t-les').textContent(), /km|nabo/); await p.reload(); await klar(); await modus('dag'); assert.equal(await p.locator('#tradleHistory .tradle-row').count(), 1, 'dagens forsøk huskes'); assert.equal(await S(() => __tradle.S.fasit), dag.nr);
  await p.locator('.t-felt input').fill(feilNavn); await p.locator('.t-felt button').isDisabled().then(d => assert.ok(d, 'samme land kan ikke gjettes to ganger')); await p.locator('.t-felt input').fill('');
  // Seks feil avslutter og viser svaret. Alle hint er på plass underveis.
  await modus('fritt'); await S(() => __tradle.sett(__tradle.land('CHL'))); for (let i = 0; i < 4; i++) await p.locator('.t-hint').click(); assert.equal(await p.locator('.t-hint').count(), 0); assert.equal(await p.locator('.t-hintlinje').count(), 4); await plass('hint');
  // Klikk på et forslag sammenligner de to landene.
  await S(() => __tradle.gjett(__tradle.land('PER'))); await p.locator('#tradleHistory .tradle-row').click(); await p.locator('.t-se').waitFor(); assert.ok(await p.locator('.rute.svak').count() > 3); assert.ok(!(await p.locator('.t-topp').innerText()).includes('Chile')); await plass('sammenlign'); await p.locator('.t-se').click();
  await S(() => { for (const k of ['NOR', 'SWE', 'KEN', 'IND', 'JPN']) __tradle.gjett(__tradle.land(k)); }); await p.locator('.t-spm.fasit').waitFor(); assert.match(await p.locator('.t-spm').innerText(), /Landet var[\s\S]*Chile/); await plass('fasit');
  for (let n = 0; n < 3; n++) { await p.locator('.t-bonus').waitFor(); await plass('bonus ' + n); await p.locator('.t-valg button').first().click(); assert.equal(await p.locator('.t-valg .rett').count(), 1); await plass('bonussvar ' + n); await p.locator('.t-neste').click(); }
  assert.match(await p.locator('.t-slutt').innerText(), /av 3 bonuspoeng/); const faner = p.locator('.t-faner button'); assert.equal(await faner.count(), 3); await faner.nth(1).click(); assert.match(await p.locator('.t-topp').innerText(), mobil ? /kr/ : /Import/);
  await faner.nth(2).click(); await p.locator('.t-tid').waitFor(); await plass('tid'); assert.equal(await p.locator('.t-aar button').count(), 7); await p.locator('.t-aar button').last().click(); assert.equal(await S(() => __tradle.S.aar), 2024);
  if (navn === 'pc') { await p.locator('.t-del').click(); await p.waitForFunction(() => document.querySelector('.t-del').textContent === 'Kopiert'); const t = await S(() => navigator.clipboard.readText()); assert.match(t, /^Tradle {2}X\/6 💡4\n/); assert.ok(!t.includes('Chile')); }
  // Prosenten i bonussvaret er den samme som på ruta.
  await S(() => { __tradle.velgModus('fritt'); __tradle.sett(__tradle.land('DOM')); __tradle.gjett(__tradle.land('DOM')); }); await p.locator('.t-bonus').waitFor(); await p.locator('.t-valg button').first().click(); await p.locator('.t-neste').click(); await p.locator('.t-valg button').first().click();
  const [svar, rute] = await S(() => { const o = __tradle.S.bonus.oppg; return [document.querySelector('.t-bsvar p').textContent.match(/[\d,]+ %/)[0], [...document.querySelectorAll('.rute:not(.ut)')].map(r => r.getAttribute('aria-label')).filter(t => t.startsWith(document.querySelector('.t-valg .rett span:last-child').textContent + ','))[0], o.nr]; }); assert.ok(rute.replace(/\u00a0/g, ' ').endsWith(svar.replace(/\u00a0/g, ' ')), svar + ' / ' + rute);
  // På rad: rett svar gir poeng, feil svar starter på nytt.
  await modus('rad'); assert.equal(await p.locator('.t-valg.fire button').count(), 4); await plass('rad'); if (mobil) { const b = await p.locator('.t-valg.fire button').last().boundingBox(); assert.ok(b.y + b.height <= vp.height, 'alle fire svar synes uten å rulle'); }
  for (let r = 1; r <= 3; r++) { await p.keyboard.press(String(1 + await S(() => __tradle.S.valg.indexOf(__tradle.S.fasit)))); assert.equal(await S(() => __tradle.S.rad), r); await plass('rad rett'); await p.keyboard.press('Enter'); await p.waitForFunction(() => __tradle.S.svart == null); }
  await p.locator('.t-valg.fire button').nth(await S(() => __tradle.S.valg.findIndex(v => v !== __tradle.S.fasit))).click(); await plass('rad feil'); await p.locator('.t-neste').click(); assert.equal(await S(() => __tradle.S.rad), 0); assert.equal(await S(() => JSON.parse(localStorage.tradle2_rekord)), 3);
  // Topp 5: fem riktige vinner, fem bom avslutter.
  await modus('topp'); await plass('topp'); await S(() => { for (const i of __tradle.S.fem.slice()) __tradle.gjett(i); }); assert.ok(await S(() => __tradle.S.vant)); await plass('topp vunnet'); await p.locator('.t-neste').click();
  await S(() => { const t = __tradle, f = t.D.land.map((l, i) => i).filter(i => t.D.land[i].v && !t.S.fem.includes(i)).slice(0, 5); for (const i of f) t.gjett(i); }); assert.ok(await S(() => __tradle.S.ferdig && !__tradle.S.vant)); assert.equal(await p.locator('.t-fem .glapp').count(), 5); await plass('topp tapt');
  // Samme land kommer ikke tilbake før mange andre har vært framme.
  const rekke = await S(() => Array.from({ length: 50 }, () => { __tradle.ny('fritt'); return __tradle.S.fasit; })); assert.equal(new Set(rekke).size, 50);
  // De lengste tekstene får også plass: alle land, i ferdig tilstand med bonus.
  if (navn !== 'mobil') { await p.evaluate(() => document.head.insertAdjacentHTML('beforeend', '<style>*{animation:none!important;transition:none!important}</style>')); const trangt = await S(() => { const t = __tradle, ut = []; t.velgModus('fritt'); t.D.land.forEach((l, i) => { if (!l.v) return; t.sett(i); for (const k of ['PER', 'KEN']) if (t.land(k) !== i) t.gjett(t.land(k)); t.gjett(i); const pa = document.querySelector('.t-panel'), g = document.querySelector('.t-globus'); if (pa.scrollHeight > pa.clientHeight + 1 || g.clientHeight < 60) ut.push(l.n + ' ' + (pa.scrollHeight - pa.clientHeight)); }); return ut; }); if (navn === 'pc') assert.deepEqual(trangt, []); else console.log('  lavt vindu, panelet ruller for', trangt.length, 'land:', trangt.slice(0, 6).join(', ')); }
  // Engelsk og mørk modus.
  await S(() => { __tradle.velgModus('fritt'); __tradle.sett(__tradle.land('NLD')); QuizLanguage.setLanguage('en'); }); await p.waitForFunction(() => /Which country/.test(document.querySelector('.t-spm').textContent)); await S(() => __tradle.gjett(__tradle.land('NLD'))); await p.locator('.t-bonus').waitFor(); await p.waitForFunction(() => !document.querySelector('.rute.ut')); assert.match(await p.locator('.t-bonus').innerText(), /from the Netherlands\?/); await plass('engelsk');
  assert.doesNotMatch(await p.locator('main').innerText(), /[æøå]|Riktig|Landet|kjøper/i); await S(() => document.querySelector('.map-theme-toggle').click()); assert.equal(await S(() => document.documentElement.dataset.theme), 'dark');
  assert.deepEqual(feil, []); await c.close(); console.log('OK', navn);
}
(async () => {
  if (!del || del === 'data') data(); if (del === 'data') return;
  const nett = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { for (const n of Object.keys(STR)) if (!del || del === n) await kjor(n, nett); } finally { await nett.close(); }
})().catch(e => { console.error('FEIL', del || '', String(e.stack || e).slice(0, 900)); process.exitCode = 1; });
