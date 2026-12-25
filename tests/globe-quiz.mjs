// Serve the repository root on :8000 (or set BASE_URL), then node tests/globe-quiz.mjs.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL('/geografi.html', process.env.BASE_URL || 'http://127.0.0.1:8000');
const assets = new URL('../assets/geography/globe-quiz/', import.meta.url);
const seed = JSON.parse(readFileSync(new URL('../mapwiz-levels.json', assets)));
const previous = JSON.parse(readFileSync(new URL('targets.json', assets)));
const html=readFileSync(new URL('../geografi.html',import.meta.url),'utf8');
const symbolsPath=html.match(/src="(assets\/geography\/quiz-assets\/map-symbols-[^"]+\.js)"/)[1];
const context={window:{}};
runInNewContext(readFileSync(new URL('../'+symbolsPath,import.meta.url),'utf8'),context);
const symbols=context.window.MapSymbols;
const script = readFileSync(new URL('quiz.js', assets));
const {rankValue, greatCircle, normalTargets} = await import('data:text/javascript;base64,' + script.toString('base64'));
const key = 'onlyfag.globeQuiz.top5.v1';
const targets = normalTargets(seed,seed.values,symbols);
const expectedNormal=seed.ids.map(id=>JSON.parse(id)).filter((_,i)=>seed.values[i]==='0');
assert.equal(targets.length,expectedNormal.length+expectedNormal.filter(t=>t[0]==='flags').length);
for (const item of previous) {
  const match=targets.find(t=>t.category===item.category && t.name===item.name);
  if (match) assert.deepEqual(match,item);
}
const all=normalTargets(seed,'0'.repeat(seed.ids.length),symbols);
assert.equal(all.filter(t=>t.category==='states').length,50);
assert.equal(all.filter(t=>t.flag).length,119);
assert.equal(all.filter(t=>t.category==='countries').length,119);
assert.deepEqual(normalTargets(seed,'garbage',symbols),targets);
const flagTarget = targets.find(t => t.flag && t.name === targets.at(-1).name);
assert(flagTarget && targets.at(-1).category === 'countries');

assert(rankValue({count:50,mean:80}) < rankValue({count:20,mean:75}));
assert(rankValue({count:5000,mean:90}) > rankValue({count:21,mean:75}));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-6, actual + ' ≠ ' + expected);
for (const [from, to, angle] of [
  [[0,179],[0,-179],2], [[90,0],[0,113],90], [[0,0],[0,180],180], [[53,4],[53,4],0]
]) {
  const point = ([lat,lon]) => ({lat,lon});
  const arc = greatCircle(point(from),point(to));
  close(arc.distance, angle * Math.PI/180 * 6371.0088);
  for (const xyz of arc.points) close(Math.hypot(...xyz),1);
  assert(Number.isFinite(arc.fit + arc.lat + arc.lon));
}

// Independent check on the displayed kilometres and mean. Home centres 47°N, 16°E.
function fromHome({lat,lon}) {
  const d = Math.PI/180;
  const h = Math.sin((lat-47)*d/2)**2 + Math.cos(47*d)*Math.cos(lat*d)*Math.sin((lon-16)*d/2)**2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(h));
}
const parseKm = text => Number(text.split('km')[0].replace(/\s/g,'').replace(',','.'));
const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,
  args:process.env.WEBGL ? ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] : ['--disable-webgl']});
