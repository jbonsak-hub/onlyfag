/* Exercise native touch scrolling rather than Playwright's automatic scrollIntoView.
   All remote scores/sessions are local fixtures; no public results are created. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),root=path.resolve(__dirname,'..');
const shots=process.env.MOBILE_QUIZ_SCREENSHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{try{const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.writeHead(404).end();}});
const modes=[
 ['capitals','hovedstadsquiz',['.streak-start-btn','.quiz-setup-top-ten']],
 ['flags','flaggquiz',['.streak-start-btn','.quiz-setup-top-ten']],
 ['places','stedsquiz',['.streak-start-btn']],
 ['countries','landquiz',['.country-region-btn[data-region="africa"]']],
 ['mapwiz','mapwiz',['#geo-start-button','#mapwiz-show-top-ten']],
 ['jeopardy','jeopardy',['[onclick="startJeopardyGame()"]']],
 ['statle','statle',['#start']],['fylker','fylker',['#start']],
 ['kart','kart',['[data-map-region="seas"]']],['oslo','oslo-bydeler',['#start']],
 ['kommuner','kommuner',['.municipality-county-option[data-county="31"]']],
 ['worldle','worldle',['.quiz-mobile-answers button:last-child','.mobile-streak-shell .quiz-page-back']],
 ['globle','globle',['#globleStartRandom']],
 ['tradle','tradle',['.quiz-mobile-answers button:last-child','.mobile-streak-shell .quiz-page-back']],
 ['travle','travle',['#travleGuess']],['geogrid','geogrid',['.geogrid-cell']]
];
const framed=new Set(['globle','tradle','travle','geogrid']);
(async()=>{
 const {create,publicQuestion}=await import('../services/geography-scores/rules.mjs');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium'}),errors=[],results=[],boards=[],sessions=[];
 let gestureCount=0,tapCount=0;
 const cdpSessions=new WeakMap();
 async function cdp(page){if(!cdpSessions.has(page))cdpSessions.set(page,await page.context().newCDPSession(page));return cdpSessions.get(page);}
 async function context(viewport,{dark=true,online=false}={}){
  const c=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1'});
  await c.addInitScript(dark=>{if(!/^https?:$/.test(location.protocol))return;try{localStorage.setItem('onlyfag-geo-language','no');localStorage.setItem('geoDarkMode',dark?'1':'0');}catch{}},dark);
  await c.route('**/*',async route=>{
   const request=route.request(),url=request.url(),u=new URL(url);
   if(u.hostname==='onlyfag-geography-scores.jack-bonsak.workers.dev'){
    const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(online&&u.pathname==='/scores'){
     boards.push(JSON.parse(u.searchParams.get('config')));
     return route.fulfill({headers,contentType:'application/json',body:JSON.stringify({rows:Array.from({length:10},(_,i)=>({nickname:'Telefon'+String(i+1).padStart(2,'0'),score:20-i,time_ms:12000+i,created_at:1000+i}))})});
    }
    if(online&&u.pathname==='/session'){
     const cfg=JSON.parse(request.postData()),state=create(cfg,Date.now()),{requestId,...selectedConfig}=cfg;sessions.push(selectedConfig);
     return route.fulfill({status:201,headers,contentType:'application/json',body:JSON.stringify({token:'b'.repeat(64),config:state.config,question:publicQuestion(state),questions:state.plan,complete:false,total:0,index:0})});
    }
    return route.fulfill({status:503,headers,contentType:'application/json',body:'{"error":"unavailable"}'});
   }
   if(!online&&/score-service(?:-[a-f0-9]+)?\.js/.test(url))return route.fulfill({contentType:mime['.js'],body:'window.GEO_SCORE_API="";'});
   if(url.startsWith(base)){
    // Optional development-only override; normal runs exercise published asset paths.
    const m=u.pathname.match(/\/quiz-assets\/([^/]+)-[a-f0-9]{12}\.(js|css)$/);
    if(process.env.MOBILE_QUIZ_SOURCE_OVERRIDE==='1'&&m){const source=path.join(root,'assets/geography',m[1]+'.'+m[2]);if(fs.existsSync(source))return route.fulfill({contentType:mime['.'+m[2]],body:fs.readFileSync(source,'utf8')});}
    return route.continue();
   }
   return /^(data|blob):/.test(url)?route.continue():route.abort();
  });
  c.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));return c;
 }
 async function scope(page,mode){if(!framed.has(mode))return page;await page.waitForFunction(()=>!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-quiz-layout]'));return page.frames().find(f=>f!==page.mainFrame());}
 async function open(page,mode,file){await page.goto(base+'/geografi/'+file+'.html');await page.waitForTimeout(180);return scope(page,mode);}
 async function inspect(f,selector){return f.locator(selector).first().evaluate(el=>{
  const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return {rect:r.toJSON(),visible:r.width>0&&r.height>0,inside:r.y>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,reachable:!!top&&(top===el||el.contains(top)),disabled:!!el.disabled};
 });}
 async function swipe(page,down=false){
  const s=await cdp(page),{width,height}=page.viewportSize(),x=width*.68,start=height*(down?.24:.76),end=height*(down?.76:.24);
  await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start}]});
  for(let step=1;step<=9;step++)await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start+(end-start)*step/9}]});
  await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});gestureCount++;/* Let native inertia settle before using button coordinates. */await page.waitForTimeout(350);
 }
 async function reveal(page,f,selector){
  await f.locator(selector).first().waitFor({state:'visible'});let geometry;
  for(let attempt=0;attempt<10;attempt++){
   geometry=await inspect(f,selector);if(geometry.inside&&geometry.reachable)return geometry;
   await swipe(page,geometry.rect.y<0);
  }
  assert.fail('Native touch cannot reach '+selector+' at '+JSON.stringify(page.viewportSize())+': '+JSON.stringify(geometry));
 }
 async function tap(page,f,selector){
  let g=await reveal(page,f,selector);await page.waitForTimeout(180);const stable=await inspect(f,selector);g=stable.inside&&stable.reachable?stable:await reveal(page,f,selector);assert(!g.disabled,'Control is enabled: '+selector);
  const token=String(++tapCount)+'-'+Date.now();await f.evaluate(({selector,token})=>{document.querySelector(selector).addEventListener('click',()=>localStorage.setItem('__mobileQuizAuditClick',token),{capture:true,once:true});},{selector,token});
  const offset=f===page?{x:0,y:0}:await(await f.frameElement()).boundingBox();
  await page.touchscreen.tap(offset.x+g.rect.x+g.rect.width/2,offset.y+g.rect.y+g.rect.height/2);
  await page.waitForFunction(token=>localStorage.getItem('__mobileQuizAuditClick')===token,token);
 }
 async function screenshot(page,name){if(shots)await page.screenshot({path:path.join(shots,name+'.png')});}
 try{
  // Short available heights model browser chrome. Swipes deliberately start over
  // the central visual, catching Tradle's former svg touch-action:none trap.
  if(!process.env.MOBILE_QUIZ_FOCUSED_ONLY)for(const viewport of [{width:390,height:650},{width:844,height:350}]){
   const c=await context(viewport);
   for(const [mode,file,selectors]of modes){
    const page=await c.newPage();page.setDefaultTimeout(7000);
    for(const selector of selectors){
     const f=await open(page,mode,file);
     if(mode==='jeopardy')await f.evaluate(()=>document.querySelectorAll('#jeopardy-category-picker input').forEach((el,i)=>{if(i<3){el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}}));
     await tap(page,f,selector);results.push({mode,viewport,selector,tapped:true});
     if(['capitals','flags','worldle','tradle'].includes(mode))await screenshot(page,mode+'-'+viewport.width+'-'+selectors.indexOf(selector));
    }
    await page.close();
   }
   await c.close();
  }
  // Preserve current selections through rotation, dynamic browser-bar height
  // changes, Top 10 modal scrolling and a real final Start tap on a small phone.
  for(const dark of [false,true]){
   const c=await context({width:320,height:568},{dark,online:true}),page=await c.newPage();page.setDefaultTimeout(7000);
   await open(page,'capitals','hovedstadsquiz');await tap(page,page,'[data-region="asia"]');await tap(page,page,'.quiz-direction-grid .streak-direction-btn:last-child');
   const selected=()=>page.evaluate(()=>({region:document.querySelector('.world-region').value,direction:document.querySelector('.world-submode').value}));
   const expected={region:'asia',direction:'capital-country-mc'};assert.deepEqual(await selected(),expected);
   for(const viewport of [{width:844,height:350},{width:844,height:280},{width:320,height:500},{width:320,height:568}]){
    await page.setViewportSize(viewport);await page.waitForTimeout(160);await reveal(page,page,'.quiz-setup-top-ten');assert.deepEqual(await selected(),expected,'Rotation preserves selected settings');
   }
   await screenshot(page,'capitals-menu-320-'+dark);await tap(page,page,'.quiz-setup-top-ten');await page.locator('#geo-online-board[open] tbody tr').last().waitFor();
   assert.deepEqual(boards.at(-1),{game:'capitals',region:'asia',variant:'capital-country-mc',countryDisplay:'both',language:'no'});
   await page.setViewportSize({width:844,height:280});await page.waitForTimeout(100);
   const last=await reveal(page,page,'#geo-online-board tbody tr:last-child');assert(last.inside&&last.reachable);assert.match(await page.locator('#geo-online-board tbody tr:last-child').innerText(),/Telefon10/);
   await screenshot(page,'capitals-ranking-landscape-'+dark);
   await tap(page,page,'#geo-online-board .mapwiz-top-ten-close');await page.locator('#geo-online-board').waitFor({state:'detached'});
   await tap(page,page,'.streak-start-btn');await page.locator('.world-game').waitFor();assert.deepEqual(sessions.at(-1),{game:'capitals',region:'asia',variant:'capital-country-mc',countryDisplay:'both',language:'no'});
   await reveal(page,page,'.world-option:last-child');await screenshot(page,'capitals-game-landscape-'+dark);await c.close();
  }
  assert.deepEqual(errors,[],'No script errors during touch navigation');
  console.log(JSON.stringify({modules:modes.length,viewports:2,controlTaps:tapCount,nativeGestures:gestureCount,rotation:true,shortLandscapeModal:true,selectedRanking:true,themes:2,width320:true,errors}));
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
