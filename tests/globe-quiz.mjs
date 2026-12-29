// Serve the repository root on :8000 (or set BASE_URL), then node tests/globe-quiz.mjs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {rankValue, greatCircle, drawQuestions} from '../assets/geography/globe-quiz/game.js';
import targets from '../assets/geography/globe-quiz/targets.json' with {type:'json'};
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
// PAGE=/prototyper/globus/ tests the new globe. The default is the front page.
const path = process.env.PAGE || '/geografi.html', next = path.startsWith('/prototyper/');
const url = new URL(path, process.env.BASE_URL || 'http://127.0.0.1:8000');
const api = 'https://onlyfag-globe-quiz.jack-bonsak.workers.dev';
const flagTarget = targets.find(t => t.flag && t.name === 'Østerrike');
// The worker chooses a level before sampling that pool. Force 20 evenly spaced rolls
// and always favour the first eligible target, including the flag/country pair.
const country = targets.find(t=>t.name===flagTarget.name && t.category==='countries');
const pool = [flagTarget, country, ...targets.filter(t=>t.name!==flagTarget.name)];
// Fix the second draw off screen even when JB adds or reorders targets.
const easy=pool.filter(t=>t.level==='easy');
const cropped=easy.findIndex(t=>t.category==='countries'&&t.name==='Sør-Afrika');
assert(cropped>=0);
const state = {};
let rollIndex = 0;
function roll() {
  const index = rollIndex++;
  if(index===3)return (cropped+.5)/easy.length;
  return index%2 ? 0 : ((index/2)%20+.5)/20;
}
const first = drawQuestions(pool,40,state,roll);
const questions = first.concat(drawQuestions(pool,24,state,roll));
assert.equal(questions.length,64);
assert.equal(questions[0],flagTarget);
assert.deepEqual(['easy','medium','hard'].map(level=>first.filter(t=>t.level===level).length),[30,8,2]);
for (const [i,t] of questions.entries()) {
  assert(t.description?.trim());
  assert(!questions.slice(Math.max(i-10,0),i).some(r=>r.name===t.name),'Repeated place: '+t.name);
}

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

// Independent check on displayed kilometres and the mean. Home centres 47°N, 16°E.
const home = {lat:47,lon:16};
function distanceFrom({lat,lon}, guess) {
  const d = Math.PI/180;
  const h = Math.sin((lat-guess.lat)*d/2)**2 + Math.cos(guess.lat*d)*Math.cos(lat*d)*Math.sin((lon-guess.lon)*d/2)**2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(h));
}
const parseKm = text => Number(text.split('km')[0].replace(/\s/g,'').replace(',','.'));
// Never send a test score to a live service. Exercise the actual cross-origin fetch client.
async function mockScores(page, qualifies) {
  const calls = [];
  const token = 'a'.repeat(64);
  const rows = [
    {name:'Ida',count:50,mean:80}, {name:'Kai',count:21,mean:75},
    {name:'Sol',count:100,mean:350}, {name:'Eli',count:25,mean:800}, {name:'Kim',count:24,mean:950}
  ];
  const headers = {
    'access-control-allow-origin':url.origin,
    'access-control-allow-methods':'POST, GET, OPTIONS',
    'access-control-allow-headers':'Content-Type, Authorization'
  };
  let count = 0, sum = 0;
  await page.route('**/*', async route => {
    const req = route.request(), {origin,pathname} = new URL(req.url());
    if (origin !== api) return origin === url.origin ? route.continue() : route.abort();
    if (req.method()==='OPTIONS') return route.fulfill({status:204,headers});
    const body = req.postDataJSON();
    calls.push({pathname,method:req.method(),body});
    const reply = (json,status=200) => route.fulfill({json,status,headers});
    if (pathname==='/start') {
      count = sum = 0;
      return reply({token,questions:first,borders:body.borders},201);
    }
    if (pathname==='/scores') return reply({rows});
    if (req.headers().authorization!=='Bearer '+token) return route.fulfill({status:401,headers});
    if (pathname==='/borders') return reply({borders:true});
    if (pathname==='/name') return reply({name:body.name});
    if (pathname==='/batch' || pathname==='/finish') {
      for (const guess of body.guesses) sum += distanceFrom(questions[count++],guess);
      if (pathname==='/batch') return reply({count,questions:questions.slice(40,64)});
      const mine = {name:'',mean:sum/count,count,mine:true};
      return reply({borders:body.borders,rows:qualifies ? [...rows.slice(0,4),mine] : rows});
    }
    return route.fulfill({status:404,headers});
  });
  return path => calls.filter(c=>c.pathname===path);
}

