/* The stepwise lesson about light from atoms: every chapter is opened, solved and measured. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
const chapters=['stjernelys','nivaer','foton','treff','nordlys','linjer','usynlig','fingeravtrykk','skygge','stjerna'];
const capital=text=>text[0].toUpperCase()+text.slice(1);
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port,errors=[],failures=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 async function open(hash,{width=1366,height=768,reducedMotion='reduce'}={}){
  const context=await browser.newContext({viewport:{width,height},reducedMotion});
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  const page=await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.goto(base+'/naturfag.html#waves/'+hash);
  const content=page.frameLocator('#waves-module-frame');
  await content.locator('#topic-content > *').first().waitFor({state:'attached'});
  return {page,content,close:()=>context.close()};
 }
 const size=content=>content.locator('html').evaluate(html=>({wide:html.scrollWidth-html.clientWidth,tall:html.scrollHeight-innerHeight}));
 const solved=content=>content.locator('#r2-task .r2-task[data-done]').waitFor();
 const followed=content=>content.locator('#r2-extra .r2-task[data-done]').waitFor();
 const finished=(content,id)=>content.locator(`[data-chapter="${id}"][data-done]`).waitFor();
 const range=(content,name,value)=>content.locator(name).evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));},value);
 // Fifteen steps on the keyboard is slower than setting the slider, so each slider is tried with a key once.
 async function pick(content,slot,right,wrong){
  const box=content.locator(slot);
  if(wrong!==undefined){
   await box.locator('[data-pick]').nth(wrong).click();
   assert.ok((await box.locator('.r2-hint').innerText()).length>15,'A wrong choice gets a useful hint.');
  }
  await box.locator('[data-pick]').nth(right).click();
 }
 const solve={
  async stjernelys(content){
   await content.locator('#a2-catch').click();
   await content.locator('#a2-lens').waitFor();
   assert.match(await content.locator('#r2-task').innerText(),/0\sav\s4/);
   for(const nm of [410,434,486,656])await range(content,'#a2-lens',nm),await content.locator('#r2-canvas').press('ArrowRight');
   await solved(content);
  },
  async nivaer(content){
   for(let i=0;i<3;i++){await content.locator('#r2-canvas').press('ArrowUp');await content.locator('#r2-task',{hasText:new RegExp(i<2?i+2+'\\sav\\s4':'fire faste')}).waitFor();}
   for(let i=0;i<2;i++){await content.locator('[data-move="1"]').click();await content.locator('#r2-stage,canvas').first().evaluate(()=>new Promise(done=>setTimeout(done,150)));}
   await content.locator('#r2-extra',{hasText:'grunntilstanden'}).waitFor();
   for(let i=0;i<5;i++){await content.locator('[data-move="-1"]').click();await content.locator('canvas').first().evaluate(()=>new Promise(done=>setTimeout(done,150)));}
   await followed(content);
  },
  async foton(content){
   for(const [i,n] of [3,4,5,6].entries()){
    if(n===6)await content.locator('#r2-canvas').press('6');else await content.locator(`[data-lift="${n}"]`).click();
    await content.locator('#r2-task',{hasText:new RegExp(i<3?i+1+'\\sav\\s4':'alle de fire')}).waitFor();
   }
   await pick(content,'#r2-extra',2,0);await followed(content);
  },
  async treff(content){
   const send=content.locator('#a2-send'),ready=()=>content.locator('#a2-send:not([disabled])').waitFor();
   await send.click();await content.locator('.a2-say',{hasText:'Rett gjennom'}).waitFor();await ready();
   await range(content,'#a2-energy',50);await send.click();await content.locator('#r2-task',{hasText:'Det ble nivå 2'}).waitFor();await ready();
   await range(content,'#a2-energy',73);await send.click();await solved(content);await ready();
   await range(content,'#a2-energy',110);await send.click();await followed(content);
   assert.match(await content.locator('#r2-extra').innerText(),/ionisert/);
  },
  async nordlys(content){
   await content.locator('#a2-solar').click();
   await range(content,'#a2-speed',55);
   assert.equal(await content.locator('#r2-task .r2-task[data-done]').count(),0);
   await range(content,'#a2-speed',95);await solved(content);
   await pick(content,'#r2-extra',1,0);await followed(content);
  },
  async linjer(content){
   await content.locator('[data-guess="rainbow"]').click();await content.locator('#a2-power').click();
   await content.locator('#r2-learn',{hasText:'linjespekter'}).waitFor({timeout:20000});
   await pick(content,'#r2-extra',3,0);await followed(content);
  },
  async usynlig(content){
   const hop=async(a,b)=>{
    await content.locator('#a2-drop:not([disabled])').waitFor();
    await content.locator(`[data-from="${a}"]`).click();await content.locator(`[data-to="${b}"]`).click();await content.locator('#a2-drop').click();
    await content.locator('.a2-say',{hasText:`${a} → ${b}`}).waitFor();
   };
   await hop(3,2);await hop(2,1);await hop(5,3);await solved(content);
   for(let i=0;i<4;i++){
    const text=await content.locator('#r2-extra .r2-task').innerText(),landing=Number(text.match(/til\s+(\d)/)[1]);
    await pick(content,'#r2-extra',landing-1,i?undefined:landing%3);await followed(content);
    if(i<3)await content.locator('#r2-extra .r2-row button').click();
   }
  },
  async fingeravtrykk(content){
   const {elements}=await import('../naturfag/bolger-straling/atomer-start/elements.js');
   await range(content,'#a2-level',55);await solved(content);
   await content.locator('.a2-next button').click();
   const seen=[];
   for(let i=0;i<5;i++){
    const two=/to\s+stoffer/.test(await content.locator('#r2-task').innerText()),count=await content.locator('#r2-task [data-pick]').count();
    assert.equal(count,4);assert.equal(two,i===3,'The fourth lamp holds two gases.');
    for(let n=0;n<count;n++){if(await content.locator('#r2-task .r2-task[data-done]').count())break;await content.locator('#r2-task [data-pick]').nth(n).click();}
    await solved(content);
    const names=(await content.locator('#r2-task .r2-task > :nth-child(2)').innerText()).match(/Det var (.+?)\./)[1].split(' og ');
    assert.equal(names.length,two?2:1);
    const learn=await content.locator('#r2-learn').innerText();
    for(const name of names){assert.ok(!seen.includes(name),name+' came back too soon');seen.push(name);assert.ok(learn.includes(elements.find(e=>e.name===name).fact));}
    if(i<4)await content.locator('.a2-next button').click();
   }
  },
  async skygge(content){
   await content.locator('#a2-gas').click();await solved(content);
   await content.locator('#a2-camera').press('ArrowRight');
   assert.equal(await content.locator('#r2-extra .r2-task[data-done]').count(),0);
   await range(content,'#a2-camera',60);await followed(content);
   assert.match(await content.locator('#r2-extra').innerText(),/emisjonsspekter/);
   assert.equal(await content.locator('#a2-camera').isVisible(),true,'The camera can still be moved.');
  },
  async stjerna(content){
   const {starElements,stars}=await import('../naturfag/bolger-straling/atomer-start/elements.js');
   const read=async star=>{for(const e of starElements.filter(({id})=>star.depth[id]))await content.locator(`[data-element="${e.id}"]`).click();await solved(content);};
   await content.locator('[data-element="Na"]').click();await content.locator('.a2-say',{hasText:'passer ikke'}).waitFor();
   await content.locator('[data-element="H"]').click();
   assert.match(await content.locator('#r2-task').innerText(),/Natrium må bort/);
   await content.locator('[data-element="Na"]').click();await solved(content);
   await content.locator('.a2-next button').click();await read(stars[1]);
   await content.locator('.a2-next button').click();await pick(content,'#r2-task',1,0);await solved(content);
   const met=[];
   for(let i=0;i<stars.length-2;i++){
    await content.locator('.a2-end button').click();
    const title=await content.locator('#r2-title').innerText(),star=stars.find(({name})=>title.includes(name));
    assert.ok(!met.includes(star.id));met.push(star.id);await read(star);
   }
  }
 };
 async function chapter(id,width,height){
  const {page,content,close}=await open('atomer/kom-i-gang/'+id,{width,height});
  await content.locator(`[data-chapter="${id}"][aria-current="step"]`).waitFor();
  assert.ok((await content.locator('#r2-canvas').getAttribute('aria-label')).length>20,id+' describes its figure');
  const before=await size(content);assert.ok(before.wide<=0,`${id} is not wider than ${width}`);
  if(width>1300)assert.ok(before.tall<=1,`${id} fits a laptop screen (${before.tall})`);
  await solve[id](content);await finished(content,id);
  const after=await size(content);assert.ok(after.wide<=0,`${id} is not wider than ${width} when it is solved`);
  if(width>1300)assert.ok(after.tall<=1,`${id} fits a laptop screen when it is solved (${after.tall})`);
  if(width<500){const small=await content.locator('.r2 button:visible').evaluateAll(all=>all.filter(b=>!b.matches('.r2-reveal,[data-chapter]')&&b.getBoundingClientRect().height<34).map(b=>b.textContent));assert.deepEqual(small,[],id+' has room for a finger');}
  await close();
 }
 const checks={
  async 'The lines are the measured ones'(){
   const {elements,starElements,stars}=await import('../naturfag/bolger-straling/atomer-start/elements.js');
   const {elementSpectraData,elementSpectraMeta}=await import('../naturfag/bolger-straling/element-spectra-data.js?v=20261116-layout2');
   const symbols=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn','Sb','Te','I','Xe','Cs','Ba','La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu','Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg','Tl'];
   const near=(id,nm,kind)=>elementSpectraData[symbols.indexOf(id)][kind].some(line=>Math.abs(line[0]-nm)<.15);
   for(const {id,name,lines,fact} of elements){for(const [nm] of lines)assert.ok(near(id,nm,'n'),`${name} ${nm} nm`);assert.ok(fact.length>20);}
   for(const {id,name,lines} of starElements)for(const nm of lines)assert.ok(near(id,nm,id==='Ca'?'i':'n'),`${name} ${nm} nm`);
   assert.equal(new Set(elements.map(e=>JSON.stringify(e.lines))).size,elements.length);
   assert.ok(stars.length>=7&&stars.slice(2).every(star=>star.fact.length>30));
  },
  async 'The lesson opens first, and the address follows along'(){
   const {page,content,close}=await open('stralevern/fagstoff');
   await page.locator('[data-waves-toggle="atomer"]').click();
   await content.locator('#r2-lesson[data-lesson="atomer"]').waitFor();
   assert.deepEqual(await page.locator('[data-waves-topic="atomer"]').evaluateAll(links=>links.map(link=>link.dataset.wavesView)),['kom-i-gang','fagstoff','oppgaver','begreper']);
   assert.deepEqual(await content.locator('[data-chapter]').evaluateAll(all=>all.map(one=>one.dataset.chapter)),chapters);
   const titles=new Set([await content.locator('#r2-title').innerText()]);
   for(const id of chapters.slice(1)){
    await content.locator('#r2-forward').click();
    await page.waitForURL(new RegExp('#waves/atomer/kom-i-gang/'+id+'$'));
    titles.add(await content.locator('#r2-title').innerText());
   }
   assert.equal(titles.size,chapters.length);
   assert.equal(await content.locator('#r2-forward').isVisible(),false);
   await page.goBack();await page.waitForURL(/#waves\/stralevern\/fagstoff$/);await close();
  },
  async 'Old controls are gone when a chapter is opened again'(){
   const {content,close}=await open('atomer/kom-i-gang/stjerna');
   await content.locator('[data-chapter="usynlig"]').click();await content.locator('[data-chapter="stjerna"]').click();
   await content.locator('[data-element="He"]').click();
   assert.equal(await content.locator('[data-element="He"]').getAttribute('aria-pressed'),'true');await close();
  },
  async 'The electron can be dragged'(){
   const {page,content,close}=await open('atomer/kom-i-gang/nivaer',{width:1092,height:614});
   const box=await content.locator('#r2-canvas').boundingBox(),x=box.x+box.width/2,y=box.y+(box.height-34)/2;
   let hit=false;
   // The electron waits somewhere on the innermost ring.
   for(let i=0;i<24&&!hit;i++){
    const a=i/24*Math.PI*2,r=Math.min(box.width,box.height)*.09;
    await page.mouse.move(x+Math.cos(a)*r,y+Math.sin(a)*r);await page.mouse.down();await page.mouse.move(x+Math.cos(a)*r*3,y+Math.sin(a)*r*3,{steps:5});await page.mouse.up();
    hit=/2\sav\s4/.test(await content.locator('#r2-task').innerText());
   }
   assert.ok(hit);await close();
  },
  ...Object.fromEntries(chapters.flatMap(id=>[[1366,768],[390,844]].map(([w,h])=>[`${capital(id)} can be solved at ${w} × ${h}`,()=>chapter(id,w,h)])))
 };
 const [part,parts]=(process.env.SHARD||'1/1').split('/').map(Number);
 for(const [name,run] of Object.entries(checks).filter((_,i)=>i%parts===part-1)){
  errors.length=0;
  try{await run();assert.deepEqual(errors,[]);console.log('ok   '+name);}
  catch(error){failures.push(name);console.log('FEIL '+name+'\n     '+(error.stack||error).split('\n').slice(0,6).join('\n     '),errors.slice(0,2));}
 }
 await browser.close();server.close();
 console.log(failures.length?failures.length+' failed':'All checks passed');
 process.exit(failures.length?1:0);
})();
