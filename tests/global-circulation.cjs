/* Browser checks for Global sirkulasjon: wind and cell directions, climate data, tasks, controls, layout and the geography page. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:58390', model = base + '/geografi/global-sirkulasjon.html', section = base + '/geografi.html';
const errors = [], outside = [];
let browser;

async function newPage(width, height, {theme, ...options} = {}) {
  const context = await browser.newContext({viewport: {width, height}, ...options}), page = await context.newPage();
  page.on('pageerror', error => errors.push(String(error.stack || error)));
  // Other sites are blocked. The model may only ask for the visitor counter that every page has.
  const own = url => /global-(circulation|sirkulasjon)|local-circulation\//.test(url);
  page.on('console', message => { if (message.type() === 'error' && own(message.location().url)) errors.push(message.text() + ' ' + message.location().url); });
  page.on('response', response => { if (response.status() >= 400 && own(response.url())) errors.push(response.status() + ' ' + response.url()); });
  await page.route(url => !url.href.startsWith(base) && /^https?:/.test(url.href), route => {
    const request = route.request(); if (own(request.frame().url()) && !request.url().startsWith('https://static.cloudflareinsights.com/')) outside.push(request.url());
    return route.abort();
  });
  if (theme) await page.addInitScript(value => localStorage.setItem('geoDarkMode', value), theme);
  return page;
}
async function open(width, height, {hash = '', still = true, ...options} = {}) {
  const page = await newPage(width, height, options);
  await page.goto(model + hash);
  await page.waitForSelector('html[data-ready]');
  if (still) await page.evaluate(() => LS.app.stop());
  return page;
}
// The model inside the geography page.
async function openSection(width, height, options) {
  const page = await newPage(width, height, options);
  await page.goto(section + '#klima-sirkulasjon');
  const frame = await (await page.waitForSelector('#global-circulation-frame[src]')).contentFrame();
  await frame.waitForSelector('html[data-ready]');
  return [page, frame];
}
const load = (page, ...names) => page.evaluate(names => LS.app.earth.need(...names), names);

async function physics() {
  const page = await open(1100, 720);
  await load(page, 'zones', 'rain', 'temperature', 'wind', 'radiation', 'rain-year');
  const r = await page.evaluate(() => {
    const E = LS.app.earth, D = LS.data, from = ([u, v]) => LS.direction(LS.bearing(-u, -v)), near = (a, b) => a[0] * b[0] + a[1] * b[1];
    const mean = m => { const b = LS.ui.rainBelt(m); return b.reduce((s, v) => s + v, 0) / b.length; };
    const climate = (...p) => ({...D.climate(...p), zone: D.zoneNames[D.zone(...p)]});
    return {
      belts: [15, -15, 45, -45, 75, -75].map(lat => { const [u, v] = E.beltWind(lat, 1, 0); return [Math.sign(u), Math.sign(v)].join(); }),
      still: [15, -15, 45, -45, 75, -75].map(lat => { const [u, v] = E.beltWind(lat, 0, 0); return [Math.sign(u) || 0, Math.sign(v)].join(); }),
      calm: [0, 30, 60].map(lat => Math.hypot(...E.beltWind(lat, 1, 0))),
      january: mean(0), july: mean(6), india: LS.ui.rainBelt(6)[43] - LS.ui.rainBelt(0)[43],
      monsoon: [6, 0].map(m => from(E.realWind(65, 15, m))), trade: from(E.realWind(-30, 20, 6)), southern: from(E.realWind(80, -50, 6)),
      manaus: climate(-60, -3.1), cairo: climate(31.2, 29.8), athens: climate(23.7, 38), bamako: climate(-8, 12.6), atacama: climate(-70, -23), sun: [0, 5, 11].map(LS.ui.declination)
    };
  });
  assert.deepEqual(r.belts, ['-1,-1', '-1,1', '1,1', '1,-1', '-1,-1', '-1,1'], 'trades, westerlies and polar easterlies blow the right way');
  assert.deepEqual(r.still, ['0,-1', '0,1', '0,1', '0,-1', '0,-1', '0,1'], 'without rotation the wind goes straight from high to low');
  assert.ok(r.calm.every(v => v < .8), 'calm between the belts');
  assert.ok(r.july - r.january > 5 && r.india > 12, 'the rain belt moves north in July, most over Asia');
  assert.deepEqual(r.monsoon, ['sørvest', 'nordøst']);
  assert.equal(r.trade, 'nordøst');
  assert.equal(r.southern, 'vest');
  assert.ok(Math.abs(r.sun[1] - 23.3) < .5 && r.sun[0] < -20 && r.sun[2] < -23, 'sun overhead at the tropics in June and December');
  assert.ok(r.manaus.zone === 'Regnskog' && r.manaus.sum > 2000 && Math.min(...r.manaus.p) > 60 && Math.min(...r.manaus.t) > 22);
  assert.ok(r.cairo.zone === 'Ørken' && r.cairo.sum < 60 && r.atacama.zone === 'Ørken' && r.atacama.sum < 80);
  assert.ok(r.athens.zone === 'Middelhavsvegetasjon' && r.athens.p[6] < 15 && r.athens.p[0] > 50);
  assert.ok(r.bamako.zone === 'Savanne' && r.bamako.p[7] > 180 && r.bamako.p[0] < 10);

  // The air in the cross-section: up at the equator and 60°, down at 30° and the poles.
  const cells = await page.evaluate(() => {
    const E = LS.app.earth, out = {}; LS.app.open(2, 3); LS.app.advance(4); const list = E.cellList; out.three = list.slice(0, 6).map(c => [c[0], c[1]].map(v => Math.round(v / LS.RAD / 10) * 10 || 0)); out.mode = E.mode;
    LS.app.open(1, 3); LS.app.advance(4); out.one = E.cellList.slice(0, 2).map(c => [c[0], c[1]].map(v => Math.round(v / LS.RAD / 10) * 10 || 0)); out.reveal = E.v.reveal; out.tubes = E.v.tubes; return out;
  });
  assert.deepEqual(cells.three, [[0, 30], [0, -30], [60, 30], [-60, -30], [60, 90], [-60, -90]], 'rising and sinking latitude of each cell');
  assert.deepEqual(cells.one, [[0, 90], [0, -90]]);
  assert.ok(cells.mode === 'three' && cells.reveal > .99 && cells.tubes > .95);
  await page.context().close();
}

async function controls() {
  const page = await open(1366, 768), at = () => page.evaluate(() => LS.app.state.current + '.' + LS.app.state.stage), stage = page.locator('#stage'), box = await stage.boundingBox();
  const steps = await page.evaluate(() => LS.scenes.flatMap((s, i) => (s.stages || [0]).map((_, k) => i + '.' + k)));
  assert.equal(steps.length, 27);
  for (const step of steps.slice(1)) { await page.keyboard.press('PageDown'); assert.equal(await at(), step, 'one key steps through the whole lesson'); }
  await page.keyboard.press('PageUp');
  assert.equal(await at(), '6.2');

  // Beam: the slider and dragging in the picture set the same latitude.
  await page.evaluate(() => { LS.app.open(0); LS.app.advance(3); });
  const beam = () => page.evaluate(() => LS.scenes[0].probe());
  assert.ok(Math.abs((await beam()).area - 2) < .01 && await page.getByText('2,0 ganger så stort').isVisible());
  await page.locator('input[type=range]').focus(); await page.keyboard.press('Home');
  assert.equal((await beam()).lat, 0);
  const points = await page.evaluate(() => { const E = LS.app.earth; return [0, 45].map(lat => { const p = E.project(E.v.lon - 56, lat, .02); return [p.x, p.y]; }); });
  await page.mouse.move(box.x + points[0][0] - 20, box.y + points[0][1]); await page.mouse.down(); await page.mouse.move(box.x + points[1][0] - 20, box.y + points[1][1], {steps: 5}); await page.mouse.up();
  assert.ok(Math.abs((await beam()).lat - 45) <= 3, 'dragging the beam moves it');

  // Turning the globe with the mouse and with the keys, and asking about a place.
  await page.evaluate(() => { LS.app.open(6, 2); }); await load(page, 'zones', 'rain', 'temperature');
  await page.evaluate(() => { LS.app.earth.tweak({lon: 15, spin: 0}); LS.app.advance(6); });
  const lon = () => page.evaluate(() => LS.app.earth.t.lon), before = await lon();
  await page.mouse.move(box.x + 400, box.y + 300); await page.mouse.down(); await page.mouse.move(box.x + 520, box.y + 300, {steps: 6}); await page.mouse.up();
  assert.ok(await lon() < before - 15, 'dragging right turns the globe to the east');
  assert.equal(await page.evaluate(() => LS.scenes[6].probe().spot), null, 'a drag is not a tap');
  await page.evaluate(() => { LS.app.earth.tweak({lon: 15, lat: 10}); LS.app.advance(6); });
  const sahara = await page.evaluate(() => { const p = LS.app.earth.project(12, 24); return [p.x, p.y]; });
  await page.mouse.click(box.x + sahara[0], box.y + sahara[1]);
  assert.ok(await page.locator('.found h3').innerText().then(t => t.includes('Ørken')) && await page.locator('.found svg.climate').isVisible());
  await stage.focus(); const start = await lon(); await page.keyboard.press('ArrowRight');
  assert.equal(await lon(), start + 10); assert.equal(await at(), '6.2', 'arrow keys belong to the globe while it has focus');
  await page.keyboard.press('Enter');
  assert.ok(await page.evaluate(() => LS.scenes[6].probe().spot));

  // The flat map picks the right place too.
  await page.getByRole('button', {name: 'Kart', exact: true}).click(); await page.evaluate(() => LS.app.advance(6));
  const back = await page.evaluate(() => { const E = LS.app.earth, p = E.project(-62, -5); return E.pick(p.x, p.y); });
  assert.ok(Math.abs(back[0] + 62) < .5 && Math.abs(back[1] + 5) < .5);
  await page.getByRole('button', {name: 'Globus', exact: true}).click();
  await page.locator('[data-info-trigger]').click();
  assert.ok(await page.locator('dialog.of-about').isVisible(), 'the page explains itself through the shared button');
  await page.context().close();
}

async function tasks() {
  const page = await open(1366, 768, {hash: '#ov'});
  await load(page, 'zones', 'rain', 'temperature', 'wind', 'radiation', 'rain-year');
  const result = await page.evaluate(() => {
    const t = LS.scenes[7].test, bad = [], D = LS.data; let n = 0;
    for (const kind in t.IDS) for (const id of t.IDS[kind]) for (let k = 0; k < 6; k++) {
      t.set(kind, id); const q = t.task, was = t.tally.right; n++;
      if (kind === 'tap') { const spots = []; for (let y = -84; y <= 84; y += 4) for (let x = -180; x < 180; x += 6) if (q.test(x, y, D.zone(x, y))) spots.push([x, y]); if (spots.length < 4) bad.push(id + ': too few places'); LS.scenes[7].tap(...spots[Math.floor(spots.length / 2)] || [0, 0]); }
      else if (q.steps) { if (q.steps[0] === q.right[0]) bad.push(id + ': starts with the answer'); q.right.forEach(t.put); t.check(); }
      else { if (new Set(q.options).size !== q.options.length || !q.options.includes(q.answer)) bad.push(id + ': options'); t.choose(q.answer); }
      if (t.tally.right !== was + 1) bad.push(id + ': the right answer is not accepted');
    }
    // Wind answers must agree with the wind that the globe draws.
    for (const id of t.IDS.wind) for (let k = 0; k < 20; k++) { t.set('wind', id); const [, , lat] = t.task.pins[0], [u, v] = LS.app.earth.beltWind(lat, 1, 0), want = (v < 0 ? 'nord' : 'sør') + (u < 0 ? 'øst' : 'vest'); if (t.task.answer !== want) bad.push(`${id} ${lat}: ${t.task.answer}, not ${want}`); }
    // Climate places really have the vegetation the feedback talks about.
    const kinds = {'Manaus, Brasil': 1, Singapore: 1, 'Bamako, Mali': 2, 'Darwin, Australia': 2, 'Kairo, Egypt': 3, 'Alice Springs, Australia': 3, 'Athen, Hellas': 4, 'Cape Town, Sør-Afrika': 4, 'Astana, Kasakhstan': 5, 'Berlin, Tyskland': 6, 'Jakutsk, Russland': 7, 'Utqiagvik, Alaska': 8, 'Mumbai, India': 2};
    for (const id of t.IDS.climate) { t.set('climate', id); const z = D.zone(t.task.place[1], t.task.place[2]); if (z !== kinds[id]) bad.push(id + ' lies in zone ' + z); }
    // A wrong answer is marked, explained and leads on.
    t.set('choice', 'itcz'); t.choose(t.task.options.find(o => o !== t.task.answer)); if (!document.querySelector('.feedback.no') || !document.querySelector('.options .right') || document.querySelector('.again').hidden) bad.push('wrong answer');
    // No repeats within ten tasks, all kinds in use.
    const seen = []; for (let i = 0; i < 80; i++) { t.next(); const id = t.task.kind + t.task.id; if (seen.slice(-10).includes(id)) bad.push('repeated ' + id); seen.push(id); }
    const used = new Set(seen.map(v => v.match(/^[a-z]+?(?=\d|[A-Z]|-|$)/)?.[0] || v)); return {bad, n, distinct: new Set(seen).size};
  });
  assert.deepEqual(result.bad, []);
  assert.ok(result.distinct > 40, 'a varied pool');
  // By hand: order a chain with the keyboard.
  await page.evaluate(() => LS.scenes[7].test.set('chain', 'kjede-vind'));
  for (const step of await page.evaluate(() => LS.scenes[7].test.task.right)) { await page.getByRole('button', {name: step}).focus(); await page.keyboard.press('Enter'); }
  await page.getByRole('button', {name: 'Sjekk', exact: true}).click();
  assert.ok(await page.getByText('Riktig.').isVisible());
  await page.getByRole('button', {name: 'Neste oppgave'}).click();
  assert.equal(await page.locator('.feedback.ok,.feedback.no').count(), 0);
  await page.context().close();
}

async function layout(width, height, theme, inSection) {
  const phone = width < 731, options = {theme, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1};
  const [page, frame] = inSection ? await openSection(width, height, options) : [await open(width, height, options)], view = frame || page;
  await view.evaluate(() => LS.app.stop());
  await load(view, 'zones', 'rain', 'temperature');
  const bad = await view.evaluate(async () => {
    const out = [], aside = document.querySelector('aside'), flow = document.documentElement.classList.contains('flow');
    const check = name => {
      if (document.documentElement.scrollWidth > innerWidth) out.push(name + ': wider than the screen');
      if (!flow && document.documentElement.scrollHeight > innerHeight + 1) out.push(name + ': the page scrolls');
      if (!flow && aside.scrollHeight > aside.clientHeight + 1) out.push(name + ': the panel scrolls ' + (aside.scrollHeight - aside.clientHeight));
      for (const b of document.querySelectorAll('.tabs button,#panel-body button,.form button')) { const r = b.getBoundingClientRect(); if (r.width && (b.scrollWidth > b.clientWidth + 1 || (flow && r.height < 30))) out.push(name + ': button ' + b.textContent); }
    };
    for (let i = 0; i < 7; i++) for (let k = 0; k < LS.scenes[i].stages.length; k++) { LS.app.open(i, k); await 0; check(LS.scenes[i].id + k); for (const b of document.querySelectorAll('#panel-body .choices:not([hidden]) button,#panel-body .segment:not([hidden]) button')) { b.click(); check(LS.scenes[i].id + k + b.textContent); } }
    LS.app.open(6, 2); for (const spot of [[-60, -3], [20, 15], [10, 25], [23, 38], [70, 49], [100, 62], [-42, 72], [0, 0]]) { LS.scenes[6].tap(...spot); check('utforsk ' + spot); }
    LS.app.open(7); const t = LS.scenes[7].test; for (const kind in t.IDS) for (const id of t.IDS[kind]) { t.set(kind, id); check('oppgave ' + id); if (t.task.options) t.choose(t.task.options.find(o => o !== t.task.answer)); else if (t.task.steps) { [...t.task.right].reverse().forEach(t.put); t.check(); } else LS.scenes[7].tap(-150, -45); check('svar ' + id); }
    return [...new Set(out)];
  });
  assert.deepEqual(bad, [], `${width} × ${height}`);
  if (inSection) assert.ok(await page.evaluate(() => { const d = document.documentElement; return d.scrollHeight <= innerHeight + 1 && d.scrollWidth <= innerWidth; }), 'the geography page itself does not scroll');
  if (phone) { const y = await view.evaluate(() => { LS.app.open(5, 2); scrollTo(0, 400); return document.getElementById('figure').getBoundingClientRect().y; }); assert.ok(y >= -1 && y < 5, 'the globe stays in view while reading on a phone'); }
  await page.context().close();
}

async function special() {
  let page = await open(1280, 720, {reducedMotion: 'reduce', still: false});
  await page.waitForFunction(() => !LS.app.state.running);
  const play = page.getByRole('button', {name: 'Spill av', exact: true}).first();
  assert.ok(await play.isVisible(), 'reduced motion shows a settled picture and a play button');
  await page.getByRole('tab', {name: /Tre celler/}).click(); await page.waitForFunction(() => !LS.app.state.running);
  assert.ok(await page.evaluate(() => LS.app.earth.v.tubes > .9), 'the picture is complete without playing');
  await play.click(); assert.ok(await page.evaluate(() => LS.app.state.running));
  await page.context().close();

  page = await (await browser.newContext()).newPage();
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });
  await page.goto(model); assert.ok(await page.getByText('Nettleseren viser ikke 3D-grafikk').isVisible());
  await page.context().close();

  page = await open(1280, 720, {still: false}); // Lost graphics context: the picture comes back.
  await page.evaluate(async () => { const x = LS.app.earth.g.gl.getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise(r => setTimeout(r, 200)); x.restoreContext(); await new Promise(r => setTimeout(r, 400)); });
  assert.ok(await page.evaluate(() => { LS.app.stop(); LS.app.advance(.1); const E = LS.app.earth, gl = E.g.gl, p = new Uint8Array(4); E.draw(); gl.readPixels(E.canvas.width / 2, E.canvas.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return p[0] + p[1] + p[2] > 60; }));
  await page.context().close();
}

async function host() {
  const page = await newPage(1366, 768);
  await page.goto(section + '#klima-fagstoff');
  await page.waitForFunction(() => typeof showContent === 'function');
  const outer = page.locator('#global-circulation-frame'), menu = page.locator('#geography-navigation .submenu-item');
  assert.equal(await outer.getAttribute('src'), null, 'nothing is loaded before the section opens');
  await menu.filter({hasText: 'Global sirkulasjon'}).click();
  const frame = await (await outer.elementHandle()).contentFrame();
  await frame.waitForSelector('html[data-ready]');
  assert.ok(await frame.locator('[data-info-trigger]').isHidden(), 'the geography page has the information button');
  await page.locator('#dark-mode-toggle').click();
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'dark' && LS.app.dark);
  await page.locator('#dark-mode-toggle').click();
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'light' && !LS.app.dark);

  // Another section pauses the globe and the cloud film; coming back resumes the same step and view.
  await frame.evaluate(() => { LS.app.open(3, 2); LS.app.earth.turn(40, 0); });
  await frame.waitForFunction(() => LS.app.earth.film?.currentTime > .1);
  const lon = await frame.evaluate(() => LS.app.earth.t.lon);
  await menu.filter({hasText: 'Lokal sirkulasjon'}).click();
  await frame.waitForFunction(() => !LS.app.state.running && LS.app.earth.film.paused);
  const local = await (await page.waitForSelector('#local-circulation-frame[src]')).contentFrame();
  await local.waitForSelector('html[data-ready]');
  await menu.filter({hasText: 'Global sirkulasjon'}).click();
  await frame.waitForFunction(() => LS.app.state.running && !LS.app.earth.film.paused);
  await local.waitForFunction(() => !LS.app.state.running);
  assert.deepEqual(await frame.evaluate(() => [LS.app.state.id, LS.app.state.stage]), ['trykk', 2]);
  assert.ok(Math.abs(await frame.evaluate(() => LS.app.earth.t.lon) - lon) < 60, 'the view is kept');
  await frame.locator('#back').click();
  await page.waitForFunction(() => document.getElementById('klima-fagstoff').classList.contains('active'));
  await page.context().close();

  // The old prototype address is gone, and the prototype list no longer mentions it.
  const root = path.resolve(__dirname, '..');
  assert.ok(!fs.existsSync(path.join(root, 'prototyper/global-sirkulasjon')) && !fs.readFileSync(path.join(root, 'prototyper/index.html'), 'utf8').includes('global-sirkulasjon'));
}

(async () => {
  browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const all = {physics, controls, tasks, special, host, desktop: () => layout(1366, 768), laptop: () => layout(1280, 640, '1'), notebook: () => layout(1366, 700), wide: () => layout(1920, 1080, '1'), tablet: () => layout(1024, 768), phone: () => layout(390, 844), small: () => layout(360, 640, '1'), landscape: () => layout(844, 390),
    section: () => layout(1366, 768, '', true), sectionlow: () => layout(1365, 643, '1', true), sectiontablet: () => layout(1024, 768, '', true), sectionsmall: () => layout(1024, 643, '', true), sectionphone: () => layout(390, 844, '1', true)};
  const chosen = process.argv.slice(2);
  try {
    for (const [name, run] of Object.entries(all)) if (!chosen.length || chosen.includes(name)) { await run(); console.log('PASS ' + name); }
    assert.deepEqual(errors, [], 'no errors in the page'); assert.deepEqual(outside, [], 'nothing is fetched from other sites');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
