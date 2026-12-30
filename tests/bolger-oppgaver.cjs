/* Exercises about waves and sound: each one is opened, solved by using it, and measured. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {root,moduleUrl}=require('./bolger-straling-paths.cjs');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
const shots=process.env.SCREENSHOT_DIR,only=process.env.ONLY?.split(',');
(async()=>{
 const shape=await import(moduleUrl('bolger-shape')),sound=await import(moduleUrl('bolger-sound')),{waveTasks}=await import(moduleUrl('bolger-tasks'));
 // The physics behind the models.
 assert.ok(Math.abs(shape.tsunami(4000).speed-713)<1&&shape.tsunami(8).height>5*shape.tsunami(4000).height,'A tsunami slows down and grows in shallow water.');
 assert.ok(Math.abs(sound.tubeTone(.25)-340)<1e-9&&Math.abs(sound.tubeTone(.125)-680)<1e-9,'Half the air column gives twice the frequency.');
 assert.ok(sound.bows(20,2)===1&&sound.bows(20,1)<.1&&sound.bows(15,1)<.2&&sound.bows(15,2)<.2,'The string only swings strongly at its own frequencies.');

 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port,errors=[],failures=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 async function open({width=1366,height=768,dark=false}={}){
  const context=await browser.newContext({viewport:{width,height}});
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  if(dark)await context.addInitScript(()=>localStorage.setItem('onlyfag-bolger-straling-v1',JSON.stringify({bookmarks:{},theme:'dark'})));
  const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.goto(base+'/naturfag/bolger-straling.html?embedded=1&view=oppgaver&topic=bolger');await page.locator('.bank-path').waitFor();
  return {page,close:()=>context.close()};
 }
 const pause=(page,ms)=>page.waitForTimeout(ms);
 const card=page=>page.locator('.q-now');
 const goal=(page,n)=>card(page).locator(`.tk-goals li:nth-child(${n})[data-done]`).waitFor();
 const solved=page=>card(page).locator('.q-status:not([hidden])').waitFor();
 const slide=(page,name,value)=>card(page).locator(`[data-ph="${name}"]`).evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));},value);
 const canvas=page=>card(page).locator('canvas');
 async function drag(page,from,to){const box=await canvas(page).boundingBox();await page.mouse.move(box.x+from[0]*box.width,box.y+from[1]*box.height);await page.mouse.down();for(let i=1;i<=6;i++)await page.mouse.move(box.x+(from[0]+(to[0]-from[0])*i/6)*box.width,box.y+(from[1]+(to[1]-from[1])*i/6)*box.height);await page.mouse.up();}
 async function choose(page,right,wrong){
  const options=card(page).locator('.ph-ask button');await options.first().waitFor();
  if(wrong!==undefined){await options.nth(wrong).click();assert.equal(await options.nth(wrong).getAttribute('data-ok'),'false');assert.ok((await card(page).locator('.tk-say').innerText()).length>15,'A wrong choice gets a useful hint.');}
  await options.nth(right).click();
 }
 async function place(page,pairs,drop=false){
  for(const [chip,target] of pairs){
   const c=card(page).locator(`[data-pl-chip="${chip}"]`),t=card(page).locator(`[data-pl-target="${target}"]`);
   if(drop){const a=await c.boundingBox(),b=await t.boundingBox();await page.mouse.move(a.x+20,a.y+15);await page.mouse.down();await page.mouse.move(a.x+40,a.y+30);await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:4});await page.mouse.up();}
   else{await c.click();await t.locator('.pl-put').click();}
  }
  await card(page).locator('.tk-check').click();
 }
 const speech=page=>card(page).locator('.tk-say').innerText();
 const solve={
  async 'bw-mal'(page,shot){
   // The rope is found in the picture: the arrow is dragged to where the label shows the wanted length.
   const label=async()=>Number((await canvas(page).getAttribute('aria-label')).match(/([\d,]+) meter/)[1].replace(',','.'));
   const crest=await canvas(page).evaluate(c=>{const g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let best=[h,0];for(let x=Math.round(w*.25);x<w*.95;x++)for(let y=0;y<h;y++){const i=(y*w+x)*4;if(d[i]>205&&d[i+1]>150&&d[i+1]<195&&d[i+2]<130){if(y<best[0])best=[y,x];break;}}return [best[1]/w,best[0]/h];});
   await drag(page,[1.1/5.4,.5+.22*.34/.5],[crest[0],.5]);assert.ok((await speech(page)).length>10);
   await drag(page,[crest[0],.5-.12*.34/.5],[crest[0],crest[1]+.004]);await goal(page,1);await shot('a');const amplitude=await label();assert.ok(amplitude===.3||amplitude===.4||amplitude===.5);await pause(page,1700);
   await canvas(page).focus();for(let i=0;i<60&&!await card(page).locator('.tk-goals li:nth-child(2)[data-done]').count();i++){await page.keyboard.press('ArrowRight');if(await label()>=1.55)await page.keyboard.press('Enter');if(i===9)await shot('b');}
   await goal(page,2);const wave=await label();await pause(page,1900);
   // From crest to crest is not accepted the second time.
   const y=.5+.1*.34/.5;await drag(page,[1.5/5.4,y],[crest[0]+(crest[0]*5.4+wave<5.2?wave:-wave)/5.4,y]);await drag(page,[.6/5.4,y],[crest[0],y]);assert.match(await speech(page),/fra topp til topp/);
   const end=crest[0]*5.4+wave<5.2?0:-wave;await drag(page,[(crest[0]*5.4+end)/5.4,y],[(crest[0]*5.4+end+.32)/5.4,y]);await drag(page,[(crest[0]*5.4+end+wave)/5.4,y],[(crest[0]*5.4+end+wave+.32)/5.4,y]);
  },
  async 'bw-sorter'(page){await place(page,[['tau','across'],['fjaer2','across'],['publikum','across'],['tromme','along'],['fjaer','along'],['jord','along']]);},
  async 'bw-band'(page,shot){
   const run=card(page).locator('[data-run]'),spots=card(page).locator('[data-spot]');await run.click();await pause(page,3100);assert.match(await speech(page),/2 bånd gikk motsatt vei/);await shot('a');
   for(const n of [1,2]){
    // Two neighbours always move opposite ways, so one of the two patterns is right.
    for(const flip of [[0,2],[0,1,2,3]]){if(n===2||flip.length===2||!await card(page).locator('.tk-goals li:nth-child(1)[data-done]').count()){for(const i of n===2?[0,1,2,3]:flip)await spots.nth(i).click();await run.click();await pause(page,3100);if(await card(page).locator(`.tk-goals li:nth-child(${n})[data-done]`).count())break;}}
    await goal(page,n);await shot('bc'[n-1]);await pause(page,1700);
   }
  },
  async 'bw-and'(page,shot){
   await slide(page,'high',30);await goal(page,1);await shot('a');await slide(page,'long',20);await goal(page,2);await shot('b');await slide(page,'long',80);
  },
  async 'bw-basseng'(page,shot){await slide(page,'often',50);await goal(page,1);await shot('a');await slide(page,'often',25);await goal(page,2);await shot('b');await choose(page,1,2);},
  async 'bw-tsunami'(page,shot){
   const run=card(page).locator('[data-run]');await run.click();await pause(page,3600);await shot('a');await card(page).locator('.tk-say[data-ok=false]').waitFor();await drag(page,[.88,.4],[.2,.42]);await run.click();await goal(page,1);await choose(page,0,2);await goal(page,2);await shot('b');await choose(page,1,0);
  },
  async 'bw-lyder'(page,shot){await card(page).locator('[data-hear]').first().click();await place(page,['mygg','floyte','katt','love'].map(id=>[id,id]),true);},
  async 'bw-kapplop'(page,shot){await card(page).locator('[data-lane="0"]').click();await pause(page,1300);await shot('a');await goal(page,1);await shot('b');await choose(page,1,0);await goal(page,2);await choose(page,1,2);},
  async 'bw-flasker'(page,shot){
   const blow=i=>card(page).locator(`[data-blow="${i}"]`).click();
   await blow(0);await shot('a');for(const i of [1,2,3])await blow(i);assert.match(await speech(page),/gir ikke lysere tone/);
   // The middle of the tubes, and the level that gives each column of air.
   const x=i=>.17+i*.22,air=async i=>Number((await canvas(page).getAttribute('aria-label')).match(new RegExp('Rør '+(i+1)+' har (\\d+)'))[1])/100,y=a=>.24+a/.3*.62;
   for(const [i,a] of [[0,.28],[1,.23],[2,.18],[3,.13]])await drag(page,[x(i),y(await air(i))],[x(i),y(a)]);
   for(const i of [0,1,2,3])await blow(i);await goal(page,1);await shot('b');await pause(page,2000);
   await blow(1);assert.match(await speech(page),/må bli lysere/);await drag(page,[x(1),y(.25)],[x(1),y(.125)]);await blow(1);await goal(page,2);await shot('c');await choose(page,2,0);
  },
  async 'bw-torden'(page,shot){
   const run=card(page).locator('[data-run]'),far=[];
   for(const n of [1,2]){await run.click();await card(page).locator('.tk-say',{hasText:'Tordenen kom etter'}).waitFor();const t=Number((await speech(page)).match(/etter (\d)/)[1]);far.push(t);if(n===1)await shot('a');
    await card(page).locator('[data-ph=far]').evaluate((input,v)=>{for(const x of [v>30?5:45,v]){input.value=x;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}},t===3?10:20);await goal(page,n);await shot('bc'[n-1]);}
   await choose(page,far[1]<far[0]?0:1,far[1]<far[0]?1:0);
  },
  async 'bw-sonar'(page,shot){
   const run=card(page).locator('[data-run]'),hook=v=>card(page).locator('[data-ph=hook]').evaluate((input,x)=>{input.value=x;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));},v);
   for(const n of [1,2]){await run.click();await pause(page,350);if(n===1)await shot('a');await card(page).locator('.tk-say',{hasText:'Ekkoet kom'}).waitFor();const t=Number((await speech(page)).match(/([\d,]+) s/)[1].replace(',','.')),d=t*750;if(n===1){await hook(Math.min(300,2*d));assert.ok((await card(page).locator('.tk-say').getAttribute('data-ok'))==='false');}await hook(Math.round(d/5)*5);await goal(page,n);await pause(page,700);await shot('bc'[n-1]);await pause(page,2400);}
   await choose(page,1,0);
  },
  async 'bw-streng'(page,shot){for(const [n,hz] of [[1,10],[2,20],[3,40]]){await slide(page,'hz',hz);await goal(page,n);await shot('abc'[n-1]);}await choose(page,1,0);}
 };
 assert.deepEqual(Object.keys(solve).sort(),waveTasks.map(task=>task.id).sort(),'Every exercise is solved by this test.');
 const [shard,shards]=(process.env.SHARD||'1/1').split('/').map(Number),list=Object.keys(solve).filter((id,i)=>only?only.includes(id):i%shards===shard-1);let next=0;
 const visit=async(page,id)=>{await page.locator(`[data-bank-open="${id}"]`).click();await page.mouse.move(2,2);await card(page).locator('canvas,.pl').first().waitFor();await pause(page,300);};
 const measure=page=>card(page).evaluate(c=>{const box=c.getBoundingClientRect(),wide=[...c.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&!e.closest('svg,.sr-only')&&(q.right>box.right+1||q.left<box.left-1);});return {bottom:Math.round(box.bottom+scrollY),wide:wide.length,page:document.documentElement.scrollWidth-innerWidth};});
 async function worker(){
  const {page,close}=await open();
  while(next<list.length){
   const id=list[next++];
   try{
    await visit(page,id);const start=await measure(page);assert.ok(start.bottom<=768,id+' fits a laptop screen: '+start.bottom);
    await solve[id](page,name=>shots?page.screenshot({path:path.join(shots,`${id}-${name}.png`)}):null);await solved(page);await pause(page,300);
    const end=await measure(page);const open=await card(page).locator('.q-answer:not([hidden])').count();assert.ok((open||end.bottom<=790)&&!end.wide&&end.page<=0,id+' keeps its size when it is solved: '+JSON.stringify(end));
    if(shots)await page.screenshot({path:path.join(shots,`${id}-z.png`)});
    console.log('PASS '+id);
   }catch(error){failures.push(id);console.log('FAIL '+id+' '+error.message.split('\n').slice(0,4).join(' | '));if(shots)await page.screenshot({path:path.join(shots,`${id}-FAIL.png`)});}
  }
  await close();
 }
 const phone=async()=>{
  const {page,close}=await open({width:390,height:844});
  try{for(const id of list){await visit(page,id);const size=await measure(page);assert.ok(!size.wide&&size.page<=0,id+' fits a phone: '+JSON.stringify(size));if(shots)await page.screenshot({path:path.join(shots,`m-${id}.png`),fullPage:true});}console.log('PASS phone');}
  catch(error){failures.push('phone');console.log('FAIL '+error.message);}
  await close();
 };
 await Promise.all([worker(),phone()]);
 await browser.close();server.close();
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 console.log('All exercises about waves and sound work.');
})().catch(error=>{console.error(error);process.exit(1);});
