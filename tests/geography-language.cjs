const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),cp=require('node:child_process');
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright'),root=path.resolve(__dirname,'..');
for(const script of ['build-quiz-language','build-geography-quiz-assets','build-statle-assets'])cp.execFileSync(process.execPath,[path.join(root,'scripts/'+script+'.cjs'),'--check']);
const server=http.createServer((req,res)=>{try{const file=path.join(root,new URL(req.url,'http://localhost').pathname);res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.json')?'application/json':file.endsWith('.webp')?'image/webp':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404);res.end('missing');}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';const browser=await pw.chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 try{
  const context=await browser.newContext({viewport:{width:1366,height:643}}),errors=[],external=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));await context.route('**/*',r=>{if(/score-service(?:-[a-f0-9]+)?\.js/.test(r.request().url()))return r.fulfill({contentType:'text/javascript',body:'window.GEO_SCORE_API="";'});if(r.request().url().startsWith(base)||/^(data|blob):/.test(r.request().url()))return r.continue();external.push(r.request().url());return r.abort();});
  const page=await context.newPage();page.setDefaultTimeout(7000);page.on('dialog',d=>d.dismiss());
  const shot=async name=>{if(process.env.LAYOUT_SCREENSHOTS){fs.mkdirSync(process.env.LAYOUT_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.LAYOUT_SCREENSHOTS,name+'.png')});}};
  const languageButton=page.locator('.geoquiz-language button');
  const checkLanguageButton=async target=>{
   assert.equal(await languageButton.count(),1,'Only the destination language has a flag button');
   assert.equal(await languageButton.getAttribute('data-quiz-language'),target);
   const label=target==='en'?'English':'Norsk';
   assert.equal(await languageButton.getAttribute('aria-label'),label);
   assert.equal(await languageButton.getAttribute('title'),label);
   assert.equal(await languageButton.getAttribute('aria-pressed'),null,'The destination flag is an action, not the selected language');
   assert.equal(await languageButton.locator('svg').count(),1);
   assert.equal(await languageButton.locator('svg').getAttribute('viewBox'),target==='en'?'0 0 60 30':'0 0 22 16','The flag matches the destination language');
  };
  await page.goto(base+'geografi.html#verden-quiz');
  await checkLanguageButton('en');await shot('overview-norwegian');
  assert.deepEqual(await page.locator('.geoquiz-copy strong').allTextContents().then(a=>a.slice(0,4)),['Flagg','Hovedsteder','Kart','Land']);
  await page.evaluate(()=>localStorage.setItem('geoHighscoresV1',JSON.stringify({'flags|world':[{name:'Norge',rank:[99],scoreText:'99 på rad',timeSec:10}]})));
  await page.getByRole('button',{name:'English',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.geoquiz-copy strong').textContent==='Flags');
  assert.deepEqual(await page.locator('.geoquiz-copy strong').allTextContents().then(a=>a.slice(0,4)),['Flags','Capitals','Map','Countries']);
  await checkLanguageButton('no');
  await languageButton.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>QuizLanguage.language==='no'&&document.querySelector('.geoquiz-copy strong').textContent==='Flagg');
  assert.equal(await page.evaluate(()=>localStorage.getItem('onlyfag-geo-language')),'no');await checkLanguageButton('en');
  await page.keyboard.press('Space');await page.waitForFunction(()=>QuizLanguage.language==='en'&&document.querySelector('.geoquiz-copy strong').textContent==='Flags');await checkLanguageButton('no');
  const subject=await page.locator('#klima-fagstoff').textContent();assert.match(subject,/klima/i,'Subject material is not translated');await shot('overview-english');
  await page.reload();assert.equal(await page.evaluate(()=>QuizLanguage.language),'en');await checkLanguageButton('no');
  await page.locator('.geoquiz-mode-row').first().click();await page.waitForURL('**/geografi/flaggquiz.html');assert.equal(await page.evaluate(()=>QuizLanguage.language),'en');assert.equal(await languageButton.count(),1,'Each quiz retains its language control');await checkLanguageButton('no');
  await page.locator('.quiz-page-back').click();await page.waitForURL('**/geografi.html#verden-quiz');assert.equal(await page.evaluate(()=>QuizLanguage.language),'en');await checkLanguageButton('no');assert.equal(await page.locator('.geoquiz-copy strong').first().textContent(),'Flags');
  await page.goto(base+'geografi/landquiz.html');await page.locator('.country-region-btn').first().click();await page.locator('#country-guess').fill('Germany');await page.locator('#country-guess').press('Enter');await page.waitForFunction(()=>document.querySelector('#country-found').textContent.includes('Germany'));assert.ok(await page.evaluate(()=>worldTrainerState.found.some(c=>c.country==='Tyskland')));
  await page.evaluate(()=>finishCountryMapQuiz(true));await page.waitForTimeout(50);assert.doesNotMatch(await page.locator('#country-map-complete').innerText(),/\b(Manglet|Velg|Poeng|Tid)\b/);
  const saved=await page.evaluate(()=>localStorage.getItem('geoHighscoresV1'));
  for(const mode of ['flags','capitals','places']){
   const files={flags:'flaggquiz',capitals:'hovedstadsquiz',places:'stedsquiz'};
   for(let direction=0;direction<2;direction++){
    await page.goto(base+'geografi/'+files[mode]+'.html');await page.locator('.quiz-direction-grid .streak-direction-btn').nth(direction).click();await page.getByRole('button',{name:'Start',exact:true}).click();
    const english=await page.locator('.world-card').innerText();assert.doesNotMatch(english,/\b(Hvilke[nt]?|Hva|Riktig|Feil|beskrivelse|hovedstaden)\b/);
    const correct=await page.evaluate(()=>worldTrainerState.current.options.findIndex(o=>worldTrainerState.current.isCorrect(o)));await page.locator('.world-option').nth(correct).click();assert.equal(await page.evaluate(()=>worldTrainerState.score),1);
    await page.waitForTimeout(20);assert.doesNotMatch(await page.locator('.world-feedback').innerText(),/\b(Riktig|Feil|tilhører)\b/);await page.evaluate(()=>endWorldTrainer('Du bommet.',false));await page.waitForTimeout(20);assert.doesNotMatch(await page.locator('.world-end').innerText(),/\b(Du|Tid|Spill|bommet|klarte)\b/);
   }
  }
  await page.goto(base+'geografi/jeopardy.html');await page.waitForFunction(()=>window.JBDirectory?.bank);const bank=await page.evaluate(()=>jeopardyCategories.map(cat=>({id:cat.id,questions:makeJeopardyQuestions(cat).map(q=>[QuizLanguage.translate(q.q||q.html.match(/<div>(.*?)<\/div>/)[1]),QuizLanguage.translate(q.a)])})));assert.ok(bank.every(c=>c.questions.length===5));for(const c of bank)for(const [q,a]of c.questions){assert.doesNotMatch(QuizEnglish(q),/\b(Hva|Hvilke[nt]?|Hvor|Forklar|Hvorfor|Hva heter)\b/,c.id);}
  // Some ordinary English words are also Norwegian geographic names.
  const islandClues=await page.evaluate(()=>{
   const original=JBDirectory.bank,random=Math.random;
   try{
    const names=['Auckland','Melbourne','Christchurch','Miami','Boston'];
    JBDirectory.bank={...original,targets:original.targets.filter(t=>t.type==='cities'&&names.includes(t.place))};
    Math.random=()=>.71;
    return makeJeopardyQuestions({id:'hovedsteder'}).map(q=>QuizLanguage.translate(q.q)).join(' ');
   }finally{JBDirectory.bank=original;Math.random=random;}
  });
  assert.match(islandClues,/North Island/);
  assert.match(islandClues,/South Island/);
  assert.doesNotMatch(islandClues,/Lake Victoria|North Iceland|South Iceland/);
  const addedJeopardy = await page.evaluate(()=>{
   const borders=jeopardyCategories.find(category=>category.id==='grenser');
   const flags=jeopardyCategories.find(category=>category.id==='flaggtrivia');
   return {values:makeJeopardyQuestions(borders).map(question=>question.value),
    first:makeJeopardyQuestions(borders)[0].q, flag:makeJeopardyQuestions(flags)[3]};
  });
  assert.deepEqual(addedJeopardy.values,[100,200,300,400,500]);
  assert.match(addedJeopardy.first,/second largest/);
  assert.match(addedJeopardy.flag.q,/white dragon/);
  assert.equal(addedJeopardy.flag.html,undefined);
  assert.equal(addedJeopardy.flag.a,'Bhutan.');
  for(const value of ['grenser','like-ord','flaggtrivia'])assert.equal(await page.locator('#jeopardy-category-picker input[value="'+value+'"]').count(),1);
  for(const id of ['hovedstadrekorder','naturrekorder','norden-og-ord']){
   assert.equal(await page.locator('#jeopardy-category-picker input[value="'+id+'"]').count(),0);
  }
  assert.equal(await page.getByRole('checkbox',{name:'Cities and capitals',exact:true}).count(),1);
  const curriculum=page.locator('#jeopardy-category-picker details');
  const curriculumToggle=curriculum.locator('summary');
  assert.equal((await curriculumToggle.textContent()).trim(),'Curriculum categories');
  assert.equal(await curriculum.locator('input:visible').count(),0);
  await curriculumToggle.click();
  await curriculum.locator('input').first().check();
  await curriculumToggle.click();
  assert.match(await curriculumToggle.textContent(),/\(1\)/,'a selected curriculum category is still counted when folded');
  const mixedBoards=await page.evaluate(()=>{
   const originalRandom=Math.random;
   let seed=8145;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   try{
    return ['no','en'].map(language=>{
     QuizLanguage.setLanguage(language);
     const category=id=>jeopardyCategories.find(cat=>cat.id===id);
     const details={unique:true,names:false,countries:false,cityClue:false,lakeClue:false,historyClue:false};
     for(let i=0;i<40;i++){
      const cities=makeJeopardyQuestions(category('hovedsteder'));
      details.unique &&= new Set(cities.map(q=>QuizLanguage.translate(q.q))).size===5;
      for(const clue of cities){
       const q=QuizLanguage.translate(clue.q);
       if(clue.topic && /^(Hva heter hovedstaden i|What is the capital of) /.test(q))details.names=true;
       if(clue.topic && /^(Hvilket land har|Which country has) /.test(q))details.countries=true;
       if(JSON.parse(clue.sourceId)[0]==='cities')details.cityClue=true;
      }
      const lakes=makeJeopardyQuestions(category('innsjoer')), history=makeJeopardyQuestions(category('historiske-navn'));
      if(lakes.every(q=>JSON.parse(q.sourceId)[0]==='lakes')&&lakes[3].level===1)details.lakeClue=true;
      if(history.every(q=>JSON.parse(q.sourceId)[0]==='historical')&&history[4].level===2)details.historyClue=true;
     }
     return details;
    });
   }finally{Math.random=originalRandom;}
  });
  for(const board of mixedBoards)assert.deepEqual(board,{unique:true,names:true,countries:true,cityClue:true,lakeClue:true,historyClue:true});
  const placeCount=await page.evaluate(()=>JBDirectory.bank.items.length);
  function QuizEnglish(text){return text;}
  assert.equal(await page.evaluate(()=>GEO_QUIZ_EN.academic.klima.length),15);
  await page.locator('.team-name').first().fill('Norge');for(let i=0;i<3;i++)await page.locator('#jeopardy-category-picker input').nth(i).check();await page.locator('[onclick="startJeopardyGame()"]').click();assert.equal(await page.locator('.score-card strong').first().innerText(),'Norge','Custom team names stay unchanged');assert.equal(await page.locator('.score-card strong').nth(1).innerText(),'Team 2');await page.locator('.jeopardy-value').first().click();await page.getByRole('button',{name:'Show answer',exact:true}).click();assert.match(await page.locator('.jeopardy-value.done').first().evaluate(e=>getComputedStyle(e,'::after').content),/Used/);assert.match(await page.locator('#jeopardy-answer').evaluate(e=>getComputedStyle(e,'::before').content),/Answer/);
  await page.keyboard.press('Escape');
  await page.locator('button[onclick="returnToJeopardySetup()"]').click();
  await page.locator('#jeopardy-setup').waitFor();
  assert.equal(await curriculum.locator('input:visible').count(),0);
  assert.equal(await page.locator('#jeopardy-category-picker input:checked').count(),0);
  // All source descriptions have explicit English translations.
  assert.equal(await page.evaluate(()=>JBDirectory.bank.items.filter(p=>QuizLanguage.translate(p.explanation)===p.explanation).length),0);
  assert.equal(await page.evaluate(()=>{const pool=[{n:'Ceylon'},{n:'Seylon'},{n:'Paris'},{n:'Oslo'},{n:'London'},{n:'Madrid'}],options=makeOptions(pool[0],pool,x=>x.n,4);return new Set(options.map(o=>QuizLanguage.translate(o.n))).size===options.length;}),true,'No duplicate translated choices');
  await page.goto(base+'geografi/worldle.html');assert.equal(await page.locator('#worldle-answer').getAttribute('placeholder'),'Type a country …');await page.locator('#worldle-answer').fill(await page.evaluate(()=>QuizLanguage.name(worldTrainerState.target.country)));await page.locator('.worldle-guess-btn').click();assert.ok(await page.evaluate(()=>worldTrainerState.locked));await page.waitForTimeout(20);assert.doesNotMatch(await page.locator('#worldle-feedback').innerText(),/\b(Riktig|Du|landet|løst|Feil)\b/);
  for(const [file,mode]of [['globle','globle'],['travle','travle'],['tradle','tradle'],['geogrid','geogrid']]){
   await page.goto(base+'geografi/'+file+'.html');const frame=page.frames().find(f=>f!==page.mainFrame());await frame.waitForFunction(()=>window.QuizLanguage?.language==='en'&&document.documentElement.hasAttribute('data-kartlab-ready'));
   assert.equal(await frame.evaluate(()=>QuizLanguage.language),'en');
   if(mode==='globle'){await frame.evaluate(()=>{state.globle.target=findCountry('Germany');document.getElementById('globleGuess').value='Germany';submitGlobleGuess();});assert.equal(await frame.evaluate(()=>state.globle.solved),true);}
   if(mode==='tradle'){await frame.evaluate(()=>{const t=TRADLE_DATA.find(t=>QuizLanguage.name(t.country)!==t.country)||TRADLE_DATA[0];state.tradle.target=t;document.getElementById('tradleGuess').value=QuizLanguage.name(t.country);submitTradleGuess();});assert.equal(await frame.evaluate(()=>state.tradle.solved),true);}
   if(mode==='geogrid'){
    const languageRules=await frame.evaluate(()=>{const germany=GEO_GRID_COUNTRIES.find(m=>m.country==='Tyskland'),usa=GEO_GRID_COUNTRIES.find(m=>m.country==='USA'),p=geoCriterionPool();return {germanStartsT:p.find(c=>c.id==='nameT').test(germany),usaLong:p.find(c=>c.id==='longname').test(usa),englishLookup:geoFindAnswer('Germany')?.country};});assert.deepEqual(languageRules,{germanStartsT:false,usaLong:true,englishLookup:'Tyskland'});
    const answer=await frame.evaluate(()=>{let idx=state.geogrid.cells.findIndex(c=>c.some(m=>QuizLanguage.name(m.country)!==m.country));const m=state.geogrid.cells[idx].find(m=>QuizLanguage.name(m.country)!==m.country);return{idx,name:QuizLanguage.name(m.country)};});await frame.locator('.geogrid-cell').nth(answer.idx).click();await frame.locator('#geogridGuess').fill(answer.name);await frame.locator('#geogridGuess').press('Enter');assert.equal(await frame.evaluate(()=>state.geogrid.solved),1);
   }
   await page.waitForTimeout(30);assert.doesNotMatch(await frame.locator('#'+mode).innerText(),/\b(Riktig|Feil|hovedstad|Landet|Gjetninger|Nærmest|Vanskelig|Poeng|velg|finn|landet)\b/);console.log('PASS English',file);
  }
  await page.goto(base+'geografi/statle.html');await page.locator('#start:enabled').click();assert.equal(await page.locator('#targetVerb').innerText(),'Click on');assert.equal(await page.locator('#feedback').innerText(),'');
  for(const viewport of [{width:390,height:844},{width:360,height:740},{width:844,height:390}]){
   await page.setViewportSize(viewport);await page.goto(base+'geografi/mapwiz.html');await page.locator('#mapwiz-level-slider').waitFor();await page.locator('[data-mapwiz-level=easy]').click();await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
   const visible=await page.locator('#geo-start-button').evaluate(el=>{const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.y>=0&&r.bottom<=innerHeight&&(top===el||el.contains(top));});assert.ok(visible,'Start stays visible after scrolling '+viewport.width);await shot('mapwiz-start-'+viewport.width);await page.locator('#geo-start-button').click();await page.evaluate(()=>MapWizPrototype.begin(MapWizPrototype.pools.get('place:Norge').slice(0,10)));assert.equal(await page.evaluate(()=>geoGuessrState.rounds.length),10);assert.equal(await page.evaluate(()=>geoGuessrState.norwayOnly),false);assert.equal(await page.locator('[data-no-frame]').count(),0);await page.evaluate(()=>{const t=geoGuessrState.rounds[geoGuessrState.index],r=document.querySelector('.geo-world-content').getBoundingClientRect(),p=geoToPercent(t.lat,t.lon);geoMapClick({clientX:r.left+p.x/100*r.width,clientY:r.top+p.y/100*r.height});});await page.waitForTimeout(20);assert.doesNotMatch(await page.locator('.geo-feedback').innerText(),/\b(unna|geografi|tidsbonus|poeng)\b/);if(viewport.width===390){for(let i=1;i<10;i++){await page.locator('.geo-next-button').click();await page.evaluate(()=>{const t=geoGuessrState.rounds[geoGuessrState.index],r=document.querySelector('.geo-world-content').getBoundingClientRect(),p=geoToPercent(t.lat,t.lon);geoMapClick({clientX:r.left+p.x/100*r.width,clientY:r.top+p.y/100*r.height});});}await page.locator('.geo-next-button').click();assert.equal(await page.locator('.prototype-results tbody tr').count(),10);assert.deepEqual(await page.locator('.prototype-results th').allTextContents(),['Place','Distance pts','Time pts']);}
   await page.goto(base+'geografi/flaggquiz.html');await page.getByRole('button',{name:'Start',exact:true}).click();
   for(const code of ['fr','ch','np']){
    await page.locator('.world-prompt').evaluate((el,code)=>{const c=getWorldData().countries.find(c=>c.flagCode===code);el.innerHTML=flagHtml(c,135);},code);await page.locator('.world-prompt img').evaluate(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;}));
    const image=await page.locator('.world-prompt img').evaluate(img=>({rect:img.getBoundingClientRect().toJSON(),native:[img.naturalWidth,img.naturalHeight],bg:getComputedStyle(img).backgroundColor,padding:getComputedStyle(img).padding}));assert.ok(image.native[0]>0,"Flag image loads: "+code);assert.ok(Math.abs(image.rect.width/image.rect.height-image.native[0]/image.native[1])<.02,'Flag has its natural ratio '+code);assert.equal(image.bg,'rgba(0, 0, 0, 0)');assert.equal(image.padding,'0px');if(code==='np')assert.ok(Math.abs(image.native[0]/image.native[1]-71.571/87.246)<.02,'Nepal uses the tightly framed official flag proportions');
   }await shot('flag-mobile-'+viewport.width);
  }
  await page.goto(base+'geografi.html#verden-quiz');await checkLanguageButton('no');await page.getByRole('button',{name:'Norsk',exact:true}).click();await page.waitForFunction(()=>QuizLanguage.language==='no'&&document.querySelector('.geoquiz-copy strong').textContent==='Flagg');await checkLanguageButton('en');await page.reload();assert.equal(await page.evaluate(()=>QuizLanguage.language),'no');assert.equal(await page.evaluate(()=>localStorage.getItem('onlyfag-geo-language')),'no');await checkLanguageButton('en');await page.goto(base+'geografi/hovedstadsquiz.html');assert.equal(await page.evaluate(()=>QuizLanguage.language),'no');assert.equal(await page.locator('.world-setup h3').innerText(),'Hovedsteder');assert.equal(await page.evaluate(()=>localStorage.getItem('geoHighscoresV1')),saved,'Language does not modify highscore storage');
  assert.deepEqual(errors,[]);assert.ok(external.every(u=>!u.includes('translate')));console.log(JSON.stringify({languages:2,singleDestinationFlag:true,keyboardToggle:true,persistedReturnNavigation:true,places:placeCount,academicEnglish:84,englishAnswers:true,gridLanguageRules:true,mobileStart:true,naturalFlagRatio:true,errors}));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
