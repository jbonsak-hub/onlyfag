/* Browser checks for Lokal sirkulasjon: physical directions, tasks, controls, layout and the geography page around it. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:58390';
const model = base + '/geografi/lokal-sirkulasjon.html';
const errors = [], outside = [];
let browser;

async function newPage(width, height, options = {}) {
  const context = await browser.newContext({viewport: {width, height}, ...options});
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(String(error.stack || error)));
  await page.route(url => !url.href.startsWith(base) && /^https?:/.test(url.href), route => {
    if (route.request().frame().url().includes('/lokal-sirkulasjon.html')) outside.push(route.request().url());
    return route.abort();
  });
  return page;
}
async function openModel(width, height, {hash = '', ...options} = {}) {
  const page = await newPage(width, height, options);
  await page.goto(model + hash);
  await page.waitForSelector('html[data-ready]');
  return page;
}
const advance = (page, seconds) => page.evaluate(s => LS.app.advance(s), seconds);
const probe = (page, scene) => page.evaluate(i => { const state = LS.scenes[i].probe(); delete state.map; return JSON.parse(JSON.stringify(state)); }, scene);
const go = (page, scene, stage = 0) => page.evaluate(([i, s]) => LS.app.open(i, s), [scene, stage]);
const press = (page, name) => page.getByRole('button', {name}).click();

async function airAndWind() {
  const page = await openModel(1366, 768), box = await page.locator('#stage').boundingBox();
  await advance(page, 12);
  let state = await probe(page, 0);
  assert.ok(state.density < state.outside && state.lift > .3, 'warm air is less dense and the balloon rises');
  await page.locator('input[type=range]').focus();
  await page.keyboard.press('Home');
  await advance(page, 14);
  assert.ok((await probe(page, 0)).lift < .02, 'the balloon lands when the air cools');

  await page.evaluate(() => document.activeElement.blur());
  const visited = [];
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('PageDown');
    visited.push(await page.evaluate(() => LS.app.state.current + '.' + LS.app.state.stage));
  }
  assert.equal(visited.join(), '1.0,1.1,1.2,1.3,1.4,1.5,2.0,3.0,4.0,4.1,4.2,4.3,5.0,6.0,6.0', 'one key steps through the whole lesson');

  await go(page, 1, 5);
  await advance(page, 9);
  state = await probe(page, 1);
  assert.ok(state.groundWind < 0 && state.aloftWind > 0 && state.warm < 0 && state.cool > 0, 'the cell closes: in at the ground, up, out aloft and down');
  await go(page, 1, 0);
  await advance(page, 4);
  assert.ok(Math.abs((await probe(page, 1)).groundWind) < .02, 'no wind before the air has started rising');

  await go(page, 2);
  for (const [hour, sign, name] of [[14, -1, 'Pålandsvind'], [3, 1, 'Fralandsvind']]) {
    await page.evaluate(h => LS.scenes[2].set(h), hour);
    await advance(page, 1);
    state = await probe(page, 2);
    assert.equal(Math.sign(state.ground), sign, name + ' has the right direction');
    assert.equal(Math.sign(state.land - state.water), -sign, name + ' follows the warmer surface');
    assert.equal(await page.locator('.state h3').textContent(), name);
  }

  await go(page, 3);
  await advance(page, 5);
  assert.ok((await probe(page, 3)).deflection > 20, 'to the right in the northern hemisphere');
  const before = (await probe(page, 3)).target;
  await page.mouse.click(box.x + box.width * .745 + 90, box.y + box.height * .54 + 30);
  assert.notDeepEqual((await probe(page, 3)).target, before, 'a click chooses a new direction');
  await press(page, 'Sørlige halvkule');
  await advance(page, 5);
  assert.ok((await probe(page, 3)).deflection < -20, 'to the left in the southern hemisphere');
  await press(page, 'Jorda står stille');
  await advance(page, 5);
  assert.ok(Math.abs((await probe(page, 3)).deflection) < .01, 'no deflection without rotation');
  await page.context().close();
}

async function isobarsAndSystems() {
  const page = await openModel(1366, 768), box = await page.locator('#stage').boundingBox();
  for (const [name, sign] of [['Sørlige halvkule', -1], ['Nordlige halvkule', 1]]) {
    await go(page, 4);
    await press(page, name);
    const wind = [];
    for (const [stage, seconds] of [[0, 2], [1, 7], [2, 4], [3, 4]]) {
      await page.evaluate(s => LS.app.setStage(s), stage);
      await advance(page, seconds);
      wind.push(await probe(page, 4));
    }
    assert.ok(Math.abs(wind[0].vx) < 1 && wind[0].vy < 0, name + ': air first moves straight towards low pressure');
    assert.ok(Math.sign(wind[2].vx) === sign && Math.abs(wind[2].vy / wind[2].vx) < .01, name + ': balanced wind follows the isobars');
    const angle = Math.atan2(-wind[3].vy, Math.abs(wind[3].vx)) * 180 / Math.PI;
    assert.ok(Math.sign(wind[3].vx) === sign && angle > 18 && angle < 35, name + ': friction turns the wind towards low pressure');

    await go(page, 5);
    await press(page, name);
    const systems = await page.evaluate(() => {
      const {map} = LS.scenes[5].probe();
      return Object.fromEntries(map.systems.map(s => {
        let turn = 0, inward = 0;
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6, dx = Math.cos(a) * 250, dy = Math.sin(a) * 250, [u, v] = map.wind(s.x + dx, s.y + dy);
          turn += dx * v - dy * u; inward -= dx * u + dy * v;
        }
        return [s.type, [Math.sign(turn), Math.sign(inward)]];
      }));
    });
    assert.deepEqual(systems, {L: [sign, 1], H: [-sign, -1]}, name + ': rotation and flow around L and H');
  }
  await press(page, 'Rett ovenfra');
  await advance(page, 2);
  const low = page.locator('.system.L'), grip = await low.boundingBox(), start = (await probe(page, 5)).systems[0];
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(grip.x + 100, grip.y + 90, {steps: 5});
  await page.mouse.up();
  const moved = (await probe(page, 5)).systems[0];
  assert.ok(Math.abs(moved.x - start.x) > 150, 'L can be dragged');
  await low.focus();
  await page.keyboard.press('ArrowRight');
  assert.ok(Math.abs((await probe(page, 5)).systems[0].x - moved.x - 100) < 1, 'L can be moved with the keyboard');
  assert.equal(await page.evaluate(() => LS.app.state.current), 5, 'arrow keys on L do not change step');
  await page.mouse.click(box.x + box.width * .45, box.y + box.height * .2);
  assert.ok(Array.isArray((await probe(page, 5)).probe), 'a click on the map measures the wind');
  await page.context().close();
}

async function tasks() {
  const page = await openModel(1366, 768), kinds = {};
  await go(page, 6);
  for (let i = 0; i < 100; i++) {
    const result = await page.evaluate(() => {
      const scene = LS.scenes[6], {task, truth, map} = scene.probe();
      if (task.kind === 'direction') { scene.setAngle(truth); document.querySelector('.check').click(); }
      else if (task.kind === 'move') { const low = map.systems.find(s => s.type === 'L'); [low.x, low.y] = task.solution; map.contour(); document.querySelector('.check').click(); }
      else if (task.photos) document.querySelector(`[data-photo=${task.answer}]`).click();
      else [...document.querySelectorAll('.options button')].find(b => b.textContent === task.answer).click();
      const feedback = document.querySelector('.feedback'), aside = document.querySelector('aside');
      return {kind: task.kind, question: document.querySelector('.question').textContent, right: feedback.classList.contains('ok'), overflow: aside.scrollHeight - aside.clientHeight};
    });
    kinds[result.kind] = (kinds[result.kind] || 0) + 1;
    assert.ok(result.right, 'the answer key solves: ' + result.question);
    assert.ok(result.overflow <= 0, 'question and feedback fit: ' + result.question);
    await page.evaluate(() => document.querySelector('.again').click());
  }
  assert.ok(Object.keys(kinds).length >= 4, 'varied task types');
  await page.evaluate(() => LS.scenes[6].only('direction'));
  const wrong = await page.evaluate(() => { const scene = LS.scenes[6]; scene.setAngle(scene.probe().truth + 180); document.querySelector('.check').click(); return document.querySelector('.feedback').textContent; });
  assert.match(wrong, /^Ikke helt\./, 'the opposite direction is wrong');
  await page.context().close();
  return kinds;
}

async function directPage() {
  const phone = await openModel(360, 740, {hasTouch: true, isMobile: true});
  for (let i = 0; i < 7; i++) {
    await go(phone, i);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone width, step ' + (i + 1));
  }
  await phone.evaluate(() => LS.scenes[6].only('direction'));
  await phone.waitForTimeout(100);
  const knob = await phone.locator('.knob').boundingBox();
  await phone.touchscreen.tap(knob.x + knob.width / 2, knob.y + knob.height * .92);
  assert.ok(Math.abs((await probe(phone, 6)).angle - 180) < 6, 'the wind arrow can be set by touch');
  await phone.context().close();

  const still = await openModel(1366, 768, {reducedMotion: 'reduce', hash: '#solgangsbris'});
  assert.equal(await still.evaluate(() => LS.app.state.id), 'solgangsbris', 'direct link to a step');
  await still.waitForFunction(() => !LS.app.state.running);
  assert.ok(await still.locator('#play').isVisible(), 'reduced motion shows a still picture and a play button');
  await still.context().close();
}

async function geographyPage(width, height) {
  const page = await newPage(width, height), name = width + '×' + height;
  await page.goto(base + '/geografi.html#klima-lokal-sirkulasjon');
  const frame = await (await page.waitForSelector('#local-circulation-frame[src]')).contentFrame();
  await frame.waitForSelector('html[data-ready]');
  for (let i = 0; i < 7; i++) {
    const stages = await frame.evaluate(k => LS.scenes[k].stages?.length || 1, i);
    for (let s = 0; s < stages; s++) {
      const over = await frame.evaluate(([k, stage]) => {
        LS.app.open(k, stage);
        const aside = document.querySelector('aside'), doc = document.documentElement;
        return [aside.scrollHeight - aside.clientHeight, doc.scrollHeight - innerHeight, doc.scrollWidth - innerWidth];
      }, [i, s]);
      assert.ok(over.every(v => v <= 0), `${name}: step ${i + 1}.${s + 1} fits (${over})`);
    }
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), name + ': no page scrolling');
  await page.context().close();
}

async function hostIntegration() {
  const page = await newPage(1366, 768);
  await page.goto(base + '/geografi.html#klima-fagstoff');
  await page.waitForFunction(() => typeof showContent === 'function');
  const host = page.locator('#local-circulation-frame'), menu = page.locator('#geography-navigation .submenu-item');
  assert.equal(await host.getAttribute('src'), null, 'the model loads only when it is opened');
  const labels = await menu.allTextContents();
  assert.equal(labels.indexOf('Lokal sirkulasjon'), labels.indexOf('Global sirkulasjon') - 1, 'the menu item is right above Global sirkulasjon');
  await menu.filter({hasText: 'Lokal sirkulasjon'}).click();
  const frame = await (await host.elementHandle()).contentFrame();
  await frame.waitForSelector('html[data-ready]');
  await page.locator('[data-info-trigger]').first().click();
  assert.equal(await page.locator('#of-info-title').textContent(), 'Lokal sirkulasjon');
  await page.keyboard.press('Escape');
  await page.locator('#dark-mode-toggle').click();
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'dark' && LS.app.dark);
  await page.locator('#dark-mode-toggle').click();
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'light' && !LS.app.dark);
  await menu.filter({hasText: 'Global sirkulasjon'}).click();
  await frame.waitForFunction(() => !LS.app.state.running);
  await menu.filter({hasText: 'Lokal sirkulasjon'}).click();
  await frame.waitForFunction(() => LS.app.state.running);
  await frame.locator('#back').click();
  assert.ok(await page.locator('#klima-fagstoff').evaluate(el => el.classList.contains('active')), 'the back link returns to Vær og klima');

  await page.setViewportSize({width: 390, height: 844});
  await page.evaluate(() => showContent('klima-lokal-sirkulasjon', null));
  const fits = () => page.waitForFunction(() => { const f = document.getElementById('local-circulation-frame'); return Math.abs(f.clientHeight - f.contentDocument.querySelector('.lab').getBoundingClientRect().height) < 3; });
  await frame.waitForFunction(() => document.documentElement.classList.contains('flow'));
  for (const step of [3, 6, 0]) { await go(frame, step); await fits(); }
  assert.ok(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone width inside the geography page');
  await page.context().close();
}

function menus() {
  const root = path.resolve(__dirname, '..');
  const files = ['geografi.html', 'assets/geography/quiz-assets/kart-meny.js', ...fs.readdirSync(path.join(root, 'geografi')).filter(f => f.endsWith('.html')).map(f => 'geografi/' + f)];
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    if (text.includes('klima-sirkulasjon')) assert.ok(text.includes('klima-lokal-sirkulasjon'), file + ' links to both circulation modules');
  }
}

(async () => {
  menus();
  browser = await chromium.launch({headless: true, ...(process.env.BROWSER_EXECUTABLE ? {executablePath: process.env.BROWSER_EXECUTABLE} : {})});
  const [, , kinds] = await Promise.all([airAndWind(), isobarsAndSystems(), tasks(), directPage(), hostIntegration()]);
  await Promise.all([[1920, 1080], [1536, 730], [1366, 768], [1366, 643]].map(size => geographyPage(...size)));
  await Promise.all([[1280, 720], [1280, 600], [1152, 720], [1024, 768]].map(size => geographyPage(...size)));
  await browser.close();
  assert.deepEqual(errors, []);
  assert.deepEqual([...new Set(outside)].filter(url => !url.includes('cloudflareinsights.com')), [], 'the module needs no outside files');
  console.log('Local circulation: physical directions, 100 generated tasks', JSON.stringify(kinds) + ', keyboard, touch, reduced motion, menus, theme, pause and eight screen sizes passed.');
})().catch(error => { console.error(error); process.exit(1); });
