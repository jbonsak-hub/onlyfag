/* Exercises about wave phenomena: each one is opened, solved by using it, and measured. */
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
 const light=await import(moduleUrl('phenomena-light')),waves=await import(moduleUrl('phenomena-waves')),sound=await import(moduleUrl('phenomena-sound')),{phenomenaTasks}=await import(moduleUrl('phenomena-tasks'));
 // The physics behind the models.
 for(const [i,room] of light.rooms.entries()){
  const steps=Array.from({length:360},(_,k)=>k/2),hits=room.mirrors.length===1?steps.filter(a=>light.traceLaser(room,[a]).hit):steps.filter(a=>a>150&&a<170&&steps.some(b=>{const ray=light.traceLaser(room,[a,b]);return ray.hit&&ray.hits.length===2;}));
  assert.ok(hits.length>=4,'Room '+i+' can be solved with more than one setting.');
  for(const hit of light.traceLaser(room,room.mirrors.map(()=>20)).hits)assert.ok(hit.angle>=0&&hit.angle<90);
 }
 assert.deepEqual(light.seenIn(166,80),[0,172],'A mirror of half the height shows the whole person.');
 {const eye=[0,62],fish=[90,40],x=light.surfacePoint(eye,fish),sin=(a,b)=>a/Math.hypot(a,b);assert.ok(Math.abs(sin(x,62)-1.33*sin(90-x,40))<1e-6,'Snell\'s law holds at the surface.');}
 assert.ok(Math.abs(waves.together(1,1,180))<1e-6&&Math.abs(waves.together(1,1,0)-2)<1e-9);
 assert.ok(Math.abs(sound.heard(720,1)-720*340/310)<1e-9&&sound.heard(720,-1)<720&&sound.heard(720,0)===720,'The speed of sound is 340 m/s.');

 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port,errors=[],failures=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 async function open({width=1366,height=768,dark=false}={}){
  const context=await browser.newContext({viewport:{width,height}});
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  if(dark)await context.addInitScript(()=>localStorage.setItem('onlyfag-bolger-straling-v1',JSON.stringify({bookmarks:{},theme:'dark'})));
  const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.goto(base+'/naturfag/bolger-straling.html?embedded=1&view=oppgaver&topic=fenomener');await page.locator('.bank-path').waitFor();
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
  async 'wf-speil'(page,shot){
   const angle=(room,...fixed)=>{for(let a=-59;a<120;a+=.5)if(light.traceLaser(room,[a,...fixed]).hit&&light.traceLaser(room,[a+.5,...fixed]).hit)return a;};
   await slide(page,'m0',angle(light.rooms[0]));await goal(page,1);await shot('a');await pause(page,1100);
   await slide(page,'m0',angle(light.rooms[1]));await goal(page,2);await pause(page,1100);await shot('b');
   const room=light.rooms[2];let pair;for(let a=-59;a<120&&!pair;a+=.5)for(let b=-59;b<120;b+=.5)if(light.traceLaser(room,[a,b]).hits.length===2&&[0,.5].every(d=>light.traceLaser(room,[a,b+d]).hit)){pair=[a,b];break;}
   await slide(page,'m0',pair[0]);await slide(page,'m1',pair[1]);
  },
  async 'wf-helspeil'(page,shot){
   await drag(page,[.5,.29],[.5,.27]);
   await slide(page,'bottom',60);await pause(page,1700);assert.match(await speech(page),/Kan det bli mindre/);
   await slide(page,'top',167);await slide(page,'bottom',79);await goal(page,1);await shot('a');await choose(page,1,0);await goal(page,2);await pause(page,1300);
  },
  async 'wf-hegre'(page,shot){
   const strike=card(page).locator('[data-strike]');
   await strike.click();await pause(page,800);assert.match(await speech(page),/over fisken/);await shot('a');await pause(page,3300);
   for(const n of [1,2]){
    // The aim starts on the image of the fish. Find the real depth from it, and correct a miss.
    const input=card(page).locator('[data-ph="aim"]'),done=card(page).locator(`.tk-goals li:nth-child(${n})[data-done]`);
    for(let i=0;i<5;i++){
     await strike.and(page.locator(':enabled')).waitFor();
     const image=4+.68*Number(await input.inputValue()),depth=Array.from({length:120},(_,k)=>k/2).find(d=>{const x=light.surfacePoint([0,62],[90,d]);return (90-x)*62/x>=image;});
     await slide(page,'aim',(depth-4)/.68);await strike.click();await pause(page,700);
     if(await done.count()){await shot(n===1?'b':'c');break;}
     await pause(page,3100);
    }
    await goal(page,n);await pause(page,2200);
   }
   await choose(page,1,2);
  },
  async 'wf-stoff'(page,shot){
   // The steepest beam inside belongs to diamond: read it from the wrong and right marks.
   const names=['water','glass','diamond'],orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
   for(const order of orders){
    await place(page,order.map((k,i)=>[names[k],'abc'[i]]));
    if(await card(page).locator('.q-status:not([hidden])').count())break;
    if(order===orders[0])await shot('a');
   }
  },
  async 'wf-overgang'(page){await place(page,[['speed','less'],['length','less'],['frequency','more']]);assert.match(await speech(page),/røde punktene/);await place(page,[['frequency','same']]);},
  async 'wf-havn'(page,shot){
   await canvas(page).press('ArrowRight');await pause(page,250);assert.match(await speech(page),/gynger/);
   await drag(page,[(262+7)/400,112/250],[.52,.1]);await goal(page,1);await choose(page,1,0);await goal(page,2);await pause(page,2000);await shot('a');
   await slide(page,'gap',45);
  },
  async 'wf-dor'(page,shot){
   await canvas(page).press('ArrowUp');await pause(page,200);assert.match(await speech(page),/veggen/);
   for(let i=0;i<12;i++)await canvas(page).press('ArrowUp');await goal(page,1);await shot('a');
   for(let i=0;i<14;i++)await canvas(page).press('ArrowDown');for(let i=0;i<8;i++)await canvas(page).press('ArrowLeft');await goal(page,2);await shot('b');await choose(page,1,2);
  },
  async 'wf-stille'(page,shot){
   await slide(page,'turn',0);await slide(page,'level',100);await goal(page,1);await shot('a');
   await slide(page,'turn',180);await goal(page,2);await shot('b');await pause(page,1500);await slide(page,'level',55);
  },
  async 'wf-hoyttalere'(page,shot){
   const spots=[];for(let v=0;v<=100;v+=.5){const y=.35+v/20,d=Math.hypot(4.2,y-1.35)-Math.hypot(4.2,y-4.35);spots.push([v,Math.abs(Math.cos(Math.PI*d/1.15)),y]);}
   await slide(page,'spot',spots.find(([,l])=>l<.05)[0]);await goal(page,1);await shot('a');
   await slide(page,'spot',spots.find(([,l,y])=>l>.98&&Math.abs(y-2.85)>.8)[0]);await goal(page,2);await choose(page,1,0);
  },
  async 'wf-huske'(page,shot){
   const push=card(page).locator('[data-push]');
   // Push each time the swing turns and moves away again.
   const rhythm=()=>canvas(page).evaluate((c,button)=>new Promise(done=>{
    const push=document.querySelector('.q-now [data-push]'),ticks=document.querySelectorAll('.q-now .tk-goals [data-done]').length;let way='in';
    const timer=setInterval(()=>{if(document.querySelectorAll('.q-now .tk-goals [data-done]').length>ticks){clearInterval(timer);return done();}if(c.dataset.way==='out'&&way==='in')push.click();way=c.dataset.way;},15);
   }));
   await push.click();await push.click();
   await rhythm();await goal(page,1);await shot('a');await choose(page,0,2);await goal(page,2);await pause(page,1500);await rhythm();await goal(page,3);
  },
  async 'wf-vinglass'(page,shot){
   for(const n of [1,3]){
    // A slow sweep passes the tone of the glass. Stop where it breaks.
    for(let f=n===1?590:380;f<(n===1?790:600);f+=6){
     await slide(page,'tone',f);await pause(page,110);
     if(/kraftig/.test(await canvas(page).getAttribute('aria-label'))){for(const d of [6,6,0]){await pause(page,1100);if(await card(page).locator(`.tk-goals li:nth-child(${n})[data-done]`).count())break;await slide(page,'tone',f+=d);}break;}
    }
    await goal(page,n);await shot(n===1?'a':'c');if(n===1){await choose(page,0,2);await goal(page,2);await shot('b');}
   }
  },
  async 'wf-sirene'(page,shot){
   for(let n=1;n<=3;n++){
    const text=await canvas(page).getAttribute('aria-label'),right=/kortere/.test(text)?0:/lengre/.test(text)?2:1;
    await choose(page,right,n===1?(right+1)%3:undefined);await goal(page,n);await pause(page,500);await shot('abc'[n-1]);if(n<3)await pause(page,3000);
   }
  },
  async 'wf-ringer'(page,shot){
   const names=['nord','øst','sør','vest'],way=async()=>names.indexOf((await canvas(page).getAttribute('aria-label')).match(/tettest mot (\S+)/)[1]);
   const first=await way(),spot=i=>card(page).locator(`[data-spot="${i}"]`);
   await spot((first+1)%4).click();assert.match(await speech(page),/annerledes/);await spot(first).click();await goal(page,1);await shot('a');await pause(page,1800);
   await spot((first+2)%4).focus();await page.keyboard.press('Enter');await goal(page,2);await pause(page,1800);await shot('b');await spot(await way()).click();
  },
  async 'wf-fenomener'(page){await place(page,['reflect','refract','bend','meet','resonance','doppler'].map(id=>[id,id]),true);}
 };
 assert.deepEqual(Object.keys(solve).sort(),phenomenaTasks.map(task=>task.id).sort(),'Every exercise is solved by this test.');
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
 console.log('All wave phenomenon exercises work.');
})().catch(error=>{console.error(error);process.exit(1);});
