const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium'}),errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1366,height:646}});await context.route('**/*',route=>{const url=route.request().url();if(/score-service(?:-[a-f0-9]+)?\.js/.test(url))return route.fulfill({contentType:'text/javascript',body:'window.GEO_SCORE_API="";'});return url.startsWith(base)||/^(data|blob):/.test(url)?route.continue():route.abort();});
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/geografi/stedsquiz.html');await page.locator('.places-visual-setup').waitFor();
  assert.equal(await page.locator('.places-pace-grid button').count(),2);assert.equal(await page.locator('.quiz-direction-grid button').count(),2);assert.equal(await page.locator('.quiz-question-preview').count(),2);assert.equal(await page.locator('.quiz-preview-options>span').count(),12);assert.equal(await page.locator('.places-setup .hs-button').count(),0);assert.equal(await page.locator('.places-catalog-link').getAttribute('href'),'/geografi/mapwiz-steder.html?quiz=steder');
  async function shot(name){if(process.env.LAYOUT_SCREENSHOTS){fs.mkdirSync(process.env.LAYOUT_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.LAYOUT_SCREENSHOTS,name+'.png')});}}
  for(const viewport of [{width:1366,height:646},{width:1280,height:720},{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(viewport);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(viewport.width>=1000){const box=await page.locator('.places-setup').boundingBox();assert(box.y>=0&&box.y+box.height<=viewport.height+1,'All choices fit a normal screen without scrolling');}await shot('places-menu-'+viewport.width);}
  await page.setViewportSize({width:1366,height:768});await page.locator('.quiz-page-theme').click();await page.waitForTimeout(220);assert(await page.locator('.places-pace-grid button').last().evaluate(el=>Math.max(...getComputedStyle(el).backgroundColor.match(/[0-9]+/g).map(Number))<120),'Unselected dark-mode cards stay dark');await shot('places-menu-dark');assert(await page.locator('body').evaluate(el=>el.classList.contains('dark-mode')));await page.locator('.quiz-page-theme').click();
  for(const [paceIndex,pace] of ['sudden','questions'].entries())for(const [directionIndex,submode] of ['desc-place-mc','place-desc-mc'].entries()){
   await page.locator('.places-pace-grid button').nth(paceIndex).click();await page.locator('.quiz-direction-grid button').nth(directionIndex).click();assert.equal(await page.locator('.world-pace').inputValue(),pace);assert.equal(await page.locator('.world-submode').inputValue(),submode);assert.equal(await page.locator('.places-pace-grid [aria-pressed=true]').count(),1);assert.equal(await page.locator('.quiz-direction-grid [aria-pressed=true]').count(),1);assert.match(await page.locator('.quiz-selection-summary').innerText(),paceIndex?/20/:/På rad/);
   await page.getByRole('button',{name:'Start',exact:true}).click();await page.locator('.world-option').first().waitFor();assert.equal(await page.locator('.world-option').count(),6);assert.deepEqual(await page.evaluate(()=>({mode:worldTrainerState.mode,pace:worldTrainerState.pace,submode:worldTrainerState.submode,target:worldTrainerState.target===Infinity?'infinite':worldTrainerState.target})),{mode:'places',pace,submode,target:paceIndex?20:'infinite'});assert.equal(await page.locator('.quiz-in-game-top-ten:visible').count(),1);await page.locator('.quiz-page-back').click();await page.locator('.places-visual-setup').waitFor();
  }
  await page.getByRole('button',{name:'English',exact:true}).click();await page.waitForFunction(()=>QuizLanguage.language==='en');assert.match(await page.locator('.places-catalog-link').innerText(),/Which places are included/);await shot('places-menu-english');await page.locator('.places-catalog-link').click();await page.waitForURL(base+'/geografi/mapwiz-steder.html?quiz=steder');
  await page.locator('#byer h2').waitFor();
  assert.equal(await page.locator('[data-catalog-topic] tbody tr').count(),887);
  assert.equal(await page.locator('#hovedsteder tbody tr').count(),200);
  assert.equal(await page.locator('#catalog-content tbody td div').count(),984);
  assert.equal(await page.locator('#mw-directory').isVisible(),false);
  await page.locator('#catalog-search').fill('Notre-Dame');
  assert.ok(await page.locator('#hovedsteder tr:visible').getByText('Paris',{exact:true}).count());
  await page.locator('#catalog-search').clear();
  await shot('places-study-en');
  await page.getByRole('button',{name:'Norsk',exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  await page.locator('#catalog-search').fill('Kalemegdan');
  await page.getByText('Beograd',{exact:true}).first().waitFor();
  await shot('places-study-no');
  await page.locator('#catalog-search').clear();
  assert.ok(await page.locator('#byer').getByText('Batman',{exact:true}).count());assert.deepEqual(errors,[]);console.log(JSON.stringify({forms:2,questionDirections:2,sixAnswerPreviews:true,settingsCombinations:4,desktopNoScroll:true,dark:true,english:true,mobile:true,catalogLink:true,errors}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