// The WebGL 2 renderer streams tiles/. The fallbacks read the older detail/ atlas.
const streams = next && !!process.env.WEBGL;
const surface = streams ? 'tiles/2-' : 'detail/';
const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,
  args:process.env.WEBGL ? ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] : ['--disable-webgl']});
try {
  for (const viewport of [{width:1366,height:768},{width:360,height:740}]) {
    const mobile = viewport.width < 500;
    const page = await browser.newPage({viewport, reducedMotion:'reduce',hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
    const calls = await mockScores(page,!mobile);
    // Serve a local image for every satellite tile. No live imagery service is contacted.
    let satelliteRequests = 0;
    const tile = Buffer.from(await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').fillRect(0,0,256,256);
      return c.toDataURL().split(',')[1];
    }), 'base64');
    await page.route('https://tiles.maps.eox.at/**', route => {
      satelliteRequests++;
      return route.fulfill({contentType:'image/png',body:tile,headers:{'access-control-allow-origin':'*'}});
    });
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    const get = selector => page.locator(selector);
    const start = page.getByRole('button',{name:'Start geografiquiz'});
    const canvas = get('#earth-canvas'), panel = get('#earth-quiz'), finish = get('.eq-finish');
    const route = get('.earth-route'), line = route.locator('path').first();
    const arrow = route.locator('polygon'), correct = route.locator('g');
    const fits = async () => {
      await page.waitForFunction(() => {
        const el = document.getElementById('earth-quiz'), r = el.getBoundingClientRect();
        const view = el.parentElement.getBoundingClientRect();
        return r.left >= view.left && r.right <= view.right && r.top >= view.top &&
          r.bottom <= view.bottom && el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
      }, null, {timeout:2000});
    };
    await get('.earth-view.has-surface').waitFor();
    if (process.env.WEBGL) assert(await canvas.evaluate((el,type)=>!!el.getContext(type) && !el.previousElementSibling.matches('canvas'),next?'webgl2':'webgl'));
    assert.equal(await panel.count(),0);
    const box = await canvas.boundingBox();
    const x = box.x+box.width/2, y = box.y+box.height/2;
    const radius = .3728 * Math.min(box.width,box.height);
    async function markerAt(marker,x,y) {
      // The SVG is redrawn on the same animation frame as the globe.
      await page.evaluate(()=>new Promise(requestAnimationFrame));
      const point = await marker.evaluate(el=>{
        const {e,f} = el.getScreenCTM();
        return {x:e,y:f};
      });
      assert(Math.hypot(x-point.x,y-point.y)<1,'The quiz moved the camera');
    }
    // Globe options must stay inside the about dialog and cannot leak answers.
    const info = page.getByRole('button',{name:'Om denne siden'});
    const closeInfo = page.getByRole('button',{name:'Lukk sideinformasjon'});
    const borders = get('#globe-borders'), names = get('#globe-names');
    assert.equal(await get('.earth-credits,.earth-layers').count(),0);
    assert(!await borders.isVisible());
    const sourceLink=page.getByRole('link',{name:'Vis alle kartkilder'});
    assert(await sourceLink.isVisible());
    assert.equal(await sourceLink.innerText(),'EOX · Sentinel-2 · Mapzen'+(next?' · EC JRC/Google':''));
    assert(!await get('#globe-byline').isVisible());
    if(!mobile){
      await sourceLink.hover();
      await get('#globe-byline').waitFor();
      await page.keyboard.press('Escape');
      assert(!await get('#globe-byline').isVisible());
    }
    await sourceLink.click();
    assert(await get('#globe-sources').isVisible());
    await page.keyboard.press('Escape');
    await info.click();
    assert(await names.isDisabled());
    await get('#globe-options a').click();
    assert(await get('#globe-sources').isVisible());
    await page.keyboard.press('Escape');
    assert(await borders.isVisible());
    await borders.check();
    await names.check();
    assert(await get('#earth-quiz-start').isDisabled());
    await borders.uncheck();
    assert(!await names.isChecked() && await names.isDisabled());
    await get('#globe-plates').check();
    assert(await get('.plate-key').isVisible());
    await get('#globe-plates').uncheck();
    const points=get('#globe-points'), card=get('.globe-point-card');
    assert(!await points.isChecked());
    await points.check();
    await closeInfo.click();
    await card.waitFor({state:'attached'});
    await page.evaluate(()=>new Promise(requestAnimationFrame));
    if(mobile)await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    await card.waitFor();
    assert(await card.locator('strong').innerText());
    assert(await card.locator('.gp-body').innerText());
    const rect=await card.boundingBox();
    assert(rect.x>=box.x && rect.x+rect.width<=box.x+box.width && rect.y>=box.y && rect.y+rect.height<=box.y+box.height);
    await canvas.press('Escape');
    assert(!await card.isVisible());
    await canvas.press('Enter');
    await card.waitFor();
    const icon = await start.boundingBox();
    assert(icon.width <= 48 && icon.x >= box.x+box.width-70 && icon.y <= box.y+24);
    assert.equal(calls('/start').length,0);
    await start.click();
    await panel.waitFor();
    assert(await points.isDisabled() && !await points.isChecked());
    assert.equal(await card.count(),0);
    const flag = get('.eq-body img'), help = get('#eq-help');
    await flag.evaluate(el=>el.decode());
    assert.equal(calls('/start')[0].method,'POST');
    await fits();
    assert(!await start.isVisible());
    assert.equal(await flag.getAttribute('src'), flagTarget.flag);
    assert(!(await panel.innerText()).includes(flagTarget.name));
    assert.equal(await get('.eq-intro').innerText(),'Klikk på stedet i kartet.');
    async function tooltip(trigger, expected) {
      const before = await panel.boundingBox();
      if (mobile) await trigger.tap();
      else await trigger.hover();
      await help.waitFor();
      if (typeof expected==='string') assert((await help.innerText()).includes(expected));
      else assert.match(await help.innerText(),expected);
      assert.deepEqual(await panel.boundingBox(),before);
      const tip = await help.boundingBox();
      assert(tip.x >= box.x && tip.y >= box.y && tip.x+tip.width <= box.x+box.width && tip.y+tip.height <= box.y+box.height);
      if (mobile) await page.keyboard.press('Escape');
      else await page.mouse.move(x,y);
      await help.waitFor({state:'hidden'});
      assert(await panel.isVisible());
    }
    // The new panel shows the description. The front page has it as a tooltip.
    const fact = async (trigger,text) => next
      ? assert.equal(await get('.eq-fact').innerText(),text) : tooltip(trigger,text);
    await tooltip(get('.eq-info'),/elv/i);
    if (mobile) {
      await info.click();
      await borders.check();
      assert(await names.isDisabled());
      await borders.uncheck();
      await closeInfo.click();
      assert.equal(await get('.eq-borders').count(),0);
    }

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
      await page.waitForFunction(folder => performance.getEntriesByType('resource').some(e=>e.name.includes('physical-globe/'+folder)),surface);
      assert(await flag.isVisible() && !await route.isVisible());
      if(!streams)assert(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('physical-globe/detail/')).length<=16));
      await canvas.press('Home');
      // Project the actual flag target into the front hemisphere, beyond the old 2.25× limit.
      for (let i=0; i<10; i++) await canvas.press('=');
      assert.equal(await get('#earth-satellite,#earth-terrain').count(),0);
      const d = Math.PI/180, lat = flagTarget.lat*d, dl = (flagTarget.lon-16)*d;
      const dx = radius * 1.25**10 * Math.cos(lat)*Math.sin(dl);
      const dy = radius * 1.25**10 * (Math.sin(lat)*Math.cos(47*d)-Math.cos(lat)*Math.sin(47*d)*Math.cos(dl));
      await page.touchscreen.tap(x+dx,y-dy);
      await get('.eq-stats').waitFor();
      assert.equal(await get('#earth-overview').count(),0);
      assert.match(await get('.eq-intro').innerText(),/Sikt mot midten av området/);
      await markerAt(correct,x+dx,y-dy);
      assert(!await arrow.isVisible());
      assert(parseKm(await get('.eq-body strong').innerText()) < 9);
      await fits();
      await fact(get('.eq-place'),flagTarget.description);
      // tiles/ covers this zoom in the new renderer, without a live service.
      if(!streams)assert(satelliteRequests>0);
      await canvas.press('Home');
      assert.equal(await get('.eq-stats b').first().innerText(),'1');
      // The mobile run ends at 21 and misses the list. No name input is offered.
      await page.evaluate(() => {
        const el = document.getElementById('earth-canvas');
        for (let i=0; i<20; i++) {
          document.querySelector('.eq-next').click();
          el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
        }
      });
      await finish.tap();
      await get('#earth-quiz tbody tr').first().waitFor();
      await fits();
      assert.equal(await get('#earth-quiz tbody tr').count(),5);
      assert(!await get('.eq-info').isVisible());
      assert.equal(await get('#earth-quiz input').count(),0);
      assert.equal(calls('/finish')[0].body.guesses.length,21);
      assert.equal(calls('/finish')[0].body.borders,true);
      assert.equal(await get('.eq-category').innerText(),'Topp 5');
      assert.equal(calls('/name').length,0);
      await get('.eq-close').tap();
      assert(await start.isVisible());
      assert(await points.isChecked() && !await points.isDisabled());
      await card.waitFor({state:'attached'});
      await info.click();
      await points.uncheck();
      await closeInfo.click();
      assert.equal(await card.count(),0);
      if (!next) { // The prototype has no subject menu.
        await page.getByRole('button',{name:'Fagmeny'}).tap();
        await get('[data-nav-icon="map"]').tap();
        await get('[onclick*="kart-begreper"]').tap();
        await get('#kart-begreper').waitFor();
        assert(!await start.isVisible());
      }
    } else {
      const guesses = [];
      let sum = 0, checkedHorizon = false;
      for (let count=1; count<=41; count++) {
        let guess = home;
        if (count===1) await page.mouse.click(x,y);
        else {
          await get('.eq-next').click();
          assert(!await route.isVisible());
          if (count===2) {
            // Two identical steps, one on each side of Next, must use the same zoom and view.
            await canvas.press('ArrowRight');
            guess = {lat:47, lon:16+16/1.25**4};
          } else await canvas.press('Home');
          await canvas.press('Enter');
        }
        const target = questions[count-1], place = get('.eq-place');
        assert.equal(await place.innerText(),target.answer||target.name);
        if (count===1) assert.match(await get('.eq-intro').innerText(),/landet, elva eller fjellkjeden/);
        else assert.equal(await get('.eq-intro').count(),0);
        const distance = distanceFrom(target,guess);
        if (count===1) {
          await markerAt(route.locator(':scope > circle'),x,y);
          assert(await correct.isVisible() && !await arrow.isVisible());
          await fact(place,target.description);
          await line.waitFor();
          const path = await line.getAttribute('d');
          assert.match(path,/^M.*L/);
          await canvas.press('ArrowRight');
          await page.waitForFunction(d=>document.querySelector('.earth-route path').getAttribute('d')!==d,path);
          await page.mouse.click(x,y); // cannot count twice
          await canvas.press('Home');
          for (let i=0;i<4;i++) await canvas.press('=');
          await canvas.press('ArrowRight');
        } else if (count===2 || (!checkedHorizon && distance>10100)) {
          // The second destination is cropped at 2.44×. A later one is behind the globe.
          await markerAt(route.locator(':scope > circle'),x,y);
          assert(!await correct.isVisible());
          const tip = await arrow.boundingBox();
          assert(tip && tip.x>=box.x && tip.y>=box.y && tip.x+tip.width<=box.x+box.width && tip.y+tip.height<=box.y+box.height);
          if (count!==2) {
            assert(Math.abs(Math.hypot(tip.x+tip.width/2-x,tip.y+tip.height/2-y)-radius)<14);
            checkedHorizon=true;
          }
        }
        guesses.push(guess);
        sum += distance;
        const [n,mean] = await get('.eq-stats b').allTextContents();
        assert.equal(Number(n),count);
        assert(Math.abs(parseKm(await get('.eq-body strong').innerText())-distance)<=.5);
        assert(Math.abs(parseKm(mean)-sum/count)<=.5);
        assert.equal(await finish.isVisible(),count>20);
      }
      assert(checkedHorizon);
      await fits();
      await finish.click();
      const entry = get('.eq-current input');
      await entry.waitFor();
      assert(!await get('.eq-info').isVisible());
      await fits();
      assert(!await route.isVisible());
      const rows = get('#earth-quiz tbody tr');
      assert.equal(await rows.count(),5);
      assert.match(await rows.first().innerText(),/Ida.*50.*80 km/);
      assert.equal(await entry.inputValue(),'');
      assert(await entry.evaluate(el=>el===document.activeElement));
      for (const [path,offset,end] of [['/batch',0,24],['/finish',24,41]]) {
        assert.equal(calls(path).length,1);
        const [{method,body}] = calls(path);
        assert.equal(method,'POST');
        assert.deepEqual(Object.keys(body).sort(),['borders','guesses','offset']);
        assert.equal(body.borders,false);
        assert.equal(body.offset,offset);
        assert.equal(body.guesses.length,end-offset);
        body.guesses.forEach((g,i)=>{
          assert.deepEqual(Object.keys(g).sort(),['lat','lon']);
          close(g.lat,guesses[offset+i].lat);
          close(g.lon,guesses[offset+i].lon);
        });
      }
      const saved = page.waitForResponse(api+'/name');
      await entry.fill('Ada');
      await entry.press('Enter');
      await saved;
      assert.deepEqual(calls('/name').map(c=>c.body),[{name:'Ada'}]);
      await get('.eq-next').click();
      await flag.waitFor();
      assert(await get('.eq-info').isVisible());
      assert.equal(await get('.eq-intro').count(),0);
      assert(!await finish.isVisible());
      // Cross the date line between frames. The API only accepts ±180°.
      await page.evaluate(()=>{
        const el=document.getElementById('earth-canvas');
        const press=key=>el.dispatchEvent(new KeyboardEvent('keydown',{key}));
        press('Home');
        for(let i=0;i<21;i++) press('ArrowRight');
        press('=');
        press('Enter');
        for(let i=0;i<20;i++) {
          document.querySelector('.eq-next').click();
          press('Enter');
        }
      });
      await finish.click();
      await entry.waitFor();
      assert(calls('/finish')[1].body.guesses.every(g=>g.lon===-176 && g.lat===47));
      assert.equal(await entry.inputValue(),'');
      await get('.eq-close').click();
      assert.equal(calls('/name').length,1); // blank is already stored
      // Finishing, closing and reopening must preserve position and manual zoom.
      await start.click();
      await flag.waitFor();
      await canvas.press('ArrowRight');
      await canvas.press('Enter');
      const expected = distanceFrom(flagTarget,{lat:47, lon:-176+8/1.25});
      assert(Math.abs(parseKm(await get('.eq-body strong').innerText())-expected)<=.5);
      await get('.eq-close').click();
    }
    if(!mobile) {
      // A practice run has no rank session, even after enough answers to rank.
      const totals=()=>['/start','/borders','/batch','/finish','/name'].map(path=>calls(path).length);
      const initial=totals();
      const toggle=get('#globe-filter-toggle'),play=get('#globe-filter-play');
      await info.click();
      await borders.check();
      await names.check();
      await toggle.click();
      await play.waitFor(); // The filters are loaded on the first visit.
      assert.equal(await get('#globe-filters input:checked').count(),14);
      assert.doesNotMatch(await get('#globe-filters').innerText(),/Verdensdeler|Temaer|Antarktis|Arktis|Lagres ikke/);
      assert(!await get('#globe-visible-only').isChecked());
      const check=name=>page.getByRole('checkbox',{name,exact:true}).click();
      await check('Alle verdensdeler');
      assert(await play.isDisabled());
      await check('Afrika');
      await check('Alle temaer');
      assert(await play.isDisabled());
      await check('Byer');
      await play.click();
      await get('.eq-guessing').waitFor();
      const africanCities=new Set(targets.filter(t=>['cities','capitals'].includes(t.category)&&t.geo.startsWith('AF')).map(t=>t.name));
      for(let i=0;i<25;i++) {
        if(i)await get('.eq-next').click();
        assert(africanCities.has(await get('.eq-body').innerText()));
        await canvas.press('Enter');
        assert(!await finish.isVisible());
      }
      await get('.eq-close').click();
      assert.deepEqual(totals(),initial);
      await info.click();
      await toggle.click();
      await check('Alle temaer');
      await check('Alle verdensdeler');
      assert(await play.isDisabled());
      await check('Kun synlig kartutsnitt');
      await play.click();
      await get('.eq-guessing').waitFor();
      await canvas.press('Home');
      assert.equal(await get('.earth-view').evaluate(el=>getComputedStyle(el,'::after').content),'none');
      // Only Oceanian cities, with a tight view centred on Europe.
      for(let i=0;i<10;i++)await canvas.press('=');
      await info.click();
      await toggle.click();
      await check('Alle verdensdeler');
      await check('Oseania');
      await check('Alle temaer');
      await check('Byer');
      await play.click();
      await page.getByText('Flytt kartet eller zoom ut.').waitFor();
      for(let i=0;i<10;i++)await canvas.press('-');
      for(let i=0;i<9;i++)await canvas.press('ArrowDown');
      for(let i=0;i<16;i++)await canvas.press('ArrowRight');
      await get('.eq-guessing').waitFor();
      await get('.eq-close').click();
      assert.deepEqual(totals(),initial);
      await info.click();
      await toggle.click();
      await check('Alle verdensdeler');
      await check('Alle temaer');
      await check('Kun synlig kartutsnitt');
      await get('#globe-filter-back').click();
      await borders.uncheck();
      await closeInfo.click();
      await start.click();
      await flag.waitFor();
      const ranked=totals();
      assert.equal(ranked[0],initial[0]+1);
      await info.click();
      await toggle.click();
      await check('Områder');
      await check('Områder');
      await get('#globe-filter-back').click();
      await borders.check();
      await names.check();
      await closeInfo.click();
      await canvas.press('Enter');
      await get('.eq-close').click();
      assert.deepEqual(totals(),ranked);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Globe quiz: distance, ranking, interactions, batch, online top five and mobile navigation passed.');
} finally { await browser.close(); }
