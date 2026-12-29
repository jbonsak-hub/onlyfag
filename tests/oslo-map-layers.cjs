/* Terreng- og satellittlagene i Oslo-quizen ligger geografisk riktig bak områdene, og kartbytte endrer ikke runden. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const physicalManifest=JSON.parse(fs.readFileSync(path.join(root,'assets/geography/norway-relief.json'),'utf8')).regions.oslo.areas.main;
const map=JSON.parse(fs.readFileSync(path.join(root,'assets/geography/oslo-bydeler/oslo.json'),'utf8'));
const osloSymbols=JSON.parse(fs.readFileSync(path.join(root,'assets/geography/oslo-bydeler/symbols.json'),'utf8'));
const municipalSymbols=JSON.parse(fs.readFileSync(path.join(root,'assets/geography/map-symbols/manifest.json'),'utf8')).municipalities;
for(const state of map.states.filter(s=>s.boundaryType==='borough'||s.n==='Sentrum'))assert.equal(osloSymbols[state.n]?.type,'logo',state.n+' uses the shared official Oslo identity');
for(const name of ['Eiksmarka','Jar','Lysaker'])assert.equal(osloSymbols[name]?.src,municipalSymbols['3201'],name+' identifies its actual municipality, Bærum');
for(const symbol of Object.values(osloSymbols))assert.ok(fs.existsSync(path.join(root,symbol.src)),symbol.src+' is locally hosted');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+'/'))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const landmarks=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/oslo-photo-landmarks.json'),'utf8')).points;
const projection={};vm.runInNewContext(fs.readFileSync(path.join(root,'assets/geography/wgs84-raster.js'),'utf8'),projection);
for(const point of landmarks){const utm=projection.WGS84Raster.geographicToUTM(...point.lonlat),geographic=projection.WGS84Raster.utmToGeographic(...point.utm);assert.ok(Math.hypot(utm[0]-point.utm[0],utm[1]-point.utm[1])<.002,point.name+' forward projection agrees with independent pyproj reference to 2mm');assert.ok(Math.hypot(geographic[0]-point.lonlat[0],geographic[1]-point.lonlat[1])<1e-9,point.name+' inverse projection agrees with independent pyproj reference');}
const enhet=145000/1168,kart=([e,n])=>[16+(e-190000)/enhet,16+(6720000-n)/enhet]; // samme ramme som i quiz.js
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE}),errors=[];
 async function kontroller(viewport,runde){
  const context=await browser.newContext({viewport,hasTouch:viewport.width<700,reducedMotion:'reduce'});let nede=false,foto=0;
  await context.addInitScript(r=>localStorage.setItem('onlyfag-oslo-runde',r),runde);
  await context.route('**/*',route=>{
   const url=route.request().url();if(url.startsWith(base+'/')||/^(data|blob):/.test(url))return route.continue();
   const m=new URL(url).pathname.match(/World_Imagery\/MapServer\/tile\/(\d+)\/(\d+)\/(\d+)$/);if(new URL(url).hostname!=='wi.maptiles.arcgis.com'||!m)return route.abort();
   foto++;const [z,row,col]=m.slice(1).map(Number),span=180/2**z,w=-180+col*span,n=90-row*span,headers={'access-control-allow-origin':'*'};assert.ok(z<=22&&row<2**z&&col<2**(z+1));
   if(nede)return route.fulfill({status:503,contentType:'text/plain',headers,body:'nede'});
   const p=landmarks.map(p=>[(p.lonlat[0]-w)/span*256,(n-p.lonlat[1])/span*256]).filter(p=>p.every(v=>v>=-5&&v<=261));
   return route.fulfill({contentType:'image/svg+xml',headers,body:`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#516347"/>${p.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#f0f"/>`).join('')}</svg>`});
  });
  const page=await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/geografi/oslo-bydeler.html');await page.waitForFunction(()=>document.body.dataset.klar==='ja');
  const knapp=l=>page.locator(`[data-lag=${l}]`),bilder=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  for(const l of ['modell','terreng','satellitt']){const r=await knapp(l).boundingBox();assert.ok(r.width>=36&&r.height>=36);assert.ok(await knapp(l).getAttribute('aria-label'));assert.ok(await knapp(l).evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
  await page.locator('#start').click();await page.waitForFunction(()=>document.body.dataset.phase==='playing');await page.evaluate(()=>{OsloQuiz.velg(OsloQuiz.mål);});await page.waitForTimeout(750);
  const stand=()=>page.evaluate(()=>({mål:OsloQuiz.mål,kam:{...OsloQuiz.kam},ferdig:document.getElementById('completed').textContent,funnet:[...document.querySelectorAll('#states [data-band]')].map(e=>e.dataset.state+e.dataset.band)}));
  const ferdig=()=>page.waitForFunction(()=>[document.querySelector('#map'),...document.body.dataset.lupe==='ja'?[document.querySelector('#lupe>svg')]:[]].every(s=>{const q=OsloMapLayers.get(s)?.snapshot();return q&&q.mode==='satellite'&&!q.pending&&!q.failed&&q.tileCount;}));
  async function foto_ligger_riktig(){
   await ferdig();let r;for(let i=0;i<30;i++){await bilder();r=await page.evaluate(punkter=>{
    const port=document.getElementById('mapViewport'),c=port.querySelector(':scope>.oslo-live-basemap canvas'),ctx=c.getContext('2d'),f=c.width/port.clientWidth;
    return punkter.map(([navn,p])=>{const [x,y]=OsloQuiz.tilSkjerm(...p);if(x<8||y<75||x>port.clientWidth-8||y>port.clientHeight-8)return null;const d=ctx.getImageData(Math.round(x*f)-4,Math.round(y*f)-4,9,9).data;for(let i=0;i<d.length;i+=4)if(d[i]>220&&d[i+1]<60&&d[i+2]>220)return [navn,true];return [navn,false];}).filter(Boolean);
   },landmarks.map(p=>[p.name,kart(p.utm)]));if(r.length&&r.every(p=>p[1]))break;}
   assert.ok(r.length>=1,'Minst ett fastpunkt er synlig');assert.ok(r.every(p=>p[1]),'Fotoet følger UTM-fastpunktene: '+JSON.stringify(r));return r.length;
  }
  const før=await stand();
  await knapp('terreng').click();await page.waitForFunction(()=>{const i=document.querySelector('.map-basemap-layer:not([hidden]) img');return i?.complete&&i.naturalWidth;});await bilder();assert.deepEqual(await stand(),før);
  const t=await page.evaluate(()=>{const i=document.querySelector('#mapViewport>.map-basemap-layer img'),a=new DOMMatrix(getComputedStyle(i.parentElement).transform),m=document.getElementById('map').getScreenCTM(),r=document.getElementById('mapViewport').getBoundingClientRect();return {src:new URL(i.src).pathname,mål:[i.naturalWidth,i.naturalHeight],a:[a.a,a.d,a.e,a.f],m:[m.a,m.d,m.e-r.left,m.f-r.top]};});
  assert.equal(t.src,'/assets/geography/'+physicalManifest.image,'Terrenget er det lokale bildet uten navn');assert.deepEqual(t.mål,physicalManifest.pixelDimensions);assert.ok(t.a.every((v,i)=>Math.abs(v-t.m[i])<1),'Terreng og områder deler utsnitt');assert.equal(foto,0);
  await knapp('satellitt').click();let punkter=await foto_ligger_riktig();assert.deepEqual(await stand(),før);assert.ok(await page.locator('#mapViewport>.oslo-imagery-credit').isVisible(),'Bildekilden er synlig');
  await page.evaluate(()=>OsloQuiz.zoom(1.5));await page.waitForTimeout(100);punkter+=await foto_ligger_riktig();
  await knapp('modell').click();await page.evaluate(()=>OsloQuiz.zoom(2.3));await bilder();const s=await stand();nede=true;await knapp('satellitt').click();
  await page.waitForFunction(()=>/kunne ikke lastes/.test(document.querySelector('#mapViewport>.oslo-basemap-status').textContent));assert.deepEqual(await stand(),s);await knapp('modell').click();assert.ok(!(await page.locator('#mapViewport>.oslo-basemap-status').isVisible()));
  nede=false;await knapp('satellitt').click();await ferdig();assert.deepEqual(await stand(),s,'Nytt forsøk beholder runden');await context.close();return punkter;
 }
 try{const n=await Promise.all([kontroller({width:1366,height:768},'alle'),kontroller({width:390,height:844},'bydeler')]);assert.deepEqual(errors,[]);console.log('Kartlagene i Oslo er i orden. Fastpunkter kontrollert:',n.join(' og '));}
 finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
