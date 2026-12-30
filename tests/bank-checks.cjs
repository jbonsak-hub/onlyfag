/* Shared harness for exercise banks: each task is opened, solved by using it, and measured. */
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
exports.runBank=(topic,tasks,make)=>(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port,errors=[],failures=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 async function open({width=1366,height=768,dark=false}={}){
  const context=await browser.newContext({viewport:{width,height}});
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  if(dark)await context.addInitScript(()=>localStorage.setItem('onlyfag-bolger-straling-v1',JSON.stringify({bookmarks:{},theme:'dark'})));
  const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.goto(base+'/naturfag/bolger-straling.html?embedded=1&view=oppgaver&topic='+topic);await page.locator('.bank-path').waitFor();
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
  const option=i=>card(page).locator(`.ph-ask [data-i="${i}"]`);await option(right).waitFor();
  if(wrong!==undefined){await option(wrong).click();assert.equal(await option(wrong).getAttribute('data-ok'),'false');assert.ok((await card(page).locator('.tk-say').innerText()).length>15,'A wrong choice gets a useful hint.');}
  await option(right).click();
 }
 choose.wrong=async(page,n,hint)=>{await card(page).locator(`.ph-ask [data-i="${n}"]`).click();assert.match(await speech(page),hint);};
 async function place(page,pairs,drop=false){
  for(const [chip,target] of pairs){
   const c=card(page).locator(`[data-pl-chip="${chip}"]`),t=card(page).locator(`[data-pl-target="${target}"]`);
   if(drop){const a=await c.boundingBox(),b=await t.boundingBox();await page.mouse.move(a.x+20,a.y+15);await page.mouse.down();await page.mouse.move(a.x+40,a.y+30);await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:4});await page.mouse.up();}
   else{await c.click();await t.locator('.pl-put').click();}
  }
  await card(page).locator('.tk-check').click();
 }
 const speech=page=>card(page).locator('.tk-say').innerText();
 const solve=make({assert,card,goal,solved,slide,canvas,drag,choose,place,speech,pause});
 assert.deepEqual(Object.keys(solve).sort(),tasks.map(task=>task.id).sort(),'Every exercise is solved by this test.');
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
 console.log('All exercises in '+topic+' work.');
})().catch(error=>{console.error(error);process.exit(1);});
