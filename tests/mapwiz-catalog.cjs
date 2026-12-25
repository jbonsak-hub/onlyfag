/* Preserve the moved reference list, its legacy entry point and its readable
   search/theme/language behavior without contacting a public service. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),root=path.resolve(__dirname,'..');
const seed=JSON.parse(fs.readFileSync(path.join(root,'assets/geography/mapwiz-levels.json'),'utf8'));

const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium'}),errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1366,height:768}});await context.addInitScript(()=>localStorage.setItem('onlyfag-geo-language','no'));
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/jb/levels?*',route=>route.fulfill({json:{revision:7,values:seed.values}}));
  await page.goto(base+'/geografi.html');assert.equal(await page.locator('#verden-landformer').count(),0,'The reference list is removed from the geography hub');assert.equal(await page.locator('.sidebar .submenu-item').filter({hasText:/^Kjente steder$/}).count(),0,'The old hub menu entry is removed');
  await page.goto(base+'/geografi.html#verden-landformer');await page.waitForURL(base+'/geografi/mapwiz-steder.html');await page.locator('[data-catalog-topic]').first().waitFor();
  const rows=page.locator('[data-catalog-topic] tbody tr');
  const names=()=>rows.evaluateAll(list=>list.map(r=>r.cells[0].firstChild.textContent.trim()));
  const all=await names();
  assert.equal(await page.locator('#mw-directory').count(),0);
  assert.equal(all.length,new Set(all).size);
  assert.equal(all.length,1029);
  assert.equal(await page.locator('#catalog-count').innerText(),all.length+' steder');
  assert.equal(await page.locator('#hovedsteder tbody tr').count(),200);
  assert.equal(await page.locator('#land-og-flagg tbody tr').count(),139);
  assert.equal(await page.locator('#delstater-i-usa tbody tr').count(),50);
  assert.ok(all.includes('Georgia (USA)')&&all.includes('Georgia')&&all.includes('Jordanelva')&&all.includes('Jordan'));
  for(const name of ['Puncak Jaya','Alaska','Florida','Bali','Hiroshima','Tsjernobyl','Auschwitz','Angel Falls','Point Nemo'])assert.ok(all.includes(name),name);
  assert.ok(!all.includes('Konstantinopel'));
  const search=page.locator('#catalog-search');
  for(const [query,place] of [['Miklagard','Istanbul'],['Jorsal','Jerusalem'],['Anfield','Liverpool'],['Saigon','Ho Chi Minh-byen'],['Frankrike','Frankrike']]){
    await search.fill(query);assert.equal((await names())[0],place,query);
    if(query==='Miklagard')assert.match(await rows.first().locator('td').last().innerText(),/Miklagard/);
  }
  await search.clear();
  const topic=name=>page.locator('.catalog-topics').getByRole('button',{name,exact:true}).click();
  await topic('Nye');assert.equal(await rows.count(),9);
  for(const [i,n] of [4,5,0].entries()){
    await page.selectOption('#catalog-level',String(i));assert.equal(await rows.count(),n);
  }
  await page.selectOption('#catalog-level','');await search.fill('Zambia');assert.deepEqual(await names(),['Kazungula']);
  await search.clear();await page.selectOption('#catalog-level','');
  await topic('Hovedsteder');assert.equal(await rows.count(),200);
  await topic('Alle');assert.deepEqual(await names(),all);

  await search.fill('Jostedalsbreen');assert((await names()).includes('Jostedalsbreen'));
  await page.locator('#catalog-search').fill('not-a-real-place-qa');assert(await page.locator('#catalog-empty').isVisible());assert.equal(await page.locator('tbody tr:visible').count(),0);
  await page.locator('#catalog-search').clear();assert.equal(await page.locator('tbody tr:visible').count(),all.length);
  await page.locator('.quiz-page-theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');assert.equal(await page.evaluate(()=>localStorage.getItem('geoDarkMode')),'1');
  await page.getByRole('button',{name:'English',exact:true}).click();await page.waitForFunction(()=>QuizLanguage.language==='en');assert.equal(await page.locator('h1').innerText(),'Places');assert.equal(await page.locator('#byer h2').innerText(),'Cities');assert.match(await page.locator('[data-catalog-topic]').first().locator('h2').innerText(),/Rivers/);assert.equal(await page.locator('#catalog-count').innerText(),all.length+' places');await page.locator('#catalog-search').fill('Nile');assert(await page.locator('tbody tr:visible').count()>0,'Search follows displayed English place names');await page.locator('#catalog-search').clear();
  await page.setViewportSize({width:390,height:844});
  assert(await page.locator('#catalog-topic').isVisible());
  await page.selectOption('#catalog-topic','Nye');assert.equal(await rows.count(),9);
  await page.reload();await page.locator('#nye').waitFor();assert.equal(await rows.count(),9);
  await page.selectOption('#catalog-topic','');assert.equal(await rows.count(),all.length);
  assert.equal(new Set(await names()).size,all.length);
  for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(viewport);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Catalog fits the viewport width');if(process.env.LAYOUT_SCREENSHOTS){fs.mkdirSync(process.env.LAYOUT_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.LAYOUT_SCREENSHOTS,'catalog-'+viewport.width+'.png')});}}
  await page.locator('.catalog-back.catalog-bottom-back').click();await page.waitForURL(base+'/geografi/mapwiz.html');await page.locator('#mapwiz-level-slider').waitFor();assert.equal(await page.locator('.mapwiz-places-link').getAttribute('href'),'/geografi/mapwiz-steder.html');await page.locator('#geo-start-button').click();await page.evaluate(()=>MapWizPrototype.begin(Array.from({length:10},()=>MapWizPrototype.pools.get('capitals').find(t=>t.name==='Paris'))));await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const box=await page.locator('#geo-hud').boundingBox(),viewport=page.viewportSize();assert(Math.abs(box.x-Math.round(viewport.width*.047))<2,'Task starts at the requested left margin');assert(Math.abs(box.y-Math.min(viewport.height-box.height-8,Math.round(viewport.height*.72)))<2,'Task starts in the lower left');assert.deepEqual(errors,[]);
  console.log(JSON.stringify({catalogRows:all.length,unique:true,legacyRedirect:true,search:true,levels:true,topics:true,darkMode:true,english:true,mobile:true,errors}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
