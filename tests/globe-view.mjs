// Camera, tile choice and the quiz's calm camera movement.
// Serve the repository root on :8000 (or set BASE_URL), then node tests/globe-view.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {angle, flight, overhead} from '../assets/geography/physical-globe/camera.js';
import {select} from '../assets/geography/physical-globe/tiles.js';
import {inView, closeUp} from '../assets/geography/globe-quiz/quiz.js';
import {greatCircle} from '../assets/geography/globe-quiz/game.js';
import targets from '../assets/geography/globe-quiz/targets.json' with {type:'json'};

const d = Math.PI/180;
const url = new URL('/geografi.html', process.env.BASE_URL || 'http://127.0.0.1:8000');

test('Flights start and end exactly and take the short way over the date line', () => {
  for (const [from,to] of [
    [{lat:47*d,lon:16*d,zoom:1},{lat:-34*d,lon:18*d,zoom:300}],
    [{lat:10*d,lon:175*d,zoom:4},{lat:-10*d,lon:-175*d,zoom:4}],
    [{lat:0,lon:0,zoom:2},{lat:0,lon:0,zoom:2}]
  ]) {
    const path = flight(from,to), last = path.view(1);
    assert(path.duration>=0 && Number.isFinite(path.duration));
    for (const [view,end] of [[path.view(0),from],[last,to]]) {
      assert(angle(view,end)<1e-5);
      assert(Math.abs(view.zoom/end.zoom-1)<1e-5);
    }
    let travelled = 0;
    for (let i=1; i<=50; i++) travelled += angle(path.view((i-1)/50),path.view(i/50));
    assert(travelled<angle(from,to)*1.02+1e-4,'a flight must not take a detour');
  }
});

test('The sun stands over the tropics at the solstices and near Greenwich at noon', () => {
  const summer = overhead(new Date('2026-06-21T12:00:00Z')), winter = overhead(new Date('2026-12-21T12:00:00Z'));
  assert(Math.abs(summer.lat-23.4)<.3 && Math.abs(winter.lat+23.4)<.3);
  assert(Math.abs(summer.lon)<2);
  assert(Math.abs(overhead(new Date('2026-06-21T18:00:00Z')).lon+90)<2);
});

test('Tile choice covers the view with a bounded number of tiles', () => {
  for (const [zoom,width,height] of [[1,1100,768],[6,2200,1536],[200,2200,1536],[3,3840,2160],[60,390,800]]) {
    for (const lat of [0,60*d,-80*d]) {
      const tiles = select({lat,lon:3.1,radius:.3728*Math.min(width,height)*zoom,width,height},{sharp:1.12,max:13});
      assert(tiles.length>0 && tiles.length<450,`${tiles.length} tiles at zoom ${zoom}`);
    }
  }
});

test('Hidden places are recognised, and every quiz place has a close-up', () => {
  const at = (lat,lon) => [Math.cos(lat*d)*Math.cos(lon*d),Math.cos(lat*d)*Math.sin(lon*d),Math.sin(lat*d)];
  const view = {lat:47*d,lon:16*d,radius:280,width:1000,height:760};
  assert(inView(at(47,16),view));
  assert(inView(at(0,20),view));
  assert(!inView(at(-47,-164),view),'behind the globe');
  assert(!inView(at(47,16),{...view,radius:20000,lon:30*d}),'outside the picture');
  assert(!inView(at(47,16),{...view,blocked:[{left:400,right:700,top:300,bottom:500}]}),'under the panel');
  for (const target of targets) assert(closeUp(target)>=1 && closeUp(target)<=512,target.name);
});

test('An answer moves the camera only when it is out of sight, and Next returns', async t => {
  const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:1000,height:640},serviceWorkers:'block'});
  page.setDefaultTimeout(12000);
  const named = name => targets.find(t=>t.category==='countries' && t.name===name);
  const questions = ['Østerrike','Australia','Frankrike','Østerrike'].map(named);
  await page.route('**/*', route => {
    const {origin,pathname} = new URL(route.request().url());
    if (pathname==='/start') return route.fulfill({status:201,headers:{'access-control-allow-origin':url.origin,
      'access-control-allow-headers':'Content-Type, Authorization'},json:{token:'a'.repeat(64),questions,borders:false}});
    return origin===url.origin ? route.continue() : route.abort();
  });
  const errors = [], live = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('tiles.maps.eox.at'))live.push(r.url());});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const get = selector => page.locator(selector), canvas = get('#earth-canvas');
  await get('.earth-view.has-surface').waitFor();
  assert(await canvas.evaluate(el=>!!el.getContext('webgl2')));
  await get('#earth-quiz-start').click();
  await get('.eq-guessing').waitFor();
  const box = await canvas.boundingBox(), centre = {x:box.x+box.width/2,y:box.y+box.height/2};
  const offCentre = selector => get(selector).evaluate((el,{x,y}) => {
    const {e,f} = el.getScreenCTM();
    return Math.hypot(e-x,f-y);
  },centre);
  const still = async () => {
    for (let last,path; ; last=path) {
      path = await get('.earth-route path').first().getAttribute('d');
      if (path && path===last) return;
      await page.waitForTimeout(300);
    }
  };
  // A guess in the middle of the picture tells where the camera points.
  const guess = async (target,from={lat:47,lon:16}) => {
    await page.mouse.click(centre.x,centre.y);
    await get('.eq-stats').waitFor();
    assert.equal(await get('.eq-place').innerText(),target.name);
    assert.equal(await get('.eq-fact').innerText(),target.description);
    const shown = Number((await get('.eq-spoken').textContent()).split('km')[0].replace(/\s/g,'').replace(',','.'));
    assert(Math.abs(shown-greatCircle(from,target).distance)<12,`${shown} km to ${target.name}`);
    await still();
    assert.equal(await get('.eq-body strong > [aria-hidden]').textContent(),await get('.eq-spoken').textContent());
  };
  const next = async () => {
    await get('.eq-next').click();
    await page.waitForTimeout(2500);
  };
  const mark = '.earth-route > circle', place = '.earth-route g';
  await guess(questions[0]);
  assert(await offCentre(mark)<1.5,'a visible answer must not move the camera');
  await get('.eq-place').click();
  await page.waitForTimeout(400);
  await still();
  assert(await offCentre(place)<2,'«Se stedet» centres the place');
  await next();
  await guess(questions[1]);
  assert(await offCentre(mark)>40,'an answer behind the globe must be shown');
  assert(await get(place).isVisible() && !await get('.earth-route polygon').isVisible());
  await next();
  await guess(questions[2]);
  await next();
  for (let i=0; i<17; i++) await canvas.press('=');
  await page.waitForTimeout(900);
  assert(live.length>0,'close-ups fetch live satellite tiles');
  assert.deepEqual(errors,[]);
});