try {
  for (const viewport of [{width:1366,height:768},{width:360,height:740}]) {
    const mobile = viewport.width < 500;
    const page = await browser.newPage({viewport, reducedMotion:'reduce',hasTouch:mobile,isMobile:mobile});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*', route => new URL(route.request().url()).origin === url.origin ? route.continue() : route.abort());
    let rounds=0;
    await page.route('**/jb/levels',route=>{
      rounds++;
      if (rounds===1) return route.abort();
      return route.fulfill({json:{revision:2,values:seed.ids.map(id=>JSON.parse(id)[0]==='states'?'0':'2').join('')}});
    });
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    const get = selector => page.locator(selector);
    const start = page.getByRole('button',{name:'Start geografiquiz'});
    const canvas = get('#earth-canvas'), panel = get('#earth-quiz'), finish = get('.eq-finish');
    const route = get('.earth-route'), line = route.locator('path').first();
    const fits = async () => {
      await page.waitForFunction(() => {
        const el = document.getElementById('earth-quiz'), r = el.getBoundingClientRect();
        const view = el.parentElement.getBoundingClientRect();
        return r.left >= view.left && r.right <= view.right && r.top >= view.top &&
          r.bottom <= view.bottom && el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
      }, null, {timeout:2000});
    };
    await get('.earth-view.has-surface').waitFor();
    if (process.env.WEBGL) assert(await canvas.evaluate(el=>!!el.getContext('webgl') && !el.previousElementSibling.matches('canvas')));
    assert.equal(await panel.count(),0);
    const box = await canvas.boundingBox();
    const x = box.x+box.width/2, y = box.y+box.height/2;
    const icon = await start.boundingBox();
    assert(icon.width <= 48 && icon.x >= box.x+box.width-70 && icon.y <= box.y+24);
    // Force a flag, then prefer the last remaining item (the same country by name).
    const first = (targets.indexOf(flagTarget) + .5) / targets.length;
    await page.evaluate(r => { Math.random=()=>r; },first);
    await start.click();
    await panel.waitFor();
    await page.evaluate(() => { Math.random=()=>.99999; });
    await fits();
    assert(!await start.isVisible());
    const flag = get('.eq-body img');
    await flag.evaluate(el=>el.decode());
    assert.equal(await flag.getAttribute('src'), flagTarget.flag);
    assert(!(await panel.innerText()).includes(flagTarget.name));
    await get('.eq-info').click();
    assert.match(await get('#eq-help').innerText(),/elv/i);
    await fits();
    await page.keyboard.press('Escape');
    assert(!await get('#eq-help').isVisible() && await panel.isVisible());

    const handle = await get('.eq-handle').boundingBox();
    await page.mouse.move(handle.x+4,handle.y+4);
    await page.mouse.down();
    await page.mouse.move(box.x+25,box.y+25,{steps:4});
    await page.mouse.up();
    assert((await panel.boundingBox()).x < x-40);
    await page.mouse.click(box.x+box.width-10,box.y+10); // outside globe
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+42,y+16,{steps:4});
    await page.mouse.up();
    await page.mouse.wheel(0,-250);
    await canvas.press('+');
    assert(await flag.isVisible() && !await route.isVisible());
    await canvas.press('Home');
    if (mobile) {
      // Pinching must load only the visible tiles, and neither finger is an answer.
      const cdp=await page.context().newCDPSession(page);
      const pinch=(type,gap) => cdp.send('Input.dispatchTouchEvent',{type, touchPoints:gap ?
        [{x:x-gap,y,id:1},{x:x+gap,y,id:2}] : []});
      await pinch('touchStart',16);
      await pinch('touchMove',128);
      await pinch('touchEnd',0);
      await page.waitForFunction(() => performance.getEntriesByType('resource').some(e=>e.name.includes('physical-globe/detail/')));
      assert(await flag.isVisible() && !await route.isVisible());
      assert(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('physical-globe/detail/')).length<=16));
      await canvas.press('Home');
      // Project the actual flag target into the front hemisphere, beyond the old 2.25× limit.
      for (let i=0; i<10; i++) await canvas.press('=');
      const d = Math.PI/180, lat = flagTarget.lat*d, dl = (flagTarget.lon-16)*d;
      const radius = .3728 * Math.min(box.width, box.height) * 1.25**10;
      const dx = radius * Math.cos(lat)*Math.sin(dl);
      const dy = radius * (Math.sin(lat)*Math.cos(47*d)-Math.cos(lat)*Math.sin(47*d)*Math.cos(dl));
      await page.touchscreen.tap(x+dx,y-dy);
      await get('.eq-stats').waitFor();
      assert(parseKm(await get('.eq-body strong').innerText()) < 9);
      await fits();
      await get('.eq-close').tap();
      assert(await start.isVisible());
      await page.getByRole('button',{name:'Fagmeny'}).tap();
      await get('[data-nav-icon="map"]').tap();
      await get('[onclick*="kart-begreper"]').tap();
      await get('#kart-begreper').waitFor();
      assert(!await start.isVisible());
    } else {
      const recent = [];
      let sum = 0;
      for (let count=1; count<=21; count++) {
        if (count===1) await page.mouse.click(x,y);
        else {
          await get('.eq-next').click();
          assert(!await route.isVisible());
          await canvas.press('Home');
          await canvas.press('Enter');
        }
        const name = await get('.eq-place').innerText();
        if (count===1) {
          assert.equal(name, flagTarget.name);
          await line.waitFor();
          const path = await line.getAttribute('d');
          assert.match(path,/^M.*L/);
          await canvas.press('ArrowRight');
          await page.waitForFunction(d=>document.querySelector('.earth-route path').getAttribute('d')!==d,path);
          await page.mouse.click(x,y); // cannot count twice
        }
        assert(!recent.slice(-10).includes(name), 'Repeated place: '+name);
        recent.push(name);
        const distance = fromHome(targets.find(t=>t.name===name));
        sum += distance;
        const [n,mean] = await get('.eq-stats b').allTextContents();
        assert.equal(Number(n),count);
        assert(Math.abs(parseKm(await get('.eq-body strong').innerText())-distance)<=.5);
        assert(Math.abs(parseKm(mean)-sum/count)<=.5);
        assert.equal(await finish.isVisible(),count>20);
      }
      await fits();
      const prior = [{count:21,mean:75},{count:50,mean:80},{count:100,mean:350},
        {count:25,mean:18000},{count:24,mean:19000}];
      await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,prior]);
      await finish.click();
      await fits();
      assert(!await route.isVisible());
      const rows = get('#earth-quiz tbody tr');
      assert.equal(await rows.count(),5);
      assert.deepEqual(await rows.first().locator('td').allTextContents(),['1','50','80 km']);
      assert.equal(await get('tr.eq-current td').nth(1).innerText(),'21');
      await get('.eq-next').click();
      await page.waitForFunction(()=>document.querySelector('.eq-category')?.textContent==='Delstat i USA');
      assert.equal(rounds,2);
      assert(!await finish.isVisible());
      await canvas.press('Enter');
      assert.equal(await get('.eq-stats b').first().innerText(),'1');
      await get('.eq-close').click();
      await page.reload();
      const saved = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
      assert.deepEqual(saved.map(r=>r.count),[50,21,100,21,25]);
      close(saved[3].mean,sum/21);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Globe quiz: distance, ranking, interactions, 21 guesses, local top five and mobile navigation passed.');
} finally { await browser.close(); }
